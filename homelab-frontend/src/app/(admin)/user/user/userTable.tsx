/* eslint-disable @next/next/no-img-element */
"use client";

import Table from "@/components/ui/table/Table";
import React from "react";

export default function UserTable({
  users,
  totalPages,
  limit,
}: {
  users: any[];
  totalPages: number;
  limit: number;
}) {
  const columns = [
    {
      key: "name",
      label: "Name",
    },
    { key: "phone", label: "Phone/user name" },
    { key: "email", label: "Email" },
    {
      key: "address",
      label: "Address",
    },
    {
      key: "status",
      label: "Status",
      render: (row: any) => (
        <div
          className={
            row.status === "active"
              ? "bg-[#28A745]/[.12] text-[#28A745] font-medium rounded-full text-center w-20"
              : "bg-[#FF0000]/[.12] text-[#FF0000] font-medium rounded-full text-center w-20 !py-0"
          }
        >
          {row?.status}
        </div>
      ),
    },
  ];

  return (
    <div className="px-3">
      {/* Table component */}
      <Table
        title="Users"
        caption={
          <h2 className="hidden print:block text-2xl font-bold">Users</h2>
        }
        columns={columns}
        data={users}
        uniqueKey="_id"
        tableHover
        tableStriped
        customThClass="whitespace-nowrap bg-gray-200"
        customTdClass="pt-0.5 pb-0 print:whitespace-normal leading-tight"
        customTfClass="text-right whitespace-nowrap"
        customActionClass="2xl:bg-transparent"
        responsive
        print
        tableHeightClass="2xl:h-[calc(100vh-170px)] h-[calc(100vh-165px)]"
        backBtn={true}
        searchServer
        searchPlaceholder="Search by name & phone..."
        copyableColumns={["phone"]}
        pagination
        totalPages={totalPages}
        limit={limit}
        filterColumns={true}
      />
    </div>
  );
}

