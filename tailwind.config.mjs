// Tailwind 4 takes the theme from src/styles/global.css; only the prose styling of @tailwindcss/typography stays here, since it has no CSS form.
/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      typography: {
        DEFAULT: {
          css: {
            '--tw-prose-body': 'rgb(var(--body))',
            '--tw-prose-headings': 'rgb(var(--fg))',
            '--tw-prose-lead': 'rgb(var(--body))',
            '--tw-prose-links': 'rgb(var(--fg))',
            '--tw-prose-bold': 'rgb(var(--fg))',
            '--tw-prose-counters': 'rgb(var(--muted))',
            '--tw-prose-bullets': 'rgb(var(--muted))',
            '--tw-prose-hr': 'rgb(var(--line))',
            '--tw-prose-quotes': 'rgb(var(--fg))',
            '--tw-prose-quote-borders': '#f97c3d',
            '--tw-prose-captions': 'rgb(var(--muted))',
            '--tw-prose-code': 'rgb(var(--fg))',
            '--tw-prose-th-borders': 'rgb(var(--line))',
            '--tw-prose-td-borders': 'rgb(var(--line))',
            maxWidth: 'none',
            overflowWrap: 'break-word',
            a: { textDecorationColor: 'rgb(var(--muted))', textUnderlineOffset: '4px', fontWeight: '500' },
            'a:hover': { textDecorationColor: '#f97c3d' },
            'h2, h3, h4': { letterSpacing: '-0.01em', scrollMarginTop: '6rem' },
            blockquote: { fontStyle: 'normal', fontWeight: '400', background: 'rgb(var(--flame-tint))', borderRadius: '0 1rem 1rem 0', padding: '0.75rem 1.25rem' },
            'blockquote p:first-of-type::before': { content: 'none' },
            'blockquote p:last-of-type::after': { content: 'none' },
            code: { background: 'rgb(var(--sunken))', borderRadius: '0.375rem', padding: '0.15em 0.4em', fontWeight: '500' },
            'code::before': { content: 'none' },
            'code::after': { content: 'none' },
            pre: { borderRadius: '1rem', border: '1px solid rgb(var(--line))' },
            'pre code': { background: 'transparent', padding: '0' },
            img: { borderRadius: '1rem', border: '1px solid rgb(var(--line))' },
            figcaption: { textAlign: 'center' },
            '.callout': { background: 'rgb(var(--sunken))', borderLeft: '4px solid', borderRadius: '0 1rem 1rem 0', padding: '0.75rem 1.25rem', margin: '1.6em 0' },
            '.callout > :last-child': { marginBottom: '0' },
            '.callout-title': { fontWeight: '600', color: 'rgb(var(--fg))', marginTop: '0', marginBottom: '0.25em' },
            '.callout-note': { borderColor: '#3b82f6' },
            '.callout-tip': { borderColor: '#16a34a' },
            '.callout-important': { borderColor: '#8b5cf6' },
            '.callout-warning': { borderColor: '#d97706' },
            '.callout-caution': { borderColor: '#dc2626' },
            table: { fontSize: '0.95em' },
          },
        },
        lg: {
          css: {
            '.callout p': { marginTop: '0.5em', marginBottom: '0.5em' },
            '.callout-title': { marginTop: '0', marginBottom: '0' },
            '.callout-title + p': { marginTop: '0.25em' },
          },
        },
      },
    },
  },
};
