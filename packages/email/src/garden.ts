/**
 * The garden block for email: the site's look in what a mail client can draw.
 * Mail clients load no web font and no SVG, so titles fall back to Georgia and
 * text to the system sans; the grounds, the black line and the gold button are
 * the site's own (apps/web/components/garden/garden.css, by day).
 */

export const INK = '#111111';
export const PAGE = '#FFFFFF';
export const GOLD = '#EEBC15';

const TEXT_FONT =
  "Figtree, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const DISPLAY_FONT = "Amarante, Georgia, 'Times New Roman', serif";

export const main = {
  backgroundColor: PAGE,
  color: INK,
  fontFamily: TEXT_FONT,
};

export const container = {
  margin: '0 auto',
  padding: '24px 20px 48px',
  maxWidth: '560px',
};

export const logo = {
  margin: '0 0 20px',
};

/** A title: one weight, as on the site. */
export const h1 = {
  borderTop: `6px solid ${INK}`,
  color: INK,
  fontFamily: DISPLAY_FONT,
  fontSize: '30px',
  fontWeight: '400',
  lineHeight: '36px',
  margin: '0 0 20px',
  paddingTop: '24px',
};

export const h2 = {
  borderTop: `3px solid ${INK}`,
  color: INK,
  fontFamily: DISPLAY_FONT,
  fontSize: '22px',
  fontWeight: '400',
  lineHeight: '28px',
  margin: '32px 0 12px',
  paddingTop: '16px',
};

export const text = {
  color: INK,
  fontSize: '16px',
  lineHeight: '26px',
  margin: '16px 0',
};

export const buttonContainer = {
  margin: '32px 0 16px',
};

/** The gold button with its black outline. */
export const button = {
  backgroundColor: GOLD,
  border: `3px solid ${INK}`,
  borderRadius: '10px',
  color: INK,
  display: 'inline-block',
  fontSize: '16px',
  fontWeight: '700',
  padding: '12px 24px',
  textDecoration: 'none',
};

export const link = {
  color: INK,
  fontWeight: '700',
  textDecoration: 'underline',
};

export const hr = {
  borderColor: INK,
  borderTopWidth: '3px',
  margin: '32px 0 16px',
};

export const signature = {
  color: INK,
  fontSize: '16px',
  fontWeight: '700',
  margin: '24px 0 16px',
};

export const footer = {
  color: INK,
  fontSize: '14px',
  lineHeight: '24px',
  margin: '16px 0',
};
