from django.views.generic import TemplateView

class ReactAppView(TemplateView):
    """
    Serves the built React app. The Dockerfile copies Vite `dist/` into
    /app/static/fe/, and this view simply redirects to that index.
    """
    template_name = "index.html"
