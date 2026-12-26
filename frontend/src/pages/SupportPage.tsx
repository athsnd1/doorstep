import type { FormEvent } from 'react';
import { ArrowLeft, ArrowUpRight, LifeBuoy, Phone } from 'lucide-react';
import { Link } from 'react-router';
import { useCreateSupportTicket } from '../hooks/useCreateSupportTicket';

const buttonStyle =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-ink font-bold shadow-pop transition-all hover:scale-95 hover:shadow-none';

const inputStyle =
  'w-full rounded-xl border border-ink/15 bg-cream px-4 py-3 outline-none transition placeholder:text-ink/40 focus:border-red focus:ring-2 focus:ring-red/20';

export default function SupportPage() {
  const { mutate, isPending } = useCreateSupportTicket();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    mutate(
      {
        title: String(formData.get('title')),
        description: String(formData.get('description')),
      },
      { onSuccess: () => form.reset() },
    );
  };

  return (
    <section className="min-h-screen bg-cream p-4 font-grotesk text-ink sm:p-6">
      <div className="mx-auto max-w-2xl">
        <Link to="/dashboard" className={`${buttonStyle} bg-white px-3 py-2 text-sm`}>
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blush text-red">
            <LifeBuoy size={22} />
          </span>
          <div>
            <h1 className="text-2xl font-bold">Help &amp; Support</h1>
            <p className="text-sm text-ink/60">We’re here to help you with Doorstep.</p>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-ink/15 bg-white p-5 transition-all sm:p-7">
          <p className="mb-6 text-sm leading-6 text-ink/70">
            If you’re experiencing any issues, let us know. We’ll do our best to
            help you as soon as possible.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="support-title" className="mb-2 block text-sm font-semibold">
                Title *
              </label>
              <input
                id="support-title"
                name="title"
                type="text"
                required
                maxLength={120}
                placeholder="Give your issue a short title"
                className={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="support-description" className="mb-2 block text-sm font-semibold">
                Explain the problem *
              </label>
              <textarea
                id="support-description"
                name="description"
                required
                maxLength={2000}
                rows={6}
                placeholder="Tell us what happened"
                className={`${inputStyle} resize-y`}
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className={`${buttonStyle} w-full bg-red px-5 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {isPending ? 'Sending...' : 'Submit'}
              <ArrowUpRight size={18} />
            </button>
          </form>

          <div className="mt-6 flex flex-col items-center gap-3 border-t border-ink/15 pt-6 text-sm text-ink/70 sm:flex-row sm:justify-between">
            <span>You can also call us</span>
            <a href="tel:07032387750" className={`${buttonStyle} bg-blush px-4 py-2 text-ink`}>
              <Phone size={15} />
              07032387750
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}