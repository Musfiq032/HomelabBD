
import { getAllHospitals } from '@/api-services/hospital/getAllHospitals'
import HospitalTable from './hospitalTable';

export default async function HospitalPage(
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
    }
) {
    const searchParams = await props.searchParams;
    const page = searchParams["page"] ?? "1";
    const limit = searchParams["limit"] ?? "100";
    const query = searchParams["query"] ?? "";

    const { data: hospitals, meta } = await getAllHospitals(`sort=status -createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=name,address,imgURL,status,code`)
    return (
        <div className='card pb-4'>
            <HospitalTable hospitals={hospitals} totalPages={meta.total ?? 0}
                limit={Number(limit)} />
        </div>
    )
}
