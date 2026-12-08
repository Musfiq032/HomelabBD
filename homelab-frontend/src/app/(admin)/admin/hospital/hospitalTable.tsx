"use client";

import { deleteHospital } from "@/api-services/hospital/deleteHospital";
import Table from "@/components/ui/table/Table";
import { getUser } from "@/lib/getUser";
import tagRevalidate from "@/lib/tagRevalidate";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function HospitalTable({
  hospitals,
  totalPages,
  limit,
}: {
  hospitals: any[];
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
      key: "name", label: "Name",
      render: (row: any) => (
        <div className="flex items-center gap-2">
          {row?.imgURL && (
            <img src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${row?.imgURL}`} alt={row.name} className="w-10 h-10 rounded-full object-contain ring ring-gray-300" />
          )}
          <span className="truncate">{row.name}</span>
        </div>
      )
    },
    { key: "code", label: "Code" },
    {
      key: "address", label: "Address",
      render: (row: any) => (
        <div className="truncate w-48">
          {row?.address}
        </div>
      )
    },
    {
      key: "status", label: "Status",
      render: (row: any) => (
        <div className={row.status === 'active' ? 'bg-[#28A745]/[.12] text-[#28A745] font-medium rounded-full text-center w-20' : 'bg-[#FF0000]/[.12] text-[#FF0000] font-medium rounded-full text-center w-20 !py-0'}>
          {row?.status}
        </div>
      )
    }
  ];

  const handleEdit = (rowKey: any) => {
    // Implement edit logic here
    router.push(`/admin/hospital/update/${rowKey}`);
  };

  const handleDelete = (rowKey: any) => {
    // Implement delete logic here
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        await deleteHospital(rowKey);
        await tagRevalidate('hospital')
      }
    })
  };


  return (
    <div className="px-3">
      {/* Table component */}
      <Table
        title="Hospital List"
        columns={columns}
        data={hospitals}
        uniqueKey="_id"
        customTfClass="text-right whitespace-nowrap"
        create="/admin/hospital/create"
        onEdit={handleEdit}
        onDelete={role === "super_admin" && handleDelete}
        action={true}
        responsive
        searchServer
        searchPlaceholder={"Search by name"}
        sort
        print
        serialized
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
