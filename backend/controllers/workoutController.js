import Workout from "../models/Workout.js";
import User from "../models/User.js";

/**
 * @desc Trainer assigns a workout to a member
 * @route POST /api/workouts
 */
export const createWorkout = async (req, res) => {
  try {
    const { trainerId, memberId, title, duration, calories, date, notes } = req.body;

    // Check if trainer & member exist
    const trainer = await User.findById(trainerId);
    const member = await User.findById(memberId);

    if (!trainer || trainer.role !== "trainer" || !trainer.approved) {
      return res.status(400).json({ message: "Invalid trainer" });
    }
    if (!member || member.role !== "member" || !member.approved) {
      return res.status(400).json({ message: "Invalid member" });
    }

    const workout = new Workout({
      trainer: trainerId,
      member: memberId,
      title,
      duration,
      calories,
      date,
      notes
    });

    await workout.save();
    res.status(201).json({ message: "Workout assigned successfully", workout });
  } catch (error) {
    console.error("Create workout error:", error);
    res.status(500).json({ message: "Server error creating workout" });
  }
};

/**
 * @desc Member views their workouts
 * @route GET /api/workouts/member/:memberId
 */
export const getMemberWorkouts = async (req, res) => {
  try {
    const { memberId } = req.params;
    const { date } = req.query; // optional query parameter

    // Base query: all workouts for that member
    const query = { member: memberId };

    // If a date is provided, add it to the filter
    if (date) query.date = date;

    const workouts = await Workout.find(query).populate("trainer", "name email");

    // If no workouts found for that date
    if (date && workouts.length === 0) {
      return res.status(200).json({
        message: `No workouts found for ${date}`,
        workouts: [],
      });
    }

    res.status(200).json({ count: workouts.length, workouts });
  } catch (error) {
    console.error("Error fetching workouts:", error);
    res.status(500).json({ message: "Error fetching workouts" });
  }
};


/**
 * @desc Member marks workout complete
 * @route POST /api/workouts/complete/:workoutId
 */
export const completeWorkout = async (req, res) => {
  try {
    const { workoutId } = req.params;
    const workout = await Workout.findById(workoutId);
    if (!workout) return res.status(404).json({ message: "Workout not found" });

    workout.completed = true;
    await workout.save();
    res.status(200).json({ message: "Workout marked complete", workout });
  } catch (error) {
    res.status(500).json({ message: "Error marking workout complete" });
  }
};
/**
 * @desc Get progress summary (calories + completed workouts)
 * @route GET /api/workouts/progress/:memberId
 * @query type = day | week | month
 * @query date = "YYYY-MM-DD"
 */
export const getProgressSummary = async (req, res) => {
  try {
    const { memberId } = req.params;
    const { type = "day", date } = req.query;

    if (!date) {
      return res.status(400).json({ message: "Please provide a date (YYYY-MM-DD)" });
    }

    const selectedDate = new Date(date);
    if (isNaN(selectedDate)) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    let startDate, endDate;

    // Define time range based on type
    if (type === "day") {
      startDate = new Date(selectedDate);
      endDate = new Date(selectedDate);
    } else if (type === "week") {
      const day = selectedDate.getDay(); // 0 = Sunday
      startDate = new Date(selectedDate);
      startDate.setDate(selectedDate.getDate() - day); // start of week
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6); // end of week
    } else if (type === "month") {
      startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
      endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0);
    } else {
      return res.status(400).json({ message: "Invalid type. Use day, week, or month." });
    }

    // Convert to YYYY-MM-DD strings for comparison
    const startStr = startDate.toISOString().split("T")[0];
    const endStr = endDate.toISOString().split("T")[0];

    const workouts = await Workout.find({
      member: memberId,
      date: { $gte: startStr, $lte: endStr },
      completed: true
    });

    const totalCalories = workouts.reduce((sum, w) => sum + (w.calories || 0), 0);

    res.status(200).json({
      memberId,
      range: { start: startStr, end: endStr },
      totalWorkouts: workouts.length,
      totalCalories,
      type,
    });
  } catch (error) {
    console.error("Error getting progress summary:", error);
    res.status(500).json({ message: "Server error fetching progress summary" });
  }
};
