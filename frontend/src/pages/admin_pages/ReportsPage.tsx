import { useState } from 'react';
import { ChevronDown, Mail, Phone } from 'lucide-react';
import { useSupportTickets } from '@/hooks/useSupportTickets';
import { useUpdateTicketStatus } from '@/hooks/useUpdateTicketStatus';
import type { TicketStatus } from '@/types/support';
import LoadingPage from '../LoadingPage';
import EmptyState from '@/components/EmptyState';

const buttonStyle =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-ink px-4 py-2 text-sm font-bold shadow-pop transition-all hover:scale-95 hover:shadow-none disabled:cursor-not-allowed disabled:opacity-60';

const labels: Record<TicketStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
};

const statuses = Object.keys(labels) as TicketStatus[];

export default function ReportsPage() {
  const [filter, setFilter] = useState<TicketStatus>('open');
  const [openId, setOpenId] = useState<string | null>(null);
  const { data: tickets = [], isLoading, isError } = useSupportTickets();
  const { mutate, isPending } = useUpdateTicketStatus();

  const visible = tickets.filter((ticket) => ticket.status === filter);

  return (
    <section className="min-h-screen bg-cream p-4 font-grotesk text-ink sm:p-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-sm text-ink/60">Issues sent in by Doorstep users.</p>

        <div className="mt-5 flex flex-wrap gap-3">
          {statuses.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`${buttonStyle} ${filter === status ? 'bg-red text-white' : 'bg-white'}`}
            >
              {labels[status]} ({tickets.filter((t) => t.status === status).length})
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          {isLoading && <LoadingPage showHeader={false} />}
          {isError && <p className="text-sm text-red">Couldn’t load tickets.</p>}
          {!isLoading && !isError && visible.length === 0 && (
            <EmptyState
              title="No tickets here"
              description="Tickets with this status will show up here."
            />
          )}

          {visible.map((ticket) => {
            const expanded = openId === ticket.id;
            const name =
              [ticket.firstName, ticket.lastName].filter(Boolean).join(' ') || 'Unknown user';

            return (
              <article
                key={ticket.id}
                className="rounded-3xl border border-ink/15 bg-white p-5 hover:-translate-y-0.5 hover:shadow-lg transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(expanded ? null : ticket.id)}
                  aria-expanded={expanded}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
                >
                  <span>
                    <span className="block font-bold">{ticket.title}</span>
                    <span className="block text-sm capitalize text-ink/60">
                      {name} · {ticket.role} · {new Date(ticket.createdAt).toLocaleDateString('en-NG')}
                    </span>
                  </span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-red transition-transform ${expanded ? 'rotate-180' : ''}`}
                  />
                </button>

                {expanded && (
                  <div className="mt-4 border-t border-ink/15 pt-4">
                    <p className="whitespace-pre-wrap break-words text-sm leading-6">
                      {ticket.description}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-3">
                      {ticket.phone && (
                        <a href={`tel:${ticket.phone}`} className={`${buttonStyle} bg-blush`}>
                          <Phone size={15} />
                          {ticket.phone}
                        </a>
                      )}
                      {ticket.email && (
                        <a href={`mailto:${ticket.email}`} className={`${buttonStyle} bg-blush`}>
                          <Mail size={15} />
                          Email
                        </a>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <span className="text-sm font-semibold">Move to:</span>
                      {statuses
                        .filter((status) => status !== ticket.status)
                        .map((status) => (
                          <button
                            key={status}
                            type="button"
                            disabled={isPending}
                            onClick={() => mutate({ id: ticket.id, status })}
                            className={`${buttonStyle} bg-white`}
                          >
                            {labels[status]}
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}