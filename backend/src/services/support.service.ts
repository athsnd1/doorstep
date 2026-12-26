import { desc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { supportTickets, users } from "../db/schema.js";

function fail(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

export async function createSupportTicket(
  clerkId: string,
  body: { title?: unknown; description?: unknown }
) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";

  if (!title || !description) {
    throw fail(400, "Title and description are required");
  }
  if (title.length > 120) {
    throw fail(400, "Title must be 120 characters or less");
  }
  if (description.length > 2000) {
    throw fail(400, "Description must be 2000 characters or less");
  }

  const [user] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.clerkId, clerkId))
    .limit(1);

  if (!user) throw fail(404, "User not found");

  const [ticket] = await db
    .insert(supportTickets)
    .values({ userId: user.id, title, description })
    .returning();

  return ticket;
}

const STATUSES = ["open", "in_progress", "resolved"] as const;
type TicketStatus = (typeof STATUSES)[number];

export async function listSupportTickets() {
  return db
    .select({
      id: supportTickets.id,
      title: supportTickets.title,
      description: supportTickets.description,
      status: supportTickets.status,
      createdAt: supportTickets.createdAt,
      updatedAt: supportTickets.updatedAt,
      firstName: users.firstName,
      lastName: users.lastName,
      email: users.email,
      phone: users.phone,
      role: users.role,
    })
    .from(supportTickets)
    .innerJoin(users, eq(supportTickets.userId, users.id))
    .orderBy(desc(supportTickets.createdAt));
}

export async function updateTicketStatus(ticketId: string, status: unknown) {
  if (!STATUSES.includes(status as TicketStatus)) {
    throw fail(400, "Invalid status");
  }

  const [ticket] = await db
    .update(supportTickets)
    .set({ status: status as TicketStatus })
    .where(eq(supportTickets.id, ticketId))
    .returning();

  if (!ticket) throw fail(404, "Ticket not found");

  return ticket;
}