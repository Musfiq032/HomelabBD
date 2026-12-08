import React from 'react'
import ServiceWiseOrderTable from './serviceWiseOrderTable';
import { getOrderItemsServiceWiseOrder } from '@/api-services/accounts/getOrderItemsServiceWiseOrder';
import { getUserServer } from '@/lib/user';
import { redirect } from 'next/navigation';

export default async function ServiceWiseOrder(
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

    const { data, meta } = await getOrderItemsServiceWiseOrder(`createdAt[gte]=${startDate}&createdAt[lte]=${endDate}&fields=orders.ORDERID orders.patient.name orders.patient.age orders.patient.gender orders.patient.thana orders.patient.address orders.patient.contactNo`)

    return (
        <ServiceWiseOrderTable serviceWiseOrders={data} startDate={startDate} endDate={endDate} />
    )
}
