import Navbar from '@/component/Navbar';
import Footer from '@/components/landing/Footer';

export const metadata = {
  title: 'Refund and cancellation policy | Shiksha Disha',
  description:
    'How refunds work for school fees paid through Shiksha Disha. Fees are paid directly to your school; Shiksha Disha does not hold fee payments.',
};

const UPDATED = '22 December 2026';

/**
 * Public refund and cancellation policy. Payment gateways (Razorpay, Cashfree, PayU, PhonePe, CCAvenue, Easebuzz) check that this page
 * exists before they activate a school's account. Keep it in step with backend/docs/PAYMENTS.md §6.
 */
const SECTIONS = [
  {
    title: 'Who you pay',
    body: [
      'Shiksha Disha is school management software. When you pay fees in the Shiksha Disha app or on this website, the payment goes directly to your school through the school\u2019s own payment gateway account (for example Razorpay, Cashfree, PayU, PhonePe, CCAvenue or Easebuzz). Shiksha Disha does not receive, hold or forward fee payments.',
      'Your receipt is issued in your school\u2019s name and shows the school\u2019s details.',
    ],
  },
  {
    title: 'Who decides refunds',
    body: [
      'Refunds of school fees are decided by your school under its own refund policy. You can read your school\u2019s policy in the Fees section of the app or website before you pay.',
      'To ask for a refund, contact your school office. Shiksha Disha cannot approve or issue a refund on a school\u2019s behalf.',
    ],
  },
  {
    title: 'How long a refund takes',
    body: [
      'When your school approves a refund of an online payment, the money goes back to the card, UPI account or bank account you paid from. It usually arrives within 5\u20137 working days, depending on your bank.',
      'Refunds of fees paid at the school office (cash, cheque, demand draft) are handled by the school directly.',
      'You will see the refund on your receipt in the app, and you will get a notification when it is processed.',
    ],
  },
  {
    title: 'Money deducted but payment failed',
    body: [
      'If money was deducted but the app shows the payment as failed or pending, do not pay again straight away. Our system checks with the payment gateway every few minutes and records the payment automatically if it went through.',
      'If the payment did not go through, your bank returns the money, usually within 5\u20137 working days. If it has not come back after that, contact your school with the transaction reference from your bank statement.',
    ],
  },
  {
    title: 'Paying twice by mistake',
    body: ['If you paid the same invoice twice, your school refunds the extra payment in full. Contact the school office with both receipt numbers.'],
  },
  {
    title: 'Cancellations',
    body: [
      'An online payment cannot be cancelled once it is complete; it can only be refunded by your school.',
      'A school may cancel an invoice it issued by mistake, as long as nothing has been paid on it.',
    ],
  },
  {
    title: 'Shiksha Disha subscription',
    body: [
      'Schools pay Shiksha Disha separately for the software. Subscription refunds, if any, are covered by the agreement between Shiksha Disha and the school.',
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-3xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
        <p className="text-sm font-medium text-muted-ink">Last updated {UPDATED}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Refund and cancellation policy</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-ink-soft">
          This page explains how refunds work for school fees paid through Shiksha Disha.
        </p>

        <div className="mt-10 space-y-10">
          {SECTIONS.map((s, i) => (
            <section key={s.title} aria-labelledby={`refund-${i}`}>
              <h2 id={`refund-${i}`} className="text-xl font-bold text-ink">
                {i + 1}. {s.title}
              </h2>
              <div className="mt-3 space-y-3">
                {s.body.map((p) => (
                  <p key={p.slice(0, 40)} className="text-[15px] leading-relaxed text-ink-soft">{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className="mt-12 rounded-2xl border border-line-strong bg-surface-alt p-6">
          <h2 className="text-lg font-bold text-ink">Need help?</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
            For questions about this policy, write to{' '}
            <a className="font-bold text-brand-text underline-offset-4 hover:underline" href="mailto:support@shikshadisha.com">support@shikshadisha.com</a>{' '}
            or call <a className="font-bold text-brand-text underline-offset-4 hover:underline" href="tel:+917898914040">+91 78989 14040</a>.
            For a refund of school fees, please contact your school office first.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
