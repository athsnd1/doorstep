import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import {
  submitVerificationApplication,
  getMyVerificationStatus,
} from "../services/verification.service.js";
import {
  listPendingApplications,
  getDocumentSignedUrl,
  reviewApplication,
} from "../services/admin-verification.service.js";

export async function submitApplication(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    const application = await submitVerificationApplication({
      clerkId: userId,
      body: req.body,
      files: (req.files as Express.Multer.File[]) ?? [],
    });

    return res.status(201).json({
      id: application.id,
      status: application.status,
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

export async function getPendingApplications(_req: Request, res: Response) {
  try {
    return res.json(await listPendingApplications());
  } catch (err) {
    return handleError(res, err);
  }
}

export async function getDocumentUrl(req: Request, res: Response) {
  try {
    const result = await getDocumentSignedUrl(
      req.params.documentId as string,
      res.locals.adminId
    );
    return res.json(result);
  } catch (err) {
    return handleError(res, err);
  }
}

export async function reviewApplicationHandler(req: Request, res: Response) {
  try {
    const { decision, rejectionReason } = req.body;
    const result = await reviewApplication(
      req.params.applicationId as string,
      res.locals.adminId,
      decision,
      rejectionReason
    );
    return res.json(result);
  } catch (err) {
    return handleError(res, err);
  }
}

export async function getMyStatus(req: Request, res: Response) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    return res.json(await getMyVerificationStatus(userId));
  } catch (err) {
    return handleError(res, err);
  }
}