import type { Request, Response } from 'express';
import { verifyWebhook } from '@clerk/express/webhooks';
import { deleteUserByClerkId, upsertUser, createUserIfMissing } from '../services/webhook.services.js';

const roles = ['student', 'agent', 'landlord', 'admin'] as const;
type Role = (typeof roles)[number];
const toRole = (value: unknown): Role | null =>
  roles.includes(value as Role) ? (value as Role) : null;

export async function handleClerkWebhook(req: Request, res: Response) {
  let evt;
  try {
    evt = await verifyWebhook(req); // checks the signature using CLERK_WEBHOOK_SIGNING_SECRET
  } catch (err) {
    console.error('Webhook verification failed:', err);
    return res.status(400).send('Invalid webhook');
  }

  try {
    switch (evt.type) {
      case 'user.created':
      case 'user.updated': {
        const user = evt.data;
        const email =
          user.email_addresses.find((e) => e.id === user.primary_email_address_id)?.email_address ?? null;
      
        const data = {
          clerkId: user.id,
          email,
          firstName: user.first_name,
          lastName: user.last_name,
          imageUrl: user.image_url,
          role: toRole((user.public_metadata as Record<string, unknown>)?.role),
        };
      
        if (evt.type === 'user.created') await createUserIfMissing(data);
        else await upsertUser(data);
        break;
      }

      case 'user.deleted': {
        if (evt.data.id) await deleteUserByClerkId(evt.data.id);
        break;
      }
    }

    return res.status(200).send('ok');
  } catch (err) {
    console.error('Webhook handling failed:', err);
    return res.status(500).send('Server error'); // Clerk will retry
  }
}