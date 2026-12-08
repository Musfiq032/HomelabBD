'use client'

import { changePassword } from "@/api-services/auth/changePassword"
import { updateMyProfile } from "@/api-services/user/updateMyProfile."
import Button from "@/components/ui/button/Button"
import Input from "@/components/ui/form/Input"
import Select from "@/components/ui/form/Select"
import Textarea from "@/components/ui/form/Textarea"
import toastError from "@/helpers/toastError"
import { removeEmptyFields } from "@/lib/removeEmptyFields"
import { genderOptions } from "@/lib/selectOptions"
import { useState, useRef } from "react"
import { format } from "date-fns";

export default function UserForm({ user }: { user: any }) {
    const { name, phone, email, DOB, gender, address } = user
    const [loading, setLoading] = useState(false)
    const [loadingPassword, setLoadingPassword] = useState(false)
    const formRef = useRef<HTMLFormElement>(null);

    const formattedDOB = DOB ? format(new Date(DOB), "yyyy-MM-dd") : "";

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);
        const formData = new FormData(event.currentTarget);
        try{
            const payload = {
                name: (formData.get("name") ?? "") as string,
                email: (formData.get("email") ?? "") as string,
                DOB: (formData.get("DOB") ?? "") as string,
                gender: (formData.get("gender") ?? "") as string,
                address: (formData.get("address") ?? "") as string,
            };
    
            const nonEmptyPayload = removeEmptyFields(payload);
            
            await updateMyProfile(nonEmptyPayload);

        }finally{
            setLoading(false);
        }
    };

    const handlePasswordSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoadingPassword(true);
        const formData = new FormData(event.currentTarget);

        try{
            const oldPassword = (formData.get("oldPassword") ?? "") as string;
            const newPassword = (formData.get("newPassword") ?? "") as string;
            const confirmPassword = (formData.get("confirmPassword") ?? "") as string;
    
            if (!(newPassword === confirmPassword)) {
                toastError('Confirm password does not match');
                setLoadingPassword(false);
                return false;
            }
    
            const payload = {
                oldPassword: oldPassword,
                newPassword: newPassword,
            };
            const result = await changePassword(payload);
            if (result && result.success === true) {
                // Reset the form
                if (formRef.current) {
                    formRef.current.reset();
                }
            }
        }finally{
            setLoadingPassword(false)
        }

    };

    return (
        <>
            <div className="border border-gray-200 rounded-lg p-4 shadow">
                <h3 className='font-bold 2xl:text-lg text-base text-textPrimary mb-4'>General</h3>
                <form onSubmit={handleSubmit} className="grid 2xl:space-y-4 space-y-3">
                    <Input type='text' label='User Name' value={phone} readOnly disabled className="disabled:bg-gray-700/20" />
                    <div className="grid md:grid-cols-2 md:gap-4 gap-3">
                    <Input type='text' name='name' label='Full Name' defaultValue={name} required />
                    <Input type='email' name="email" label='Email address' defaultValue={email} />
                    <Input type='date' name="DOB" label='Date of Birth' defaultValue={formattedDOB} />
                    <Select
                        options={genderOptions}
                        name="gender"
                        label="Gender"
                        className="pl-1 min-h-[34px]"
                        defaultValue={gender}
                        />
                    </div>
                    <Textarea name="address" label='Address' defaultValue={address} />
                    <div>
                        <Button type='submit' variant='primary' loading={loading}>Update profile</Button>
                    </div>
                </form>
            </div>

            <div className="border border-gray-200 rounded-lg p-4 shadow mt-5">
                <h3 className='font-bold 2xl:text-lg text-base text-textPrimary mb-4'>Change Password</h3>
                <form ref={formRef} onSubmit={handlePasswordSubmit} className="grid 2xl:space-y-4 space-y-3">
                    <Input type='password' name='oldPassword' label='Old Password' required />
                    <Input type='password' name="newPassword" label='New Password' required />
                    <Input type='password' name="confirmPassword" label='Confirm Password' required />
                    <div>
                        <Button type='submit' variant='primary' loading={loadingPassword}>Change Password</Button>
                    </div>
                </form>
            </div>
        </>
    )
}
