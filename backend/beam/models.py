from django.db import models


class Project(models.Model):
    name = models.CharField(max_length=200, unique=True)
    description = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.name


class SSUDLInput(models.Model):
    """
    Simply Supported beam with full-span UDL (V0 scope).
    Units by convention:
      - L_m: metres (m)
      - w_kNpm: kN/m
      - E_GPa: GPa
      - I_mm4: mm^4
    """
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="ssudl_inputs", null=True, blank=True)

    L_m = models.FloatField()        # span (m)
    w_kNpm = models.FloatField()     # uniform load (kN/m)
    E_GPa = models.FloatField()      # elastic modulus (GPa)
    I_mm4 = models.FloatField()      # second moment of area (mm^4)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"SS-UDL Input (L={self.L_m} m, w={self.w_kNpm} kN/m)"


class SSUDLResult(models.Model):
    """
    Results tied 1:1 to an input. Values stored in user-facing units for convenience:
      - RA_kN, RB_kN
      - Vmax_kN
      - Mmax_kNm
      - deflection_mm (midspan)
    """
    input = models.OneToOneField(SSUDLInput, on_delete=models.CASCADE, related_name="result")

    RA_kN = models.FloatField()
    RB_kN = models.FloatField()
    Vmax_kN = models.FloatField()
    Mmax_kNm = models.FloatField()
    deflection_mm = models.FloatField()

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Result for input #{self.input_id}: Mmax={self.Mmax_kNm} kN·m"
