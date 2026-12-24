import React from 'react';
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components';

import {
  DISCOVERY_CALL_URL,
  ENTITY_LINE,
  emailLanguage,
  localizedSiteUrl,
  logoUrl,
  siteUrl,
} from '../brand';
import {
  button,
  buttonContainer,
  container,
  footer,
  h1,
  hr,
  link,
  logo,
  main,
  signature,
  text,
} from '../garden';

interface WelcomeEmailProps {
  /** As typed into a public form; see greetingName. */
  name: string;
  /** Any language tag (`es`, `es-MX`, `en`, `pt-BR`, …); normalised to es/en/pt. */
  language?: string;
  /**
   * Accepted for backwards compatibility with queued payloads and ignored: the
   * consultancy-era service tiers it used to name are retired.
   */
  tier?: string;
}

/**
 * The name to greet, or '' to greet without one. Anyone can type any name and
 * any address into the form, so a "name" must not carry a message, a link or a
 * phone number to a stranger under our sender: only letters, spaces and name
 * punctuation, at most 60 characters, and nothing a mail client turns into a
 * link ("sitio.com"). PURE.
 */
export function greetingName(name: string): string {
  const clean = name.replace(/\s+/g, ' ').trim();
  const looksLikeAName = /^[\p{L}\p{M}'’. -]{1,60}$/u.test(clean);
  return looksLikeAName && !/\.\p{L}{2}/u.test(clean) ? clean : '';
}

// Copy in the site's voice (copy deck R14: es-MX «tú»). No response-time
// promise (R47), no consultancy framing, and no channel for the reply: the
// form lets people choose email, WhatsApp or a call.
const CONTENT = {
  es: {
    preview: 'Recibimos tu mensaje — MADFAM',
    heading: 'Gracias por escribirnos',
    greeting: (name: string) => (name ? `Hola, ${name}:` : 'Hola:'),
    intro: 'Recibimos tu mensaje. Una persona del equipo lo leerá y te responderá.',
    meanwhile:
      'Mientras tanto, puedes conocer nuestras plataformas o agendar una llamada de descubrimiento.',
    cta: 'Ver las plataformas',
    call: 'Agendar una llamada',
    signature: 'Equipo MADFAM',
  },
  en: {
    preview: 'We received your message — MADFAM',
    heading: 'Thanks for writing to us',
    greeting: (name: string) => (name ? `Hi ${name},` : 'Hi,'),
    intro: 'We received your message. Someone on the team will read it and reply to you.',
    meanwhile: 'In the meantime, you can explore our platforms or book a discovery call.',
    cta: 'Explore the platforms',
    call: 'Book a call',
    signature: 'The MADFAM team',
  },
  pt: {
    preview: 'Recebemos sua mensagem — MADFAM',
    heading: 'Obrigado por nos escrever',
    greeting: (name: string) => (name ? `Olá, ${name}:` : 'Olá:'),
    intro: 'Recebemos sua mensagem. Uma pessoa da equipe vai lê-la e responder a você.',
    meanwhile:
      'Enquanto isso, você pode conhecer nossas plataformas ou agendar uma chamada de descoberta.',
    cta: 'Ver as plataformas',
    call: 'Agendar uma chamada',
    signature: 'Equipe MADFAM',
  },
} as const;

export const WelcomeEmail: React.FC<WelcomeEmailProps> = ({ name, language }) => {
  const lang = emailLanguage(language);
  const t = CONTENT[lang];

  return (
    <Html lang={lang}>
      <Head />
      <Preview>{t.preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Img src={logoUrl()} width="56" height="57" alt="MADFAM" style={logo} />
          <Heading style={h1}>{t.heading}</Heading>
          <Text style={text}>{t.greeting(greetingName(name))}</Text>
          <Text style={text}>{t.intro}</Text>
          <Text style={text}>{t.meanwhile}</Text>

          <Section style={buttonContainer}>
            <Button style={button} href={localizedSiteUrl(lang, '/platforms')}>
              {t.cta}
            </Button>
          </Section>
          <Text style={text}>
            <Link href={DISCOVERY_CALL_URL} style={link}>
              {t.call}
            </Link>
          </Text>

          <Text style={signature}>{t.signature}</Text>

          <Hr style={hr} />
          <Text style={footer}>
            <Link href={siteUrl()} style={link}>
              madfam.io
            </Link>
            <br />
            {ENTITY_LINE}
          </Text>
        </Container>
      </Body>
    </Html>
  );
};
