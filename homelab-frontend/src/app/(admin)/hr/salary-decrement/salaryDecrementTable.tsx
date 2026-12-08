"use client";

import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import Textarea from "@/components/ui/form/Textarea";
import Modal from "@/components/ui/modal/Modal";
import Table from "@/components/ui/table/Table";
import tagRevalidate from "@/lib/tagRevalidate";
import React, { useState } from "react";
import Swal from "sweetalert2";
import { format } from "date-fns";
import ReactSelect from "react-select";
import { reactSelectStyles } from "@/styles/reactSelectStyles";
import convertStringToNumber from "@/helpers/convertStringToNumber";
import { createSalaryDecrement } from "@/api-services/salary-decrement/createSalaryDecrement";
import { getSingleSalaryDecrementClient } from "@/api-services/salary-decrement/getSingleSalaryDecrementClient";
import { updateSalaryDecrement } from "@/api-services/salary-decrement/updateSalaryDecrement";
import { deleteSalaryDecrement } from "@/api-services/salary-decrement/deleteSalaryDecrement";
import Image from "next/image";

export default function SalaryDecrementTable({
  decrements,
  employees,
  user,
  totalPages,
  limit,
}: {
  decrements: any[];
  employees: any[];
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

    const baseSalary = (formData.get("baseSalary") ?? "") as string;
    const salary = (formData.get("salary") ?? "") as string;

    try {
      const payload = {
        employeeId: (formData.get("employeeId") ?? "") as string,
        reason: (formData.get("reason") ?? "") as string,
        baseSalary: convertStringToNumber(baseSalary),
        salary: convertStringToNumber(salary),
      };

      const result = await createSalaryDecrement(payload);
      if (result && result.success === true) {
        tagRevalidate("salary-decrement");
        tagRevalidate("employee");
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
        reason: (formData.get("reason") ?? "") as string,
      };

      const result = await updateSalaryDecrement(singleData?._id, payload);
      if (result && result.success === true) {
        tagRevalidate("salary-decrement");
        tagRevalidate("employee");
        closeUpdateModal();
      }
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: "employeeId",
      label: "Employee",
      render: (row: any) => (
        <div className="flex items-center gap-3 whitespace-nowrap">
          <div className="w-10 h-10 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden shrink-0">
            {row?.employee[0]?.imgURL ? (
              <Image
                src={row?.employee[0]?.imgURL}
                alt={row?.employee[0]?.name}
                className="object-cover w-full h-full"
                width={40}
                height={40}
              />
            ) : (
              <span className="text-gray-400 text-[10px] leading-none text-center text-wrap">
                No Image
              </span>
            )}
          </div>
          <div className="leading-tight">
            <span className="font-medium text-[13px]">
              {row?.employee[0]?.name} (ID: {row?.employeeId}){" "}
            </span>
            <span className="text-gray-700 block">
              {row?.employee[0]?.designation}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "department",
      label: "Department",
      render: (row: any) => <div> {row?.employee[0]?.department}</div>,
    },
    {
      key: "baseSalary",
      label: "Basic",
      customClass: "text-right text-nowrap",
      render: (row: any) => <div className="text-right">{row?.baseSalary}</div>,
    },
    {
      key: "salary",
      label: "Total Salary",
      customClass: "text-right text-nowrap",
      render: (row: any) => <div className="text-right">{row?.salary}</div>,
    },
    { key: "reason", label: "Reason" },
    {
      key: "ceatedBy.name",
      label: "Entry by",
      render: (row: any) => (
        <div className="leading-tight">
          {row?.createdBy[0]?.name} <br />
          {format(row?.createdAt, "d/MM/y p")}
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
        await deleteSalaryDecrement(rowKey);
        tagRevalidate("salary-decrement");
      }
    });
  };

  return (
    <div>
      {/* Table component */}
      <Table
        title="Salary Decrement"
        caption={
          <>
            <h1 className="hidden print:block pt-3 text-black text-xl font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <h2 className="font-bold text-lg hidden print:block text-center">
              Salary Decrement
            </h2>
          </>
        }
        columns={columns}
        data={decrements}
        uniqueKey="_id"
        customTdClass="py-1 align-center"
        customTfClass="text-right whitespace-nowrap"
        create={() => openModal()}
        onDelete={user?.role === "super_admin" ? handleDelete : undefined}
        onEdit={async (rowKey: any) => {
          const { data } = await getSingleSalaryDecrementClient(rowKey);
          setSingleData(data);
          openUpdateModal();
        }}
        action={true}
        customActionClass="bg-transparent"
        responsive
        searchServer
        searchPlaceholder="By name or employeeId..."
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
          title={`Create Salary Decrement`}
          titleClassName="text-[#065a78]"
        >
          <div>
            <form
              onSubmit={handleSubmit}
              className="card p-4 border grid gap-3 mt-3"
            >
              <div className="grid gap-3">
                <label>
                  <span className="font-semibold block pb-0.5">
                    Select Employee
                  </span>
                  <ReactSelect
                    name="employeeId"
                    required
                    options={employees?.map((employee: any) => {
                      return {
                        label: `${employee?.name} (${employee?.employeeId}), ${employee?.designation}, Basic: ${employee?.baseSalary}, Total Salary: ${employee?.salary}`,
                        value: employee?.employeeId,
                      };
                    })}
                    styles={reactSelectStyles}
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    type="number"
                    name="baseSalary"
                    label="Basic salary*"
                    required
                  />
                  <Input
                    type="number"
                    name="salary"
                    label="Total salary*"
                    required
                  />
                </div>
                <Textarea name="reason" label="Reason" />
              </div>
              <Button
                type="submit"
                variant="primary"
                className="w-full justify-center text-base"
                loading={loading}
              >
                Create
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
          title={`Update Decrement`}
          titleClassName="text-[#065a78]"
        >
          <div>
            <form
              onSubmit={handleSubmitUpdate}
              className="card p-4 border grid gap-3 mt-3"
            >
              <div className="grid gap-3">
                <Input
                  label="Employee"
                  className="bg-gray-100"
                  value={`${singleData?.employee[0]?.name} (ID: ${singleData?.employeeId}), ${singleData?.employee[0]?.designation}`}
                  readOnly
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    type="number"
                    label="Basic Salary"
                    className="bg-gray-100"
                    value={singleData?.baseSalary}
                    readOnly
                  />
                  <Input
                    type="number"
                    label="Total Salary"
                    className="bg-gray-100"
                    value={singleData?.salary}
                    readOnly
                  />
                </div>
                <Textarea
                  name="reason"
                  label="Reason"
                  defaultValue={singleData?.reason}
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                className="w-full justify-center text-base"
                loading={loading}
              >
                Update
              </Button>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
}
