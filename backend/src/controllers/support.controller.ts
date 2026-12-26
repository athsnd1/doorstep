import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import {
  createSupportTicket,
  listSupportTickets,
  updateTicketStatus,
} from "../services/support.service.js";

export async function createSupportTicketHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    const ticket = await createSupportTicket(userId, req.body ?? {});
    return res.status(201).json(ticket);
  } catch (err: any) {
    if (!err.status) console.error(err);
    return res
      .status(err.status ?? 500)
      .json({ message: err.status ? err.message : "Something went wrong" });
  }
}

export async function getSupportTicketsHandler(_req: Request, res: Response) {
  try {
    return res.json(await listSupportTickets());
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong" });
  }
}

export async function updateTicketStatusHandler(req: Request, res: Response) {
  try {
    return res.json(
      await updateTicketStatus(req.params.ticketId as string, req.body?.status)
    );
  } catch (err: any) {
    if (!err.status) console.error(err);
    return res
      .status(err.status ?? 500)
      .json({ message: err.status ? err.message : "Something went wrong" });
  }
}