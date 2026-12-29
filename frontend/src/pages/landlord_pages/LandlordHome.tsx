import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ClipboardList,
  Clock,
  HousePlus,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '../../auth/useAuth';
import useWestAfricaTime from '../../hooks/useWestAfricaTime';

const landlordActions = [
  {
    icon: Building2,
    title: 'Manage your properties',
    description: 'Keep your rental details together and easy to update.',
    to: '/dashboard/landlord/create-listing',
    action: 'Add a property',
  },
  {
    icon: ClipboardList,
    title: 'Review applications',
    description: 'Keep track of people interested in your properties.',
    to: '/dashboard/landlord/applications',
    action: 'View applications',
  },
  {
    icon: ShieldCheck,
    title: 'Verify your identity',
    description: 'Get verified before publishing a property on Doorstep.',
    to: '/dashboard/landlord/verify-identity',
    action: 'Start verification',
  },
];

export default function LandlordHome() {
  const { user } = useAuth();
  const firstName = user?.name.split(' ')[0] || 'there';
  const { formattedTime, isoTime } = useWestAfricaTime();

  return (
    <section className="min-h-screen p-4 font-grotesk text-black sm:p-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-red-600">
              Landlord workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold md:text-5xl">
              Welcome back, {firstName}!
            </h1>
            <p className="mt-2 max-w-2xl text-lg text-black/70">
              Manage your homes and connect with students looking for a place in Uyo.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div
              aria-label={`West Africa Time ${formattedTime}`}
              className="inline-flex items-center gap-2 rounded-lg border-2 border-black bg-white px-3 py-2.5 font-bold shadow-[3px_3px_0_#000]"
            >
              <Clock size={17} className="text-red-600" aria-hidden="true" />
              <time dateTime={isoTime} aria-live="off">{formattedTime}</time>
              <span className="text-xs text-black/60">WAT</span>
            </div>
            <Link
              to="/dashboard/landlord/create-listing"
              className="inline-flex items-center gap-2 rounded-lg border-2 border-black bg-red-600 px-5 py-3 font-bold text-white shadow-[3px_3px_0_#000] cursor-pointer hover:shadow-none hover:scale-95 transition-all"
            >
              <HousePlus size={19} />
              Add a property
            </Link>
          </div>
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-[1.45fr_0.85fr]">
          <div className="relative min-h-[260px] overflow-hidden rounded-xl border-2 border-black bg-black shadow-[4px_4px_0_#000] sm:min-h-[300px]">
            <img
              src="/landing-house.jpg"
              alt="A modern home surrounded by greenery"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/10" />
            <div className="relative flex min-h-[260px] max-w-2xl flex-col items-start justify-center p-6 text-white sm:min-h-[300px] sm:p-9">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-black/25 px-3 py-1.5 text-sm font-bold backdrop-blur-sm">
                <BadgeCheck size={16} className="text-[#ffb9b2]" />
                Your landlord dashboard
              </span>
              <h2 className="mt-4 max-w-xl text-3xl font-bold leading-tight sm:text-4xl">
                Make room for someone’s next chapter.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-white/85 sm:text-base">
                Add your property, keep its details up to date, and manage applications
                from one place.
              </p>
              <Link
                to="/dashboard/landlord/create-listing"
                className="mt-5 inline-flex items-center gap-2 rounded-lg border-2 border-black bg-white px-4 py-2.5 font-bold text-black shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5"
              >
                Create a listing
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>

          <aside className="flex flex-col justify-between rounded-xl border-2 border-black bg-[#f8d7da] p-5 shadow-[4px_4px_0_#000] sm:p-6">
            <div>
              <span className="flex size-11 items-center justify-center rounded-lg border-2 border-black bg-white shadow-[3px_3px_0_#000]">
                <ShieldCheck size={22} />
              </span>
              <h2 className="mt-5 text-2xl font-bold">Get ready to publish</h2>
              <p className="mt-2 leading-6 text-black/75">
                Landlords need to verify their identity before publishing properties.
                Complete verification to prepare your account.
              </p>
            </div>
            <Link
              to="/dashboard/landlord/verify-identity"
              className="mt-6 inline-flex w-fit items-center gap-2 rounded-lg border-2 border-black bg-white px-4 py-2.5 font-bold shadow-[3px_3px_0_#000] cursor-pointer hover:shadow-none hover:scale-95 transition-all"
            >
              Verify your identity
              <ArrowRight size={17} />
            </Link>
          </aside>
        </div>

        <section aria-labelledby="landlord-actions-heading" className="mt-9">
          <div className="mb-4">
            <h2 id="landlord-actions-heading" className="text-2xl font-bold">
              Your next steps
            </h2>
            <p className="mt-1 text-black/70">
              Everything you need to get your properties ready for students.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {landlordActions.map(({ icon: Icon, title, description, to, action }) => (
              <Link
                key={title}
                to={to}
                className="group flex min-h-48 flex-col rounded-xl border-2 border-black bg-white p-5 shadow-[3px_3px_0_#000] transition hover:-translate-y-1"
              >
                <span className="flex size-11 items-center justify-center rounded-lg border-2 border-black bg-[#f8d7da]">
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-1 flex-1 text-sm leading-6 text-black/70">{description}</p>
                <span className="mt-4 inline-flex items-center gap-2 font-bold text-red-600">
                  {action}
                  <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="landlord-properties-heading" className="mt-9">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="landlord-properties-heading" className="text-2xl font-bold">
                Your properties
              </h2>
              <p className="mt-1 text-black/70">
                Properties you add will be shown here.
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-col items-center rounded-xl border-2 border-dashed border-black/50 bg-white/70 px-5 py-10 text-center">
            <span className="flex size-14 items-center justify-center rounded-xl border-2 border-black bg-[#f8d7da] shadow-[3px_3px_0_#000]">
              <Building2 size={26} />
            </span>
            <h3 className="mt-5 text-xl font-bold">Your first property starts here</h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-black/70">
              Add a property to start building your Doorstep portfolio. Your listings
              and their details will appear in this space.
            </p>
            <Link
              to="/dashboard/landlord/create-listing"
              className="mt-5 inline-flex items-center gap-2 rounded-lg border-2 border-black bg-red-600 px-5 py-2.5 font-bold text-white shadow-[3px_3px_0_#000] cursor-pointer hover:shadow-none hover:scale-95 transition-all"
            >
              Add your first property
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </div>
    </section>
  );
}
