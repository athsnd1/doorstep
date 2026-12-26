import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import {
  deleteReview,
  listReviews,
  saveReview, listAllReviews
} from "../services/reviews.service.js";

function handleError(res: Response, err: any) {
  if (!err.status) console.error(err);
  const status = err.status ?? 500;
  return res
    .status(status)
    .json({ message: err.status ? err.message : "Something went wrong" });
}

export async function getReviewsHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(await listReviews(userId, req.params.listingId as string));
  } catch (err) {
    return handleError(res, err);
  }
}

export async function saveReviewHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(
      await saveReview(userId, req.params.listingId as string, req.body ?? {})
    );
  } catch (err) {
    return handleError(res, err);
  }
}

export async function deleteReviewHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(
      await deleteReview(userId, req.params.listingId as string)
    );
  } catch (err) {
    return handleError(res, err);
  }
}

export async function getAllReviewsHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(await listAllReviews(userId));
  } catch (err) {
    return handleError(res, err);
  }
}