import React from 'react';
import { getAllPackages } from '@/api-services/package/getAllPackages';
import PackageDetails from '@/components/homelab/PackageDetails';
import { convertPackages } from '@/helpers/convertPackages';

const PackageDetailsPage = async (
    props: {
        params: Promise<{ slug: string }>;
    }
) => {

    const { slug } = await props.params;


    const [packageRes] = await Promise.all([
        getAllPackages(`slug=${slug}&limit=1`),
    ])
    const packageData = packageRes?.data || []
    const convertPackageData = convertPackages(packageData)

    const { data: relatedPackages } = await getAllPackages(`sort=-bookCount -_id&status=active&serviceGroup.name=${packageData[0].serviceGroup?.name}&limit=6&fields=name imgURL hospital._id hospital.code hospital.name hospital.imgURL services._id services.name services.price discountPercentage bookCount slug&nestedFilter=true`);

    const filteredRelatedPackages = relatedPackages.filter((item: any) => item?.slug !== packageData[0]?.slug)

    const convertRelatedPackages = convertPackages(filteredRelatedPackages)


    return (
        <>
            <PackageDetails packageData={convertPackageData[0]} relatedPackages={convertRelatedPackages} />
        </>
    );
};

export default PackageDetailsPage;