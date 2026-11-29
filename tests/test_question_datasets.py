import json
import re
import shutil
import subprocess
import unittest
import unicodedata
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
QUESTIONS_DIR = ROOT / "data" / "questions"
CATEGORIES = (
    "sql", "java", "go", "architecture", "microservices",
    "network", "infra", "devops", "security", "behavioral",
)
REQUIRED_FIELDS = {"id", "level", "section", "topics", "question", "answer", "explanation"}
OPTIONAL_FIELDS = {"example", "followUps"}
MIN_QUESTIONS_PER_CATEGORY = 30
MIN_EXPLANATION_CHARS = 250
MIN_FOLLOW_UPS = 3

LOADER = """
const files = process.argv.slice(1);
for (const file of files) require(file);
process.stdout.write(JSON.stringify(globalThis.BACKEND_RECALL_QUESTION_BANK || []));
"""


def normalize(text: str) -> str:
    text = unicodedata.normalize("NFKD", text.lower())
    return re.sub(r"[^a-z0-9]+", " ", "".join(ch for ch in text if not unicodedata.combining(ch))).strip()


def load_bank() -> dict[str, list[dict]]:
    node = shutil.which("node")
    if not node:
        raise unittest.SkipTest("Node.js is not installed")
    bank = {}
    for category in CATEGORIES:
        path = QUESTIONS_DIR / f"{category}.js"
        result = subprocess.run([node, "-e", LOADER, str(path)], capture_output=True, text=True, check=True)
        bank[category] = json.loads(result.stdout)
    return bank


class QuestionDatasetTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.bank = load_bank()
        cls.cards = [card for cards in cls.bank.values() for card in cards]

    def test_each_category_file_has_enough_cards_at_both_levels(self) -> None:
        for category, cards in self.bank.items():
            with self.subTest(category=category):
                self.assertGreaterEqual(len(cards), MIN_QUESTIONS_PER_CATEGORY)
                self.assertEqual(set(Counter(card["level"] for card in cards)), {"middle", "senior"})

    def test_cards_follow_schema(self) -> None:
        for category, cards in self.bank.items():
            for card in cards:
                with self.subTest(id=card.get("id")):
                    self.assertTrue(REQUIRED_FIELDS <= set(card) <= REQUIRED_FIELDS | OPTIONAL_FIELDS)
                    self.assertTrue(card["id"].startswith(f"{category}-{card['level']}-"))
                    for field in ("section", "question", "answer"):
                        self.assertTrue(isinstance(card[field], str) and card[field].strip())
                    self.assertTrue(card["topics"] and all(isinstance(t, str) and t.strip() for t in card["topics"]))
                    if "example" in card:
                        self.assertTrue(isinstance(card["example"], str) and card["example"].strip())
                    self.assertGreaterEqual(len(card.get("followUps", [])), MIN_FOLLOW_UPS)
                    for follow_up in card.get("followUps", []):
                        self.assertEqual(set(follow_up), {"question", "answer"})
                        self.assertTrue(all(isinstance(v, str) and v.strip() for v in follow_up.values()))

    def test_explanations_are_detailed(self) -> None:
        for card in self.cards:
            with self.subTest(id=card["id"]):
                paragraphs = card["explanation"]
                self.assertIsInstance(paragraphs, list)
                self.assertGreaterEqual(len(paragraphs), 2)
                self.assertTrue(all(isinstance(p, str) and p.strip() for p in paragraphs))
                self.assertGreaterEqual(sum(len(p) for p in paragraphs), MIN_EXPLANATION_CHARS)
                self.assertNotIn(card["answer"], paragraphs)

    def test_ids_and_questions_are_unique(self) -> None:
        ids = [card["id"] for card in self.cards]
        self.assertEqual(len(ids), len(set(ids)))
        questions = Counter(normalize(card["question"]) for card in self.cards)
        self.assertEqual([q for q, count in questions.items() if count > 1], [])

    def test_no_generated_template_prompts(self) -> None:
        for card in self.cards:
            with self.subTest(id=card["id"]):
                self.assertNotRegex(card["question"], r"^\[")

    def test_sections_are_contiguous_and_middle_comes_first(self) -> None:
        for category, cards in self.bank.items():
            with self.subTest(category=category):
                seen, previous = [], None
                for card in cards:
                    if card["section"] != previous:
                        self.assertNotIn(card["section"], seen, f"section {card['section']!r} bị tách rời")
                        seen.append(card["section"])
                        previous = card["section"]
                for section in seen:
                    levels = [card["level"] for card in cards if card["section"] == section]
                    self.assertEqual(levels, sorted(levels, key=["middle", "senior"].index), section)


if __name__ == "__main__":
    unittest.main()
