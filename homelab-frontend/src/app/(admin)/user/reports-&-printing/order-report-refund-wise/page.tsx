import React from 'react'
import { getAllRefunds } from '@/api-services/accounts/getAllRefunds';
import OrderReportRefundWiseTable from './orderReportRefundWiseTable';
import { getUserServer } from '@/lib/user';
import { redirect } from 'next/navigation';

export default async function OrderReportRefundWise(
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>
    }
) {
    const searchParams = await props.searchParams;
    const startDate = searchParams['startDate'] ?? ''
    const endDate = searchParams['endDate'] ?? ''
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

    const { data, meta } = await getAllRefunds(`createdAt[gte]=${startDate}&createdAt[lte]=${endDate}&fields=ORDERID createdAt createdBy.name createdBy.name refundMethod amount order.patient.name order.patient.age order.patient.gender order.patient.patientType order.total order.receivedAmount`);

    return (
        <OrderReportRefundWiseTable refunds={data} startDate={startDate} endDate={endDate} />
    )
}
