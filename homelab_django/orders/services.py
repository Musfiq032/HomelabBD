"""অর্ডার তৈরির মূল কাজ। ভিউ থেকে আলাদা রাখা হয়েছে, যাতে পরে স্টাফ প্যানেলের ফোন-কলের অর্ডারও
এই একই ফাংশন ব্যবহার করতে পারে (পুরনো order.service.ts-এর মতো)।"""
import logging

from django.db import transaction
from django.db.models import F

from catalog.models import Package, Service
from core.models import Notification
from core.sms import send_sms

from .models import CouponUsage, Order, OrderItem

logger = logging.getLogger(__name__)


def build_summary(lab, services, package=None, collection_charge=0, material_cost=0):
    """স্টাফের ফোন-কলের অর্ডারের জন্য কার্টের মতো একই আকারের হিসাব বানায়।"""
    from decimal import Decimal

    from catalog.models import LabPrice

    if package:
        # প্যাকেজের টেস্ট আলাদা করেও টিক দেওয়া থাকলে দাম দুবার ধরা হবে না
        in_package = set(package.services.values_list("pk", flat=True))
        services = [s for s in services if s.pk not in in_package]
    prices = {p.service_id: p for p in LabPrice.objects.filter(lab=lab, service__in=services)}
    lines, missing = [], []
    for s in services:
        if s.pk in prices:
            lines.append({"service": s, "price": prices[s.pk].price, "b2b": prices[s.pk].b2b_price})
        else:
            missing.append(s)
    package_lines = []
    if package:
        pp = {p.service_id: p for p in LabPrice.objects.filter(lab=package.lab, service__in=package.services.all())}
        package_lines = [{"service": s, "price": pp[s.pk].price, "b2b": pp[s.pk].b2b_price}
                         for s in package.services.all() if s.pk in pp]
    return {
        "lab": lab, "package": package, "lines": lines, "package_lines": package_lines, "missing": missing,
        "subtotal": sum((l["price"] for l in lines + package_lines), Decimal("0")),
        "package_discount": (package.regular_price - package.price) if package else Decimal("0"),
        "collection_charge": Decimal(collection_charge or 0), "material_cost": Decimal(material_cost or 0),
    }


@transaction.atomic
def create_order_from_cart(*, form, summary, user, coupon=None, coupon_discount=0, source=Order.Source.ONLINE):
    order = form.save(commit=False)
    order.source = source
    order.lab = summary["lab"]
    order.package = summary["package"]
    order.type = Order.Type.PACKAGE if summary["package"] else Order.Type.REGULAR
    order.customer = user if user and user.is_authenticated else None
    order.district = order.thana.district if order.thana else None
    order.collection_charge = summary["collection_charge"]
    order.material_cost = summary["material_cost"]
    order.discount_amount = summary["package_discount"] + coupon_discount
    order.coupon = coupon
    order.created_by = order.created_by or order.customer
    order.save()

    for line in summary["package_lines"] + summary["lines"]:
        OrderItem.objects.create(order=order, service=line["service"], price=line["price"], b2b_price=line["b2b"],
                                 created_by=order.created_by)
    order.recalculate()
    if order.subtotal:
        order.discount_percent = round(order.discount_amount * 100 / order.subtotal, 2)
    order.save()

    if coupon:
        CouponUsage.objects.create(coupon=coupon, user=order.customer, order=order)
    Service.objects.filter(pk__in=[l["service"].pk for l in summary["lines"]]).update(book_count=F("book_count") + 1)
    if summary["package"]:
        Package.objects.filter(pk=summary["package"].pk).update(book_count=F("book_count") + 1)

    if source == Order.Source.ONLINE:
        Notification.objects.create(
            message=f"নতুন অর্ডার #{order.order_id}: {order.patient_name}, ৳{order.total:.0f}",
            link=f"/staff/orders/{order.order_id}/", audience=Notification.Audience.ADMIN)

    transaction.on_commit(lambda: send_sms(
        order.contact_no,
        f"Homelab BD: Your order #{order.order_id} is received. Total Tk {order.total:.0f}. "
        f"We will call you to confirm. Hotline 01337460997"))
    return order
