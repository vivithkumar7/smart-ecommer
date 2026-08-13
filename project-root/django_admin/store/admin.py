from django.contrib import admin
from django.db.models import Sum, Count

from .models import Cart, Order, Product, User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "role", "provider", "is_active", "created_at")
    list_filter = ("role", "provider", "is_active")
    search_fields = ("name", "email")
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "price", "stock", "created_at")
    search_fields = ("name",)
    list_filter = ("created_at",)
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ("user", "product", "quantity", "created_at")
    search_fields = ("user__email", "product__name")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "total_amount", "status", "created_at")
    list_filter = ("status",)
    search_fields = ("user__email",)

    # simple analytics surfaced via change_list (visible at bottom of admin list)
    def changelist_view(self, request, extra_context=None):
        extra_context = extra_context or {}
        summary = Order.objects.aggregate(
            total_revenue=Sum("total_amount"), total_orders=Count("id")
        )
        extra_context["summary"] = summary
        return super().changelist_view(request, extra_context=extra_context)
