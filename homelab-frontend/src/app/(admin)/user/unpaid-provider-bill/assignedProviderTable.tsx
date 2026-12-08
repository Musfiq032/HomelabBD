"use client";

import React, { useEffect, useRef, useState } from "react";
import Table from "@/components/ui/table/Table";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { format } from "date-fns";
import {
  EllipsisVerticalIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { printComponent } from "@/helpers/printUtility";
import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import tagRevalidate from "@/lib/tagRevalidate";
import Swal from "sweetalert2";
import Invoice from "@/components/invoice";
import { cancelAssignedProvider } from "@/api-services/assigned-provider/cancelAssignedProvider";
import Button from "@/components/ui/button/Button";
import { payProviderBill } from "@/api-services/assigned-provider/payProviderBill";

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

  // pay assignment bill to provider
  const handlePayBillProvider = (id: any, data: any) => {
    Swal.fire({
      title: `Pay assigned provider Bill for ID HL-${data?.ORDERID}`,
      html: `
        <label for="amount" class="font-semibold text-teal-700">Enter payable amount</label>
    <input type="number" name="amount" id="amount" value="${data?.order?.collectionCharge}" class="swal2-input" style="max-width: 100%; padding: 5px;"/>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, Pay Now!",
      cancelButtonText: 'Back',
      preConfirm: () => {
        const amount = (document.getElementById("amount") as HTMLSelectElement)?.value;
        if (!amount) {
          Swal.showValidationMessage("You must Enter a amount.");
          return false;
        }
        return amount;
      },
    }).then(async (result: any) => {
      if (result.isConfirmed) {
        const payload = {
          amount: Number(result.value),
        };
        const { data } = await payProviderBill(id, payload);
        if (data) {
          tagRevalidate("assigned-provider");
        }
      }
    });
  };
  

  const columns = [
    {
      key: "ORDERID",
      label: "ORDERID",
      render: (row: any) =>  <button
        className="underline text-[#000186] print:no-underline cursor-pointer"
        onClick={() => handlePrintInvoice(row.ORDERID)}
      >
        {row.ORDERID}
      </button>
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
      key: "completedAt",
      label: "Collected At",
      customClass: "whitespace-nowrap",
      render: (row: any) => {
        return (
            <span className="inline-block">{format(row?.completedAt, "dd/MM/yyyy p")} </span>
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
      key: "subtotal",
      label: "Subtotal",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.order?.subtotal.toFixed(2)}
        </div>
      ),
    },
    {
      key: "discountAmount",
      label: "Disount",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.order?.discountAmount?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "collectionCharge",
      label: "C/C",
      customClass: "text-right w-24 ",
      render: (row: any) => (
        <div className="text-right font-medium ">
          {row?.order?.collectionCharge?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "materialCost",
      label: "M/C",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.order?.materialCost?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "total",
      label: "Total",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.order?.total?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "refundAmount",
      label: "Refund",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.order?.refundAmount?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "receivedAmount",
      label: "Received",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.order?.receivedAmount?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "due",
      label: "Due",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.order?.due?.toFixed(2)}
        </div>
      ),
    },  
    {
      key: "status",
      label: "Collection Status",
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
      key: "action",
      label: "Action",
      customClass: "bg-white sticky right-0 print:hidden w-16 z-[941]",
      customDataClass: (row: any) =>
        "sticky right-0  w-16 bg-white 2xl:bg-transparent print:hidden z-[940]",
      render: (row: any) => (
        <Button
         variant="primary"
         className="text-nowrap"
         onClick={() => handlePayBillProvider(row?._id, row)}
      
        >
          Pay Provider Bill
        </Button>
      ),
    },
  ];


  return (
    <div>
      {/* Table component */}
      <Table
        title="Unpaid Provider Bills"
        columns={columns}
        data={assignedProviders}
        caption={
          <div>
            <h1 className="hidden print:block pt-3 text-black text-lg font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <h2 className="hidden print:block text-black text-xl font-bold underline">
              Unpaid provider bill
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
