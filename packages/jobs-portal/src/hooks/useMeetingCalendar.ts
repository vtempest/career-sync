import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  CalendarAvailabilitySlot,
  InterviewMeeting,
  InterviewMeetingInput,
} from "../types";

export interface UseMeetingCalendarOptions {
  availability: CalendarAvailabilitySlot[];
  meetings?: InterviewMeeting[];
}

export interface UseMeetingCalendarResult {
  availability: CalendarAvailabilitySlot[];
  meetings: InterviewMeeting[];
  selectedSlotId: string | null;
  selectedSlot: CalendarAvailabilitySlot | null;
  openSlots: CalendarAvailabilitySlot[];
  selectSlot: (slotId: string | null) => void;
  setAvailability: (slots: CalendarAvailabilitySlot[]) => void;
  upsertSlot: (slot: CalendarAvailabilitySlot) => void;
  removeSlot: (slotId: string) => void;
  bookMeeting: (input: InterviewMeetingInput) => InterviewMeeting;
  cancelMeeting: (meetingId: string) => void;
}

export function useMeetingCalendar(
  options: UseMeetingCalendarOptions,
): UseMeetingCalendarResult {
  const [availability, setAvailability] = useState(options.availability);
  const [meetings, setMeetings] = useState(options.meetings ?? []);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  useEffect(() => {
    setAvailability(options.availability);
  }, [options.availability]);

  useEffect(() => {
    setMeetings(options.meetings ?? []);
  }, [options.meetings]);

  const openSlots = useMemo(
    () =>
      availability.filter((slot) => {
        const booked = slot.bookedCount ?? 0;
        const capacity = slot.capacity ?? 1;
        return booked < capacity;
      }),
    [availability],
  );

  const selectedSlot =
    availability.find((slot) => slot.id === selectedSlotId) ?? null;

  const selectSlot = useCallback((slotId: string | null) => {
    setSelectedSlotId(slotId);
  }, []);

  const upsertSlot = useCallback((slot: CalendarAvailabilitySlot) => {
    setAvailability((prev) => {
      const exists = prev.some((item) => item.id === slot.id);
      return exists
        ? prev.map((item) => (item.id === slot.id ? slot : item))
        : [...prev, slot].sort((a, b) => a.start.localeCompare(b.start));
    });
  }, []);

  const removeSlot = useCallback((slotId: string) => {
    setAvailability((prev) => prev.filter((slot) => slot.id !== slotId));
    setSelectedSlotId((current) => (current === slotId ? null : current));
  }, []);

  const bookMeeting = useCallback(
    (input: InterviewMeetingInput) => {
      const now = new Date().toISOString();
      const meeting: InterviewMeeting = {
        ...input,
        id: input.id ?? `meeting-${crypto.randomUUID()}`,
        status: input.status ?? "confirmed",
        createdAt: now,
        updatedAt: now,
      };

      setMeetings((prev) => [...prev, meeting]);
      setAvailability((prev) =>
        prev.map((slot) =>
          slot.start === meeting.slotStart && slot.end === meeting.slotEnd
            ? {
                ...slot,
                bookedCount: (slot.bookedCount ?? 0) + 1,
              }
            : slot,
        ),
      );
      setSelectedSlotId(null);
      return meeting;
    },
    [],
  );

  const cancelMeeting = useCallback((meetingId: string) => {
    setMeetings((prev) => {
      const target = prev.find((meeting) => meeting.id === meetingId);
      if (!target) return prev;
      setAvailability((slots) =>
        slots.map((slot) =>
          slot.start === target.slotStart && slot.end === target.slotEnd
            ? {
                ...slot,
                bookedCount: Math.max(0, (slot.bookedCount ?? 1) - 1),
              }
            : slot,
        ),
      );
      return prev.map((meeting) =>
        meeting.id === meetingId
          ? {
              ...meeting,
              status: "cancelled",
              updatedAt: new Date().toISOString(),
            }
          : meeting,
      );
    });
  }, []);

  return {
    availability,
    meetings,
    selectedSlotId,
    selectedSlot,
    openSlots,
    selectSlot,
    setAvailability,
    upsertSlot,
    removeSlot,
    bookMeeting,
    cancelMeeting,
  };
}
