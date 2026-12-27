import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LostJobTool from '../LostJobTool';

const mockTrack = jest.fn();
jest.mock('@vercel/analytics', () => ({
  track: (...args: unknown[]) => mockTrack(...args),
}));

const counties = [
  { county: 'Alameda', slug: 'alameda-ca' },
  { county: 'San Francisco', slug: 'san-francisco-ca' },
];

async function answerAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  await user.selectOptions(screen.getByLabelText(/which county/i), 'alameda-ca');
  await user.clear(screen.getByLabelText(/how many people/i));
  await user.type(screen.getByLabelText(/how many people/i), '2');
  await user.click(screen.getByLabelText(/at or below/i));
  await user.click(screen.getByLabelText(/didn't have job coverage/i));
  await user.click(screen.getByRole('button', { name: /see my options/i }));
}

beforeEach(() => {
  window.localStorage.clear();
  mockTrack.mockClear();
  window.history.pushState({}, '', '/ca/lost-job');
});

describe('LostJobTool privacy', () => {
  it('never puts quiz answers in the URL', async () => {
    const user = userEvent.setup();
    render(<LostJobTool counties={counties} />);

    await answerAndSubmit(user);

    expect(window.location.pathname).toBe('/ca/lost-job');
    expect(window.location.search).toBe('');
  });

  it('never writes quiz answers to localStorage', async () => {
    const user = userEvent.setup();
    render(<LostJobTool counties={counties} />);

    await answerAndSubmit(user);

    expect(window.localStorage.length).toBe(0);
  });

  it('never calls analytics tracking while answering or on submit', async () => {
    const user = userEvent.setup();
    render(<LostJobTool counties={counties} />);

    await answerAndSubmit(user);

    expect(mockTrack).not.toHaveBeenCalled();
  });

  it('shows results after submit, and only sends the option name (never the answers) when a help link is clicked', async () => {
    const user = userEvent.setup();
    render(<LostJobTool counties={counties} />);

    await answerAndSubmit(user);

    const applyLinks = screen.getAllByRole('link', { name: /go to official site/i });
    await user.click(applyLinks[0]);

    expect(mockTrack).toHaveBeenCalledTimes(1);
    const [eventName, properties] = mockTrack.mock.calls[0];
    expect(eventName).toBe('Lost Job Help Link Clicked');
    expect(properties).not.toHaveProperty('county');
    expect(properties).not.toHaveProperty('householdSize');
    expect(properties).not.toHaveProperty('income');
    expect(properties).not.toHaveProperty('coverageEnd');
  });

  it('lets the user edit their answers and return to the form', async () => {
    const user = userEvent.setup();
    render(<LostJobTool counties={counties} />);

    await answerAndSubmit(user);
    expect(screen.getByRole('heading', { name: /your options/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /edit my answers/i }));
    expect(screen.getByRole('button', { name: /see my options/i })).toBeInTheDocument();
  });
});
