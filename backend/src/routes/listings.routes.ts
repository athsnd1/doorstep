import { Router } from "express";
import {
  uploadListingImages,
  MAX_LISTING_IMAGES,
} from "../middlewares/upload.middleware.js";
import { requireAdmin } from "../middlewares/require-admin.middleware.js";
import {
  createListingHandler,
  getPendingListings,
  reviewListingHandler,
  getMyListings, getListingHandler, updateListingHandler,
  deleteListingHandler, addListingImagesHandler, removeListingImageHandler,
  setCoverImageHandler, browseListingsHandler
} from "../controllers/listings.controller.js";

const router = Router();

// Turns multer errors (wrong type, too large, too many) into clean 400s
const handleUpload = (req: any, res: any, next: any) =>
  uploadListingImages.array("images", MAX_LISTING_IMAGES)(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    next();
  });

router.post("/", handleUpload, createListingHandler);
router.get("/", browseListingsHandler);
router.get("/mine", getMyListings);
// Admins only
router.get("/admin/pending", requireAdmin, getPendingListings);
router.patch("/admin/:listingId/review", requireAdmin, reviewListingHandler);
router.get("/:listingId", getListingHandler);
router.patch("/:listingId", updateListingHandler);
router.delete("/:listingId", deleteListingHandler);
router.post("/:listingId/images", handleUpload, addListingImagesHandler);
router.delete("/:listingId/images/:imageId", removeListingImageHandler);
router.patch("/:listingId/images/:imageId/cover", setCoverImageHandler);

export default router;