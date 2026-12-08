"use client";

import React, { useEffect, useRef, useState } from "react";
import Table from "@/components/ui/table/Table";
import { format } from "date-fns";
import { printComponent } from "@/helpers/printUtility";
import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import { refundOrder } from "@/api-services/order/refundOrder";
import tagRevalidate from "@/lib/tagRevalidate";
import Swal from "sweetalert2";
import Invoice from "@/components/invoice";
import ReactStars from 'react-rating-star-with-type'
import { deleteRating } from "@/api-services/rating/deleteRating";

const pageStyle = `
  @page {
    size: A5 portrait;
    margin: 0;
  }` ;

export default function FeedBackTable({
  feedbacks,
  totalPages,
  limit,
  user,
}: {
  feedbacks: any[];
  totalPages: number;
  limit: number;
  user: any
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

  // Delete feedback
  const handleDelete = (id: any) => {
    // Implement delete logic here
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, Delete Feedback!",
      cancelButtonText: "Back",
    }).then(async (result: any) => {
      if (result.isConfirmed) {
        await deleteRating(id);
        await tagRevalidate("rating");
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
      label: "Date",
            render: (row: any) => {
        return (
            <span className="inline-block text-nowrap">{format(row?.createdAt, "dd/MM/yyyy p")} </span>
        );
      },
    },
    {
      key: "rating",
      label: "Rating",
      render: (row: any) => (
        <div className="flex items-center gap-1">
          <ReactStars 
    value={row?.rating}  
    isEdit={false}  
    />
          {row?.rating}
        </div>
      ),
    },
    {
      key: "message",
      label: "Message",
    }
  ];


  return (
    <div>
      {/* Table component */}
      <Table
        title="User Feedbacks"
        columns={columns}
        data={feedbacks}
        caption={
          <div>
            <h1 className="hidden print:block pt-3 text-black text-lg font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <h2 className="hidden print:block text-black text-xl font-bold underline">
              User Feedbacks
            </h2>
          </div>
        }
        uniqueKey="_id"
        customTdClass="py-0.5 print:py-0 leading-tight"
        responsive
        searchServer
        searchPlaceholder="By message & rating..."
        tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-160px)]"
        customThClass="whitespace-nowrap bg-gray-200"
        sort
        print
        tableStriped
        onDelete={user?.role === "super_admin" && handleDelete}
        action={user?.role === "super_admin" ? true: false}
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
