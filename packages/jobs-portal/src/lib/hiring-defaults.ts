import type {
  CalendarAvailabilitySlot,
  ScorecardCriterion,
  ScreeningQuestion,
} from "../types";

export const DEFAULT_SCREENING_QUESTIONS: ScreeningQuestion[] = [
  {
    id: "q-intro",
    prompt: "Tell us about a recent project you led end-to-end.",
    guidance: "Cover ownership, constraints, and outcome in under two minutes.",
    timeLimitSeconds: 120,
  },
  {
    id: "q-collaboration",
    prompt: "Describe how you handle disagreement with a teammate.",
    guidance: "Focus on communication and resolution, not the conflict itself.",
    timeLimitSeconds: 90,
  },
  {
    id: "q-craft",
    prompt: "Walk through a technical decision you would revisit today.",
    guidance: "Explain tradeoffs and what you would change.",
    timeLimitSeconds: 120,
  },
];

export const DEFAULT_SCORECARD_CRITERIA: ScorecardCriterion[] = [
  {
    id: "c-communication",
    label: "Communication",
    description: "Clarity, structure, and listening",
    maxScore: 5,
  },
  {
    id: "c-problem-solving",
    label: "Problem solving",
    description: "Reasoning under ambiguity",
    maxScore: 5,
  },
  {
    id: "c-role-fit",
    label: "Role fit",
    description: "Alignment with the opening",
    maxScore: 5,
  },
  {
    id: "c-culture",
    label: "Collaboration",
    description: "Team instincts and ownership",
    maxScore: 5,
  },
];

export function buildDemoAvailability(
  fromDate = new Date(),
  days = 5,
): CalendarAvailabilitySlot[] {
  const slots: CalendarAvailabilitySlot[] = [];
  const base = new Date(fromDate);
  base.setHours(0, 0, 0, 0);

  for (let day = 0; day < days; day += 1) {
    const dayDate = new Date(base);
    dayDate.setDate(base.getDate() + day);
    if (dayDate.getDay() === 0 || dayDate.getDay() === 6) continue;

    for (const hour of [10, 13, 15]) {
      const start = new Date(dayDate);
      start.setHours(hour, 0, 0, 0);
      const end = new Date(start);
      end.setMinutes(45);
      slots.push({
        id: `slot-${start.toISOString()}`,
        start: start.toISOString(),
        end: end.toISOString(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        capacity: 1,
        bookedCount: 0,
      });
    }
  }

  return slots;
}

export function averageScore(
  ratings: { score: number }[] | undefined,
): number | null {
  if (!ratings?.length) return null;
  const total = ratings.reduce((sum, rating) => sum + rating.score, 0);
  return Math.round((total / ratings.length) * 10) / 10;
}
