import express from "express";
import { createWorkout, getMemberWorkouts, completeWorkout } from "../controllers/workoutController.js";
import { getProgressSummary } from "../controllers/workoutController.js";

const router = express.Router();

router.post("/", createWorkout);
router.get("/member/:memberId", getMemberWorkouts);
router.post("/complete/:workoutId", completeWorkout);
router.get("/progress/:memberId", getProgressSummary);


export default router;
