import React from 'react'
import { getAllPayments } from '@/api-services/accounts/getAllPayments';
import PrderReportPaymentWiseTable from './orderReportPaymentWiseTable';
import { getUserServer } from '@/lib/user';
import { redirect } from 'next/navigation';

export default async function PaymentWiseRegistration(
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

    const { data, meta } = await getAllPayments(`createdAt[gte]=${startDate}&createdAt[lte]=${endDate}&page=${page}&limit=${limit}&fields=ORDERID paymentType discountAmount createdAt createdBy.name paymentMethod amount order.patient.name order.patient.age order.patient.gender order.subtotal order.total order.discountAmount order.collectionCharge order.materialCost`);

    return (
        <PrderReportPaymentWiseTable payments={data} startDate={startDate} endDate={endDate} totalPages={meta.total ?? 0} limit={Number(limit)} page={page} />
    )
}
