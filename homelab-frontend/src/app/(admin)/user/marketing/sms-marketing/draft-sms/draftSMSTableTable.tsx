"use client";

import { createSMSDraft } from "@/api-services/sms-draft/createSMSDraft";
import { deleteSMSDraft } from "@/api-services/sms-draft/deleteSMSDraft";
import { getSingleSMSDraftClient } from "@/api-services/sms-draft/getSingleSMSDraftClient";
import { updateSMSDraft } from "@/api-services/sms-draft/updateSMSDraft";
import Button from "@/components/ui/button/Button";
import Select from "@/components/ui/form/Select";
import Textarea from "@/components/ui/form/Textarea";
import Modal from "@/components/ui/modal/Modal";
import Table from "@/components/ui/table/Table";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import tagRevalidate from "@/lib/tagRevalidate";
import React, { useState } from "react";
import Swal from "sweetalert2";

export default function DraftSMSTableTable({
  draftSMSs,
  user,
  totalPages,
  limit,
}: {
  draftSMSs: any[];
  user: any;
  totalPages: number;
  limit: number;
}) {
  const [loading, setLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [singleSMSDraft, setSingleSMSDraft] = useState<any>(null);

  const [message, setMessage] = useState("");
  const [smsInfo, setSmsInfo] = useState({
    encoding: "GSM_7BIT_EX",
    smsCount: 1,
    remaining: 160,
    limitedText: "",
  });


  // Function to detect encoding for sms
  const detectEncoding = (text: string): "GSM_7BIT_EX" | "UTF-16" => {
    const GSM_7BIT =
      "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞ\x1BÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
    const GSM_7BIT_EXTENDED = "^{}\\[~]|€";

    for (let char of text) {
      if (!GSM_7BIT.includes(char) && !GSM_7BIT_EXTENDED.includes(char)) {
        return "UTF-16"; // If any character is not in GSM 7-bit, it's UTF-16
      }
    }
    return "GSM_7BIT_EX";
  };

  // Function to calculate SMS count and limit
  const calculateSmsInfo = (text: string) => {
    const encoding = detectEncoding(text);
    let maxChars = encoding === "GSM_7BIT_EX" ? 458 : 200;
    let smsCount = 1;
    let remaining = 0;

    if (encoding === "GSM_7BIT_EX") {
      if (text.length <= 160) {
        smsCount = 1;
        remaining = Math.max(160 - text.length, 0);
      } else if (text.length <= 305) {
        smsCount = 2;
        remaining = Math.max(305 - text.length, 0);
      } else {
        smsCount = 3;
        remaining = Math.max(458 - text.length, 0);
      }
    } else { // UTF-16
      if (text.length <= 70) {
        smsCount = 1;
        remaining = Math.max(70 - text.length, 0);
      } else if (text.length <= 134) {
        smsCount = 2;
        remaining = Math.max(134 - text.length, 0);
      } else {
        smsCount = 3;
        remaining = Math.max(200 - text.length, 0);
      }
    }

    let limitedText = text.slice(0, maxChars); // Trim excess

    return { encoding, smsCount, remaining, limitedText };
  };

  // Handle input change
  const handleChange = (text: any) => {
    const smsData = calculateSmsInfo(text);
    setMessage(smsData.limitedText);
    setSmsInfo(smsData);
  };


  function openModal() {
    handleChange("")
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
        message: (formData.get("message") ?? "") as string,
      };

      const result = await createSMSDraft(payload);
      if (result && result.success === true) {
        tagRevalidate("sms-draft");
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
        message: (formData.get("message") ?? "") as string,
        status: (formData.get("status") ?? "") as string,
      };

      const nonEmptyPayload = removeEmptyFields(payload);

      const result = await updateSMSDraft(
        singleSMSDraft?._id,
        nonEmptyPayload
      );
      if (result && result.success === true) {
        tagRevalidate("sms-draft");
        closeUpdateModal();
      }
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: "message", label: "Message" },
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
        await deleteSMSDraft(rowKey);
        await tagRevalidate("sms-draft");
      }
    });
  };

  return (
    <div>
      {/* Table component */}
      <Table
        title="Draft SMS"
        caption={
          <h2 className="font-bold text-lg hidden print:block text-center">
            Draft SMS
          </h2>
        }
        columns={columns}
        data={draftSMSs}
        uniqueKey="_id"
        customTdClass="py-0"
        create={() => openModal()}
        onDelete={handleDelete}
        onEdit={async (rowKey: any) => {
          const { data } = await getSingleSMSDraftClient(rowKey);
          setSingleSMSDraft(data);
          handleChange(data?.message)
          openUpdateModal();
        }}
        action={true}
        customActionClass="bg-transparent"
        responsive
        searchServer
        searchPlaceholder="Search by message..."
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
          className="max-w-4xl"
          title={`Create draft SMS`}
          titleClassName="text-[#065a78]"
        >
          <div>
            <form
              onSubmit={handleSubmit}
              className="card p-4 border grid gap-3 mt-3"
            >
              <div className="grid grid-cols-4 gap-3">
                <div className="w-full col-span-3">
                  <Textarea
                    name="message"
                    label="✉️ Message*"
                    labelClassName="text-gray-600"
                    rows={5}
                    value={message}
                    onChange={(e: any) => handleChange(e)}
                    required
                  />

                  {/* <SmsTextArea /> */}

                </div>
                <div className="mt-6 border p-3 rounded shadow">
                  <p className="text-sm text-gray-700 font-bold mt-1">
                    Encoding: {smsInfo.encoding}
                  </p>
                  <p className="text-sm text-green-600 font-bold mt-1">
                    Character Count: {message.length}
                  </p>
                  <p className="text-sm text-red-500 font-bold mt-1">
                    SMS Count: {smsInfo.smsCount}
                  </p>
                  <p className="text-sm text-green-600 font-bold mt-1">
                    Remaining: {smsInfo.remaining}

                  </p>
                </div>
              </div>
              <Button
                type="submit"
                variant="primary"
                className="w-full justify-center text-base"
                loading={loading}
              >
                Create Draft SMS
              </Button>
            </form>
          </div>
        </Modal>
      )}

      {isUpdateOpen && (
        <Modal
          onCloseModal={closeUpdateModal}
          openModal={isUpdateOpen}
          className="max-w-4xl"
          title={`Update Draft SMS`}
          titleClassName="text-[#065a78]"
        >
          <div>
            <form
              onSubmit={handleSubmitUpdate}
              className="card p-4 border grid gap-3 mt-3"
            >
              <div className="grid grid-cols-4 gap-3">
                <div className="w-full col-span-3">
                  <Textarea
                    name="message"
                    label="✉️ Message*"
                    labelClassName="text-gray-600"
                    rows={5}
                    value={message}
                    onChange={(e: any) => handleChange(e)}
                    required
                  />

                  {/* <SmsTextArea /> */}

                </div>
                <div className="mt-6 border p-3 rounded shadow">
                  <p className="text-sm text-gray-700 font-bold mt-1">
                    Encoding: {smsInfo.encoding}
                  </p>
                  <p className="text-sm text-green-600 font-bold mt-1">
                    Character Count: {message.length}
                  </p>
                  <p className="text-sm text-red-500 font-bold mt-1">
                    SMS Count: {smsInfo.smsCount}
                  </p>
                  <p className="text-sm text-green-600 font-bold mt-1">
                    Remaining: {smsInfo.remaining}

                  </p>
                </div>
                {(user?.role === "super_admin" || user?.role === "admin") && (
                  <Select
                    inlineClassName="col-span-full"
                    options={[
                      { title: "active", value: "active" },
                      { title: "deactive", value: "deactive" },
                    ]}
                    name="status"
                    label="Status"
                    defaultValue={singleSMSDraft?.status}
                  />
                )}
              </div>
              <Button
                type="submit"
                variant="primary"
                className="w-full justify-center text-base"
                loading={loading}
              >
                Update Draft SMS
              </Button>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
}
