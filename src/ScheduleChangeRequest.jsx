import { useState, useEffect, useRef } from 'react'

const AVATAR_DAVID  = "https://www.figma.com/api/mcp/asset/a2a02bc0-0c09-4e30-8e0a-b00320928ec2";
const AVATAR_JEROME = "https://www.figma.com/api/mcp/asset/504b3caa-ad0d-47e8-9756-01ad78a0c3b4";
const AVATAR_JACOB  = "https://www.figma.com/api/mcp/asset/5555a9eb-a72e-4dae-8ea2-b1793b2a9875";

const SHIFT_START = 10;
const SHIFT_END   = 16;
const HOURS       = Array.from({ length: 18 }, (_, i) => i + 6);
const HOUR_HEIGHT = 56;

const WORKERS = {
  david:  { name: 'David Smith',  role: 'Barista',  avatar: AVATAR_DAVID  },
  jerome: { name: 'Jerome Bell',  role: 'Barista',  avatar: AVATAR_JEROME },
  jacob:  { name: 'Jacob Jones',  role: 'Barista',  avatar: AVATAR_JACOB  },
};

const AVAILABLE_WORKERS = [
  { key: 'emily',  name: 'Emily Carter', role: 'Barista',    initials: 'EC', color: '#f59e0b', meta: 'Available all day' },
  { key: 'marcus', name: 'Marcus Lee',   role: 'Shift Lead', initials: 'ML', color: '#3b82f6', meta: 'Available from 12:00' },
  { key: 'priya',  name: 'Priya Patel',  role: 'Barista',    initials: 'PP', color: '#10b981', meta: 'Available all day' },
  { key: 'ryan',   name: 'Ryan Nguyen',  role: 'Cashier',    initials: 'RN', color: '#ef4444', meta: 'Available until 14:00' },
];

/* ─── tiny helpers ─── */

function Avatar({ src, alt, size = 10 }) {
  return (
    <img src={src} alt={alt}
      className={`w-${size} h-${size} rounded-full object-cover flex-shrink-0 bg-gray-200`}
    />
  );
}

function fmt(h) { return `${String(h).padStart(2, '0')}:00`; }

function SparkleIcon({ className = '' }) {
  return (
    <svg className={className} width="13" height="13" viewBox="0 0 16 16" fill="none">
      <path d="M8 1.5C8 1.5 8.6 5.2 10.2 6.8C11.8 8.4 15.5 9 15.5 9C15.5 9 11.8 9.6 10.2 11.2C8.6 12.8 8 16.5 8 16.5C8 16.5 7.4 12.8 5.8 11.2C4.2 9.6 0.5 9 0.5 9C0.5 9 4.2 8.4 5.8 6.8C7.4 5.2 8 1.5 8 1.5Z" fill="currentColor"/>
    </svg>
  );
}

const AI_SUMMARY = {
  intro: "Based on availability, past performance, and shift compatibility:",
  workers: [
    {
      name: "Jerome Bell",
      points: [
        "Available all day on Jan 21",
        "Covered 4 similar shifts in the past month",
        "Highest compatibility score (94%)",
      ],
    },
    {
      name: "Jacob Jones",
      points: [
        "Available from 10:00 onwards",
        "Familiar with the Barista role",
        "Last covered on Jan 1, 2026",
      ],
    },
  ],
};

/* ─── Mini inline day calendar ─── */

const MINI_HOURS    = Array.from({ length: 9 }, (_, i) => i + 9); // 09:00–17:00
const MINI_H_HEIGHT = 28; // px per hour

function MiniDayCalendar({ worker, inline = false, hourHeight = MINI_H_HEIGHT }) {
  const shiftTop    = (SHIFT_START - MINI_HOURS[0]) * hourHeight;
  const shiftHeight = (SHIFT_END   - SHIFT_START)   * hourHeight;

  return (
    <div className={`${inline ? '' : 'mx-4'} rounded-xl bg-[#f8f9fb] border border-[rgba(3,26,79,0.07)] overflow-hidden`}>
      {/* Calendar header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-[rgba(3,26,79,0.06)]">
        <span className="text-[12px] font-semibold text-[#161a24] leading-4">Jan 21, 2026</span>
        <span className="text-[11px] text-[rgba(9,26,66,0.45)] leading-4">10:00 – 16:00</span>
      </div>

      {/* Time grid */}
      <div className="overflow-hidden px-3 py-2">
        <div className="relative" style={{ height: MINI_HOURS.length * hourHeight }}>

          {MINI_HOURS.map((h) => (
            <div key={h} className="absolute left-0 right-0 flex items-start"
              style={{ top: (h - MINI_HOURS[0]) * hourHeight, height: hourHeight }}>
              <span className="w-9 text-[10px] text-[rgba(9,26,66,0.35)] leading-3 flex-shrink-0 -mt-1.5">
                {fmt(h)}
              </span>
              <div className="flex-1 border-t border-[rgba(3,26,79,0.06)]" />
            </div>
          ))}

          {/* Pending shift block */}
          <div
            className="absolute rounded-lg overflow-hidden flex flex-col justify-between px-2 py-1.5"
            style={{
              left: 36, right: 0,
              top: shiftTop + 1,
              height: shiftHeight - 2,
              background: 'repeating-linear-gradient(135deg,#fffbeb 0px,#fffbeb 6px,#fef3c7 6px,#fef3c7 12px)',
              border: '1.5px dashed #f59e0b',
            }}
          >
            <div>
              <div className="flex items-center gap-1">
                <svg width="10" height="10" viewBox="0 0 14 14" fill="none" className="flex-shrink-0">
                  <circle cx="7" cy="7" r="5.5" stroke="#b45309" strokeWidth="1.4"/>
                  <path d="M7 4.5V7.2L8.8 8.6" stroke="#b45309" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <p className="text-[11px] font-semibold text-[#92400e] leading-4">Pending confirmation</p>
              </div>
              <p className="text-[10px] text-[#b45309] opacity-90 leading-3 mt-0.5 ml-[14px]">
                {fmt(SHIFT_START)} – {fmt(SHIFT_END)}
              </p>
            </div>
            <div className="flex items-center gap-1 self-start bg-white/60 rounded-full px-1.5 py-0.5">
              <img src={worker.avatar} alt={worker.name} className="w-3 h-3 rounded-full object-cover opacity-80" />
              <span className="text-[10px] font-medium text-[#92400e]">{worker.name}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniShiftBlock({ start, end, label, color }) {
  const top    = (start - MINI_HOURS[0]) * MINI_H_HEIGHT;
  const height = (end - start) * MINI_H_HEIGHT;
  const colors = {
    blue: { bg: '#e8f0fe', border: '#4a7cf6', text: '#2563eb' },
  };
  const c = colors[color] || colors.blue;
  return (
    <div className="absolute rounded-lg px-2 py-1 flex flex-col justify-start overflow-hidden"
      style={{ left: 36, right: 0, top: top + 1, height: height - 2, backgroundColor: c.bg, borderLeft: `2px solid ${c.border}` }}>
      <p className="text-[11px] font-semibold leading-4" style={{ color: c.text }}>{label}</p>
      <p className="text-[10px] opacity-70 leading-3" style={{ color: c.text }}>{fmt(start)}–{fmt(end)}</p>
    </div>
  );
}

/* ─── Calendar icon (shared) ─── */
function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
      <rect x="1.5" y="3" width="15" height="13.5" rx="2" stroke="#161a24" strokeWidth="1.5"/>
      <path d="M1.5 7H16.5" stroke="#161a24" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M6 1.5V4.5" stroke="#161a24" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M12 1.5V4.5" stroke="#161a24" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="6" cy="11" r="1" fill="#161a24"/>
      <circle cx="9" cy="11" r="1" fill="#161a24"/>
      <circle cx="12" cy="11" r="1" fill="#161a24"/>
    </svg>
  );
}

/* ─── 1. David's full original card ─── */
function OriginalCard({ onOpenSchedule, decision, setDecision }) {
  return (
    <div className={`bg-white border rounded-2xl overflow-hidden transition-colors duration-300 ${
      decision === 'approved' ? 'border-[#22c55e]' :
      decision === 'rejected' ? 'border-[#ef4444]' :
      'border-[rgba(3,26,79,0.1)]'
    }`}>
      <div className="flex flex-col gap-[10px] py-4">

        <div className="flex items-center gap-3 px-4">
          <Avatar src={AVATAR_DAVID} alt="David Smith" />
          <div className="flex-1 min-w-0">
            <div className="text-[17px] font-semibold text-[#161a24] leading-[22px] tracking-[-0.07px]">David Smith</div>
            <div className="text-[14px] text-[rgba(9,26,66,0.6)] leading-5 tracking-[-0.02px]">Barista</div>
          </div>
          <button onClick={onOpenSchedule} aria-label="See full schedule"
            className="flex-shrink-0 w-9 h-9 rounded-full bg-[#f2f4f7] flex items-center justify-center hover:bg-gray-200 active:scale-95 transition-all cursor-pointer">
            <CalendarIcon />
          </button>
        </div>

        <div className="px-4"><div className="h-[0.333px] bg-[rgba(3,26,79,0.1)]" /></div>

        <div className="px-4 text-[18px] font-semibold text-[#161a24] leading-6 tracking-[-0.08px]">Request details</div>

        <div className="flex gap-[10px] px-4">
          <div className="flex-1 flex flex-col gap-0.5">
            <span className="text-[15px] text-[rgba(9,26,66,0.6)] leading-5 tracking-[-0.03px]">Date</span>
            <span className="text-[16px] text-[#161a24] leading-[22px] tracking-[-0.05px]">Jan 21, 2026</span>
          </div>
          <div className="flex-1 flex flex-col gap-0.5">
            <span className="text-[15px] text-[rgba(9,26,66,0.6)] leading-5 tracking-[-0.03px]">Time</span>
            <span className="text-[16px] text-[#161a24] leading-[22px] tracking-[-0.05px]">10:00–16:00 (6hrs)</span>
          </div>
        </div>

        <div className="flex flex-col gap-0.5 px-4">
          <span className="text-[15px] text-[rgba(9,26,66,0.6)] leading-5 tracking-[-0.03px]">Reason</span>
          <span className="text-[16px] text-[#161a24] leading-[22px] tracking-[-0.05px]">
            Hi gerri, I feel sick thing morning, and can't be there today.
          </span>
        </div>

        {decision === null ? (
          <div className="flex gap-3 px-4 pt-1">
            <button onClick={() => setDecision('rejected')}
              className="flex-1 h-11 flex items-center justify-center gap-2 rounded-xl bg-[#fff1f1] hover:bg-[#fecaca] active:scale-95 transition-all cursor-pointer">
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 2L12 12M12 2L2 12" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/></svg>
              <span className="text-[15px] font-semibold text-[#ef4444] leading-5">Decline</span>
            </button>
            <button onClick={() => setDecision('approved')}
              className="flex-1 h-11 flex items-center justify-center gap-2 rounded-xl bg-[#f0fdf4] hover:bg-[#bbf7d0] active:scale-95 transition-all cursor-pointer">
              <svg width="15" height="11" viewBox="0 0 16 12" fill="none"><path d="M1.5 6L5.5 10L14 1.5" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              <span className="text-[15px] font-semibold text-[#16a34a] leading-5">Approve</span>
            </button>
          </div>
        ) : (
          <div className="px-4 pt-1">
            <button onClick={() => setDecision(null)}
              className={`w-full h-11 flex items-center justify-center gap-2 rounded-xl text-[15px] font-semibold leading-5 hover:opacity-70 cursor-pointer transition-opacity ${
                decision === 'approved' ? 'bg-[#f0fdf4] text-[#16a34a]' : 'bg-[#fff1f1] text-[#dc2626]'
              }`}>
              {decision === 'approved' ? (
                <><svg width="14" height="10" viewBox="0 0 16 12" fill="none"><path d="M1.5 6L5.5 10L14 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>Approved — tap to undo</>
              ) : (
                <><svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>Declined — tap to undo</>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── 2. David narrow peek card ─── */
function DavidPeekCard({ onRetrieve }) {
  return (
    <div
      onClick={onRetrieve}
      title="Tap to restore David Smith"
      className="bg-white border border-[rgba(3,26,79,0.1)] rounded-2xl h-full flex flex-col items-center justify-start gap-3 pt-4 pb-4 cursor-pointer hover:bg-gray-50 transition-colors select-none"
    >
      <img src={AVATAR_DAVID} alt="David Smith" className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
      <span
        className="text-[10px] font-medium text-[rgba(9,26,66,0.4)] leading-3"
        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
      >
        David Smith
      </span>
      <div className="mt-auto mb-1 w-5 h-5 rounded-full bg-[#f2f4f7] flex items-center justify-center">
        <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
          <path d="M7 1L3 5L7 9" stroke="rgba(9,26,66,0.5)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </div>
  );
}

/* ─── 3. Substitute card (Jerome / Jacob) ─── */
function SubstituteCard({ worker, onOpenSchedule }) {
  return (
    <div className="h-full bg-white border border-[rgba(123,64,215,0.3)] rounded-2xl overflow-hidden flex flex-col">
      <div className="flex flex-col gap-[10px] py-4 flex-1 min-h-0">

        <div className="flex items-center gap-2 px-3">
          <Avatar src={worker.avatar} alt={worker.name} />
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-semibold text-[#161a24] leading-[20px] tracking-[-0.06px] truncate">{worker.name}</div>
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-[13px] text-[rgba(9,26,66,0.6)] leading-4">{worker.role}</span>
              <span className="inline-flex items-center gap-0.5 bg-[#f3edfe] text-[#7b40d7] text-[10px] font-medium leading-4 px-1.5 py-0.5 rounded-full">
                <svg width="7" height="7" viewBox="0 0 10 10" fill="none">
                  <path d="M1 5H9M5 1L9 5L5 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Assigned
              </span>
            </div>
          </div>
          <button onClick={onOpenSchedule} aria-label="See full schedule"
            className="flex-shrink-0 w-8 h-8 rounded-full bg-[#f2f4f7] flex items-center justify-center hover:bg-gray-200 active:scale-95 transition-all cursor-pointer">
            <CalendarIcon />
          </button>
        </div>

        <div className="px-3"><div className="h-[0.333px] bg-[rgba(3,26,79,0.1)]" /></div>

        {/* Mini calendar — flex-1 so it fills remaining height, clipped */}
        <div className="px-3 flex-1 min-h-0 overflow-hidden">
          <MiniDayCalendar worker={worker} inline hourHeight={12} />
        </div>

        {/* Notified banner */}
        <div className="mx-3 mt-auto flex items-center gap-2 bg-[#fef9ec] border border-[#fcd34d] rounded-xl px-3 py-2.5">
          <div className="flex items-center justify-center w-7 h-7 rounded-full bg-[#fef3c7] flex-shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#f59e0b] animate-pulse block" />
          </div>
          <div className="flex flex-col">
            <span className="text-[13px] font-semibold text-[#92400e] leading-4">Notified</span>
            <span className="text-[11px] text-[#b45309] leading-4">Pending confirmation</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Worker rows ─── */

function WorkerRow({ workerKey, name, avatar, badge, meta, primary, onSubstitute, isSubstituting }) {
  return (
    <div className="flex items-center gap-3 px-4">
      <Avatar src={avatar} alt={name} />
      <div className="flex-1 min-w-0 flex flex-col">
        <span className="text-[17px] font-semibold text-[#161a24] leading-[22px] tracking-[-0.07px] truncate">{name}</span>
        {badge ? (
          <div className="inline-flex self-start items-center gap-1 bg-[#f3edfe] text-[#7b40d7] text-[14px] leading-5 tracking-[-0.02px] px-1.5 py-0.5 rounded-lg">
            <SparkleIcon /><span>{badge}</span>
          </div>
        ) : (
          <span className="text-[14px] text-[rgba(9,26,66,0.6)] leading-5 tracking-[-0.02px]">{meta}</span>
        )}
      </div>
      {isSubstituting ? (
        <div className="flex-shrink-0 flex flex-col items-end gap-0.5">
          <div className="flex items-center gap-1.5 bg-[#fef9ec] border border-[#fcd34d] rounded-full px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b] animate-pulse flex-shrink-0" />
            <span className="text-[12px] font-semibold text-[#92400e] leading-4 whitespace-nowrap">Notified</span>
          </div>
          <span className="text-[11px] text-[rgba(9,26,66,0.45)] leading-4 whitespace-nowrap">Pending confirmation</span>
        </div>
      ) : primary ? (
        <button onClick={() => onSubstitute(workerKey)}
          className="relative flex-shrink-0 h-11 px-4 rounded-lg bg-[#7b40d7] text-[17px] font-semibold text-white leading-6 tracking-[-0.07px] hover:bg-[#6a34bb] active:bg-[#5a2ca0] active:scale-95 transition-all cursor-pointer shadow-sm">
          Assign
        </button>
      ) : (
        <button onClick={() => onSubstitute(workerKey)}
          className="relative flex-shrink-0 h-11 px-4 rounded-lg bg-white text-[17px] font-semibold text-[rgba(19,29,51,0.8)] leading-6 tracking-[-0.07px] border border-[rgba(4,26,77,0.15)] hover:bg-gray-50 active:scale-95 transition-all cursor-pointer">
          Assign
        </button>
      )}
    </div>
  );
}

/* ─── Toast ─── */

function Toast({ name, visible, onView, onDismiss }) {
  return (
    <div
      className={`absolute bottom-6 left-4 right-4 z-30 transition-all duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'
      }`}
    >
      <div className="bg-[#1c1c1e] rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xl">
        <div className="flex-1 min-w-0">
          <p className="text-white text-[14px] font-semibold leading-5 truncate">
            {name} will take the shift
          </p>
          <p className="text-[rgba(255,255,255,0.5)] text-[12px] leading-4 mt-0.5">
            Jan 21 · 10:00–16:00
          </p>
        </div>
        <button
          onClick={onView}
          className="flex-shrink-0 h-8 px-3 rounded-lg bg-[#7b40d7] text-white text-[13px] font-semibold leading-5 hover:bg-[#6a34bb] active:scale-95 transition-all cursor-pointer"
        >
          View
        </button>
        <button onClick={onDismiss} aria-label="Dismiss"
          className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-[rgba(255,255,255,0.4)] hover:text-white transition-colors cursor-pointer">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M1 1L9 9M9 1L1 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

/* ─── Day schedule drawer ─── */

function DayScheduleDrawer({ open, onClose, substitute, decision }) {
  const scrollRef  = useRef(null);
  // keep a snapshot of the worker at the moment the drawer was last opened
  // so mid-animation content doesn't flicker
  const [shownWorkerKey, setShownWorkerKey] = useState(null);
  const [shownDecision,  setShownDecision]  = useState(null);

  useEffect(() => {
    if (open) {
      setShownWorkerKey(substitute);
      setShownDecision(decision);
      const offsetTop = (SHIFT_START - HOURS[0] - 1.5) * HOUR_HEIGHT;
      setTimeout(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = Math.max(0, offsetTop);
      }, 50);
    }
  }, [open, substitute, decision]);

  const worker      = shownWorkerKey ? WORKERS[shownWorkerKey] : WORKERS.david;
  const hasSubst    = !!shownWorkerKey;
  const isApproved  = shownDecision === 'approved';
  const shiftTop    = (SHIFT_START - HOURS[0]) * HOUR_HEIGHT;
  const shiftHeight = (SHIFT_END - SHIFT_START) * HOUR_HEIGHT;

  return (
    <>
      <div onClick={onClose}
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 z-10 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />
      <div
        className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-[24px] z-20 flex flex-col transition-transform duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] ${open ? 'translate-y-0' : 'translate-y-full'}`}
        style={{ maxHeight: '78%' }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-9 h-[5px] rounded-full bg-[rgba(0,0,0,0.15)]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-2 pb-3 flex-shrink-0">
          <div>
            <p className="text-[18px] font-semibold text-[#161a24] leading-6 tracking-[-0.08px]">Jan 21, 2026</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <p className="text-[14px] text-[rgba(9,26,66,0.6)] leading-5 tracking-[-0.02px]">
                {worker.name}'s schedule
              </p>
              {hasSubst && (
                <span className="inline-flex items-center gap-1 bg-[#f3edfe] text-[#7b40d7] text-[11px] font-medium px-1.5 py-0.5 rounded-full leading-4">
                  <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
                    <path d="M1 5H9M5 1L9 5L5 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Assigned
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#f2f4f7] flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors" aria-label="Close">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M1 1L11 11M11 1L1 11" stroke="#161a24" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 px-5 pb-3 flex-shrink-0">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm border border-dashed border-[#f59e0b] bg-[#fffbeb]" />
            <span className="text-[13px] text-[rgba(9,26,66,0.6)]">Pending shift</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-[#e8f0fe] border border-[#4a7cf6]" />
            <span className="text-[13px] text-[rgba(9,26,66,0.6)]">Other shifts</span>
          </div>
        </div>

        <div className="h-[0.5px] bg-[rgba(3,26,79,0.1)] mx-5 flex-shrink-0" />

        {/* Time grid */}
        <div ref={scrollRef} className="overflow-y-auto flex-1 px-5 pb-6">
          <div className="relative" style={{ height: HOURS.length * HOUR_HEIGHT }}>

            {HOURS.map((h) => (
              <div key={h} className="absolute left-0 right-0 flex items-start"
                style={{ top: (h - HOURS[0]) * HOUR_HEIGHT, height: HOUR_HEIGHT }}>
                <span className="w-12 text-[12px] text-[rgba(9,26,66,0.45)] leading-4 flex-shrink-0 -mt-2">{fmt(h)}</span>
                <div className="flex-1 border-t border-[rgba(3,26,79,0.07)]" />
              </div>
            ))}

            {/* Shift block — always shown when a substitute is assigned, hidden only when approved with no substitute */}
            {(hasSubst || !isApproved) && (() => {
              const chipWorker = hasSubst ? worker : WORKERS.david;
              return (
                <div className="absolute left-14 right-0 rounded-xl overflow-hidden flex flex-col justify-between px-3 py-2"
                  style={{
                    top: shiftTop + 1, height: shiftHeight - 2,
                    background: 'repeating-linear-gradient(135deg,#fffbeb 0px,#fffbeb 8px,#fef3c7 8px,#fef3c7 16px)',
                    border: '1.5px dashed #f59e0b',
                  }}>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <svg width="13" height="13" viewBox="0 0 14 14" fill="none" className="flex-shrink-0 opacity-90">
                        <circle cx="7" cy="7" r="5.5" stroke="#b45309" strokeWidth="1.4"/>
                        <path d="M7 4.5V7.2L8.8 8.6" stroke="#b45309" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <p className="text-[13px] font-semibold text-[#92400e] leading-[18px]">Pending confirmation</p>
                    </div>
                    <p className="text-[12px] text-[#b45309] opacity-90 leading-4 mt-0.5 ml-[19px]">
                      {fmt(SHIFT_START)} – {fmt(SHIFT_END)} · {SHIFT_END - SHIFT_START}h
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 self-start bg-white/60 rounded-full px-2 py-1">
                    <img src={chipWorker.avatar} alt={chipWorker.name} className="w-4 h-4 rounded-full object-cover opacity-80"/>
                    <span className="text-[11px] font-medium text-[#92400e]">{chipWorker.name} · {chipWorker.role}</span>
                  </div>
                </div>
              );
            })()}

            <ShiftBlock start={8}  end={10} label="Morning prep"    color="blue" />
            <ShiftBlock start={16} end={20} label="Evening service" color="blue" />
          </div>
        </div>
      </div>
    </>
  );
}

function ShiftBlock({ start, end, label, color }) {
  const top    = (start - HOURS[0]) * HOUR_HEIGHT;
  const height = (end - start) * HOUR_HEIGHT;
  const colors = {
    blue:   { bg: '#e8f0fe', border: '#4a7cf6', text: '#2563eb' },
    purple: { bg: '#f3edfe', border: '#7b40d7', text: '#7b40d7' },
  };
  const c = colors[color] || colors.blue;
  return (
    <div className="absolute left-14 right-0 rounded-xl px-3 py-2 flex flex-col justify-start overflow-hidden"
      style={{ top: top + 1, height: height - 2, backgroundColor: c.bg, borderLeft: `3px solid ${c.border}` }}>
      <p className="text-[13px] font-semibold leading-[18px]" style={{ color: c.text }}>{label}</p>
      <p className="text-[12px] opacity-80 leading-4 mt-0.5" style={{ color: c.text }}>
        {fmt(start)} – {fmt(end)} · {end - start}h
      </p>
    </div>
  );
}

/* ─── Main page ─── */

export default function ScheduleChangeRequest() {
  const [drawerOpen, setDrawerOpen]   = useState(false);
  const [decision,   setDecision]     = useState(null);   // null | 'approved' | 'rejected'
  const [aiOpen,     setAiOpen]       = useState(false);
  const [substitute, setSubstitute]   = useState(null);   // null | 'jerome' | 'jacob'
  const [cardPage,   setCardPage]     = useState(0);      // 0 = David, 1 = substitute
  const [toast,      setToast]        = useState(false);
  const toastTimerRef = useRef(null);

  function handleSubstitute(workerKey) {
    setSubstitute(workerKey);
    setDecision('approved');
    setCardPage(1);
    setToast(true);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(false), 3000);
  }

  function handleRetrieve() {
    setSubstitute(null);
    setCardPage(0);
    setToast(false);
  }

  const substituteName = substitute ? WORKERS[substitute].name : '';

  return (
    <div className="min-h-screen bg-gray-200 flex items-center justify-center p-6">
      {/* Phone shell */}
      <div className="w-[393px] h-[780px] bg-[#f2f4f7] rounded-[40px] overflow-hidden shadow-2xl flex flex-col relative">

        {/* Status Bar */}
        <div className="flex items-center justify-between px-6 h-[54px] flex-shrink-0">
          <span className="text-[17px] font-semibold text-[#161a24] tracking-[-0.07px]">19:12</span>
          <div className="flex items-center gap-1.5">
            <div className="flex items-end gap-[2px] h-3">
              {[4, 6, 9, 12].map((h, i) => (
                <div key={i} className="w-[3px] bg-[#161a24] rounded-[1px]" style={{ height: h }} />
              ))}
            </div>
            <svg width="17" height="12" viewBox="0 0 17 12" fill="none">
              <circle cx="8.5" cy="10.5" r="1" fill="#161a24"/>
              <path d="M5.8 7.8C6.7 6.7 7.5 6.2 8.5 6.2C9.5 6.2 10.3 6.7 11.2 7.8" stroke="#161a24" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
              <path d="M3.2 5.2C5 3.2 6.6 2.2 8.5 2.2C10.4 2.2 12 3.2 13.8 5.2" stroke="#161a24" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
              <path d="M0.5 2.5C3 0.3 5.6 -0.3 8.5 0.2C11.2 0.7 13.5 2.1 16 4.5" stroke="#161a24" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
            </svg>
            <div className="flex items-center">
              <div className="w-[25px] h-[13px] border-[1.5px] border-[#161a24] rounded-[3px] p-[2px]">
                <div className="w-full h-full bg-[#161a24] rounded-[1px]" />
              </div>
              <div className="w-[2px] h-[6px] bg-[#161a24] rounded-r-[1px]" />
            </div>
          </div>
        </div>

        {/* Navigation Bar */}
        <div className="relative flex items-center h-12 px-4 flex-shrink-0">
          <button className="w-10 h-10 flex items-center justify-center cursor-pointer" aria-label="Go back">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M8 1L3 6L8 11" stroke="#161a24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <span className="absolute left-1/2 -translate-x-1/2 text-[18px] font-semibold text-[#161a24] tracking-[-0.08px] leading-6 whitespace-nowrap">
            Schedule change request
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col min-h-0">

          {/* ── Fixed top section (no scroll) ── */}
          <div className="flex flex-col gap-4 p-4 flex-shrink-0">

          {/*
            Carousel slide layout:
            - CARD_WIDTH = 361px (phone 393 − body padding 2×16)
            - PEEK       =  68px (right edge of David visible)
            - GAP        =   8px
            - JEROME_W   = 361 − 68 − 8 = 285px
            - TRANSLATE  = −(361 − 68) = −293px
          */}
          <div className="overflow-hidden">
            <div
              className="flex items-stretch"
              style={{
                gap: 8,
                transform: cardPage === 1 ? 'translateX(-293px)' : 'translateX(0)',
                transition: 'transform 0.45s cubic-bezier(0.32,0.72,0,1)',
              }}
            >
              {/* David's full card — always 361px, slides left */}
              <div style={{ width: 361, flexShrink: 0 }} className="flex flex-col">
                <OriginalCard
                  onOpenSchedule={() => setDrawerOpen(true)}
                  decision={decision}
                  setDecision={setDecision}
                />
              </div>

              {/* Jerome's card — 285px, fills visible area after David's peek */}
              <div style={{ width: 285, flexShrink: 0 }} className="flex flex-col">
                {substitute && (
                  <SubstituteCard
                    worker={WORKERS[substitute]}
                    onOpenSchedule={() => setDrawerOpen(true)}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Page dots — only shown when a substitute is active */}
          {substitute && <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setCardPage(0)}
              className={`rounded-full transition-all duration-300 cursor-pointer ${cardPage === 0 ? 'w-4 h-2 bg-[#161a24]' : 'w-2 h-2 bg-[rgba(9,26,66,0.2)] hover:bg-[rgba(9,26,66,0.4)]'}`}
            />
            <button
              onClick={() => setCardPage(1)}
              className={`rounded-full transition-all duration-300 cursor-pointer ${cardPage === 1 ? 'w-4 h-2 bg-[#161a24]' : 'w-2 h-2 bg-[rgba(9,26,66,0.2)] hover:bg-[rgba(9,26,66,0.4)]'}`}
            />
          </div>}

          {/* Recommended Workers */}
          <div className="flex flex-col gap-[10px] py-4">
            <div className="flex items-center justify-between px-4">
              <span className="text-[18px] font-semibold text-[#161a24] leading-6 tracking-[-0.08px]">
                Recommended Workers
              </span>
              <button
                onClick={() => setAiOpen(v => !v)}
                aria-label="AI recommendation summary"
                className={`flex items-center justify-center w-6 h-6 rounded-full flex-shrink-0 transition-all duration-200 cursor-pointer active:scale-90 ${aiOpen ? 'bg-[#6a34bb] ring-2 ring-[#7b40d7]/30' : 'bg-[#7b40d7] hover:bg-[#6a34bb]'}`}
              >
                <SparkleIcon className="text-white" />
              </button>
            </div>

            {/* AI summary panel */}
            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${aiOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
              <div className="mx-4 rounded-xl bg-gradient-to-br from-[#f3edfe] to-[#ede9fe] border border-[rgba(123,64,215,0.2)] px-3 py-3 flex flex-col gap-2.5">
                <p className="text-[12px] text-[rgba(9,26,66,0.55)] leading-4">{AI_SUMMARY.intro}</p>
                {AI_SUMMARY.workers.map((w) => (
                  <div key={w.name}>
                    <p className="text-[13px] font-semibold text-[#7b40d7] leading-[18px] mb-1">{w.name}</p>
                    <ul className="flex flex-col gap-1">
                      {w.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-1.5">
                          <span className="mt-[5px] w-1.5 h-1.5 rounded-full bg-[#7b40d7] opacity-60 flex-shrink-0" />
                          <span className="text-[12px] text-[rgba(9,26,66,0.7)] leading-[18px]">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <WorkerRow
              workerKey="jerome" name="Jerome Bell" avatar={AVATAR_JEROME}
              badge="Recommended" primary
              onSubstitute={handleSubstitute}
              isSubstituting={substitute === 'jerome'}
            />
            <WorkerRow
              workerKey="jacob" name="Jacob Jones" avatar={AVATAR_JACOB}
              meta="on Jan 1, 2026 9:10 AM"
              onSubstitute={handleSubstitute}
              isSubstituting={substitute === 'jacob'}
            />
          </div>

          </div>{/* end fixed top section */}

          {/* ── Scrollable Available Workers ── */}
          <div className="flex-1 overflow-y-auto min-h-0">
          <div className="flex flex-col gap-[10px] py-4 px-0">
            <div className="px-4">
              <span className="text-[18px] font-semibold text-[#161a24] leading-6 tracking-[-0.08px]">Available Workers</span>
            </div>

            {AVAILABLE_WORKERS.map((w) => (
              <div key={w.key} className="flex items-center gap-3 px-4">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-white text-[14px] font-bold"
                  style={{ backgroundColor: w.color }}
                >
                  {w.initials}
                </div>
                <div className="flex-1 min-w-0 flex flex-col">
                  <span className="text-[17px] font-semibold text-[#161a24] leading-[22px] tracking-[-0.07px] truncate">{w.name}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[14px] text-[rgba(9,26,66,0.6)] leading-5">{w.role}</span>
                    <span className="text-[rgba(9,26,66,0.3)]">·</span>
                    <span className="text-[13px] text-[rgba(9,26,66,0.45)] leading-5">{w.meta}</span>
                  </div>
                </div>
                {substitute === w.key ? (
                  <div className="flex-shrink-0 flex flex-col items-end gap-0.5">
                    <div className="flex items-center gap-1.5 bg-[#fef9ec] border border-[#fcd34d] rounded-full px-2.5 py-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b] animate-pulse flex-shrink-0" />
                      <span className="text-[12px] font-semibold text-[#92400e] leading-4 whitespace-nowrap">Notified</span>
                    </div>
                    <span className="text-[11px] text-[rgba(9,26,66,0.45)] leading-4 whitespace-nowrap">Pending confirmation</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handleSubstitute(w.key)}
                    className="flex-shrink-0 h-11 px-4 rounded-lg bg-white text-[17px] font-semibold text-[rgba(19,29,51,0.8)] leading-6 tracking-[-0.07px] border border-[rgba(4,26,77,0.15)] hover:bg-gray-50 active:scale-95 transition-all cursor-pointer"
                  >
                    Assign
                  </button>
                )}
              </div>
            ))}
          </div>
          </div>{/* end scrollable available workers */}

        </div>

        {/* Toast */}
        <Toast
          name={substituteName}
          visible={toast}
          onView={() => { setToast(false); setDrawerOpen(true); }}
          onDismiss={() => setToast(false)}
        />

        {/* Day schedule drawer */}
        <DayScheduleDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} substitute={substitute} decision={decision} />

      </div>
    </div>
  );
}
