"use client";

import { cancelAssignedProvider } from "@/api-services/assigned-provider/cancelAssignedProvider";
import { completeAssignedProvider } from "@/api-services/assigned-provider/completeAssignedProvider";
import { confirmStatusAssignedProvider } from "@/api-services/assigned-provider/confirmStatusAssignedProvider";
import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import Invoice from "@/components/invoice";
import Pagination from "@/components/ui/Pagination";
import { printComponent } from "@/helpers/printUtility";
import { useSocket } from "@/hooks/useSocket";
import tagRevalidate from "@/lib/tagRevalidate";
import { PrinterIcon } from "@heroicons/react/24/solid";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
    FaUser,
    FaMapMarkerAlt,
    FaPhone,
    FaVial,
    FaClock,
    FaTimes,
    FaCheck,
    FaCheckCircle,
    FaHospital,
    FaHome,
    FaPhoneAlt,
    FaHashtag,
    FaPrint,
} from "react-icons/fa";
import Swal from "sweetalert2";

const pageStyle = `
  @page {
    size: A5 portrait;
    margin: 0;
  }` ;

// Available statuses
export const statusOptions = ["pending", "confirmed", "completed", "canceled"] as const;
export type Status = typeof statusOptions[number];

// Define the shape of a sample request
interface SampleRequest {
    id: string;
    ORDERID: string;
    patient: string;
    gender: string;
    age: any;
    address: string;
    phone: string;
    tests: string;
    time: string;
    status: Status;
}

export default function CollectionRequest({
    data,
    totalPages,
    total,
    limit,
}: {
    data: any[];
    totalPages: number;
    total: any;
    limit: number;
}) {
    // Initialize with multiple sample requests
    const [loading, setLoading] = useState<boolean>(false);

    //  socket to get real time data
    const socket = useSocket();

    useEffect(() => {
        if (!socket) return;

        // listen for 'orderCreated' events
        socket.on('assignedProvider', async (newData: any) => {
            await tagRevalidate("assigned-provider");
        });

        // cleanup listener on unmount
        return () => {
            socket.off('assignedProvider');
        };
    }, [socket]);
    //end of socket



    const handleConfirm = (id: any) => {
        // Implement delete logic here
        Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, confirm it!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                setLoading(true)
                try {
                    const result = await confirmStatusAssignedProvider(id);
                    if (result?.success === true) {
                        await tagRevalidate("assigned-provider");
                    }
                } finally {
                    setLoading(false)
                }
            }
        });
    };

    const handleComplete = (id: any) => {
        // Implement delete logic here
        Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, Sample Collected!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                setLoading(true)
                try {
                    const result = await completeAssignedProvider(id);
                    if (result?.success === true) {
                        await tagRevalidate("assigned-provider");
                    }
                } finally {
                    setLoading(false)
                }
            }
        });
    };

    // cancel assignment with provider
    const handleCancelAssignedProvider = (id: any, ORDERID: any) => {
        Swal.fire({
            title: `Cancel Assignment for ID HL-${ORDERID}`,
            html: `
            <label for="reason">Select a reason</label>
            <select id="reason" class="swal2-select" style="max-width: 100%; padding: 5px;">
              <option value="">-- Select a reason --</option>
              <option value="I am not able to collect the sample">I am not able to collect the sample</option>
              <option value="Patient requested to cancel">Patient requested cancellation</option>
              <option value="Patient unavailable">Patient unavailable</option>
              <option value="Duplicate assignment">Duplicate assignment</option>
              <option value="Other">Other</option>
            </select>
          `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, cancel!",
            cancelButtonText: 'Back',
            preConfirm: () => {
                const reason = (document.getElementById("reason") as HTMLSelectElement)?.value;
                if (!reason) {
                    Swal.showValidationMessage("You must select a reason.");
                    return false;
                }
                return reason;
            },
        }).then(async (result: any) => {
            if (result.isConfirmed) {
                setLoading(true);
                try {
                    const payload = {
                        cancellationReason: result.value,
                    };
                    const { data } = await cancelAssignedProvider(id, payload);
                    if (data) {
                        tagRevalidate("assigned-provider");
                        tagRevalidate("assigned-provider");
                        // updateStatus(req?.id, "canceled")
                    }
                } finally {
                    setLoading(false)
                }
            }
        });
    };


    const handleRefresh = async () => {
        setLoading(true);
        await tagRevalidate("assigned-provider");
        // Force a full page reload
        window.location.reload();
    };


    return (
        <main className="container mx-auto pb-8 md:px-4 min-h-[90vh] grid place-items-center">
            {
                data?.length > 0 ? <>
                    <div className="max-w-xl w-full mx-auto bg-white min-h-screen shadow-lg p-4 space-y-6">
                        {data?.map((req) => (
                            <div key={req?.id} className="rounded-lg p-4 shadow-sm bg-gray-50">
                                {req?.status === "pending" && (
                                    <PendingCard
                                        loading={loading}
                                        request={req}
                                        onConfirm={() => handleConfirm(req?.id)}
                                        onCancel={() => handleCancelAssignedProvider(req?.id, req?.ORDERID)}
                                    />
                                )}

                                {req?.status === "confirmed" && (
                                    <ConfirmedCard
                                        loading={loading}
                                        request={req}
                                        onComplete={() => handleComplete(req?.id)}
                                        onCancel={() => handleCancelAssignedProvider(req?.id, req?.ORDERID)}
                                    />
                                )}

                                {req?.status === "completed" && <CompletedCard loading={loading} request={req} />}

                                {req?.status === "canceled" && <CanceledCard loading={loading} request={req} />}
                            </div>
                        ))}
                    </div>

                    {/* pagination start */}
                    <div className='mt-6 max-w-3xl mx-auto'>
                        <Pagination
                            limit={limit}
                            total={total}
                            totalPages={totalPages}
                            baseLimit={10}
                        // onPendingChange={setIsLoading} // 👈 pass state handler
                        />
                    </div>
                    {/* End of pagination */}
                </>
                    :
                    <>
                        <div className="bg-white rounded-xl shadow-sm md:p-8 p-6 text-center w-full">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <h3 className="mt-2 text-lg font-medium text-gray-900">No collection request found</h3>
                            <p className="mt-1 text-gray-500">Reload the page or try again after some time.</p>
                            <div className="flex justify-center items-center gap-2 mt-4">
                                <button
                                    onClick={async () => await handleRefresh()}
                                    disabled={loading}
                                    className="bg-green-600 text-white py-3 md:px-5 px-3 rounded-lg font-medium flex items-center justify-center cursor-pointer"
                                >
                                    {loading ? (
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    ) : null}
                                    {loading ? 'Refreshing...' : 'Refresh page'}
                                </button>
                                <Link href={'/dashboard'}
                                    onClick={() => { }}
                                    className="bg-primary text-white py-3 md:px-5 px-3 rounded-lg font-medium flex items-center justify-center cursor-pointer"
                                >
                                    <FaHome className="md:mr-2 mr-1" /> Return Dashboard
                                </Link>
                            </div>
                        </div>
                    </>
            }
        </main>
    );
}

// Pending view
const PendingCard: React.FC<{
    loading: boolean;
    request: SampleRequest;
    onConfirm: () => void;
    onCancel: () => void;
}> = ({ loading, request, onConfirm, onCancel }) => (
    <>
        <div className="flex justify-between items-start">
            <div>
                <h3 className="font-bold text-lg">New Sample Collection Request</h3>
                <p className="text-sm text-gray-600">Confirm or cancel this assignment</p>
            </div>
            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">Pending</span>
        </div>

        <div className="mt-4 space-y-3">
            <InfoRow icon={<FaHashtag className="text-gray-700 w-4 h-4" />} text={request?.ORDERID} />
            <InfoRow icon={<FaUser className="text-blue-500 w-4 h-4" />} text={`${request?.patient} (${request?.gender}, ${request?.age?.year}Y ${request?.age?.month}M ${request?.age?.day}D)`} />
            <InfoRow icon={<FaMapMarkerAlt className="text-red-500 w-4 h-4" />} text={request?.address} />
            <InfoRow icon={<FaVial className="text-purple-500 w-4 h-4" />} text={request?.tests} />
            <InfoRow icon={<FaClock className="text-yellow-500 w-4 h-4" />} text={request?.time} />
        </div>

        <div className="mt-6 flex justify-between space-x-3">
            <button
                onClick={onCancel}
                disabled={loading}
                className="bg-white border border-red-500 text-red-500 px-4 py-2 rounded-lg flex-1 font-medium flex items-center justify-center cursor-pointer disabled:cursor-not-allowed disabled:opacity-70"
            >
                {
                    loading ? 'Loading...' : <>
                        <FaTimes className="mr-2" /> Cancel
                    </>
                }
            </button>
            <button
                onClick={onConfirm}
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex-1 font-medium flex items-center justify-center cursor-pointer disabled:cursor-not-allowed disabled:opacity-70"
            >
                {
                    loading ? 'Loading...' : <>
                        <FaCheck className="mr-2" /> Confirm
                    </>
                }
            </button>
        </div>
    </>
);

// Confirmed view
const ConfirmedCard: React.FC<{
    loading: boolean;
    request: SampleRequest;
    onComplete: () => void;
    onCancel: () => void;
}> = ({ loading, request, onComplete, onCancel }) => {
    // money receipt print
    const [isPrinting, setIsPrinting] = useState(false);
    const printRef = useRef(null);
    const [moneyReceiptData, setMoneyReceiptData] = useState();

    const handlePrint = async (printRef: React.RefObject<any>, pageStyle?: string) => {
        setIsPrinting(true)
        if (printRef.current) {
            // Ensure the DOM is updated and printRef is populated
            await new Promise((resolve) => setTimeout(resolve, 0));
            // Call the printComponent function
            await printComponent(printRef.current, pageStyle);
        }
    };

    useEffect(() => {
        if (isPrinting && printRef.current) {
            handlePrint(printRef, pageStyle).finally(() => {
                // Reset isPrinting after printing
                setIsPrinting(false);
            });
        }
    }, [isPrinting]);


    const handlePrintInvoice = async (ORDERID: any) => {
        const { data } = await getSingleOrderClient(ORDERID);
        if (data) {
            setMoneyReceiptData(data);
            setIsPrinting(true);
            await handlePrint(printRef, pageStyle);
        }
    };
    return (
        <>
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-lg">Assignment Confirmed</h3>
                    <p className="text-sm text-gray-600">Sample collection in progress</p>
                </div>
                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">Confirmed</span>
            </div>

            <div className="mt-4 space-y-3">
                <InfoRow icon={<FaHashtag className="text-gray-700 w-4 h-4" />} text={request?.ORDERID} />
                <InfoRow icon={<FaUser className="text-blue-500 w-4 h-4" />} text={`${request?.patient} (${request?.gender}, ${request?.age?.year}Y ${request?.age?.month}M ${request?.age?.day}D)`} />
                <InfoRow icon={<FaMapMarkerAlt className="text-red-500 w-4 h-4" />} text={request?.address} />
                <InfoRow icon={<FaPhone className="text-green-500 w-4 h-4" />} text={request?.phone} />
                <InfoRow icon={<FaVial className="text-purple-500 w-4 h-4" />} text={request?.tests} />
            </div>

            <div className="mt-4 flex flex-col justify-between space-y-3">

                <a href={`tel:${request?.phone}`} className="bg-blue-100 text-blue-600 w-full py-3 rounded-lg font-medium flex items-center justify-center">
                    <FaPhoneAlt className="mr-2 w-4 h-4" /> Call Patient
                </a>
                <button onClick={async () => await handlePrintInvoice(request.ORDERID)} className="bg-blue-100 text-blue-600 w-full py-3 rounded-lg font-medium flex items-center justify-center cursor-pointer">
                    <PrinterIcon className="mr-2 w-5 h-5" /> Print Invoice
                </button>
                <button onClick={onComplete} disabled={loading} className="bg-green-600 text-white w-full py-3 rounded-lg font-medium flex items-center justify-center cursor-pointer disabled:cursor-not-allowed disabled:opacity-70">
                    {
                        loading ? 'Loading...' : <>
                            <FaCheckCircle className="mr-2 w-4 h-4" /> Mark as Collected
                        </>
                    }
                </button>
            </div>

            {isPrinting && (
                <div style={{ display: "block" }}>
                    <div ref={printRef}>
                        <div className="max-w-[140mm] mx-auto">
                            <div>
                                <Invoice
                                    data={moneyReceiptData}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}



// Completed view
const CompletedCard: React.FC<{ loading: boolean; request: SampleRequest }> = ({ loading, request }) => (
    <>
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaCheck className="text-green-500 text-2xl" />
        </div>
        <h3 className="font-bold text-lg mb-2 text-center">Sample Collected</h3>
        <p className="text-gray-600 mb-6 text-center">Deliver samples to lab within 2 hours.</p>
        <div className="bg-blue-50 p-3 rounded-lg mb-4 text-left">
            <InfoRow icon={<FaHashtag className="text-gray-700 w-4 h-4" />} text={request?.ORDERID} />
            <div className="flex items-center mb-2">
                <FaHospital className="text-blue-500 mr-2" />
                <span className="font-medium">Designated Lab</span>
            </div>
            <p className="text-sm">Popular Diagnostic Center, Dhanmondi Branch</p>
            <p className="text-xs text-gray-500">House 16, Road 2, Dhanmondi, Dhaka 1205</p>
        </div>
        <Link href={'/dashboard'}
            onClick={() => { }}
            className="bg-blue-600 text-white w-full py-3 rounded-lg font-medium flex items-center justify-center cursor-pointer"
        >
            <FaHome className="mr-2" /> Return Dashboard
        </Link>
    </>
);

// Canceled view
const CanceledCard: React.FC<{ loading: boolean; request: SampleRequest }> = ({ loading, request }) => (
    <>
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaTimes className="text-red-500 text-2xl" />
        </div>
        <h3 className="font-bold text-lg mb-2 text-center">Assignment Canceled</h3>
        <p className="text-gray-600 mb-6 text-center">You have canceled this request?.</p>
    </>
);

// Reusable row component
type InfoRowProps = {
    icon: React.ReactNode;
    text: string;
};
const InfoRow: React.FC<InfoRowProps> = ({ icon, text }) => (
    <div className="flex items-top">
        <div className="shrink-0 pt-0.5">
            {icon}
        </div>

        <span className="ml-2">{text}</span>
    </div>
);
