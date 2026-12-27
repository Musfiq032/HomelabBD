from django.contrib import admin
from django.utils.html import format_html


def tag(field, title, css):
    """তালিকায় কোনো অবস্থা স্টাফ প্যানেলের মতো রঙিন ট্যাগে দেখায়। রঙ staff.css ও office.css-এ, যেমন .status-pending।"""

    @admin.display(description=title, ordering=field)
    def show(self, obj):
        return format_html('<span class="tag {}-{}">{}</span>', css, getattr(obj, field), getattr(obj, f"get_{field}_display")())
    return show


class AuditAdmin(admin.ModelAdmin):
    """সেভ করার সময় কে তৈরি/আপডেট করল সেটা নিজে থেকে বসিয়ে দেয়।"""

    readonly_fields = ("created_at", "updated_at", "maker", "changer")
    exclude = ("created_by", "updated_by")  # হাতে বদলানো যায় না, নিচের দুটি নাম শুধু দেখায়
    status_tag = tag("status", "অবস্থা", "status")

    @admin.display(description="কে তৈরি করেছেন")
    def maker(self, obj):
        return obj.created_by or "-"

    @admin.display(description="শেষে কে বদলেছেন")
    def changer(self, obj):
        return obj.updated_by or "-"

    def save_model(self, request, obj, form, change):
        if not change and hasattr(obj, "created_by_id"):
            obj.created_by = request.user
        if hasattr(obj, "updated_by_id"):
            obj.updated_by = request.user
        super().save_model(request, obj, form, change)

    def save_formset(self, request, form, formset, change):
        for obj in formset.save(commit=False):
            if not obj.pk and hasattr(obj, "created_by_id"):
                obj.created_by = request.user
            if hasattr(obj, "updated_by_id"):
                obj.updated_by = request.user
            obj.save()
        formset.save_m2m()
        for obj in formset.deleted_objects:
            obj.delete()
