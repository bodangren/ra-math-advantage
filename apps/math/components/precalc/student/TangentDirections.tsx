type Point = { x: number; y: number };

function coordinates({ x, y }: Point) {
  return `(${x.toFixed(3)}, ${y.toFixed(3)})`;
}

// Both pointwise renderers set the tangent parallel to the chord between adjacent points.
export function TangentDirections({
  graph,
}: {
  graph: {
    graphPoints: readonly Point[];
    labeledPoints: readonly { label: string; pointIndex: number }[];
  };
}) {
  return (
    <div className="mt-4 text-sm">
      <p>
        Each tangent is parallel to the line through the two points for its label. Coordinates are
        rounded to three decimal places.
      </p>
      <ul aria-label="Tangent directions" className="mt-2 space-y-1">
        {graph.labeledPoints.map(({ label, pointIndex }) => (
          <li key={label}>
            {label} uses {coordinates(graph.graphPoints[pointIndex - 1]!)} and{" "}
            {coordinates(graph.graphPoints[pointIndex + 1]!)}.
          </li>
        ))}
      </ul>
    </div>
  );
}
