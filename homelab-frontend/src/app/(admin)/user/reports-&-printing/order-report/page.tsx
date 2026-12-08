import React from 'react'
import { getAllOrders } from '@/api-services/order/getAllOrders';
import OrdersTable from './ordersTable';
import { getUserServer } from '@/lib/user';
import { redirect } from 'next/navigation';

export default async function OrderReport(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
  }
) {
  const searchParams = await props.searchParams;
  const startDate = searchParams['startDate'] ?? ''
  const endDate = searchParams['endDate'] ?? ''
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "1000";
  const user = await getUserServer();

  if (!([
    "admin",
    "super_admin",
    "account_admin",
    "hr_admin",
    "rent_collector",
  ].includes(user!?.role))) {
    redirect("/");
  }

  const { data, meta } = await getAllOrders(`createdAt[gte]=${startDate}&createdAt[lte]=${endDate}&page=${page}&limit=${limit}&fields=createdAt ORDERID orderItems patient.name patient.age patient.gender type subtotal discountAmount discountPercent collectionCharge materialCost total receivedAmount due refundAmount paymentStatus hospital.name`);


  return (
    <OrdersTable orders={data} startDate={startDate} endDate={endDate} totalPages={meta.total ?? 0} limit={Number(limit)} page={page} />
  )
}

