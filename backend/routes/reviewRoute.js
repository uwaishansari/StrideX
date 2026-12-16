import express from "express";
import { addReview, listAllReviews, updateReviewStatus, deleteReview, getProductReviews } from "../controllers/reviewController.js";
import adminAuth from "../middleware/adminAuth.js";

const reviewRouter = express.Router();

// Public routes
reviewRouter.post("/add", addReview);
reviewRouter.get("/product/:productId", getProductReviews);

// Admin Protected Routes
reviewRouter.get("/list", adminAuth, listAllReviews);
reviewRouter.post("/status", adminAuth, updateReviewStatus);
reviewRouter.post("/delete", adminAuth, deleteReview);

export default reviewRouter;
