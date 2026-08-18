create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  default_currency text not null default 'PHP',
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  job_title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (
    role in ('founder','executive','finance','sales','project_manager','engineer','rd','viewer')
  ),
  status text not null default 'active' check (
    status in ('active','invited','suspended','archived')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table public.rd_programs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  description text,
  status text not null check (status in ('planned','active','paused','completed','cancelled')),
  owner_user_id uuid references auth.users(id),
  budget numeric(14,2) check (budget is null or budget >= 0),
  currency text not null default 'PHP',
  start_date date,
  target_end_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  client_name text,
  project_type text not null check (
    project_type in ('website','software','automation','client_iot','internal','other')
  ),
  status text not null check (status in ('planned','active','on_hold','completed','cancelled')),
  owner_user_id uuid references auth.users(id),
  start_date date,
  target_end_date date,
  actual_end_date date,
  contract_value numeric(14,2) check (contract_value is null or contract_value >= 0),
  currency text not null default 'PHP',
  estimated_direct_cost numeric(14,2) check (
    estimated_direct_cost is null or estimated_direct_cost >= 0
  ),
  actual_direct_cost numeric(14,2) check (
    actual_direct_cost is null or actual_direct_cost >= 0
  ),
  risk_state text check (risk_state is null or risk_state in ('normal','at_risk','critical')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  client_name text,
  value numeric(14,2) not null default 0 check (value >= 0),
  currency text not null default 'PHP',
  probability numeric not null default 0 check (probability >= 0 and probability <= 1),
  stage text not null check (stage in ('lead','qualified','proposal','negotiation','won','lost')),
  status text not null default 'open' check (status in ('open','won','lost','archived')),
  expected_close_date date,
  owner_user_id uuid references auth.users(id),
  source text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.revenue_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  description text,
  category text not null check (
    category in ('web','software','automation','iot','aiot','product','maintenance','consulting','other')
  ),
  amount numeric(14,2) not null check (amount >= 0),
  currency text not null default 'PHP',
  recognized_date date not null,
  direct_cost numeric(14,2) not null default 0 check (direct_cost >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id)
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  rd_program_id uuid references public.rd_programs(id) on delete set null,
  description text not null,
  category text not null check (
    category in ('direct_delivery','rd','sales_marketing','payroll','software_tools','cloud','hardware','legal_admin','other')
  ),
  amount numeric(14,2) not null check (amount >= 0),
  currency text not null default 'PHP',
  expense_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id)
);

create table public.risks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  description text,
  probability integer not null check (probability between 1 and 5),
  impact integer not null check (impact between 1 and 5),
  status text not null check (status in ('open','monitoring','mitigating','closed','archived')),
  owner_user_id uuid references auth.users(id),
  mitigation text,
  trigger text,
  review_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.decisions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  context text,
  status text not null check (status in ('open','decided','deferred','cancelled')),
  owner_user_id uuid references auth.users(id),
  decision_due_date date,
  final_decision text,
  rationale text,
  decided_at timestamptz,
  review_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger organizations_set_updated_at
before update on public.organizations
for each row execute function public.set_updated_at();

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger organization_memberships_set_updated_at
before update on public.organization_memberships
for each row execute function public.set_updated_at();

create trigger opportunities_set_updated_at
before update on public.opportunities
for each row execute function public.set_updated_at();

create trigger projects_set_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

create trigger rd_programs_set_updated_at
before update on public.rd_programs
for each row execute function public.set_updated_at();

create trigger revenue_records_set_updated_at
before update on public.revenue_records
for each row execute function public.set_updated_at();

create trigger expenses_set_updated_at
before update on public.expenses
for each row execute function public.set_updated_at();

create trigger risks_set_updated_at
before update on public.risks
for each row execute function public.set_updated_at();

create trigger decisions_set_updated_at
before update on public.decisions
for each row execute function public.set_updated_at();

create index opportunities_organization_id_idx on public.opportunities(organization_id);
create index opportunities_owner_user_id_idx on public.opportunities(owner_user_id);
create index projects_organization_id_idx on public.projects(organization_id);
create index projects_owner_user_id_idx on public.projects(owner_user_id);
create index revenue_records_organization_date_idx on public.revenue_records(organization_id, recognized_date);
create index revenue_records_project_id_idx on public.revenue_records(project_id);
create index revenue_records_created_by_idx on public.revenue_records(created_by);
create index expenses_organization_date_idx on public.expenses(organization_id, expense_date);
create index expenses_project_id_idx on public.expenses(project_id);
create index expenses_rd_program_id_idx on public.expenses(rd_program_id);
create index expenses_created_by_idx on public.expenses(created_by);
create index rd_programs_organization_id_idx on public.rd_programs(organization_id);
create index rd_programs_owner_user_id_idx on public.rd_programs(owner_user_id);
create index risks_organization_id_idx on public.risks(organization_id);
create index risks_owner_user_id_idx on public.risks(owner_user_id);
create index decisions_organization_id_idx on public.decisions(organization_id);
create index decisions_owner_user_id_idx on public.decisions(owner_user_id);
create index organization_memberships_user_id_idx on public.organization_memberships(user_id);

create or replace function public.is_org_member(org_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.organization_memberships membership
    where membership.organization_id = org_id
      and membership.user_id = auth.uid()
      and membership.status = 'active'
  );
$$;

create or replace function public.has_org_role(org_id uuid, roles text[])
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.organization_memberships membership
    where membership.organization_id = org_id
      and membership.user_id = auth.uid()
      and membership.status = 'active'
      and membership.role = any(roles)
  );
$$;

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.opportunities enable row level security;
alter table public.projects enable row level security;
alter table public.revenue_records enable row level security;
alter table public.expenses enable row level security;
alter table public.rd_programs enable row level security;
alter table public.risks enable row level security;
alter table public.decisions enable row level security;

create policy "members can read organizations"
on public.organizations for select
to authenticated
using (public.is_org_member(id));

create policy "founders and executives can update organizations"
on public.organizations for update
to authenticated
using (public.has_org_role(id, array['founder','executive']))
with check (public.has_org_role(id, array['founder','executive']));

create policy "users can read own profile"
on public.profiles for select
to authenticated
using (id = auth.uid());

create policy "users can upsert own profile"
on public.profiles for insert
to authenticated
with check (id = auth.uid());

create policy "users can update own profile"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "members can read memberships"
on public.organization_memberships for select
to authenticated
using (public.is_org_member(organization_id) or user_id = auth.uid());

create policy "founders and executives manage memberships"
on public.organization_memberships for all
to authenticated
using (public.has_org_role(organization_id, array['founder','executive']))
with check (public.has_org_role(organization_id, array['founder','executive']));

create policy "members can read opportunities"
on public.opportunities for select
to authenticated
using (public.is_org_member(organization_id));

create policy "sales roles can write opportunities"
on public.opportunities for all
to authenticated
using (public.has_org_role(organization_id, array['founder','executive','sales']))
with check (public.has_org_role(organization_id, array['founder','executive','sales']));

create policy "members can read projects"
on public.projects for select
to authenticated
using (public.is_org_member(organization_id));

create policy "delivery roles can write projects"
on public.projects for all
to authenticated
using (public.has_org_role(organization_id, array['founder','executive','project_manager']))
with check (public.has_org_role(organization_id, array['founder','executive','project_manager']));

create policy "members can read revenue records"
on public.revenue_records for select
to authenticated
using (public.is_org_member(organization_id));

create policy "finance roles can write revenue records"
on public.revenue_records for all
to authenticated
using (public.has_org_role(organization_id, array['founder','executive','finance']))
with check (public.has_org_role(organization_id, array['founder','executive','finance']));

create policy "members can read expenses"
on public.expenses for select
to authenticated
using (public.is_org_member(organization_id));

create policy "finance and rd roles can write expenses"
on public.expenses for all
to authenticated
using (public.has_org_role(organization_id, array['founder','executive','finance','rd']))
with check (public.has_org_role(organization_id, array['founder','executive','finance','rd']));

create policy "members can read rd programs"
on public.rd_programs for select
to authenticated
using (public.is_org_member(organization_id));

create policy "rd roles can write rd programs"
on public.rd_programs for all
to authenticated
using (public.has_org_role(organization_id, array['founder','executive','rd']))
with check (public.has_org_role(organization_id, array['founder','executive','rd']));

create policy "members can read risks"
on public.risks for select
to authenticated
using (public.is_org_member(organization_id));

create policy "leaders can write risks"
on public.risks for all
to authenticated
using (public.has_org_role(organization_id, array['founder','executive']))
with check (public.has_org_role(organization_id, array['founder','executive']));

create policy "members can read decisions"
on public.decisions for select
to authenticated
using (public.is_org_member(organization_id));

create policy "leaders can write decisions"
on public.decisions for all
to authenticated
using (public.has_org_role(organization_id, array['founder','executive']))
with check (public.has_org_role(organization_id, array['founder','executive']));
