import React, { useMemo } from "react";

export default function CalendarModal({ open, onClose, date = new Date(), events = [
    { date: new Date(2025, 8, 10), title: "MOC Review", color: "bg-blue-500" },
    { date: new Date(2025, 8, 12), title: "Annexure Submission Deadline", color: "bg-red-500" },
    { date: new Date(2025, 8, 15), title: "Dashboard Update", color: "bg-green-500" },
    { date: new Date(2025, 8, 18), title: "Admin Meeting", color: "bg-purple-500" },
    { date: new Date(2025, 8, 22), title: "SuperAdmin Training", color: "bg-yellow-500" },
  ] }) {
  if (!open) return null;

  const monthData = useMemo(() => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startWeekday = (firstDay.getDay() + 6) % 7; // Monday=0
    const totalDays = lastDay.getDate();

    const days = [];
    for (let i = 0; i < startWeekday; i++) days.push(null);
    for (let d = 1; d <= totalDays; d++) days.push(new Date(year, month, d));
    while (days.length % 7 !== 0) days.push(null);
    return { year, month, days };
  }, [date]);

  const monthName = date.toLocaleString("default", { month: "long" });

  const eventsByDay = useMemo(() => {
    const map = new Map();
    for (const ev of events) {
      const key = new Date(ev.date).toDateString();
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(ev);
    }
    return map;
  }, [events]);

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden">
          <div className="flex">
            {/* Left: Month grid */}
            <div className="w-1/2 p-6 border-r">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold">Calendar</h3>
                <div className="text-sm text-gray-500">{monthName} {monthData.year}</div>
              </div>
              <div className="grid grid-cols-7 text-xs font-medium text-gray-500 mb-1">
                {['MON','TUE','WED','THU','FRI','SAT','SUN'].map(d => (
                  <div key={d} className="text-center py-2">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {monthData.days.map((d, idx) => {
                  const key = d ? d.toDateString() : `empty-${idx}`;
                  const today = d && (new Date().toDateString() === d.toDateString());
                  const evs = d ? (eventsByDay.get(d.toDateString()) || []) : [];
                  return (
                    <div key={key} className={`h-16 rounded-lg border ${d ? 'bg-white' : 'bg-gray-50'} ${today ? 'ring-2 ring-blue-500' : ''} p-1 relative`}>
                      <div className="text-[11px] text-gray-700">{d ? d.getDate() : ''}</div>
                      <div className="absolute bottom-1 left-1 right-1 flex gap-1 flex-wrap">
                        {evs.slice(0,3).map((ev, i) => (
                          <span key={i} className={`h-1.5 w-1.5 rounded-full ${ev.color || 'bg-blue-500'}`} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Day/Events list */}
            <div className="w-1/2 p-6">
              <div className="flex items-center justify-between mb-4">
<h3 className="text-xl font-semibold">{monthName} 9, 2025</h3>
                <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-sm">Close</button>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-semibold text-blue-700">MOC (1)</div>
                  <div className="mt-2 bg-blue-50 border border-blue-100 rounded-lg p-3">
                    <div className="font-medium text-gray-900">MOC Review</div>
                    <div className="text-xs text-gray-600">10:00 AM - 11:00 AM</div>
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-pink-700">Annexure (1)</div>
                  <div className="mt-2 bg-pink-50 border border-pink-100 rounded-lg p-3 flex items-center justify-between">
                    <div className="font-medium text-gray-900">Annexure Submission Deadline</div>
                    <span className="text-xs bg-pink-100 text-pink-800 px-2 py-0.5 rounded">High Priority</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-purple-700">Dashboard (1)</div>
                  <div className="mt-2 flex items-center gap-2 text-sm text-gray-700">
                    <div className="w-6 h-6 rounded-full bg-purple-200" />
                    <span>Dashboard Update</span>
                  </div>
                </div>
                 <div>
                  <div className="text-xs font-semibold text-green-700">Admin (1)</div>
                  <div className="mt-2 flex items-center gap-2 text-sm text-gray-700">
                    <div className="w-6 h-6 rounded-full bg-green-200" />
                    <span>Admin Meeting</span>
                  </div>
                </div>
                 <div>
                  <div className="text-xs font-semibold text-yellow-700">SuperAdmin (1)</div>
                  <div className="mt-2 flex items-center gap-2 text-sm text-gray-700">
                    <div className="w-6 h-6 rounded-full bg-yellow-200" />
                    <span>SuperAdmin Training</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
