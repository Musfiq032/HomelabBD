/* eslint-disable @next/next/no-img-element */
"use client";

import { deleteUser } from "@/api-services/user/deleteUser";
import Table from "@/components/ui/table/Table";
import { calculateDOBToAge } from "@/helpers/calculateDOBToAge";
import { getUser } from "@/lib/getUser";
import tagRevalidate from "@/lib/tagRevalidate";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function UserTable({
  users,
  totalPages,
  limit,
}: {
  users: any[];
  totalPages: number;
  limit: number;
}) {

  const [role, updateRole] = useState("");
  const router = useRouter();
  const user = getUser();

  useEffect(() => {
    // Check if running on the client side
    if (typeof window !== "undefined") {
      if (user) {
        updateRole(user.role);
      }
    }
  }, [user]);


  const columns = [
    {
      key: "name",
      label: "Name",
      render: (row: any) => (
        <div className="leading-none">
          <p className="font-semibold">{row?.name}</p>
          <div className="truncate flex">
            <p className="text-sm text-gray-600">
              Age: {row?.DOB ? (calculateDOBToAge(row.DOB))?.ageString : "N/A"}
            </p>
            <p className="text-sm text-gray-600 capitalize">, {row?.gender || "N/A"}</p>
          </div>
        </div>
      ),
    },
    { key: "phone", label: "Phone/user name" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role" },
    {
      key: "permission",
      label: "Permission",
      render: (row: any) => (
        <div>
          {row?.permission &&
            row?.permission.map((item: any) => (
              <p className="leading-tight whitespace-nowrap" key={item}>
                {item}
              </p>
            ))}
        </div>
      ),
    },
    {
      key: "area",
      label: "Area",
      render: (row: any) => (
        <div>
          {row?.area &&
            row?.area.map((item: any) => (
              <p className="leading-tight whitespace-nowrap" key={item}>
                {item}
              </p>
            ))}
        </div>
      ),
    },
    { key: "referredBy", label: "Referred By" },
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

  const handleEdit = (rowKey: any) => {
    // Implement edit logic here
    router.push(`/admin/user/update/${rowKey}`);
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
        await deleteUser(rowKey);
        await tagRevalidate("user");
      }
    });
  };

  return (
    <div className="px-3">
      {/* Table component */}
      <Table
        title="User"
        caption={
          <h2 className="hidden print:block text-2xl font-bold">User</h2>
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
        create="/admin/user/create"
        onEdit={handleEdit}
        onDelete={role === "super_admin" ? handleDelete : undefined}
        action={true}
        responsive
        print
        serialized
        tableHeightClass="2xl:h-[calc(100vh-170px)] h-[calc(100vh-165px)]"
        backBtn={true}
        searchServer
        searchPlaceholder="Name, phone, role & referred by"
        copyableColumns={["phone"]}
        pagination
        totalPages={totalPages}
        limit={limit}
        filterColumns={true}
      />
    </div>
  );
}

