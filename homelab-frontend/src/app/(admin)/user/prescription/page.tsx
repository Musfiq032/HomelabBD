import React from 'react'
import { getUserServer } from '@/lib/user';
import { redirect } from 'next/navigation';
import PrescriptionTable from './prescriptionTable';
import { getAllPrescriptions } from '@/api-services/prescription/getAllPrescriptions';

export default async function Prescription(
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>
    }
) {
    const searchParams = await props.searchParams;

    const page = searchParams['page'] ?? '1'
    const limit = searchParams['limit'] ?? '30'
    const query = searchParams["query"] ?? "";

    const user = await getUserServer();

    if (!["super_admin", "admin", "account_admin", "rent_collector"].includes(user!.role)) {
        redirect("/");
    }

    if (!((user?.permission).includes('prescription-management'))) {
        redirect("/");
    }

    const { data: prescriptions, meta } = await getAllPrescriptions(`sort=-_id&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=name contactNo imgURL status createdAt updatedAt resolvedBy createdBy`);

    return (
        <PrescriptionTable prescriptions={prescriptions} totalPages={meta.total ?? 0} limit={Number(limit)} page={page} />
    )
}
