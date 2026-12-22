import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import { createListing, listMyListings } from "../services/listings.service.js";
import {
  listPendingListings,
  reviewListing,
} from "../services/admin-listings.service.js";

export async function createListingHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    const property = await createListing({
      clerkId: userId,
      body: req.body,
      files: (req.files as Express.Multer.File[]) ?? [],
    });

    return res.status(201).json({
      id: property.id,
      verificationStatus: property.verificationStatus,
    });
  } catch (err: any) {
    const status = err.status ?? 500;
    return res.status(status).json({
      message: err.status ? err.message : "Something went wrong",
    });
  }
}

function handleError(res: Response, err: any) {
  const status = err.status ?? 500;
  return res
    .status(status)
    .json({ message: err.status ? err.message : "Something went wrong" });
}

export async function getPendingListings(_req: Request, res: Response) {
  try {
    return res.json(await listPendingListings());
  } catch (err) {
    return handleError(res, err);
  }
}

export async function reviewListingHandler(req: Request, res: Response) {
  try {
    const result = await reviewListing(
      req.params.listingId as string,
      res.locals.adminId,
      req.body?.decision,
      req.body?.rejectionReason
    );
    return res.json(result);
  } catch (err) {
    return handleError(res, err);
  }
}

export async function getMyListings(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(await listMyListings(userId));
  } catch (err) {
    return handleError(res, err);
  }
}