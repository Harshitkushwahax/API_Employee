import React, { useEffect, useState } from "react";
import API from "../services/api";

function CandidateList() {
  const [candidates, setCandidates] = useState([]);

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      const res = await API.get("/candidates");
      setCandidates(res.data.candidates);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="card">
      <h2>All Candidates</h2>

      {candidates.map((candidate) => (
        <div key={candidate._id} className="candidate">
          <h3>{candidate.name}</h3>

          <p>Email: {candidate.email}</p>

          <p>Skills: {candidate.skills.join(", ")}</p>

          <p>Experience: {candidate.experience} years</p>

          <hr />
        </div>
      ))}
    </div>
  );
}

export default CandidateList;