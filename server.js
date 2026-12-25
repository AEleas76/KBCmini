const express = require("express");
const app = express();
app.use(express.static("public"));

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const CATS = ["GK", "Sports", "Mathematics", "Politics", "Science"];

const schema = {
  type: "ARRAY",
  items: {
    type: "OBJECT",
    properties: {
      category: { type: "STRING", enum: CATS },
      difficulty: { type: "INTEGER" },
      question: { type: "STRING" },
      options: { type: "ARRAY", items: { type: "STRING" } },
      answer: { type: "INTEGER" }
    },
    required: ["category", "difficulty", "question", "options", "answer"]
  }
};

app.get("/api/questions", async (req, res) => {
  const prompt = `Write 25 quiz questions for an Indian "Kaun Banega Crorepati" game:
exactly one for each category (${CATS.join(", ")}) at each difficulty 1 (very easy) to 5 (very hard).
Each has 4 distinct options and exactly one correct one; "answer" is its position, 1 to 4.
Use only well-established facts, nothing that changes over time. Random seed: ${Math.random()}`;

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", responseSchema: schema }
        }),
        signal: AbortSignal.timeout(60000)
      }
    );
    if (!r.ok) throw new Error(`Gemini ${r.status}: ${await r.text()}`);
    const data = await r.json();
    const list = JSON.parse(data.candidates[0].content.parts.map(p => p.text || "").join(""));

    // Never trust model output: check it before the game uses it
    const valid = list.filter(q =>
      CATS.includes(q.category) && q.question &&
      q.options?.length === 4 && new Set(q.options).size === 4 &&
      [1, 2, 3, 4].includes(q.answer));
    const complete = [1, 2, 3, 4, 5].every(d => valid.filter(q => q.difficulty === d).length === 5);
    if (valid.length !== 25 || !complete) throw new Error("Incomplete question set");

    // Same array format as your Python question bank, with options shuffled
    res.json(valid.map(q => {
      const correct = q.options[q.answer - 1];
      const opts = [...q.options].sort(() => Math.random() - 0.5);
      return [q.category, q.difficulty, q.question, opts, opts.indexOf(correct) + 1];
    }));
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ error: "Could not generate questions" });
  }
});

app.listen(3000, () => console.log("Open http://localhost:3000"));
