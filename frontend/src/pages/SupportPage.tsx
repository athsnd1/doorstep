import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowUpRight, LifeBuoy, Phone } from 'lucide-react';
import { Link } from 'react-router';

export default function SupportPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <section className="min-h-screen bg-[#faf2e8] p-4 text-black sm:p-6">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg px-2 py-2 font-semibold transition hover:bg-white/70"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-xl border-2 border-black bg-white shadow-[3px_3px_0_#000]">
            <LifeBuoy size={23} />
          </span>
          <div>
            <h1 className="text-3xl font-bold md:text-4xl">Help &amp; Support</h1>
            <p className="mt-1 text-black/70">We’re here to help you with Doorstep.</p>
          </div>
        </div>

        <div className="mt-7 rounded-2xl border-2 border-black bg-white p-5 shadow-[5px_5px_0_#000] sm:p-8">
          <p className="mx-auto mb-7 max-w-lg text-center leading-6 text-black/75">
            If you’re experiencing any issues, let us know. We’ll do our best to
            help you as soon as possible.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="support-title" className="mb-2 block font-semibold">
                Title *
              </label>
              <input
                id="support-title"
                name="title"
                type="text"
                required
                maxLength={120}
                placeholder="Add your grievance title here"
                className="w-full rounded-lg border-2 border-black bg-[#fafafa] px-4 py-3 outline-none transition placeholder:text-black/35 focus:border-red-600 focus:ring-2 focus:ring-red-600/20"
              />
            </div>

            <div>
              <label htmlFor="support-description" className="mb-2 block font-semibold">
                Explain the problem *
              </label>
              <textarea
                id="support-description"
                name="description"
                required
                maxLength={2000}
                rows={6}
                placeholder="Type your query here"
                className="w-full resize-y rounded-lg border-2 border-black bg-[#fafafa] px-4 py-3 outline-none transition placeholder:text-black/35 focus:border-red-600 focus:ring-2 focus:ring-red-600/20"
              />
            </div>

            {submitted && (
              <p role="status" className="rounded-lg border-2 border-black bg-[#faf2e8] p-3 text-sm leading-6">
                This form isn’t connected to support yet. Please call the number
                below so your issue can reach the team.
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-black bg-red-600 px-5 py-3 font-bold text-white shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5 hover:bg-red-700 active:translate-y-0 active:shadow-none"
            >
              Submit
              <ArrowUpRight size={18} />
            </button>
          </form>

          <div className="mt-7 flex flex-col items-center justify-center gap-2 text-center text-sm text-black/75 sm:flex-row">
            <span>You can also contact us on this number</span>
            <a
              href="tel:1234567892"
              className="inline-flex items-center gap-1 font-bold text-[#315f69] underline decoration-1 underline-offset-2 hover:text-[#22474f]"
            >
              <Phone size={14} />
              07032387750
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}