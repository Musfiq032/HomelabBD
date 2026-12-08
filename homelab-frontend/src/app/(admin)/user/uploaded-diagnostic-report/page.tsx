import { getUserServer } from '@/lib/user';
import { redirect } from 'next/navigation';
import ReportTable from './reportTable';
import { getAllReports } from '@/api-services/report/getAllReports';

export default async function ReportPage(
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
    }
) {
    const searchParams = await props.searchParams;
    const page = searchParams["page"] ?? "1";
    const limit = searchParams["limit"] ?? "100";
    const query = searchParams["query"] ?? "";

    const user = await getUserServer();

    if (!["super_admin", "admin", "hr_admin", "account_admin", "rent_collector", "report_processor"].includes(user!.role)) {
        redirect("/");
    }

    if (!((user?.permission).includes('report-management'))) {
        redirect("/");
    }

    const { data: reports, meta } = await getAllReports(`sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=ORDERID reportURL order.patient.name order.patient.age order.patient.gender services.name createdAt createdBy.name&nestedFilter=true`)


    return (
        <div className='card pb-4'>
            <ReportTable reports={reports} totalPages={meta.total ?? 0}
                limit={Number(limit)} />
        </div>
    )
}
