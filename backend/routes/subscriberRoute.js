import express from "express";
import { addSubscriber, listSubscribers, removeSubscriber } from "../controllers/subscriberController.js";
import adminAuth from "../middleware/adminAuth.js";

const subscriberRouter = express.Router();

// Public Route
subscriberRouter.post("/add", addSubscriber);

// Admin Protected Routes
subscriberRouter.get("/list", adminAuth, listSubscribers);
subscriberRouter.post("/remove", adminAuth, removeSubscriber);

export default subscriberRouter;
