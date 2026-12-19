import { useMemo, useState } from "react";
import {
  CalendarDays,
  Clapperboard,
  MessagesSquare,
  Video,
} from "lucide-react";
import type {
  CalendarAvailabilitySlot,
  InterviewMeeting,
  Job,
  ScreeningSession,
  VideoChatSession,
} from "../../types";
import {
  DEFAULT_SCORECARD_CRITERIA,
  DEFAULT_SCREENING_QUESTIONS,
  buildDemoAvailability,
} from "../../lib/hiring-defaults";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select } from "../ui/select";
import { LiveVideoChat } from "./LiveVideoChat";
import { MeetingCalendar } from "./MeetingCalendar";
import { VideoScreeningRoom } from "./VideoScreeningRoom";

export type HiringTab = "overview" | "screening" | "video" | "calendar";

export interface HiringWorkspaceProps {
  jobs?: Job[];
  className?: string;
  initialTab?: HiringTab;
  availability?: CalendarAvailabilitySlot[];
  meetings?: InterviewMeeting[];
  onCreateScreening?: (session: ScreeningSession) => Promise<void> | void;
  onCompleteScreening?: (session: ScreeningSession) => Promise<void> | void;
  onCreateVideoChat?: (session: VideoChatSession) => Promise<void> | void;
  onEndVideoChat?: (session: VideoChatSession) => Promise<void> | void;
  onBookMeeting?: (meeting: InterviewMeeting) => Promise<void> | void;
  onAvailabilityChange?: (
    slots: CalendarAvailabilitySlot[],
  ) => Promise<void> | void;
}

function makeScreening(job?: Job, candidateName = "Alex Candidate"): ScreeningSession {
  const now = new Date().toISOString();
  return {
    id: `screen-${crypto.randomUUID()}`,
    jobId: job?.id,
    jobTitle: job?.title,
    candidateName,
    role: "reviewer",
    status: "scheduled",
    questions: DEFAULT_SCREENING_QUESTIONS,
    criteria: DEFAULT_SCORECARD_CRITERIA,
    createdAt: now,
    updatedAt: now,
  };
}

function makeVideoChat(job?: Job): VideoChatSession {
  const now = new Date().toISOString();
  return {
    id: `chat-${crypto.randomUUID()}`,
    jobId: job?.id,
    jobTitle: job?.title,
    title: job ? `Live chat · ${job.title}` : "Recruiter live chat",
    status: "waiting",
    joinCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
    participants: [
      { id: "recruiter", name: "Recruiter", role: "recruiter" },
      { id: "candidate", name: "Candidate", role: "candidate" },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

export function HiringWorkspace({
  jobs = [],
  className,
  initialTab = "overview",
  availability: initialAvailability,
  meetings,
  onCreateScreening,
  onCompleteScreening,
  onCreateVideoChat,
  onEndVideoChat,
  onBookMeeting,
  onAvailabilityChange,
}: HiringWorkspaceProps) {
  const [tab, setTab] = useState<HiringTab>(initialTab);
  const [jobId, setJobId] = useState(jobs[0]?.id ?? "");
  const [candidateName, setCandidateName] = useState("Alex Candidate");
  const [screening, setScreening] = useState<ScreeningSession | null>(null);
  const [videoChat, setVideoChat] = useState<VideoChatSession | null>(null);
  const [availability, setAvailability] = useState(
    () => initialAvailability ?? buildDemoAvailability(),
  );

  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === jobId),
    [jobId, jobs],
  );

  return (
    <div className={cn("jl-root jl-hiring", className)}>
      <div className="jl-stack">
        <div className="jl-toolbar">
          <header className="jl-header">
            <h1>Hiring workspace</h1>
            <p>
              Braintrust-style screening rooms, live video chat, and interview
              calendar — wired for job applications and admin review.
            </p>
          </header>
        </div>

        <div className="jl-hiring-tabs" role="tablist" aria-label="Hiring tools">
          {(
            [
              ["overview", "Overview", Clapperboard],
              ["screening", "Video screening", Video],
              ["video", "Live video chat", MessagesSquare],
              ["calendar", "Meeting calendar", CalendarDays],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={cn(
                "jl-hiring-tab",
                tab === id && "jl-hiring-tab-active",
              )}
              onClick={() => setTab(id)}
            >
              <Icon />
              {label}
            </button>
          ))}
        </div>

        {tab === "overview" ? (
          <div className="jl-grid jl-grid-3">
            <article className="jl-card">
              <h3>Video call screening</h3>
              <p className="jl-meta">
                Structured AIR-style room with timed prompts and a scorecard.
              </p>
              <Button
                style={{ marginTop: "0.85rem" }}
                onClick={() => setTab("screening")}
              >
                Open screening
              </Button>
            </article>
            <article className="jl-card">
              <h3>Live video chat</h3>
              <p className="jl-meta">
                Candidate ↔ recruiter session with local camera controls.
              </p>
              <Button
                style={{ marginTop: "0.85rem" }}
                onClick={() => setTab("video")}
              >
                Start live chat
              </Button>
            </article>
            <article className="jl-card">
              <h3>Meeting calendar</h3>
              <p className="jl-meta">
                Publish interviewer slots and let candidates choose a time.
              </p>
              <Button
                style={{ marginTop: "0.85rem" }}
                onClick={() => setTab("calendar")}
              >
                Manage calendar
              </Button>
            </article>
          </div>
        ) : null}

        {tab === "screening" ? (
          <div className="jl-stack">
            {!screening ? (
              <div className="jl-card jl-stack">
                <h3 style={{ marginTop: 0 }}>Create screening session</h3>
                {jobs.length ? (
                  <div className="jl-field">
                    <Label htmlFor="screen-job">Job</Label>
                    <Select
                      id="screen-job"
                      value={jobId}
                      onChange={(event) => setJobId(event.target.value)}
                    >
                      {jobs.map((job) => (
                        <option key={job.id} value={job.id}>
                          {job.title}
                        </option>
                      ))}
                    </Select>
                  </div>
                ) : null}
                <div className="jl-field">
                  <Label htmlFor="screen-candidate">Candidate</Label>
                  <Input
                    id="screen-candidate"
                    value={candidateName}
                    onChange={(event) => setCandidateName(event.target.value)}
                  />
                </div>
                <Button
                  onClick={async () => {
                    const next = makeScreening(selectedJob, candidateName.trim() || "Candidate");
                    setScreening(next);
                    await onCreateScreening?.(next);
                  }}
                >
                  Launch screening room
                </Button>
              </div>
            ) : (
              <VideoScreeningRoom
                session={screening}
                onComplete={async (done) => {
                  setScreening(done);
                  await onCompleteScreening?.(done);
                }}
              />
            )}
          </div>
        ) : null}

        {tab === "video" ? (
          <div className="jl-stack">
            {!videoChat ? (
              <div className="jl-card jl-stack">
                <h3 style={{ marginTop: 0 }}>Start live video chat</h3>
                {jobs.length ? (
                  <div className="jl-field">
                    <Label htmlFor="chat-job">Related job</Label>
                    <Select
                      id="chat-job"
                      value={jobId}
                      onChange={(event) => setJobId(event.target.value)}
                    >
                      <option value="">General conversation</option>
                      {jobs.map((job) => (
                        <option key={job.id} value={job.id}>
                          {job.title}
                        </option>
                      ))}
                    </Select>
                  </div>
                ) : null}
                <Button
                  onClick={async () => {
                    const next = makeVideoChat(selectedJob);
                    setVideoChat(next);
                    await onCreateVideoChat?.(next);
                  }}
                >
                  Open live room
                </Button>
              </div>
            ) : (
              <LiveVideoChat
                session={videoChat}
                onEnd={async (ended) => {
                  setVideoChat(ended);
                  await onEndVideoChat?.(ended);
                }}
              />
            )}
          </div>
        ) : null}

        {tab === "calendar" ? (
          <MeetingCalendar
            availability={availability}
            meetings={meetings}
            jobTitle={selectedJob?.title}
            onBook={async (meeting) => {
              await onBookMeeting?.(meeting);
            }}
            onAvailabilityChange={async (slots) => {
              setAvailability(slots);
              await onAvailabilityChange?.(slots);
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
