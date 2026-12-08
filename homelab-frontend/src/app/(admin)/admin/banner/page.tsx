import BannerTable from './bannerTable';
import { getAllBanners } from '@/api-services/banner/getAllBanners';

export default async function BannerPage(
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
    }
) {
    const searchParams = await props.searchParams;
    const page = searchParams["page"] ?? "1";
    const limit = searchParams["limit"] ?? "100";
    const query = searchParams["query"] ?? "";

    const { data: banners, meta } = await getAllBanners(`sort=status -createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=title imgURL status description link target createdAt updatedAt createdBy updatedBy`);


    return (
        <div className='card pb-4'>
            <BannerTable banners={banners} totalPages={meta.total ?? 0}
                limit={Number(limit)} />
        </div>
    )
}
