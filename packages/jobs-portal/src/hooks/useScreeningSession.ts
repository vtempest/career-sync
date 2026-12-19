import { useCallback, useMemo, useState } from "react";
import type {
  ScorecardRating,
  ScreeningSession,
  ScreeningStatus,
} from "../types";
import { averageScore } from "../lib/hiring-defaults";

export interface UseScreeningSessionResult {
  session: ScreeningSession;
  questionIndex: number;
  currentQuestion: ScreeningSession["questions"][number] | null;
  average: number | null;
  setStatus: (status: ScreeningStatus) => void;
  goToQuestion: (index: number) => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  setRating: (rating: ScorecardRating) => void;
  setOverallNotes: (notes: string) => void;
  complete: () => ScreeningSession;
}

export function useScreeningSession(
  initial: ScreeningSession,
): UseScreeningSessionResult {
  const [session, setSession] = useState(initial);
  const [questionIndex, setQuestionIndex] = useState(0);

  const currentQuestion = session.questions[questionIndex] ?? null;
  const average = useMemo(
    () => averageScore(session.ratings),
    [session.ratings],
  );

  const setStatus = useCallback((status: ScreeningStatus) => {
    setSession((prev) => ({
      ...prev,
      status,
      startedAt:
        status === "in_progress" && !prev.startedAt
          ? new Date().toISOString()
          : prev.startedAt,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const goToQuestion = useCallback(
    (index: number) => {
      setQuestionIndex(
        Math.max(0, Math.min(index, Math.max(session.questions.length - 1, 0))),
      );
    },
    [session.questions.length],
  );

  const nextQuestion = useCallback(() => {
    setQuestionIndex((index) =>
      Math.min(index + 1, Math.max(session.questions.length - 1, 0)),
    );
  }, [session.questions.length]);

  const previousQuestion = useCallback(() => {
    setQuestionIndex((index) => Math.max(index - 1, 0));
  }, []);

  const setRating = useCallback((rating: ScorecardRating) => {
    setSession((prev) => {
      const existing = prev.ratings ?? [];
      const next = existing.some((item) => item.criterionId === rating.criterionId)
        ? existing.map((item) =>
            item.criterionId === rating.criterionId ? rating : item,
          )
        : [...existing, rating];
      return {
        ...prev,
        ratings: next,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const setOverallNotes = useCallback((notes: string) => {
    setSession((prev) => ({
      ...prev,
      overallNotes: notes,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const complete = useCallback(() => {
    const completed: ScreeningSession = {
      ...session,
      status: "completed",
      completedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setSession(completed);
    return completed;
  }, [session]);

  return {
    session,
    questionIndex,
    currentQuestion,
    average,
    setStatus,
    goToQuestion,
    nextQuestion,
    previousQuestion,
    setRating,
    setOverallNotes,
    complete,
  };
}
