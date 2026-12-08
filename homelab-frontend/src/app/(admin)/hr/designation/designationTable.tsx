"use client";

import { createDesignation } from "@/api-services/designation/createDesignation";
import { deleteDesignation } from "@/api-services/designation/deleteDesignation";
import { getSingleDesignationClient } from "@/api-services/designation/getSingleDesignationClient";
import { updateDesignation } from "@/api-services/designation/updateDesignation";
import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import Textarea from "@/components/ui/form/Textarea";
import Modal from "@/components/ui/modal/Modal";
import Table from "@/components/ui/table/Table";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import { statusOptions } from "@/lib/selectOptions";
import tagRevalidate from "@/lib/tagRevalidate";
import React, { useState } from "react";
import Swal from "sweetalert2";

export default function DesignationTable({
  designations,
  user,
  totalPages,
  limit,
}: {
  designations: any[];
  user: any;
  totalPages: number;
  limit: number;
}) {
  const [loading, setLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [singleData, setSingleData] = useState<any>(null);

  function openModal() {
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
  }

  function openUpdateModal() {
    setIsUpdateOpen(true);
  }

  function closeUpdateModal() {
    setIsUpdateOpen(false);
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const payload = {
        name: (formData.get("name") ?? "") as string,
        description: (formData.get("description") ?? "") as string,
      };

      const result = await createDesignation(payload);
      if (result && result.success === true) {
        tagRevalidate("designation");
        closeModal();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitUpdate = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const payload = {
        name: (formData.get("name") ?? "") as string,
        description: (formData.get("description") ?? "") as string,
        status: (formData.get("status") ?? "") as string,
      };

      const nonEmptyPayload = removeEmptyFields(payload);

      const result = await updateDesignation(
        singleData?._id,
        nonEmptyPayload
      );
      if (result && result.success === true) {
        tagRevalidate("designation");
        closeUpdateModal();
      }
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: "name", label: "Name", render: (row: any) => <span className="min-w-40 block">{row?.name}</span> },
    { key: "description", label: "Description" },
    {
      key: "status",
      label: "Status",
      render: (row: any) => (
        <div
          className={
            row?.status === "active"
              ? "bg-[#28A745]/[.12] text-[#28A745] font-medium rounded-full text-center w-20"
              : "bg-[#FF0000]/[.12] text-[#FF0000] font-medium rounded-full text-center w-20 !py-0"
          }
        >
          {row?.status}
        </div>
      ),
    },
  ];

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
        await deleteDesignation(rowKey);
        await tagRevalidate("designation");
      }
    });
  };

  return (
    <div>
      {/* Table component */}
      <Table
        title="Designation"
        caption={
          <>
            <h1 className="hidden print:block pt-3 text-black text-xl font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <h2 className="font-bold text-lg hidden print:block text-center">
              Designation
            </h2>
          </>
        }
        columns={columns}
        data={designations}
        uniqueKey="_id"
        customTdClass="py-0 align-baseline"
        customTfClass="text-right whitespace-nowrap"
        create={() => openModal()}
        onDelete={user?.role === 'super_admin' ? handleDelete : undefined}
        onEdit={async (rowKey: any) => {
          const { data } = await getSingleDesignationClient(rowKey);
          setSingleData(data);
          openUpdateModal();
        }}
        action={true}
        customActionClass="bg-transparent"
        responsive
        searchServer
        searchPlaceholder="Search by name..."
        sort
        print
        serialized
        tableHover
        tableHeightClass="2xl:max-h-[calc(100vh-170px)] max-h-[calc(100vh-152px)]"
        pagination
        totalPages={totalPages}
        limit={limit}
        backBtn={true}
      />

      {isOpen && (
        <Modal
          onCloseModal={closeModal}
          openModal={isOpen}
          className="max-w-3xl"
          title={`Create Designation`}
          titleClassName="text-[#065a78]"
        >
          <div>
            <form
              onSubmit={handleSubmit}
              className="card p-4 border grid gap-3 mt-3"
            >
              <div className="grid gap-3">
                <Input name="name" label="Name*" required />
                <Textarea name="description" label="Description" />
              </div>
              <Button
                type="submit"
                variant="primary"
                className="w-full justify-center text-base"
                loading={loading}
              >
                Create Designation
              </Button>
            </form>
          </div>
        </Modal>
      )}

      {isUpdateOpen && (
        <Modal
          onCloseModal={closeUpdateModal}
          openModal={isUpdateOpen}
          className="max-w-3xl"
          title={`Update Designation`}
          titleClassName="text-[#065a78]"
        >
          <div>
            <form
              onSubmit={handleSubmitUpdate}
              className="card p-4 border grid gap-3 mt-3"
            >
              <div className="grid gap-3">
                <Input
                  name="name"
                  label="Name*"
                  defaultValue={singleData?.name}
                  required
                />
                <Textarea name="description" label="Description" defaultValue={singleData?.description} />
                <Select
                  options={statusOptions}
                  name="status"
                  label="Status"
                  defaultValue={singleData?.status}
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                className="w-full justify-center text-base"
                loading={loading}
              >
                Update Designation
              </Button>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
}
