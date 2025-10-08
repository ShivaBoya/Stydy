// routes/studyPlanRoutes.js
const express = require("express");
const dotenv = require("dotenv");
const StudyPlan = require("../models/StudyPlan");
const OpenAI = require("openai");
const cron = require("node-cron");
const userAuth = require("../middleware/UserAuth"); // auth middleware

dotenv.config();
const router = express.Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ✅ Generate Study Plan (with token)
router.post("/generate-plan", userAuth, async (req, res) => {
  try {
    const userId = req.user._id; // from token
    const { syllabus } = req.body;

    if (!syllabus || syllabus.length === 0) {
      return res.status(400).json({ error: "Syllabus is required" });
    }

    // Convert syllabus to text for AI prompt
    const syllabusText = syllabus
      .map(
        (s) =>
          `Subject: ${s.subjectName}\nTopics: ${s.topics.join(
            ", "
          )}\nDeadline: ${s.deadline}\nPriority: ${s.priority}`
      )
      .join("\n\n");

    const prompt = `
You are an AI study planner. 
Based on the following syllabus and deadlines, create a clear daily study plan with subject, topics, and time allocation:

${syllabusText}

Return the plan in a structured text format (Day-wise).`;

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    const aiPlan = response.choices?.[0]?.message?.content?.trim();
    if (!aiPlan) {
      return res.status(500).json({ error: "AI did not return a valid plan" });
    }

    // Save plan to DB with userId
    const newPlan = new StudyPlan({
      userId,
      syllabus,
      generatedPlan: aiPlan,
    });
    await newPlan.save();

    // Optional: daily reminder (logs only)
    cron.schedule("0 8 * * *", () => {
      console.log(`Reminder for User ${userId}: Follow your study plan!`);
    });

    res.status(201).json({
      message: "Study plan generated successfully",
      plan: newPlan,
    });
  } catch (error) {
    console.error("❌ Backend error:", error);
    res.status(500).json({ error: error.message });
  }
});

// ✅ View latest plan (with token)
router.get("/view-plan", userAuth, async (req, res) => {
  try {
    const userId = req.user._id;

    const latestPlan = await StudyPlan.findOne({ userId })
      .sort({ createdAt: -1 })
      .exec();

    if (!latestPlan) {
      return res.status(404).json({ error: "No plan found for this user" });
    }

    res.json({
      message: "Plan fetched successfully",
      plan: latestPlan,
    });
  } catch (error) {
    console.error("❌ Fetch plan error:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
