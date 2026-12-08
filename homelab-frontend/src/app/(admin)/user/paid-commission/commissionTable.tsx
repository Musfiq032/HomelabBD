"use client";

import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import Table from "@/components/ui/table/Table";
import { printComponent } from "@/helpers/printUtility";
import tagRevalidate from "@/lib/tagRevalidate";
import React, { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import Invoice from "@/components/invoice";
import Swal from "sweetalert2";
import { deleteCommissionReceived } from "@/api-services/commission-received/deleteCommissionReceived";

const pageStyle = `
  @page {
    size: A5 portrait;
    margin: 0;
  }` ;

export default function CommissionTable({
  commissions,
  user,
  totalPages,
  limit,
}: {
  commissions: any[];
  user: any;
  totalPages: number;
  limit: number;
}) {
  // money receipt print
  const [isPrinting, setIsPrinting] = useState(false);
  const printRef = useRef(null);
  const [moneyReceiptData, setMoneyReceiptData] = useState();

  // print related function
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
      confirmButtonText: "Yes, delete it!",
    }).then(async (result: any) => {
      if (result.isConfirmed) {
        await deleteCommissionReceived(rowKey);
        await tagRevalidate("commission-received");
      }
    });
  };


  const columns = [
    {
      key: "ORDERID",
      label: "ORDERID",
      customClass: "whitespace-nowrap",
      render: (row: any) => {
        return (
          <button
            className="underline text-[#000186] print:no-underline cursor-pointer"
            onClick={() => handlePrintInvoice(row.ORDERID)}
          >
            {row.ORDERID}
          </button>
        );
      },
    },
    {
      key: "createdAt",
      label: "Entry",
      customClass: "whitespace-nowrap",
      render: (row: any) => {
        return (
          <div>
            <span className="inline-block text-nowrap">{format(row?.createdAt, "dd/MM/yyyy p")} </span>
            <br />
            <span className="text-xs text-gray-500">By: {row?.createdBy?.name ?? "N/A"}</span>
          </div>
        );
      },
    },
    {
      key: "orderItems",
      label: "Service",
      render: (row: any) => (
        <ul className='pl-4 list-disc'>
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
      key: "amount",
      label: "Commission",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium text-[#000186]">
          {row?.amount?.toFixed(2)}
        </div>
      ),
    },
  ];

  return (
    <div className="px-3">
      {/* Table component */}
      <Table
        title="Paid Commissions"
        columns={columns}
        data={commissions}
        caption={
          <div>
            <h1 className="hidden print:block pt-3 text-black text-lg font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <h2 className="hidden print:block text-black text-xl font-bold underline">
              Paid Commissions
            </h2>
          </div>
        }
        uniqueKey="_id"
        customTdClass="py-0.5 print:py-0 leading-tight"
        responsive
        searchServer
        searchPlaceholder="Search by order id"
        tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-160px)]"
        customThClass="whitespace-nowrap bg-gray-200"
        sort
        copyableColumns={["contactNo"]}
        print
        onDelete={['super_admin', 'admin'].includes(user?.role) ? handleDelete : undefined}
        action={['super_admin', 'admin'].includes(user?.role) ? true : false}
        tableStriped
        tableHover
        pagination
        customTfClass="text-right whitespace-nowrap"
        totalPages={totalPages}
        limit={limit}
        backBtn={true}
        filterColumns
      />


      {isPrinting && (
        <div style={{ display: "none" }}>
          <div ref={printRef} >
            <div className="w-[140mm] mx-auto">
              <Invoice data={moneyReceiptData} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
