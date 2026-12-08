"use client";

import React, { useEffect, useRef, useState } from "react";
import Table from "@/components/ui/table/Table";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { format } from "date-fns";
import {
  CheckIcon,
  EllipsisVerticalIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { printComponent } from "@/helpers/printUtility";
import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import tagRevalidate from "@/lib/tagRevalidate";
import Swal from "sweetalert2";
import Invoice from "@/components/invoice";
import { cancelAssignedProvider } from "@/api-services/assigned-provider/cancelAssignedProvider";
import { completeAssignedProvider } from "@/api-services/assigned-provider/completeAssignedProvider";

const pageStyle = `
  @page {
    size: A5 portrait;
    margin: 0;
  }` ;

export default function AssignedProviderTable({
  assignedProviders,
  totalPages,
  limit,
}: {
  assignedProviders: any[];
  totalPages: number;
  limit: number;
}) {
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

  // cancel assignment with provider
  const handleCancelAssignedProvider = (id: any, ORDERID: any) => {
    Swal.fire({
      title: `Cancel Assignment for ID HL-${ORDERID}`,
      html: `
        <label for="reason">Select a reason</label>
        <select id="reason" class="swal2-select" style="max-width: 100%; padding: 5px;">
          <option value="">-- Select a reason --</option>
          <option value="Provider requested cancellation">Provider requested cancellation</option>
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
        const payload = {
          cancellationReason: result.value,
        };
        const { data } = await cancelAssignedProvider(id, payload);
        if (data) {
          tagRevalidate("assigned-provider");
          tagRevalidate("order");
        }
      }
    });
  };

  // complete assignment with provider
  const handleCompleteAssignedProvider = (id: any, ORDERID: any) => {
    Swal.fire({
      title: `Complete Assignment for ID HL-${ORDERID}`,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, complete!",
      cancelButtonText: 'Back',
    }).then(async (result: any) => {
      if (result.isConfirmed) {
        const payload = {
          cancellationReason: result.value,
        };
        const { data } = await completeAssignedProvider(id);
        if (data) {
          tagRevalidate("assigned-provider");
          tagRevalidate("order");
        }
      }
    });
  };


  const columns = [
    {
      key: "ORDERID",
      label: "ORDERID",
      render: (row: any) => <button
        className="underline text-[#000186] print:no-underline cursor-pointer"
        onClick={() => handlePrintInvoice(row.ORDERID)}
      >
        {row.ORDERID}
      </button>
    },
    {
      key: "createdAt",
      label: "Entry",
      render: (row: any) => (
        <div className="leading-tight">
          <p className="text-nowrap">{format(row?.createdAt, "dd/MM/yyyy p")} </p>
          <p className="text-nowrap text-[13px] text-gray-600">By: {row?.createdBy?.name || 'N/A'} </p>
        </div>
      ),
    },
    {
      key: "scheduledDate",
      label: "Scheduled Date",
      customClass: "whitespace-nowrap",
      render: (row: any) => {
        return (
          <div className='flex gap-1'>
            <span className="inline-block text-nowrap">{format(row?.scheduledDate, "dd/MM/yyyy")} </span>
            <span className="inline-block text-nowrap">({row?.timeSlot}) </span>
          </div>
        );
      },
    },
    {
      key: "provider.name",
      label: "Provider",
    },
    {
      key: "order.hospital",
      label: "Hospital",
      render: (row: any) => (<p>{row?.order?.hospital?.name}</p>)
    },
    {
      key: "patientInfo",
      label: "Patient Info",
      customClass: "w-52",
      render: (row: any) => {
        const name = row?.order?.patient?.name || 'Walk-in-patient';
        const age = row?.order?.patient?.age;
        const gender = row?.order?.patient?.gender?.charAt(0)?.toUpperCase();
        const address = row?.order?.patient?.address;
        const thana = row?.order?.patient?.thana;

        const ageString = age
          ? `${age?.year > 0 ? `${age.year}Y ` : ''}${age?.month > 0 ? `${age.month}M ` : ''}${age?.day > 0 ? `${age.day}D` : ''}`.trim()
          : '';

        return (
          <div className="leading-tight text-sm">
            <p className="font-semibold truncate">{name}</p>
            {(ageString && gender) && (
              <p className="text-gray-600 whitespace-nowrap">
                {ageString} {gender && `| ${gender}`}
              </p>
            )}
            {address && (
              <p className="text-gray-500 truncate">{address}, {thana}</p>
            )}
          </div>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      render: (row: any) => {
        const status = row?.status?.toLowerCase();

        const statusColors: Record<string, { bg: string; text: string }> = {
          pending: { bg: 'bg-yellow-200', text: 'text-yellow-800' },
          confirmed: { bg: 'bg-blue-200', text: 'text-blue-800' },
          completed: { bg: 'bg-green-200', text: 'text-green-800' },
          canceled: { bg: 'bg-red-200', text: 'text-red-800' },
          'in-progress': { bg: 'bg-cyan-200', text: 'text-cyan-800' },
        };

        const { bg, text } = statusColors[status] || {
          bg: 'bg-gray-200',
          text: 'text-gray-800',
        };

        return (
          <div className="space-y-1">
            <p className={`${bg} ${text} font-medium rounded-full text-center w-24 px-2 py-[2px] capitalize`}>
              {status}
            </p>

            {status === "canceled" && row?.canceledBy && (
              <div className="text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-md p-1 mt-1">
                <p><span className="font-medium">By:</span> {row.canceledBy.name}</p>
                <p><span className="font-medium">Reason:</span> {row.cancellationReason}</p>
              </div>
            )}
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
              row?.status !== 'canceled' &&
              <>
                <MenuItem>
                  <button
                    onClick={() => handleCancelAssignedProvider(row?._id, row?.ORDERID)}
                    className="group flex w-full items-center gap-2 rounded-lg py-1 px-3 hover:bg-gray-200 text-red-500 cursor-pointer"
                  >
                    <TrashIcon className="size-4 fill-white/30" />
                    Cancel
                  </button>
                </MenuItem>
                {
                  ['pending', 'confirmed'].includes(row?.status) &&
                  <MenuItem>
                    <button
                      onClick={() => handleCompleteAssignedProvider(row?._id, row?.ORDERID)}
                      className="group flex w-full items-center gap-2 rounded-lg py-1 px-3 hover:bg-gray-200 text-green-500 cursor-pointer"
                    >
                      <CheckIcon className="size-4 fill-white/30" />
                      Mark as complete
                    </button>
                  </MenuItem>
                }
              </>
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
        title="Assigned Providers"
        columns={columns}
        data={assignedProviders}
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
        uniqueKey="_id"
        customTdClass="py-0.5 print:py-0 leading-tight"
        responsive
        searchServer
        searchPlaceholder="By ID & provider name"
        tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-160px)]"
        customThClass="whitespace-nowrap bg-gray-200"
        sort
        copyableColumns={["contactNo"]}
        print
        tableStriped
        tableHover
        pagination
        totalPages={totalPages}
        limit={limit}
        backBtn={true}
        filterColumns
      />


      {isPrinting && (
        <div style={{ display: "block" }}>
          <div ref={printRef}>
            <div className="max-w-[140mm] mx-auto">
              <div
              // className="break-before-page"
              >
                <Invoice
                  data={moneyReceiptData}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
