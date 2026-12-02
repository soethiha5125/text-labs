import { getVisibleHints, isSolutionVisible } from "./content.js";
import {
  isChallengeList,
  isLessonList,
  isRoadmap,
  type Challenge,
  type Lesson,
  type Roadmap,
} from "./models.js";

type AppView = "dashboard" | "lessons" | "challenges";

const roadmapList = document.querySelector<HTMLDivElement>("#roadmap-list");
const roadmapCount = document.querySelector<HTMLSpanElement>("#roadmap-count");
const completedCount = document.querySelector<HTMLSpanElement>("#completed-count");
const totalCount = document.querySelector<HTMLSpanElement>("#total-count");
const progressFill = document.querySelector<HTMLDivElement>("#progress-fill");
const progressTrack = document.querySelector<HTMLDivElement>(".progress-track");
const progressPercent = document.querySelector<HTMLElement>("#progress-percent");
const nextDay = document.querySelector<HTMLElement>("#next-day");
const nextTitle = document.querySelector<HTMLElement>("#next-title");
const continueLink = document.querySelector<HTMLAnchorElement>("#continue-learning");
const continueLabel = document.querySelector<HTMLSpanElement>("#continue-label");
const roadmapError = document.querySelector<HTMLParagraphElement>("#roadmap-error");
const navigationButtons = document.querySelectorAll<HTMLButtonElement>("[data-view]");
const viewPanels = document.querySelectorAll<HTMLElement>("[data-view-panel]");
const lessonList = document.querySelector<HTMLElement>("#lesson-list");
const lessonDetail = document.querySelector<HTMLElement>("#lesson-detail");
const lessonError = document.querySelector<HTMLParagraphElement>("#lesson-error");
const challengeList = document.querySelector<HTMLElement>("#challenge-list");
const challengeDetail = document.querySelector<HTMLElement>("#challenge-detail");
const challengeError = document.querySelector<HTMLParagraphElement>("#challenge-error");

let lessons: Lesson[] = [];
let challenges: Challenge[] = [];
let selectedLessonId: string | null = null;
let selectedChallengeId: string | null = null;
let visibleHintCount = 0;
let solutionRequested = false;

function setActiveView(view: AppView): void {
  for (const panel of viewPanels) {
    panel.hidden = panel.dataset["viewPanel"] !== view;
  }

  for (const button of navigationButtons) {
    const isActive = button.dataset["view"] === view;
    button.classList.toggle("nav-link-active", isActive);
    if (isActive) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
}

function renderRoadmap(roadmap: Roadmap): void {
  if (!roadmapList || !roadmapCount || !completedCount || !totalCount || !progressFill
    || !progressTrack || !progressPercent || !nextDay || !nextTitle || !continueLink
    || !continueLabel || !roadmapError) {
    throw new Error("The dashboard is missing a required roadmap element.");
  }

  const completedDays = roadmap.days.filter((day) => day.status === "completed").length;
  const next = roadmap.days.find((day) => day.status === "next");
  const percent = roadmap.days.length === 0 ? 0 : Math.round((completedDays / roadmap.days.length) * 100);

  roadmapList.replaceChildren();
  for (const day of roadmap.days) {
    const item = document.createElement("article");
    item.className = `roadmap-item is-${day.status}`;
    item.id = `day-${day.day}`;

    const number = document.createElement("span");
    number.className = "day-number";
    number.textContent = String(day.day).padStart(2, "0");

    const copy = document.createElement("div");
    copy.className = "day-copy";
    const title = document.createElement("p");
    title.className = "day-title";
    title.textContent = day.title;
    const summary = document.createElement("p");
    summary.className = "day-summary";
    summary.textContent = day.summary;
    copy.append(title, summary);

    const status = document.createElement("span");
    status.className = "day-status";
    status.textContent = day.status === "completed" ? "COMPLETE" : day.status === "next" ? "UP NEXT" : "UPCOMING";

    item.append(number, copy, status);
    roadmapList.append(item);
  }

  completedCount.textContent = String(completedDays);
  totalCount.textContent = String(roadmap.days.length);
  progressFill.style.width = `${percent}%`;
  progressTrack.setAttribute("aria-valuemax", String(roadmap.days.length));
  progressTrack.setAttribute("aria-valuenow", String(completedDays));
  progressPercent.textContent = `${percent}%`;
  roadmapCount.textContent = `${roadmap.days.length} days`;
  nextDay.textContent = next ? `Day ${next.day}` : "Roadmap complete";
  nextTitle.textContent = next?.title ?? "You've completed the learning path.";
  continueLink.href = next ? `#day-${next.day}` : "#roadmap";
  continueLabel.textContent = next ? `Continue to Day ${next.day}` : "Review learning path";
}

function addTextList(parent: HTMLElement, heading: string, entries: string[]): void {
  const section = document.createElement("section");
  section.className = "detail-section";
  const title = document.createElement("h3");
  title.textContent = heading;
  section.append(title);
  const list = document.createElement("ul");
  for (const entry of entries) {
    const item = document.createElement("li");
    item.textContent = entry;
    list.append(item);
  }
  section.append(list);
  parent.append(section);
}

function renderLessonList(): void {
  if (!lessonList) return;
  lessonList.replaceChildren();

  for (const lesson of lessons) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "content-list-item";
    button.dataset["lessonId"] = lesson.id;
    button.setAttribute("aria-pressed", String(lesson.id === selectedLessonId));
    button.textContent = `Day ${lesson.day} · ${lesson.title}`;
    button.addEventListener("click", () => renderLessonDetail(lesson));
    lessonList.append(button);
  }
}

function renderLessonDetail(lesson: Lesson): void {
  if (!lessonDetail) return;
  selectedLessonId = lesson.id;
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-lesson-id]")) {
    button.setAttribute("aria-pressed", String(button.dataset["lessonId"] === lesson.id));
  }
  lessonDetail.replaceChildren();

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = `DAY ${lesson.day} · LESSON`;
  const title = document.createElement("h2");
  title.textContent = lesson.title;
  const explanation = document.createElement("p");
  explanation.className = "lesson-explanation";
  explanation.textContent = lesson.explanation;
  lessonDetail.append(eyebrow, title, explanation);

  addTextList(lessonDetail, "Learning objectives", lesson.objectives);
  addTextList(lessonDetail, "Syntax", lesson.syntax);

  const examples = document.createElement("section");
  examples.className = "detail-section";
  const examplesTitle = document.createElement("h3");
  examplesTitle.textContent = "Examples";
  examples.append(examplesTitle);
  for (const example of lesson.examples) {
    const block = document.createElement("div");
    block.className = "example-block";
    const command = document.createElement("code");
    command.textContent = example.command;
    const description = document.createElement("p");
    description.textContent = example.explanation;
    block.append(command, description);
    examples.append(block);
  }
  lessonDetail.append(examples);

  addTextList(lessonDetail, "Common mistakes", lesson.commonMistakes);
  addTextList(lessonDetail, "Production use cases", lesson.productionUseCases);

  if (lesson.challengeIds.length > 0) {
    const linkedChallenges = challenges.filter((challenge) => lesson.challengeIds.includes(challenge.id));
    if (linkedChallenges.length > 0) {
      const section = document.createElement("section");
      section.className = "detail-section";
      const heading = document.createElement("h3");
      heading.textContent = "Related challenges";
      section.append(heading);
      for (const challenge of linkedChallenges) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "inline-action";
        button.textContent = challenge.title;
        button.addEventListener("click", () => {
          selectChallenge(challenge);
          setActiveView("challenges");
        });
        section.append(button);
      }
      lessonDetail.append(section);
    }
  }
}

function renderChallengeList(): void {
  if (!challengeList) return;
  challengeList.replaceChildren();

  for (const challenge of challenges) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "content-list-item";
    button.dataset["challengeId"] = challenge.id;
    button.setAttribute("aria-pressed", String(challenge.id === selectedChallengeId));
    button.textContent = challenge.title;
    button.addEventListener("click", () => selectChallenge(challenge));
    challengeList.append(button);
  }
}

function selectChallenge(challenge: Challenge): void {
  if (selectedChallengeId !== challenge.id) {
    selectedChallengeId = challenge.id;
    visibleHintCount = 0;
    solutionRequested = false;
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-challenge-id]")) {
    button.setAttribute("aria-pressed", String(button.dataset["challengeId"] === challenge.id));
  }
  renderChallengeDetail(challenge);
}

function renderChallengeDetail(challenge: Challenge): void {
  if (!challengeDetail) return;
  challengeDetail.replaceChildren();

  const difficulty = document.createElement("span");
  difficulty.className = "difficulty-pill";
  difficulty.textContent = challenge.difficulty;
  const title = document.createElement("h2");
  title.textContent = challenge.title;
  const scenarioHeading = document.createElement("h3");
  scenarioHeading.textContent = "Scenario";
  const scenario = document.createElement("p");
  scenario.textContent = challenge.scenario;
  challengeDetail.append(difficulty, title, scenarioHeading, scenario);

  addTextList(challengeDetail, "Your task", challenge.instructions);

  const sampleSection = document.createElement("section");
  sampleSection.className = "detail-section";
  const sampleHeading = document.createElement("h3");
  sampleHeading.textContent = "Sample files";
  sampleSection.append(sampleHeading);
  for (const file of challenge.sampleFiles) {
    const fileName = document.createElement("p");
    fileName.className = "sample-file-name";
    fileName.textContent = file.name;
    const contents = document.createElement("pre");
    contents.className = "sample-file-content";
    contents.textContent = file.content;
    sampleSection.append(fileName, contents);
  }
  challengeDetail.append(sampleSection);

  const expected = document.createElement("section");
  expected.className = "detail-section expected-outcome";
  const expectedHeading = document.createElement("h3");
  expectedHeading.textContent = "Expected outcome";
  const expectedText = document.createElement("p");
  expectedText.textContent = challenge.expectedOutcome;
  expected.append(expectedHeading, expectedText);
  challengeDetail.append(expected);

  const hintsSection = document.createElement("section");
  hintsSection.className = "detail-section";
  const hintsHeading = document.createElement("h3");
  hintsHeading.textContent = "Progressive hints";
  hintsSection.append(hintsHeading);
  const visibleHints = getVisibleHints(challenge.hints, visibleHintCount);
  if (visibleHints.length > 0) {
    const hints = document.createElement("ol");
    for (const hint of visibleHints) {
      const item = document.createElement("li");
      item.textContent = hint;
      hints.append(item);
    }
    hintsSection.append(hints);
  }

  if (visibleHints.length < challenge.hints.length) {
    const hintButton = document.createElement("button");
    hintButton.type = "button";
    hintButton.className = "secondary-action";
    hintButton.textContent = visibleHints.length === 0 ? "Show a hint" : "Show next hint";
    hintButton.addEventListener("click", () => {
      visibleHintCount += 1;
      renderChallengeDetail(challenge);
    });
    hintsSection.append(hintButton);
  } else if (challenge.hints.length > 0) {
    const allHints = document.createElement("p");
    allHints.className = "muted-note";
    allHints.textContent = "All hints revealed.";
    hintsSection.append(allHints);
  }
  challengeDetail.append(hintsSection);

  const solutionSection = document.createElement("section");
  solutionSection.className = "detail-section solution-section";
  const solutionHeading = document.createElement("h3");
  solutionHeading.textContent = "Solution";
  solutionSection.append(solutionHeading);
  const revealButton = document.createElement("button");
  revealButton.type = "button";
  revealButton.className = "secondary-action";
  const solutionVisible = isSolutionVisible(false, solutionRequested);
  revealButton.setAttribute("aria-expanded", String(solutionVisible));
  revealButton.setAttribute("aria-controls", `solution-content-${challenge.id}`);
  revealButton.textContent = solutionRequested ? "Hide solution" : "Reveal solution";
  revealButton.addEventListener("click", () => {
    solutionRequested = !solutionRequested;
    renderChallengeDetail(challenge);
  });
  solutionSection.append(revealButton);

  const solutionContent = document.createElement("div");
  solutionContent.id = `solution-content-${challenge.id}`;
  solutionContent.hidden = !solutionVisible;
  if (solutionVisible) {
    const summary = document.createElement("p");
    summary.textContent = challenge.solution.summary;
    const commands = document.createElement("ul");
    for (const commandText of challenge.solution.commands) {
      const item = document.createElement("li");
      const command = document.createElement("code");
      command.textContent = commandText;
      item.append(command);
      commands.append(item);
    }
    const explanation = document.createElement("p");
    explanation.textContent = challenge.solution.explanation;
    solutionContent.append(summary, commands, explanation);
  }
  solutionSection.append(solutionContent);
  challengeDetail.append(solutionSection);
}

async function loadLessonData(): Promise<void> {
  if (!lessonError || !lessonList || !lessonDetail) {
    throw new Error("The lesson viewer is missing a required element.");
  }

  try {
    const response = await fetch("./data/lessons.json");
    if (!response.ok) throw new Error(`Lesson request failed (${response.status}).`);
    const data: unknown = await response.json();
    if (!isLessonList(data)) throw new Error("Lesson data is not in the expected format.");

    lessons = data;
    renderLessonList();
    if (lessons[0]) renderLessonDetail(lessons[0]);
  } catch (error) {
    lessonError.hidden = false;
    lessonError.textContent = error instanceof Error
      ? `Unable to load lessons: ${error.message}`
      : "Unable to load lessons.";
    lessonList.replaceChildren();
    lessonDetail.replaceChildren();
  }
}

async function loadChallengeData(): Promise<void> {
  if (!challengeError || !challengeList || !challengeDetail) {
    throw new Error("The challenge viewer is missing a required element.");
  }

  try {
    const response = await fetch("./data/challenges.json");
    if (!response.ok) throw new Error(`Challenge request failed (${response.status}).`);
    const data: unknown = await response.json();
    if (!isChallengeList(data)) throw new Error("Challenge data is not in the expected format.");

    challenges = data;
    renderChallengeList();
    if (challenges[0]) selectChallenge(challenges[0]);
    const selectedLesson = lessons.find((lesson) => lesson.id === selectedLessonId);
    if (selectedLesson) renderLessonDetail(selectedLesson);
  } catch (error) {
    challengeError.hidden = false;
    challengeError.textContent = error instanceof Error
      ? `Unable to load challenges: ${error.message}`
      : "Unable to load challenges.";
    challengeList.replaceChildren();
    challengeDetail.replaceChildren();
  }
}

function initNavigation(): void {
  for (const button of navigationButtons) {
    const view = button.dataset["view"];
    if (view === "dashboard" || view === "lessons" || view === "challenges") {
      button.addEventListener("click", () => setActiveView(view));
    }
  }
}

async function loadRoadmap(): Promise<void> {
  if (!roadmapError) throw new Error("The dashboard is missing its error message element.");

  try {
    const response = await fetch("./data/roadmap.json");
    if (!response.ok) throw new Error(`Roadmap request failed (${response.status}).`);

    const data: unknown = await response.json();
    if (!isRoadmap(data)) throw new Error("The roadmap data is not in the expected format.");
    renderRoadmap(data);
  } catch (error) {
    roadmapError.hidden = false;
    roadmapError.textContent = error instanceof Error
      ? `Unable to load the learning path: ${error.message}`
      : "Unable to load the learning path.";
    if (roadmapList) roadmapList.replaceChildren();
    if (nextDay) nextDay.textContent = "Roadmap unavailable";
  }
}

initNavigation();
void loadRoadmap();
void loadLessonData();
void loadChallengeData();
