import express from "express";
import { clerkClient, getAuth } from '@clerk/express';

const router = express.Router();

router.post('/role', async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: 'Not signed in' });

  const { role } = req.body;
  if (!['student', 'agent', 'landlord'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }

  const user = await clerkClient.users.getUser(userId);
  if (user.publicMetadata.role) {
    return res.status(409).json({ message: 'Role already set' });
  }

  await clerkClient.users.updateUserMetadata(userId, { publicMetadata: { role } });
  res.json({ role });
});

export default router;