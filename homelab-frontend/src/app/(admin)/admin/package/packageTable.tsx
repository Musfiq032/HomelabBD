"use client";

import { deletePackage } from "@/api-services/package/deletePackage";
import Table from "@/components/ui/table/Table";
import { getUser } from "@/lib/getUser";
import tagRevalidate from "@/lib/tagRevalidate";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function PackageTable({
  packages,
  totalPages,
  limit,
}: {
  packages: any[];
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
        <div className="flex items-center gap-3">
          {row?.imgURL && (
            <div className="w-16 h-12 rounded-lg overflow-hidden bg-gray-100 ring ring-gray-300">
              <img src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${row?.imgURL}`} alt={row?.name} className="object-cover w-full h-full" />
            </div>
          )}
          <span className="truncate font-medium text-gray-800">{row?.name}</span>
        </div>
      )
    },
    { key: "serviceGroup.name", label: "Category" },
    {
      key: "services", label: "Services",
      render: (row: any) => (
        <div className="truncate w-48 leading-none">
          {row?.services?.map((service: any, index: number) => {
            return <p key={index}>{index + 1}. {service?.name}</p>
          })}
        </div>
      )
    },
    { key: "subtotal", label: "Subtotal" },
    { key: "discountPercentage", label: "Disc %" },
    { key: "discountAmount", label: "Disc" },
    { key: "total", label: "Total" },
    {
      key: "hospital", label: "Hospital",
      render: (row: any) => (
        <div>
          {row?.hospital?.name}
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
    router.push(`/admin/package/update/${rowKey}`);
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
        await deletePackage(rowKey);
        await tagRevalidate('package')
      }
    })
  };


  return (
    <div className="px-3">
      {/* Table component */}
      <Table
        title="Packages List"
        columns={columns}
        data={packages}
        uniqueKey="_id"
        customThClass="whitespace-nowrap bg-gray-200"
        create="/admin/package/create"
        onEdit={handleEdit}
        onDelete={role === "super_admin" && handleDelete}
        action={true}
        responsive
        searchServer
        searchPlaceholder={"By name & service"}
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
