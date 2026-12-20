'use client';

import Link from 'next/link';
import { Mail, Phone, Globe, Share2, MessageSquare, Info } from 'lucide-react';

const linkClass = 'text-ink-soft hover:text-brand inline-block transition-colors duration-200';
const socialClass = 'flex h-9 w-9 items-center justify-center rounded-xl border border-line text-muted-ink hover:text-brand hover:border-brand-tint hover:bg-brand-soft transition-colors';

export default function Footer() {
  return (
    <footer className="relative bg-white border-t border-line pt-20 pb-10 text-muted-ink overflow-hidden z-10">

      {/* Large watermark wordmark */}
      <div className="absolute bottom-[-4%] left-1/2 -translate-x-1/2 w-[120%] select-none pointer-events-none z-0 text-center overflow-hidden">
        <span className="text-[13vw] font-bold text-surface-alt leading-none block select-none">
          Shiksha Disha
        </span>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 pb-14 border-b border-line">

          {/* Brand info */}
          <div className="col-span-1 flex flex-col justify-between">
            <div>
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center">
                  <img src="/justlogo.png" alt="Shiksha Disha Icon" className="h-full w-full object-contain" />
                </div>
                <span className="text-xl font-bold tracking-tight text-ink">
                  Shiksha Disha
                </span>
              </Link>
              <p className="mt-5 text-sm leading-relaxed max-w-xs text-muted-ink">
                India&apos;s smartest and most affordable institute management ecosystem. Empowering education through technology.
              </p>
            </div>

            {/* Social handles */}
            <div className="mt-6 flex gap-2">
              <Link href="#" className={socialClass}><Globe className="h-4 w-4" /></Link>
              <Link href="#" className={socialClass}><Share2 className="h-4 w-4" /></Link>
              <Link href="#" className={socialClass}><MessageSquare className="h-4 w-4" /></Link>
              <Link href="#" className={socialClass}><Info className="h-4 w-4" /></Link>
            </div>
          </div>

          {/* Product links */}
          <div>
            <h4 className="text-sm font-bold text-ink">Product</h4>
            <ul className="mt-5 space-y-3 text-sm">
              {['Features', 'Pricing', 'Mobile app', 'Updates'].map((item) => (
                <li key={item}>
                  <Link
                    href={item === 'Features' || item === 'Pricing' ? `#${item.toLowerCase()}` : '#'}
                    className={linkClass}
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support links */}
          <div>
            <h4 className="text-sm font-bold text-ink">Support</h4>
            <ul className="mt-5 space-y-3 text-sm">
              {['Documentation', 'Help center', 'API status', 'Contact us'].map((item) => (
                <li key={item}>
                  <Link
                    href={item === 'Contact us' ? '#contact' : '#'}
                    className={linkClass}
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact details */}
          <div>
            <h4 className="text-sm font-bold text-ink">Contact</h4>
            <ul className="mt-5 space-y-3 text-sm text-ink-soft">
              <li className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <Mail className="h-4 w-4" />
                </span>
                <span className="hover:text-brand transition-colors cursor-pointer">support@shikshadisha.com</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <Phone className="h-4 w-4" />
                </span>
                <span className="hover:text-brand transition-colors cursor-pointer">+91 98765 43210</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom credits */}
        <div className="mt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-ink font-medium">
          <p>
            &copy; {new Date().getFullYear()} Shiksha Disha. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-brand transition-colors">Privacy policy</Link>
            <Link href="/term-and-condition" className="hover:text-brand transition-colors">Terms &amp; conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
