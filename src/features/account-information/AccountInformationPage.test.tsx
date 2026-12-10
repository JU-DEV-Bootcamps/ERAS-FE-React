import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { setViewportWidth } from '../../test/media';
import { renderWithProviders } from '../../test/render';
import {
  accountHandlers,
  professionalProfile,
  professionalProfileHandler,
  profile,
  profileHandler,
  type CallLog,
} from './test-handlers';

const server = setupServer(...accountHandlers());

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});
afterEach(() => {
  server.resetHandlers();
  vi.unstubAllGlobals();
});
afterAll(() => {
  server.close();
});

const OFFICER = 'ERAS Student Services Officer';
const ADMINISTRATOR = 'ERAS Administrator';
const PROFESSIONAL = 'ERAS Professional';

/** Starts on a page that calls no endpoint, opens the user menu and picks "Account and Information". */
async function openFromUserMenu(roles: readonly string[]) {
  const view = await renderWithProviders({ roles, path: '/not-a-page' });
  await userEvent.click(
    await screen.findByRole('button', { name: 'User menu' })
  );
  await userEvent.click(
    await screen.findByRole('menuitem', { name: 'Account and Information' })
  );
  return view;
}

/** Opens the page directly at its address. */
function openPage(roles: readonly string[] = [OFFICER]) {
  return renderWithProviders({ roles, path: '/account-and-information' });
}

function profileCard() {
  return screen.findByRole('region', { name: 'Profile' });
}

function summaryPanel() {
  return screen.findByRole('region', { name: 'Summary' });
}

function professionalSection() {
  return screen.findByRole('region', { name: 'Professional information' });
}

/** The grid that holds the profile card and the summary panel. */
async function layout() {
  const card = await profileCard();
  const grid = card.parentElement;
  if (!grid) throw new Error('layout container not found');
  return { grid, regions: within(grid).getAllByRole('region') };
}

function header() {
  return screen.getByRole('banner');
}

describe('AccountInformationPage', () => {
  it('[705-port-professional-account-information-to-v3/AC-1] an officer opens the page from the user menu', async () => {
    const { router } = await openFromUserMenu([OFFICER]);

    expect(router.state.location.pathname).toBe('/account-and-information');
    expect(
      within(header()).getByRole('heading', { name: 'Account & Information' })
    ).toBeInTheDocument();
    expect(await screen.findByText('Ana Rojas')).toBeInTheDocument();
  });

  it('[705-port-professional-account-information-to-v3/AC-2] an administrator opens the page from the user menu', async () => {
    const { router } = await openFromUserMenu([ADMINISTRATOR]);

    expect(router.state.location.pathname).toBe('/account-and-information');
    expect(
      within(header()).getByRole('heading', { name: 'Account & Information' })
    ).toBeInTheDocument();
    expect(await screen.findByText('Ana Rojas')).toBeInTheDocument();
  });

  it('[705-port-professional-account-information-to-v3/AC-5] a guest opens the page with the card and the summary', async () => {
    const { router } = await openFromUserMenu([]);

    expect(router.state.location.pathname).toBe('/account-and-information');
    const card = await screen.findByRole('region', { name: 'Profile' });
    expect(within(card).getByText('Ana Rojas')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Summary' })).toBeInTheDocument();
  });

  it('[704-port-account-information-to-v3/AC-21] the page syncs the user before reading the profile', async () => {
    // GIVEN the backend only has the profile once the sync request has stored it.
    const calls: CallLog = [];
    let synced = false;
    server.use(
      http.post('*/api/v1/users/sync', () => {
        calls.push('POST /users/sync');
        synced = true;
        return HttpResponse.json({});
      }),
      http.get('*/api/v1/users/me/profile', () => {
        calls.push('GET /users/me/profile');
        return synced
          ? HttpResponse.json(profile())
          : HttpResponse.json(
              { title: 'Not Found', status: 404, detail: 'not found' },
              { status: 404 }
            );
      })
    );

    await openPage();

    expect(
      await within(await profileCard()).findByText('Ana Rojas')
    ).toBeInTheDocument();
    expect(calls).toEqual(['POST /users/sync', 'GET /users/me/profile']);
    expect(
      screen.queryByText("We couldn't load the profile information.")
    ).not.toBeInTheDocument();
  });

  it('[704-port-account-information-to-v3/AC-4] the profile card shows the saved profile', async () => {
    await openPage();

    const card = await profileCard();
    const avatar = await within(card).findByRole('img', {
      name: 'Ana Rojas avatar',
    });
    expect(avatar).toHaveTextContent('AR');
    expect(
      within(card).getByRole('img', { name: 'Online' })
    ).toBeInTheDocument();
    for (const text of [
      'Ana Rojas',
      'ana.rojas@jala.university',
      'E-100',
      'Student Services',
      '70000000',
      'ERAS Student Services Officer',
      'Tutor since 2020',
    ]) {
      expect(within(card).getByText(text)).toBeInTheDocument();
    }
    expect(
      within(card).getByRole('button', { name: 'Edit profile' })
    ).toHaveTextContent('Edit');
  });

  it('[704-port-account-information-to-v3/AC-22] a guest sees the card without Edit', async () => {
    server.use(profileHandler(profile({ role: 'Guest' })));

    await openPage([]);

    const card = await profileCard();
    expect(await within(card).findByText('Ana Rojas')).toBeInTheDocument();
    expect(
      within(card).getByText('ana.rojas@jala.university')
    ).toBeInTheDocument();
    expect(
      within(card).queryByRole('button', { name: 'Edit profile' })
    ).not.toBeInTheDocument();
  });

  it("[704-port-account-information-to-v3/AC-5] the administrator's role is shown", async () => {
    server.use(profileHandler(profile({ role: 'ERAS Administrator' })));

    await openPage([ADMINISTRATOR]);

    const card = await profileCard();
    expect(await within(card).findByText('Role')).toBeInTheDocument();
    expect(within(card).getByText('ERAS Administrator')).toBeInTheDocument();
  });

  it('[704-port-account-information-to-v3/AC-7] a failed load shows the error and no Edit', async () => {
    server.use(
      http.get('*/api/v1/users/me/profile', () =>
        HttpResponse.json(
          {
            title: 'An unexpected error occurred',
            status: 500,
            detail: 'boom',
          },
          { status: 500 }
        )
      )
    );

    await openPage();

    const card = await profileCard();
    expect(
      await within(card).findByText("We couldn't load the profile information.")
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Edit profile' })
    ).not.toBeInTheDocument();
  });

  it('[704-port-account-information-to-v3/AC-8] the summary shows position and counts', async () => {
    await openPage();

    const summary = await summaryPanel();
    expect(
      await within(summary).findByRole('group', { name: 'Position' })
    ).toHaveTextContent('Coordinator');
    expect(
      within(summary).getByRole('group', { name: 'Active assessments' })
    ).toHaveTextContent('3 Ongoing');
    expect(
      within(summary).getByRole('group', { name: 'Active interventions' })
    ).toHaveTextContent('5 Ongoing');
  });

  it('[704-port-account-information-to-v3/AC-9] missing counts show zero', async () => {
    server.use(
      profileHandler(
        profile({
          activeAssessmentsCount: undefined,
          activeInterventionsCount: undefined,
        })
      )
    );

    await openPage();

    const summary = await summaryPanel();
    expect(
      await within(summary).findByRole('group', { name: 'Active assessments' })
    ).toHaveTextContent('0 Ongoing');
    expect(
      within(summary).getByRole('group', { name: 'Active interventions' })
    ).toHaveTextContent('0 Ongoing');
  });

  it('[704-port-account-information-to-v3/AC-6] empty fields show a dash', async () => {
    server.use(
      profileHandler(
        profile({
          employeeId: null,
          department: null,
          phone: '   ',
          position: null,
          about: undefined,
        })
      )
    );

    await openPage();

    const card = await profileCard();
    expect(await within(card).findByText('Ana Rojas')).toBeInTheDocument();
    // Employee ID, Department, Phone and About in the card.
    expect(within(card).getAllByText('—')).toHaveLength(4);
    expect(
      within(await summaryPanel()).getByRole('group', { name: 'Position' })
    ).toHaveTextContent('—');
  });

  it('[705-port-professional-account-information-to-v3/AC-6] a professional sees the professional info instead of the summary', async () => {
    server.use(
      profileHandler(
        profile({ role: PROFESSIONAL, activeInterventionsCount: 7 })
      ),
      professionalProfileHandler()
    );

    await openPage([PROFESSIONAL]);

    const section = await professionalSection();
    const tiles: [string, string][] = [
      ['Position', 'Professor of Computer Science'],
      ['Faculty', 'Engineering'],
      ['Office Hours', 'Mon 9:00-11:00'],
      ['Active Interventions', '7'],
    ];
    for (const [name, value] of tiles) {
      expect(
        await within(section).findByRole('group', { name })
      ).toHaveTextContent(value);
    }
    const subjects = within(section).getByRole('list', {
      name: 'Subjects Taught',
    });
    expect(
      within(subjects)
        .getAllByRole('listitem')
        .map(item => item.textContent)
    ).toEqual(['Algorithms', 'Databases']);
    const courses = within(section).getByRole('table', {
      name: 'Courses Currently Teaching',
    });
    const row = within(courses).getByRole('row', {
      name: 'CS101 Intro to Programming',
    });
    expect(row).toBeInTheDocument();
    expect(
      within(section).getByRole('button', { name: 'Edit professional info' })
    ).toHaveTextContent('Edit');
    expect(
      screen.queryByRole('region', { name: 'Summary' })
    ).not.toBeInTheDocument();
  });

  it('[705-port-professional-account-information-to-v3/AC-7] an officer sees the summary and no professional info request', async () => {
    const calls: CallLog = [];
    server.use(professionalProfileHandler(professionalProfile(), calls));

    await openPage([OFFICER]);

    expect(
      await within(await summaryPanel()).findByRole('group', {
        name: 'Position',
      })
    ).toHaveTextContent('Coordinator');
    expect(
      screen.queryByRole('region', { name: 'Professional information' })
    ).not.toBeInTheDocument();
    expect(calls).toEqual([]);
  });

  it('[705-port-professional-account-information-to-v3/AC-8] empty professional info shows dashes and no subjects or courses', async () => {
    server.use(
      profileHandler(profile({ role: PROFESSIONAL })),
      professionalProfileHandler(
        professionalProfile({
          position: null,
          faculty: '',
          officeHours: undefined,
          subjectsTaught: [],
          courses: [],
        })
      )
    );

    await openPage([PROFESSIONAL]);

    const section = await professionalSection();
    for (const name of ['Position', 'Faculty', 'Office Hours']) {
      expect(
        await within(section).findByRole('group', { name })
      ).toHaveTextContent('—');
    }
    expect(within(section).queryAllByRole('listitem')).toHaveLength(0);
    expect(within(section).queryAllByRole('cell')).toHaveLength(0);
  });

  it('[705-port-professional-account-information-to-v3/AC-9] a failed professional info load shows the error and no Edit', async () => {
    server.use(
      profileHandler(profile({ role: PROFESSIONAL })),
      http.get('*/api/v1/users/me/professional-profile', () =>
        HttpResponse.json(
          {
            title: 'An unexpected error occurred',
            status: 500,
            detail: 'boom',
          },
          { status: 500 }
        )
      )
    );

    await openPage([PROFESSIONAL]);

    const section = await professionalSection();
    expect(
      await within(section).findByText(
        "We couldn't load the professional information."
      )
    ).toBeInTheDocument();
    expect(
      within(section).queryByRole('button', { name: 'Edit professional info' })
    ).not.toBeInTheDocument();
  });

  // Validation round 1 of change 705 (v2 parity, no AC key): v2's panels fill the content area on a wide screen.
  it('fills the content height on a wide screen and not on a narrow one, as v2', async () => {
    setViewportWidth(1280);
    const wide = await openPage();
    // The screen's height minus the 84px header; jsdom works the calc() out.
    expect(getComputedStyle((await layout()).grid).minHeight).toBe(
      `${String(window.innerHeight - 84)}px`
    );
    wide.unmount();

    setViewportWidth(390);
    await openPage();
    expect(getComputedStyle((await layout()).grid).minHeight).toBe('auto');
  });

  // Validation round 1 of change 705 (developer's request, no AC key): as much space below the panels as above.
  it('leaves the same space below the panels as above them', async () => {
    setViewportWidth(1280);
    await openPage();

    const style = getComputedStyle((await layout()).grid);
    expect(style.paddingTop).toBe('24px');
    expect(style.paddingBottom).toBe(style.paddingTop);
  });

  it('[704-port-account-information-to-v3/AC-17] two columns on a wide screen', async () => {
    setViewportWidth(1280);
    await openPage();

    const { grid, regions } = await layout();
    // v2's .container: the card at least 320px wide on the left, the summary taking the rest.
    expect(getComputedStyle(grid).gridTemplateColumns).toBe(
      'minmax(320px, 1fr) minmax(0px, 3fr)'
    );
    expect(regions.map(region => region.getAttribute('aria-label'))).toEqual([
      'Profile',
      'Summary',
    ]);
  });

  it('[704-port-account-information-to-v3/AC-18] one column on a narrow screen', async () => {
    setViewportWidth(390);
    await openPage();

    const { grid, regions } = await layout();
    expect(getComputedStyle(grid).gridTemplateColumns).toBe('minmax(0px, 1fr)');
    expect(regions.map(region => region.getAttribute('aria-label'))).toEqual([
      'Profile',
      'Summary',
    ]);
  });
});
