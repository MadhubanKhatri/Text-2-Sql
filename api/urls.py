from django.urls import path
from .views import FileContentView, GenerateSQLView

urlpatterns = [
    path('get_file_content/', FileContentView.as_view(), name='get_file_content'),
    path('generate/', GenerateSQLView.as_view(), name='generate_sql'),
]
