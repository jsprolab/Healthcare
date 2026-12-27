import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WorkHoursTracker from '../WorkHoursTracker';
import { LOST_JOB_COPY as COPY } from '@/content/lostJobCopy';

const STORAGE_KEY = 'hn_lost_job_hours';

async function addEntry(user: ReturnType<typeof userEvent.setup>, date: string, hours: string) {
  await user.type(screen.getByLabelText(COPY.tracker.dateLabel), date);
  await user.clear(screen.getByLabelText(COPY.tracker.hoursLabel));
  await user.type(screen.getByLabelText(COPY.tracker.hoursLabel), hours);
  await user.click(screen.getByRole('button', { name: COPY.tracker.addButton }));
}

beforeEach(() => {
  window.localStorage.clear();
  jest.useFakeTimers().setSystemTime(new Date('2026-12-15T12:00:00Z'));
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('WorkHoursTracker', () => {
  it('adds an entry and shows it in the table', async () => {
    const user = userEvent.setup({ delay: null });
    render(<WorkHoursTracker />);

    await addEntry(user, '2026-12-10', '8');

    expect(screen.getByText('2026-12-10')).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')).toHaveLength(1);
  });

  it('only counts this month in the monthly total', async () => {
    const user = userEvent.setup({ delay: null });
    render(<WorkHoursTracker />);

    await addEntry(user, '2026-12-05', '20'); // this month
    await addEntry(user, '2026-11-20', '30'); // last month — should not count

    expect(screen.getByText(COPY.tracker.totalLabel(20))).toBeInTheDocument();
  });

  it('deletes a single entry', async () => {
    const user = userEvent.setup({ delay: null });
    render(<WorkHoursTracker />);

    await addEntry(user, '2026-12-10', '8');
    await user.click(screen.getByRole('button', { name: /delete entry from 2026-12-10/i }));

    expect(screen.queryByText('2026-12-10')).not.toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')).toHaveLength(0);
  });

  it('deletes all entries', async () => {
    const user = userEvent.setup({ delay: null });
    render(<WorkHoursTracker />);

    await addEntry(user, '2026-12-01', '5');
    await addEntry(user, '2026-12-02', '5');
    await user.click(screen.getByRole('button', { name: COPY.tracker.deleteAll }));

    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')).toHaveLength(0);
  });

  it('shows a storage error message when localStorage throws, without crashing', async () => {
    jest.spyOn(window.localStorage.__proto__, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const user = userEvent.setup({ delay: null });
    render(<WorkHoursTracker />);

    await addEntry(user, '2026-12-10', '8');

    expect(screen.getByText(COPY.tracker.storageErrorNote)).toBeInTheDocument();
  });

  it('never writes quiz-answer-shaped data to localStorage, only its own entries', async () => {
    const user = userEvent.setup({ delay: null });
    render(<WorkHoursTracker />);
    await addEntry(user, '2026-12-10', '8');

    const keys = Object.keys(window.localStorage);
    expect(keys).toEqual([STORAGE_KEY]);
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    expect(stored[0]).toEqual(
      expect.objectContaining({ date: '2026-12-10', hours: 8, activity: expect.any(String) })
    );
    // No county/income/coverage fields should ever appear here.
    expect(stored[0]).not.toHaveProperty('county');
    expect(stored[0]).not.toHaveProperty('income');
  });
});
