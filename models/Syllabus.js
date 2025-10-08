const mongoose = require("mongoose");

const syllabusSchema = new mongoose.Schema({
  subjectName: {
    type: String,
    required: true,
    trim: true,
  },
  topics: {
    type: [String],
    default: [],
  },
  deadline: {
    type: Date,
    required: true,
  },
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium",
  }
}, { timestamps: true });

const Syllabus = mongoose.model("Syllabus", syllabusSchema);

module.exports = Syllabus;
