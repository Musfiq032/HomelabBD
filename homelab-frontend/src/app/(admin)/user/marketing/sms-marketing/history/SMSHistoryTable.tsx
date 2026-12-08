"use client";

import Table from "@/components/ui/table/Table";
import tagRevalidate from "@/lib/tagRevalidate";
import { format } from "date-fns";
import { useSearchParams } from "next/navigation";
import React from "react";
import Swal from "sweetalert2";
import { deleteSMS } from "@/api-services/sms/deleteSMS";

const pageStyle = `
@page{
    size: landscape;
    margin: 0px;  
}
`;

export default function SMSHistoryTable({
  smses,
  user,
  totalPages,
  limit,
}: {
  smses: any[];
  user: any;
  totalPages: number;
  limit: number;
}) {
  const searchParams = useSearchParams();

  const page = searchParams.get("page") ?? "1";

  const columns = [
    {
      key: "createdAt",
      label: "Sent by",
      render: (row: any) => <div className="text-nowrap">
        <span className="font-medium">By:</span> {row?.createdBy?.name} <br />
        {format(row?.createdAt, "d/MM/y p")}
      </div>,
    },
    {
      key: "numbers",
      label: "Numbers",
      render: (row: any) => <div className="max-w-md">{row?.numbers}</div>,
    },
    {
      key: "totalNumbers",
      label: "Total Numbers",
      customClass: "text-center text-nowrap",
      render: (row: any) => <div className="text-center">{row?.totalNumbers}</div>,
    },
    {
      key: "smsCount",
      label: "SMS Count",
      customClass: "text-center text-nowrap",
      render: (row: any) => <div className="text-center">{row?.smsCount}</div>,
    },
    {
      key: "message",
      label: "Message",
    },
    {
      key: "note",
      label: "Note",
    },

  ];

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
    }).then(async (result) => {
      if (result.isConfirmed) {
        await deleteSMS(rowKey);
        await tagRevalidate("sms");
      }
    });
  };

  return (
    <div className="px-3">
      {/* Table component */}
      <Table
        title={
          <div>
            <h1 className="flex items-baseline gap-1">
              SMS History
              <p className="text-sm font-medium text-red-500">
                {" "}
                (Sheet {page}/{Math.ceil(totalPages / limit)})
              </p>
            </h1>
          </div>
        }
        caption={
          <div className="hidden print:block print:border-gray-600 border-b-4 border-double mb-2">
            <h1 className="hidden print:block pt-3 text-black text-xl font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <div className="hidden print:flex items-baseline justify-center gap-1">
              <h2 className="text-black text-xl font-bold">SMS History</h2>
              <p className="text-sm font-medium text-red-500">
                {" "}
                (Sheet {page}/{Math.ceil(totalPages / limit)})
              </p>
            </div>
          </div>
        }
        columns={columns}
        data={smses}
        uniqueKey="_id"
        customTfClass="text-right whitespace-nowrap"
        customTdClass="text-sm leading-tight print:py-0.5 print:font-arial border border-gray-400"
        customThClass="bg-gray-200 border-b border-gray-400"
        onDelete={user?.role === "super_admin" && handleDelete}
        action={
          user?.role === "super_admin" ? true : false
        }
        customActionClass="2xl:bg-transparent"
        responsive
        searchServer
        searchPlaceholder="By numbers or message..."
        print
        pageStyle={pageStyle}
        tableStriped
        tableHover
        tableHeightClass="2xl:h-[calc(100vh-215px)] h-[calc(100vh-195px)]"
        pagination
        totalPages={totalPages}
        limit={limit}
        backBtn={true}
        copyableColumns={["numbers"]}
      />
    </div>
  );
}
