'use client';

import { useEffect, useReducer, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowUpRight, CalendarCheck } from 'lucide-react';
import { analytics } from '@madfam-site/analytics';
import g from '@/components/garden/garden.module.css';
import s from '@/components/shell.module.css';
import { cn } from '@/components/ui/utils';
import {
  INITIAL_EMBED_STATE,
  MADFAM_EMBED_THEME,
  MADFAM_EMBED_THEME_NIGHT,
  isNight,
  kalyaBookingUrl,
  kalyaEmbedReducer,
  kalyaEmbedUrl,
  parseKalyaMessage,
  type BookingAttribution,
} from '@/lib/kalya-embed';

/** How long the frame has to say `ready` before the host offers Kalya itself. */
export const READY_TIMEOUT_MS = 8000;
/** Frame height before its first `resize`. */
const MIN_FRAME_HEIGHT = 560;

const SANDBOX =
  'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads';

export interface KalyaBookingProps {
  attribution: BookingAttribution;
  /** The Kalya event type to open; omitted, MADFAM's generic discovery call. */
  eventType?: string;
  className?: string;
}

/**
 * MADFAM's Kalya booking flow inside madfam.io: an auto-resizing iframe of
 * Kalya's embed surface driven by the `kalya-embed/v1` messages
 * (`lib/kalya-embed.ts`). No Kalya script runs on this page. Until the frame
 * says `ready` the visitor sees a loading state with the plain Kalya link; if
 * it never does (CSP refusal, network, timeout) the link becomes the action.
 */
export function KalyaBooking({ attribution, eventType, className }: KalyaBookingProps) {
  const t = useTranslations('common.booking');
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [night, setNight] = useState(false);
  const [state, dispatch] = useReducer(kalyaEmbedReducer, INITIAL_EMBED_STATE);
  const trackedBooking = useRef<string | null>(null);

  const { utm_source, utm_medium, utm_campaign, utm_content, utm_term } = attribution;
  const plainUrl = kalyaBookingUrl(attribution);

  // The embed URL names this page's origin and path, so it is built on the
  // client, in the colours the page is showing when the dialog first opens.
  useEffect(() => {
    const isNightNow = isNight(
      document.documentElement,
      window.matchMedia('(prefers-color-scheme: dark)').matches
    );
    setNight(isNightNow);
    setSrc(
      kalyaEmbedUrl({
        hostOrigin: window.location.origin,
        ref: window.location.pathname,
        attribution: { utm_source, utm_medium, utm_campaign, utm_content, utm_term },
        theme: isNightNow ? MADFAM_EMBED_THEME_NIGHT : MADFAM_EMBED_THEME,
        eventType,
      })
    );
  }, [utm_source, utm_medium, utm_campaign, utm_content, utm_term, eventType]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const message = parseKalyaMessage(event, frameRef.current?.contentWindow);
      if (!message) return;
      dispatch(message);
      if (message.type === 'booked' && trackedBooking.current !== message.start) {
        trackedBooking.current = message.start;
        analytics.track('booking_completed', {
          eventType: message.eventType,
          source: utm_content ?? utm_campaign,
        });
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [utm_campaign, utm_content]);

  useEffect(() => {
    if (!src) return;
    const timer = window.setTimeout(() => dispatch({ type: 'timeout' }), READY_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [src]);

  return (
    <div className={cn('relative', className)}>
      {state.booked && (
        <div role="status" className={s.booked}>
          <CalendarCheck aria-hidden="true" />
          <p>
            <strong>{t('bookedTitle')}</strong> {t('bookedDetails')}
          </p>
        </div>
      )}

      {state.status === 'failed' ? (
        <div className={s.frameFailed}>
          <p>{t('failed')}</p>
          <a href={plainUrl} target="_blank" rel="noopener" className={g.button}>
            {t('openInKalya')}
            <ArrowUpRight aria-hidden="true" className="ml-2 h-4 w-4" />
            <span className="sr-only">{t('newTab')}</span>
          </a>
        </div>
      ) : (
        state.status === 'loading' && (
          <div aria-live="polite" className={s.frameWait}>
            <span aria-hidden="true" className={s.waitMark} />
            <p>{t('loading')}</p>
            <a href={plainUrl} target="_blank" rel="noopener" className={g.textLink}>
              {t('notLoading')}
              <span className="sr-only"> {t('newTab')}</span>
            </a>
          </div>
        )
      )}

      {src && (
        <iframe
          ref={frameRef}
          src={src}
          title={t('frameTitle')}
          sandbox={SANDBOX}
          allow="clipboard-write"
          referrerPolicy="strict-origin-when-cross-origin"
          onError={() => dispatch({ type: 'error' })}
          className={cn(
            s.frame,
            state.status !== 'ready' && s.frameHidden,
            state.status === 'failed' && 'hidden'
          )}
          // Inline on purpose: the height the frame reports, and the colour scheme of
          // the colours it was sent (a frame whose scheme differs from its page
          // paints an opaque canvas behind a transparent calendar).
          style={{
            height: `${state.height ?? MIN_FRAME_HEIGHT}px`,
            colorScheme: night ? 'dark' : 'light',
          }}
        />
      )}
      {!src && <div aria-hidden="true" className="min-h-[560px]" />}
    </div>
  );
}
