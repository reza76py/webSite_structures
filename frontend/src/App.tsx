import { useState } from "react";
import { computeSSUDL, saveSSUDL, type ComputeResponse } from "./api/beam";
import Field from "./components/Field";
import ResultsCard from "./components/ResultsCard";
import BeamViz from "./components/visualisation/BeamViz";

export default function App() {
  // Defaults
  const [L, setL] = useState<number>(4);      // m
  const [w, setW] = useState<number>(5);      // kN/m
  const [E, setE] = useState<number>(200);    // GPa
  const [I, setI] = useState<number>(8e8);    // mm^4

  const [res, setRes] = useState<ComputeResponse | null>(null);
  const [err, setErr] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);

  async function onCompute() {
    try {
      setBusy(true); setErr("");
      const data = await computeSSUDL({ L, w, E, I });
      setRes(data);
    } catch (e: any) {
      setErr(e.message ?? String(e));
      setRes(null);
    } finally { setBusy(false); }
  }

  async function onSave() {
    try {
      setBusy(true); setErr("");
      const data = await saveSSUDL({ L, w, E, I /*, project_id */ });
      setRes(data);
    } catch (e: any) {
      setErr(e.message ?? String(e));
      setRes(null);
    } finally { setBusy(false); }
  }

  return (
    <div className="page">
      <div className="card max-w-3xl mx-auto">
        <h1 className="title">Simply Supported Beam — UDL</h1>

        <div className="form-grid">
          <Field label="L (m)"   value={L} step={0.01} onChange={setL} />
          <Field label="w (kN/m)" value={w} step={0.01} onChange={setW} />
          <Field label="E (GPa)"  value={E} step={0.1}  onChange={setE} />
          <Field label="I (mm⁴)"  value={I} step={1}    onChange={setI} />
        </div>

        <div className="flex gap-3 mt-4">
          <button className="btn-primary" onClick={onCompute} disabled={busy}>
            {busy ? "Computing..." : "Compute"}
          </button>
          <button className="btn-success" onClick={onSave} disabled={busy}>
            {busy ? "Saving..." : "Save"}
          </button>
        </div>

        {err && <div className="error mt-2">{err}</div>}

        {res && <ResultsCard res={res} className="mt-4" />}
      </div>
      <BeamViz L={L} w={w} />
    </div>
  );
}
