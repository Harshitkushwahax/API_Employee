import React, { useState } from "react";
import API from "../services/api";

function MatchForm({ setResults }) {
  const [job, setJob] = useState({
    requiredSkills: "",
    minExperience: "",
  });

  const handleChange = (e) => {
    setJob({
      ...job,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/match", {
        requiredSkills: job.requiredSkills.split(","),
        minExperience: Number(job.minExperience),
      });

      setResults(res.data.shortlisted);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="card">
      <h2>Job Matching</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="requiredSkills"
          placeholder="Required Skills"
          value={job.requiredSkills}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="minExperience"
          placeholder="Minimum Experience"
          value={job.minExperience}
          onChange={handleChange}
          required
        />

        <button type="submit">
          Shortlist Candidates
        </button>
      </form>
    </div>
  );
}

export default MatchForm;
const aiShortlist = async () => {
  const res = await API.post("/ai/shortlist", {
    requiredSkills: job.requiredSkills.split(","),
    minExperience: Number(job.minExperience),
  });

  alert(res.data.aiRecommendation);
};
<button type="button" onClick={aiShortlist}>
  AI Shortlist
</button>