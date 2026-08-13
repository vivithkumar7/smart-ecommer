from django.contrib import admin
from django.urls import path

urlpatterns = [
    path("admin/", admin.site.urls),
]

admin.site.site_header = "Smart E-Commerce Platform"
admin.site.site_title = "Ecommerce Admin"
admin.site.index_title = "Administration & Analytics"
