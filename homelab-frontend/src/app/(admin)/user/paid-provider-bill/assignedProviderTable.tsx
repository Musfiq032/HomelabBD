"use client";

import React, { useEffect, useRef, useState } from "react";
import Table from "@/components/ui/table/Table";
import { format } from "date-fns";
import { printComponent } from "@/helpers/printUtility";
import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import tagRevalidate from "@/lib/tagRevalidate";
import Swal from "sweetalert2";
import Invoice from "@/components/invoice";
import { deletePaidProviderBill } from "@/api-services/assigned-provider/deletePaidProviderBill";

const pageStyle = `
  @page {
    size: A5 portrait;
    margin: 0;
  }` ;

export default function AssignedProviderTable({
  assignedProviders,
  totalPages,
  limit,
  user,
}: {
  assignedProviders: any[];
  totalPages: number;
  limit: number;
  user: any;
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


  const handleDelete = (rowKey: any) => {
    // Implement delete logic here
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete bill!",
    }).then(async (result: any) => {
      if (result.isConfirmed) {
        await deletePaidProviderBill(rowKey);
        await tagRevalidate("assigned-provider");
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
      key: "paidAt",
      label: "Paid At",
      customClass: "whitespace-nowrap",
      render: (row: any) => {
        return (
          <span className="inline-block">{format(row?.paidAt, "dd/MM/yyyy p")} </span>
        );
      },
    },
    {
      key: "paidBy",
      label: "Paid By",
      render: (row: any) => (
        <div className="font-medium text-nowrap">
          {row?.paidBy?.name}
        </div>
      ),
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
      key: "amount",
      label: "Paid",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.amount?.toFixed(2)}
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
  ];


  return (
    <div>
      {/* Table component */}
      <Table
        title="Paid Provider Bills"
        columns={columns}
        data={assignedProviders}
        caption={
          <div>
            <h1 className="hidden print:block pt-3 text-black text-lg font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <h2 className="hidden print:block text-black text-xl font-bold underline">
              Paid Provider Bills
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
        onDelete={['super_admin', 'admin'].includes(user?.role) ? handleDelete : undefined}
        action={['super_admin', 'admin'].includes(user?.role) ? true : false}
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
