import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithTheme } from '../../test/render';
import { ConfirmDialog } from './ConfirmDialog';

// Validation round 2 (v2 parity, no AC key): v2's shared confirmation (ModalDeleteConfirmationComponent).
describe('ConfirmDialog', () => {
  it('shows its title, a warning icon, its message and its two actions', async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    renderWithTheme(
      <ConfirmDialog
        open
        title="Unsaved changes"
        message="You have unsaved changes."
        confirmText="Discard changes"
        cancelText="Keep editing"
        warningLabel="Warning"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    const dialog = await screen.findByRole('dialog', {
      name: 'Unsaved changes',
    });
    expect(dialog).toHaveAccessibleDescription('You have unsaved changes.');
    expect(
      within(dialog).getByRole('img', { name: 'Warning' })
    ).toBeInTheDocument();

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Keep editing' })
    );
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Discard changes' })
    );
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
