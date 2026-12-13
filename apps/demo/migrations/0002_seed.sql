INSERT OR IGNORE INTO jobs (
  id, title, description, department, location, company,
  employment_type, workplace_type, compensation, skills, tags,
  apply_url, apply_email, status, openings, posted_at, closes_at,
  created_at, updated_at
) VALUES
(
  'job_seed_frontend',
  'Senior Frontend Engineer',
  'Build polished product experiences with React and design systems. You will own the careers surface, admin workflows, and component library quality.

Responsibilities:
- Ship accessible UI with TypeScript and modern React
- Partner with design on shadcn-based component patterns
- Improve performance and DX across the hiring funnel',
  'Engineering',
  'Remote · Americas',
  'Northwind Labs',
  'full_time',
  'remote',
  '$145k – $175k',
  '["React","TypeScript","CSS","Design Systems"]',
  '["frontend","product"]',
  'https://example.com/apply/frontend',
  'careers@northwind.example',
  'published',
  2,
  datetime('now', '-5 days'),
  datetime('now', '+45 days'),
  datetime('now', '-5 days'),
  datetime('now', '-1 days')
),
(
  'job_seed_platform',
  'Platform Engineer (Workers)',
  'Own edge APIs on Cloudflare Workers, D1, and observability. Help teams ship reliable hiring infrastructure without managing servers.',
  'Platform',
  'San Francisco, CA',
  'Northwind Labs',
  'full_time',
  'hybrid',
  '$155k – $190k',
  '["Cloudflare Workers","TypeScript","D1","Hono"]',
  '["platform","infra"]',
  NULL,
  'careers@northwind.example',
  'published',
  1,
  datetime('now', '-2 days'),
  NULL,
  datetime('now', '-2 days'),
  datetime('now', '-2 days')
),
(
  'job_seed_recruiter',
  'Technical Recruiter',
  'Source and close engineering talent for a distributed product org. You will run structured interviews and keep candidates moving.',
  'People',
  'New York, NY',
  'Northwind Labs',
  'full_time',
  'onsite',
  '$95k – $120k',
  '["Recruiting","Interviewing","ATS"]',
  '["people","hiring"]',
  NULL,
  'people@northwind.example',
  'draft',
  1,
  NULL,
  NULL,
  datetime('now', '-1 days'),
  datetime('now', '-1 days')
);
