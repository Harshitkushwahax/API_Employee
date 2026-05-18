import React from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

function ScoreChart({ results }) {
  return (
    <BarChart width={600} height={300} data={results}>
      <CartesianGrid strokeDasharray="3 3" />

      <XAxis dataKey="name" />

      <YAxis />

      <Tooltip />

      <Bar dataKey="matchScore" />
    </BarChart>
  );
}

export default ScoreChart;