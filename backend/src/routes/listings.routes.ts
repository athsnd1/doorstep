import { Router } from "express";
import {
  uploadListingImages,
  MAX_LISTING_IMAGES,
} from "../middlewares/upload.middleware.js";
import { createListingHandler } from "../controllers/listings.controller.js";

const router = Router();

// Turns multer errors (wrong type, too large, too many) into clean 400s
const handleUpload = (req: any, res: any, next: any) =>
  uploadListingImages.array("images", MAX_LISTING_IMAGES)(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    next();
  });

router.post("/", handleUpload, createListingHandler);

export default router;