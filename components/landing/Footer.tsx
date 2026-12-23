import Link from 'next/link';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'A school day', href: '/#day' },
      { label: 'For everyone', href: '/#roles' },
      { label: 'Features', href: '/#features' },
      { label: 'Going live', href: '/#going-live' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Book a demo', href: '/#contact' },
      { label: 'Log in', href: '/login' },
      { label: 'Privacy policy', href: '/privacy-policy' },
      { label: 'Terms and conditions', href: '/term-and-condition' },
      { label: 'Refund policy', href: '/refund-policy' },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: 'support@shikshadisha.com', href: 'mailto:support@shikshadisha.com' },
      { label: '+91 78989 14040', href: 'tel:+917898914040' },
      { label: 'Pune, Maharashtra', href: '/#contact' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img src="/justlogo.png" alt="" className="h-9 w-9 object-contain" />
              <span className="text-lg font-bold tracking-tight text-ink">Shiksha Disha</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-ink">
              School management for teachers, students, parents and the school office, on the web and in the mobile app.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-bold text-ink">{col.title}</h3>
              <ul className="mt-4 space-y-3 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-ink-soft transition-colors hover:text-brand">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-line pt-8 sm:flex-row sm:items-end">
          <p className="text-[clamp(2.5rem,9vw,7rem)] font-bold leading-none tracking-tight text-surface-alt select-none" aria-hidden="true">
            Shiksha Disha
          </p>
          <p className="shrink-0 text-xs text-muted-ink">&copy; {new Date().getFullYear()} Shiksha Disha. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
