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
  it('[704-port-account-information-to-v3/AC-1] an officer opens the page from the user menu', async () => {
    const { router } = await openFromUserMenu([OFFICER]);

    expect(router.state.location.pathname).toBe('/account-and-information');
    expect(
      within(header()).getByRole('heading', { name: 'Account & Information' })
    ).toBeInTheDocument();
    expect(await screen.findByText('Ana Rojas')).toBeInTheDocument();
  });

  it('[704-port-account-information-to-v3/AC-2] an administrator opens the page from the user menu', async () => {
    const { router } = await openFromUserMenu([ADMINISTRATOR]);

    expect(router.state.location.pathname).toBe('/account-and-information');
    expect(
      within(header()).getByRole('heading', { name: 'Account & Information' })
    ).toBeInTheDocument();
    expect(await screen.findByText('Ana Rojas')).toBeInTheDocument();
  });

  it('[704-port-account-information-to-v3/AC-20] a guest opens the page with the card and the summary', async () => {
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
          : HttpResponse.json({ message: 'not found' }, { status: 404 });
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
        HttpResponse.json({ message: 'boom' }, { status: 500 })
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
