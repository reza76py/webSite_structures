import React from "react";

type Props = {
  label: string;
  value: number;
  step?: number;
  onChange: (n: number) => void;
};

export default function Field({ label, value, step = 0.01, onChange }: Props) {
  return (
    <label className="flex flex-col gap-1">
      <span className="field-label">{label}</span>
      <input
        className="input"
        type="number"
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
