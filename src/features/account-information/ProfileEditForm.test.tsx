import {
  screen,
  waitFor,
  waitForElementToBeRemoved,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { renderWithProviders } from '../../test/render';
import {
  accountHandlers,
  professionalProfileHandler,
  profile,
  profileHandler,
  updateHandler,
} from './test-handlers';
import type { UpdateMyProfileBody } from './types';

const server = setupServer(...accountHandlers());

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
});

/** A field's label from its start: a required field's label ends with its required mark. */
function label(name: string) {
  return new RegExp(`^${name}(\\s|\\*|$)`);
}

/** Changes Phone to 71111111 and chooses "Cancel". */
async function changePhoneAndCancel(card: HTMLElement) {
  const phone = await within(card).findByLabelText(label('Phone'));
  await userEvent.clear(phone);
  await userEvent.type(phone, '71111111');
  await userEvent.click(within(card).getByRole('button', { name: 'Cancel' }));
}

/** Opens the page (as an Officer unless `roles` says otherwise) and chooses "Edit" on the profile card. */
async function startEditing(
  roles: readonly string[] = ['ERAS Student Services Officer']
) {
  await renderWithProviders({ roles, path: '/account-and-information' });
  await userEvent.click(
    await screen.findByRole('button', { name: 'Edit profile' })
  );
  return screen.findByRole('region', { name: 'Profile' });
}

describe('ProfileEditForm', () => {
  it('[705-port-professional-account-information-to-v3/AC-17] edit opens the form with the current values', async () => {
    const card = await startEditing();

    const editable: [string, string][] = [
      ['Employee ID', 'E-100'],
      ['Department', 'Student Services'],
      ['Phone', '70000000'],
      ['Position', 'Coordinator'],
      ['About', 'Tutor since 2020'],
    ];
    for (const [name, value] of editable) {
      const field = await within(card).findByLabelText(label(name));
      expect(field).toHaveValue(value);
      expect(field).toBeEnabled();
    }
    const readOnly: [string, string][] = [
      ['Name', 'Ana Rojas'],
      ['Email', 'ana.rojas@jala.university'],
      ['Role', 'ERAS Student Services Officer'],
    ];
    for (const [name, value] of readOnly) {
      const field = within(card).getByLabelText(label(name));
      expect(field).toHaveValue(value);
      expect(field).toBeDisabled();
    }
  });

  it("[705-port-professional-account-information-to-v3/AC-21] a professional's profile form has no position and sends none", async () => {
    // GIVEN a Professional, whose position lives in the professional info section.
    const bodies: UpdateMyProfileBody[] = [];
    server.use(
      profileHandler(profile({ role: 'ERAS Professional' })),
      professionalProfileHandler(),
      updateHandler(bodies)
    );
    const card = await startEditing(['ERAS Professional']);

    for (const name of ['Employee ID', 'Department', 'Phone', 'About']) {
      expect(await within(card).findByLabelText(label(name))).toBeEnabled();
    }
    expect(
      within(card).queryByLabelText(label('Position'))
    ).not.toBeInTheDocument();
    await userEvent.click(within(card).getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(bodies).toHaveLength(1);
    });
    expect(bodies[0]).not.toHaveProperty('position');
  });

  it('[705-port-professional-account-information-to-v3/AC-19] save is disabled while a required field is empty', async () => {
    const card = await startEditing();

    const save = await within(card).findByRole('button', { name: 'Save' });
    expect(save).toBeEnabled();
    await userEvent.clear(within(card).getByLabelText(label('Phone')));

    expect(save).toBeDisabled();
  });

  it('[705-port-professional-account-information-to-v3/AC-18] saved values are shown after saving', async () => {
    // GIVEN a backend that stores what is saved and answers it on the next read.
    let stored = profile();
    const bodies: UpdateMyProfileBody[] = [];
    server.use(
      http.get('*/api/v1/users/me/profile', () => HttpResponse.json(stored)),
      http.put('*/api/v1/users/me/profile', async ({ request }) => {
        const body = (await request.json()) as UpdateMyProfileBody;
        bodies.push(body);
        stored = { ...stored, ...body };
        return HttpResponse.json({});
      })
    );
    const card = await startEditing();

    const department = await within(card).findByLabelText(label('Department'));
    await userEvent.clear(department);
    await userEvent.type(department, 'Academic Affairs');
    const position = within(card).getByLabelText(label('Position'));
    await userEvent.clear(position);
    await userEvent.type(position, 'Lead');
    await userEvent.click(within(card).getByRole('button', { name: 'Save' }));

    expect(
      await within(card).findByRole('button', { name: 'Edit profile' })
    ).toBeInTheDocument();
    expect(bodies).toEqual([
      {
        employeeId: 'E-100',
        department: 'Academic Affairs',
        phone: '70000000',
        position: 'Lead',
        about: 'Tutor since 2020',
      },
    ]);
    expect(
      await within(card).findByText('Academic Affairs')
    ).toBeInTheDocument();
    const summary = screen.getByRole('region', { name: 'Summary' });
    expect(
      await within(summary).findByRole('group', { name: 'Position' })
    ).toHaveTextContent('Lead');
  });

  it('[705-port-professional-account-information-to-v3/AC-20] a failed save keeps the form open with a message', async () => {
    const bodies: UpdateMyProfileBody[] = [];
    server.use(updateHandler(bodies, 500));
    const card = await startEditing();

    const phone = await within(card).findByLabelText(label('Phone'));
    await userEvent.clear(phone);
    await userEvent.type(phone, '71111111');
    await userEvent.click(within(card).getByRole('button', { name: 'Save' }));

    expect(
      await within(card).findByText("We couldn't save the profile.")
    ).toBeInTheDocument();
    expect(bodies).toHaveLength(1);
    expect(within(card).getByLabelText(label('Phone'))).toHaveValue('71111111');
    expect(
      within(card).getByRole('button', { name: 'Save' })
    ).toBeInTheDocument();
  });

  it('[704-port-account-information-to-v3/AC-14] cancel without changes closes the form', async () => {
    const card = await startEditing();

    await userEvent.click(
      await within(card).findByRole('button', { name: 'Cancel' })
    );

    expect(
      await within(card).findByRole('button', { name: 'Edit profile' })
    ).toBeInTheDocument();
    expect(
      within(card).queryByLabelText(label('Phone'))
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('[704-port-account-information-to-v3/AC-15] discarding unsaved changes sends nothing', async () => {
    const bodies: UpdateMyProfileBody[] = [];
    server.use(updateHandler(bodies));
    const card = await startEditing();

    await changePhoneAndCancel(card);
    const dialog = await screen.findByRole('dialog', {
      name: 'Unsaved changes',
    });
    expect(
      within(dialog).getByText(
        'You have unsaved changes. If you leave now, they will be lost.'
      )
    ).toBeInTheDocument();
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Discard changes' })
    );

    expect(
      await within(card).findByRole('button', { name: 'Edit profile' })
    ).toBeInTheDocument();
    expect(within(card).getByText('70000000')).toBeInTheDocument();
    expect(within(card).queryByText('71111111')).not.toBeInTheDocument();
    expect(bodies).toEqual([]);
  });

  it('[704-port-account-information-to-v3/AC-16] keep editing leaves the form open', async () => {
    const card = await startEditing();

    await changePhoneAndCancel(card);
    const dialog = await screen.findByRole('dialog', {
      name: 'Unsaved changes',
    });
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Keep editing' })
    );

    await waitForElementToBeRemoved(() =>
      screen.queryByRole('dialog', { name: 'Unsaved changes' })
    );
    expect(within(card).getByLabelText(label('Phone'))).toHaveValue('71111111');
  });

  // Validation round 1 (v2 parity, no AC key): v2 marks the required fields and names the field in its message.
  it('marks Employee ID, Department and Phone as required, the others not', async () => {
    const card = await startEditing();

    for (const name of ['Employee ID', 'Department', 'Phone']) {
      expect(await within(card).findByLabelText(label(name))).toBeRequired();
    }
    for (const name of ['Position', 'About']) {
      expect(within(card).getByLabelText(label(name))).not.toBeRequired();
    }
  });

  it('names the field in the message of an emptied required field once it is left', async () => {
    const card = await startEditing();

    await userEvent.clear(
      await within(card).findByLabelText(label('Employee ID'))
    );
    await userEvent.tab();

    expect(
      await within(card).findByText('Employee ID is required.')
    ).toBeInTheDocument();
  });

  it('names the field and its limit in the message of a too long value', async () => {
    const card = await startEditing();

    const phone = await within(card).findByLabelText(label('Phone'));
    await userEvent.clear(phone);
    await userEvent.type(phone, '1'.repeat(21));

    expect(
      await within(card).findByText('Phone must have at most 20 characters.')
    ).toBeInTheDocument();
  });

  it('shows the avatar without the online dot while editing, as v2 does', async () => {
    const card = await startEditing();

    expect(
      await within(card).findByRole('img', { name: 'Ana Rojas avatar' })
    ).toBeInTheDocument();
    expect(
      within(card).queryByRole('img', { name: 'Online' })
    ).not.toBeInTheDocument();
  });
});
