"use client";

import { updateServiceDivision } from "@/api-services/service-division/updateServiceDivision";
import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import tagRevalidate from "@/lib/tagRevalidate";
import { IServiceDivision } from "@/types/service-division";
import { redirect, useRouter } from "next/navigation";
import { useState, useRef } from "react";

export default function ServiceDivisionUpdateForm({ data }: { data: IServiceDivision }) {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter()

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const payload = {
        name: (formData.get("name") ?? "") as string,
        status: (formData.get("status") ?? "") as string,
      };

      const nonEmptyPayload = removeEmptyFields(payload);
      const result = await updateServiceDivision(data._id!, nonEmptyPayload);
      if (result && result.success === true) {
        // Reset the form
        if (formRef.current) {
          formRef.current.reset();
        }

        await tagRevalidate("service-division");
        router.back()
      }
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = [
    { title: "active", value: "active" },
    { title: "deactive", value: "deactive" },
  ];

  return (
    <div className="border border-gray-200 rounded-lg p-4 shadow">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="grid 2xl:space-y-4 space-y-3"
      >
        <Input
          type="text"
          name="name"
          label="Service Division Name*"
          defaultValue={data.name}
        />
        <Select
          options={statusOptions}
          name="status"
          label="Status"
          defaultValue={data.status}
        />
        <div className="text-right flex items-center gap-2 justify-end">
          <Button type="button" variant="danger" onClick={() => router.back()}>
            Back
          </Button>
          <Button type="submit" variant="primary" className="px-10" loading={loading}>
            Update
          </Button>
        </div>
      </form>
    </div>
  );
}
