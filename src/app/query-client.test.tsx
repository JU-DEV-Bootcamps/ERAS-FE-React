import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { createHttpClient } from '../core/http/http';
import {
  HttpClientProvider,
  useHttpClient,
} from '../core/http/http-client-context';
import { createQueryClient } from './query-client';

const server = setupServer();

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
});

interface Probe {
  name: string;
}

/** A screen that loads one thing: its loading state, its error, or what it got. */
function ProbeScreen() {
  const client = useHttpClient();
  const probe = useQuery({
    queryKey: ['probe'],
    queryFn: async ({ signal }) =>
      (await client.get<Probe>('/probe', { signal })).data,
  });
  if (probe.isPending) return <p>Loading</p>;
  if (probe.isError) return <p>Failed</p>;
  return <p>{probe.data.name}</p>;
}

/** The client of the app with no wait between a failure and its repeat, so a test that expects a repeat is quick. */
function createQueryClientWithoutWait() {
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, retryDelay: 0 },
  });
  return queryClient;
}

function renderProbeScreen(queryClient = createQueryClient()) {
  const httpClient = createHttpClient({
    getToken: () => Promise.resolve('test-token'),
    login: () => Promise.resolve(),
  });
  return render(
    <HttpClientProvider client={httpClient}>
      <QueryClientProvider client={queryClient}>
        <ProbeScreen />
      </QueryClientProvider>
    </HttpClientProvider>
  );
}

describe('the query client of the app', () => {
  it('[733-stop-retrying-4xx-answers/AC-1] sends a request the backend refused with 403 only once', async () => {
    // GIVEN: the backend answers 403 Forbidden to the request of the screen
    let requests = 0;
    server.use(
      http.get('*/api/v1/probe', () => {
        requests += 1;
        return HttpResponse.json({ detail: 'Refused' }, { status: 403 });
      })
    );

    // WHEN: the screen loads
    renderProbeScreen();

    // THEN: it leaves its loading state within the default wait of one second, shorter than the wait of a first repeat
    await waitFor(() => {
      expect(screen.getByText('Failed')).toBeInTheDocument();
    });
    // AND: the request was sent exactly once
    expect(requests).toBe(1);
  });

  it('[733-stop-retrying-4xx-answers/AC-2] sends a request again after a 500 and shows the data', async () => {
    // GIVEN: the backend answers 500 to the first request and the data to the next one
    let requests = 0;
    server.use(
      http.get('*/api/v1/probe', () => {
        requests += 1;
        return requests === 1
          ? HttpResponse.json({ detail: 'Broken' }, { status: 500 })
          : HttpResponse.json({ name: 'Ana Torres' });
      })
    );

    // WHEN: the screen loads
    renderProbeScreen(createQueryClientWithoutWait());

    // THEN: the request is sent again and the screen shows the data
    expect(await screen.findByText('Ana Torres')).toBeInTheDocument();
    expect(requests).toBe(2);
    // AND: no error message was shown
    expect(screen.queryByText('Failed')).not.toBeInTheDocument();
  });

  it('[733-stop-retrying-4xx-answers/AC-3] sends a request again after a failure with no answer and shows the data', async () => {
    // GIVEN: the first request fails with no answer (a network failure) and the next one is answered with the data
    let requests = 0;
    server.use(
      http.get('*/api/v1/probe', () => {
        requests += 1;
        return requests === 1
          ? HttpResponse.error()
          : HttpResponse.json({ name: 'Ana Torres' });
      })
    );

    // WHEN: the screen loads
    renderProbeScreen(createQueryClientWithoutWait());

    // THEN: the request is sent again and the screen shows the data
    expect(await screen.findByText('Ana Torres')).toBeInTheDocument();
    expect(requests).toBe(2);
    // AND: no error message was shown
    expect(screen.queryByText('Failed')).not.toBeInTheDocument();
  });

  it.each([400, 404, 499])(
    'sends a request answered with %i only once',
    async status => {
      let requests = 0;
      server.use(
        http.get('*/api/v1/probe', () => {
          requests += 1;
          return HttpResponse.json({ detail: 'Refused' }, { status });
        })
      );

      renderProbeScreen();

      await waitFor(() => {
        expect(screen.getByText('Failed')).toBeInTheDocument();
      });
      expect(requests).toBe(1);
    }
  );

  it('sends a request again up to three times after a 5xx answer and then shows the error', async () => {
    let requests = 0;
    server.use(
      http.get('*/api/v1/probe', () => {
        requests += 1;
        return HttpResponse.json({ detail: 'Broken' }, { status: 503 });
      })
    );

    renderProbeScreen(createQueryClientWithoutWait());

    expect(await screen.findByText('Failed')).toBeInTheDocument();
    expect(requests).toBe(4);
  });
});
