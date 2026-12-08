import React from 'react';
import AllDiagnostics from './AllDiagnostics';
import { getAllHospitals } from '@/api-services/hospital/getAllHospitals';
import { getAllServices } from '@/api-services/service/getAllServices';
import { getAllServiceGroups } from '@/api-services/service-group/getAllServiceGroups';

const DiagnosticPage = async (
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
    }
) => {
    const searchParams = await props.searchParams;
    const page = searchParams["page"] ?? "1";
    const limit = searchParams["limit"] ?? "18";
    const category = searchParams["category"] ?? "";
    const hospital = searchParams["hospital"] ?? "";
    const query = searchParams["query"] ?? "";

    const [serviceGroupsRes, hospitalRes, servicesRes] = await Promise.all([
        getAllServiceGroups(`status=active&type=service&page=1&limit=0&sort=name&fields=name`),
        getAllHospitals(`status=active&sort=name&page=1&limit=0&fields=name code imgURL`),
        getAllServices(`status=active&sort=-bookCount -rating&page=${page}&limit=${limit}${query && `&search=${query}`}${category && category !== 'All' && `&serviceGroup.name=${category}`}${hospital && hospital !== 'All' && `&elemMatch=priceVariant.hospital=${hospital}`}&fields=name rating description priceVariant.hospital priceVariant.code priceVariant.price priceVariant.discount serviceGroup.name bookCount servicePeriod slug&nestedFilter=true`),
    ])

    const serviceGroups = serviceGroupsRes?.data || [];
    const hospitals = hospitalRes?.data || [];
    const services = servicesRes?.data || [];
    const { total, page: totalPages } = servicesRes?.meta || { total: 0, totalPages: 0 };


    return (
        <>
            <AllDiagnostics categories={serviceGroups} hospitals={hospitals} services={services} total={total} limit={limit} totalPages={totalPages} />
        </>
    );
};

export default DiagnosticPage;