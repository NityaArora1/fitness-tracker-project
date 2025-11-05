import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  firebaseUID: { type: String, required: true, unique: true }, // From Firebase
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  role: { 
    type: String, 
    enum: ["admin", "trainer", "member"], 
    default: "member" 
  },
  approved: { type: Boolean, default: false }, // Waits for admin approval
  location: { type: String }, // simple text for now

  // Trainer-specific
  description: String,
  resumeUrl: String, // optional
  assignedMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

  // Member-specific
  goals: String,
  height: Number,
  weight: Number,
  bmi: Number,
  assignedTrainer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model("User", userSchema);
export default User;
