"""SMS মার্কেটিং (/staff/marketing/)। পাঠানোর আগে একবার দেখিয়ে নেয় কতজন, কয়টি SMS।"""
from django.contrib import messages
from django.core.paginator import Paginator
from django.db.models import Sum
from django.shortcuts import redirect, render

from accounts.permissions import MARKETING_ROLES
from core.http import get_by_id
from finance.forms import DateRangeForm
from staff.decorators import roles_required

from .forms import DraftForm, SMSForm
from .models import SMSDraft, SMSLog
from .services import customer_numbers, estimate, parse_numbers, send_campaign


@roles_required(MARKETING_ROLES)
def sms(request):
    initial = {}
    source = request.GET.get("source")
    rng = DateRangeForm(request.GET if source == "orders" else None)
    if source in ("accounts", "orders"):
        start, end = rng.dates()
        initial["numbers"] = "\n".join(customer_numbers(source, start, end))
        messages.info(request, f"{len(initial['numbers'].split()) if initial['numbers'] else 0}টি নম্বর বসানো হয়েছে।")

    form = SMSForm(request.POST or None, initial=initial)
    preview = None
    if request.method == "POST" and form.is_valid():
        d = form.cleaned_data
        valid, invalid, dups = parse_numbers(d["numbers"])
        if not valid:
            form.add_error("numbers", "একটিও সঠিক নম্বর পাওয়া যায়নি।")
        elif request.POST.get("confirm") == "1":
            ok, failed = send_campaign(valid, d["message"], request.user, d["note"])
            if failed:
                messages.error(request, f"{ok}টি নম্বরে গেছে, {failed}টিতে যায়নি। ইতিহাসে বিস্তারিত দেখুন।")
            else:
                messages.success(request, f"{ok}টি নম্বরে SMS পাঠানো হয়েছে।")
            return redirect("marketing:history")
        else:
            preview = {"valid": valid, "invalid": invalid, "duplicates": dups, **estimate(valid, d["message"])}
    return render(request, "marketing/sms.html", {
        "form": form, "preview": preview, "range_form": rng,
        "drafts": {str(dr.pk): dr.message for dr in SMSDraft.objects.all()},
    })


@roles_required(MARKETING_ROLES)
def drafts(request):
    form = DraftForm(request.POST or None)
    if request.method == "POST":
        if request.POST.get("action") == "delete":
            get_by_id(SMSDraft, request.POST.get("id")).delete()
            messages.success(request, "খসড়া মুছে ফেলা হয়েছে।")
            return redirect("marketing:drafts")
        if form.is_valid():
            form.instance.created_by = form.instance.updated_by = request.user
            form.save()
            messages.success(request, "খসড়া যোগ হয়েছে।")
            return redirect("marketing:drafts")
    return render(request, "marketing/drafts.html", {"form": form, "items": SMSDraft.objects.order_by("-updated_at")})


@roles_required(MARKETING_ROLES)
def history(request):
    qs = SMSLog.objects.select_related("created_by")
    totals = qs.filter(is_success=True).aggregate(n=Sum("total_numbers"), sms=Sum("sms_count"))
    return render(request, "marketing/history.html", {
        "page_obj": Paginator(qs, 50).get_page(request.GET.get("page")), "querystring": "", "totals": totals})
