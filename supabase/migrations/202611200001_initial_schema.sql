create extension if not exists pgcrypto;
create type public.app_role as enum ('student', 'admin');
create type public.publication_status as enum ('draft', 'published', 'archived');
create type public.verification_status as enum ('unverified', 'verified', 'rejected');
create type public.application_status as enum ('saved', 'applied', 'online_assessment', 'interview', 'selected', 'rejected', 'withdrawn');
create type public.source_record_status as enum ('pending', 'linked', 'rejected', 'draft');

create table public.student_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  college_email text not null unique,
  branch text not null,
  graduation_year integer not null check (graduation_year between 2000 and 2100),
  cgpa numeric(3,2) check (cgpa between 0 and 10),
  skills text[] not null default '{}', interests text[] not null default '{}',
  preferred_job_types text[] not null default '{}', preferred_locations text[] not null default '{}',
  remote_preference boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.roles (
  code public.app_role primary key,
  name text not null unique
);
insert into public.roles(code, name) values ('student', 'Student'), ('admin', 'LCC Admin');
create table public.permissions (
  code text primary key,
  description text not null
);
insert into public.permissions(code, description) values
  ('opportunities.read_published', 'Read published canonical opportunities'),
  ('opportunities.manage', 'Create, update, publish, and archive opportunities'),
  ('sources.manage', 'Manage source registry and ingestion'),
  ('reviews.manage', 'Review, reject, link, and publish source records'),
  ('applications.manage_own', 'Manage own applications and saved opportunities'),
  ('profiles.manage_own', 'Manage own student profile');
create table public.role_permissions (
  role_code public.app_role not null references public.roles(code) on delete cascade,
  permission_code text not null references public.permissions(code) on delete cascade,
  primary key(role_code, permission_code)
);
insert into public.role_permissions(role_code, permission_code) values
  ('student', 'opportunities.read_published'),
  ('student', 'applications.manage_own'),
  ('student', 'profiles.manage_own'),
  ('admin', 'opportunities.read_published'),
  ('admin', 'opportunities.manage'),
  ('admin', 'sources.manage'),
  ('admin', 'reviews.manage');
create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  primary key(user_id, role)
);
create table public.sources (
  id uuid primary key default gen_random_uuid(), name text not null unique, source_type text not null,
  enabled boolean not null default true, last_fetched_at timestamptz, last_success_at timestamptz,
  failure_status text, created_at timestamptz not null default now()
);
create table public.opportunities (
  id uuid primary key default gen_random_uuid(), title text not null, company text not null, description text not null,
  required_skills text[] not null default '{}', preferred_skills text[] not null default '{}',
  eligible_degrees text[] not null default '{}', eligible_graduation_years integer[] not null default '{}',
  minimum_cgpa numeric(3,2) check (minimum_cgpa between 0 and 10), required_experience text,
  location text not null, job_type text not null check(job_type in ('Internship','Full-time')),
  work_mode text not null check(work_mode in ('Remote','Hybrid','On-site')), compensation text,
  application_deadline date, application_url text not null, canonical_url text not null,
  fingerprint text not null, verification_status public.verification_status not null default 'unverified',
  publication_status public.publication_status not null default 'draft', last_verified_at timestamptz,
  created_by uuid references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index opportunities_publication_deadline_idx on public.opportunities(publication_status, application_deadline);
create index opportunities_fingerprint_idx on public.opportunities(fingerprint);
create unique index opportunities_canonical_url_unique on public.opportunities(canonical_url);
create table public.source_records (
  id uuid primary key default gen_random_uuid(), source_id uuid not null references public.sources(id),
  external_job_id text, original_url text not null, canonical_url text, raw_payload jsonb not null,
  extraction_status text not null default 'received', status public.source_record_status not null default 'pending',
  classification text, warnings text[] not null default '{}', last_seen_at timestamptz not null default now(),
  reviewed_by uuid references auth.users(id), reviewed_at timestamptz, created_at timestamptz not null default now(),
  unique(source_id, external_job_id)
);
create index source_records_status_idx on public.source_records(status, last_seen_at desc);
create table public.opportunity_source_links (
  opportunity_id uuid not null references public.opportunities(id), source_record_id uuid not null references public.source_records(id),
  linked_by uuid references auth.users(id), link_reason text not null, created_at timestamptz not null default now(),
  primary key(opportunity_id, source_record_id), unique(source_record_id)
);
create table public.duplicate_candidates (
  id uuid primary key default gen_random_uuid(), left_opportunity_id uuid references public.opportunities(id),
  source_record_id uuid references public.source_records(id), right_opportunity_id uuid references public.opportunities(id),
  similarity_score numeric(5,4) not null check(similarity_score between 0 and 1), evidence jsonb not null,
  status text not null default 'pending' check(status in ('pending','confirmed','dismissed','merged')),
  reviewed_by uuid references auth.users(id), reviewed_at timestamptz, created_at timestamptz not null default now()
);
create table public.opportunity_revisions (
  id uuid primary key default gen_random_uuid(), opportunity_id uuid not null references public.opportunities(id),
  revision_number integer not null, snapshot jsonb not null, changed_by uuid references auth.users(id),
  change_reason text, created_at timestamptz not null default now(), unique(opportunity_id, revision_number)
);
create table public.ingestion_jobs (
  id uuid primary key default gen_random_uuid(), source_id uuid references public.sources(id), status text not null,
  records_received integer not null default 0, records_linked integer not null default 0,
  records_queued integer not null default 0, records_invalid integer not null default 0,
  started_by uuid references auth.users(id), started_at timestamptz not null default now(), finished_at timestamptz
);
create table public.student_saved_opportunities (
  student_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(), primary key(student_id, opportunity_id)
);
create table public.applications (
  id uuid primary key default gen_random_uuid(), student_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id), status public.application_status not null default 'applied',
  notes text, applied_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(student_id, opportunity_id)
);
create index applications_student_updated_idx on public.applications(student_id, updated_at desc);
create table public.notifications (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null, body text not null, read_at timestamptz, created_at timestamptz not null default now()
);
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(), actor_id uuid references auth.users(id), action text not null,
  entity_type text not null, entity_id uuid, metadata jsonb not null default '{}', created_at timestamptz not null default now()
);

create function public.has_role(wanted public.app_role) returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.user_roles where user_id = (select auth.uid()) and role = wanted)
$$;
revoke all on function public.has_role(public.app_role) from public;
grant execute on function public.has_role(public.app_role) to authenticated;

alter table public.student_profiles enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.sources enable row level security;
alter table public.opportunities enable row level security;
alter table public.source_records enable row level security;
alter table public.opportunity_source_links enable row level security;
alter table public.duplicate_candidates enable row level security;
alter table public.opportunity_revisions enable row level security;
alter table public.ingestion_jobs enable row level security;
alter table public.student_saved_opportunities enable row level security;
alter table public.applications enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

create policy "students read own profile" on public.student_profiles for select to authenticated using (id = (select auth.uid()) or public.has_role('admin'));
create policy "students create own profile" on public.student_profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "students update own profile" on public.student_profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "admins manage profiles" on public.student_profiles for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "authenticated read roles" on public.roles for select to authenticated using (true);
create policy "authenticated read permissions" on public.permissions for select to authenticated using (true);
create policy "authenticated read role permissions" on public.role_permissions for select to authenticated using (true);
create policy "admins manage role permissions" on public.role_permissions for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "users read own roles; admins read roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()) or public.has_role('admin'));
create policy "admins manage roles" on public.user_roles for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "students read published opportunities" on public.opportunities for select to authenticated using (publication_status = 'published' or public.has_role('admin'));
create policy "admins manage opportunities" on public.opportunities for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "admins manage sources" on public.sources for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "admins manage source records" on public.source_records for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "admins manage source links" on public.opportunity_source_links for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "admins manage duplicates" on public.duplicate_candidates for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "admins manage revisions" on public.opportunity_revisions for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "admins manage ingestion jobs" on public.ingestion_jobs for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "students manage own saved jobs" on public.student_saved_opportunities for all to authenticated using (student_id = (select auth.uid())) with check (student_id = (select auth.uid()));
create policy "students manage own applications" on public.applications for all to authenticated using (student_id = (select auth.uid())) with check (student_id = (select auth.uid()));
create policy "users manage own notifications" on public.notifications for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "admins read audit logs" on public.audit_logs for select to authenticated using (public.has_role('admin'));
create policy "admins add audit logs" on public.audit_logs for insert to authenticated with check (public.has_role('admin') and actor_id = (select auth.uid()));
