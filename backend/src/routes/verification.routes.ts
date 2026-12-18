import { Router } from "express";
import { uploadVerificationFiles } from "../middlewares/upload.middleware.js";
import { requireAdmin } from "../middlewares/require-admin.middleware.js";
import {
  submitApplication,
  getPendingApplications,
  getDocumentUrl,
  reviewApplicationHandler,
  getMyStatus
} from "../controllers/verification.controller.js";

const router = Router();

const handleUpload = (req: any, res: any, next: any) =>
  uploadVerificationFiles.array("documents", 5)(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    next();
  });

// Agents and landlords
router.post("/", handleUpload, submitApplication);

// Admins only
router.get("/admin/pending", requireAdmin, getPendingApplications);
router.get("/admin/documents/:documentId/url", requireAdmin, getDocumentUrl);
router.get("/me", getMyStatus);
router.patch("/admin/:applicationId/review", requireAdmin, reviewApplicationHandler);

export default router;