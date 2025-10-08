const mongoose = require("mongoose");

const studyPlanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    syllabus: [
      {
        subjectName: String,
        topics: [String],
        deadline: Date,
        priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
      },
    ],
    generatedPlan: { type: String, required: true },
  },
  { timestamps: true }
);


module.exports = mongoose.model("StudyPlan", studyPlanSchema);
