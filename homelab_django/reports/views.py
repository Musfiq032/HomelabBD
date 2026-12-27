"""ব্যক্তিগত ফাইল দেখানো। ফাইলগুলো PRIVATE_MEDIA_ROOT-এ থাকে, তাই সরাসরি লিংকে খোলে না;
এখানে আগে দেখা হয় কে চাইছেন, তারপর ফাইল দেওয়া হয়।"""
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404

from accounts.permissions import ORDER_VIEW_ROLES
from core.uploads import TYPES, extension
from orders.models import Prescription
from orders.views import _can_view
from staff.decorators import roles_required

from .models import Report


def _serve(field, download_name):
    try:
        fh = field.open("rb")
    except (FileNotFoundError, ValueError):
        raise Http404
    # PDF/ছবি ব্রাউজারে খুলবে; চাইলে সেখান থেকে ডাউনলোড করা যায়। অন্য কিছু (যেমন .html) শুধু ডাউনলোড হয়
    ctype = TYPES.get(extension(field.name))
    resp = FileResponse(fh, content_type=ctype or "application/octet-stream", as_attachment=not ctype,
                        filename=download_name)
    resp["X-Content-Type-Options"] = "nosniff"
    resp["Cache-Control"] = "private, no-store"
    return resp


def report_file(request, pk):
    """অর্ডার দেখার অনুমতি থাকা স্টাফ, অর্ডারের গ্রাহক, অথবা যিনি অর্ডার আইডি + মোবাইল দিয়ে ট্র্যাক করেছেন।"""
    report = get_object_or_404(Report.objects.select_related("order"), pk=pk)
    if not _can_view(request, report.order) or not report.available:
        raise Http404
    ext = report.filename.rsplit(".", 1)[-1] if "." in report.filename else "pdf"
    return _serve(report.file, f"Homelab-report-{report.order.order_id}-{report.pk}.{ext}")


@roles_required(ORDER_VIEW_ROLES)
def prescription_file(request, pk):
    p = get_object_or_404(Prescription, pk=pk)
    if not p.image:
        raise Http404
    return _serve(p.image, p.image.name.rsplit("/", 1)[-1])
