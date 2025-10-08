const fetch = require("node-fetch"); 

const HF_API_KEY = process.env.HF_API_KEY;

async function generateQuizQuestions(topic) {
  const model = "google/flan-t5-small";
  const prompt = `
Generate 5 multiple-choice questions on "${topic}".
Include 4 options for each question and mark the correct answer.
Return the response as a JSON array in the following format:
[
  {
    "question": "Your question here",
    "options": ["Option A","Option B","Option C","Option D"],
    "correctAnswer": "Option A"
  }
]
`;

  try {
    const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HF_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ inputs: prompt })
    });

    const result = await response.json();

    let text = "";
    if (Array.isArray(result) && result[0].generated_text) {
      text = result[0].generated_text;
    } else if (result.generated_text) {
      text = result.generated_text;
    } else {
      console.error("HF API error:", result);
      return [];
    }

    return JSON.parse(text);
  } catch (err) {
    console.error("Error generating quiz questions:", err);
    return [];
  }
}

module.exports = { generateQuizQuestions };
