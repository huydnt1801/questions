import shutil
import subprocess
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class FrontendTests(unittest.TestCase):
    def test_javascript_syntax(self) -> None:
        node = shutil.which("node")
        if not node:
            self.skipTest("Node.js is not installed")
        result = subprocess.run([node, "--check", str(ROOT / "app.js")], capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_frontend_uses_text_content_for_metadata(self) -> None:
        source = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn("elements.caption.textContent", source)
        self.assertNotIn("innerHTML", source)

    def test_frontend_can_load_generated_data_without_server(self) -> None:
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        source = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn('src="data/videos-data.js"', html)
        self.assertIn("globalThis.BACKEND_RECALL_VIDEOS", source)
        self.assertNotIn("webkitdirectory", html)

    def test_frontend_can_play_downloaded_video(self) -> None:
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        source = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn('id="videoPlayer"', html)
        self.assertIn("item.localVideo", source)

    def test_frontend_displays_static_question_datasets(self) -> None:
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        source = (ROOT / "app.js").read_text(encoding="utf-8")
        for category in (
            "sql", "java", "go", "architecture", "microservices",
            "network", "infra", "devops", "security", "behavioral",
        ):
            self.assertIn(f'src="data/questions/{category}.js"', html)
        self.assertNotIn("questions-data.js", html)
        self.assertIn('id="questionCard"', html)
        self.assertIn('id="questionExample"', html)
        self.assertIn("BACKEND_RECALL_QUESTION_BANK", source)
        self.assertIn("elements.questionPrompt.textContent", source)
        self.assertNotIn('id="revealAnswerButton"', html)
        self.assertIn('elements.questionCard.addEventListener("click"', source)
        self.assertIn('document.addEventListener("keydown"', source)
        self.assertIn("toggleCurrentQuestionLearned()", source)
        self.assertIn("toggleQuestionAnswer()", source)
        self.assertIn("moveQuestion(1)", source)

    def test_frontend_separates_video_and_question_content_into_tabs(self) -> None:
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        source = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn('id="videoTab"', html)
        self.assertIn('id="questionTab"', html)
        self.assertIn('id="videoPanel"', html)
        self.assertIn('id="questionPanel"', html)
        self.assertIn("function setActiveTab", source)

    def test_frontend_keeps_controls_referenced_by_javascript(self) -> None:
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        source = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn('id="shuffleButton"', html)
        self.assertIn('querySelector("#shuffleButton")', source)

    def test_frontend_tracks_watched_videos_and_can_skip_to_unwatched(self) -> None:
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        source = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn('id="watchStatus"', html)
        self.assertIn('id="toggleWatchedButton"', html)
        self.assertIn('id="nextUnwatchedButton"', html)
        self.assertIn("saveStoredSet(WATCHED_STORAGE_KEY", source)
        self.assertIn('elements.player.addEventListener("ended"', source)
        self.assertIn("findNextUnwatchedIndex", source)


if __name__ == "__main__":
    unittest.main()
