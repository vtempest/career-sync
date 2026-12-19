import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  Video,
  VideoOff,
} from "lucide-react";
import type { ScreeningSession } from "../../types";
import { cn } from "../../lib/utils";
import { useLocalMedia } from "../../hooks/useLocalMedia";
import { useScreeningSession } from "../../hooks/useScreeningSession";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { VideoTile } from "./VideoTile";

export interface VideoScreeningRoomProps {
  session: ScreeningSession;
  className?: string;
  autoStartMedia?: boolean;
  onComplete?: (session: ScreeningSession) => void;
  onChange?: (session: ScreeningSession) => void;
}

export function VideoScreeningRoom({
  session: initial,
  className,
  autoStartMedia = true,
  onComplete,
  onChange,
}: VideoScreeningRoomProps) {
  const {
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
  } = useScreeningSession(initial);

  const media = useLocalMedia({ autoStart: autoStartMedia });
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    onChange?.(session);
  }, [onChange, session]);

  useEffect(() => {
    if (session.status !== "in_progress") return;
    const limit = currentQuestion?.timeLimitSeconds ?? 0;
    if (!limit) return;
    setElapsed(0);
    const timer = window.setInterval(() => {
      setElapsed((value) => Math.min(value + 1, limit));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [currentQuestion?.id, currentQuestion?.timeLimitSeconds, session.status]);

  const remaining = Math.max(
    0,
    (currentQuestion?.timeLimitSeconds ?? 0) - elapsed,
  );

  return (
    <div className={cn("jl-root jl-hiring", className)}>
      <div className="jl-screening">
        <header className="jl-hiring-header">
          <div>
            <p className="jl-eyebrow">Video screening</p>
            <h2>{session.jobTitle ?? "Structured interview"}</h2>
            <p>
              {session.candidateName}
              {session.candidateEmail ? ` · ${session.candidateEmail}` : ""}
            </p>
          </div>
          <div className="jl-hiring-status">
            <span className={cn("jl-badge", `jl-screening-${session.status}`)}>
              {session.status.replace("_", " ")}
            </span>
            {average != null ? (
              <span className="jl-badge jl-badge-primary">
                Avg {average.toFixed(1)}
              </span>
            ) : null}
          </div>
        </header>

        <div className="jl-screening-grid">
          <section className="jl-screening-stage">
            <VideoTile
              stream={media.stream}
              label={
                session.role === "candidate" ? "You (candidate)" : "Local preview"
              }
              mirror
              muted
            />
            {media.error ? <div className="jl-error">{media.error}</div> : null}

            <div className="jl-media-controls">
              {!media.stream ? (
                <Button onClick={() => void media.start()} disabled={media.starting}>
                  {media.starting ? "Starting…" : "Enable camera"}
                </Button>
              ) : (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={media.toggleMic}
                    aria-pressed={media.micOn}
                  >
                    {media.micOn ? <Mic /> : <MicOff />}
                    {media.micOn ? "Mute" : "Unmute"}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={media.toggleCamera}
                    aria-pressed={media.cameraOn}
                  >
                    {media.cameraOn ? <Video /> : <VideoOff />}
                    {media.cameraOn ? "Camera off" : "Camera on"}
                  </Button>
                </>
              )}
              {session.status === "scheduled" ? (
                <Button
                  onClick={() => {
                    setStatus("in_progress");
                    void media.start();
                  }}
                >
                  Start screening
                </Button>
              ) : null}
              {session.status === "in_progress" ? (
                <Button
                  onClick={() => {
                    const done = complete();
                    media.stop();
                    onComplete?.(done);
                  }}
                >
                  <CheckCircle2 />
                  Complete & save scorecard
                </Button>
              ) : null}
            </div>
          </section>

          <aside className="jl-screening-sidebar">
            <div className="jl-card jl-screening-question">
              <div className="jl-row jl-wrap" style={{ justifyContent: "space-between" }}>
                <strong>
                  Question {questionIndex + 1} / {session.questions.length || 1}
                </strong>
                {currentQuestion?.timeLimitSeconds ? (
                  <span className="jl-meta">
                    {remaining}s left
                  </span>
                ) : null}
              </div>
              <h3 style={{ margin: "0.75rem 0 0.35rem" }}>
                {currentQuestion?.prompt ?? "No questions configured"}
              </h3>
              {currentQuestion?.guidance ? (
                <p className="jl-meta" style={{ margin: 0 }}>
                  {currentQuestion.guidance}
                </p>
              ) : null}
              <div className="jl-actions" style={{ justifyContent: "space-between" }}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={previousQuestion}
                  disabled={questionIndex === 0}
                >
                  <ChevronLeft />
                  Previous
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={nextQuestion}
                  disabled={questionIndex >= session.questions.length - 1}
                >
                  Next
                  <ChevronRight />
                </Button>
              </div>
              <div className="jl-question-dots">
                {session.questions.map((question, index) => (
                  <button
                    key={question.id}
                    type="button"
                    className={cn(
                      "jl-question-dot",
                      index === questionIndex && "jl-question-dot-active",
                    )}
                    aria-label={`Go to question ${index + 1}`}
                    onClick={() => goToQuestion(index)}
                  />
                ))}
              </div>
            </div>

            <div className="jl-card">
              <h3 style={{ marginTop: 0 }}>Scorecard</h3>
              <div className="jl-stack" style={{ gap: "0.9rem" }}>
                {session.criteria.map((criterion) => {
                  const rating = session.ratings?.find(
                    (item) => item.criterionId === criterion.id,
                  );
                  const max = criterion.maxScore ?? 5;
                  return (
                    <div key={criterion.id} className="jl-field">
                      <Label>
                        {criterion.label}
                        {criterion.description ? (
                          <span className="jl-meta"> — {criterion.description}</span>
                        ) : null}
                      </Label>
                      <div className="jl-score-row">
                        {Array.from({ length: max }, (_, index) => {
                          const score = index + 1;
                          return (
                            <button
                              key={score}
                              type="button"
                              className={cn(
                                "jl-score-btn",
                                rating?.score === score && "jl-score-btn-active",
                              )}
                              onClick={() =>
                                setRating({
                                  criterionId: criterion.id,
                                  score,
                                  notes: rating?.notes,
                                })
                              }
                            >
                              {score}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
                <div className="jl-field">
                  <Label htmlFor="screening-notes">Overall notes</Label>
                  <Textarea
                    id="screening-notes"
                    value={session.overallNotes ?? ""}
                    onChange={(event) => setOverallNotes(event.target.value)}
                    placeholder="Strengths, risks, recommendation…"
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
