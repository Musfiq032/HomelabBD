
import { getMyAssignedProvidersClient } from '@/api-services/assigned-provider/getMyAssignedProvidersClient';
import { useSocket } from '@/hooks/useSocket';
import { BellAlertIcon } from '@heroicons/react/24/solid'
import Link from 'next/link'
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react'

export default function CollectionRequest() {
    const [requests, setRequests] = useState<any[]>([]);
    const pathname = usePathname()

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                const { data: assignedProviders } = await getMyAssignedProvidersClient(
                    `sort=-_id&status[in]=pending confirmed&fields=ORDERID`
                );
                setRequests(assignedProviders);
            } catch (error) {
                console.error("Error fetching requests:", error);
            }
        };

        fetchRequests();
    }, []);

    //  socket to get real time data
    const socket = useSocket();

    useEffect(() => {
        if (!socket) return;

        // listen for 'orderCreated' events
        socket.on('assignedProvider', async (newData: any) => {
            const fetchRequests = async () => {
                try {
                    const { data: assignedProviders } = await getMyAssignedProvidersClient(
                        `sort=-_id&status[in]=pending confirmed&fields=ORDERID`
                    );
                    setRequests(assignedProviders);
                } catch (error) {
                    console.error("Error fetching requests:", error);
                }
            };

            fetchRequests();
        });

        // cleanup listener on unmount
        return () => {
            socket.off('assignedProvider');
        };
    }, [socket]);
    //end of socket

    return (
        <div className={pathname === '/collection-request' ? 'hidden' : 'block'}>
            <div className='fixed left-0 top-1/2 -translate-y-1/2 z-30'>
                <Link href={'/collection-request'}
                    className="bg-[#fb2c36] shadow-lg hover:shadow-xl text-white rounded-r-lg 2xl:px-4 px-2 2xl:py-3 py-2 font-medium cursor-pointer transition-all duration-300 hover:pl-5 flex items-center gap-2"
                >
                    <div className="flex flex-col items-center">
                        <BellAlertIcon className='2xl:w-5 w-4 2xl:h-5 h-4' />
                        <span className="2xl:text-sm text-xs">{requests?.length} {requests?.length === 1 ? 'Request' : 'Requests'}</span>
                    </div>
                </Link>
            </div>
        </div>
    )
}
