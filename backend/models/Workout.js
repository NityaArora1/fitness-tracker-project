import mongoose from "mongoose";

const workoutSchema = new mongoose.Schema({
  trainer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  member: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  duration: Number, // in minutes
  calories: Number,
  date: { type: String, required: true }, // e.g. "2025-11-05"
  completed: { type: Boolean, default: false },
  notes: String
});

const Workout = mongoose.model("Workout", workoutSchema);
export default Workout;
