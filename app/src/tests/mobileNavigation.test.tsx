import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Navigation } from '@/components/Navigation';

describe('mobile navigation keyboard focus', () => {
  it('focuses the dialog, wraps both tab boundaries, and restores focus on Escape', () => {
    render(<Navigation theme="dark" onThemeToggle={() => {}} />);
    const trigger = screen.getByRole('button', { name: 'Toggle navigation' });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', { name: 'Mobile navigation menu' });
    expect(within(dialog).getByRole('button', { name: 'Close navigation' })).toHaveFocus();

    const first = within(dialog).getByRole('link', { name: 'Go to overview' });
    const last = within(dialog).getByRole('link', { name: 'Explore Case Studies' });
    first.focus();
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(first).toHaveFocus();

    fireEvent.keyDown(first, { key: 'Escape' });
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
