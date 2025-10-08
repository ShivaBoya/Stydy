const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: { type: [String], required: true }, // Array of 4 options
  correctAnswer: { type: String, required: true } // Hidden from frontend
});

const quizSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  questions: [questionSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Quiz', quizSchema);
