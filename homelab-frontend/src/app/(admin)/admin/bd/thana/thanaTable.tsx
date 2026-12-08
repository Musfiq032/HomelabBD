"use client";

import { deleteThana } from "@/api-services/bd/thana/deleteThana";
import Table from "@/components/ui/table/Table";
import { getUser } from "@/lib/getUser";
import tagRevalidate from "@/lib/tagRevalidate";
import { IThana } from "@/types/bd";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function ThanaTable({ thanas }: { thanas: IThana[] }) {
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
    { key: "id", label: "ID" },
    { key: "district_id", label: "District ID" },
    { key: "bn_name", label: "BN Name" },
  ];

  const handleEdit = (rowKey: any) => {
    // Implement edit logic here
    router.push(`/admin/bd/thana/update/${rowKey}`);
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
        await deleteThana(rowKey);
        await tagRevalidate("thana");
      }
    });
  };

  return (
    <div>
      {/* Table component */}
      <Table
        title="Thana"
        caption={
          <h2 className="text-xl font-bold print:mt-5 hidden print:block">
            Thana
          </h2>
        }
        columns={columns}
        data={thanas}
        uniqueKey="id"
        customThClass="hitespace-nowrap bg-gray-200"
        customTdClass="pb-0 pt-0.5"
        customTfClass="text-right whitespace-nowrap"
        create={role === "super_admin" ? "/admin/bd/thana/create" : undefined}
        onEdit={handleEdit}
        onDelete={handleDelete}
        action={role === "super_admin" && true}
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
