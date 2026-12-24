// Styles for the page body: headings, paragraphs, lists and links.
// Links get an underline, except ones with the "no-underline" class (like the contact cards)
const body =
  'text-[15px] leading-relaxed ' +
  '[&_h2]:mt-14 [&_h2]:font-display [&_h2]:text-2xl md:[&_h2]:text-3xl ' +
  '[&_h3]:mt-8 [&_h3]:font-medium ' +
  '[&_p]:mt-4 [&_p]:text-ink/80 ' +
  '[&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_li]:text-ink/80 ' +
  '[&_a:not(.no-underline)]:underline [&_a]:underline-offset-4 hover:[&_a:not(.no-underline)]:text-muted ' +
  '[&_strong]:font-medium [&_strong]:text-ink';

type Props = {
  eyebrow?: string;
  title: string;
  intro?: string;
  updated?: string; // for legal pages: "Last updated 24 December 2026"
  children: React.ReactNode;
};

export function ContentPage({ eyebrow, title, intro, updated, children }: Props) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 md:px-8 md:py-24">
      {eyebrow && <p className="text-xs uppercase tracking-[0.2em] text-muted">{eyebrow}</p>}
      <h1 className="mt-3 font-display text-4xl leading-tight md:text-6xl">{title}</h1>
      {intro && <p className="mt-6 text-lg leading-relaxed text-muted">{intro}</p>}
      {updated && <p className="mt-4 text-xs text-muted">Last updated {updated}</p>}
      <div className={`mt-12 border-t border-line pt-2 ${body}`}>{children}</div>
    </article>
  );
}