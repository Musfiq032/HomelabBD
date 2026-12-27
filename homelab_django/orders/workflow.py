"""স্টাফরা অর্ডারে যা যা করেন, তার নিয়মগুলো এক জায়গায়।

ভিউ শুধু ফর্ম নেয় আর এই ফাংশনগুলো ডাকে। নিয়ম বদলাতে হলে এই ফাইলটাই দেখবেন।
"""
from decimal import Decimal

from django.db import transaction
from django.utils import timezone

from core.models import Notification
from core.sms import send_sms

from .models import Order, OrderItem, OrderStatus, Payment, ProviderAssignment, Refund


class WorkflowError(Exception):
    pass


def _touch(order, user):
    order.updated_by = user
    order.recalculate()
    order.save()


@transaction.atomic
def set_status(order, status, user, note=""):
    if order.status == OrderStatus.CANCELED:
        raise WorkflowError("বাতিল অর্ডারের অবস্থা বদলানো যায় না।")
    order.status = status
    if note:
        order.note = (order.note + "\n" if order.note else "") + note
    order.items.exclude(status=OrderStatus.CANCELED).update(status=status)
    _touch(order, user)
    return order


@transaction.atomic
def cancel_order(order, user, reason):
    order.status = OrderStatus.CANCELED
    order.note = (order.note + "\n" if order.note else "") + f"বাতিলের কারণ: {reason}"
    order.items.update(status=OrderStatus.CANCELED, report_status=OrderItem.ReportStatus.CANCELED)
    order.assignments.filter(status__in=[ProviderAssignment.Status.PENDING, ProviderAssignment.Status.CONFIRMED]
                             ).update(status=ProviderAssignment.Status.CANCELED, canceled_by=user,
                                      cancellation_reason=reason)
    _touch(order, user)
    return order


@transaction.atomic
def add_payment(order, user, amount, method, extra_discount=Decimal("0"), note=""):
    """টাকা জমা। extra_discount দিলে বকেয়া থেকে ছাড় হিসেবে কাটে (পুরনো 'discount-paid')।"""
    amount = Decimal(amount or 0)
    extra_discount = Decimal(extra_discount or 0)
    if order.status == OrderStatus.CANCELED:
        raise WorkflowError("বাতিল অর্ডারে পেমেন্ট নেওয়া যায় না।")
    if amount <= 0 and extra_discount <= 0:
        raise WorkflowError("টাকার পরিমাণ দিন।")
    if amount + extra_discount > order.due:
        raise WorkflowError(f"বকেয়া ৳{order.due:.0f}, এর বেশি নেওয়া যাবে না।")
    if extra_discount:
        order.discount_amount += extra_discount
    payment = None
    if amount:
        payment = Payment.objects.create(
            order=order, amount=amount, method=method, discount_amount=extra_discount,
            type=Payment.Type.DUE if order.payments.exists() else Payment.Type.NEW,
            note=note, created_by=user, updated_by=user)
    _touch(order, user)
    if extra_discount and order.due == 0:
        order.payment_status = Order.PaymentStatus.DISCOUNT_PAID
        order.save(update_fields=["payment_status"])
    return payment


@transaction.atomic
def add_refund(order, user, amount, method, note=""):
    amount = Decimal(amount or 0)
    if amount <= 0:
        raise WorkflowError("টাকার পরিমাণ দিন।")
    if amount > order.received_amount - order.refund_amount:
        raise WorkflowError("জমার চেয়ে বেশি রিফান্ড দেওয়া যায় না।")
    refund = Refund.objects.create(order=order, amount=amount, method=method, note=note,
                                   created_by=user, updated_by=user)
    order.refund_approved_by = user
    _touch(order, user)
    return refund


@transaction.atomic
def assign_provider(order, user, provider, date, time_slot, amount=0):
    if order.status == OrderStatus.CANCELED:
        raise WorkflowError("বাতিল অর্ডারে সংগ্রহকারী দেওয়া যায় না।")
    # আগের চলমান অ্যাসাইনমেন্ট থাকলে বাতিল (একই অর্ডারে একসাথে একজনই)
    order.assignments.filter(status__in=[ProviderAssignment.Status.PENDING, ProviderAssignment.Status.CONFIRMED]
                             ).update(status=ProviderAssignment.Status.CANCELED, canceled_by=user,
                                      cancellation_reason="নতুন সংগ্রহকারী দেওয়া হয়েছে")
    a = ProviderAssignment.objects.create(order=order, provider=provider, scheduled_date=date, time_slot=time_slot,
                                          amount=amount or 0, created_by=user, updated_by=user)
    if order.status in (OrderStatus.PENDING, OrderStatus.CONFIRMED):
        order.status = OrderStatus.ASSIGNED
        order.items.exclude(status=OrderStatus.CANCELED).update(status=OrderStatus.ASSIGNED)
    _touch(order, user)
    Notification.objects.create(
        message=f"আপনাকে অর্ডার #{order.order_id} দেওয়া হয়েছে: {date:%d-%m-%Y}, {a.get_time_slot_display()}",
        link="/staff/my-collections/", audience=Notification.Audience.USER, user=provider)
    transaction.on_commit(lambda: provider.phone and send_sms(
        provider.phone, f"Homelab BD: New collection #{order.order_id}, {order.patient_name}, {order.contact_no}, "
                        f"{date:%d-%m-%Y} {time_slot}. {order.address}"))
    return a


@transaction.atomic
def complete_assignment(assignment, user):
    """সংগ্রহকারী স্যাম্পল নিয়ে এলে। অর্ডার 'স্যাম্পল সংগৃহীত' হয়।"""
    if assignment.status in (ProviderAssignment.Status.COMPLETED, ProviderAssignment.Status.CANCELED):
        raise WorkflowError("এই কাজ আগেই শেষ বা বাতিল।")
    assignment.status = ProviderAssignment.Status.COMPLETED
    assignment.completed_at = timezone.now()
    assignment.updated_by = user
    assignment.save()
    order = assignment.order
    if order.status in (OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.ASSIGNED):
        order.status = OrderStatus.COLLECTED
        order.items.exclude(status=OrderStatus.CANCELED).update(status=OrderStatus.COLLECTED)
    _touch(order, user)
    return assignment


@transaction.atomic
def pay_provider(assignments, user):
    now = timezone.now()
    return assignments.filter(status=ProviderAssignment.Status.COMPLETED, is_paid=False).update(
        is_paid=True, paid_at=now, paid_by=user)
