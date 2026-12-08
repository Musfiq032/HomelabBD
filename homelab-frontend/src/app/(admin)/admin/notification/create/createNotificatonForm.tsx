'use client'

import { createNotification } from "@/api-services/notification/createNotification"
import Button from "@/components/ui/button/Button"
import Input from "@/components/ui/form/Input"
import Select from "@/components/ui/form/Select"
import { removeEmptyFields } from "@/lib/removeEmptyFields"
import tagRevalidate from "@/lib/tagRevalidate"
import { useRouter } from "next/navigation"
import { useState, useRef } from "react"

export default function CreateNotificatonForm() {
    const [loading, setLoading] = useState(false)
    const formRef = useRef<HTMLFormElement>(null);

    const router = useRouter()

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);

        const formData = new FormData(event.currentTarget);

        try {
            const payload = {
                message: (formData.get("message") ?? "") as string,
                link: (formData.get("link") ?? "") as string,
                accessType: (formData.get("accessType") ?? "") as string,
            };

            const nonEmptyPayload = removeEmptyFields(payload);
            const result = await createNotification(nonEmptyPayload);
            if (result && result.success === true) {
                // Reset the form
                if (formRef.current) {
                    formRef.current.reset();
                }

                await tagRevalidate('notification')
                router.back()
            }
        } finally {
            setLoading(false);
        }
    };

    const accessTypeOptions = [
        { title: "All", value: "all" },
        { title: "Admin", value: "admin" },
    ];

    return (
        <div className="border border-gray-200 rounded-lg p-4 shadow">
            <form ref={formRef} onSubmit={handleSubmit} className="grid 2xl:space-y-4 space-y-3">
                <Input type='text' name='message' label='Notification Message*' />
                <Input type='text' name='link' label='Notification link' />
                <Select
                    options={accessTypeOptions}
                    name="accessType"
                    label="Access User Type"
                />
                <div className="text-right flex items-center gap-2 justify-end">
                    <Button type="button" variant="danger" onClick={() => router.back()}>
                        Back
                    </Button>
                    <Button type='submit' variant='primary' className="px-10" loading={loading}>Create</Button>
                </div>
            </form>
        </div>
    )
}
