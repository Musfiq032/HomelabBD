'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Head from 'next/head';
import Link from 'next/link';
import { useUser } from '@/providers/UserProvider';
import { createPrescription } from '@/api-services/prescription/createPrescription';

export default function UploadPrescription() {
    const [loading, setLoading] = useState(false)
    const { user } = useUser();
    const [formData, setFormData] = useState({
        name: user?.name || '',
        contactNo: user?.phone || '',
        prescription: null as File | null,
        previewUrl: ''
    });
    const [isSuccess, setIsSuccess] = useState(false);
    const [errorMessages, setErrorMessages] = useState<any>([]);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});
    const fileInputRef = useRef<HTMLInputElement>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const router = useRouter();

    const isFormValid =
        formData.name.trim() !== '' &&
        /^\d{11}$/.test(formData.contactNo.trim()) &&
        formData.prescription !== null;

    // Update form errors when state changes
    useEffect(() => {
        if (errorMessages?.length > 0) {
            const errors: Record<string, string> = {};
            errorMessages.forEach((error: any) => {
                errors[error?.path] = error?.message;
            });
            setFormErrors(errors);
        }
    }, [errorMessages]);


    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error when user types
        if (formErrors[name]) {
            setFormErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        const file = e.target.files[0];

        // Validate file type (images only)
        if (!file.type.match('image.*')) {
            setFormErrors(prev => ({ ...prev, prescription: 'Please upload an image file (JPEG, PNG)' }));
            return;
        }

        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            setFormErrors(prev => ({ ...prev, prescription: 'File size must be less than 5MB' }));
            return;
        }

        // Create preview URL
        const previewUrl = URL.createObjectURL(file);
        setFormData(prev => ({
            ...prev,
            prescription: file,
            previewUrl
        }));
        // Clear file error when new file is selected
        if (formErrors?.prescription) {
            setFormErrors(prev => ({ ...prev, prescription: '' }));
        }
    };


    const handleNewUpload = () => {
        if (formData?.previewUrl) {
            URL.revokeObjectURL(formData?.previewUrl); // Clean up memory
        }
        setFormData({
            name: '',
            contactNo: '',
            prescription: null,
            previewUrl: ''
        });
        setFormErrors({});
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        setIsSuccess(false);
    };


    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);

        const formData = new FormData(event.currentTarget);

        try {
            const formDatas = new FormData();

            formDatas.append("name", formData.get("name") as string);
            formDatas.append("contactNo", formData.get("contactNo") as string);
            formDatas.append("prescription", formData.get("prescription") as File);

            const prescriptionFile = formData.get("prescription") as File;

            // Check file size
            const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

            if (prescriptionFile && prescriptionFile.size > MAX_FILE_SIZE) {
                setFormErrors(prev => ({ ...prev, prescription: 'File size must be less than 5MB' }));
                return;
            }


            const result = await createPrescription(formDatas);
            if (result && result?.success === true) {
                // Reset the form
                if (formRef.current) {
                    formRef.current.reset();
                }
                setIsSuccess(true)
            } else if (result && result?.success === false) {
                setErrorMessages(result?.errorMessages)
            }
        } finally {
            window.scrollTo({ top: 0, behavior: 'smooth' }); // 👈 scrolls to top smoothly
            setLoading(false);
        }
    };




    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-4 px-4 sm:px-6 lg:px-8">
            <Head>
                <title>Upload Prescription | Homelab BD</title>
            </Head>

            <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg overflow-hidden md:max-w-2xl border border-blue-100">


                <div className="sm:p-8 p-6">
                    <div className="text-center mb-8">
                        <h1 className="text-2xl font-bold text-primary-dark">Upload Prescription</h1>                       
                        {
                            isSuccess ? (
                                <p className="mt-2 text-primary-dark">
                                Thank you for uploading your prescription. <br />
                                One of our experts will contact you soon.
                                </p>
                            ) : (
                                <p className="mt-2 text-primary-dark">
                                Please fill in your details and upload a clear image of your prescription.
                                </p>
                            )
                        }
                    </div>

                    {isSuccess ? (
                        <div className="text-center py-8">
                            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100">
                                <svg
                                    className="h-8 w-8 text-green-600"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M5 13l4 4L19 7"
                                    />
                                </svg>
                            </div>
                            <h2 className="mt-4 text-xl font-semibold text-green-700">Upload Successful!</h2>
                            <p className="mt-2 text-primary-dark">
                                We've received your prescription. Our team will contact you shortly.
                            </p>
                            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                                <button
                                    onClick={handleNewUpload}
                                    className="cursor-pointer inline-flex items-center justify-center px-5 py-2.5 border border-transparent text-sm font-medium rounded-full shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                                >
                                    Upload Another
                                </button>
                                <Link href="/"
                                    className="cursor-pointer inline-flex items-center justify-center px-5 py-2.5 border border-gray-300 text-sm font-medium rounded-full shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                                >
                                    Back to Home
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <form ref={formRef}
                            // No changes needed to your form JSX, just the onSubmit handler
                            onSubmit={handleSubmit}
                            className="space-y-6"
                            encType="multipart/form-data"
                        >

                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-800 mb-1">
                                    Patient Name <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        required
                                        value={formData?.name}
                                        onChange={handleInputChange}
                                        className={`block w-full border ${formErrors?.name ? 'border-red-300' : 'border-gray-200'} rounded-lg shadow-sm py-2.5 px-4 focus:outline-none focus:ring focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all duration-200 bg-gray-50`}
                                        placeholder="John Doe"
                                    />
                                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                        <svg className="h-5 w-5 bg-gray-50 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                    </div>
                                </div>
                                {formErrors?.name && (
                                    <p className="mt-1 text-sm text-red-600">{formErrors?.name}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="contactNo" className="block text-sm font-medium text-gray-800 mb-1">
                                    Contact Number <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <span className="text-gray-800 sm:text-sm">+88</span>
                                    </div>
                                    <input
                                        type="tel"
                                        id="contactNo"
                                        name="contactNo"
                                        required
                                        value={formData?.contactNo}
                                        onChange={handleInputChange}
                                        className={`block w-full border ${formErrors?.contactNo ? 'border-red-300' : 'border-gray-200'} rounded-lg shadow-sm py-2.5 px-4 pl-12 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all duration-200 bg-gray-50`}
                                        pattern="[0-9]{11}"
                                        title="Please enter an 11-digit phone number (excluding +88)"
                                        placeholder="1XXXXXXXXXX"
                                        maxLength={11}
                                    />
                                </div>
                                {formErrors?.contactNo && (
                                    <p className="mt-1 text-sm text-red-600">{formErrors?.contactNo}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-800 mb-1">
                                    Prescription (Image) <span className="text-red-500">*</span>
                                </label>
                                <div className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 ${formErrors?.prescription ? 'border-red-300' : 'border-blue-300'} border-dashed rounded-lg bg-gray-50`}>
                                    <div className="space-y-1 text-center w-full">
                                        {formData?.previewUrl && (
                                            <div className="mb-4">
                                                <img
                                                    src={formData?.previewUrl}
                                                    alt="Prescription preview"
                                                    className="mx-auto max-h-48 object-contain rounded-lg border border-blue-200"
                                                />
                                                <p className="text-xs text-blue-500 mt-2 text-center">
                                                    {formData?.prescription?.name}
                                                </p>
                                            </div>
                                        )}

                                        <div className="flex flex-col items-center">
                                            <input
                                                id="prescription"
                                                name="prescription"
                                                type="file"
                                                ref={fileInputRef}
                                                onChange={handleFileChange}
                                                accept="image/*"
                                                required
                                                className="sr-only"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="bg-white py-2.5 px-6 border border-blue-300 rounded-full shadow-sm text-sm font-medium text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 flex items-center gap-2 cursor-pointer"
                                            >
                                                <svg className="h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                                </svg>
                                                {formData?.previewUrl ? 'Change File' : 'Select Prescription'}
                                            </button>
                                            <p className="mt-2 text-xs text-blue-500">
                                                PNG, JPG up to 5MB
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                {formErrors?.prescription && (
                                    <p className="mt-1 text-sm text-red-600">{formErrors?.prescription}</p>
                                )}
                            </div>

                            <div className="flex space-x-4">
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    className="sm:flex-1 justify-center py-2.5 px-4 border border-gray-300 rounded-full shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                {/* <button
                                    type="submit"
                                    disabled={loading}
                                    className="sm:flex-1 flex w-full justify-center py-2.5 px-4 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
                                >
                                    {loading ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Uploading...
                                        </>
                                    ) : (
                                        'Submit Prescription'
                                    )}
                                </button> */}

                                <button
                                    type="submit"
                                    disabled={loading || !isFormValid}
                                    className={`sm:flex-1 flex w-full justify-center py-2.5 px-4 border border-transparent rounded-full shadow-sm text-sm font-medium text-white 
    bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary 
    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary 
    ${loading || !isFormValid ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} 
    transition-all duration-200`}
                                >
                                    {loading ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Uploading...
                                        </>
                                    ) : (
                                        'Submit Prescription'
                                    )}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}