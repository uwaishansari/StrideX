import express from "express";
import { addBrand, listBrands, updateBrand, removeBrand } from "../controllers/brandController.js";
import adminAuth from "../middleware/adminAuth.js";

const brandRouter = express.Router();

brandRouter.post("/add", adminAuth, addBrand);
brandRouter.get("/list", listBrands);
brandRouter.post("/update", adminAuth, updateBrand);
brandRouter.post("/remove", adminAuth, removeBrand);

export default brandRouter;
