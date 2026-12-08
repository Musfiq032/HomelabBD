import React from 'react'
import ServicesTable from './servicesTable';
import { getAllServices } from '@/api-services/service/getAllServices';
import { getUserServer } from '@/lib/user';
import { redirect } from 'next/navigation';

export default async function Services(
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>
    }
) {
    const searchParams = await props.searchParams;

    const page = searchParams['page'] ?? '1'
    const limit = searchParams['limit'] ?? '1000'
    const query = searchParams["query"] ?? "";

    const user = await getUserServer();

    if (!["super_admin", "admin", "account_admin", "rent_collector"].includes(user!.role)) {
        redirect("/");
    }

    const { data: services, meta } = await getAllServices(`sort=name&status=active&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=name priceVariant.hospital priceVariant.B2B priceVariant.agent priceVariant.price priceVariant.discount sampleType servicePeriod&nestedFilter=true`);

    return (
        <ServicesTable services={services} totalPages={meta.total ?? 0} limit={Number(limit)} page={page} />
    )
}
