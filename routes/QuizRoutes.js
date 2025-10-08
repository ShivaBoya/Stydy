
const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const Submission = require('../models/Submission');
const { generateQuizQuestions } = require('../utils/openai'); 


router.post('/quez', async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic) return res.status(400).json({ message: 'Topic is required' });

    const questions = await generateQuizQuestions(topic);

    const quiz = await Quiz.create({ topic, questions });

    const safeQuestions = quiz.questions.map(q => ({
      question: q.question,
      options: q.options
    }));

    res.status(201).json({ quizId: quiz._id, topic: quiz.topic, questions: safeQuestions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error });
  }
});


router.get('/quez/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const quiz = await Quiz.findById(id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const safeQuestions = quiz.questions.map(q => ({
      question: q.question,
      options: q.options
    }));

    res.json({ quizId: quiz._id, topic: quiz.topic, questions: safeQuestions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error });
  }
});


router.post('/quez/:id/submit', async (req, res) => {
  try {
    const { id } = req.params;
    const { answers, userId } = req.body;

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Answers must be an array' });
    }

    const quiz = await Quiz.findById(id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    // Calculate score
    let score = 0;
    quiz.questions.forEach((q, index) => {
      if (q.correctAnswer === answers[index]) score++;
    });

    // Save submission
    const submission = await Submission.create({
      quizId: id,
      userId: userId || 'guest',
      answers,
      score
    });

    res.json({
      message: 'Quiz submitted successfully',
      score,
      total: quiz.questions.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error });
  }
});

module.exports = router;
