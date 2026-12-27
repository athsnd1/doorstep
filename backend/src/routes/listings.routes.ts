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
  setCoverImageHandler, browseListingsHandler, getSavedListingsHandler,
  saveListingHandler, unsaveListingHandler, getAllListingsHandler,
  adminDeleteListingHandler, changeListingStatusHandler
} from "../controllers/listings.controller.js";
import {
  deleteReviewHandler,
  getReviewsHandler,
  saveReviewHandler,
  getAllReviewsHandler,
} from "../controllers/reviews.controller.js";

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
router.get("/saved", getSavedListingsHandler);
router.get("/reviews/all", getAllReviewsHandler)

// Admins only
router.get("/admin/pending", requireAdmin, getPendingListings);
router.patch("/admin/:listingId/review", requireAdmin, reviewListingHandler);
router.patch("/admin/:listingId/status", requireAdmin, changeListingStatusHandler);
router.get("/admin/all", requireAdmin, getAllListingsHandler);
router.delete("/admin/:listingId", requireAdmin, adminDeleteListingHandler);

router.get("/:listingId", getListingHandler);
router.patch("/:listingId", updateListingHandler);
router.delete("/:listingId", deleteListingHandler);
router.post("/:listingId/images", handleUpload, addListingImagesHandler);
router.delete("/:listingId/images/:imageId", removeListingImageHandler);
router.patch("/:listingId/images/:imageId/cover", setCoverImageHandler);
router.post("/:listingId/save", saveListingHandler);
router.delete("/:listingId/save", unsaveListingHandler);
router.get("/:listingId/reviews", getReviewsHandler);
router.put("/:listingId/reviews", saveReviewHandler);
router.delete("/:listingId/reviews", deleteReviewHandler);

export default router;