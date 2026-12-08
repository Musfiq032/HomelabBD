"use client";

import { deleteBanner } from "@/api-services/banner/deleteBanner";
import Table from "@/components/ui/table/Table";
import { getUser } from "@/lib/getUser";
import tagRevalidate from "@/lib/tagRevalidate";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function BannerTable({
  banners,
  totalPages,
  limit,
}: {
  banners: any[];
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
      key: "title",
      label: "Title",
      render: (row: any) => (
        <div className="flex items-center gap-3">
          {row?.imgURL && (
            <div className="w-16 h-12 rounded-lg overflow-hidden bg-gray-100 ring ring-gray-300">
              <img
                src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${row?.imgURL}`}
                alt={row?.title}
                className="object-cover w-full h-full"
              />
            </div>
          )}
          <span className="truncate font-medium text-gray-800">{row?.title}</span>
        </div>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (row: any) => (
        <div className="truncate text-gray-600">{row.description}</div>
      ),
    },
    {
      key: "link",
      label: "Link",
      render: (row: any) => (
        <Link
          href={row?.link ? row?.link : "#"}
          target="_blank"
          className="text-blue-600 underline"
        >
          {row?.link}
        </Link>
      ),
    },
    { key: "target", label: "Target" },
    {
      key: "createdBy",
      label: "Created/Updated",
      render: (row: any) => (
        <div className="min-w-[180px]">
          <div className="flex items-start gap-3 mb-2">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
              <svg
                className="w-4 h-4 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate flex items-center gap-1">
                <p className="text-xs text-blue-600">Created:</p> {row?.createdBy?.name || "Unknown"}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(row?.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
              <svg
                className="w-4 h-4 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate flex items-center gap-1">
                <p className="text-xs text-green-600">Updated:</p> {row?.updatedBy?.name || "Unknown"}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(row?.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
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
    router.push(`/admin/banner/update/${rowKey}`);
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
        await deleteBanner(rowKey);
        await tagRevalidate('banner')
      }
    })
  };


  return (
    <div className="px-3">
      {/* Table component */}
      <Table
        title="Banner/Hero List"
        columns={columns}
        data={banners}
        uniqueKey="_id"
        customTfClass="text-right whitespace-nowrap"
        create="/admin/banner/create"
        onEdit={handleEdit}
        onDelete={role === "super_admin" && handleDelete}
        action={true}
        responsive
        searchServer
        searchPlaceholder={"Search by title"}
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
