
import { getAllServices } from '@/api-services/service/getAllServices'
import ServiceTable from './serviceTable'

export default async function Service(
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
    }
) {
    const searchParams = await props.searchParams;
    const page = searchParams["page"] ?? "1";
    const limit = searchParams["limit"] ?? "100";
    const query = searchParams["query"] ?? "";

    const { data: services, meta } = await getAllServices(`sort=status name -_id&page=${page}&limit=${limit}${query && `&search=${query}`}&nestedFilter=true&fields=name sampleType code priceVariant.price priceVariant.hospital priceVariant.B2B priceVariant.agent priceVariant.discount servicePeriod serviceDivision.name serviceGroup.name status bookCount`)

    return (
        <div className='card pb-4'>
            <ServiceTable services={services} totalPages={meta.total ?? 0}
                limit={Number(limit)} />
        </div>
    )
}
