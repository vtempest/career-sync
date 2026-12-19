import { useMemo, useState } from "react";
import { CalendarDays, Clock3, Plus, Trash2 } from "lucide-react";
import type {
  CalendarAvailabilitySlot,
  InterviewMeeting,
  InterviewMeetingInput,
} from "../../types";
import { cn, formatDate } from "../../lib/utils";
import { useMeetingCalendar } from "../../hooks/useMeetingCalendar";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

export interface MeetingCalendarProps {
  availability: CalendarAvailabilitySlot[];
  meetings?: InterviewMeeting[];
  mode?: "setup" | "choose" | "both";
  jobTitle?: string;
  className?: string;
  onBook?: (meeting: InterviewMeeting) => void;
  onAvailabilityChange?: (slots: CalendarAvailabilitySlot[]) => void;
}

function formatSlotTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function dayKey(iso: string) {
  return new Date(iso).toDateString();
}

export function MeetingCalendar({
  availability: initialAvailability,
  meetings: initialMeetings,
  mode = "both",
  jobTitle,
  className,
  onBook,
  onAvailabilityChange,
}: MeetingCalendarProps) {
  const {
    availability,
    meetings,
    selectedSlot,
    openSlots,
    selectSlot,
    upsertSlot,
    removeSlot,
    bookMeeting,
    cancelMeeting,
  } = useMeetingCalendar({
    availability: initialAvailability,
    meetings: initialMeetings,
  });

  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [newStart, setNewStart] = useState("");
  const [newEnd, setNewEnd] = useState("");

  const grouped = useMemo(() => {
    const map = new Map<string, CalendarAvailabilitySlot[]>();
    for (const slot of openSlots) {
      const key = dayKey(slot.start);
      const list = map.get(key) ?? [];
      list.push(slot);
      map.set(key, list);
    }
    return [...map.entries()];
  }, [openSlots]);

  const showSetup = mode === "setup" || mode === "both";
  const showChoose = mode === "choose" || mode === "both";

  return (
    <div className={cn("jl-root jl-hiring", className)}>
      <div className="jl-calendar">
        <header className="jl-hiring-header">
          <div>
            <p className="jl-eyebrow">Meeting calendar</p>
            <h2>{jobTitle ? `Interview · ${jobTitle}` : "Schedule interviews"}</h2>
            <p>Set interviewer availability or choose a slot to book.</p>
          </div>
          <span className="jl-badge jl-badge-primary">
            <CalendarDays style={{ width: "0.85rem", height: "0.85rem" }} />
            {openSlots.length} open slots
          </span>
        </header>

        <div className={cn("jl-calendar-grid", !showSetup && "jl-calendar-grid-single")}>
          {showChoose ? (
            <section className="jl-card">
              <h3 style={{ marginTop: 0 }}>Choose a time</h3>
              {grouped.length === 0 ? (
                <div className="jl-empty" style={{ marginTop: "0.75rem" }}>
                  <h3>No open slots</h3>
                  <p>Add availability on the right, then pick a time.</p>
                </div>
              ) : (
                <div className="jl-stack">
                  {grouped.map(([day, slots]) => (
                    <div key={day}>
                      <div className="jl-meta" style={{ marginBottom: "0.45rem" }}>
                        {formatDate(slots[0]!.start)}
                      </div>
                      <div className="jl-slot-row">
                        {slots.map((slot) => {
                          const selected = selectedSlot?.id === slot.id;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              className={cn(
                                "jl-slot-btn",
                                selected && "jl-slot-btn-active",
                              )}
                              onClick={() =>
                                selectSlot(selected ? null : slot.id)
                              }
                            >
                              <Clock3 />
                              {formatSlotTime(slot.start)} – {formatSlotTime(slot.end)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedSlot ? (
                <form
                  className="jl-stack"
                  style={{ marginTop: "1.25rem" }}
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!candidateName.trim()) return;
                    const input: InterviewMeetingInput = {
                      candidateName: candidateName.trim(),
                      candidateEmail: candidateEmail.trim() || undefined,
                      title: jobTitle
                        ? `Interview · ${jobTitle}`
                        : "Interview",
                      jobTitle,
                      status: "confirmed",
                      slotStart: selectedSlot.start,
                      slotEnd: selectedSlot.end,
                      timezone: selectedSlot.timezone,
                      notes: notes.trim() || undefined,
                    };
                    const meeting = bookMeeting(input);
                    onBook?.(meeting);
                    setCandidateName("");
                    setCandidateEmail("");
                    setNotes("");
                  }}
                >
                  <div className="jl-field">
                    <Label htmlFor="meeting-candidate">Candidate name</Label>
                    <Input
                      id="meeting-candidate"
                      value={candidateName}
                      onChange={(event) => setCandidateName(event.target.value)}
                      required
                    />
                  </div>
                  <div className="jl-field">
                    <Label htmlFor="meeting-email">Candidate email</Label>
                    <Input
                      id="meeting-email"
                      type="email"
                      value={candidateEmail}
                      onChange={(event) => setCandidateEmail(event.target.value)}
                    />
                  </div>
                  <div className="jl-field">
                    <Label htmlFor="meeting-notes">Notes</Label>
                    <Textarea
                      id="meeting-notes"
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      placeholder="Optional agenda or prep notes"
                    />
                  </div>
                  <Button type="submit">Book selected slot</Button>
                </form>
              ) : null}
            </section>
          ) : null}

          {showSetup ? (
            <section className="jl-card">
              <h3 style={{ marginTop: 0 }}>Availability setup</h3>
              <form
                className="jl-stack"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!newStart || !newEnd) return;
                  const start = new Date(newStart);
                  const end = new Date(newEnd);
                  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
                    return;
                  }
                  if (end <= start) return;
                  const slot: CalendarAvailabilitySlot = {
                    id: `slot-${start.toISOString()}`,
                    start: start.toISOString(),
                    end: end.toISOString(),
                    timezone:
                      Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
                    capacity: 1,
                    bookedCount: 0,
                  };
                  upsertSlot(slot);
                  onAvailabilityChange?.(
                    [...availability.filter((item) => item.id !== slot.id), slot].sort(
                      (a, b) => a.start.localeCompare(b.start),
                    ),
                  );
                  setNewStart("");
                  setNewEnd("");
                }}
              >
                <div className="jl-field">
                  <Label htmlFor="avail-start">Starts</Label>
                  <Input
                    id="avail-start"
                    type="datetime-local"
                    value={newStart}
                    onChange={(event) => setNewStart(event.target.value)}
                    required
                  />
                </div>
                <div className="jl-field">
                  <Label htmlFor="avail-end">Ends</Label>
                  <Input
                    id="avail-end"
                    type="datetime-local"
                    value={newEnd}
                    onChange={(event) => setNewEnd(event.target.value)}
                    required
                  />
                </div>
                <Button type="submit" variant="secondary">
                  <Plus />
                  Add slot
                </Button>
              </form>

              <div className="jl-stack" style={{ marginTop: "1.25rem" }}>
                {availability.length === 0 ? (
                  <p className="jl-meta">No availability yet.</p>
                ) : (
                  availability.map((slot) => (
                    <div key={slot.id} className="jl-avail-row">
                      <div>
                        <strong>
                          {formatDate(slot.start)} · {formatSlotTime(slot.start)}–
                          {formatSlotTime(slot.end)}
                        </strong>
                        <div className="jl-meta">
                          {slot.bookedCount ?? 0}/{slot.capacity ?? 1} booked ·{" "}
                          {slot.timezone}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label="Remove slot"
                        onClick={() => {
                          removeSlot(slot.id);
                          onAvailabilityChange?.(
                            availability.filter((item) => item.id !== slot.id),
                          );
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </section>
          ) : null}
        </div>

        {meetings.length ? (
          <section className="jl-card" style={{ marginTop: "1rem" }}>
            <h3 style={{ marginTop: 0 }}>Booked meetings</h3>
            <div className="jl-stack">
              {meetings.map((meeting) => (
                <div key={meeting.id} className="jl-meeting-row">
                  <div>
                    <strong>{meeting.candidateName}</strong>
                    <div className="jl-meta">
                      {formatDate(meeting.slotStart)} ·{" "}
                      {formatSlotTime(meeting.slotStart)}–
                      {formatSlotTime(meeting.slotEnd)} · {meeting.status}
                    </div>
                  </div>
                  {meeting.status !== "cancelled" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => cancelMeeting(meeting.id)}
                    >
                      Cancel
                    </Button>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
