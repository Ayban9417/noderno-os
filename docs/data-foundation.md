# Noderno OS v0.2 Data Foundation

Status: draft for founder review  
Scope: schema design, source-of-truth decisions, RLS strategy, and frontend data-layer scaffolding  
Non-goals: full CRUD, remote migration, production data changes, IoT telemetry implementation, AI insights

## Current Architecture Observed

Noderno OS v0.1 currently uses:

- React, TypeScript, Vite, Tailwind, React Router, Zustand, Supabase, Lucide
- Supabase client and auth scaffold in `frontend/src/services/supabase.ts`
- Protected routes through `frontend/src/router/ProtectedRoute.tsx`
- Phase 1 business types in `frontend/src/types/business.ts`
- Seed records in `frontend/src/data/seed/companyData.ts`
- Business formulas in `frontend/src/lib/metrics`
- Command Center view model in `frontend/src/features/command-center/domain`

No Supabase migration directory exists yet. Phase 1 seed data is clearly separated from presentation, but the next step is to replace seed records with repository-loaded domain records.

Target flow:

```text
Supabase/Postgres
  -> repository/service layer
  -> domain records
  -> metric/domain functions
  -> view models
  -> React UI
```

## Entity Relationship Overview

```mermaid
erDiagram
  organizations ||--o{ organization_memberships : has
  auth_users ||--o{ profiles : maps_to
  profiles ||--o{ organization_memberships : joins

  organizations ||--o{ clients : owns
  clients ||--o{ contacts : has
  clients ||--o{ opportunities : may_have
  opportunities ||--o{ proposals : may_generate
  clients ||--o{ projects : funds

  organizations ||--o{ revenue_records : recognizes
  organizations ||--o{ cash_accounts : owns
  cash_accounts ||--o{ cash_transactions : records
  organizations ||--o{ expenses : incurs
  projects ||--o{ revenue_records : can_source
  projects ||--o{ expenses : can_source

  organizations ||--o{ rd_programs : runs
  rd_programs ||--o{ experiments : contains
  experiments ||--o{ findings : produces
  rd_programs ||--o{ rd_decisions : informs

  organizations ||--o{ products : owns
  products ||--o{ product_gates : configures
  product_gates ||--o{ product_gate_events : tracks
  products ||--o{ revenue_records : may_generate
  products ||--o{ expenses : may_consume

  organizations ||--o{ objectives : sets
  objectives ||--o{ key_results : measures
  objectives ||--o{ ceo_priorities : focuses
  objectives ||--o{ objective_projects : links
  objectives ||--o{ objective_products : links
  objectives ||--o{ objective_rd_programs : links

  organizations ||--o{ risks : tracks
  organizations ||--o{ decisions : records
  decisions ||--o{ decision_options : may_have
```

`auth_users` represents Supabase `auth.users`, not a table this app creates.

## Conventions

### Money

Use `numeric(14,2)` plus `currency char(3)` for business money fields.

Rationale:

- Simple for reporting and Supabase clients.
- Avoids floating point errors.
- Keeps PHP as default without hardcoding the system to PHP only.
- Can be converted to minor-unit integers later if payment-provider precision requires it.

Organization-level default currency should be `PHP`, but every financial record that can matter independently should store its own currency.

### Probability And Percentages

Store probabilities and ratios as decimal fractions in the range `0 <= value <= 1`.

Examples:

- 40 percent opportunity probability is stored as `0.40`.
- 95 percent SOS reliability is stored as `0.95`.

Use check constraints for probability columns. Do not store derived percentages such as weighted pipeline or Technology Revenue Ratio.

### Dates And Time

Use:

- `timestamptz` for created/updated/audit/event timestamps.
- `date` for business dates such as expected close date, target milestone date, invoice date, or reporting period boundaries.

Do not hardcode `Asia/Manila` into every record. The organization can later hold default timezone metadata.

### IDs

Use UUID primary keys. Use slugs/codes for human-readable stable identifiers where useful, especially products and organizations.

### Status Values

Use check constraints for statuses during v0.2 instead of many Postgres enums.

Rationale:

- Statuses need consistency.
- The product is still evolving.
- Check constraints are easier to revise in migrations than enum values.

Candidate constrained values are listed below per table.

## Proposed Tables

### Company And Identity

#### organizations

Durable company/workspace record. Initially one record for Noderno.

Fields:

- `id uuid primary key`
- `name text not null`
- `slug text not null unique`
- `default_currency char(3) not null default 'PHP'`
- `default_timezone text default 'Asia/Manila'`
- `status text not null check in ('active','archived')`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### profiles

Application profile extending Supabase `auth.users`.

Fields:

- `id uuid primary key references auth.users(id)`
- `display_name text`
- `avatar_url text`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Do not duplicate email/password/provider data from `auth.users`.

#### organization_memberships

Connects users to organizations and stores their internal role.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `user_id uuid not null references auth.users(id)`
- `role text not null check in ('founder','executive','finance','sales','project_manager','engineer','rd','viewer')`
- `job_title text`
- `status text not null check in ('active','invited','suspended','archived')`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`
- unique `(organization_id, user_id)`

### CRM

#### clients

Represents organizations Noderno sells to or serves.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `name text not null`
- `industry text`
- `relationship_stage text not null check in ('lead','prospect','active','past','archived')`
- `source text`
- `notes text`
- `owner_id uuid references auth.users(id)`
- `created_by uuid references auth.users(id)`
- `updated_by uuid references auth.users(id)`
- `archived_at timestamptz`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### contacts

People associated with client organizations.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `client_id uuid references clients(id)`
- `name text not null`
- `email text`
- `phone text`
- `role_title text`
- `is_primary boolean not null default false`
- `status text not null check in ('active','inactive','archived')`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### opportunities

Sales opportunities. Weighted pipeline is derived from `value_amount * probability`.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `client_id uuid references clients(id)`
- `title text not null`
- `value_amount numeric(14,2) not null check (value_amount >= 0)`
- `currency char(3) not null default 'PHP'`
- `probability numeric(5,4) not null check (probability >= 0 and probability <= 1)`
- `stage text not null check in ('lead','qualified','proposal','negotiation','won','lost')`
- `status text not null check in ('open','won','lost','archived')`
- `expected_close_date date`
- `owner_id uuid references auth.users(id)`
- `source text`
- `notes text`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### proposals

Optional lightweight proposal tracking. This is useful because not every proposal is a won project.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `opportunity_id uuid not null references opportunities(id)`
- `title text not null`
- `amount numeric(14,2) check (amount >= 0)`
- `currency char(3) not null default 'PHP'`
- `status text not null check in ('draft','sent','accepted','rejected','expired','archived')`
- `sent_at timestamptz`
- `accepted_at timestamptz`
- `notes text`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

### Delivery

#### projects

Delivery and internal project records. Tasks remain operational, not strategic.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `client_id uuid references clients(id)`
- `product_id uuid references products(id)`
- `rd_program_id uuid references rd_programs(id)`
- `name text not null`
- `project_type text not null check in ('website','software','automation','client_iot','internal','other')`
- `status text not null check in ('planned','active','paused','at_risk','completed','cancelled','archived')`
- `owner_id uuid references auth.users(id)`
- `start_date date`
- `target_end_date date`
- `actual_end_date date`
- `contract_amount numeric(14,2) check (contract_amount >= 0)`
- `currency char(3) not null default 'PHP'`
- `estimated_direct_cost numeric(14,2) check (estimated_direct_cost >= 0)`
- `actual_direct_cost numeric(14,2) check (actual_direct_cost >= 0)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### milestones

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `project_id uuid not null references projects(id)`
- `title text not null`
- `status text not null check in ('planned','active','completed','overdue','blocked','cancelled')`
- `target_date date`
- `completed_date date`
- `owner_id uuid references auth.users(id)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### tasks

Lightweight operational tasks. Do not model strategy as tasks.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `project_id uuid references projects(id)`
- `milestone_id uuid references milestones(id)`
- `title text not null`
- `description text`
- `status text not null check in ('todo','doing','blocked','done','cancelled','archived')`
- `priority text check in ('low','medium','high','urgent')`
- `assignee_id uuid references auth.users(id)`
- `due_date date`
- `completed_at timestamptz`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

### Finance

This is a management accounting foundation, not a full general ledger.

#### revenue_records

Source of truth for recognized revenue in Noderno OS management reporting.

Revenue may later be derived from invoices/payments, but v0.2 should avoid double counting by making `revenue_records` the reporting ledger. If an invoice feeds recognized revenue later, the revenue record should reference the invoice/payment source.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `client_id uuid references clients(id)`
- `project_id uuid references projects(id)`
- `product_id uuid references products(id)`
- `recognized_date date not null`
- `description text not null`
- `category text not null check in ('web','software','automation','client_iot','iot','aiot','product','maintenance','consulting','other')`
- `amount numeric(14,2) not null check (amount >= 0)`
- `currency char(3) not null default 'PHP'`
- `source_type text check in ('manual','invoice','payment','import')`
- `source_id uuid`
- `created_by uuid references auth.users(id)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Technology Revenue Ratio uses categories `client_iot`, `iot`, `aiot`, and `product` when the product is proprietary Noderno revenue.

#### expenses

Source of truth for expenses and management cost classification.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `project_id uuid references projects(id)`
- `product_id uuid references products(id)`
- `rd_program_id uuid references rd_programs(id)`
- `expense_date date not null`
- `description text not null`
- `category text not null check in ('direct_delivery','rd','sales_marketing','payroll','software_tools','cloud','hardware','legal_admin','other')`
- `amount numeric(14,2) not null check (amount >= 0)`
- `currency char(3) not null default 'PHP'`
- `is_direct_project_cost boolean not null default false`
- `vendor text`
- `created_by uuid references auth.users(id)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### invoices

Useful for receivables later, but not the only source of recognized revenue until recognition policy is explicit.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `client_id uuid references clients(id)`
- `project_id uuid references projects(id)`
- `invoice_number text`
- `issue_date date not null`
- `due_date date`
- `status text not null check in ('draft','sent','partially_paid','paid','void','overdue')`
- `total_amount numeric(14,2) not null check (total_amount >= 0)`
- `currency char(3) not null default 'PHP'`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### payments

Source of truth for cash received from customers.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `invoice_id uuid references invoices(id)`
- `client_id uuid references clients(id)`
- `cash_account_id uuid references cash_accounts(id)`
- `payment_date date not null`
- `amount numeric(14,2) not null check (amount >= 0)`
- `currency char(3) not null default 'PHP'`
- `method text`
- `notes text`
- `created_at timestamptz not null default now()`

#### cash_accounts

Management view of cash balances.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `name text not null`
- `institution text`
- `currency char(3) not null default 'PHP'`
- `status text not null check in ('active','archived')`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### cash_transactions

Source of truth for cash balance when connected banking/imports exist.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `cash_account_id uuid not null references cash_accounts(id)`
- `transaction_date date not null`
- `description text not null`
- `amount numeric(14,2) not null`
- `currency char(3) not null default 'PHP'`
- `direction text not null check in ('inflow','outflow')`
- `source_type text check in ('payment','expense','manual','bank_import')`
- `source_id uuid`
- `created_at timestamptz not null default now()`

Initial cash balance may be entered as an opening `cash_transaction`. This keeps `Cash Balance` derived without requiring a full ledger.

### R&D

R&D is a first-class company capability, not a project subtype.

#### rd_programs

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `product_id uuid references products(id)`
- `title text not null`
- `description text`
- `area text not null check in ('iot','aiot','embedded','connectivity','hardware','ai','software','other')`
- `status text not null check in ('planned','active','paused','completed','archived')`
- `owner_id uuid references auth.users(id)`
- `start_date date`
- `end_date date`
- `budget_amount numeric(14,2) check (budget_amount >= 0)`
- `currency char(3) not null default 'PHP'`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

R&D spend should be derived from `expenses` linked by `rd_program_id` or category `rd`.

#### experiments

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `rd_program_id uuid not null references rd_programs(id)`
- `title text not null`
- `hypothesis text not null`
- `method text`
- `success_criteria text`
- `status text not null check in ('planned','active','completed','inconclusive','cancelled')`
- `owner_id uuid references auth.users(id)`
- `started_date date`
- `completed_date date`
- `result_summary text`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### findings

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `rd_program_id uuid references rd_programs(id)`
- `experiment_id uuid references experiments(id)`
- `product_id uuid references products(id)`
- `title text not null`
- `summary text not null`
- `evidence_reference text`
- `finding_type text check in ('technical','market','reliability','cost','process','ip','other')`
- `reusable boolean not null default false`
- `created_by uuid references auth.users(id)`
- `created_at timestamptz not null default now()`

#### rd_decisions

Useful for preserving the link from findings to engineering/product decisions without building a full approval system.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `rd_program_id uuid references rd_programs(id)`
- `experiment_id uuid references experiments(id)`
- `finding_id uuid references findings(id)`
- `product_id uuid references products(id)`
- `title text not null`
- `decision text not null`
- `rationale text`
- `decided_by uuid references auth.users(id)`
- `decided_at timestamptz default now()`

### Products

#### products

Generic product records. Safety is one product, not the system architecture.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `name text not null`
- `slug text not null`
- `description text`
- `product_type text not null check in ('safety','agriculture','industrial','infrastructure','software','other')`
- `status text not null check in ('concept','rd','validation','pilot','launched','archived')`
- `owner_id uuid references auth.users(id)`
- `is_flagship boolean not null default false`
- `readiness numeric(5,2) check (readiness >= 0 and readiness <= 100)`
- `launched_at timestamptz`
- `archived_at timestamptz`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`
- unique `(organization_id, slug)`

#### product_gates

Product-specific validation gates. Gate names are not hardcoded globally.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `product_id uuid not null references products(id)`
- `gate_order integer not null check (gate_order > 0)`
- `title text not null`
- `description text`
- `status text not null check in ('not_started','active','completed','blocked','skipped')`
- `success_criteria text`
- `started_date date`
- `completed_date date`
- `notes text`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`
- unique `(product_id, gate_order)`

#### product_gate_events

Lightweight history of gate movement. Not full event sourcing.

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `product_gate_id uuid not null references product_gates(id)`
- `from_status text`
- `to_status text not null`
- `event_date timestamptz not null default now()`
- `notes text`
- `created_by uuid references auth.users(id)`

### Strategy

#### objectives

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `title text not null`
- `description text`
- `period text`
- `strategic_theme text`
- `status text not null check in ('planned','on_track','watch','at_risk','complete','archived')`
- `progress numeric(5,2) check (progress >= 0 and progress <= 100)`
- `owner_id uuid references auth.users(id)`
- `start_date date`
- `end_date date`
- `created_by uuid references auth.users(id)`
- `updated_by uuid references auth.users(id)`
- `archived_at timestamptz`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### key_results

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `objective_id uuid not null references objectives(id)`
- `title text not null`
- `metric_type text check in ('manual','currency','count','percentage','ratio','derived')`
- `baseline_value numeric`
- `target_value numeric`
- `current_value numeric`
- `unit text`
- `calculation_key text`
- `status text not null check in ('on_track','watch','at_risk','complete')`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

If a key result can be derived from business records, `calculation_key` should identify the metric and `current_value` should be generated for display rather than manually edited.

#### ceo_priorities

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `objective_id uuid references objectives(id)`
- `title text not null`
- `description text`
- `period text`
- `rank integer not null check (rank > 0)`
- `priority text not null check in ('low','medium','high','urgent')`
- `status text not null check in ('active','done','deferred','archived')`
- `owner_id uuid references auth.users(id)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### Objective Link Tables

Use explicit join tables instead of polymorphic `entity_type + entity_id` references:

- `objective_projects(objective_id, project_id)`
- `objective_products(objective_id, product_id)`
- `objective_rd_programs(objective_id, rd_program_id)`

This preserves relational integrity and keeps future strategy alignment queryable.

### Governance

#### risks

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `title text not null`
- `description text`
- `probability text not null check in ('low','medium','high')`
- `impact text not null check in ('low','medium','high')`
- `severity text check in ('healthy','watch','attention','critical','unknown')`
- `status text not null check in ('open','monitoring','mitigating','closed','archived')`
- `owner_id uuid references auth.users(id)`
- `mitigation text`
- `trigger text`
- `review_date date`
- `created_by uuid references auth.users(id)`
- `updated_by uuid references auth.users(id)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Severity can be derived from probability and impact, but storing it is acceptable here because risk severity often represents management judgment. If stored, the UI should still show probability and impact so the judgment is auditable.

#### decisions

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `title text not null`
- `context text not null`
- `status text not null check in ('open','decided','deferred','archived')`
- `priority text not null check in ('low','medium','high','urgent')`
- `owner_id uuid references auth.users(id)`
- `decision_due_date date`
- `final_decision text`
- `rationale text`
- `decided_at timestamptz`
- `review_date date`
- `created_by uuid references auth.users(id)`
- `updated_by uuid references auth.users(id)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### decision_options

Fields:

- `id uuid primary key`
- `organization_id uuid not null references organizations(id)`
- `decision_id uuid not null references decisions(id)`
- `label text not null`
- `description text`
- `sort_order integer not null default 1`

## Source Of Truth Decisions

| Business question | Source record | Rule |
| --- | --- | --- |
| What defines recognized revenue? | `revenue_records` | Sum recognized revenue by date/category. Later invoice/payment events may generate records, but the reporting ledger prevents double counting. |
| What defines cash received? | `payments` and/or `cash_transactions` | `payments` record customer cash receipts; `cash_transactions` are source of truth for cash balance when account-level tracking exists. |
| What defines cash balance? | `cash_transactions` | Sum inflows/outflows per cash account plus opening balance transactions. v0.1 `companySnapshot.cashBalance` maps to an opening/current account balance seed. |
| What defines expenses? | `expenses` | Management expense records by date/category/linkage. Not a full accounting ledger. |
| What defines direct project cost? | `expenses.is_direct_project_cost` plus `project_id`, or `projects.actual_direct_cost` as interim field | Prefer deriving from expenses when records exist; project actual direct cost is acceptable during early manual entry. |
| What defines R&D spend? | `expenses.category = 'rd'` and/or `expenses.rd_program_id` | Sum by period; program-level cumulative spend is derived. |
| What determines project gross margin? | `revenue_records` and direct project expenses | `(recognized project revenue - direct project cost) / recognized project revenue`. Use project contract/estimate only when actual records are unavailable and label accordingly. |
| What determines Technology Revenue Ratio? | `revenue_records.category` and product linkage | `(client_iot + iot + aiot + proprietary product revenue) / total recognized revenue`. Do not store the ratio. |
| What determines product gate status? | `product_gates.status` plus `product_gate_events` history | Current gate is the lowest-order active gate, or next incomplete gate depending on display rule. |
| What determines objective progress? | `objectives.progress` for manual objectives, derived KR rollups later | Some objectives are management judgment until KRs are connected to calculation keys. |
| What determines KR progress? | `key_results.current_value` or `calculation_key` | Prefer derived values for finance/sales/product metrics. Manual values are marked `metric_type = 'manual'`. |

## KPI Traceability Matrix

| Phase 1 metric | Proposed source records | Calculation | Status |
| --- | --- | --- | --- |
| Revenue MTD | `revenue_records` | Sum `amount` where `recognized_date` is in current month | DERIVED |
| Cash Balance | `cash_transactions` by `cash_account_id` | Sum inflows minus outflows, or latest reconciled account balance later | DERIVED / MANUAL INITIAL |
| Runway | `cash_transactions`, `revenue_records`, `expenses` | cash balance / average monthly net burn | DERIVED |
| Gross Margin | `revenue_records`, `expenses` | `(revenue - direct_delivery costs) / revenue` | DERIVED |
| R&D Investment % | `expenses`, `revenue_records` | R&D spend / gross profit | DERIVED |
| Technology Revenue Ratio | `revenue_records` | tech revenue categories / total recognized revenue | DERIVED |
| Total Pipeline | `opportunities` | Sum open opportunity value | DERIVED |
| Weighted Pipeline | `opportunities` | Sum value * probability | DERIVED |
| Qualified Leads | `opportunities` | Count stage `qualified` | DERIVED |
| Active Proposals | `opportunities`, optional `proposals` | Count active proposal stage or sent proposals | DERIVED |
| Won This Month | `opportunities` | Count won opportunities with close date in period | DERIVED |
| Active Projects | `projects` | Count active/at_risk | DERIVED |
| At-Risk Projects | `projects` | Count status `at_risk` | DERIVED |
| Overdue Projects | `milestones`, `projects` | Count overdue milestones/projects past target date | DERIVED |
| Average Project Margin | `revenue_records`, `expenses`, `projects` | Average project gross margin | DERIVED / ESTIMATED EARLY |
| R&D Spend | `expenses` | Sum category `rd` | DERIVED |
| Active R&D Programs | `rd_programs` | Count status `active` | DERIVED |
| Active Experiments | `experiments` | Count status `active` | DERIVED |
| Completed Experiments | `experiments` | Count status `completed` | DERIVED |
| Reusable Findings | `findings` | Count `reusable = true` | DERIVED |
| Safety Current Gate | `products`, `product_gates` | Current active gate for Safety product | DERIVED |
| Safety Reliability | Future product quality metric or experiment result | Manual current value until reliability data model exists | MANUAL / FUTURE SOURCE |
| Pilot Status | `products` or future pilots table | Product status text until pilot module exists | MANUAL |
| Cumulative Safety Investment | `expenses` linked to Safety product/program | Sum linked R&D/product spend | DERIVED |
| Objective Progress | `objectives`, `key_results` | Manual progress or KR rollup | MANUAL / DERIVED LATER |
| Top Risks | `risks` | Sort open risks by severity/review date | DERIVED FROM GOVERNANCE RECORDS |
| Decisions Required | `decisions` | Open high-priority decisions | DERIVED FROM GOVERNANCE RECORDS |

## RLS Strategy

Principles:

- Enable RLS on all business tables.
- Require authenticated users.
- Grant access through active `organization_memberships`.
- Use role checks in Postgres policies, not only frontend checks.
- Keep helper functions small and auditable.

Recommended helper functions:

```sql
current_user_has_org_access(org_id uuid)
current_user_has_role(org_id uuid, allowed_roles text[])
```

If implemented as `SECURITY DEFINER`, lock `search_path` and only read membership tables. Do not let helper functions mutate data.

Role model:

| Role | Access shape |
| --- | --- |
| founder | Broad read/write across company records |
| executive | Broad read/write, including strategy/governance |
| finance | Finance read/write; read CRM/projects/R&D/products for context |
| sales | CRM read/write; limited finance summaries |
| project_manager | Projects/milestones/tasks read/write; client context read |
| engineer | Assigned projects/tasks read/write; relevant R&D read |
| rd | R&D read/write; product and experiment context read |
| viewer | Read-only permitted company information |

Initial policies can group roles:

- `company_admin_roles`: founder, executive
- `finance_roles`: founder, executive, finance
- `sales_roles`: founder, executive, sales
- `delivery_roles`: founder, executive, project_manager
- `rd_roles`: founder, executive, rd

Avoid dozens of table-specific policies until access needs are proven.

## Archive And History Strategy

- Use `archived_at` or `status = 'archived'` for clients, projects, products, R&D programs, objectives, priorities.
- Do not hard-delete finance records in normal use.
- Preserve product gate movement in `product_gate_events`.
- Preserve decisions after resolution; never overwrite `final_decision`, `rationale`, or `decided_at` without an audit plan.
- R&D findings should be append-friendly because they become reusable knowledge/IP.

## Repository And Service Layer

Frontend components should not call raw Supabase queries directly.

Recommended structure:

```text
frontend/src/data/repositories/
  repositoryContracts.ts
  index.ts

frontend/src/data/mappers/
  README.md
```

Later, generated Supabase types should flow into mappers:

```text
Supabase generated Database types
  -> mapper functions
  -> domain models in src/types/business.ts
  -> metric/view model code
```

This lets database columns use snake_case and domain models use frontend naming without permanently duplicating raw row types by hand.

Do not create a generic `BaseRepository` yet. The domains are different enough that explicit repository interfaces are clearer.

## Phase 1 Domain Mapping

| Phase 1 type | Future table(s) | Notes |
| --- | --- | --- |
| `Client` | `clients`, `contacts` | Add organization ownership and contacts. |
| `Opportunity` | `opportunities`, optional `proposals` | Store probability as `0..1`; weighted value remains derived. |
| `Project` | `projects`, `milestones`, `tasks` | Expand project type and separate milestones/tasks into tables. |
| `RevenueRecord` | `revenue_records` | Rename date to `recognized_date`; include currency/source links. |
| `Expense` | `expenses` | Map `direct-cost` to `direct_delivery`; map `rd` by category and program link. |
| `RDProgram` | `rd_programs`, `experiments`, `findings`, `rd_decisions` | R&D remains first-class. |
| `Experiment` | `experiments` | Add method, success criteria, owner, dates. |
| `Finding` | `findings` | Add evidence, finding type, product relevance. |
| `Product` | `products`, `product_gates`, `product_gate_events` | Safety gates become records, not global hardcoded schema. |
| `Objective` | `objectives` | Add period/theme/date fields. |
| `KeyResult` | `key_results` | Add calculation key for derived KRs. |
| `Risk` | `risks` | Keep severity as management judgment for now. |
| `Decision` | `decisions`, `decision_options` | Options become child records. |
| `CEOPriority` | `ceo_priorities` | Separate from tasks and objectives. |

## Recommended Migration Order

1. Create organizations, profiles, memberships, role helper functions, and base RLS.
2. Create CRM tables: clients, contacts, opportunities, proposals.
3. Create products and R&D tables because later finance/project records can link to them.
4. Create delivery tables: projects, milestones, tasks.
5. Create finance tables: revenue_records, expenses, invoices, payments, cash_accounts, cash_transactions.
6. Create strategy tables: objectives, key_results, ceo_priorities, objective link tables.
7. Create governance tables: risks, decisions, decision_options.
8. Add initial seed/dev data in local `supabase/seed.sql` only after schema review.
9. Generate Supabase TypeScript database types.
10. Implement repository mappers and replace Phase 1 seed imports gradually.

Do not apply migrations to remote Supabase during v0.2 design review.

## IoT Future Boundary

Plan future IoT operational entities, but keep them outside this v0.2 business schema implementation:

- `iot_deployments`
- `devices`
- `device_assignments`
- `telemetry`
- `alerts`
- `incidents`

Relationships:

- Deployments can link to `organization_id`, `client_id`, `product_id`, and optionally `project_id`.
- Devices can link to deployments and products.
- Alerts/incidents can link to deployments/devices and later products/projects.

Telemetry may become high-volume time-series data and should not be casually dumped into ordinary business tables. Future architecture should consider partitioning, retention windows, separate telemetry stores, or purpose-built time-series design.

## Schema Risks And Tradeoffs

- `revenue_records` as a management ledger prevents early double counting, but the invoice/payment relationship must be disciplined later.
- Check constraints are flexible now, but too many status changes can still create migration churn.
- Cash balance derived from transactions is cleaner than a manually edited balance, but early data entry may need an opening balance transaction.
- Risk severity may be derived mathematically, but preserving leadership judgment has value.
- Product reliability has no durable source yet; it should remain manual until experiments/telemetry can produce trusted reliability metrics.
- Multi-organization support is possible but intentionally minimal; avoid SaaS-level tenant complexity until needed.

## Review Questions For Founders

1. Should recognized revenue be manually entered at first, or generated only from invoice/payment workflows once those exist?
2. Is Technology Revenue Ratio meant to include all client IoT revenue, or only repeatable/proprietary IoT product revenue?
3. Should risk severity be calculated from probability/impact or set by leadership judgment?
4. What is the minimum finance workflow needed before replacing seed data: revenue records only, or invoices/payments too?
5. Which roles need write access at launch: founder/executive only, or domain-specific roles immediately?
6. Should Safety reliability remain manual until telemetry exists, or should R&D experiment results feed it earlier?
