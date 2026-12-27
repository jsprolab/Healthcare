'use client';

import { useEffect, useState } from 'react';
import { LOST_JOB_COPY as COPY } from '@/content/lostJobCopy';

const STORAGE_KEY = 'hn_lost_job_hours';

interface Entry {
  id: string;
  date: string; // YYYY-MM-DD
  activity: string;
  hours: number;
}

function loadEntries(): Entry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Entry[]) : [];
  } catch {
    return [];
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function saveEntries(entries: Entry[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    return true;
  } catch {
    return false;
  }
}

export default function WorkHoursTracker() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [date, setDate] = useState('');
  const [activity, setActivity] = useState<string>(COPY.tracker.activityOptions[0]);
  const [hours, setHours] = useState('');
  const [storageError, setStorageError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setEntries(loadEntries());
    setLoaded(true);
  }, []);

  function persist(next: Entry[]) {
    setEntries(next);
    const ok = saveEntries(next);
    setStorageError(!ok);
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const parsedHours = Number(hours);
    if (!date || !parsedHours || parsedHours <= 0) return;
    const entry: Entry = { id: generateId(), date, activity, hours: parsedHours };
    persist([...entries, entry].sort((a, b) => a.date.localeCompare(b.date)));
    setDate('');
    setHours('');
  }

  function handleDelete(id: string) {
    persist(entries.filter((e) => e.id !== id));
  }

  function handleDeleteAll() {
    persist([]);
  }

  const now = new Date();
  const monthlyTotal = entries
    .filter((e) => {
      const d = new Date(`${e.date}T00:00:00`);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((sum, e) => sum + e.hours, 0);

  if (!loaded) return null;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm print:border-black">
      <h2 className="text-lg font-bold text-gray-900">{COPY.tracker.heading}</h2>
      <p className="mt-1 text-sm text-gray-600">{COPY.tracker.intro}</p>
      <p className="mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800 ring-1 ring-amber-200 print:bg-transparent print:p-0 print:text-black print:ring-0">
        {COPY.tracker.privacyNote}
      </p>

      {storageError && (
        <p className="mt-3 rounded-lg bg-rose-50 p-3 text-xs text-rose-800 ring-1 ring-rose-200">
          {COPY.tracker.storageErrorNote}
        </p>
      )}

      <form onSubmit={handleAdd} className="mt-4 flex flex-wrap items-end gap-3 print:hidden">
        <div>
          <label htmlFor="tracker-date" className="mb-1 block text-xs font-semibold text-gray-700">
            {COPY.tracker.dateLabel}
          </label>
          <input
            id="tracker-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>
        <div>
          <label
            htmlFor="tracker-activity"
            className="mb-1 block text-xs font-semibold text-gray-700"
          >
            {COPY.tracker.activityLabel}
          </label>
          <select
            id="tracker-activity"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            {COPY.tracker.activityOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tracker-hours" className="mb-1 block text-xs font-semibold text-gray-700">
            {COPY.tracker.hoursLabel}
          </label>
          <input
            id="tracker-hours"
            type="number"
            min={0.5}
            max={31}
            step={0.5}
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            required
            className="w-24 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          {COPY.tracker.addButton}
        </button>
      </form>

      <div aria-live="polite" className="mt-4 text-sm font-semibold text-gray-900">
        {COPY.tracker.totalLabel(monthlyTotal)}
      </div>

      {entries.length > 0 && (
        <table className="mt-3 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
              <th scope="col" className="py-2">
                {COPY.tracker.dateLabel}
              </th>
              <th scope="col" className="py-2">
                {COPY.tracker.activityLabel}
              </th>
              <th scope="col" className="py-2">
                {COPY.tracker.hoursLabel}
              </th>
              <th scope="col" className="py-2 print:hidden">
                <span className="sr-only">Delete</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.id} className="border-b border-gray-50">
                <td className="py-2">{e.date}</td>
                <td className="py-2">{e.activity}</td>
                <td className="py-2">{e.hours}</td>
                <td className="py-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => handleDelete(e.id)}
                    aria-label={`Delete entry from ${e.date}`}
                    className="text-xs font-medium text-rose-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="mt-4 flex flex-wrap gap-3 print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          {COPY.tracker.printOrSave}
        </button>
        {entries.length > 0 && (
          <button
            type="button"
            onClick={handleDeleteAll}
            className="rounded-lg border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
          >
            {COPY.tracker.deleteAll}
          </button>
        )}
      </div>
    </div>
  );
}
