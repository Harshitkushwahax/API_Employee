// index.js
// Candidate Profile Shortlisting System using Express + MongoDB + OpenRouter AI
const dns = require('dns').promises;   // or just require('dns') in older Node
dns.setServers(['8.8.8.8', '1.1.1.1']);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(cors());

/* =========================
   MongoDB Connection
========================= */
app.get('/', (req, res) => {
    res.send("Student API Running 🚀");
});
mongoose
  .connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/candidate_shortlisting"
  )
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

/* =========================
   Candidate Schema
========================= */

const CandidateSchema = new mongoose.Schema({
  name: String,
  email: String,
  skills: [String],
  experience: Number,
  bio: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Candidate = mongoose.model("Candidate", CandidateSchema);

/* =========================
   Utility Functions
========================= */

function calculateMatchScore(candidate, job) {
  const requiredSkills = job.requiredSkills.map((s) => s.toLowerCase());

  const candidateSkills = candidate.skills.map((s) => s.toLowerCase());

  const matchedSkills = candidateSkills.filter((skill) =>
    requiredSkills.includes(skill)
  );

  const skillScore =
    matchedSkills.length / requiredSkills.length;

  let experienceScore = 0;

  if (candidate.experience >= job.minExperience) {
    experienceScore = 1;
  } else {
    experienceScore =
      candidate.experience / job.minExperience;
  }

  const finalScore =
    skillScore * 0.7 + experienceScore * 0.3;

  let rank = "Low Match";

  if (finalScore >= 0.8) {
    rank = "High Match";
  } else if (finalScore >= 0.5) {
    rank = "Medium Match";
  }

  return {
    candidateId: candidate._id,
    name: candidate.name,
    email: candidate.email,
    skills: candidate.skills,
    experience: candidate.experience,
    matchedSkills,
    matchScore: (finalScore * 100).toFixed(2),
    rank,
  };
}

/* =========================
   Root Route
========================= */

app.get("/", (req, res) => {
  res.json({
    message: "Candidate Shortlisting API Running",
  });
});

/* =========================
   Candidate APIs
========================= */

/*
1. Add Candidate
POST /api/candidates
*/

app.post("/api/candidates", async (req, res) => {
  try {
    const { name, email, skills, experience, bio } = req.body;

    const candidate = new Candidate({
      name,
      email,
      skills,
      experience,
      bio,
    });

    await candidate.save();

    res.status(201).json({
      success: true,
      message: "Candidate Added Successfully",
      candidate,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/*
2. Get All Candidates
GET /api/candidates
*/

app.get("/api/candidates", async (req, res) => {
  try {
    const candidates = await Candidate.find();

    res.json({
      success: true,
      total: candidates.length,
      candidates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/* =========================
   Basic Candidate Matching
========================= */

/*
3. Shortlist Candidates
POST /api/match

Body:
{
  "requiredSkills": ["React", "Node.js"],
  "minExperience": 2
}
*/

app.post("/api/match", async (req, res) => {
  try {
    const { requiredSkills, minExperience } = req.body;

    const candidates = await Candidate.find();

    const shortlisted = candidates
      .map((candidate) =>
        calculateMatchScore(candidate, {
          requiredSkills,
          minExperience,
        })
      )
      .sort(
        (a, b) =>
          parseFloat(b.matchScore) -
          parseFloat(a.matchScore)
      );

    res.json({
      success: true,
      shortlisted,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/* =========================
   AI-Based Shortlisting
========================= */

/*
4. AI-Based Candidate Suggestion
POST /api/ai/shortlist

Body:
{
  "requiredSkills": ["React", "Node.js"],
  "minExperience": 2,
  "preferredSkills": ["MongoDB", "AWS"]
}
*/

app.post("/api/ai/shortlist", async (req, res) => {
  try {
    const {
      requiredSkills,
      minExperience,
      preferredSkills,
    } = req.body;

    const candidates = await Candidate.find();

    const formattedCandidates = candidates
      .map(
        (c, index) => `
${index + 1}. ${c.name}
Skills: ${c.skills.join(", ")}
Experience: ${c.experience} years
Bio: ${c.bio || "N/A"}
`
      )
      .join("\n");

    const prompt = `
Job Requirements:
Required Skills: ${requiredSkills.join(", ")}
Preferred Skills: ${preferredSkills?.join(", ") || "None"}
Minimum Experience: ${minExperience} years

Candidates:
${formattedCandidates}

Task:
1. Rank the candidates from best to worst.
2. Explain why each candidate is suitable.
3. Mention strengths and weaknesses.
4. Suggest top 3 candidates.
`;

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "openai/gpt-5.2",
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
        }),
      }
    );

    const data = await response.json();

    res.json({
      success: true,
      aiRecommendation:
        data.choices?.[0]?.message?.content ||
        "No AI response",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/* =========================
   Search Candidates
========================= */

/*
GET /api/search?skill=React
*/

app.get("/api/search", async (req, res) => {
  try {
    const { skill } = req.query;

    const candidates = await Candidate.find({
      skills: { $regex: skill, $options: "i" },
    });

    res.json({
      success: true,
      results: candidates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/* =========================
   Save Shortlisted Candidate
========================= */

const SavedSchema = new mongoose.Schema({
  candidateId: mongoose.Schema.Types.ObjectId,
  savedAt: {
    type: Date,
    default: Date.now,
  },
});

const SavedCandidate = mongoose.model(
  "SavedCandidate",
  SavedSchema
);

/*
POST /api/save/:id
*/

app.post("/api/save/:id", async (req, res) => {
  try {
    const saved = new SavedCandidate({
      candidateId: req.params.id,
    });

    await saved.save();

    res.json({
      success: true,
      message: "Candidate Saved",
      saved,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/* =========================
   AI Interview Questions
========================= */

/*
POST /api/ai/interview-questions

Body:
{
  "skills": ["React", "Node.js"]
}
*/

app.post("/api/ai/interview-questions", async (req, res) => {
  try {
    const { skills } = req.body;

    const prompt = `
Generate 10 technical interview questions for:
${skills.join(", ")}

Include:
- Beginner
- Intermediate
- Advanced
`;

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "openai/gpt-5.2",
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
        }),
      }
    );

    const data = await response.json();

    res.json({
      success: true,
      questions:
        data.choices?.[0]?.message?.content ||
        "No response",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/* =========================
   Server
========================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

/* =========================
   PACKAGE INSTALL COMMANDS
========================= */

/*
npm init -y

npm install express mongoose cors dotenv node-fetch

*/

/* =========================
   .env File
========================= */

/*
MONGO_URI=mongodb://127.0.0.1:27017/candidate_shortlisting

OPENROUTER_API_KEY=your_openrouter_api_key

PORT=5000
*/

/* =========================
   Sample Candidate JSON
========================= */

/*
{
  "name": "Rahul Sharma",
  "email": "rahul@gmail.com",
  "skills": ["React", "Node.js", "MongoDB"],
  "experience": 2,
  "bio": "Full Stack Developer with MERN stack experience"
}
*/

/* =========================
   Sample Match Request
========================= */

/*
{
  "requiredSkills": ["React", "Node.js"],
  "minExperience": 2,
  "preferredSkills": ["MongoDB", "AWS"]
}
*/