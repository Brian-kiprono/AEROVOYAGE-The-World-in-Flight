import { useState } from 'react';
import { ArrowRight, Luggage, ShieldCheck, Ticket } from 'lucide-react';
import { AIRPORT_STAGES, ILLUSTRATIVE_DEPARTURES } from '../data/airportJourney';

interface AirportViewProps {
  onBoardFlight: () => void;
}

export function AirportView({ onBoardFlight }: AirportViewProps) {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const [passengerName, setPassengerName] = useState('A. TRAVELER');
  const [kioskSeat, setKioskSeat] = useState('14A');
  const [bagChecked, setBagChecked] = useState(true);

  const activeStage = AIRPORT_STAGES[activeStageIdx];

  return (
    <div className="min-h-screen bg-[#060B14] pt-16">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              The Airport Journey
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              Follow the architectural flow of an international terminal from curbside departure drop-off to jetbridge boarding and arrival baggage reclaim.
            </p>
          </div>
          <button
            type="button"
            onClick={onBoardFlight}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-400 px-5 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Proceed to 3D Flight Experience</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Interactive Stage Stepper */}
        <div className="mt-8 grid gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {AIRPORT_STAGES.map((stage, idx) => {
            const active = idx === activeStageIdx;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStageIdx(idx)}
                className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-sky-400 bg-sky-400/15 text-white'
                    : 'border-white/10 bg-[#0B1220] text-slate-400 hover:border-white/25 hover:text-white'
                }`}
              >
                <p className="font-mono-tabular text-[11px] text-sky-300">{stage.stepNumber}</p>
                <p className="mt-1 text-xs font-semibold leading-snug">{stage.zone}</p>
              </button>
            );
          })}
        </div>

        {/* Active Stage Feature Split */}
        <div className="mt-8 grid items-stretch gap-8 lg:grid-cols-12">
          {/* Visual Container */}
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B1220] lg:col-span-7">
            {activeStage.image && !imgError[activeStage.id] ? (
              <img
                src={activeStage.image}
                alt={activeStage.title}
                referrerPolicy="no-referrer"
                onError={() =>
                  setImgError((prev) => ({ ...prev, [activeStage.id]: true }))
                }
                className="h-full min-h-[300px] w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[340px] flex-col justify-between bg-gradient-to-br from-[#0F1B30] via-[#0A1324] to-[#060B14] p-8">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono-tabular text-sky-300">
                    TERMINAL FLOW · STEP {activeStage.stepNumber}
                  </span>
                  {activeStage.id === 'baggage-drop' ? (
                    <Luggage className="h-5 w-5 text-amber-400" />
                  ) : (
                    <ShieldCheck className="h-5 w-5 text-sky-400" />
                  )}
                </div>

                {/* Clean Terminal Schematic */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 600 200"
                  className="my-6 w-full text-sky-400/50"
                >
                  <line x1="20" y1="100" x2="580" y2="100" stroke="currentColor" strokeDasharray="6 6" />
                  {[60, 170, 280, 390, 500].map((cx, i) => (
                    <g key={cx}>
                      <rect
                        x={cx - 28}
                        y={65}
                        width="56"
                        height="70"
                        rx="8"
                        fill="#0F172A"
                        stroke={i === 2 ? '#38bdf8' : '#334155'}
                        strokeWidth="1.5"
                      />
                      <circle cx={cx} cy={100} r="6" fill={i === 2 ? '#fbbf24' : '#475569'} />
                    </g>
                  ))}
                </svg>

                <p className="text-xs text-slate-400">
                  {activeStage.zone} · Automated passenger & baggage airside corridor
                </p>
              </div>
            )}
          </div>

          {/* Description + Details */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0B1220] p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="font-mono-tabular text-xs text-sky-300">
                Step {activeStage.stepNumber} · {activeStage.zone}
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                {activeStage.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {activeStage.summary}
              </p>

              <ul className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm text-slate-300">
                {activeStage.details.map((d) => (
                  <li key={d} className="leading-relaxed">
                    · {d}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
              <button
                type="button"
                disabled={activeStageIdx === 0}
                onClick={() => setActiveStageIdx((i) => Math.max(0, i - 1))}
                className="rounded-lg border border-white/10 px-3.5 py-2 text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer"
              >
                Previous Step
              </button>
              <button
                type="button"
                disabled={activeStageIdx === AIRPORT_STAGES.length - 1}
                onClick={() =>
                  setActiveStageIdx((i) => Math.min(AIRPORT_STAGES.length - 1, i + 1))
                }
                className="rounded-lg bg-sky-400 px-3.5 py-2 font-semibold text-slate-950 hover:bg-sky-300 disabled:opacity-40 cursor-pointer"
              >
                Next Step
              </button>
            </div>
          </div>
        </div>

        {/* Lower Split: Interactive Check-In Pass Simulator & Illustrative Departure Board */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Self-Service Check-In Pass Simulator */}
          <div className="rounded-2xl border border-white/10 bg-[#0B1220] p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Ticket className="h-4 w-4 text-amber-400" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-white">
                Self-Service Check-In Preview
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Demonstration boarding pass generator for terminal walkthrough.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="pass-name" className="block text-[11px] text-slate-400">
                  Traveler Label
                </label>
                <input
                  id="pass-name"
                  type="text"
                  maxLength={24}
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value.toUpperCase())}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#111B2E] px-3 py-2 font-mono-tabular text-xs text-white"
                />
              </div>
              <div>
                <label htmlFor="pass-seat" className="block text-[11px] text-slate-400">
                  Preferred Seat
                </label>
                <select
                  id="pass-seat"
                  value={kioskSeat}
                  onChange={(e) => setKioskSeat(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#111B2E] px-3 py-2 font-mono-tabular text-xs text-white"
                >
                  <option value="1A">1A · First Suite</option>
                  <option value="4K">4K · Business</option>
                  <option value="14A">14A · Window</option>
                  <option value="18E">18E · Economy</option>
                </select>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <input
                id="bag-drop-check"
                type="checkbox"
                checked={bagChecked}
                onChange={(e) => setBagChecked(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-[#111B2E]"
              />
              <label htmlFor="bag-drop-check" className="text-xs text-slate-300">
                Include checked luggage tag (1 × 23 kg)
              </label>
            </div>

            {/* Rendered Pass */}
            <div className="mt-5 rounded-xl border border-sky-400/30 bg-[#080F1D] p-4 font-mono-tabular">
              <div className="flex items-center justify-between border-b border-white/10 pb-2 text-xs">
                <span className="font-semibold text-sky-300">AEROVOYAGE · DEMO PASS</span>
                <span className="text-slate-400">AV 104</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <p className="text-[10px] text-slate-500">PASSENGER</p>
                  <p className="truncate text-white">{passengerName || 'TRAVELER'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">GATE / SEAT</p>
                  <p className="text-amber-300">B12 / {kioskSeat}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">BAGGAGE</p>
                  <p className="text-white">{bagChecked ? 'TAG #AV-884' : 'CABIN ONLY'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Illustrative Departure Board */}
          <div className="rounded-2xl border border-white/10 bg-[#0B1220] p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-white">
                Illustrative Terminal Departure Display
              </h2>
              <span className="text-xs text-amber-300">
                Demonstration Data · Not Live Operations
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Flight</th>
                    <th className="py-2.5 pr-4 font-medium">Destination</th>
                    <th className="py-2.5 pr-4 font-medium">Time</th>
                    <th className="py-2.5 pr-4 font-medium">Gate</th>
                    <th className="py-2.5 pr-4 font-medium">Aircraft</th>
                    <th className="py-2.5 font-medium">Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono-tabular">
                  {ILLUSTRATIVE_DEPARTURES.map((row) => (
                    <tr key={row.flightCode} className="text-slate-200">
                      <td className="py-3 pr-4 text-sky-300">{row.flightCode}</td>
                      <td className="py-3 pr-4 font-sans">
                        {row.destination} ({row.airportCode})
                      </td>
                      <td className="py-3 pr-4">{row.scheduled}</td>
                      <td className="py-3 pr-4">{row.gate}</td>
                      <td className="py-3 pr-4 font-sans text-slate-400">{row.aircraft}</td>
                      <td className="py-3 text-amber-300">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
