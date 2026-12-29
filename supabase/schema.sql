-- GridPulse Supabase Schema (Postgres + RLS + Realtime)
-- Run this in your Supabase Dashboard -> SQL Editor

-- 1. Incidents table
create table if not exists public.incidents (
  id text primary key,
  category text not null check (category in ('power', 'water', 'transit')),
  status text not null default 'active' check (status in ('active', 'resolved')),
  zone_id text not null check (zone_id in ('A', 'B', 'C', 'D', 'E', 'F')),
  title text not null,
  location text not null,
  summary text not null default '',
  tier smallint not null default 1 check (tier between 1 and 3),
  authority text,
  corroborations integer not null default 1 check (corroborations >= 0),
  affected_homes text not null default 'Checking scope',
  status_phrase text not null default 'Needs 4 more reports to verify',
  map_x integer not null default 320,
  map_y integer not null default 180,
  total_estimate_mins integer not null default 50,
  timeline jsonb not null default '[]'::jsonb,
  reported_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  etr_target timestamptz not null default (now() + interval '50 minutes')
);

-- 2. Helpful indexes for dashboard filters & sorting
create index if not exists idx_incidents_status_zone on public.incidents (status, zone_id);
create index if not exists idx_incidents_updated_at on public.incidents (updated_at desc);

-- 3. Enable Row Level Security (RLS)
alter table public.incidents enable row level security;

-- 4. Explicit Data API grants (separate from RLS)
grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.incidents to anon, authenticated;

-- 5. RLS Policies (uses TO clause instead of deprecated auth.role())
drop policy if exists "Anyone can read incidents" on public.incidents;
create policy "Anyone can read incidents"
  on public.incidents
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can submit a new Tier 1 rumor report" on public.incidents;
create policy "Anyone can submit a new Tier 1 rumor report"
  on public.incidents
  for insert
  to anon, authenticated
  with check (tier = 1 and status = 'active' and corroborations = 1);

-- Note: For production hardening, enable Supabase Auth and replace this open
-- update policy with an incident_votes table keyed by (incident_id, auth.uid()).
drop policy if exists "Neighbors can corroborate active incidents" on public.incidents;
create policy "Neighbors can corroborate active incidents"
  on public.incidents
  for update
  to anon, authenticated
  using (status = 'active')
  with check (status = 'active' and tier in (1, 2, 3));

-- 6. Enable Realtime updates for public.incidents
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'incidents'
  ) then
    alter publication supabase_realtime add table public.incidents;
  end if;
end $$;

-- 7. Seed sample civic incidents (safe to re-run)
insert into public.incidents (
  id, category, status, zone_id, title, location, summary, tier, authority,
  corroborations, affected_homes, status_phrase, map_x, map_y,
  total_estimate_mins, timeline, reported_at, updated_at, etr_target
) values
(
  'inc-water-b', 'water', 'active', 'B',
  'Low water pressure on Oak & 4th',
  'Oak Ave & 4th St • Midtown Oak',
  'A small main valve leak dropped pressure for 3 blocks. City Water shut the side feed and crews are sealing the joint now.',
  3, 'City Water', 19, '~280 homes', 'Crew on site • valve sealing',
  318, 112, 64,
  '[{"id":"t1","stage":"Spotted by neighbors","detail":"First low-pressure reports came in near Oak Bakery.","timeLabel":"38m ago","state":"done"},{"id":"t2","stage":"Community verified","detail":"5+ households on the block confirmed dry taps.","timeLabel":"29m ago","state":"done"},{"id":"t3","stage":"City Water confirmed","detail":"Utility dispatch traced a weeping seal on the 6-inch line.","timeLabel":"18m ago","state":"done"},{"id":"t4","stage":"Crew repairing valve","detail":"Replacement gasket going in. Flush taps briefly once restored.","timeLabel":"Now","state":"current"},{"id":"t5","stage":"Pressure back to normal","detail":"Full pressure test across Oak & 4th.","timeLabel":"Est. soon","state":"upcoming"}]'::jsonb,
  now() - interval '38 minutes', now() - interval '6 minutes', now() + interval '26 minutes'
),
(
  'inc-power-c', 'power', 'active', 'C',
  'Lights out around Northridge Park',
  'Maple Rd & Ridge Pkwy • Northridge',
  'A fallen limb tripped a pole fuse along Maple Rd. Line crew is en route to clear the branch and re-energize the feeder.',
  3, 'Metro Grid', 27, '~610 homes', 'Crew on the way',
  506, 108, 96,
  '[{"id":"t1","stage":"Power dropped out","detail":"Smart meters and residents flagged an instant blackout.","timeLabel":"52m ago","state":"done"},{"id":"t2","stage":"Officially acknowledged","detail":"Metro Grid isolated feeder C-14 automatically.","timeLabel":"41m ago","state":"done"},{"id":"t3","stage":"Crew dispatched","detail":"Bucket truck left East Depot heading north on Ridge Pkwy.","timeLabel":"12m ago","state":"current"},{"id":"t4","stage":"Clear branch & restore","detail":"Replace fuse link and bring lights back safely.","timeLabel":"Est. soon","state":"upcoming"}]'::jsonb,
  now() - interval '52 minutes', now() - interval '4 minutes', now() + interval '44 minutes'
),
(
  'inc-transit-f', 'transit', 'active', 'F',
  'Blue Line running 12m behind',
  'Cedar Junction Station • Zone F',
  'Signal check at the south switch is holding northbound trains briefly. Express buses are covering Cedar to Midtown every 10 minutes.',
  2, null, 11, '~1.4k riders', 'Signal check in progress',
  514, 258, 56,
  '[{"id":"t1","stage":"Commuters noticed delays","detail":"Platform boards jumped from 3 min to 12 min wait.","timeLabel":"24m ago","state":"done"},{"id":"t2","stage":"Community verified","detail":"11 riders across two trains confirmed slow speeds.","timeLabel":"15m ago","state":"done"},{"id":"t3","stage":"Switch inspection","detail":"Track tech walking south junction near Platform 2.","timeLabel":"Now","state":"current"},{"id":"t4","stage":"Regular headway resumes","detail":"Trains back to normal 6-minute spacing.","timeLabel":"Est. soon","state":"upcoming"}]'::jsonb,
  now() - interval '24 minutes', now() - interval '5 minutes', now() + interval '32 minutes'
),
(
  'inc-power-d', 'power', 'active', 'D',
  'Brief flickers near Pine Market',
  'Pine St & 8th Ave • Pine Market',
  'A handful of shops and apartments saw two quick voltage dips. One more neighbor report upgrades this to Community Verified.',
  1, null, 4, 'Checking scope', 'Needs 1 more report to verify',
  158, 256, 66,
  '[{"id":"t1","stage":"First report logged","detail":"Corner café reported flickering lights and Wi-Fi reset.","timeLabel":"11m ago","state":"done"},{"id":"t2","stage":"Gathering confirmations","detail":"4 neighbors reported this — 1 more marks it Community Verified.","timeLabel":"Now","state":"current"},{"id":"t3","stage":"Utility review","detail":"Flagged automatically for Metro Grid check once verified.","timeLabel":"Pending","state":"upcoming"}]'::jsonb,
  now() - interval '11 minutes', now() - interval '2 minutes', now() + interval '55 minutes'
),
(
  'inc-water-e', 'water', 'active', 'E',
  'Cloudy tap water on Riverwalk East',
  'Canal St & Bridge Rd • Riverwalk',
  'Residents near the footbridge noticed milky water after hydrant flushing nearby. Likely trapped air bubbles; still collecting reports.',
  1, null, 3, 'Checking scope', 'Needs 2 more reports to verify',
  356, 274, 67,
  '[{"id":"t1","stage":"Neighbor heads-up","detail":"First photo shared from Canal St apartments.","timeLabel":"19m ago","state":"done"},{"id":"t2","stage":"Gathering confirmations","detail":"3 neighbors reported this — 2 more marks it Community Verified.","timeLabel":"Now","state":"current"},{"id":"t3","stage":"Water quality check","detail":"City Water will post flushing schedule update.","timeLabel":"Pending","state":"upcoming"}]'::jsonb,
  now() - interval '19 minutes', now() - interval '8 minutes', now() + interval '48 minutes'
),
(
  'inc-res-1', 'power', 'resolved', 'A',
  'Streetlight outage along Harbor Pier',
  'Pier 3 Walkway • Harborview',
  'Photocell sensor replaced along the north promenade. All pier lamps are glowing steady again.',
  3, 'Metro Grid', 8, 'Public walkway', 'Fixed 46m ago',
  132, 112, 169,
  '[{"id":"t1","stage":"Reported dark walkway","detail":"Evening joggers spotted 6 lamps out.","timeLabel":"3h ago","state":"done"},{"id":"t2","stage":"Crew swapped sensor","detail":"New photocell installed and tested.","timeLabel":"1h ago","state":"done"},{"id":"t3","stage":"All lights back on","detail":"Verified by city patrol and neighbors.","timeLabel":"46m ago","state":"done"}]'::jsonb,
  now() - interval '215 minutes', now() - interval '46 minutes', now() - interval '46 minutes'
),
(
  'inc-res-2', 'transit', 'resolved', 'B',
  'Bus 14 detour off Elm Street',
  'Elm & 2nd • Midtown Oak',
  'Roadwork cones cleared early; Route 14 is back on its regular stops.',
  3, 'City Transit', 14, '~400 riders', 'Fixed 1h ago',
  356, 128, 128,
  '[{"id":"t1","stage":"Detour active","detail":"Construction shifted stop two blocks west.","timeLabel":"3h ago","state":"done"},{"id":"t2","stage":"Lane reopened","detail":"Paving crew wrapped ahead of schedule.","timeLabel":"1h ago","state":"done"},{"id":"t3","stage":"Regular route restored","detail":"Live tracker shows buses on Elm again.","timeLabel":"62m ago","state":"done"}]'::jsonb,
  now() - interval '190 minutes', now() - interval '62 minutes', now() - interval '62 minutes'
),
(
  'inc-res-3', 'water', 'resolved', 'D',
  'Quick shutoff at Market Square',
  'Pine St & 6th • Pine Market',
  'Planned meter upgrade finished early and full water flow is restored.',
  3, 'City Water', 9, '~120 homes', 'Fixed 1h 50m ago',
  184, 294, 190,
  '[{"id":"t1","stage":"Upgrade started","detail":"Meter pit opened for scheduled swap.","timeLabel":"5h ago","state":"done"},{"id":"t2","stage":"Flow restored","detail":"Pressure steady across all buildings.","timeLabel":"1h 50m ago","state":"done"}]'::jsonb,
  now() - interval '300 minutes', now() - interval '110 minutes', now() - interval '110 minutes'
)
on conflict (id) do nothing;

