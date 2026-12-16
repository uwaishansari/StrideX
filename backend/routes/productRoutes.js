import express from "express";
import { getProducts, addProduct, removeProduct, updateProduct } from "../controllers/productController.js";
import adminAuth from "../middleware/adminAuth.js";

const productRouter = express.Router();

// Public route to fetch all products
productRouter.get("/", getProducts);

// Admin-only routes to manage products
productRouter.post("/add", adminAuth, addProduct);
productRouter.post("/remove", adminAuth, removeProduct);
productRouter.post("/update", adminAuth, updateProduct);

export default productRouter;
