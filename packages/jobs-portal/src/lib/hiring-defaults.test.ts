import { describe, expect, it } from "vitest";
import {
  averageScore,
  buildDemoAvailability,
  DEFAULT_SCORECARD_CRITERIA,
  DEFAULT_SCREENING_QUESTIONS,
} from "./hiring-defaults";

describe("hiring defaults", () => {
  it("provides screening questions and scorecard criteria", () => {
    expect(DEFAULT_SCREENING_QUESTIONS.length).toBeGreaterThan(0);
    expect(DEFAULT_SCORECARD_CRITERIA.every((item) => item.maxScore === 5)).toBe(
      true,
    );
  });

  it("averages scorecard ratings", () => {
    expect(averageScore(undefined)).toBeNull();
    expect(averageScore([])).toBeNull();
    expect(
      averageScore([
        { score: 4 },
        { score: 5 },
        { score: 3 },
      ]),
    ).toBe(4);
  });

  it("builds weekday demo availability slots", () => {
    const monday = new Date("2026-03-16T12:00:00.000Z");
    const slots = buildDemoAvailability(monday, 5);
    expect(slots.length).toBeGreaterThan(0);
    expect(slots.every((slot) => slot.start < slot.end)).toBe(true);
    expect(slots.every((slot) => (slot.capacity ?? 0) >= 1)).toBe(true);
  });
});
