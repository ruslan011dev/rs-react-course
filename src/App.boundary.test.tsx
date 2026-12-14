import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App.tsx';

describe('error boundary', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows a fallback without hiding the title, then restores the form', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    expect(
      screen.getByRole('heading', { name: 'Weather Dashboard', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByText('Test error from the dashboard')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'City' })).not.toBeInTheDocument();
    expect(spy).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByRole('textbox', { name: 'City' })).toBeInTheDocument();
    expect(screen.queryByText('Test error from the dashboard')).not.toBeInTheDocument();
  });
});
