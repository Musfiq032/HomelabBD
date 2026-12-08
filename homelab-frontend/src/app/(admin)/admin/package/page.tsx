import { getAllPackages } from "@/api-services/package/getAllPackages";
import PackageTable from "./packageTable";


export default async function PackagePage(
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
    }
) {
    const searchParams = await props.searchParams;
    const page = searchParams["page"] ?? "1";
    const limit = searchParams["limit"] ?? "30";
    const query = searchParams["query"] ?? "";

    const { data: packages, meta } = await getAllPackages(`sort=status -_id&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=name discountPercentage services.name hospital status subtotal total discountAmount imgURL serviceGroup&nestedFilter=false`)

    return (
        <div className='card pb-4'>
            <PackageTable packages={packages} totalPages={meta.total ?? 0}
                limit={Number(limit)} />
        </div>
    )
}
