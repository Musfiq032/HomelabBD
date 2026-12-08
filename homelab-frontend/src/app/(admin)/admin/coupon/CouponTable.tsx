"use client";

import { deleteCoupon } from "@/api-services/coupon/deleteCoupon";
import Table from "@/components/ui/table/Table";
import { getUser } from "@/lib/getUser";
import tagRevalidate from "@/lib/tagRevalidate";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function CouponTable({ coupons, totalPages, limit }: {
  coupons: any[], totalPages: number;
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
    { key: "code", label: "Code" },
    { key: "type", label: "Type" },
    { key: "value", label: "Value" },
    { key: "maxDiscount", label: "Max Discount" },
    { key: "minOrderAmount", label: "Min Order" },
    { key: "globalLimit", label: "Global Limit" },
    { key: "userLimit", label: "User Limit" },
    {
      key: "validFrom", label: "Valid From", render: (row: any) => (
        <div>
          {row?.validFrom ? format(row?.validFrom, "dd/MMM/yyyy") : ""}
        </div>
      )
    },
    {
      key: "validTo", label: "Valid To", render: (row: any) => (
        <div>
          {row?.validTo ? format(row?.validTo, "dd/MMM/yyyy") : ""}
        </div>
      )
    },
    { key: "description", label: "Description" },
    {
      key: "status",
      label: "Status",
      render: (row: any) => (
        <div
          className={
            row?.isActive
              ? "bg-[#28A745]/[.12] text-[#28A745] font-medium rounded-full text-center w-20 !py-0"
              : "bg-[#FF0000]/[.12] text-[#FF0000] font-medium rounded-full text-center w-20 !py-0"
          }
        >
          {row?.isActive ? 'Active' : 'Deactive'}
        </div>
      ),
    },
  ];

  const handleEdit = (rowKey: any) => {
    // Implement edit logic here
    router.push(`/admin/coupon/update/${rowKey}`);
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
        await deleteCoupon(rowKey);
        await tagRevalidate("coupon");
      }
    });
  };

  return (
    <div className="px-3">
      {/* Table component */}
      <Table
        title="Coupons"
        columns={columns}
        data={coupons}
        uniqueKey="_id"
        customThClass="bg-gray-200 whitespace-nowrap"
        customTdClass="align-top pt-0.5 pb-0 leading-tight text-sm whitespace-nowrap print:whitespace-normal"
        customTfClass="text-right whitespace-nowrap"
        customActionClass="xl:bg-transparent"
        create={
          role === "super_admin" ? "/admin/coupon/create" : undefined
        }
        onEdit={handleEdit}
        onDelete={handleDelete}
        action={role === "super_admin" && true}
        responsive
        sort
        print
        searchServer
        searchPlaceholder={"Search by code"}
        tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-165px)]"
        tableHover
        tableStriped
        pagination
        totalPages={totalPages}
        limit={limit}
        backBtn={true}
      />
    </div>
  );
}
