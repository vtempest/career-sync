import type { Job, JobListingsFilter, JobListingsLabels } from "../types";
import { EMPLOYMENT_TYPES, WORKPLACE_TYPES } from "../types";
import {
  formatEmploymentType,
  formatWorkplaceType,
  uniqueDepartments,
} from "../lib/utils";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select } from "./ui/select";

export interface JobFiltersProps {
  jobs: Job[];
  value: JobListingsFilter;
  onChange: (next: JobListingsFilter) => void;
  labels?: JobListingsLabels;
}

export function JobFilters({
  jobs,
  value,
  onChange,
  labels,
}: JobFiltersProps) {
  const departments = uniqueDepartments(jobs);

  return (
    <div className="jl-grid jl-filters">
      <div className="jl-field">
        <Label htmlFor="jl-search">Search</Label>
        <Input
          id="jl-search"
          value={value.query ?? ""}
          placeholder={labels?.searchPlaceholder ?? "Search roles, skills, tags"}
          onChange={(event) =>
            onChange({ ...value, query: event.target.value })
          }
        />
      </div>
      <div className="jl-field">
        <Label htmlFor="jl-location">Location</Label>
        <Input
          id="jl-location"
          value={value.location ?? ""}
          placeholder="City or region"
          onChange={(event) =>
            onChange({ ...value, location: event.target.value })
          }
        />
      </div>
      <div className="jl-field">
        <Label htmlFor="jl-employment">Employment</Label>
        <Select
          id="jl-employment"
          value={value.employmentType ?? "all"}
          onChange={(event) =>
            onChange({
              ...value,
              employmentType: event.target.value as JobListingsFilter["employmentType"],
            })
          }
        >
          <option value="all">All types</option>
          {EMPLOYMENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {formatEmploymentType(type)}
            </option>
          ))}
        </Select>
      </div>
      <div className="jl-field">
        <Label htmlFor="jl-workplace">Workplace</Label>
        <Select
          id="jl-workplace"
          value={value.workplaceType ?? "all"}
          onChange={(event) =>
            onChange({
              ...value,
              workplaceType: event.target.value as JobListingsFilter["workplaceType"],
            })
          }
        >
          <option value="all">All workplaces</option>
          {WORKPLACE_TYPES.map((type) => (
            <option key={type} value={type}>
              {formatWorkplaceType(type)}
            </option>
          ))}
        </Select>
      </div>
      {departments.length > 0 ? (
        <div className="jl-field">
          <Label htmlFor="jl-department">Department</Label>
          <Select
            id="jl-department"
            value={value.department ?? "all"}
            onChange={(event) =>
              onChange({ ...value, department: event.target.value })
            }
          >
            <option value="all">All departments</option>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </Select>
        </div>
      ) : null}
    </div>
  );
}
