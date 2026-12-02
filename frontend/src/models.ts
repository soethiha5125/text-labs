export type DayStatus = "completed" | "next" | "upcoming";

export interface RoadmapDay {
  day: number;
  title: string;
  summary: string;
  status: DayStatus;
}

export interface Roadmap {
  title: string;
  days: RoadmapDay[];
}

export interface LessonExample {
  command: string;
  explanation: string;
}

export interface Lesson {
  id: string;
  day: number;
  title: string;
  objectives: string[];
  explanation: string;
  syntax: string[];
  examples: LessonExample[];
  commonMistakes: string[];
  productionUseCases: string[];
  challengeIds: string[];
}

export type ChallengeDifficulty = "beginner" | "intermediate" | "advanced";

export interface ChallengeSampleFile {
  name: string;
  content: string;
}

export interface ChallengeSolution {
  summary: string;
  commands: string[];
  explanation: string;
}

export interface Challenge {
  id: string;
  lessonId: string;
  title: string;
  scenario: string;
  instructions: string[];
  sampleFiles: ChallengeSampleFile[];
  difficulty: ChallengeDifficulty;
  expectedOutcome: string;
  hints: string[];
  solution: ChallengeSolution;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item: unknown) => typeof item === "string");
}

function isRoadmapDay(value: unknown): value is RoadmapDay {
  return isRecord(value)
    && typeof value["day"] === "number"
    && typeof value["title"] === "string"
    && typeof value["summary"] === "string"
    && (value["status"] === "completed" || value["status"] === "next" || value["status"] === "upcoming");
}

export function isRoadmap(value: unknown): value is Roadmap {
  if (!isRecord(value) || typeof value["title"] !== "string") {
    return false;
  }

  const days = value["days"];
  return Array.isArray(days) && days.every(isRoadmapDay);
}

function isLessonExample(value: unknown): value is LessonExample {
  return isRecord(value)
    && typeof value["command"] === "string"
    && typeof value["explanation"] === "string";
}

function isLesson(value: unknown): value is Lesson {
  if (!isRecord(value)) return false;
  const examples = value["examples"];
  return typeof value["id"] === "string"
    && typeof value["day"] === "number"
    && typeof value["title"] === "string"
    && isStringArray(value["objectives"])
    && typeof value["explanation"] === "string"
    && isStringArray(value["syntax"])
    && Array.isArray(examples)
    && examples.every(isLessonExample)
    && isStringArray(value["commonMistakes"])
    && isStringArray(value["productionUseCases"])
    && isStringArray(value["challengeIds"]);
}

export function isLessonList(value: unknown): value is Lesson[] {
  return Array.isArray(value) && value.every(isLesson);
}

function isChallengeSampleFile(value: unknown): value is ChallengeSampleFile {
  return isRecord(value)
    && typeof value["name"] === "string"
    && typeof value["content"] === "string";
}

function isChallengeSolution(value: unknown): value is ChallengeSolution {
  return isRecord(value)
    && typeof value["summary"] === "string"
    && isStringArray(value["commands"])
    && typeof value["explanation"] === "string";
}

function isChallenge(value: unknown): value is Challenge {
  if (!isRecord(value)) return false;
  const sampleFiles = value["sampleFiles"];
  return typeof value["id"] === "string"
    && typeof value["lessonId"] === "string"
    && typeof value["title"] === "string"
    && typeof value["scenario"] === "string"
    && isStringArray(value["instructions"])
    && Array.isArray(sampleFiles)
    && sampleFiles.every(isChallengeSampleFile)
    && (value["difficulty"] === "beginner"
      || value["difficulty"] === "intermediate"
      || value["difficulty"] === "advanced")
    && typeof value["expectedOutcome"] === "string"
    && isStringArray(value["hints"])
    && isChallengeSolution(value["solution"]);
}

export function isChallengeList(value: unknown): value is Challenge[] {
  return Array.isArray(value) && value.every(isChallenge);
}
