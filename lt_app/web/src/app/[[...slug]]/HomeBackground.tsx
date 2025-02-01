'use client'
import React, { useEffect, useRef } from "react";
import * as d3 from "d3";

const BarChart = () => {
  const svgRef = useRef();

  useEffect(() => {
    const data = [12, 36, 25, 45, 60];

    const svg = d3.select(svgRef.current)
      .attr("width", window.innerWidth)
      .attr("height", window.innerHeight);

    svg.selectAll("rect")
      .data(data)
      .join("rect")
      .attr("x", (d, i) => i * 60)
      .attr("y", d => 200 - d * 3)
      .attr("width", 50)
      .attr("height", d => d * 3)
      .attr("fill", "teal");

  }, []);

  return <svg ref={svgRef}></svg>;
};

export default BarChart;