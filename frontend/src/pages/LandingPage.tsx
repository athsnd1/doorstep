import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  Compass,
  GraduationCap,
  House,
  KeyRound,
  MapPin,
  MessageCircle,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  UsersRound,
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

const journeySteps = [
  {
    icon: Search,
    number: '01',
    title: 'Start with your next step',
    description: 'Create an account and choose the experience that fits you: finding a place or sharing one.',
  },
  {
    icon: Compass,
    number: '02',
    title: 'Explore around Uyo',
    description: 'Browse accommodation listings and get a feel for the options around the University of Uyo.',
  },
  {
    icon: MessageCircle,
    number: '03',
    title: 'Take the conversation forward',
    description: 'Connect with the people behind a place and move your search from maybe to next steps.',
  },
];

const faqs = [
  {
    question: 'Who is Doorstep for?',
    answer: 'Doorstep is for students looking for accommodation around Uyo, and for landlords or agents who want to share and manage their properties.',
  },
  {
    question: 'Where can I look for a place?',
    answer: 'Doorstep focuses on accommodation around the University of Uyo, helping you explore options in the local community.',
  },
  {
    question: 'How does verification fit in?',
    answer: 'Landlords and agents can complete identity verification. Look for verified profiles as one helpful signal while getting to know a property and its people.',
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

        <section
          id="how-it-works"
          aria-labelledby="journey-title"
          className="border-t-2 border-ink/15 bg-cream text-ink dark:border-cream/15 dark:bg-[#181818] dark:text-cream"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-white px-3 py-2 text-sm font-bold shadow-pop dark:border-cream dark:bg-[#242424] dark:shadow-[3px_3px_0_#faf7f0]">
                <Sparkles size={17} className="text-red" />
                A little less searching, a little more settling in
              </span>
              <h2 id="journey-title" className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                From “where do I start?” to “this could be home.”
              </h2>
              <p className="mt-4 text-lg leading-8 text-ink/70 dark:text-cream/70">
                Finding a place is a big step. Doorstep gives your search a simple, local place to begin.
              </p>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {journeySteps.map(({ icon: Icon, number, title, description }) => (
                <article
                  key={number}
                  className="relative rounded-2xl border-2 border-ink bg-white p-5 shadow-pop dark:border-cream dark:bg-[#242424] dark:shadow-[3px_3px_0_#faf7f0] sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-blush dark:border-cream">
                      <Icon size={22} />
                    </span>
                    <span className="text-sm font-bold text-ink/45 dark:text-cream/45">{number}</span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold">{title}</h3>
                  <p className="mt-2 leading-7 text-ink/70 dark:text-cream/70">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="community-title"
          className="bg-cream text-ink dark:bg-[#181818] dark:text-cream"
        >
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-14 lg:px-12">
            <div>
              <span className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-red">
                <UsersRound size={18} />
                Room for everyone
              </span>
              <h2 id="community-title" className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                One community. Two good ways to begin.
              </h2>
              <p className="mt-4 max-w-xl text-lg leading-8 text-ink/70 dark:text-cream/70">
                Whether you’re looking for your own corner or welcoming someone into a property, Doorstep helps bring the right people into the same conversation.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <article className="flex flex-col rounded-2xl border-2 border-ink bg-white p-5 shadow-pop dark:border-cream dark:bg-[#242424] dark:shadow-[3px_3px_0_#faf7f0] sm:p-6">
                <span className="flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-blush dark:border-cream">
                  <GraduationCap size={23} />
                </span>
                <h3 className="mt-5 text-xl font-bold">Looking for a place?</h3>
                <p className="mt-2 flex-1 leading-7 text-ink/70 dark:text-cream/70">
                  Explore accommodation around campus, compare your options, and get ready to make a place your own.
                </p>
                <Link
                  to="/sign-up"
                  className="mt-5 inline-flex items-center gap-2 font-bold text-red underline decoration-2 underline-offset-4 hover:gap-3"
                >
                  Start your search <ArrowUpRight size={17} />
                </Link>
              </article>

              <article className="flex flex-col rounded-2xl border-2 border-ink bg-white p-5 shadow-pop dark:border-cream dark:bg-[#242424] dark:shadow-[3px_3px_0_#faf7f0] sm:p-6">
                <span className="flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-blush dark:border-cream">
                  <KeyRound size={22} />
                </span>
                <h3 className="mt-5 text-xl font-bold">Have a place to share?</h3>
                <p className="mt-2 flex-1 leading-7 text-ink/70 dark:text-cream/70">
                  Bring your property to a community of people looking for somewhere to feel at home.
                </p>
                <Link
                  to="/sign-up"
                  className="mt-5 inline-flex items-center gap-2 font-bold text-red underline decoration-2 underline-offset-4 hover:gap-3"
                >
                  Join as an owner or agent <ArrowUpRight size={17} />
                </Link>
              </article>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="confidence-title"
          className="border-y-2 border-ink/15 bg-[#f2e8da] text-ink dark:border-cream/15 dark:bg-[#202020] dark:text-cream"
        >
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[1fr_auto] lg:items-center lg:px-12">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-white px-3 py-2 text-sm font-bold shadow-pop dark:border-cream dark:bg-[#242424] dark:shadow-[3px_3px_0_#faf7f0]">
                <BadgeCheck size={18} className="text-red" />
                Good decisions start with good conversations
              </span>
              <h2 id="confidence-title" className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                A home is more than four walls.
              </h2>
              <p className="mt-3 text-lg leading-8 text-ink/70 dark:text-cream/70">
                It’s the people, the questions you ask, and the feeling you get when a place might be right. Take your time, explore your options, and connect with the people behind each listing.
              </p>
            </div>
            <div className="flex items-start gap-4 rounded-xl border-2 border-ink bg-white p-4 shadow-pop dark:border-cream dark:bg-[#242424] dark:shadow-[3px_3px_0_#faf7f0] sm:max-w-sm sm:p-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-blush dark:border-cream">
                <ShieldCheck size={21} />
              </span>
              <p className="text-sm leading-6 text-ink/75 dark:text-cream/75">
                <strong className="text-ink dark:text-cream">A helpful signal, not a shortcut.</strong>{' '}
                Identity verification is available to landlords and agents, so you can make more informed connections as you explore.
              </p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="faq-title"
          className="bg-cream text-ink dark:bg-[#181818] dark:text-cream"
        >
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-12">
            <div>
              <span className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-red">
                <MessageCircle size={18} />
                Good to know
              </span>
              <h2 id="faq-title" className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                A few things you might be wondering.
              </h2>
              <p className="mt-4 text-lg leading-8 text-ink/70 dark:text-cream/70">
                New to Doorstep? Here’s the short version.
              </p>
            </div>
            <div className="space-y-3">
              {faqs.map(({ question, answer }) => (
                <details
                  key={question}
                  className="group rounded-xl border-2 border-ink bg-white p-5 shadow-pop open:bg-[#fffdf8] dark:border-cream dark:bg-[#242424] dark:shadow-[3px_3px_0_#faf7f0] dark:open:bg-[#2b2b2b]"
                >
                  <summary className="cursor-pointer list-none pr-8 text-lg font-bold marker:hidden">
                    <span className="flex items-center justify-between gap-4">
                      {question}
                      <span aria-hidden="true" className="text-2xl leading-none text-red transition-transform group-open:rotate-45">
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-3 max-w-2xl leading-7 text-ink/70 dark:text-cream/70">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="final-cta-title"
          className="bg-cream px-5 pb-16 text-ink dark:bg-[#181818] dark:text-cream sm:px-8 sm:pb-20 lg:px-12"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-7 rounded-2xl border-2 border-ink bg-red p-6 text-white shadow-[6px_6px_0_#0b0b0b] dark:border-cream dark:shadow-[6px_6px_0_#faf7f0] sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-lg border-2 border-white/70 bg-white/10 px-3 py-2 text-sm font-bold">
                <MapPin size={17} />
                Your Uyo story starts here
              </span>
              <h2 id="final-cta-title" className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Ready to take the next step?
              </h2>
              <p className="mt-2 text-lg leading-7 text-white/85">
                Make an account and find the Doorstep experience that feels right for you.
              </p>
            </div>
            <Link
              to="/sign-up"
              className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg border-2 border-ink bg-white px-6 font-bold text-ink shadow-[4px_4px_0_#0b0b0b] transition hover:-translate-y-0.5 dark:border-cream dark:shadow-[4px_4px_0_#faf7f0]"
            >
              Get started <ArrowRight size={19} className="transition-transform group-hover:translate-x-1" />
            </Link>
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
