export enum HumanityDimension {
  CONTRADICTION = "contradiction",
  MORTALITY = "mortality",
  EMBODIMENT = "embodiment",
  VULNERABILITY = "vulnerability",
  ABSURDITY = "absurdity",
  CARE = "care",
  SURPRISE = "surprise",
  SHAME = "shame",
  GIFT = "gift",
  INCOMPLETENESS = "incompleteness"
}

export interface Question {
  id: string;
  text: string;
  dimension: HumanityDimension;
  what_human_reveals: string;
  what_ai_reveals: string;
  follow_ups: string[];
}

export interface ResponseAnalysis {
  questionId: string;
  humanityScore: number; // 0.0 to 1.0
  signalsDetected: string[];
  reasoning: string;
}

export interface AssessmentResult {
  determination: "human" | "uncertain" | "likely_ai";
  overallScore: number;
  dimensionScores: Record<HumanityDimension, number>;
  signature: Record<string, string>;
  metaInsight: string;
  reasoning: string;
}

export interface SessionState {
  status: 'intro' | 'test' | 'computing' | 'results' | 'error';
  currentQuestionIndex: number;
  questions: Question[];
  responses: Record<string, string>; // questionId -> userText
  analyses: Record<string, ResponseAnalysis>; // questionId -> AI Analysis
  result: AssessmentResult | null;
}