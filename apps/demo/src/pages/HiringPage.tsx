import { useCallback, useEffect, useState } from "react";
import {
  HiringWorkspace,
  type CalendarAvailabilitySlot,
  type InterviewMeeting,
  type Job,
} from "jobs-portal";
import {
  bookMeeting,
  createScreening,
  createVideoChat,
  getAdminToken,
  getAvailability,
  listAllJobs,
  listMeetings,
  listPublishedJobs,
  saveAvailability,
  updateScreening,
  updateVideoChat,
} from "../lib/api";

export default function HiringPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [availability, setAvailability] = useState<
    CalendarAvailabilitySlot[] | undefined
  >();
  const [meetings, setMeetings] = useState<InterviewMeeting[]>([]);
  const [error, setError] = useState<string | null>(null);
  const admin = Boolean(getAdminToken());

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const [jobList, slots, booked] = await Promise.all([
        admin ? listAllJobs() : listPublishedJobs(),
        getAvailability(),
        listMeetings(),
      ]);
      setJobs(jobList);
      setAvailability(slots);
      setMeetings(booked);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load hiring data");
    }
  }, [admin]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <div>
      <section className="demo-hero">
        <h1>Hiring tools</h1>
        <p>
          Demo Braintrust-style video screening, live video chat, and meeting
          calendar. Admin token unlocks persistence for new sessions.
        </p>
      </section>
      {error ? <div className="demo-error">{error}</div> : null}
      <div className="demo-panel">
        <HiringWorkspace
          jobs={jobs}
          availability={availability}
          meetings={meetings}
          onCreateScreening={async (session) => {
            if (admin) await createScreening(session);
          }}
          onCompleteScreening={async (session) => {
            if (admin) await updateScreening(session);
          }}
          onCreateVideoChat={async (session) => {
            if (admin) await createVideoChat(session);
          }}
          onEndVideoChat={async (session) => {
            if (admin) await updateVideoChat(session);
          }}
          onBookMeeting={async (meeting) => {
            await bookMeeting(meeting);
            await refresh();
          }}
          onAvailabilityChange={async (slots) => {
            if (admin) {
              await saveAvailability(slots);
              await refresh();
            } else {
              setAvailability(slots);
            }
          }}
        />
      </div>
    </div>
  );
}
