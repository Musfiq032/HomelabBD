import React from 'react'
import { getUserServer } from '@/lib/user';
import { redirect } from 'next/navigation';
import CollectionRequest from './CollectionRequest';
import { getMyAssignedProviders } from '@/api-services/assigned-provider/getMyAssignedProviders';
import { format } from 'date-fns';

export default async function CollectionRequestPage(
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>
    }
) {
    const searchParams = await props.searchParams;

    const page = searchParams['page'] ?? '1'
    const limit = searchParams['limit'] ?? '10'

    const user = await getUserServer();

    if (!["super_admin", "admin", "provider"].includes(user!.role)) {
        redirect("/");
    }

    if (!((user?.permission).includes('sample-collection'))) {
        redirect("/");
    }

    const { data: assignedProviders, meta } = await getMyAssignedProviders(`sort=-_id&status[in]=pending confirmed&page=${page}&limit=${limit}&fields=ORDERID,order.patient.name,order.patient.gender,order.patient.age,order.patient.address,order.patient.contactNo,order.patient.thana,scheduledDate,timeSlot,status,orderItems`);

    const { total, page: totalPages } = meta || { total: 0, totalPages: 0 };


    const mappedAssignedProviders = assignedProviders.map((item: any) => {
        return {
            id: item?._id,
            ORDERID: item?.ORDERID,
            patient: item?.order?.patient?.name,
            gender: item?.order?.patient?.gender,
            age: item?.order?.patient?.age,
            address: `${item?.order?.patient?.address}${item?.order?.patient?.thana ? `, ${item?.order?.patient?.thana}` : ''}`,
            phone: item?.order?.patient?.contactNo,
            tests: (item?.orderItems?.map((item: any) => item?.service)).join(', '),
            time: `${format(item.scheduledDate, 'dd-MMM-yyyy')}, ${item?.timeSlot}`,
            status: item?.status,
        }
    })

    return (
        <CollectionRequest data={mappedAssignedProviders} total={total} totalPages={totalPages} limit={Number(limit)} />
    )
}
