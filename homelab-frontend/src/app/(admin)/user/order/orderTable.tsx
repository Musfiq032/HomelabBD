"use client";

import React, { useEffect, useRef, useState } from "react";
import Table from "@/components/ui/table/Table";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { format } from "date-fns";
import Link from "next/link";
import {
  CheckCircleIcon,
  EllipsisVerticalIcon,
  InboxArrowDownIcon,
  PencilIcon,
  TrashIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";
import {
  Users,
  Hourglass,
  CheckCircle2,
  CheckCheck,
  XCircle,
  Clock
} from 'lucide-react';
import { printComponent } from "@/helpers/printUtility";
import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import { refundOrder } from "@/api-services/order/refundOrder";
import tagRevalidate from "@/lib/tagRevalidate";
import Swal from "sweetalert2";
import { updateOrder } from "@/api-services/order/updateOrder";
import { getAvailableAssignedProviderClient } from "@/api-services/assigned-provider/getAvailableAssignedProviderClient";
import Modal from "@/components/ui/modal/Modal";
import Input from "@/components/ui/form/Input";
import { createAssignedProvider } from "@/api-services/assigned-provider/createAssignedProvider";
import LoadingComponent from "@/components/ui/LoadingComponent";
import Invoice from "@/components/invoice";
import { useSocket } from "@/hooks/useSocket";

const pageStyle = `
  @page {
    size: A5 portrait;
    margin: 0;
  }` ;

export default function OrdersTable({
  orders,
  totalPages,
  limit,
}: {
  orders: any[];
  totalPages: number;
  limit: number;
}) {

  // money receipt print
  const [isPrinting, setIsPrinting] = useState(false);
  const printRef = useRef(null);
  const [moneyReceiptData, setMoneyReceiptData] = useState();

  // model open to show available providers
  const [loading, setLoading] = useState<any>(false);
  const [orderData, setOrderData] = useState<any>(null);
  const [sampleCollectionDate, setSampleCollectionDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [isOpen, setIsOpen] = useState(false);
  const [availableProviders, setAvailableProviders] = useState<any>(null);

  //  socket to get real time data
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    // listen for 'orderCreated' events
    socket.on('orderCreated', async (newOrder: any) => {
      await tagRevalidate("order");
    });

    // cleanup listener on unmount
    return () => {
      socket.off('orderCreated');
    };
  }, [socket]);
  //end of socket

  function openModal() {
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
  }

  // Get all assigned providers and set in the state
  const getAvailableProviders = async (sampleCollectionDate: any) => {
    setLoading(true)
    try {
      const result = await getAvailableAssignedProviderClient({ scheduledDate: sampleCollectionDate })
      setAvailableProviders(result?.data);
    } finally {
      setLoading(false)
    }
  }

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

  // cancel order
  const handleCancelOrder = (ORDERID: any) => {
    // Implement delete logic here
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, cancel order!",
      cancelButtonText: "Back",
    }).then(async (result: any) => {
      if (result.isConfirmed) {
        const payload = {
          refund: {
            refundMethod: "cash",
          }
        };
        const { data } = await refundOrder(ORDERID, payload);
        if (data) {
          await tagRevalidate("order");
        }
      }
    });
  };

  // confirm ordaer
  const handleConfirmOrder = (ORDERID: any) => {
    // Implement delete logic here
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, confirm order!",
    }).then(async (result: any) => {
      if (result.isConfirmed) {
        const { data } = await updateOrder(ORDERID, { status: "confirmed" });
        if (data) {
          tagRevalidate("order")
        }
        await tagRevalidate("order");
      }
    });
  };

  const handleAssignedProvider = async (providerId: any, ORDERID: any, scheduledDate: any, timeSlot: any) => {
    setLoading(true)
    try {
      const result = await createAssignedProvider({
        provider: providerId,
        ORDERID: ORDERID,
        scheduledDate: scheduledDate,
        timeSlot: timeSlot
      })

      if (result && result.success === true) {
        tagRevalidate('order');
        closeModal();

        // print money receipt
        await handlePrintInvoice(ORDERID)
      }
    } finally {
      setLoading(false)
    }

  }

  const columns = [
    {
      key: "ORDERID",
      label: "ORDERID",
      customClass: "whitespace-nowrap",
      render: (row: any) => {
        return (
          <>
            <div className='flex gap-1'>
              <button
                className="underline text-[#000186] print:no-underline cursor-pointer"
                onClick={() => handlePrintInvoice(row.ORDERID)}
              >
                {row.ORDERID}
              </button>
              <span className="inline-block text-nowrap">({format(row?.createdAt, "dd/MM/yyyy p")}) </span>
            </div>
            <p>By: {row.createdBy?.name}</p>
          </>
        );
      },
    },
    {
      key: "patientInfo",
      label: "Patient Info",
      customClass: "w-52",
      render: (row: any) => {
        const name = row?.patient?.name || 'Walk-in-patient';
        const age = row?.patient?.age;
        const gender = row?.patient?.gender?.charAt(0)?.toUpperCase();

        const ageString =
          age
            ? `${age?.year > 0 ? `${age.year}Y ` : ''}${age?.month > 0 ? `${age.month}M ` : ''}${age?.day > 0 ? `${age.day}D` : ''}`
            : '';

        return (
          <div className="leading-tight">
            <p className="font-medium truncate">{name}</p>
            <p className="text-sm text-gray-600 whitespace-nowrap">
              {ageString} {gender && `| ${gender}`}
            </p>
          </div>
        );
      },
    },
    {
      key: "orderItems",
      label: "Service",
      render: (row: any) => (
        <ul className='list-disc'>
          {
            row?.orderItems?.map((item: any) => <li key={item?.service} className='leading-none whitespace-nowrap print:whitespace-normal'>{item?.service}</li>)
          }
        </ul>
      ),
    },
    {
      key: "subtotal",
      label: "Subtotal",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.subtotal.toFixed(2)}
        </div>
      ),
    },
    {
      key: "discountAmount",
      label: "Disount",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.discountAmount?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "collectionCharge",
      label: "C/C",
      customClass: "text-right w-24 ",
      render: (row: any) => (
        <div className="text-right font-medium ">
          {row?.collectionCharge?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "materialCost",
      label: "M/C",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.materialCost?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "total",
      label: "Total",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.total?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "refundAmount",
      label: "Refund",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.refundAmount?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "receivedAmount",
      label: "Received",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.receivedAmount?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "due",
      label: "Due",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.due?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "combinedStatus",
      label: "Status",
      customClass: "text-center w-60",
      render: (row: any) => {
        const statusColors: Record<string, { bg: string; text: string }> = {
          pending: { bg: "bg-[#FFC107]/[.12]", text: "text-[#917322]" },
          confirmed: { bg: "bg-[#17a2b8]/[.12]", text: "text-[#17a2b8]" },
          "assigned-provider": { bg: "bg-[#007BFF]/[.12]", text: "text-[#007BFF]" },
          "sample-collected": { bg: "bg-[#6610f2]/[.12]", text: "text-[#6610f2]" },
          processing: { bg: "bg-[#6f42c1]/[.12]", text: "text-[#6f42c1]" },
          "report-delivered": { bg: "bg-[#28A745]/[.12]", text: "text-[#28A745]" },
          complete: { bg: "bg-[#28A745]/[.12]", text: "text-[#28A745]" },
          canceled: { bg: "bg-[#FF0000]/[.12]", text: "text-[#FF0000]" },
        };

        const paymentColors: Record<string, string> = {
          paid: "#28A745",
          "discount-paid": "#28A745",
          "partial-paid": "#6f42c1",
          refunded: "#FF0000",
          "partial-refund": "#FF0000",
          unpaid: "#917322",
        };

        const status = row?.status ?? "";
        const paymentStatus = row?.paymentStatus ?? "";

        const { bg, text } = statusColors[status] || { bg: "bg-gray-200", text: "text-gray-800" };
        const paymentColor = paymentColors[paymentStatus] || "#6c757d"; // default muted

        return (
          <div>
            <div className={`${bg} ${text} font-medium rounded-full text-xs px-4 py-1 inline-flex items-center justify-center space-x-1 text-nowrap`}>
              <span className="capitalize" style={{ color: paymentColor }}>
                {paymentStatus.replace("-", " ")}
              </span>
              <span className="text-gray-400 font-semibold">|</span>
              <span className="capitalize">
                {status.replace("-", " ")}
              </span>
            </div>
            {
              row?.status === 'canceled' && row?.refundBy &&
              <p className="text-xs text-gray-600 mt-0.5">By: {row?.refundBy?.name}</p>
            }
          </div>
        );
      },
    },
    {
      key: "Action",
      label: "Action",
      customClass: "bg-white sticky right-0 print:hidden w-16 z-[941]",
      customDataClass: (row: any) =>
        "sticky right-0  w-16 bg-white 2xl:bg-transparent print:hidden z-[940]",
      render: (row: any) => (
        <Menu>
          <MenuButton className="bg-white p-0.5 rounded-full border border-gray-100 text-gray-500 cursor-pointer">
            <EllipsisVerticalIcon className="size-6 " />
          </MenuButton>

          <MenuItems
            transition
            anchor="bottom end"
            className="w-52 z-[999] origin-top-right rounded-xl border border-white/5 bg-white p-1 text-sm/6  transition duration-100 ease-out [--anchor-gap:var(--spacing-1)] focus:outline-none data-[closed]:scale-95 shadow"
          >
            {
              row?.paymentStatus !== 'canceled' && row?.status === 'pending' &&
              <MenuItem>
                <button
                  type="button"
                  className="group flex w-full items-center gap-2 rounded-lg py-1 px-3 hover:bg-gray-200 cursor-pointer"
                  onClick={() => handleConfirmOrder(row?.ORDERID)}
                >
                  <CheckCircleIcon className="size-4 fill-white/30" />
                  Confirm
                </button>
              </MenuItem>
            }
            {
              row?.paymentStatus !== 'canceled' &&
              <MenuItem>
                <button
                  type="button"
                  className="group flex w-full items-center gap-2 rounded-lg py-1 px-3 hover:bg-gray-200 cursor-pointer"
                  onClick={async () => { setOrderData(row); setSampleCollectionDate(format(row?.sampleCollectionDate, 'yyyy-MM-dd')); openModal(); await getAvailableProviders(format(row?.sampleCollectionDate, 'yyyy-MM-dd')); }}
                >
                  <UserPlusIcon className="size-4 fill-white/30" />
                  Assigned provider
                </button>
              </MenuItem>
            }
            {row?.due > 0 && (
              <MenuItem>
                <Link
                  href={`/user/order/due/${row?.ORDERID}`}
                  className="group flex w-full items-center gap-2 rounded-lg py-1 px-3 hover:bg-gray-200"
                >
                  <InboxArrowDownIcon className="size-4 fill-white/30" />
                  Due Collection
                </Link>
              </MenuItem>
            )}
            {row?.paymentStatus !== 'canceled' && (
              <MenuItem>
                <Link
                  href={`/user/order/update/${row?.ORDERID}`}
                  className="group flex w-full items-center gap-2 rounded-lg py-1 px-3 hover:bg-gray-200"
                >
                  <PencilIcon className="size-4 fill-white/30" />
                  Edit
                </Link>
              </MenuItem>
            )}
            {
              row?.paymentStatus !== 'canceled' &&
              <MenuItem>
                <button
                  onClick={() => handleCancelOrder(row?.ORDERID)}
                  className="group flex w-full items-center gap-2 rounded-lg py-1 px-3 hover:bg-gray-200 text-red-500 cursor-pointer"
                >
                  <TrashIcon className="size-4 fill-white/30" />
                  Cancel
                </button>
              </MenuItem>
            }
          </MenuItems>
        </Menu>
      ),
    },
  ];


  return (
    <div>
      {/* Table component */}
      <Table
        title="Orders"
        columns={columns}
        data={orders}
        caption={
          <div>
            <h1 className="hidden print:block pt-3 text-black text-lg font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <h2 className="hidden print:block text-black text-xl font-bold underline">
              Orders
            </h2>
          </div>
        }
        uniqueKey="ORDERID"
        customTdClass="py-0.5 print:py-0 leading-tight"
        responsive
        searchServer
        searchPlaceholder="ID/HID, name & contact no"
        tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-160px)]"
        customThClass="whitespace-nowrap bg-gray-200"
        sort
        print
        create={`/user/order/create`}
        tableStriped
        tableHover
        pagination
        totalPages={totalPages}
        limit={limit}
        backBtn={true}
        filterColumns
      />

      {isOpen && (
        <Modal
          onCloseModal={closeModal}
          openModal={isOpen}
          className="max-w-4xl"
          title={<Input
            type="date"
            label={<h4 className="text-xl md:text-nowrap text-wrap">Available providers for Order ID ${orderData?.ORDERID} on :</h4>}
            inline
            inlineClassName="md:flex justify-between w-full"
            value={sampleCollectionDate}
            onChange={async (e: any) => { setSampleCollectionDate(e.target.value); await getAvailableProviders(format(new Date(e.target.value), 'yyyy-MM-dd')); }}
          />}
          titleClassName="text-[#065a78]"
        >
          <div>



            <div className="border rounded-lg border-gray-200 p-3 bg-blue-50 mt-2 shadow-sm">
              {/* Patient Info Row */}
              <div className="flex flex-wrap items-center gap-2 md:gap-4 text-sm">
                {/* Patient Name */}
                <div className="flex items-center gap-1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 text-blue-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  <p className="font-medium text-gray-800 truncate">
                    {orderData?.patient?.name}
                  </p>
                </div>

                {/* Age & Gender */}
                <div className="flex items-center gap-1 text-gray-600">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 text-blue-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>
                    {(() => {
                      const age = orderData?.patient?.age;
                      const gender = orderData?.patient?.gender;
                      const ageParts = [];
                      if (age?.year > 0) ageParts.push(`${age.year}Y`);
                      if (age?.month > 0) ageParts.push(`${age.month}M`);
                      if (age?.day > 0) ageParts.push(`${age.day}D`);
                      const ageString = ageParts.join(' ');
                      const genderString = gender ? `| ${gender}` : '';
                      return `${ageString} ${genderString}`.trim();
                    })()}
                  </span>
                </div>

                {/* Location (Thana) */}
                {orderData?.patient?.thana && (
                  <div className="flex items-center gap-1 text-gray-600">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-blue-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <span>{orderData?.patient?.thana}</span>
                  </div>
                )}
              </div>

              {/* Hospital & Collection Date (Stacked on small screens) */}
              <div className="mt-2 flex flex-wrap gap-3 text-sm">
                {/* Hospital */}
                <div className="flex items-center gap-1 text-gray-700">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 text-blue-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                  <span>Hospital: {orderData?.hospital?.name}</span>
                </div>

                {/* Collection Date & Time */}
                <div className="flex items-center gap-1 text-gray-700">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 text-blue-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <span>
                    Collection: {format(orderData?.sampleCollectionDate, "dd-MMM-yyyy")},{" "}
                    {orderData?.timeSlot}
                  </span>
                </div>
              </div>
            </div>

            <div className="md:p-4 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableProviders ? availableProviders.map((slot: any) => (
                <div
                  key={slot?.timeSlot}
                  className="bg-white border border-gray-200 shadow-sm rounded-lg p-3 space-y-2 relative overflow-hidden"
                >
                  {/* loading animation */}
                  {loading && (
                    <div className="absolute w-full h-full bg-white/40 top-0 left-0 z-50 overflow-hidden">
                      <div className="absolute w-full h-full bg-gradient-to-r from-transparent via-white/60 to-transparent animate-shimmer" />
                    </div>
                  )}
                  {/* Time Slot Header */}
                  <div>
                    <div className={`text-base font-bold flex items-center gap-1 ${orderData?.timeSlot === slot?.timeSlot ? 'text-red-600 animate-shake' : 'text-blue-600'}`}>
                      <Clock className="w-4 h-4" />
                      {slot?.timeSlot}
                    </div>
                  </div>

                  {/* Provider Cards */}
                  {slot?.providers.map((provider: any) => (
                    <button
                      key={provider?.user?._id}
                      className="rounded-md bg-gray-50 hover:bg-blue-100 transition p-2 text-sm block w-full cursor-pointer"
                      onClick={async () => await handleAssignedProvider(provider?.user?._id, orderData?.ORDERID, sampleCollectionDate, slot?.timeSlot)}
                    >
                      <div className="flex justify-between font-medium text-gray-800 mb-1">
                        <span className="truncate">{provider?.user?.name}</span>
                        <span className="text-gray-400">{provider?.user?.phone}</span>
                      </div>
                      <div className="text-start border-t border-b border-gray-300 text-gray-500 text-[13px] mb-1 flex flex-wrap leading-tight">
                        <span className="text-blue-500 font-semibold pe-2">Zone:</span>{' '}
                        {provider?.user?.area?.length
                          ? provider.user.area.map((item: any, index: number) => (
                            <span key={index} className={`pe-1 block ${item === orderData?.patient?.thana ? 'text-green-600 animate-shake text-sm' : ''} `}>
                              {item}
                              {index < provider.user.area.length - 1 && ','}
                            </span>
                          ))
                          : 'N/A'}
                      </div>


                      {/* Status Grid */}
                      <div className="grid grid-cols-2 gap-1 text-[13px] leading-tight">
                        <div className="flex items-center gap-1 text-gray-600">
                          <Users className="w-3 h-3 text-blue-600" />
                          Assigned: {provider?.totalAssigned}
                        </div>
                        <div className="flex items-center gap-1 text-gray-600">
                          <Hourglass className="w-3 h-3 text-yellow-600" />
                          Pending: {provider?.pending}
                        </div>
                        <div className="flex items-center gap-1 text-gray-600">
                          <CheckCircle2 className="w-3 h-3 text-green-600" />
                          Confirmed: {provider?.confirmed}
                        </div>
                        <div className="flex items-center gap-1 text-gray-600">
                          <CheckCheck className="w-3 h-3 text-emerald-600" />
                          Completed: {provider?.completed}
                        </div>
                        <div className="flex items-center gap-1 text-gray-500 col-span-2">
                          <XCircle className="w-3 h-3 text-red-600" />
                          Canceled: {provider?.canceled}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ))
                : <LoadingComponent />}
            </div>
          </div>
        </Modal>
      )}

      {isPrinting && (
        <div style={{ display: "block" }}>
          <div ref={printRef}>
            <div className="max-w-[140mm] mx-auto">
              {[1, 2].map((item: any) => (
                <div
                  key={item}
                // className="break-before-page"
                >
                  <Invoice
                    data={moneyReceiptData}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
