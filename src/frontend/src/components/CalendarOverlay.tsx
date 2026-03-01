import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import React from "react";

type Props = {
  onClose: () => void;
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const CalendarOverlay: React.FC<Props> = ({ onClose }) => {
  const today = new Date();
  const [viewDate, setViewDate] = React.useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  // Pad to complete last row
  while (cells.length % 7 !== 0) cells.push(null);

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  return (
    <div
      className="overlay-backdrop"
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div
        className="overlay-panel"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        style={{ maxWidth: "400px" }}
      >
        <div className="overlay-header">
          <div className="flex items-center gap-2">
            <CalendarDays size={18} style={{ color: "var(--brand-pink)" }} />
            <span className="overlay-title">Calendar</span>
          </div>
          <button
            type="button"
            className="overlay-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>

        <div className="overlay-content">
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              className="overlay-close"
              onClick={prevMonth}
              aria-label="Previous month"
              style={{ color: "rgba(255,255,255,0.7)" }}
            >
              <ChevronLeft size={16} />
            </button>
            <span
              style={{
                fontFamily: "Cabinet Grotesk, sans-serif",
                fontWeight: 700,
                fontSize: "16px",
              }}
            >
              {MONTHS[month]} {year}
            </span>
            <button
              type="button"
              className="overlay-close"
              onClick={nextMonth}
              aria-label="Next month"
              style={{ color: "rgba(255,255,255,0.7)" }}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Day headers */}
          <div className="calendar-grid">
            {DAYS.map((d) => (
              <div key={d} className="cal-day-header">
                {d}
              </div>
            ))}

            {cells.map((day, i) => {
              if (day === null)
                // biome-ignore lint/suspicious/noArrayIndexKey: stable calendar grid
                return <div key={i} className="cal-day empty" />;
              const isToday =
                day === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear();
              return (
                // biome-ignore lint/suspicious/noArrayIndexKey: stable calendar grid
                <div key={i} className={`cal-day ${isToday ? "today" : ""}`}>
                  {day}
                </div>
              );
            })}
          </div>
        </div>

        <div className="overlay-footer">
          <button type="button" className="btn-gradient" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CalendarOverlay;
