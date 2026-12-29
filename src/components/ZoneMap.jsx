import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Layers, ShieldCheck } from 'lucide-react';
import { ZONES, CATEGORY_META } from '../data/incidents';

export default function ZoneMap({
  incidents,
  selectedZone,
  hoveredZone,
  hoveredIncidentId,
  onSelectZone,
  onHoverZone,
  onHoverIncident,
  onOpenIncident,
}) {
  const activeIncidents = incidents.filter((i) => i.status === 'active');

  const zoneStatusMap = {};
  for (const z of ZONES) {
    const zActive = activeIncidents.filter((i) => i.zoneId === z.id);
    zoneStatusMap[z.id] = {
      count: zActive.length,
      primaryCategory: zActive[0]?.category || null,
    };
  }

  return (
    <div className="bento-card relative flex h-full flex-col overflow-hidden rounded-2xl p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-cyan-500 dark:text-cyan-400" />
            <h2 className="font-display text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
              Live District Map
            </h2>
          </div>
          <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">
            Tap any zone or pulse ring to highlight its updates
          </p>
        </div>

        <div className="flex items-center gap-2">
          {selectedZone !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectZone('all')}
              className="rounded-full border border-slate-900/10 bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-200 dark:border-white/12 dark:bg-white/8 dark:text-slate-200 dark:hover:bg-white/15 cursor-pointer"
            >
              Show all zones
            </button>
          )}
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-900/8 bg-slate-100/70 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
            <Layers className="h-3 w-3" />6 zones
          </span>
        </div>
      </div>

      {/* Interactive SVG Map */}
      <div className="relative flex-1 overflow-hidden rounded-xl border border-slate-900/8 bg-slate-100/80 dark:border-white/8 dark:bg-[#080c15]">
        {/* Subtle civic blueprint grid backdrop */}
        <svg
          viewBox="0 0 640 380"
          className="block h-full min-h-[300px] w-full select-none"
          role="img"
          aria-label="Interactive civic zone map showing active power, water, and transit outages"
        >
          <defs>
            <pattern id="civicGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.06"
                strokeWidth="1"
              />
            </pattern>
            <linearGradient id="riverGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0.10" />
            </linearGradient>
          </defs>

          <rect width="640" height="380" fill="url(#civicGrid)" className="text-slate-500 dark:text-slate-300" />

          {/* Decorative River running across middle */}
          <path
            d="M -10,185 C 120,162 210,206 335,172 C 455,138 545,195 660,168"
            fill="none"
            stroke="url(#riverGrad)"
            strokeWidth="22"
            strokeLinecap="round"
          />

          {/* Decorative Transit Corridor (Blue Line) */}
          <path
            d="M 48,298 Q 210,248 338,215 T 598,252"
            fill="none"
            stroke="#6366F1"
            strokeOpacity="0.32"
            strokeWidth="2.5"
            strokeDasharray="6 6"
          />
          <path
            d="M 135,44 Q 290,118 465,86 T 590,128"
            fill="none"
            stroke="#94A3B8"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeDasharray="3 5"
          />

          {/* Zone Polygons */}
          {ZONES.map((zone) => {
            const info = zoneStatusMap[zone.id];
            const isSelected = selectedZone === zone.id;
            const isHovered =
              hoveredZone === zone.id ||
              (hoveredIncidentId &&
                incidents.find((i) => i.id === hoveredIncidentId)?.zoneId === zone.id);
            const hasIssue = info.count > 0;
            const meta = hasIssue ? CATEGORY_META[info.primaryCategory] : null;

            const fillColor = isSelected || isHovered
              ? hasIssue
                ? `${meta.accent}24`
                : 'rgba(16, 185, 129, 0.16)'
              : hasIssue
              ? `${meta.accent}10`
              : 'rgba(148, 163, 184, 0.06)';

            const strokeColor = isSelected
              ? hasIssue
                ? meta.accent
                : '#10B981'
              : isHovered
              ? hasIssue
                ? `${meta.accent}CC`
                : '#10B981CC'
              : 'rgba(148, 163, 184, 0.25)';

            return (
              <g
                key={zone.id}
                onMouseEnter={() => onHoverZone(zone.id)}
                onMouseLeave={() => onHoverZone(null)}
                onClick={() => onSelectZone(selectedZone === zone.id ? 'all' : zone.id)}
                className="cursor-pointer transition-opacity duration-200"
              >
                <path
                  d={zone.path}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={isSelected ? 2.4 : isHovered ? 1.8 : 1.1}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 200ms ease, stroke 200ms ease, stroke-width 180ms ease' }}
                />

                {/* Zone Name Label */}
                <text
                  x={zone.center.x}
                  y={zone.center.y - 34}
                  textAnchor="middle"
                  className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold tracking-wide"
                >
                  {zone.name}
                </text>
                <text
                  x={zone.center.x}
                  y={zone.center.y - 21}
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-medium"
                >
                  {zone.neighborhood}
                </text>

                {/* All-Clear indicator badge for healthy zones */}
                {!hasIssue && (
                  <g transform={`translate(${zone.center.x}, ${zone.center.y + 8})`}>
                    <circle
                      r="14"
                      fill="rgba(16, 185, 129, 0.14)"
                      stroke="rgba(16, 185, 129, 0.45)"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M -5 0 L -1.5 3.5 L 5.5 -4"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                )}
              </g>
            );
          })}

          {/* Outage Pulse Rings & Interactive Pins */}
          {activeIncidents.map((inc) => {
            const meta = CATEGORY_META[inc.category];
            const isHighlighted =
              hoveredIncidentId === inc.id ||
              hoveredZone === inc.zoneId ||
              selectedZone === inc.zoneId;

            // Proportional radar radius based on neighbor confirmations
            const baseRadius = Math.min(34, Math.max(15, 12 + inc.corroborations * 0.9));

            return (
              <g
                key={inc.id}
                transform={`translate(${inc.mapPos.x}, ${inc.mapPos.y})`}
                onMouseEnter={() => {
                  onHoverIncident(inc.id);
                  onHoverZone(inc.zoneId);
                }}
                onMouseLeave={() => {
                  onHoverIncident(null);
                  onHoverZone(null);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenIncident(inc.id);
                }}
                className="cursor-pointer"
              >
                {/* Dual Radar Pulse Rings */}
                <circle
                  r={baseRadius}
                  fill="none"
                  stroke={meta.accent}
                  strokeWidth={isHighlighted ? 2.2 : 1.5}
                  strokeOpacity={isHighlighted ? 0.85 : 0.55}
                  className="animate-radar"
                />
                <circle
                  r={baseRadius}
                  fill={meta.accent}
                  fillOpacity={0.14}
                  stroke={meta.accent}
                  strokeWidth="1"
                  strokeOpacity="0.35"
                  className="animate-radar-delay"
                />

                {/* Soft core halo */}
                <circle
                  r={isHighlighted ? 14 : 11}
                  fill={meta.accent}
                  fillOpacity={isHighlighted ? 0.34 : 0.22}
                  style={{ transition: 'all 180ms ease' }}
                />

                {/* Main center dot */}
                <motion.circle
                  r={isHighlighted ? 8.5 : 7}
                  fill={meta.accent}
                  stroke="#0B0F19"
                  strokeWidth="2"
                  animate={{ scale: isHighlighted ? 1.15 : 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                />

                {/* Corroboration count badge */}
                <g transform="translate(11, -11)">
                  <rect
                    x="-11"
                    y="-8"
                    width="22"
                    height="15"
                    rx="7.5"
                    fill="#0f172a"
                    stroke={meta.accent}
                    strokeWidth="1.2"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill="#f8fafc"
                    className="text-[9px] font-bold tabular-nums"
                  >
                    {inc.corroborations}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Bottom-left Quick Map Summary Pill */}
        <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white/85 px-3 py-1.5 text-[11px] font-semibold text-slate-700 backdrop-blur-md dark:border-white/10 dark:bg-slate-950/75 dark:text-slate-200">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          <span className="tabular-nums">
            {ZONES.filter((z) => zoneStatusMap[z.id].count === 0).length} of {ZONES.length} zones clear
          </span>
        </div>
      </div>

      {/* Crisp Semantic Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_#F59E0B]" />
            Power
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#06B6D4]" />
            Water
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-indigo-400 shadow-[0_0_8px_#6366F1]" />
            Transit
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            All Clear
          </span>
        </div>
        <span className="text-[11px]">Bigger ring = more neighbors confirmed</span>
      </div>
    </div>
  );
}
