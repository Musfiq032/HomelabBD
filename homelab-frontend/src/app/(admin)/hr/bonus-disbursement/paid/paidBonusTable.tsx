"use client";

import Table from "@/components/ui/table/Table";
import tagRevalidate from "@/lib/tagRevalidate";
import { format } from "date-fns";
import { useSearchParams } from "next/navigation";
import React from "react";
import Swal from "sweetalert2";
import { deleteBonus } from "@/api-services/bonus/deleteBonus";

export default function PaidBonusTable({
  bonuses,
  user,
  totalPages,
  limit,
}: {
  bonuses: any[];
  user: any;
  totalPages: number;
  limit: number;
}) {
  const searchParams = useSearchParams();

  const bonus = searchParams.get("bonus");
  const page = searchParams.get("page") ?? "1";

  const columns = [
    {
      key: "employee.name",
      label: "Employee",
      render: (row: any) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden shrink-0">
            {row?.employee?.imgPath ? (
              <img
                src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${row?.employee?.imgPath}`}
                alt={row?.name}
                className="object-cover w-full h-full"
              />
            ) : (
              <span className="text-gray-400 text-[10px] leading-none text-center text-wrap">
                No Image
              </span>
            )}
          </div>
          <div>
            <span className="font-medium text-[13px]">
              {row?.employee?.name} (ID: {row?.employee?.employeeId}){" "}
            </span>
            <span className="text-gray-700 block">
              {row?.employee?.designation}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "row.employee.department",
      label: "Department",
      render: (row: any) => row?.employee?.department,
    },
    {
      key: "createdAt",
      label: "Pay Date",
      render: (row: any) => <div>{format(row?.createdAt, "d/MM/y p")}</div>,
    },
    {
      key: "amount",
      label: "Amount",
      customClass: "text-right text-nowrap",
      render: (row: any) => <div className="text-right">{row?.amount}</div>,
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
        await deleteBonus(rowKey);
        await tagRevalidate("bonus");
      }
    });
  };

  return (
    <div className="px-3">
      {/* Table component */}
      <Table
        title={
          <div>
            <h1>
              Paid bonus for <span className="capitalize">{bonus}</span>
            </h1>
          </div>
        }
        caption={
          <div className="hidden print:block print:border-gray-600 border-b-4 border-double mb-2">
            <h1 className="hidden print:block pt-3 text-black text-xl font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <div className="hidden print:flex items-baseline justify-center gap-1">
              <h2 className="text-black text-xl font-bold">Paid bonus</h2>
              <p className="text-sm font-medium text-red-500">
                {" "}
                (Sheet {page}/{Math.ceil(totalPages / limit)})
              </p>
            </div>
            <p className="text-black text-lg font-bold capitalize">{bonus}</p>
          </div>
        }
        columns={columns}
        data={bonuses}
        uniqueKey="bonusId"
        customTfClass="text-right whitespace-nowrap"
        customTdClass="py-1 text-sm leading-tight print:py-0.5 print:font-arial whitespace-nowrap"
        customThClass="bg-gray-200"
        onDelete={user?.role === "super_admin" && handleDelete}
        action={
          user?.role === "super_admin" || user?.role === "admin" ? true : false
        }
        customActionClass="2xl:bg-transparent"
        responsive
        searchServer
        searchPlaceholder="Name, designation or id..."
        sort
        print
        serialized
        tableStriped
        tableHover
        tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-165px)]"
        pagination
        totalPages={totalPages}
        limit={limit}
        backBtn={true}
      />
    </div>
  );
}
