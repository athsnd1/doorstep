import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import { createListing } from "../services/listings.service.js";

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