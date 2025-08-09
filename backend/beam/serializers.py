from rest_framework import serializers
from .models import Project, SSUDLInput, SSUDLResult


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ["id", "name", "description", "created_at"]


class SSUDLInputSerializer(serializers.ModelSerializer):
    class Meta:
        model = SSUDLInput
        fields = ["id", "project", "L_m", "w_kNpm", "E_GPa", "I_mm4", "created_at"]

    def validate(self, data):
        # Ensure all numeric fields are positive
        for field in ["L_m", "w_kNpm", "E_GPa", "I_mm4"]:
            if data.get(field) is None or data[field] <= 0:
                raise serializers.ValidationError({field: "Must be a positive number"})
        return data


class SSUDLResultSerializer(serializers.ModelSerializer):
    input = SSUDLInputSerializer(read_only=True)

    class Meta:
        model = SSUDLResult
        fields = [
            "id", "input",
            "RA_kN", "RB_kN", "Vmax_kN", "Mmax_kNm", "deflection_mm",
            "created_at"
        ]
