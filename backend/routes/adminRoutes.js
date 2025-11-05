import express from "express";
import {
  getPendingUsers,
  approveUser,
  getApprovedTrainers,
} from "../controllers/adminController.js";

const router = express.Router();

router.get("/pending", getPendingUsers);
router.get("/trainers", getApprovedTrainers);
router.post("/approve/:userId", approveUser);

export default router;
