"use client";

import { deleteServiceDivision } from "@/api-services/service-division/deleteServiceDivision";
import Table from "@/components/ui/table/Table";
import { getUser } from "@/lib/getUser";
import tagRevalidate from "@/lib/tagRevalidate";
import { IServiceDivision } from "@/types/service-division";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function ServiceDivisionTable({
  serviceDivisions,
}: {
  serviceDivisions: IServiceDivision[];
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
    router.push(`/admin/service-division/update/${rowKey}`);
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
        await deleteServiceDivision(rowKey);
        await tagRevalidate('service-division')
      }
    })
  };


  return (
    <div>
      {/* Table component */}
      <Table
        title="Service Division"
        columns={columns}
        data={serviceDivisions}
        uniqueKey="_id"
        customTfClass="text-right whitespace-nowrap"
        create={role === "super_admin" ? "/admin/service-division/create" : undefined}
        onEdit={handleEdit}
        onDelete={handleDelete}
        action={role === "super_admin" && true}
        responsive
        search
        sort
        print
        serialized
        backBtn={true}
      />
    </div>
  );
}
