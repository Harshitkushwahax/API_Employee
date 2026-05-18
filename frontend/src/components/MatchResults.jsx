import React from "react";
import ScoreChart from "./ScoreChart";

function MatchResults({ results }) {
  return (
    <div className="card">
      <h2>Shortlisted Candidates</h2>

      <ScoreChart results={results} />

      {results.map((candidate, index) => (
        <div key={index} className="candidate">
          <h3>{candidate.name}</h3>

          <p>Match Score: {candidate.matchScore}%</p>

          <p>Rank: {candidate.rank}</p>

          <p>
            Matched Skills:{" "}
            {candidate.matchedSkills.join(", ")}
          </p>

          <hr />
        </div>
      ))}
    </div>
  );
}

export default MatchResults;