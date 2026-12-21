'use client';

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import { X } from 'lucide-react';
import { KalyaBooking } from './KalyaBooking';
import g from '@/components/garden/garden.module.css';
import s from '@/components/shell.module.css';
import { OWN_SITE_REL } from '@/lib/ecosystem-links';
import { kalyaBookingUrl, type BookingAttribution } from '@/lib/kalya-embed';

export interface BookingLauncherProps {
  attribution: BookingAttribution;
  /** The Kalya event type the dialog opens; omitted, MADFAM's discovery call. */
  eventType?: string;
  /** Dialog heading and subheading; omitted, the discovery-call copy. */
  dialogTitle?: string;
  dialogSubtitle?: string;
  children: ReactNode;
  className?: string;
  /** Where the plain link opens when the in-page booking is not used. */
  target?: '_blank';
  'aria-label'?: string;
}

/** A plain click: no modifier, primary button. Anything else keeps the browser's own behaviour. */
function isPlainClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/**
 * A booking CTA that is a real link to Kalya's booking page (tagged with
 * `attribution`), progressively enhanced: once hydrated, a plain click opens
 * MADFAM's Kalya flow in an in-page dialog instead — a full-screen sheet on a
 * phone, a centred panel from `sm` up. No JS, no `<dialog>` support, or a
 * modified click (new tab, new window) all reach Kalya through the href.
 *
 * The dialog stands on the page ground, outlined in black, by day and by night.
 */
export function BookingLauncher({
  attribution,
  eventType,
  dialogTitle,
  dialogSubtitle,
  children,
  className,
  target,
  'aria-label': ariaLabel,
}: BookingLauncherProps) {
  const t = useTranslations('common.booking');
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [hydrated, setHydrated] = useState(false);
  // The frame loads on first open only, then stays mounted so a reopen keeps its step.
  const [embedMounted, setEmbedMounted] = useState(false);
  const href = kalyaBookingUrl(attribution);

  useEffect(() => {
    setHydrated(true);
    return () => document.documentElement.classList.remove('overflow-hidden');
  }, []);

  function open(event: MouseEvent<HTMLAnchorElement>) {
    const dialog = dialogRef.current;
    if (event.defaultPrevented || !isPlainClick(event)) return;
    if (!dialog || typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    setEmbedMounted(true);
    document.documentElement.classList.add('overflow-hidden');
    dialog.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  return (
    <>
      <a
        href={href}
        target={target}
        rel={OWN_SITE_REL}
        className={className}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        onClick={open}
      >
        {children}
      </a>
      {hydrated &&
        createPortal(
          <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onClose={() => document.documentElement.classList.remove('overflow-hidden')}
            // A click that lands on the dialog element itself is a click on the backdrop.
            onClick={event => {
              if (event.target === event.currentTarget) close();
            }}
            className={`${g.frame} ${s.dialog}`}
          >
            <div className={s.dialogBody}>
              <header className={s.dialogHead}>
                <div>
                  <h2 id={titleId} className={s.dialogTitle}>
                    {dialogTitle ?? t('dialogTitle')}
                  </h2>
                  <p className={s.dialogSubtitle}>{dialogSubtitle ?? t('dialogSubtitle')}</p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label={t('close')}
                  className={`${s.tool} ${s.dialogClose}`}
                >
                  <X aria-hidden="true" />
                </button>
              </header>

              <div className={s.dialogFrame}>
                {embedMounted && <KalyaBooking attribution={attribution} eventType={eventType} />}
              </div>
            </div>
          </dialog>,
          document.body
        )}
    </>
  );
}
