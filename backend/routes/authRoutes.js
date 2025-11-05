import express from "express";
import { signup, getAllUsers } from "../controllers/authController.js";

const router = express.Router();

router.post("/signup", signup);
router.get("/users", getAllUsers); // temporary for testing

export default router;
