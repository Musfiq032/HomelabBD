"use client";

import { deleteEmployee } from "@/api-services/employee/deleteEmployee";
import Table from "@/components/ui/table/Table";
import tagRevalidate from "@/lib/tagRevalidate";
import { format } from "date-fns";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React from "react";
import Swal from "sweetalert2";

export default function EmployeeTable({
  employees,
  user,
  totalPages,
  limit,
}: {
  employees: any[];
  user: any;
  totalPages: number;
  limit: number;
}) {
  const router = useRouter();

  const columns = [
    {
      key: "name",
      label: "Employee",
      render: (row: any) => (
        <div className="flex items-center gap-3 whitespace-nowrap">
          {
            <div className="w-16 h-16 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden shrink-0">
              {row?.imgURL ? (
                <Image
                  src={row?.imgURL}
                  alt={row?.name}
                  className="object-cover w-full h-full"
                  width={64}
                  height={64}
                />
              ) : (
                <span className="text-gray-400 text-xs leading-none text-center">
                  No Image
                </span>
              )}
            </div>
          }
          <div className="leading-tight">
            <span className="font-medium text-[13px]">
              {row?.name} (ID: {row?.employeeId}){" "}
            </span>
            <span className="text-gray-700 block">{row?.designation}</span>
            <span className="text-gray-700 block">{row?.department}</span>
          </div>
        </div>
      ),
    },
    {
      key: "gender",
      label: "Gender",
      render: (row: any) => <div className="capitalize">{row?.gender}</div>,
    },
    {
      key: "contactNo",
      label: "Address",
      render: (row: any) => (
        <div className="flex flex-col">
          <span>Contact: {row?.contactNo}</span>
          <span>Email: {row?.email}</span>
          <span>{row?.address}</span>
        </div>
      ),
    },
    { key: "NID", label: "NID" },
    {
      key: "dateOfJoining",
      label: "Join Date",
      render: (row: any) => <div>{format(row?.dateOfJoining, "d/MMM/y")}</div>,
    },
    {
      key: "baseSalary",
      label: "Basic",
      customClass: "text-right text-nowrap",
      render: (row: any) => <div className="text-right">{row?.baseSalary}</div>,
    },
    {
      key: "salary",
      label: "Salary",
      customClass: "text-right text-nowrap",
      render: (row: any) => <div className="text-right">{row?.salary}</div>,
    },
    {
      key: "status",
      label: "Status",
      customClass: "text-center",
      render: (row: any) => (
        <div
          className={
            row.status === "active"
              ? "bg-[#28A745]/[.12] text-[#28A745] font-medium rounded-full text-center w-20 mx-auto"
              : "bg-[#FF0000]/[.12] text-[#FF0000] font-medium rounded-full text-center w-20 !py-0 mx-auto"
          }
        >
          {row?.status}
        </div>
      ),
    },
  ];

  const handleEdit = (rowKey: any) => {
    // Implement edit logic here
    router.push(`/hr/employee/update/${rowKey}`);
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
    }).then(async (result) => {
      if (result.isConfirmed) {
        await deleteEmployee(rowKey);
        await tagRevalidate("employee");
      }
    });
  };

  return (
    <div className="px-3">
      {/* Table component */}
      <Table
        title="Employee"
        columns={columns}
        data={employees}
        uniqueKey="employeeId"
        customTfClass="text-right whitespace-nowrap"
        customTdClass="py-1 text-sm leading-tight"
        customThClass="bg-gray-200"
        create="/hr/employee/create"
        onEdit={handleEdit}
        onDelete={user?.role === "super_admin" && handleDelete}
        action={true}
        customActionClass="2xl:bg-transparent"
        responsive
        searchServer
        searchPlaceholder="Name, designation, department..."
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
