import { useEffect, useState } from "react";
import {
  MeetingCalendar,
  type CalendarAvailabilitySlot,
  type InterviewMeeting,
} from "jobs-portal";
import { bookMeeting, getAvailability, listMeetings } from "../lib/api";

export default function SchedulePage() {
  const [availability, setAvailability] = useState<CalendarAvailabilitySlot[]>(
    [],
  );
  const [meetings, setMeetings] = useState<InterviewMeeting[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getAvailability(), listMeetings()])
      .then(([slots, booked]) => {
        if (!active) return;
        setAvailability(slots);
        setMeetings(booked);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load calendar");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <section className="demo-hero">
        <h1>Pick an interview time</h1>
        <p>Candidate-facing calendar: choose an open slot and book a meeting.</p>
      </section>
      {error ? <div className="demo-error">{error}</div> : null}
      {message ? <div className="demo-success">{message}</div> : null}
      <div className="demo-panel">
        <MeetingCalendar
          mode="choose"
          availability={availability}
          meetings={meetings}
          onBook={async (meeting) => {
            const saved = await bookMeeting(meeting);
            setMeetings((prev) => [saved, ...prev]);
            setMessage(`Booked ${saved.candidateName} — thanks!`);
          }}
        />
      </div>
    </div>
  );
}
