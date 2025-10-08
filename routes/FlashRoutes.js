// const express = require("express");
// const axios = require("axios");
// const Flashcard = require("../models/Flashcard");

// const flashcardRoutes = express.Router();
// flashcardRoutes.post("/generateflashcard", async (req, res) => {
//   const { userId, topic, syllabus } = req.body;

//   if (!userId || !topic || !syllabus) {
//     return res.status(400).json({ message: "userId, topic, and syllabus are required" });
//   }

//   try {

//     const prompt = `Generate 5 flashcards for the topic "${topic}" based on this syllabus:\n${syllabus}\nFormat as JSON array [{ "question": "...", "answer": "..." }]`;

//     const response = await axios.post(
//       "https://api.openai.com/v1/chat/completions",
//       {
//         model: "gpt-3.5-turbo",
//         messages: [
//           { role: "system", content: "You are a helpful study assistant." },
//           { role: "user", content: prompt }
//         ],
//         temperature: 0.7,
//       },
//       {
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
//         },
//       }
//     );

//     const aiOutput = response.data.choices[0].message.content;

//     let cards = [];
//     try {
//       cards = JSON.parse(aiOutput);
//     } catch (err) {
//       return res.status(500).json({
//         message: "AI response parsing failed",
//         aiOutput,
//         error: err.message
//       });
//     }

//     const flashcard = new Flashcard({ userId, topic, cards });
//     await flashcard.save();
//     res.status(201).json(flashcard);

//   } catch (err) {
//     console.error(err.response?.data || err.message);
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// });

// flashcardRoutes.get("/fetchslashcard", async (req, res) => {
//   const { userId, topic } = req.query;
//   if (!userId || !topic) return res.status(400).json({ message: "userId and topic are required" });

//   try {
//     const flashcards = await Flashcard.find({ userId, topic });
//     res.json(flashcards);
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// });

// flashcardRoutes.patch("/updateflashcards/:id", async (req, res) => {
//   const { id } = req.params;
//   const updates = req.body;

//   try {
//     const flashcard = await Flashcard.findByIdAndUpdate(id, updates, { new: true });
//     if (!flashcard) return res.status(404).json({ message: "Flashcard not found" });
//     res.json(flashcard);
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// });

// flashcardRoutes.delete("/deleteflashcards:id", async (req, res) => {
//   const { id } = req.params;

//   try {
//     const flashcard = await Flashcard.findByIdAndDelete(id);
//     if (!flashcard) return res.status(404).json({ message: "Flashcard not found" });
//     res.json({ message: "Flashcard deleted successfully" });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// })




const express = require("express");
const Flashcard = require("../models/Flashcard");

const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));

const flashcardRoutes = express.Router();

flashcardRoutes.post("/generateflashcard", async (req, res) => {
  const { userId, topic, syllabus } = req.body;

  if (!userId || !topic || !syllabus) {
    return res
      .status(400)
      .json({ message: "userId, topic, and syllabus are required" });
  }

  try {
    const prompt = `Generate 5 flashcards for the topic "${topic}" based on this syllabus:\n${syllabus}\nFormat as Q: ... A: ... pairs.`;

    const response = await fetch(
      "https://api-inference.huggingface.co/models/google/flan-t5-large",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ inputs: prompt }),
      }
    );

    const data = await response.json();

    const aiOutput =
      Array.isArray(data) && data[0]?.generated_text
        ? data[0].generated_text
        : data.generated_text || "";

    let cards = [];
    const matches = aiOutput.match(/Q:\s*(.*?)\s*A:\s*(.*?)(?=Q:|$)/gs);

    if (matches) {
      cards = matches.map((m) => {
        const parts = m.split(/A:/);
        const question =
          parts[0]?.replace(/Q:/, "").trim() || "Question not provided";
        const answer = parts[1]?.trim() || "Answer not provided"; 
        return { question, answer };
      });
    }

    if (cards.length === 0) {
      cards = [
        {
          question: "Flashcards not generated properly",
          answer: aiOutput || "No answer provided",
        },
      ];
    }

    const flashcard = new Flashcard({ userId, topic, cards });
    await flashcard.save();

    res.status(201).json(flashcard);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});
flashcardRoutes.get("/fetchflash/:userId", async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({ message: "userId is required in params" });
  }

  try {
    const flashcards = await Flashcard.find({ userId });
    res.json(flashcards);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});


flashcardRoutes.patch("/updateflashcards/:id", async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  try {
    const flashcard = await Flashcard.findByIdAndUpdate(id, updates, {
      new: true,
    });
    if (!flashcard)
      return res.status(404).json({ message: "Flashcard not found" });
    res.json(flashcard);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Delete flashcards
flashcardRoutes.delete("/deleteflashcards/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const flashcard = await Flashcard.findByIdAndDelete(id);
    if (!flashcard)
      return res.status(404).json({ message: "Flashcard not found" });
    res.json({ message: "Flashcard deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = flashcardRoutes;
