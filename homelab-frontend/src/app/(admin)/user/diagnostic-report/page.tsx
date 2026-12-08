import { getAllOrderItems } from '@/api-services/order-item/getAllOrderItems';
import OrderItemTable from './orderItemTable';
import { getUserServer } from '@/lib/user';
import { redirect } from 'next/navigation';

export default async function OrderItemPage(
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


    const { data: orderItems, meta } = await getAllOrderItems(`sort=-createdAt&reportStatus=not-ready&order.reportMode[ne]=hard-copy&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=ORDERID reportStatus order.patient.name order.patient.age order.patient.gender service.name service._id createdAt order.reportMode order.due&nestedFilter=true`)

    return (
        <div className='card pb-4'>
            <OrderItemTable orderItems={orderItems} totalPages={meta.total ?? 0}
                limit={Number(limit)} />
        </div>
    )
}
