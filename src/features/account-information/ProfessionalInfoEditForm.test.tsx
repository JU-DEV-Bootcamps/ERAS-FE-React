import {
  screen,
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
  professionalProfile,
  professionalProfileHandler,
  profile,
  profileHandler,
  updateProfessionalHandler,
} from './test-handlers';
import type { UpdateMyProfessionalProfileBody } from './types';

const PROFESSIONAL = 'ERAS Professional';

const server = setupServer(
  ...accountHandlers(),
  profileHandler(profile({ role: PROFESSIONAL, activeInterventionsCount: 7 })),
  professionalProfileHandler()
);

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
  return new RegExp(`^${name.replace(/[()]/g, '\\$&')}(\\s|\\*|$)`);
}

const SUBJECTS = 'Subjects Taught (comma separated)';
const COURSES = 'Courses (one per line: CODE - Course Name)';

/** Opens the page as a Professional and chooses "Edit" in the professional info section. */
async function startEditing() {
  await renderWithProviders({
    roles: [PROFESSIONAL],
    path: '/account-and-information',
  });
  await userEvent.click(
    await screen.findByRole('button', { name: 'Edit professional info' })
  );
  return screen.findByRole('region', { name: 'Professional information' });
}

/** Replaces the text of a field with `value`. */
async function retype(field: HTMLElement, value: string) {
  await userEvent.clear(field);
  await userEvent.type(field, value);
}

/** Changes Office Hours to "Tue 14:00-16:00" and chooses "Cancel". */
async function changeOfficeHoursAndCancel(section: HTMLElement) {
  await retype(
    await within(section).findByLabelText(label('Office Hours')),
    'Tue 14:00-16:00'
  );
  await userEvent.click(
    within(section).getByRole('button', { name: 'Cancel' })
  );
}

describe('ProfessionalInfoEditForm', () => {
  it('[705-port-professional-account-information-to-v3/AC-10] edit opens the professional info form with the current values', async () => {
    const section = await startEditing();

    const fields: [string, string][] = [
      ['Position', 'Professor of Computer Science'],
      ['Faculty', 'Engineering'],
      ['Office Hours', 'Mon 9:00-11:00'],
      [SUBJECTS, 'Algorithms, Databases'],
      [COURSES, 'CS101 - Intro to Programming'],
    ];
    for (const [name, value] of fields) {
      const field = await within(section).findByLabelText(label(name));
      expect(field).toHaveValue(value);
      expect(field).toBeEnabled();
    }
    expect(
      within(section).queryByLabelText(/Active Interventions/)
    ).not.toBeInTheDocument();
  });

  it('[705-port-professional-account-information-to-v3/AC-11] saved professional info is shown after saving', async () => {
    // GIVEN a backend that stores what is saved and answers it on the next read.
    let stored = professionalProfile();
    const bodies: UpdateMyProfessionalProfileBody[] = [];
    server.use(
      http.get('*/api/v1/users/me/professional-profile', () =>
        HttpResponse.json(stored)
      ),
      http.put(
        '*/api/v1/users/me/professional-profile',
        async ({ request }) => {
          const body =
            (await request.json()) as UpdateMyProfessionalProfileBody;
          bodies.push(body);
          stored = body;
          return HttpResponse.json(body);
        }
      )
    );
    const section = await startEditing();

    await retype(
      await within(section).findByLabelText(label('Faculty')),
      'Science'
    );
    await retype(
      within(section).getByLabelText(label(SUBJECTS)),
      'Algorithms, Networks'
    );
    await userEvent.click(
      within(section).getByRole('button', { name: 'Save' })
    );

    expect(
      await within(section).findByRole('button', {
        name: 'Edit professional info',
      })
    ).toBeInTheDocument();
    expect(bodies).toHaveLength(1);
    expect(bodies[0]).toMatchObject({
      faculty: 'Science',
      subjectsTaught: ['Algorithms', 'Networks'],
    });
    expect(
      within(section).getByRole('group', { name: 'Faculty' })
    ).toHaveTextContent('Science');
    const subjects = within(section).getByRole('list', {
      name: 'Subjects Taught',
    });
    expect(
      within(subjects)
        .getAllByRole('listitem')
        .map(item => item.textContent)
    ).toEqual(['Algorithms', 'Networks']);
  });

  it('[705-port-professional-account-information-to-v3/AC-12] save is disabled while faculty is empty', async () => {
    const section = await startEditing();

    const save = await within(section).findByRole('button', { name: 'Save' });
    expect(save).toBeEnabled();
    await userEvent.clear(within(section).getByLabelText(label('Faculty')));

    expect(save).toBeDisabled();
  });

  it('[705-port-professional-account-information-to-v3/AC-14] cancel without changes closes the professional info form', async () => {
    const section = await startEditing();

    await userEvent.click(
      await within(section).findByRole('button', { name: 'Cancel' })
    );

    expect(
      await within(section).findByRole('button', {
        name: 'Edit professional info',
      })
    ).toBeInTheDocument();
    // The view's "Office Hours" tile carries the same label, so look for the field itself.
    expect(
      within(section).queryByRole('textbox', { name: label('Office Hours') })
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('[705-port-professional-account-information-to-v3/AC-15] discarding unsaved professional info changes sends nothing', async () => {
    const bodies: UpdateMyProfessionalProfileBody[] = [];
    server.use(updateProfessionalHandler(bodies));
    const section = await startEditing();

    await changeOfficeHoursAndCancel(section);
    const dialog = await screen.findByRole('dialog', {
      name: 'Unsaved changes',
    });
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Discard changes' })
    );

    expect(
      await within(section).findByRole('button', {
        name: 'Edit professional info',
      })
    ).toBeInTheDocument();
    expect(
      within(section).getByRole('group', { name: 'Office Hours' })
    ).toHaveTextContent('Mon 9:00-11:00');
    expect(bodies).toEqual([]);
  });

  it('[705-port-professional-account-information-to-v3/AC-16] keep editing leaves the professional info form open', async () => {
    const section = await startEditing();

    await changeOfficeHoursAndCancel(section);
    const dialog = await screen.findByRole('dialog', {
      name: 'Unsaved changes',
    });
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Keep editing' })
    );

    await waitForElementToBeRemoved(() =>
      screen.queryByRole('dialog', { name: 'Unsaved changes' })
    );
    expect(within(section).getByLabelText(label('Office Hours'))).toHaveValue(
      'Tue 14:00-16:00'
    );
  });

  it('[705-port-professional-account-information-to-v3/AC-13] a failed save keeps the professional info form open with a message', async () => {
    const bodies: UpdateMyProfessionalProfileBody[] = [];
    server.use(updateProfessionalHandler(bodies, 500));
    const section = await startEditing();

    await retype(
      await within(section).findByLabelText(label('Faculty')),
      'Science'
    );
    await userEvent.click(
      within(section).getByRole('button', { name: 'Save' })
    );

    expect(
      await within(section).findByText(
        'Your professional information could not be saved. Please try again.'
      )
    ).toBeInTheDocument();
    expect(bodies).toHaveLength(1);
    expect(within(section).getByLabelText(label('Faculty'))).toHaveValue(
      'Science'
    );
  });
});
