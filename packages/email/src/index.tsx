import { render, toPlainText } from '@react-email/render';
import { WelcomeEmail } from './templates/WelcomeEmail';
import { AssessmentResultsEmail } from './templates/AssessmentResultsEmail';
import { ROIResultsEmail } from './templates/ROIResultsEmail';
import { ENTITY_LINE, emailLanguage, siteUrl } from './brand';

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

/** Any language tag (`es`, `es-MX`, `en`, `pt-BR`, …); normalised to es/en/pt. */
export type EmailLanguageTag = string;

export interface WelcomeEmailData {
  name: string;
  language?: EmailLanguageTag;
  /** Ignored; kept so already-queued payloads still render. */
  tier?: string;
}

export interface AssessmentResultsEmailData {
  assessmentId: string;
  score: number;
  /** Ignored; kept so already-queued payloads still render. */
  tier?: string;
  strengths: string[];
  recommendations: string[];
  language?: EmailLanguageTag;
}

export interface ROIResultsEmailData {
  calculationId: string;
  results: {
    roi: {
      percentage: number;
      paybackMonths: number;
      fiveYearNetSavings: number;
    };
    futureState: {
      annualSavings: number;
    };
    benefits: {
      productivityGain: string;
      hoursRecoveredMonthly: number;
      costReduction: string;
    };
  };
  language?: EmailLanguageTag;
}

/** The text/plain part: paragraphs and link targets kept, titles as written. */
function plainText(html: string): string {
  return toPlainText(html, {
    selectors: ['h1', 'h2'].map(selector => ({ selector, options: { uppercase: false } })),
  });
}

export class EmailService {
  private getSubject(template: string, data: any): string {
    const subjects = {
      es: {
        welcome: 'Recibimos tu mensaje — MADFAM',
        'assessment-results': 'Resultados de tu evaluación — MADFAM',
        'roi-results': 'Resultados de tu análisis de ROI — MADFAM',
        'project-estimate-results': 'Estimación de tu proyecto — MADFAM',
      },
      en: {
        welcome: 'We received your message — MADFAM',
        'assessment-results': 'Your assessment results — MADFAM',
        'roi-results': 'Your ROI analysis results — MADFAM',
        'project-estimate-results': 'Your project estimate — MADFAM',
      },
      pt: {
        welcome: 'Recebemos sua mensagem — MADFAM',
        'assessment-results': 'Resultados da sua avaliação — MADFAM',
        'roi-results': 'Resultados da sua análise de ROI — MADFAM',
        'project-estimate-results': 'Estimativa do seu projeto — MADFAM',
      },
    };

    // Callers pass `es`/`en`/`pt` (the site locales) or legacy `es-MX`/`en-US`;
    // an unknown tag used to index a missing map and throw.
    const subjectMap = subjects[emailLanguage(data?.language)];
    return subjectMap[template as keyof typeof subjectMap] || 'MADFAM';
  }

  async renderWelcomeEmail(data: WelcomeEmailData): Promise<EmailTemplate> {
    const html = await render(<WelcomeEmail {...data} />);
    const text = plainText(html);
    const subject = this.getSubject('welcome', data);

    return { subject, html, text };
  }

  async renderAssessmentResultsEmail(data: AssessmentResultsEmailData): Promise<EmailTemplate> {
    const html = await render(<AssessmentResultsEmail {...data} />);
    const text = plainText(html);
    const subject = this.getSubject('assessment-results', data);

    return { subject, html, text };
  }

  async renderROIResultsEmail(data: ROIResultsEmailData): Promise<EmailTemplate> {
    const html = await render(<ROIResultsEmail {...data} />);
    const text = plainText(html);
    const subject = this.getSubject('roi-results', data);

    return { subject, html, text };
  }

  async renderProjectEstimateEmail(data: any): Promise<EmailTemplate> {
    // For now, use a simple template
    const html = `
      <h1>Project Estimate Results</h1>
      <p>Thank you for using our project estimator.</p>
      <p>Total estimate: ${data.results.pricing.total} ${data.results.pricing.currency}</p>
      <p>Timeline: ${data.results.timeline.minWeeks}-${data.results.timeline.maxWeeks} weeks</p>
      <p>We'll contact you soon to discuss your project in detail.</p>
      <hr />
      <p><a href="${siteUrl()}">madfam.io</a><br />${ENTITY_LINE}</p>
    `;
    const text = plainText(html);
    const subject = this.getSubject('project-estimate-results', data);

    return { subject, html, text };
  }

  async renderTemplate(template: string, data: any): Promise<EmailTemplate> {
    switch (template) {
      case 'welcome':
        return this.renderWelcomeEmail(data);
      case 'assessment-results':
        return this.renderAssessmentResultsEmail(data);
      case 'roi-results':
        return this.renderROIResultsEmail(data);
      case 'project-estimate-results':
        return this.renderProjectEstimateEmail(data);
      default:
        throw new Error(`Unknown email template: ${template}`);
    }
  }
}

// Export template components
export { WelcomeEmail, AssessmentResultsEmail, ROIResultsEmail };

// Shared sender, link and entity facts (R46, R37/R47)
export {
  DEFAULT_FROM,
  DEFAULT_SITE_URL,
  ENTITY_LINE,
  SENDER_ADDRESS,
  SENDER_NAME,
  emailLanguage,
  siteUrl,
} from './brand';

// Export service instance
export const emailService = new EmailService();

// Export Janua email sender for centralized email delivery
export {
  JanuaEmailSender,
  januaEmailSender,
  sendEmailViaJanua,
  sendTemplateEmailViaJanua,
  checkJanuaHealth,
  JANUA_TEMPLATES,
} from './janua-sender';
