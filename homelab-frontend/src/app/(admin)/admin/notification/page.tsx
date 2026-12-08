import NotificationTable from './notificationTable'
import { getAllNotifications } from '@/api-services/notification/getAllNotifications'

export default async function NotificationPage(
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>
    }
) {
    const searchParams = await props.searchParams;

    const page = searchParams['page'] ?? '1'
    const limit = searchParams['limit'] ?? '100'
    const query = searchParams["query"] ?? "";

    const { data: notifications, meta } = await getAllNotifications(`sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=message link accessType createdAt readStatus`);

    return (
        <div className='card pb-4'>
            <NotificationTable notifications={notifications} totalPages={meta.total ?? 0} limit={Number(limit)} />
        </div>
    )
}
