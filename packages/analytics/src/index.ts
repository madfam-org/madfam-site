/**
 * @madfam-site/analytics
 *
 * What the site's components call when something worth counting happens.
 *
 * Only a closed list of named steps is ever sent, the same on every MADFAM
 * landing: a call-to-action click, a form started, a lead sent, a booking made,
 * a sign-up, a checkout started and a payment. A step carries a product, a plan
 * and a target, each a short slug, and never a personal datum. Every other
 * call in this file is accepted and sent nowhere: no identity, no error text,
 * no engagement score.
 *
 * Steps go to the first-party, self-hosted, cookieless counting script when the
 * page loaded it (`window.umami`, served from this site's own origin; see
 * apps/web/lib/visits.ts). On the server, and on a page without the script,
 * nothing is sent.
 */

// Helper to log in development
const devLog = (category: string, event: string, ...args: unknown[]) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Analytics:${category}]`, event, ...args);
  }
};

/** The closed list of steps. Kept in step with apps/web/lib/visits.ts, which a test checks. */
export const STEPS = [
  'cta_click',
  'form_started',
  'lead_sent',
  'booking_made',
  'sign_up',
  'checkout_started',
  'payment',
] as const;
export type Step = (typeof STEPS)[number];

/** The names this site's components already use, and the step each one is. Anything else is not sent. */
const STEP_OF: Readonly<Record<string, Step>> = {
  cta_click: 'cta_click',
  form_started: 'form_started',
  // A form is started when a person first touches it, not when they send it.
  form_start: 'form_started',
  lead_sent: 'lead_sent',
  lead_captured: 'lead_sent',
  booking_made: 'booking_made',
  booking_completed: 'booking_made',
  sign_up: 'sign_up',
  checkout_started: 'checkout_started',
  payment: 'payment',
};

/** This site's slug in the product registry. */
const SITE_PRODUCT = 'madfam-site';
const SLUG = /^[a-z0-9][a-z0-9_-]{0,39}$/;
const slug = (value: unknown): string | undefined =>
  typeof value === 'string' && SLUG.test(value) ? value : undefined;

/** A step's data: product, plan and target, each a slug. Free text and anything else are left out. */
export function stepData(props?: Record<string, unknown>): Record<string, string> {
  const data: Record<string, string> = { product: slug(props?.product) ?? SITE_PRODUCT };
  const sku = slug(props?.sku);
  if (sku) data.sku = sku;
  const target = slug(props?.target) ?? slug(props?.source) ?? slug(props?.formName);
  if (target) data.target = target;
  return data;
}

type Counter = { track?: (name: string, data?: Record<string, string>) => unknown };

// Send a step to the counting script, when this is a browser and the page loaded it.
function sendStep(eventName: string, props?: Record<string, unknown>): void {
  const step = STEP_OF[eventName];
  if (!step || typeof window === 'undefined') return;
  const counter = (window as unknown as { umami?: Counter }).umami;
  if (typeof counter?.track !== 'function') return;
  try {
    void counter.track(step, stepData(props));
  } catch {
    // Counting never breaks the page.
  }
}

// Analytics singleton for server-side tracking
export const analytics = {
  track: (event: string, properties?: Record<string, unknown>) => {
    devLog('Track', event, properties);
    sendStep(event, properties);
  },
  identify: (userId: string, traits?: Record<string, unknown>) => {
    devLog('Identify', userId, traits);
    sendStep('identify', { userId, ...traits });
  },
  page: (name: string, properties?: Record<string, unknown>) => {
    devLog('Page', name, properties);
    sendStep('pageview', { page: name, ...properties });
  },
  // Extended tracking methods used throughout the app
  trackAssessmentComplete: (properties?: Record<string, unknown>) => {
    devLog('Track', 'assessment_complete', properties);
    sendStep('assessment_complete', properties);
  },
  trackCalculatorUsed: (properties?: Record<string, unknown>) => {
    devLog('Track', 'calculator_used', properties);
    sendStep('calculator_used', properties);
  },
  trackLeadCaptured: (properties?: Record<string, unknown>) => {
    devLog('Track', 'lead_captured', properties);
    sendStep('lead_captured', properties);
  },
  trackLanguageChanged: (oldLocale: string, newLocale: string) => {
    devLog('Track', 'language_changed', { from: oldLocale, to: newLocale });
    sendStep('language_changed', { from: oldLocale, to: newLocale });
  },
  trackEngagement: (type: string, action: string, timestamp?: number) => {
    devLog('Track', 'engagement', { type, action, timestamp });
    sendStep('engagement', { type, action, timestamp });
  },
  trackError: (message: string, location?: string, severity?: string) => {
    devLog('Track', 'error', { message, location, severity });
    sendStep('error', { message, location, severity });
  },
  trackSessionQuality: (score: number, metadata?: Record<string, unknown>) => {
    devLog('Track', 'session_quality', { score, ...metadata });
    sendStep('session_quality', { score, ...metadata });
  },
  trackROICalculated: (properties?: Record<string, unknown>) => {
    devLog('Track', 'roi_calculated', properties);
    sendStep('roi_calculated', properties);
  },
};

// React hooks for client-side tracking
export function useAnalytics() {
  return {
    track: analytics.track,
    identify: analytics.identify,
    page: analytics.page,
    trackAssessmentComplete: analytics.trackAssessmentComplete,
    trackCalculatorUsed: analytics.trackCalculatorUsed,
    trackLeadCaptured: analytics.trackLeadCaptured,
    trackLanguageChanged: analytics.trackLanguageChanged,
    trackEngagement: analytics.trackEngagement,
    trackError: analytics.trackError,
    trackSessionQuality: analytics.trackSessionQuality,
    trackROICalculated: analytics.trackROICalculated,
  };
}

export function useFormTracking() {
  return {
    trackFieldInteraction: (field: string) => {
      analytics.track('form_field_interaction', { field });
    },
    trackFormStart: (formName: string) => {
      analytics.track('form_start', { formName });
    },
    trackFormComplete: (formName: string) => {
      analytics.track('form_complete', { formName });
    },
    trackFormError: (formName: string, error: string) => {
      analytics.track('form_error', { formName, error });
    },
    trackContactStarted: (formName: string) => {
      analytics.track('contact_started', { formName });
    },
    trackContactCompleted: (formName: string) => {
      analytics.track('contact_completed', { formName });
    },
    trackLeadCaptured: (properties?: Record<string, unknown>) => {
      analytics.track('lead_captured', properties);
    },
  };
}

export function useConversionTracking() {
  return {
    trackConversion: (type: string, value?: number) => {
      analytics.track('conversion', { type, value });
    },
    trackLeadCapture: (source: string) => {
      analytics.track('lead_capture', { source });
    },
    trackServiceFunnelStep: (
      step: string,
      funnelType: string,
      properties?: Record<string, unknown>
    ) => {
      analytics.track('service_funnel_step', { step, funnelType, ...properties });
    },
    trackPurchaseIntent: (type: string, value?: number) => {
      analytics.track('purchase_intent', { type, value });
    },
  };
}

export function useErrorTracking() {
  return {
    trackError: (message: string, location?: string, severity?: string) => {
      analytics.track('error', { message, location, severity });
    },
  };
}

export function useFeatureTracking() {
  return {
    trackFeatureUsage: (feature: string, properties?: Record<string, unknown>) => {
      analytics.track('feature_usage', { feature, ...properties });
    },
    trackCalculatorUsed: (properties?: Record<string, unknown>) => {
      analytics.track('calculator_used', properties);
    },
    trackPurchaseIntent: (properties?: Record<string, unknown>) => {
      analytics.track('purchase_intent', properties);
    },
  };
}
