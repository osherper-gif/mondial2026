export const SCORING_RULES = {
  winner: 5,
  draw: 5,
  goalDifference: 5,
  exactScore: 10,
  advancement: 10,
} as const;

export type ScoringRuleKey = keyof typeof SCORING_RULES;
