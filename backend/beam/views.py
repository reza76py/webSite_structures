from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .models import Project, SSUDLInput, SSUDLResult
from .serializers import (
    ProjectSerializer,
    SSUDLInputSerializer,
    SSUDLResultSerializer,
)

# --- Physics (kept here for V0 to avoid extra files) ---
def compute_ss_udl(L_m: float, w_kNpm: float, E_GPa: float, I_mm4: float):
    """
    Simply supported beam with full-span UDL.
    Returns values in user-friendly units (kN, kN·m, mm).
    """
    kN_to_N = 1000.0
    GPa_to_Pa = 1e9
    mm4_to_m4 = 1e-12

    w = w_kNpm * kN_to_N      # N/m
    E = E_GPa * GPa_to_Pa     # Pa
    I = I_mm4 * mm4_to_m4     # m^4

    RA_N = RB_N = w * L_m / 2.0
    Vmax_N = w * L_m / 2.0
    Mmax_Nm = w * (L_m ** 2) / 8.0
    delta_m = (5.0 * w * (L_m ** 4)) / (384.0 * E * I)

    return {
        "RA_kN": RA_N / 1000.0,
        "RB_kN": RB_N / 1000.0,
        "Vmax_kN": Vmax_N / 1000.0,
        "Mmax_kNm": Mmax_Nm / 1000.0,
        "deflection_mm": delta_m * 1000.0,
    }


# --- Views ---

class SSUDLComputeView(APIView):
    """
    POST /api/ss-udl/compute/
    Body: { L_m, w_kNpm, E_GPa, I_mm4 }
    """
    def post(self, request):
        try:
            L = float(request.data.get("L_m"))
            w = float(request.data.get("w_kNpm"))
            E = float(request.data.get("E_GPa"))
            I = float(request.data.get("I_mm4"))
        except (TypeError, ValueError):
            return Response({"error": "All inputs must be numeric."}, status=status.HTTP_400_BAD_REQUEST)

        if min(L, w, E, I) <= 0:
            return Response({"error": "All inputs must be > 0."}, status=status.HTTP_400_BAD_REQUEST)

        out = compute_ss_udl(L, w, E, I)
        return Response({
            "reactions": {"RA": round(out["RA_kN"], 4), "RB": round(out["RB_kN"], 4), "units": "kN"},
            "vmax": {"value": round(out["Vmax_kN"], 4), "units": "kN"},
            "mmax": {"value": round(out["Mmax_kNm"], 4), "units": "kN·m"},
            "deflection": {"value": round(out["deflection_mm"], 4), "units": "mm"},
            "echo": {"L_m": L, "w_kNpm": w, "E_GPa": E, "I_mm4": I},
        })


class SSUDLSaveView(APIView):
    """
    POST /api/ss-udl/save/
    Body: { project (optional id), L_m, w_kNpm, E_GPa, I_mm4 }
    Creates SSUDLInput and SSUDLResult rows.
    """
    def post(self, request):
        # Validate & (optionally) link to project
        serializer = SSUDLInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        input_obj = serializer.save()  # creates SSUDLInput

        # Compute results
        L = serializer.validated_data["L_m"]
        w = serializer.validated_data["w_kNpm"]
        E = serializer.validated_data["E_GPa"]
        I = serializer.validated_data["I_mm4"]
        out = compute_ss_udl(L, w, E, I)

        result = SSUDLResult.objects.create(
            input=input_obj,
            RA_kN=out["RA_kN"],
            RB_kN=out["RB_kN"],
            Vmax_kN=out["Vmax_kN"],
            Mmax_kNm=out["Mmax_kNm"],
            deflection_mm=out["deflection_mm"],
        )

        return Response({
            "input": SSUDLInputSerializer(input_obj).data,
            "result": SSUDLResultSerializer(result).data,
        }, status=status.HTTP_201_CREATED)


class ProjectListCreateView(APIView):
    """
    GET /api/projects/  -> list
    POST /api/projects/ -> create {name, description?}
    """
    def get(self, request):
        qs = Project.objects.all().order_by("-created_at")
        return Response(ProjectSerializer(qs, many=True).data)

    def post(self, request):
        s = ProjectSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        obj = s.save()
        return Response(ProjectSerializer(obj).data, status=status.HTTP_201_CREATED)
