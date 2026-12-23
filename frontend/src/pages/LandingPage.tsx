import { useState } from 'react';
import {
  ArrowRight,
  Check,
  GraduationCap,
  House,
  MapPin,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { Link } from 'react-router';
import useWestAfricaTime from '../hooks/useWestAfricaTime';

const highlights = [
  {
    icon: MapPin,
    title: 'Find a place near campus',
    description: 'Explore accommodation around the University of Uyo.',
  },
  {
    icon: ShieldCheck,
    title: 'Connect with confidence',
    description: 'Landlords and agents can complete identity verification.',
  },
  {
    icon: House,
    title: 'Made for the whole community',
    description: 'A place to find a home, or to manage properties as an owner or agent.',
  },
];

export default function LandingPage() {
  const [isDark, setIsDark] = useState(false);
  const { formattedTime, isoTime } = useWestAfricaTime();

  return (
    <div className={isDark ? 'dark' : ''}>
      <main className="min-h-screen overflow-hidden bg-[#faf2e8] font-grotesk text-black transition-colors dark:bg-[#181818] dark:text-[#faf2e8]">
        <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-12">
          <Link to="/" aria-label="Doorstep home" className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-lg border-2 border-black bg-white shadow-[3px_3px_0_#000] dark:border-[#faf2e8] dark:shadow-[3px_3px_0_#faf2e8]">
              <img src="/logo-128.png" alt="" className="size-9 object-contain" />
            </span>
            <span className="text-xl font-bold tracking-tight">Doorstep</span>
          </Link>

          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            <div
              className="flex items-center gap-1.5 rounded-lg border-2 border-black bg-white px-2 py-2 text-xs font-bold shadow-[3px_3px_0_#000] dark:border-[#faf2e8] dark:bg-[#242424] dark:shadow-[3px_3px_0_#faf2e8] sm:gap-2 sm:px-3 sm:text-sm"
              aria-label={`West Africa Time ${formattedTime}`}
            >
              <span className="size-2 rounded-full bg-green-500" aria-hidden="true" />
              <time dateTime={isoTime} aria-live="off">{formattedTime}</time>
              <span className="text-xs text-black/60 dark:text-white/60">WAT</span>
            </div>

            <button
              type="button"
              onClick={() => setIsDark((current) => !current)}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              className="flex size-10 items-center justify-center rounded-lg border-2 border-black bg-white shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5 dark:border-[#faf2e8] dark:bg-[#242424] dark:shadow-[3px_3px_0_#faf2e8]"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <Link
              to="/login"
              className="rounded-lg border-2 border-black bg-white px-3 py-2 font-bold shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5 dark:border-[#faf2e8] dark:bg-[#242424] dark:shadow-[3px_3px_0_#faf2e8] sm:px-4"
            >
              Log in
            </Link>
            <Link
              to="/sign-up"
              className="rounded-lg border-2 border-black bg-red-600 px-3 py-2 font-bold text-white shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5 hover:bg-red-700 dark:border-[#faf2e8] dark:shadow-[3px_3px_0_#faf2e8] sm:px-4"
            >
              Get started
            </Link>
          </div>
        </header>

        <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-14 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:grid-cols-[1fr_0.95fr] lg:gap-12 lg:px-12">
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-lg border-2 border-black bg-white px-3 py-2 text-sm font-bold shadow-[3px_3px_0_#000] dark:border-[#faf2e8] dark:bg-[#242424] dark:shadow-[3px_3px_0_#faf2e8]">
              <GraduationCap size={18} className="text-red-600" />
              For the University of Uyo community
            </div>

            <h1 className="max-w-2xl text-5xl font-bold leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl">
              Your next home is a{' '}
              <span className="text-red-600">step</span> away.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-black/70 dark:text-white/70 sm:text-xl">
              Find student accommodation around Uyo and connect with the people
              behind it. Doorstep makes the search feel a little more like home.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/sign-up"
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border-2 border-black bg-red-600 px-6 font-bold text-white shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 hover:bg-red-700 dark:border-[#faf2e8] dark:shadow-[4px_4px_0_#faf2e8]"
              >
                Find your place
                <ArrowRight size={19} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/login"
                className="inline-flex min-h-12 items-center justify-center rounded-lg border-2 border-black bg-white px-6 font-bold shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 dark:border-[#faf2e8] dark:bg-[#242424] dark:shadow-[4px_4px_0_#faf2e8]"
              >
                I already have an account
              </Link>
            </div>

            <p className="mt-6 flex items-center gap-2 text-sm text-black/65 dark:text-white/65">
              <span className="flex size-5 items-center justify-center rounded-full border border-black bg-white dark:border-[#faf2e8] dark:bg-[#242424]">
                <Check size={13} strokeWidth={3} />
              </span>
              Sign up and choose the experience that fits you.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[570px] lg:ml-auto">
            <div className="absolute -right-7 -top-7 size-32 rounded-full bg-[#f7d8d1] dark:bg-[#60362f] sm:size-44" />
            <div className="absolute -bottom-6 -left-7 size-36 rounded-full bg-[#d6e0cb] dark:bg-[#394337] sm:size-48" />
            <div className="relative overflow-hidden rounded-2xl border-2 border-black bg-white p-2 shadow-[6px_6px_0_#000] dark:border-[#faf2e8] dark:bg-[#242424] dark:shadow-[6px_6px_0_#faf2e8] sm:rounded-3xl sm:p-3">
              <div className="relative aspect-[1.08/1] overflow-hidden rounded-xl border-2 border-black bg-[#dfe8df] dark:border-[#faf2e8] sm:rounded-2xl">
                <img
                  src="/landing-house.jpg"
                  alt="A welcoming modern home surrounded by greenery"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-black/10"
                />

                <div className="absolute left-3 top-3 flex items-center gap-2 rounded-lg border-2 border-black bg-white px-3 py-2 text-xs font-bold shadow-[3px_3px_0_#000] sm:left-5 sm:top-5 sm:text-sm">
                  <MapPin size={16} className="text-red-600" />
                  Uyo, Akwa Ibom
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-center gap-3 rounded-xl border-2 border-black bg-white p-3 shadow-[3px_3px_0_#000] sm:bottom-5 sm:left-5 sm:right-5 sm:gap-4 sm:p-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border-2 border-black bg-[#f8d7da] sm:size-12">
                    <ShieldCheck size={22} />
                  </span>
                  <div>
                    <p className="text-sm font-bold sm:text-base">A good place to start</p>
                    <p className="mt-0.5 text-xs text-black/65 sm:text-sm">
                      Find a home and meet local property owners.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="What Doorstep offers" className="border-t-2 border-black/15 dark:border-white/15">
          <div className="mx-auto grid max-w-7xl gap-4 px-5 py-8 sm:px-8 md:grid-cols-3 lg:px-12">
            {highlights.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="flex gap-4 rounded-xl border-2 border-black bg-white p-4 shadow-[3px_3px_0_#000] dark:border-[#faf2e8] dark:bg-[#242424] dark:shadow-[3px_3px_0_#faf2e8]"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border-2 border-black bg-[#f8d7da] dark:border-[#faf2e8]">
                  <Icon size={19} />
                </span>
                <div>
                  <h2 className="font-bold">{title}</h2>
                  <p className="mt-1 text-sm leading-6 text-black/65 dark:text-white/65">{description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <span className="text-black/60 dark:text-white/60">
            Doorstep — helping the Uyo community find a place to belong.
          </span>
          <Link to="/login" className="font-bold underline decoration-2 underline-offset-4 hover:text-red-600">
            Sign in to Doorstep
          </Link>
        </footer>
      </main>
    </div>
  );
}
