"use strict";

const WATCHED_STORAGE_KEY = "backend-videos-watched-v1";
const LEARNED_QUESTIONS_STORAGE_KEY = "backend-questions-learned-v1";
const QUESTION_SESSION_STORAGE_KEY = "backend-questions-session-v1";
const ACTIVE_TAB_STORAGE_KEY = "backend-recall-active-tab-v1";
const QUESTION_LEVELS = ["middle", "senior"];
const QUESTION_CATEGORIES = [
  { id: "sql", label: "SQL & Database" },
  { id: "java", label: "Java & Spring" },
  { id: "go", label: "Go" },
  { id: "architecture", label: "System Design" },
  { id: "microservices", label: "Microservices & DDD" },
  { id: "network", label: "Mạng & OS" },
  { id: "infra", label: "Redis & Kafka" },
  { id: "devops", label: "Docker, K8s & CI/CD" },
  { id: "security", label: "Security" },
  { id: "behavioral", label: "Behavioral" },
];
const QUESTION_CATEGORY_LABELS = new Map(QUESTION_CATEGORIES.map((category) => [category.id, category.label]));

const state = { all: [], visible: [], index: 0, watched: new Set(), activeTab: "video" };
const questionState = {
  all: [],
  visible: [],
  index: 0,
  learned: new Set(),
  answerVisible: false,
  contentLinks: new Map(),
  currentLinkId: "",
};

const elements = {
  player: document.querySelector("#videoPlayer"),
  videoCard: document.querySelector("#videoCard"),
  statusPanel: document.querySelector("#statusPanel"),
  channel: document.querySelector("#videoChannel"),
  caption: document.querySelector("#videoCaption"),
  published: document.querySelector("#publishedAt"),
  sourceLink: document.querySelector("#sourceLink"),
  watchStatus: document.querySelector("#watchStatus"),
  toggleWatched: document.querySelector("#toggleWatchedButton"),
  navigation: document.querySelector("#videoNavigation"),
  previous: document.querySelector("#previousButton"),
  next: document.querySelector("#nextButton"),
  position: document.querySelector("#currentPosition"),
  total: document.querySelector("#totalVideos"),
  watchedCount: document.querySelector("#watchedCount"),
  visibleCount: document.querySelector("#visibleCount"),
  nextUnwatched: document.querySelector("#nextUnwatchedButton"),
  shuffle: document.querySelector("#shuffleButton"),
  channelFilter: document.querySelector("#channelFilter"),
  clearFilters: document.querySelector("#clearFilters"),
  questionCard: document.querySelector("#questionCard"),
  questionStatus: document.querySelector("#questionStatus"),
  questionLevel: document.querySelector("#questionLevel"),
  questionTopics: document.querySelector("#questionTopics"),
  questionPrompt: document.querySelector("#questionPrompt"),
  questionAnswer: document.querySelector("#questionAnswer"),
  questionAnswerText: document.querySelector("#questionAnswerText"),
  questionExplanation: document.querySelector("#questionExplanation"),
  questionExampleBlock: document.querySelector("#questionExampleBlock"),
  questionExample: document.querySelector("#questionExample"),
  questionFollowUpsBlock: document.querySelector("#questionFollowUpsBlock"),
  questionFollowUps: document.querySelector("#questionFollowUps"),
  toggleLearned: document.querySelector("#toggleLearnedButton"),
  questionNavigation: document.querySelector("#questionNavigation"),
  previousQuestion: document.querySelector("#previousQuestionButton"),
  nextQuestion: document.querySelector("#nextQuestionButton"),
  questionPosition: document.querySelector("#currentQuestionPosition"),
  questionTotal: document.querySelector("#totalQuestions"),
  learnedQuestionCount: document.querySelector("#learnedQuestionCount"),
  shuffleQuestions: document.querySelector("#shuffleQuestionsButton"),
  questionContents: document.querySelector("#questionContents"),
  questionContentsList: document.querySelector("#questionContentsList"),
  questionTopicFilter: document.querySelector("#questionTopicFilter"),
  questionLevelFilter: document.querySelector("#questionLevelFilter"),
  clearQuestionFilters: document.querySelector("#clearQuestionFilters"),
  videoTab: document.querySelector("#videoTab"),
  questionTab: document.querySelector("#questionTab"),
  videoPanel: document.querySelector("#videoPanel"),
  questionPanel: document.querySelector("#questionPanel"),
};

// ---------- Shared helpers ----------

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    console.warn(`Không thể đọc ${key}.`, error);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Không thể lưu ${key}.`, error);
  }
}

function loadStoredSet(key) {
  const saved = readStorage(key, []);
  return new Set(Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : []);
}

function saveStoredSet(key, values) {
  writeStorage(key, [...values]);
}

function shuffleInPlace(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [items[index], items[target]] = [items[target], items[index]];
  }
}

function wrapIndex(index, offset, length) {
  return (index + offset + length) % length;
}

function appendOption(select, value, label) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  select.append(option);
}

function setActiveTab(tab) {
  state.activeTab = tab;
  writeStorage(ACTIVE_TAB_STORAGE_KEY, tab);
  const videoActive = tab === "video";
  elements.videoTab.setAttribute("aria-selected", String(videoActive));
  elements.questionTab.setAttribute("aria-selected", String(!videoActive));
  elements.videoPanel.hidden = !videoActive;
  elements.questionPanel.hidden = videoActive;
}

function loadActiveTab() {
  return readStorage(ACTIVE_TAB_STORAGE_KEY, "video") === "question" ? "question" : "video";
}

// ---------- Videos ----------

function safeLocalVideo(value) {
  return typeof value === "string" && /^data\/videos\/[A-Za-z0-9_-]+\.mp4$/.test(value) ? value : null;
}

function safeTikTokUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (url.hostname === "tiktok.com" || url.hostname.endsWith(".tiktok.com")) ? url.href : null;
  } catch {
    return null;
  }
}

function isVideo(value) {
  return Boolean(value && typeof value.id === "string" && safeLocalVideo(value.localVideo));
}

function setStatus(title, message, icon = "i") {
  elements.statusPanel.querySelector("h2").textContent = title;
  elements.statusPanel.querySelector("p").textContent = message;
  elements.statusPanel.querySelector(".status-icon").textContent = icon;
  elements.statusPanel.hidden = false;
  elements.videoCard.hidden = true;
  elements.navigation.hidden = true;
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" }).format(date);
}

function findNextUnwatchedIndex() {
  for (let offset = 1; offset < state.visible.length; offset += 1) {
    const index = wrapIndex(state.index, offset, state.visible.length);
    if (!state.watched.has(state.visible[index].id)) return index;
  }
  return -1;
}

function renderWatchState() {
  if (!state.visible.length) return;
  const watched = state.watched.has(state.visible[state.index].id);
  const watchedCount = state.visible.filter((item) => state.watched.has(item.id)).length;

  elements.watchStatus.textContent = watched ? "✓ Đã xem" : "Chưa xem";
  elements.watchStatus.classList.toggle("is-watched", watched);
  elements.toggleWatched.textContent = watched ? "↶ Đánh dấu chưa xem" : "✓ Đánh dấu đã xem";
  elements.toggleWatched.setAttribute("aria-pressed", String(watched));
  elements.watchedCount.textContent = String(watchedCount);
  elements.visibleCount.textContent = String(state.visible.length);
  elements.nextUnwatched.disabled = findNextUnwatchedIndex() === -1;
}

function setCurrentWatched(watched) {
  if (!state.visible.length) return;
  const id = state.visible[state.index].id;
  if (watched) state.watched.add(id);
  else state.watched.delete(id);
  saveStoredSet(WATCHED_STORAGE_KEY, state.watched);
  renderWatchState();
}

function toggleCurrentWatched() {
  if (!state.visible.length) return;
  setCurrentWatched(!state.watched.has(state.visible[state.index].id));
}

function moveToNextUnwatched() {
  const index = findNextUnwatchedIndex();
  if (index === -1) return;
  state.index = index;
  renderVideo();
}

function renderVideo() {
  if (!state.visible.length) {
    setStatus("Không có video phù hợp", "Hãy đổi bộ lọc hoặc chạy crawler để tải video.", "∅");
    elements.shuffle.disabled = true;
    return;
  }

  const item = state.visible[state.index];
  const localVideo = safeLocalVideo(item.localVideo);
  const sourceUrl = safeTikTokUrl(item.videoUrl);
  const single = state.visible.length < 2;
  elements.statusPanel.hidden = true;
  elements.videoCard.hidden = false;
  elements.navigation.hidden = false;
  elements.shuffle.disabled = single;

  elements.player.pause();
  if (elements.player.getAttribute("src") !== localVideo) {
    elements.player.src = localVideo;
    elements.player.load();
  }
  elements.channel.textContent = item.channel || "TikTok";
  elements.caption.textContent = typeof item.description === "string" ? item.description.trim() : "";
  elements.caption.hidden = !elements.caption.textContent;
  elements.published.textContent = formatDate(item.publishedAt);
  elements.published.hidden = !elements.published.textContent;
  elements.sourceLink.hidden = !sourceUrl;
  if (sourceUrl) elements.sourceLink.href = sourceUrl;
  else elements.sourceLink.removeAttribute("href");

  elements.position.textContent = String(state.index + 1);
  elements.total.textContent = String(state.visible.length);
  elements.previous.disabled = single;
  elements.next.disabled = single;
  renderWatchState();
}

function move(offset) {
  if (state.visible.length < 2) return;
  state.index = wrapIndex(state.index, offset, state.visible.length);
  renderVideo();
}

function applyFilter() {
  const channel = elements.channelFilter.value;
  state.visible = state.all.filter((item) => !channel || item.channel === channel);
  state.index = 0;
  renderVideo();
}

function shuffleVideos() {
  shuffleInPlace(state.visible);
  state.index = 0;
  renderVideo();
}

function useVideos(payload) {
  if (!Array.isArray(payload)) throw new Error("videos.json phải là một mảng JSON");
  state.all = payload.filter(isVideo);
  state.visible = [...state.all];
  [...new Set(state.all.map((item) => item.channel).filter(Boolean))].sort()
    .forEach((channel) => appendOption(elements.channelFilter, channel, channel));
  if (!state.all.length) {
    setStatus("Chưa có video", "Chạy ./crawl.sh để tải MP4 và tạo lại dữ liệu cho trang.", "+");
    return;
  }
  renderVideo();
}

async function loadVideos() {
  if (Array.isArray(globalThis.BACKEND_RECALL_VIDEOS)) {
    useVideos(globalThis.BACKEND_RECALL_VIDEOS);
    return;
  }
  if (window.location.protocol === "file:") {
    setStatus("Chưa có dữ liệu tĩnh", "Chạy python -m crawler rebuild rồi mở lại trang.", "!");
    return;
  }
  try {
    const response = await fetch("data/videos.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    useVideos(await response.json());
  } catch (error) {
    console.error(error);
    setStatus("Không thể đọc dữ liệu", "Kiểm tra data/videos.json rồi tải lại trang.", "!");
  }
}

// ---------- Questions ----------

function isNonEmptyString(value) {
  return typeof value === "string" && Boolean(value.trim());
}

function isFollowUp(value) {
  return Boolean(value && isNonEmptyString(value.question) && isNonEmptyString(value.answer));
}

function isQuestion(value) {
  return Boolean(
    value
      && typeof value.id === "string"
      && QUESTION_CATEGORY_LABELS.has(value.id.split("-", 1)[0])
      && QUESTION_LEVELS.includes(value.level)
      && Array.isArray(value.topics)
      && ["section", "question", "answer"].every((field) => isNonEmptyString(value[field]))
      && Array.isArray(value.explanation)
      && value.explanation.length > 0
      && value.explanation.every(isNonEmptyString)
      && (value.example === undefined || isNonEmptyString(value.example))
      && (value.followUps === undefined || (Array.isArray(value.followUps) && value.followUps.every(isFollowUp))),
  );
}

function currentQuestion() {
  return questionState.visible[questionState.index];
}

function filterQuestions() {
  const category = elements.questionTopicFilter.value;
  const level = elements.questionLevelFilter.value;
  questionState.visible = questionState.all.filter((item) => (
    (!category || item.category === category)
    && (!level || item.level === level)
  ));
}

function saveQuestionSession() {
  if (!questionState.visible.length) return;
  writeStorage(QUESTION_SESSION_STORAGE_KEY, {
    category: elements.questionTopicFilter.value,
    level: elements.questionLevelFilter.value,
    questionId: currentQuestion().id,
    answerVisible: questionState.answerVisible,
  });
}

function restoreQuestionSession() {
  const saved = readStorage(QUESTION_SESSION_STORAGE_KEY, null);
  if (!saved || typeof saved !== "object") return false;
  const hasOption = (select, value) => typeof value === "string" && [...select.options].some((option) => option.value === value);
  if (hasOption(elements.questionTopicFilter, saved.category)) elements.questionTopicFilter.value = saved.category;
  if (hasOption(elements.questionLevelFilter, saved.level)) elements.questionLevelFilter.value = saved.level;

  filterQuestions();
  const index = questionState.visible.findIndex((item) => item.id === saved.questionId);
  questionState.index = Math.max(index, 0);
  questionState.answerVisible = index !== -1 && Boolean(saved.answerVisible);
  renderQuestion();
  return true;
}

function setQuestionStatus(message) {
  elements.questionStatus.textContent = message;
  elements.questionStatus.hidden = false;
  elements.questionCard.hidden = true;
  elements.questionNavigation.hidden = true;
}

function renderParagraphs(container, paragraphs) {
  container.replaceChildren(...paragraphs.map((paragraph) => {
    const element = document.createElement("p");
    element.textContent = paragraph.trim();
    return element;
  }));
}

function renderFollowUps(followUps = []) {
  elements.questionFollowUps.replaceChildren(...followUps.map((followUp) => {
    const details = document.createElement("details");
    details.className = "question-follow-up";
    const summary = document.createElement("summary");
    summary.textContent = followUp.question;
    const answer = document.createElement("p");
    answer.textContent = followUp.answer;
    details.append(summary, answer);
    return details;
  }));
  elements.questionFollowUpsBlock.hidden = !followUps.length;
}

function renderCurrentContentLink(id) {
  questionState.contentLinks.get(questionState.currentLinkId)?.removeAttribute("aria-current");
  const link = questionState.contentLinks.get(id);
  questionState.currentLinkId = id;
  if (!link) return;
  link.setAttribute("aria-current", "true");
  link.closest("details").open = true;
}

function renderQuestion() {
  if (!questionState.visible.length) {
    setQuestionStatus("Không có câu hỏi phù hợp với bộ lọc hiện tại.");
    elements.shuffleQuestions.disabled = true;
    return;
  }
  const item = currentQuestion();
  const learned = questionState.learned.has(item.id);
  const single = questionState.visible.length < 2;
  elements.questionStatus.hidden = true;
  elements.shuffleQuestions.disabled = single;
  elements.questionCard.hidden = false;
  elements.questionNavigation.hidden = false;
  elements.questionLevel.textContent = item.level === "senior" ? "Senior" : "Middle";
  elements.questionLevel.classList.toggle("is-senior", item.level === "senior");
  elements.questionTopics.textContent = [QUESTION_CATEGORY_LABELS.get(item.category), item.section, ...item.topics].join(" · ");
  elements.questionPrompt.textContent = item.question;
  elements.questionAnswerText.textContent = item.answer;
  renderParagraphs(elements.questionExplanation, item.explanation);
  elements.questionExample.textContent = item.example || "";
  elements.questionExampleBlock.hidden = !item.example;
  renderFollowUps(item.followUps);
  elements.questionAnswer.hidden = !questionState.answerVisible;
  elements.questionCard.setAttribute("aria-expanded", String(questionState.answerVisible));
  elements.toggleLearned.textContent = learned ? "↶ Đánh dấu chưa trả lời" : "✓ Đánh dấu đã trả lời";
  elements.toggleLearned.setAttribute("aria-pressed", String(learned));
  elements.questionPosition.textContent = String(questionState.index + 1);
  elements.questionTotal.textContent = String(questionState.visible.length);
  elements.learnedQuestionCount.textContent = String(questionState.visible.filter((question) => questionState.learned.has(question.id)).length);
  elements.previousQuestion.disabled = single;
  elements.nextQuestion.disabled = single;
  renderCurrentContentLink(item.id);
  saveQuestionSession();
}

function applyQuestionFilters() {
  filterQuestions();
  questionState.index = 0;
  questionState.answerVisible = false;
  renderQuestion();
}

function learnedMark(id) {
  return questionState.learned.has(id) ? "✓" : "○";
}

function renderQuestionContents() {
  questionState.contentLinks.clear();
  questionState.currentLinkId = "";
  const groups = QUESTION_CATEGORIES.map((category) => {
    const questions = questionState.all.filter((item) => item.category === category.id);
    if (!questions.length) return null;
    const group = document.createElement("details");
    group.className = "question-content-group";
    const summary = document.createElement("summary");
    summary.textContent = `${category.label} (${questions.length})`;
    group.append(summary);

    let list = null;
    questions.forEach((item, position) => {
      if (!list || list.dataset.section !== item.section) {
        const heading = document.createElement("p");
        heading.className = "question-content-section";
        heading.textContent = item.section;
        list = document.createElement("ol");
        list.dataset.section = item.section;
        list.start = position + 1;
        group.append(heading, list);
      }
      const button = document.createElement("button");
      button.type = "button";
      button.className = "question-content-link";
      button.dataset.questionId = item.id;
      const mark = document.createElement("span");
      mark.className = "question-content-mark";
      mark.textContent = learnedMark(item.id);
      button.append(mark, ` ${item.question}`);
      const entry = document.createElement("li");
      entry.append(button);
      list.append(entry);
      questionState.contentLinks.set(item.id, button);
    });
    return group;
  }).filter(Boolean);
  elements.questionContentsList.replaceChildren(...groups);
  elements.questionContents.hidden = !groups.length;
}

function toggleCurrentQuestionLearned() {
  if (!questionState.visible.length) return;
  const { id } = currentQuestion();
  if (questionState.learned.has(id)) questionState.learned.delete(id);
  else questionState.learned.add(id);
  saveStoredSet(LEARNED_QUESTIONS_STORAGE_KEY, questionState.learned);
  const mark = questionState.contentLinks.get(id)?.querySelector(".question-content-mark");
  if (mark) mark.textContent = learnedMark(id);
  renderQuestion();
}

function shuffleQuestions() {
  shuffleInPlace(questionState.visible);
  questionState.index = 0;
  questionState.answerVisible = false;
  renderQuestion();
}

function moveQuestion(offset) {
  if (questionState.visible.length < 2) return;
  questionState.index = wrapIndex(questionState.index, offset, questionState.visible.length);
  questionState.answerVisible = false;
  renderQuestion();
}

function toggleQuestionAnswer() {
  questionState.answerVisible = !questionState.answerVisible;
  renderQuestion();
}

function showQuestionById(id) {
  let index = questionState.visible.findIndex((item) => item.id === id);
  if (index === -1) {
    elements.questionTopicFilter.value = "";
    elements.questionLevelFilter.value = "";
    filterQuestions();
    index = questionState.visible.findIndex((item) => item.id === id);
  }
  if (index === -1) return;
  questionState.index = index;
  questionState.answerVisible = false;
  renderQuestion();
  elements.questionCard.scrollIntoView({ behavior: "smooth", block: "start" });
}

function useQuestions(payload) {
  if (!Array.isArray(payload)) throw new Error("Bộ câu hỏi phải là một mảng");
  const categoryOrder = new Map(QUESTION_CATEGORIES.map((category, index) => [category.id, index]));
  // Giữ nguyên thứ tự tác giả trong từng chủ đề; chỉ sắp xếp ổn định theo thứ tự chủ đề.
  questionState.all = payload
    .filter(isQuestion)
    .map((item) => ({ ...item, category: item.id.split("-", 1)[0] }))
    .sort((left, right) => categoryOrder.get(left.category) - categoryOrder.get(right.category));
  questionState.visible = [...questionState.all];
  QUESTION_CATEGORIES
    .filter((category) => questionState.all.some((item) => item.category === category.id))
    .forEach((category) => appendOption(elements.questionTopicFilter, category.id, category.label));
  if (!questionState.all.length) {
    setQuestionStatus("Chưa có bộ câu hỏi hợp lệ.");
    return;
  }
  renderQuestionContents();
  if (!restoreQuestionSession()) renderQuestion();
}

function loadQuestions() {
  if (Array.isArray(globalThis.BACKEND_RECALL_QUESTION_BANK)) {
    useQuestions(globalThis.BACKEND_RECALL_QUESTION_BANK);
    return;
  }
  setQuestionStatus("Không thể đọc dữ liệu câu hỏi tĩnh trong data/questions/.");
}

// ---------- Events ----------

elements.previous.addEventListener("click", () => move(-1));
elements.next.addEventListener("click", () => move(1));
elements.nextUnwatched.addEventListener("click", moveToNextUnwatched);
elements.toggleWatched.addEventListener("click", toggleCurrentWatched);
elements.player.addEventListener("ended", () => setCurrentWatched(true));
elements.shuffle.addEventListener("click", shuffleVideos);
elements.channelFilter.addEventListener("change", applyFilter);
elements.clearFilters.addEventListener("click", () => {
  elements.channelFilter.value = "";
  applyFilter();
});
elements.previousQuestion.addEventListener("click", () => moveQuestion(-1));
elements.nextQuestion.addEventListener("click", () => moveQuestion(1));
elements.toggleLearned.addEventListener("click", toggleCurrentQuestionLearned);
elements.shuffleQuestions.addEventListener("click", shuffleQuestions);
elements.questionTopicFilter.addEventListener("change", applyQuestionFilters);
elements.questionLevelFilter.addEventListener("change", applyQuestionFilters);
elements.clearQuestionFilters.addEventListener("click", () => {
  elements.questionTopicFilter.value = "";
  elements.questionLevelFilter.value = "";
  applyQuestionFilters();
});
elements.questionContentsList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-question-id]");
  if (button) showQuestionById(button.dataset.questionId);
});
elements.videoTab.addEventListener("click", () => setActiveTab("video"));
elements.questionTab.addEventListener("click", () => setActiveTab("question"));
elements.questionCard.addEventListener("click", (event) => {
  if (event.target !== elements.questionCard) return;
  toggleQuestionAnswer();
});
document.addEventListener("keydown", (event) => {
  const tag = document.activeElement?.tagName;
  if (["SELECT", "INPUT", "TEXTAREA"].includes(tag)) return;
  const onButton = ["BUTTON", "A", "SUMMARY"].includes(tag);
  if (state.activeTab === "video") {
    if (onButton) return;
    if (event.key === "ArrowLeft") move(-1);
    else if (event.key === "ArrowRight") move(1);
    else if (event.key.toLowerCase() === "n") moveToNextUnwatched();
  } else if (state.activeTab === "question") {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveQuestion(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveQuestion(1);
    } else if (!onButton && event.key === "Enter") {
      event.preventDefault();
      toggleCurrentQuestionLearned();
    } else if (!onButton && (event.key === " " || event.key === "Spacebar")) {
      event.preventDefault();
      toggleQuestionAnswer();
    }
  }
});

state.watched = loadStoredSet(WATCHED_STORAGE_KEY);
questionState.learned = loadStoredSet(LEARNED_QUESTIONS_STORAGE_KEY);
// Bản deploy chỉ có câu hỏi: <html data-mode="questions"> (do scripts/build-questions-site.sh gắn vào).
const QUESTIONS_ONLY = document.documentElement.dataset.mode === "questions";
if (QUESTIONS_ONLY) {
  document.querySelector(".content-tabs").hidden = true;
  state.activeTab = "question";
  elements.videoPanel.hidden = true;
  elements.questionPanel.hidden = false;
} else {
  setActiveTab(loadActiveTab());
  loadVideos();
}
loadQuestions();
