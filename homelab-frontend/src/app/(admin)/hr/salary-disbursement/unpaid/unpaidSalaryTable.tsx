"use client";

import Table from "@/components/ui/table/Table";
import tagRevalidate from "@/lib/tagRevalidate";
import { useSearchParams } from "next/navigation";
import React, { useState } from "react";
import Button from "@/components/ui/button/Button";
import Modal from "@/components/ui/modal/Modal";
import Input from "@/components/ui/form/Input";
import Textarea from "@/components/ui/form/Textarea";
import Select from "@/components/ui/form/Select";
import { paymentMethodOptions } from "@/lib/selectOptions";
import convertStringToNumber from "@/helpers/convertStringToNumber";
import { createSalary } from "@/api-services/salary/createSalary";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import Image from "next/image";

export default function UnpaidSalaryTable({
  salaries,
  totalPages,
  limit,
}: {
  salaries: any[];
  totalPages: number;
  limit: number;
}) {
  const searchParams = useSearchParams();
  const [singleSalary, setSingleSalary] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState(false);

  const month = searchParams.get("month");
  const year = searchParams.get("year");
  const page = searchParams.get("page") ?? "1";

  function openModal() {
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    const paid = (formData.get("paid") ?? "") as string;
    const deduction = (formData.get("deduction") ?? "") as string;
    const paidAsNumber = convertStringToNumber(paid);
    const deductionAsNumber = convertStringToNumber(deduction);

    try {
      const payload = {
        employeeId: singleSalary?.employeeId,
        month: month,
        year: year,
        paid: paidAsNumber,
        deduction: deductionAsNumber,
        paymentMethod: (formData.get("paymentMethod") ?? "") as string,
        note: (formData.get("note") ?? "") as string,
      };

      const nonEmptyPayload = removeEmptyFields(payload);

      const result = await createSalary(nonEmptyPayload);
      if (result && result.success === true) {
        tagRevalidate("salary");
        closeModal();
      }
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: "name",
      label: "Employee",
      render: (row: any) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden shrink-0">
            {row?.imgURL ? (
              <Image
                src={row?.imgURL}
                alt={row?.name}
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
          <div>
            <span className="font-medium text-[13px]">
              {row?.name} (ID: {row?.employeeId}){" "}
            </span>
            <span className="text-gray-700 block">{row?.designation}</span>
          </div>
        </div>
      ),
    },
    {
      key: "row.employee.department",
      label: "Department",
      render: (row: any) => row?.department,
    },
    {
      key: "salary",
      label: "Salary",
      customClass: "text-right text-nowrap",
      render: (row: any) => <div className="text-right">{row?.salary}</div>,
    },
    {
      key: "action",
      label: "Action",
      customClass: "text-center text-nowrap",
      render: (row: any) => (
        <div className="text-center">
          <Button
            onClick={() => {
              const filterSalary = salaries.filter(
                (salary: any) => salary?.employeeId === row?.employeeId
              );
              setSingleSalary(filterSalary[0]);
              openModal();
            }}
            variant="success"
          >
            Pay now
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="px-3">
      {/* Table component */}
      <Table
        title={
          <div>
            <h1>
              Unpaid Salary for{" "}
              <span className="capitalize">
                {month}, {year}
              </span>
            </h1>
          </div>
        }
        caption={
          <div className="hidden print:block print:border-gray-600 border-b-4 border-double mb-2">
            <h1 className="hidden print:block pt-3 text-black text-xl font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <div className="hidden print:flex items-baseline justify-center gap-1">
              <h2 className="text-black text-xl font-bold">Unpaid Salary</h2>
              <p className="text-sm font-medium text-red-500">
                {" "}
                (Sheet {page}/{Math.ceil(totalPages / limit)})
              </p>
            </div>
            <p className="text-black text-lg font-bold capitalize">
              {month}, {year}
            </p>
          </div>
        }
        columns={columns}
        data={salaries}
        uniqueKey="employeeId"
        customTfClass="text-right whitespace-nowrap"
        customTdClass="py-1 text-sm leading-tight print:py-0.5 print:font-arial whitespace-nowrap"
        customThClass="bg-gray-200"
        customActionClass="2xl:bg-transparent"
        responsive
        search
        sort
        print
        serialized
        tableStriped
        tableHover
        tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-165px)]"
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
          title={`Pay Salary`}
          titleClassName="text-[#065a78]"
        >
          <div>
            <header className="flex gap-3 items-end justify-between p-4 border-b">
              <div className="flex items-center">
                <div className="w-16 h-16 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden shrink-0">
                  {singleSalary?.imgURL ? (
                    <Image
                      src={singleSalary?.imgURL}
                      alt={singleSalary?.name}
                      className="object-cover w-full h-full"
                      width={64}
                      height={64}
                    />
                  ) : (
                    <span className="text-gray-400 text-xs leading-none text-center text-wrap">
                      No Image
                    </span>
                  )}
                </div>
                <div className="ml-4">
                  <h2 className="text-lg font-semibold">
                    {singleSalary?.name}
                  </h2>
                  <p className="text-sm text-gray-600">
                    {singleSalary?.designation}
                  </p>
                  <p className="text-sm text-gray-600">
                    {singleSalary?.department}
                  </p>
                </div>
              </div>
              <p className="text-base font-medium text-[#065a78]">
                <span className="font-bold">Salary: </span>
                {singleSalary?.salary} ৳
              </p>
            </header>
            <div className="p-4">
              {/* <div className="mb-4">
                <p className="text-sm text-gray-700">
                  <span className="font-medium">Salary: </span>
                  {singleSalary?.salary}
                </p>
              </div> */}
              <form onSubmit={handleSubmit} className="grid gap-4">
                <Input
                  name="paid"
                  type="number"
                  label="Paid Amount*"
                  defaultValue={singleSalary?.salary}
                  required
                  className="border-gray-300"
                />
                <Input
                  name="deduction"
                  type="number"
                  label="Duduction Amount*"
                  defaultValue={0}
                  required
                  className="border-gray-300"
                />
                <Select
                  name="paymentMethod"
                  label="Payment Method*"
                  defaultValue="cash"
                  options={paymentMethodOptions}
                  required
                />
                <Textarea
                  name="note"
                  label="Note"
                  className="border-gray-300 "
                />

                <Button
                  type="submit"
                  variant="primary"
                  className={`w-full justify-center text-base`}
                  loading={loading}
                >
                  Pay Salary
                </Button>
              </form>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
