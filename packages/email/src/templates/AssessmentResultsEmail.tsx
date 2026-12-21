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

import { ENTITY_LINE, emailLanguage, localizedSiteUrl, logoUrl, siteUrl } from '../brand';
import {
  button,
  buttonContainer,
  container,
  footer,
  h1,
  h2,
  hr,
  link,
  logo,
  main,
  signature,
  text,
} from '../garden';

interface AssessmentResultsEmailProps {
  assessmentId: string;
  score: number;
  /**
   * Accepted for backwards compatibility with queued payloads and not
   * rendered: the consultancy-era tier labels it mapped to are retired.
   */
  tier?: string;
  strengths: string[];
  recommendations: string[];
  /** Any language tag (`es`, `es-MX`, `en`, `pt-BR`, …); normalised to es/en/pt. */
  language?: string;
}

const CONTENT = {
  es: {
    preview: 'Resultados de tu evaluación — MADFAM',
    title: 'Resultados de tu evaluación',
    scoreTitle: 'Tu puntuación:',
    scoreOf: 'de 100',
    strengthsTitle: 'Fortalezas identificadas:',
    recommendationsTitle: 'Recomendaciones:',
    cta: 'Escríbenos',
    footer:
      'Estos resultados son orientativos y se basan solo en tus respuestas. Si quieres conversarlos, escríbenos.',
    signature: 'Equipo MADFAM',
  },
  en: {
    preview: 'Your assessment results — MADFAM',
    title: 'Your assessment results',
    scoreTitle: 'Your score:',
    scoreOf: 'out of 100',
    strengthsTitle: 'Identified strengths:',
    recommendationsTitle: 'Recommendations:',
    cta: 'Write to us',
    footer:
      'These results are indicative and based only on your answers. If you want to talk them through, write to us.',
    signature: 'The MADFAM team',
  },
  pt: {
    preview: 'Resultados da sua avaliação — MADFAM',
    title: 'Resultados da sua avaliação',
    scoreTitle: 'Sua pontuação:',
    scoreOf: 'de 100',
    strengthsTitle: 'Pontos fortes identificados:',
    recommendationsTitle: 'Recomendações:',
    cta: 'Escreva para nós',
    footer:
      'Estes resultados são indicativos e se baseiam apenas nas suas respostas. Se quiser conversar sobre eles, escreva para nós.',
    signature: 'Equipe MADFAM',
  },
} as const;

export const AssessmentResultsEmail: React.FC<AssessmentResultsEmailProps> = ({
  assessmentId,
  score,
  strengths,
  recommendations,
  language,
}) => {
  const lang = emailLanguage(language);
  const t = CONTENT[lang];

  const contactUrl = `${localizedSiteUrl(lang, '/contact')}?ref=assessment&id=${encodeURIComponent(assessmentId)}`;

  return (
    <Html lang={lang}>
      <Head />
      <Preview>{t.preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Img src={logoUrl()} width="56" height="57" alt="MADFAM" style={logo} />
          <Heading style={h1}>{t.title}</Heading>

          <Section style={scoreContainer}>
            <div style={scoreBox}>
              <Text style={scoreLabel}>{t.scoreTitle}</Text>
              <Text style={scoreNumber}>{score}</Text>
              <Text style={scoreLabel}>{t.scoreOf}</Text>
            </div>
          </Section>

          {strengths.length > 0 && (
            <Section style={section}>
              <Heading style={h2}>{t.strengthsTitle}</Heading>
              {strengths.map((strength, index) => (
                <Text key={index} style={listItem}>
                  • {strength}
                </Text>
              ))}
            </Section>
          )}

          {recommendations.length > 0 && (
            <Section style={section}>
              <Heading style={h2}>{t.recommendationsTitle}</Heading>
              {recommendations.map((recommendation, index) => (
                <Text key={index} style={listItem}>
                  • {recommendation}
                </Text>
              ))}
            </Section>
          )}

          <Section style={buttonContainer}>
            <Button style={button} href={contactUrl}>
              {t.cta}
            </Button>
          </Section>

          <Hr style={hr} />
          <Text style={text}>{t.footer}</Text>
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

const scoreContainer = {
  textAlign: 'center' as const,
  margin: '32px 0',
};

const scoreBox = {
  display: 'inline-block',
  padding: '24px',
  backgroundColor: '#FFFFFF',
  border: '3px solid #111111',
  borderRadius: '8px',
  textAlign: 'center' as const,
};

const scoreLabel = {
  color: '#111111',
  fontSize: '14px',
  fontWeight: '500',
  margin: '0',
};

const scoreNumber = {
  fontSize: '48px',
  fontWeight: '700',
  lineHeight: '1',
  margin: '8px 0',
};

const section = {
  margin: '32px 0',
};

const listItem = {
  color: '#111111',
  fontSize: '16px',
  lineHeight: '26px',
  margin: '8px 0',
};
