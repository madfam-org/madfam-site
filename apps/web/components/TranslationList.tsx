/** The part of a next-intl translator this list needs. */
interface ListTranslator {
  (key: string): string;
  has: (key: string) => boolean;
}

interface TranslationListProps {
  /** Translation function (from getTranslations) */
  t: ListTranslator;
  /** Translation key path to the array */
  translationKey: string;
  /** HTML element to render (default: 'ul') */
  as?: 'ul' | 'ol' | 'div';
  /** CSS classes for the container */
  className?: string;
  /** CSS classes for each item */
  itemClassName?: string;
}

export function TranslationList({
  t,
  translationKey,
  as: Element = 'ul',
  className,
  itemClassName,
}: TranslationListProps) {
  // Ask whether the next item exists. Translating a missing key instead returns
  // the key itself and logs an error.
  const items: string[] = [];
  for (let i = 0; t.has(`${translationKey}.${i}`); i++) {
    items.push(t(`${translationKey}.${i}`));
  }

  if (items.length === 0) {
    return null;
  }

  const ItemElement = Element === 'div' ? 'div' : 'li';

  return (
    <Element className={className}>
      {items.map((item, index) => (
        <ItemElement key={index} className={itemClassName}>
          {item}
        </ItemElement>
      ))}
    </Element>
  );
}
