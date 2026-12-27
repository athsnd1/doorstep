import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import {
  addListingImages,
  createListing,
  deleteListing,
  getListing,
  listMyListings,
  removeListingImage,
  setCoverImage,
  updateListing, browseListings,
  saveListing, unsaveListing, listSavedListings,
  listAllListings, adminDeleteListing
} from "../services/listings.service.js";
import {
  listPendingListings,
  reviewListing, changeListingStatus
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
  if (!err.status) console.error(err);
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

export async function getListingHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(await getListing(userId, req.params.listingId as string));
  } catch (err) {
    return handleError(res, err);
  }
}

export async function updateListingHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(
      await updateListing(userId, req.params.listingId as string, req.body ?? {})
    );
  } catch (err) {
    return handleError(res, err);
  }
}

export async function deleteListingHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(
      await deleteListing(userId, req.params.listingId as string)
    );
  } catch (err) {
    return handleError(res, err);
  }
}

export async function addListingImagesHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.status(201).json(
      await addListingImages(
        userId,
        req.params.listingId as string,
        (req.files as Express.Multer.File[]) ?? []
      )
    );
  } catch (err) {
    return handleError(res, err);
  }
}

export async function removeListingImageHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(
      await removeListingImage(
        userId,
        req.params.listingId as string,
        req.params.imageId as string
      )
    );
  } catch (err) {
    return handleError(res, err);
  }
}

export async function setCoverImageHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(
      await setCoverImage(
        userId,
        req.params.listingId as string,
        req.params.imageId as string
      )
    );
  } catch (err) {
    return handleError(res, err);
  }
}

export async function browseListingsHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
        return res.json(await browseListings(userId, req.query));
  } catch (err) {
    return handleError(res, err);
  }
}

export async function getSavedListingsHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(await listSavedListings(userId));
  } catch (err) {
    return handleError(res, err);
  }
}

export async function saveListingHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(
      await saveListing(userId, req.params.listingId as string)
    );
  } catch (err) {
    return handleError(res, err);
  }
}

export async function unsaveListingHandler(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(
      await unsaveListing(userId, req.params.listingId as string)
    );
  } catch (err) {
    return handleError(res, err);
  }
}

export async function getAllListingsHandler(_req: Request, res: Response) {
  try {
    return res.json(await listAllListings());
  } catch (err) {
    return handleError(res, err);
  }
}

export async function adminDeleteListingHandler(req: Request, res: Response) {
  try {
    return res.json(await adminDeleteListing(req.params.listingId as string));
  } catch (err) {
    return handleError(res, err);
  }
}

export async function changeListingStatusHandler(req: Request, res: Response) {
  try {
    return res.json(
      await changeListingStatus(
        req.params.listingId as string,
        res.locals.adminId,
        req.body?.decision,
        req.body?.rejectionReason
      )
    );
  } catch (err) {
    return handleError(res, err);
  }
}