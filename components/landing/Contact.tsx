'use client';

import { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import Dishu from '@/components/Dishu';
import { Button, Field, IconTile, Input, Textarea } from '@/component/ui/CustomUI';

const EMAIL = 'support@shikshadisha.com';
const PHONE_DISPLAY = '+91 78989 14040';
const PHONE_LINK = 'tel:+917898914040';

/**
 * Demo request. There is no enquiry API yet, so the form opens the visitor's email app
 * with the details filled in, instead of pretending to send.
 */
export default function Contact() {
  const [opened, setOpened] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) || '').trim();
    const school = get('school');
    const body = [
      `Name: ${get('name')}`,
      `School: ${school}`,
      `Phone: ${get('phone')}`,
      `Number of students: ${get('students') || 'not given'}`,
      '',
      get('message'),
    ].join('\n');
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Demo request: ${school}`)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  return (
    <section id="contact" className="border-t border-line bg-white py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:px-8">
        <div className="flex flex-col">
          <p className="text-sm font-bold text-brand">Book a demo</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-5xl">See it working with your own school.</h2>
          <p className="mt-5 text-base leading-relaxed text-ink-soft sm:text-lg">
            Tell us a little about your school. We will show you the app, answer questions about pricing, and plan how to
            bring your data in.
          </p>

          <ul className="mt-10 space-y-5">
            <li>
              <a href={`mailto:${EMAIL}`} className="group flex items-center gap-4">
                <IconTile icon={Mail} accent="orange" size="md" />
                <span>
                  <span className="block text-xs font-medium text-muted-ink">Email</span>
                  <span className="block text-[15px] font-bold text-ink group-hover:text-brand">{EMAIL}</span>
                </span>
              </a>
            </li>
            <li>
              <a href={PHONE_LINK} className="group flex items-center gap-4">
                <IconTile icon={Phone} accent="orange" size="md" />
                <span>
                  <span className="block text-xs font-medium text-muted-ink">Call</span>
                  <span className="block text-[15px] font-bold text-ink group-hover:text-brand">{PHONE_DISPLAY}</span>
                </span>
              </a>
            </li>
            <li className="flex items-center gap-4">
              <IconTile icon={MapPin} accent="orange" size="md" />
              <span>
                <span className="block text-xs font-medium text-muted-ink">Office</span>
                <span className="block text-[15px] font-bold text-ink">547 Guruwar Peth, near Gauri Ali, Pune, Maharashtra</span>
              </span>
            </li>
          </ul>

          <div className="mt-auto hidden items-end gap-1 pt-12 lg:flex">
            <Dishu size={96} />
            <span className="mb-8 rounded-2xl rounded-bl-sm border border-line-strong bg-white px-3.5 py-2 text-sm font-bold text-ink-soft">
              I&apos;ll be there for the demo too!
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-line-strong bg-white p-6 sm:p-8 lg:p-10">
          {opened ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center" role="status">
              <Dishu size={112} mood="cheer" />
              <p className="mt-3 text-xl font-bold text-ink">Your email app should be open</p>
              <p className="mt-2 max-w-sm text-[15px] text-ink-soft">
                Press send there and we will reply. If nothing opened, write to{' '}
                <a href={`mailto:${EMAIL}`} className="font-bold text-brand hover:text-brand-deep">
                  {EMAIL}
                </a>{' '}
                or call {PHONE_DISPLAY}.
              </p>
              <Button variant="outline" size="sm" className="mt-6 !border-line-strong" onClick={() => setOpened(false)} type="button">
                Back to the form
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Your name" required>
                  <Input name="name" type="text" required autoComplete="name" placeholder="Meera Sharma" />
                </Field>
                <Field label="Phone number" required>
                  <Input name="phone" type="tel" required autoComplete="tel" placeholder="98765 43210" />
                </Field>
              </div>
              <div className="grid gap-5 sm:grid-cols-[1.4fr_1fr]">
                <Field label="School or institute" required>
                  <Input name="school" type="text" required autoComplete="organization" placeholder="Modern High School, Pune" />
                </Field>
                <Field label="Number of students">
                  <Input name="students" type="number" min={1} inputMode="numeric" placeholder="1000" />
                </Field>
              </div>
              <Field label="What would you like to see?">
                <Textarea name="message" rows={4} className="resize-none" placeholder="For example: exams and report cards, parent app, importing our data" />
              </Field>
              <Button type="submit" fullWidth size="lg" rightIcon={<Send className="h-4 w-4" />}>
                Request a demo
              </Button>
              <p className="text-center text-xs text-muted-ink">This opens your email app with these details filled in.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
