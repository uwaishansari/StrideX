import express from "express";
import {
  validateCoupon,
  getActiveCoupons,
  getAllCoupons,
  addCoupon,
  updateCoupon,
  deleteCoupon,
  toggleCouponStatus,
} from "../controllers/couponController.js";
import adminAuth from "../middleware/adminAuth.js";

const couponRouter = express.Router();

// Public routes
couponRouter.post("/validate", validateCoupon);
couponRouter.get("/active", getActiveCoupons);

// Admin-only routes
couponRouter.get("/list", adminAuth, getAllCoupons);
couponRouter.post("/add", adminAuth, addCoupon);
couponRouter.post("/update", adminAuth, updateCoupon);
couponRouter.post("/delete", adminAuth, deleteCoupon);
couponRouter.post("/toggle", adminAuth, toggleCouponStatus);

export default couponRouter;
