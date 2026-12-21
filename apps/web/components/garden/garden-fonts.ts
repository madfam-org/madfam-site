import { Amarante, Figtree } from 'next/font/google';

// The garden block's two typefaces, self-hosted by next/font at build time.
const display = Amarante({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-garden-display',
});

const text = Figtree({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-garden-text',
});

/** Class names that define both font variables on the element that carries them. */
export const garden = `${display.variable} ${text.variable}`;
