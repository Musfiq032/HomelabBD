"use client";

import { deleteServiceGroup } from "@/api-services/service-group/deleteServiceGroup";
import Table from "@/components/ui/table/Table";
import { getUser } from "@/lib/getUser";
import tagRevalidate from "@/lib/tagRevalidate";
import { IServiceGroup } from "@/types/service-group";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function ServiceGroupTable({
  serviceGroups,
}: {
  serviceGroups: IServiceGroup[];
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
    { key: "name", label: "Name" },
    { key: "type", label: "Type" },
    {
      key: "status",
      label: "Status",
      render: (row: any) => (
        <div
          className={
            row.status === "active"
              ? "bg-[#28A745]/[.12] text-[#28A745] font-medium rounded-full text-center w-20 !py-0"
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
    router.push(`/admin/service-group/update/${rowKey}`);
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
        await deleteServiceGroup(rowKey);
        await tagRevalidate("service-group");
      }
    });
  };

  return (
    <div className="px-3">
      {/* Table component */}
      <Table
        title="Service Group"
        columns={columns}
        data={serviceGroups}
        uniqueKey="_id"
        customThClass="bg-gray-200 whitespace-nowrap"
        customTdClass="align-top pt-0.5 pb-0 leading-tight text-sm whitespace-nowrap print:whitespace-normal"
        customTfClass="text-right whitespace-nowrap"
        customActionClass="xl:bg-transparent"
        create={
          role === "super_admin" ? "/admin/service-group/create" : undefined
        }
        onEdit={handleEdit}
        onDelete={role === "super_admin" ? handleDelete : undefined}
        action={["super_admin", "admin"].includes(role) && true}
        responsive
        search
        sort
        print
        serialized
        tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-165px)]"
        tableHover
        tableStriped
        backBtn={true}
      />
    </div>
  );
}
