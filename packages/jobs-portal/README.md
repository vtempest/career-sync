# jobs-portal

React jobs portal with listings, admin, and Braintrust-inspired hiring tools:

- **Video call screening** — structured interview room + scorecard
- **Live video chat** — candidate ↔ recruiter session with local camera controls
- **Meeting calendar** — availability setup and slot choice

## Install

```bash
npm install jobs-portal
```

## Usage

```tsx
import {
  JobListings,
  AdminPanel,
  HiringWorkspace,
  VideoScreeningRoom,
  LiveVideoChat,
  MeetingCalendar,
} from "jobs-portal";
import "jobs-portal/styles.css";

export function CareersPage({ jobs }) {
  return <JobListings jobs={jobs} />;
}

export function AdminPage({ jobs, api }) {
  return (
    <AdminPanel
      jobs={jobs}
      onCreate={api.create}
      onUpdate={api.update}
      onDelete={api.delete}
      onChangeStatus={api.changeStatus}
    />
  );
}
```

## Enable hiring features

Mount `HiringWorkspace` (or the individual surfaces) anywhere you manage candidates — typically next to admin or application review.

```tsx
import {
  HiringWorkspace,
  buildDemoAvailability,
} from "jobs-portal";

export function HiringPage({ jobs }) {
  return (
    <HiringWorkspace
      jobs={jobs}
      availability={buildDemoAvailability()}
      onCreateScreening={api.createScreening}
      onCompleteScreening={api.saveScreening}
      onCreateVideoChat={api.createVideoChat}
      onBookMeeting={api.bookMeeting}
      onAvailabilityChange={api.saveAvailability}
    />
  );
}
```

### Individual surfaces

| Component | Purpose |
| --- | --- |
| `VideoScreeningRoom` | Timed prompts + scorecard (AIR-style) |
| `LiveVideoChat` | Live session UI; uses `getUserMedia` locally |
| `MeetingCalendar` | `mode="setup" \| "choose" \| "both"` |

Hooks: `useLocalMedia`, `useScreeningSession`, `useVideoChat`, `useMeetingCalendar`.

Camera/mic access requires HTTPS (or localhost). Without permission, rooms still render with placeholders so you can demo scorecards and scheduling.

Wire persistence via your API (the demo Workers app exposes `/api/hiring/*` stubs).

## Exports

- `JobListings`, `AdminPanel`, `JobCard`, `JobDetail`, `JobFilters`, `JobForm`, `JobsTable`
- `HiringWorkspace`, `VideoScreeningRoom`, `LiveVideoChat`, `MeetingCalendar`
- UI primitives: `Button`, `Badge`, `Input`, `Select`, `Textarea`, `Label`

Import `jobs-portal/styles.css` once. Components are scoped under `.jl-root` and themeable via CSS variables.
