from django.urls import path
from .views import (
    SSUDLComputeView,
    SSUDLSaveView,
    ProjectListCreateView,
)

app_name = "beam"

urlpatterns = [
    path("ss-udl/compute/", SSUDLComputeView.as_view(), name="ss_udl_compute"),
    path("ss-udl/save/", SSUDLSaveView.as_view(), name="ss_udl_save"),
    path("projects/", ProjectListCreateView.as_view(), name="projects_list_create"),
]

