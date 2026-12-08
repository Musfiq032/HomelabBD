"""ল্যাব বিল ও কমিশনের নিয়ম (পুরনো hospitalBill ও commissionReceived সার্ভিস)।"""
from decimal import Decimal

from django.db import transaction
from django.db.models import Sum

from orders.models import Order, OrderStatus
from orders.workflow import WorkflowError

from .models import CommissionReceived, LabBill


def lab_cost(order):
    """এই অর্ডারের জন্য ল্যাবকে কত দিতে হবে (বাতিল নয় এমন টেস্টের B2B দামের যোগফল)।"""
    return order.items.exclude(status=OrderStatus.CANCELED).aggregate(t=Sum("b2b_price"))["t"] or Decimal("0")


@transaction.atomic
def pay_lab_bill(order, user, amount, note=""):
    order = Order.objects.select_for_update().get(pk=order.pk)
    if order.lab_bill_status == Order.PaidUnpaid.PAID:
        raise WorkflowError(f"#{order.order_id}-এর ল্যাব বিল আগেই দেওয়া হয়েছে।")
    if order.status == OrderStatus.CANCELED:
        raise WorkflowError("বাতিল অর্ডারের ল্যাব বিল দেওয়া যায় না।")
    bill = LabBill.objects.create(lab=order.lab, order=order, amount=amount, note=note, created_by=user,
                                  updated_by=user)
    Order.objects.filter(pk=order.pk).update(lab_bill_status=Order.PaidUnpaid.PAID)
    return bill


@transaction.atomic
def undo_lab_bill(bill):
    """ভুল করে দিলে: বিল মুছে অর্ডার আবার 'অপরিশোধিত'।"""
    Order.objects.filter(pk=bill.order_id).update(lab_bill_status=Order.PaidUnpaid.UNPAID)
    bill.delete()


@transaction.atomic
def record_commission(order, user, amount, note=""):
    order = Order.objects.select_for_update().get(pk=order.pk)
    if order.commission_status == Order.PaidUnpaid.PAID:
        raise WorkflowError(f"#{order.order_id}-এর কমিশন আগেই নেওয়া হয়েছে।")
    c = CommissionReceived.objects.create(lab=order.lab, order=order, amount=amount, note=note, created_by=user,
                                          updated_by=user)
    Order.objects.filter(pk=order.pk).update(commission_status=Order.PaidUnpaid.PAID)
    return c


@transaction.atomic
def undo_commission(commission):
    Order.objects.filter(pk=commission.order_id).update(commission_status=Order.PaidUnpaid.UNPAID)
    commission.delete()


def unpaid_lab_bill_orders():
    return Order.objects.exclude(status=OrderStatus.CANCELED).filter(lab_bill_status=Order.PaidUnpaid.UNPAID)


def unpaid_commission_orders():
    return Order.objects.exclude(status=OrderStatus.CANCELED).filter(commission_status=Order.PaidUnpaid.UNPAID)


