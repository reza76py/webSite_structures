import type { ComputeResponse } from "../api/beam";

export default function ResultsCard({
  res,
  className = "",
}: { res: ComputeResponse; className?: string }) {
  return (
    <div className={`results ${className}`}>
      <div className="results-title">Results</div>
      <ul className="results-list">
        <li>RA = {res.reactions?.RA} {res.reactions?.units}</li>
        <li>RB = {res.reactions?.RB} {res.reactions?.units}</li>
        <li>Vmax = {res.vmax?.value} {res.vmax?.units}</li>
        <li>Mmax = {res.mmax?.value} {res.mmax?.units}</li>
        <li>Deflection = {res.deflection?.value} {res.deflection?.units}</li>
      </ul>
    </div>
  );
}
