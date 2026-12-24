import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import es from '../../../../../../packages/i18n/src/translations/es/legal.json';

vi.unmock('next-intl');

import { NextIntlClientProvider } from 'next-intl';
import { UnsubscribeConfirm } from '../UnsubscribeConfirm';

const EMAIL = 'persona@example.com';
const copy = es.unsubscribe;
const fetchMock = vi.fn<typeof fetch>();

function open(result?: 'saved' | 'error') {
  render(
    <NextIntlClientProvider locale="es" messages={{ legal: es }}>
      <UnsubscribeConfirm token="link-token" email={EMAIL} result={result} notSaved="No se guardó">
        <p>pie</p>
      </UnsubscribeConfirm>
    </NextIntlClientProvider>
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe('the opt-out page', () => {
  it('names the address and saves nothing until the person confirms', () => {
    open();
    expect(screen.getByRole('status')).toHaveTextContent(EMAIL);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('says it is done only when the opt-out was saved', async () => {
    fetchMock.mockResolvedValue(new Response('{"success":true}', { status: 200 }));
    open();
    await userEvent.click(screen.getByRole('button', { name: copy.confirmButton }));

    expect(await screen.findByRole('heading', { name: copy.successTitle })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({ token: 'link-token' });
  });

  it.each([
    ['refused', () => Promise.resolve(new Response('{}', { status: 503 }))],
    ['unreachable', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('says it was not saved when the site is %s, and lets them try again', async (_, answer) => {
    fetchMock.mockImplementation(answer);
    open();
    await userEvent.click(screen.getByRole('button', { name: copy.confirmButton }));

    expect(await screen.findByRole('alert')).toHaveTextContent('No se guardó');
    expect(screen.getByRole('heading', { name: copy.title })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: copy.confirmButton })).toBeEnabled();
  });

  it('keeps the link in the form, so it works before the script has loaded', () => {
    open();
    const form = screen.getByRole('button').closest('form');
    expect(form).toHaveAttribute('method', 'post');
    expect(form).toHaveAttribute('action', '/api/unsubscribe');
    expect(Object.fromEntries(new FormData(form ?? undefined))).toEqual({
      token: 'link-token',
      locale: 'es',
    });
  });

  it('shows the result of a form posted without the script', () => {
    open('saved');
    expect(screen.getByRole('heading', { name: copy.successTitle })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('sends one request however often the button is pressed', async () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));
    open();
    const button = screen.getByRole('button', { name: copy.confirmButton });
    await userEvent.click(button);
    await userEvent.click(button);
    expect(button).toHaveTextContent(copy.processing);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
