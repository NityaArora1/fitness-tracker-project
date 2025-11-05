import User from "../models/User.js";

/**
 * @desc    Get all pending users (awaiting approval)
 * @route   GET /api/admin/pending
 * @access  Admin
 */
export const getPendingUsers = async (req, res) => {
  try {
    const pendingUsers = await User.find({ approved: false });
    res.status(200).json(pendingUsers);
  } catch (error) {
    console.error("Error fetching pending users:", error);
    res.status(500).json({ message: "Server error fetching pending users" });
  }
};

/**
 * @desc    Approve a user (trainer or member)
 * @route   POST /api/admin/approve/:userId
 * @access  Admin
 */
export const approveUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { assignedTrainerId } = req.body; // optional, only for members

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.approved = true;

    // If admin assigns a trainer to a member
    if (user.role === "member" && assignedTrainerId) {
      const trainer = await User.findById(assignedTrainerId);
      if (!trainer || trainer.role !== "trainer" || !trainer.approved) {
        return res.status(400).json({ message: "Invalid trainer selected" });
      }
      user.assignedTrainer = trainer._id;
      await user.save();

      // Add member to trainer's assignedMembers
      trainer.assignedMembers.push(user._id);
      await trainer.save();
    } else {
      await user.save();
    }

    res.status(200).json({
      message: `${user.name} approved successfully`,
      user,
    });
  } catch (error) {
    console.error("Error approving user:", error);
    res.status(500).json({ message: "Server error approving user" });
  }
};

/**
 * @desc    Get all approved trainers (for admin dropdowns)
 * @route   GET /api/admin/trainers
 * @access  Admin
 */
export const getApprovedTrainers = async (req, res) => {
  try {
    const trainers = await User.find({ role: "trainer", approved: true });
    res.status(200).json(trainers);
  } catch (error) {
    res.status(500).json({ message: "Error fetching trainers" });
  }
};
