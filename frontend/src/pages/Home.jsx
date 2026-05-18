import React, { useState } from "react";
import CandidateForm from "../components/CandidateForm";
import CandidateList from "../components/CandidateList";
import MatchForm from "../components/MatchForm";
import MatchResults from "../components/MatchResults";

function Home() {
  const [results, setResults] = useState([]);

  return (
    <div className="container">
      <h1>Candidate Shortlisting System</h1>

      <CandidateForm />

      <CandidateList />

      <MatchForm setResults={setResults} />

      <MatchResults results={results} />
    </div>
  );
}

export default Home;