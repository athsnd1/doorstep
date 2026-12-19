import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import { getMyProfile, updateMyPhone } from "../services/users.service.js";

function handleError(res: Response, err: any) {
  const status = err.status ?? 500;
  return res
    .status(status)
    .json({ message: err.status ? err.message : "Something went wrong" });
}

export async function getMe(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(await getMyProfile(userId));
  } catch (err) {
    return handleError(res, err);
  }
}

export async function updateMe(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(await updateMyPhone(userId, req.body?.phone));
  } catch (err) {
    return handleError(res, err);
  }
}