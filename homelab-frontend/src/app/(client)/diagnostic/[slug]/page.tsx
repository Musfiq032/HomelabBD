import React from 'react';
import { getAllHospitals } from '@/api-services/hospital/getAllHospitals';
import { getAllServices } from '@/api-services/service/getAllServices';
import ServiceDetails from '@/components/homelab/ServiceDetails';

const DiagnosticDetailsPage = async (
    props: {
        params: Promise<{ slug: string }>;
    }
) => {

    const { slug } = await props.params;

    const [hospitalRes, servicesRes] = await Promise.all([
        getAllHospitals(`status=active&sort=name&page=1&limit=0&fields=name code imgURL`),
        getAllServices(`status=active&slug=${slug}&sort=-bookCount -rating&limit=1&fields=name rating description priceVariant.hospital priceVariant.code priceVariant.price priceVariant.discount serviceGroup.name bookCount servicePeriod sampleType&nestedFilter=true`),
    ])
    const hospitals = hospitalRes?.data || [];
    const service = servicesRes?.data[0] || {};

    const { data: relatedServices } = await getAllServices(`status=active&sort=-bookCount -rating&limit=10&serviceGroup.name=${service.serviceGroup?.name}&fields=name rating description priceVariant.hospital priceVariant.code priceVariant.price priceVariant.discount serviceGroup.name bookCount servicePeriod slug&nestedFilter=true`);

    // filter the main search item
    const filteredRelatedServics = relatedServices.filter((item: any) => item.name !== service?.name)


    return (
        <>
            <ServiceDetails service={service} hospitals={hospitals} relatedServices={filteredRelatedServics} />
        </>
    );
};

export default DiagnosticDetailsPage;