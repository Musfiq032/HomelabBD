"use client";

import { updatePermission } from "@/api-services/permission/updatePermission";
import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import tagRevalidate from "@/lib/tagRevalidate";
import { IPermission } from "@/types/permission";
import { redirect, useRouter } from "next/navigation";
import { useState, useRef } from "react";

export default function PermissionUpdateForm({ data }: { data: IPermission }) {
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
      };

      const nonEmptyPayload = removeEmptyFields(payload);
      const result = await updatePermission(data._id!, nonEmptyPayload);
      if (result && result.success === true) {
        // Reset the form
        if (formRef.current) {
          formRef.current.reset();
        }

        await tagRevalidate("permission");
        router.back()
      }
    } finally {
      setLoading(false);
    }
  };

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
          label="Permission Name*"
          defaultValue={data.name}
        />
        <div className="text-right flex items-center justify-end gap-2">
          <Button
            type="reset"
            variant="danger"
            onClick={() => router.back()}
          >
            Back
          </Button>
          <Button type="submit" variant="primary" loading={loading} className="px-10">
            Update
          </Button>
        </div>
      </form>
    </div>
  );
}
