import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
  adminGuide,
  downloadHandler,
  manualsFailureHandler,
  manualsHandler,
  studentGuide,
} from './test-handlers';

const server = setupServer();

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});
afterEach(() => {
  server.resetHandlers();
  vi.restoreAllMocks();
});
afterAll(() => {
  server.close();
});

/** jsdom saves no file: the names of the files the page asked the browser to save are collected instead. */
function collectSavedFiles(): string[] {
  const saved: string[] = [];
  URL.createObjectURL = vi.fn(() => 'blob:manual');
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement
  ) {
    saved.push(this.download);
  });
  return saved;
}

async function openPage() {
  setViewportWidth(1280);
  return renderWithProviders({
    roles: ['ERAS Professional'],
    path: '/user-manuals',
  });
}

describe('UserManualsPage', () => {
  it('[706-port-user-manuals-to-v3/AC-4] lists the manuals with their details, in the order received', async () => {
    // GIVEN the list returns a PDF manual in English and an ODT manual in Spanish
    server.use(manualsHandler([adminGuide, studentGuide]));

    // WHEN a user opens the page
    await openPage();

    // THEN both are shown, Admin Guide first, each with its details and a download button
    const items = await screen.findAllByRole('listitem');
    expect(items).toHaveLength(2);
    const [first, second] = items;
    expect(first).toHaveTextContent('Admin Guide');
    expect(first).toHaveTextContent('PDF · en · v1.0');
    expect(
      within(first as HTMLElement).getByRole('button', {
        name: 'Download Admin Guide',
      })
    ).toBeInTheDocument();
    expect(second).toHaveTextContent('Student Guide');
    expect(second).toHaveTextContent('ODT · es · v2.1');
    expect(
      within(second as HTMLElement).getByRole('button', {
        name: 'Download Student Guide',
      })
    ).toBeInTheDocument();
  });

  it('[706-port-user-manuals-to-v3/AC-5] shows the empty state when there are no manuals', async () => {
    // GIVEN the list is empty
    server.use(manualsHandler([]));

    // WHEN a user opens the page
    await openPage();

    // THEN the empty-state message shows and no item
    expect(
      await screen.findByText('No user manuals are available yet.')
    ).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('[706-port-user-manuals-to-v3/AC-6] shows the generic error, not the empty state, when the list fails', async () => {
    // GIVEN the list fails with a server error that carries no error code
    server.use(manualsFailureHandler(500));

    // WHEN a user opens the page
    await openPage();

    // THEN the generic error shows and the empty state does not
    expect(
      await screen.findByText(
        'Could not load the user manuals. Please try again later.'
      )
    ).toBeInTheDocument();
    expect(
      screen.queryByText('No user manuals are available yet.')
    ).not.toBeInTheDocument();
  });

  it('[706-port-user-manuals-to-v3/AC-7] downloads the PDF manual with its declared file name and the user token', async () => {
    // GIVEN the page lists the PDF manual declared as "admin-guide.pdf"
    const authorizations: (string | null)[] = [];
    server.use(
      manualsHandler([adminGuide]),
      downloadHandler(adminGuide.id, { authorizations })
    );
    const saved = collectSavedFiles();
    await openPage();

    // WHEN the user clicks its download button
    await userEvent.click(
      await screen.findByRole('button', { name: 'Download Admin Guide' })
    );

    // THEN the file is saved with the declared name, requested with the user's bearer token
    await vi.waitFor(() => {
      expect(saved).toEqual(['admin-guide.pdf']);
    });
    expect(authorizations).toEqual(['Bearer test-token']);
  });

  it('[706-port-user-manuals-to-v3/AC-8] downloads the ODT manual with its declared file name', async () => {
    // GIVEN the page lists the ODT manual declared as "student-guide.odt"
    server.use(
      manualsHandler([studentGuide]),
      downloadHandler(studentGuide.id)
    );
    const saved = collectSavedFiles();
    await openPage();

    // WHEN the user clicks its download button
    await userEvent.click(
      await screen.findByRole('button', { name: 'Download Student Guide' })
    );

    // THEN the file is saved with the declared name
    await vi.waitFor(() => {
      expect(saved).toEqual(['student-guide.odt']);
    });
  });

  it('[706-port-user-manuals-to-v3/AC-9] shows the missing manifest message when the list fails with its code', async () => {
    // GIVEN the list fails with the error code "manuals_manifest_missing"
    server.use(manualsFailureHandler(500, 'manuals_manifest_missing'));

    // WHEN a user opens the page
    await openPage();

    // THEN the page shows the message of that code
    expect(
      await screen.findByText(
        'The list of user manuals is not available right now. Please contact support.'
      )
    ).toBeInTheDocument();
  });

  it('[706-port-user-manuals-to-v3/AC-10] shows the invalid manifest message when the list fails with its code', async () => {
    // GIVEN the list fails with the error code "manuals_manifest_invalid"
    server.use(manualsFailureHandler(500, 'manuals_manifest_invalid'));

    // WHEN a user opens the page
    await openPage();

    // THEN the page shows the message of that code
    expect(
      await screen.findByText(
        'The list of user manuals is set up incorrectly. Please contact support.'
      )
    ).toBeInTheDocument();
  });

  it('[706-port-user-manuals-to-v3/AC-11] shows the missing file message when the download fails with its code', async () => {
    // GIVEN the page lists a manual and its download fails with "manuals_file_missing"
    server.use(
      manualsHandler([adminGuide]),
      downloadHandler(adminGuide.id, {
        failure: { status: 500, code: 'manuals_file_missing' },
      })
    );
    const saved = collectSavedFiles();
    await openPage();

    // WHEN the user clicks its download button
    await userEvent.click(
      await screen.findByRole('button', { name: 'Download Admin Guide' })
    );

    // THEN the page shows the message of that code and no file is saved
    expect(
      await screen.findByText(
        'The file of this manual is not available right now. Please contact support.'
      )
    ).toBeInTheDocument();
    expect(saved).toEqual([]);
  });

  it('[706-port-user-manuals-to-v3/AC-12] shows the manual not found message and keeps the list when the download fails with its code', async () => {
    // GIVEN the page lists a manual and its download fails with "manuals_not_found"
    server.use(
      manualsHandler([adminGuide]),
      downloadHandler(adminGuide.id, {
        failure: { status: 404, code: 'manuals_not_found' },
      })
    );
    const saved = collectSavedFiles();
    await openPage();

    // WHEN the user clicks its download button
    await userEvent.click(
      await screen.findByRole('button', { name: 'Download Admin Guide' })
    );

    // THEN the page shows the message of that code, saves no file and keeps the list on screen
    expect(
      await screen.findByText(
        'This manual no longer exists. Reload the page to see the current manuals.'
      )
    ).toBeInTheDocument();
    expect(saved).toEqual([]);
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  it('[706-port-user-manuals-to-v3/AC-13] shows the generic message when the download fails with no code', async () => {
    // GIVEN the page lists a manual and its download fails with a server error that carries no code
    server.use(
      manualsHandler([adminGuide]),
      downloadHandler(adminGuide.id, { failure: { status: 500 } })
    );
    const saved = collectSavedFiles();
    await openPage();

    // WHEN the user clicks its download button
    await userEvent.click(
      await screen.findByRole('button', { name: 'Download Admin Guide' })
    );

    // THEN the page shows the generic message and no file is saved
    expect(
      await screen.findByText(
        'Could not load the user manuals. Please try again later.'
      )
    ).toBeInTheDocument();
    expect(saved).toEqual([]);
  });

  it('[706-port-user-manuals-to-v3/AC-14] clears the error message after a successful download of another manual', async () => {
    // GIVEN the page shows the message of a failed download of the Admin Guide
    server.use(
      manualsHandler([adminGuide, studentGuide]),
      downloadHandler(adminGuide.id, {
        failure: { status: 500, code: 'manuals_file_missing' },
      }),
      downloadHandler(studentGuide.id)
    );
    const saved = collectSavedFiles();
    await openPage();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Download Admin Guide' })
    );
    const message =
      'The file of this manual is not available right now. Please contact support.';
    expect(await screen.findByText(message)).toBeInTheDocument();

    // WHEN the user downloads the Student Guide and it succeeds
    await userEvent.click(
      screen.getByRole('button', { name: 'Download Student Guide' })
    );

    // THEN the error message is gone and the Student Guide is saved
    await vi.waitFor(() => {
      expect(saved).toEqual(['student-guide.odt']);
    });
    expect(screen.queryByText(message)).not.toBeInTheDocument();
  });
});
