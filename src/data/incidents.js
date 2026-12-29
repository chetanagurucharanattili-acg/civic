export const VERIFY_THRESHOLD = 5;

export const ZONES = [
  {
    id: 'A',
    name: 'Zone A',
    neighborhood: 'Harborview',
    households: '4.2k',
    center: { x: 145, y: 112 },
    path: 'M 36,42 L 222,36 L 236,158 L 160,186 L 52,172 L 32,102 Z',
  },
  {
    id: 'B',
    name: 'Zone B',
    neighborhood: 'Midtown Oak',
    households: '6.8k',
    center: { x: 322, y: 110 },
    path: 'M 228,36 L 418,40 L 424,164 L 244,158 Z',
  },
  {
    id: 'C',
    name: 'Zone C',
    neighborhood: 'Northridge',
    households: '3.9k',
    center: { x: 508, y: 114 },
    path: 'M 424,40 L 584,54 L 598,176 L 430,164 Z',
  },
  {
    id: 'D',
    name: 'Zone D',
    neighborhood: 'Pine Market',
    households: '5.5k',
    center: { x: 162, y: 266 },
    path: 'M 52,180 L 162,194 L 266,184 L 258,340 L 92,334 L 44,256 Z',
  },
  {
    id: 'E',
    name: 'Zone E',
    neighborhood: 'Riverwalk',
    households: '4.7k',
    center: { x: 354, y: 266 },
    path: 'M 274,174 L 424,172 L 438,342 L 266,340 Z',
  },
  {
    id: 'F',
    name: 'Zone F',
    neighborhood: 'Cedar Junction',
    households: '5.1k',
    center: { x: 514, y: 264 },
    path: 'M 432,172 L 598,184 L 586,328 L 446,342 Z',
  },
];

export const CATEGORY_META = {
  power: {
    id: 'power',
    label: 'Power',
    emoji: '⚡',
    accent: '#F59E0B',
    softBg: 'bg-amber-500/12',
    border: 'border-amber-500/30',
    activeBorder: 'border-amber-400/70',
    text: 'text-amber-500 dark:text-amber-400',
    badgeBg: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    dot: 'bg-amber-500 dark:bg-amber-400',
    bar: 'bg-gradient-to-r from-amber-500 to-yellow-400',
    ring: 'rgba(245, 158, 11, 0.55)',
    glow: 'shadow-[0_0_24px_-6px_rgba(245,158,11,0.45)]',
  },
  water: {
    id: 'water',
    label: 'Water',
    emoji: '💧',
    accent: '#06B6D4',
    softBg: 'bg-cyan-500/12',
    border: 'border-cyan-500/30',
    activeBorder: 'border-cyan-400/70',
    text: 'text-cyan-600 dark:text-cyan-400',
    badgeBg: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300',
    dot: 'bg-cyan-500 dark:bg-cyan-400',
    bar: 'bg-gradient-to-r from-cyan-500 to-teal-300',
    ring: 'rgba(6, 182, 212, 0.55)',
    glow: 'shadow-[0_0_24px_-6px_rgba(6,182,212,0.45)]',
  },
  transit: {
    id: 'transit',
    label: 'Transit',
    emoji: '🚆',
    accent: '#6366F1',
    softBg: 'bg-indigo-500/12',
    border: 'border-indigo-500/30',
    activeBorder: 'border-indigo-400/70',
    text: 'text-indigo-600 dark:text-indigo-400',
    badgeBg: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
    dot: 'bg-indigo-500 dark:bg-indigo-400',
    bar: 'bg-gradient-to-r from-indigo-500 to-violet-400',
    ring: 'rgba(99, 102, 241, 0.55)',
    glow: 'shadow-[0_0_24px_-6px_rgba(99,102,241,0.45)]',
  },
  resolved: {
    id: 'resolved',
    label: 'Fixed',
    emoji: '✅',
    accent: '#10B981',
    softBg: 'bg-emerald-500/12',
    border: 'border-emerald-500/30',
    activeBorder: 'border-emerald-400/70',
    text: 'text-emerald-600 dark:text-emerald-400',
    badgeBg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
    bar: 'bg-gradient-to-r from-emerald-500 to-teal-400',
    ring: 'rgba(16, 185, 129, 0.45)',
    glow: 'shadow-[0_0_24px_-6px_rgba(16,185,129,0.4)]',
  },
};

export const TIER_META = {
  1: {
    bars: 1,
    label: 'Rumor',
    shortDesc: 'Early neighbor report',
    colorClass: 'text-slate-600 dark:text-slate-300',
    barColor: 'bg-amber-400',
    dotBg: 'bg-amber-500/12 border-amber-500/25 text-amber-600 dark:text-amber-300',
  },
  2: {
    bars: 2,
    label: 'Verified',
    shortDesc: 'Confirmed by neighbors',
    colorClass: 'text-cyan-700 dark:text-cyan-300',
    barColor: 'bg-cyan-400',
    dotBg: 'bg-cyan-500/12 border-cyan-500/30 text-cyan-700 dark:text-cyan-300',
  },
  3: {
    bars: 3,
    label: 'Official',
    shortDesc: 'Confirmed by city crew',
    colorClass: 'text-emerald-700 dark:text-emerald-300',
    barColor: 'bg-emerald-400',
    dotBg: 'bg-emerald-500/12 border-emerald-500/30 text-emerald-700 dark:text-emerald-300',
  },
};

// Hourly activity sparkline for "Active vs Resolved Today"
export const SPARKLINE_RESOLVED = [2, 3, 2, 5, 4, 6, 8, 7, 9, 11, 10, 12];
export const SPARKLINE_ACTIVE = [6, 7, 5, 6, 4, 5, 4, 6, 5, 5, 4, 5];

export function createInitialIncidents() {
  const now = Date.now();
  const mins = (m) => now + m * 60 * 1000;
  const ago = (m) => now - m * 60 * 1000;

  return [
    {
      id: 'inc-water-b',
      category: 'water',
      status: 'active',
      zoneId: 'B',
      title: 'Low water pressure on Oak & 4th',
      location: 'Oak Ave & 4th St • Midtown Oak',
      summary: 'A small main valve leak dropped pressure for 3 blocks. City Water shut the side feed and crews are sealing the joint now.',
      tier: 3,
      authority: 'City Water',
      corroborations: 19,
      userConfirmed: false,
      affectedHomes: '~280 homes',
      reportedAt: ago(38),
      updatedAt: ago(6),
      etrTarget: mins(26),
      totalEstimateMins: 64,
      mapPos: { x: 318, y: 112 },
      statusPhrase: 'Crew on site • valve sealing',
      timeline: [
        {
          id: 't1',
          stage: 'Spotted by neighbors',
          detail: 'First low-pressure reports came in near Oak Bakery.',
          timeLabel: '38m ago',
          state: 'done',
        },
        {
          id: 't2',
          stage: 'Community verified',
          detail: '5+ households on the block confirmed dry taps.',
          timeLabel: '29m ago',
          state: 'done',
        },
        {
          id: 't3',
          stage: 'City Water confirmed',
          detail: 'Utility dispatch traced a weeping seal on the 6-inch line.',
          timeLabel: '18m ago',
          state: 'done',
        },
        {
          id: 't4',
          stage: 'Crew repairing valve',
          detail: 'Replacement gasket going in. Flush taps briefly once restored.',
          timeLabel: 'Now',
          state: 'current',
        },
        {
          id: 't5',
          stage: 'Pressure back to normal',
          detail: 'Full pressure test across Oak & 4th.',
          timeLabel: 'Est. soon',
          state: 'upcoming',
        },
      ],
    },
    {
      id: 'inc-power-c',
      category: 'power',
      status: 'active',
      zoneId: 'C',
      title: 'Lights out around Northridge Park',
      location: 'Maple Rd & Ridge Pkwy • Northridge',
      summary: 'A fallen limb tripped a pole fuse along Maple Rd. Line crew is en route to clear the branch and re-energize the feeder.',
      tier: 3,
      authority: 'Metro Grid',
      corroborations: 27,
      userConfirmed: false,
      affectedHomes: '~610 homes',
      reportedAt: ago(52),
      updatedAt: ago(4),
      etrTarget: mins(44),
      totalEstimateMins: 96,
      mapPos: { x: 506, y: 108 },
      statusPhrase: 'Crew on the way',
      timeline: [
        {
          id: 't1',
          stage: 'Power dropped out',
          detail: 'Smart meters and residents flagged an instant blackout.',
          timeLabel: '52m ago',
          state: 'done',
        },
        {
          id: 't2',
          stage: 'Officially acknowledged',
          detail: 'Metro Grid isolated feeder C-14 automatically.',
          timeLabel: '41m ago',
          state: 'done',
        },
        {
          id: 't3',
          stage: 'Crew dispatched',
          detail: 'Bucket truck left East Depot heading north on Ridge Pkwy.',
          timeLabel: '12m ago',
          state: 'current',
        },
        {
          id: 't4',
          stage: 'Clear branch & restore',
          detail: 'Replace fuse link and bring lights back safely.',
          timeLabel: 'Est. soon',
          state: 'upcoming',
        },
      ],
    },
    {
      id: 'inc-transit-f',
      category: 'transit',
      status: 'active',
      zoneId: 'F',
      title: 'Blue Line running 12m behind',
      location: 'Cedar Junction Station • Zone F',
      summary: 'Signal check at the south switch is holding northbound trains briefly. Express buses are covering Cedar to Midtown every 10 minutes.',
      tier: 2,
      authority: null,
      corroborations: 11,
      userConfirmed: false,
      affectedHomes: '~1.4k riders',
      reportedAt: ago(24),
      updatedAt: ago(5),
      etrTarget: mins(32),
      totalEstimateMins: 56,
      mapPos: { x: 514, y: 258 },
      statusPhrase: 'Signal check in progress',
      timeline: [
        {
          id: 't1',
          stage: 'Commuters noticed delays',
          detail: 'Platform boards jumped from 3 min to 12 min wait.',
          timeLabel: '24m ago',
          state: 'done',
        },
        {
          id: 't2',
          stage: 'Community verified',
          detail: '11 riders across two trains confirmed slow speeds.',
          timeLabel: '15m ago',
          state: 'done',
        },
        {
          id: 't3',
          stage: 'Switch inspection',
          detail: 'Track tech walking south junction near Platform 2.',
          timeLabel: 'Now',
          state: 'current',
        },
        {
          id: 't4',
          stage: 'Regular headway resumes',
          detail: 'Trains back to normal 6-minute spacing.',
          timeLabel: 'Est. soon',
          state: 'upcoming',
        },
      ],
    },
    {
      id: 'inc-power-d',
      category: 'power',
      status: 'active',
      zoneId: 'D',
      title: 'Brief flickers near Pine Market',
      location: 'Pine St & 8th Ave • Pine Market',
      summary: 'A handful of shops and apartments saw two quick voltage dips. One more neighbor report upgrades this to Community Verified.',
      tier: 1,
      authority: null,
      corroborations: 4,
      userConfirmed: false,
      affectedHomes: 'Checking scope',
      reportedAt: ago(11),
      updatedAt: ago(2),
      etrTarget: mins(55),
      totalEstimateMins: 66,
      mapPos: { x: 158, y: 256 },
      statusPhrase: 'Needs 1 more report to verify',
      timeline: [
        {
          id: 't1',
          stage: 'First report logged',
          detail: 'Corner café reported flickering lights and Wi-Fi reset.',
          timeLabel: '11m ago',
          state: 'done',
        },
        {
          id: 't2',
          stage: 'Gathering confirmations',
          detail: '4 neighbors reported this — 1 more marks it Community Verified.',
          timeLabel: 'Now',
          state: 'current',
        },
        {
          id: 't3',
          stage: 'Utility review',
          detail: 'Flagged automatically for Metro Grid check once verified.',
          timeLabel: 'Pending',
          state: 'upcoming',
        },
      ],
    },
    {
      id: 'inc-water-e',
      category: 'water',
      status: 'active',
      zoneId: 'E',
      title: 'Cloudy tap water on Riverwalk East',
      location: 'Canal St & Bridge Rd • Riverwalk',
      summary: 'Residents near the footbridge noticed milky water after hydrant flushing nearby. Likely trapped air bubbles; still collecting reports.',
      tier: 1,
      authority: null,
      corroborations: 3,
      userConfirmed: false,
      affectedHomes: 'Checking scope',
      reportedAt: ago(19),
      updatedAt: ago(8),
      etrTarget: mins(48),
      totalEstimateMins: 67,
      mapPos: { x: 356, y: 274 },
      statusPhrase: 'Needs 2 more reports to verify',
      timeline: [
        {
          id: 't1',
          stage: 'Neighbor heads-up',
          detail: 'First photo shared from Canal St apartments.',
          timeLabel: '19m ago',
          state: 'done',
        },
        {
          id: 't2',
          stage: 'Gathering confirmations',
          detail: '3 neighbors reported this — 2 more marks it Community Verified.',
          timeLabel: 'Now',
          state: 'current',
        },
        {
          id: 't3',
          stage: 'Water quality check',
          detail: 'City Water will post flushing schedule update.',
          timeLabel: 'Pending',
          state: 'upcoming',
        },
      ],
    },
    // Resolved today
    {
      id: 'inc-res-1',
      category: 'power',
      status: 'resolved',
      zoneId: 'A',
      title: 'Streetlight outage along Harbor Pier',
      location: 'Pier 3 Walkway • Harborview',
      summary: 'Photocell sensor replaced along the north promenade. All pier lamps are glowing steady again.',
      tier: 3,
      authority: 'Metro Grid',
      corroborations: 8,
      userConfirmed: false,
      affectedHomes: 'Public walkway',
      reportedAt: ago(215),
      updatedAt: ago(46),
      etrTarget: ago(46),
      totalEstimateMins: 169,
      mapPos: { x: 132, y: 112 },
      statusPhrase: 'Fixed 46m ago',
      timeline: [
        { id: 't1', stage: 'Reported dark walkway', detail: 'Evening joggers spotted 6 lamps out.', timeLabel: '3h ago', state: 'done' },
        { id: 't2', stage: 'Crew swapped sensor', detail: 'New photocell installed and tested.', timeLabel: '1h ago', state: 'done' },
        { id: 't3', stage: 'All lights back on', detail: 'Verified by city patrol and neighbors.', timeLabel: '46m ago', state: 'done' },
      ],
    },
    {
      id: 'inc-res-2',
      category: 'transit',
      status: 'resolved',
      zoneId: 'B',
      title: 'Bus 14 detour off Elm Street',
      location: 'Elm & 2nd • Midtown Oak',
      summary: 'Roadwork cones cleared early; Route 14 is back on its regular stops.',
      tier: 3,
      authority: 'City Transit',
      corroborations: 14,
      userConfirmed: false,
      affectedHomes: '~400 riders',
      reportedAt: ago(190),
      updatedAt: ago(62),
      etrTarget: ago(62),
      totalEstimateMins: 128,
      mapPos: { x: 356, y: 128 },
      statusPhrase: 'Fixed 1h ago',
      timeline: [
        { id: 't1', stage: 'Detour active', detail: 'Construction shifted stop two blocks west.', timeLabel: '3h ago', state: 'done' },
        { id: 't2', stage: 'Lane reopened', detail: 'Paving crew wrapped ahead of schedule.', timeLabel: '1h ago', state: 'done' },
        { id: 't3', stage: 'Regular route restored', detail: 'Live tracker shows buses on Elm again.', timeLabel: '62m ago', state: 'done' },
      ],
    },
    {
      id: 'inc-res-3',
      category: 'water',
      status: 'resolved',
      zoneId: 'D',
      title: 'Quick shutoff at Market Square',
      location: 'Pine St & 6th • Pine Market',
      summary: 'Planned meter upgrade finished early and full water flow is restored.',
      tier: 3,
      authority: 'City Water',
      corroborations: 9,
      userConfirmed: false,
      affectedHomes: '~120 homes',
      reportedAt: ago(300),
      updatedAt: ago(110),
      etrTarget: ago(110),
      totalEstimateMins: 190,
      mapPos: { x: 184, y: 294 },
      statusPhrase: 'Fixed 1h 50m ago',
      timeline: [
        { id: 't1', stage: 'Upgrade started', detail: 'Meter pit opened for scheduled swap.', timeLabel: '5h ago', state: 'done' },
        { id: 't2', stage: 'Flow restored', detail: 'Pressure steady across all buildings.', timeLabel: '1h 50m ago', state: 'done' },
      ],
    },
  ];
}

export function formatCountdown(targetMs, nowMs) {
  const diff = Math.max(0, targetMs - nowMs);
  const totalSec = Math.floor(diff / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

export function formatShortEta(targetMs, nowMs) {
  const diffMins = Math.max(0, Math.round((targetMs - nowMs) / 60000));
  if (diffMins <= 0) return 'Wrapping up now';
  if (diffMins < 60) return `~${diffMins}m left`;
  const h = Math.floor(diffMins / 60);
  const m = diffMins % 60;
  return m === 0 ? `~${h}h left` : `~${h}h ${m}m left`;
}

export function formatRelativeTime(timestampMs, nowMs) {
  const diffSec = Math.max(0, Math.floor((nowMs - timestampMs) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  return `${diffHr}h ago`;
}
