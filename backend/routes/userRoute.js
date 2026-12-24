import express from "express";
import { registerUser, loginUser, adminLogin, listUsers, deleteUser, adminResetPassword, updateUserProfile } from "../controllers/userController.js";
import adminAuth from "../middleware/adminAuth.js";
import authUser from "../middleware/auth.js";

const userRouter = express.Router();

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.post("/admin", adminLogin);
userRouter.get("/list", adminAuth, listUsers);
userRouter.post("/delete", adminAuth, deleteUser);
userRouter.post("/admin-reset-password", adminAuth, adminResetPassword);
userRouter.post("/update-profile", authUser, updateUserProfile);

export default userRouter;
