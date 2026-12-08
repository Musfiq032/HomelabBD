/* eslint-disable @next/next/no-img-element */
"use client";

import { resetPassword } from "@/api-services/auth/resetPassword";
import { updateUser } from "@/api-services/user/updateUser";
import Button from "@/components/ui/button/Button";
import Checkbox from "@/components/ui/form/Checkbox";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import Textarea from "@/components/ui/form/Textarea";
import toastError from "@/helpers/toastError";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import tagRevalidate from "@/lib/tagRevalidate";
import { IPermission } from "@/types/permission";
import { IUser } from "@/types/uesr";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import { format } from "date-fns";
import { genderOptions } from "@/lib/selectOptions";

export default function UserUpdateForm({
  data,
  permissionsData,
  thanasData
}: {
  data: any;
  permissionsData: IPermission[];
  thanasData: any[];
}) {
  const [loading, setLoading] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [permissions, setPermissions] = useState<string[]>(data.permission || []);
  const [thanas, setThanas] = useState<string[]>(data.area || []);
  const formRef = useRef<HTMLFormElement>(null);

  const router = useRouter();

  const {
    _id,
    phone,
    role,
    name,
    email,
    gender,
    DOB,
    address,
    status,
  } = data;

  const handlePermissionChange = (value: string) => {
    // Update the state with the checked values
    setPermissions((prevValues) => {
      if (prevValues.includes(value)) {
        // If the value is already in the array, remove it
        return prevValues.filter((item) => item !== value);
      } else {
        // If the value is not in the array, add it
        return [...prevValues, value];
      }
    });
  };

  const handleThanaChange = (value: string) => {
    // Update the state with the checked values
    setThanas((prevValues) => {
      if (prevValues.includes(value)) {
        // If the value is already in the array, remove it
        return prevValues.filter((item) => item !== value);
      } else {
        // If the value is not in the array, add it
        return [...prevValues, value];
      }
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const payload = {
        phone: (formData.get("phone") ?? "") as string,
        role: (formData.get("role") ?? "") as string,
        email: (formData.get("email") ?? "") as string,
        name: (formData.get("name") ?? "") as string,
        gender: (formData.get("gender") ?? "") as string,
        address: (formData.get("address") ?? "") as string,
        DOB: (formData.get("DOB") ?? "") as string,
        status: (formData.get("status") ?? "") as string,
        permission: [""],
        area: [""],
      };

      const nonEmptyPayload = removeEmptyFields(payload);
      nonEmptyPayload.permission = permissions as never;
      nonEmptyPayload.area = thanas as never;
      const result = await updateUser(data._id!, nonEmptyPayload);
      if (result && result.success === true) {
        // Reset the form
        if (formRef.current) {
          formRef.current.reset();
        }

        await tagRevalidate("user");
        router.back();
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setLoadingPassword(true);

    const formData = new FormData(event.currentTarget);

    try {
      const password = (formData.get("password") ?? "") as string;
      const confirmPassword = (formData.get("confirmPassword") ?? "") as string;

      if (!(password === confirmPassword)) {
        toastError("Confirmp password does not match");
        setLoadingPassword(false);
        return false;
      }

      const payload = {
        password: password,
      };
      const result = await resetPassword(_id!, payload);
      if (result && result.success === true) {
        // Reset the form
        if (formRef.current) {
          formRef.current.reset();
        }
      }
    } finally {
      setLoadingPassword(false);
    }
  };

  const roleOptions = [
    { title: "Admin", value: "admin" },
    { title: "Account admin", value: "account_admin" },
    { title: "Rent collector", value: "rent_collector" },
    { title: "Hospital", value: "hospital" },
    { title: "Provider", value: "provider" },
    { title: "Report processor", value: "report_processor" },
    { title: "General user", value: "general_user" },
    { title: "HR admin", value: "hr_admin" },
    { title: "Patient", value: "patient" },
  ];

  const statusOptions = [
    { title: "active", value: "active" },
    { title: "deactive", value: "deactive" },
  ];

  return (
    <>
      <div className="border border-gray-200 rounded-lg p-4 shadow">
        <h3 className="font-semibold 2xl:text-md text-base text-primary mb-4">
          GENERAL
        </h3>
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="grid 2xl:space-y-4 space-y-3"
        >

          <div className="grid xl:grid-cols-3 2xl:gap-4 gap-3">
            <Input type="text" name="phone" label="User Name/Phone*" defaultValue={phone} />
            <Select options={roleOptions} name="role" label="User Role*" defaultValue={role} />
            <Input type="text" name="name" label="Full Name*" defaultValue={name} />
            <Input type="text" name="email" label="email*" defaultValue={email} />
            <Select
              options={genderOptions}
              name="gender"
              label="Gender*"
              className="min-h-[34px]"
              required
              defaultValue={gender}
            />
            <Select
              options={statusOptions}
              name="status"
              label="User Status*"
              defaultValue={status}
            />
            <Input type="date" name="DOB" label="Date of brith" defaultValue={DOB ? format(DOB, "yyyy-MM-dd") : ''} />
          </div>
          <Textarea name="address" label="Address" defaultValue={address} />

          <h3 className="font-semibold 2xl:text-md text-base text-primary mb-4 pt-4">
            PERMISSION
          </h3>
          <div className="2xl:columns-5 xl:columns-4 columns-2">
            {permissionsData.map((item) => (
              <Checkbox
                key={item?._id}
                name={item?._id}
                value={item?.name}
                label={item?.name}
                onChange={() => handlePermissionChange(item?.name!)}
                defaultChecked={data.permission!.some(
                  (permission: any) => permission === item?.name
                )}
              />
            ))}
          </div>

          <h3 className="font-semibold 2xl:text-md text-base text-primary mb-4 pt-4">
            Area
          </h3>
          <div className="2xl:columns-5 xl:columns-4 columns-2">
            {thanasData.map((item) => (
              <Checkbox
                key={item?._id}
                name={item?._id}
                value={item?.name}
                label={item?.name}
                onChange={() => handleThanaChange(item?.name!)}
                defaultChecked={data.area!.some(
                  (area: any) => area === item?.name
                )}
              />
            ))}
          </div>

          <div className="text-right flex items-center justify-end">
            <Button
              type="reset"
              variant="danger"
              className="mr-2"
              onClick={() => router.back()}
            >
              Back
            </Button>
            <Button type="submit" variant="primary" loading={loading}>
              Update
            </Button>
          </div>
        </form>
      </div>

      <div className="border border-gray-200 rounded-lg p-4 shadow mt-5">
        <h3 className="font-semibold 2xl:text-md text-base text-primary mb-4 pt-4">
          RESET PASSWORD
        </h3>
        <form
          ref={formRef}
          onSubmit={handlePasswordSubmit}
          className="grid 2xl:space-y-4 space-y-3"
        >
          <Input type="password" name="password" label="Password*" />
          <Input
            type="password"
            name="confirmPassword"
            label="Confirm Password*"
          />
          <div className="text-right flex items-center justify-end">
            <Button
              type="reset"
              variant="danger"
              className="mr-2"
              onClick={() => router.back()}
            >
              Back
            </Button>
            <Button type="submit" variant="primary" loading={loadingPassword}>
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
