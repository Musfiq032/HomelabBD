import React from 'react'
import { getUserServer } from '@/lib/user';
import { redirect } from 'next/navigation';
import { getMyAssignedProviders } from '@/api-services/assigned-provider/getMyAssignedProviders';
import AssignedProviderTable from './assignedProviderTable';

export default async function Dashboard(
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>
    }
) {
    const searchParams = await props.searchParams;

    const page = searchParams['page'] ?? '1'
    const limit = searchParams['limit'] ?? '100'
    const query = searchParams["query"] ?? "";

    const user = await getUserServer();

    if (!["super_admin", "admin", "provider"].includes(user!.role)) {
        redirect("/");
    }

    if (!((user?.permission).includes('sample-collection'))) {
        redirect("/");
    }


    const { data: assignedProviders, meta } = await getMyAssignedProviders(`sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=ORDERID order.hospital.name order.patient.name order.patient.age order.patient.address order.patient.thana order.patient.gender status scheduledDate timeSlot cancellationReason canceledBy.name&nestedFilter=true`);


    return (
        <div className="container card pb-4 px-4 shadow md:my-4">
            <AssignedProviderTable assignedProviders={assignedProviders} totalPages={meta.total ?? 0} limit={Number(limit)} />
        </div>
    )
}
