import { api } from "./axios";

export type ComputeResponse = {
  reactions?: { RA: number; RB: number; units: string };
  vmax?: { value: number; units: string };
  mmax?: { value: number; units: string };
  deflection?: { value: number; units: string };
};

type BodyUI = { L: number; w: number; E: number; I: number };

const mapToBackend = (b: BodyUI) => ({
  L_m: b.L, w_kNpm: b.w, E_GPa: b.E, I_mm4: b.I,
});

export async function computeSSUDL(body: BodyUI) {
  const { data } = await api.post<ComputeResponse>("/api/ss-udl/compute/", mapToBackend(body));
  return data;
}
export async function saveSSUDL(body: BodyUI & { project_id?: number }) {
  const payload: any = mapToBackend(body);
  if (body.project_id) payload.project = body.project_id;
  const { data } = await api.post("/api/ss-udl/save/", payload);
  const res: ComputeResponse = data?.result ? {
    reactions: { RA: data.result.RA_kN, RB: data.result.RB_kN, units: "kN" },
    vmax: { value: data.result.Vmax_kN, units: "kN" },
    mmax: { value: data.result.Mmax_kNm, units: "kN·m" },
    deflection: { value: data.result.deflection_mm, units: "mm" },
  } : data;
  return res;
}
