# job-listings

Generic React job listings UI with shadcn-inspired components and a built-in admin panel.

## Install

```bash
npm install job-listings
```

## Usage

```tsx
import { JobListings, AdminPanel } from "job-listings";
import "job-listings/styles.css";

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

## Exports

- `JobListings` — public board with search/filters and detail view
- `AdminPanel` — create/edit/publish/delete jobs
- `JobCard`, `JobDetail`, `JobFilters`, `JobForm`, `JobsTable`
- Shared shadcn-style primitives: `Button`, `Badge`, `Input`, `Select`, `Textarea`, `Label`

Import `job-listings/styles.css` once in your app. Components are scoped under `.jl-root` so they stay themeable via CSS variables.
