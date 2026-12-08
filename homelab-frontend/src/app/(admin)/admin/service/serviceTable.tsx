"use client";

import { deleteService } from "@/api-services/service/deleteService";
import Table from "@/components/ui/table/Table";
import { getUser } from "@/lib/getUser";
import tagRevalidate from "@/lib/tagRevalidate";
import { IService } from "@/types/service";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function ServiceTable({ services, totalPages, limit }: {
  services: IService[], totalPages: number;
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
    { key: "code", label: "Code", customClass: "text-center", render: (row: any) => <div className="text-center">{row?.code}</div> },
    {
      key: "name", label: "Name", render: (row: any) => (
        <div className="max-w-xs truncate">
          {row?.name}
        </div>
      ),
    },
    {
      key: "serviceDivision",
      label: "Service Division",
      customClass: "whitespace-nowrap",
      render: (row: any) => (
        <div> {row?.serviceDivision?.name}</div>
      ),
    },
    {
      key: "serviceGroup",
      label: "Service Group",
      customClass: "whitespace-nowrap",
      render: (row: any) => (
        <div> {row?.serviceGroup?.name}</div>
      ),
    },
    { key: "sampleType", label: "Sample" },
    {
      key: "priceVariant?.hospital",
      label: "Hospital",
      render: (row: any) => row?.priceVariant?.map((item: any) => (
        <div className="max-w-xs truncate" key={item._id}>
          {item?.hospital}
        </div>
      )),
    },
    {
      key: "b2c",
      label: "B2C (৳)",
      customClass: "text-right whitespace-nowrap",
      render: (row: any) => row?.priceVariant?.map((item: any) => (
        <div key={item._id} className="text-right">
          <span className="font-semibold text-green-700">{item?.price}</span>
        </div>
      )),
    },
    {
      key: "b2b",
      label: "B2B (৳)",
      customClass: "text-right whitespace-nowrap",
      render: (row: any) => row?.priceVariant?.map((item: any) => (
        <div key={item._id} className="text-right">
          <span className="font-semibold text-red-700">{item?.B2B}</span>
        </div>
      )),
    },
    {
      key: "agent",
      label: "Agent(৳)",
      customClass: "text-right whitespace-nowrap",
      render: (row: any) => row?.priceVariant?.map((item: any) => (
        <div key={item._id} className="text-right">
          <span className="font-semibold text-red-700">{item?.agent}</span>
        </div>
      )),
    },
    {
      key: "discount",
      label: "Discount",
      customClass: "text-right whitespace-nowrap",
      render: (row: any) => row?.priceVariant?.map((item: any) => (
        <div key={item._id} className="text-right">
          <span className="font-semibold text-red-700">{((item?.discount / 100) * item?.price)?.toFixed()} <span className="font-thin text-gray-500">({item?.discount}%)</span></span>
        </div>
      )),
    },
    {
      key: "servicePeriod",
      label: "S. Period",
      customClass: "text-right whitespace-nowrap",
      render: (row: any) => (
        <div className="text-right">
          {row?.servicePeriod} {row?.servicePeriod > 1 ? "days" : "day"}
        </div>
      ),
    },
    {
      key: "bookCount",
      label: "Booked",
      customClass: "text-right whitespace-nowrap",
      render: (row: any) => (
        <div className="text-right">
          {row?.bookCount} times
        </div>
      ),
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

  const handleEdit = (rowKey: any) => {
    // Implement edit logic here
    router.push(`/admin/service/update/${rowKey}`);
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
        await deleteService(rowKey);
        await tagRevalidate("service");
      }
    });
  };

  return (
    <div className="px-3">
      {/* Table component */}
      <Table
        title="Diagnostic Services"
        caption={<h2 className="text-lg font-bold hidden print:block">List of diagnostic services</h2>}
        columns={columns}
        data={services}
        uniqueKey="_id"
        customTfClass="text-right whitespace-nowrap"
        customTdClass="2xl:py-0.5 py-0 text-sm leading-tight whitespace-nowrap align-top"
        customThClass="bg-gray-200"
        create="/admin/service/create"
        onEdit={handleEdit}
        onDelete={role === "super_admin" && handleDelete}
        action={true}
        responsive
        searchServer
        searchPlaceholder={"By name & service group"}
        print
        tableStriped
        tableHover
        tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-165px)]"
        pagination
        totalPages={totalPages}
        limit={limit}
        backBtn={true}
        filterColumns
        copyableColumns={['name']}
      />
    </div>
  );
}
