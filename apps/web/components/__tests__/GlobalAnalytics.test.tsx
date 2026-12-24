import { useAnalytics } from '@madfam-site/analytics';
import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GlobalAnalytics } from '../GlobalAnalytics';

vi.mock('next-intl', () => ({ useLocale: () => 'es' }));

describe('GlobalAnalytics: a contact button pressed', () => {
  const track = vi.fn();

  beforeEach(() => {
    track.mockReset();
    const spies = {
      track,
      identify: vi.fn(),
      page: vi.fn(),
      trackAssessmentComplete: vi.fn(),
      trackCalculatorUsed: vi.fn(),
      trackLeadCaptured: vi.fn(),
      trackLanguageChanged: vi.fn(),
      trackEngagement: vi.fn(),
      trackError: vi.fn(),
      trackSessionQuality: vi.fn(),
      trackROICalculated: vi.fn(),
    };
    vi.mocked(useAnalytics).mockReturnValue(spies);
    window.history.replaceState(null, '', '/es/products');
  });
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const page = (html: string) => {
    const holder = document.createElement('div');
    holder.innerHTML = html;
    // The links only need to be clicked, never followed.
    holder.addEventListener('click', event => event.preventDefault());
    document.body.appendChild(holder);
    return holder;
  };

  it('sends the step once for a click on a link to the contact page', () => {
    render(<GlobalAnalytics />);
    const holder = page('<a id="a" href="/es/contact?product=karafiel">Hablemos</a>');
    (holder.querySelector('#a') as HTMLElement).click();
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('cta_click', { target: 'contact', product: 'karafiel' });
  });

  it('sends it for a click on something inside the link', () => {
    render(<GlobalAnalytics />);
    const holder = page('<a href="/es/contact"><span id="inner">Hablemos</span></a>');
    (holder.querySelector('#inner') as HTMLElement).click();
    expect(track).toHaveBeenCalledWith('cta_click', { target: 'contact' });
  });

  it('sends nothing for any other click', () => {
    render(<GlobalAnalytics />);
    const holder = page(
      '<a id="a" href="/es/products">Productos</a><button id="b">Enviar</button>' +
        '<a id="c" href="mailto:someone@example.com">Correo</a>'
    );
    for (const id of ['a', 'b', 'c']) (holder.querySelector(`#${id}`) as HTMLElement).click();
    expect(track).not.toHaveBeenCalled();
  });

  it('stops listening when it leaves the page', () => {
    const { unmount } = render(<GlobalAnalytics />);
    const holder = page('<a id="a" href="/es/contact">Hablemos</a>');
    unmount();
    (holder.querySelector('#a') as HTMLElement).click();
    expect(track).not.toHaveBeenCalled();
  });
});
