const express = require("express");
const Syllabus = require("../models/Syllabus"); 

const syllabusRouter = express.Router();

syllabusRouter.post("/create", async (req, res) => {
  try {
    const { subjectName, topics, deadline, priority } = req.body;

    const newSyllabus = await Syllabus.create({
      subjectName,
      topics,
      deadline,
      priority
    });

    res.status(201).json(newSyllabus);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

syllabusRouter.get("/getsyllabus", async (req, res) => {
  try {
    const syllabusList = await Syllabus.find();
    res.status(200).json(syllabusList);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

syllabusRouter.patch("/update/:id", async (req, res) => {
  try {
    const updated = await Syllabus.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Syllabus not found" });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

syllabusRouter.delete("/delete/:id", async (req, res) => {
  try {
    const deleted = await Syllabus.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Syllabus not found" });
    res.status(200).json({ message: "Syllabus deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = syllabusRouter;   
