"use client";

import { deleteDistrict } from "@/api-services/bd/distsrict/deleteDistrict";
import Table from "@/components/ui/table/Table";
import { getUser } from "@/lib/getUser";
import tagRevalidate from "@/lib/tagRevalidate";
import { IDistrict } from "@/types/bd";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function DistrictTable({
  districts,
}: {
  districts: IDistrict[];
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
    { key: "id", label: "ID" },
    { key: "bn_name", label: "BN Name" },
    { key: "lat", label: "Lat" },
    { key: "long", label: "Long" },
  ];

  const handleEdit = (rowKey: any) => {
    // Implement edit logic here
    router.push(`/admin/bd/district/update/${rowKey}`);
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
        await deleteDistrict(rowKey);
        await tagRevalidate("district");
      }
    });
  };

  return (
    <div>
      {/* Table component */}
      <Table
        title="District"
        caption={
          <h2 className="text-xl font-bold print:mt-5 hidden print:block">
            District
          </h2>
        }
        columns={columns}
        data={districts}
        uniqueKey="id"
        customThClass="hitespace-nowrap bg-gray-200"
        customTdClass="pb-0 pt-0.5"
        customTfClass="text-right whitespace-nowrap"
        create={
          role === "super_admin" ? "/admin/bd/district/create" : undefined
        }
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
