'use client';

import { useActionState, useEffect, useState } from 'react';
import Link from 'next/link';
import { DocumentTextIcon, PhoneIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';
import { checkOrder } from './actions';
import { useRouter, useSearchParams } from 'next/navigation';

const initialState = {
  result: null,
  message: "",
};

export default function ReportLogin() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [state, formAction, pending] = useActionState(checkOrder, initialState);
  const [formData, setFormData] = useState({
    ORDERID: '',
    contactNo: '',
  });


  useEffect(() => {
    const encodedORDERID = searchParams.get('ORDERID');
    const encodedContactNo = searchParams.get('contactNo');
    if (encodedORDERID) {
      try {
        const decodedORDERID = JSON.parse(decodeURIComponent(encodedORDERID));
        setFormData((prev) => ({ ...prev, ORDERID: decodedORDERID }));
      } finally {

      }
    }
    if (encodedContactNo) {
      try {
        const decodedContactNo = JSON.parse(decodeURIComponent(encodedContactNo));
        setFormData((prev) => ({ ...prev, contactNo: decodedContactNo }));
      } finally {

      }
    }
  }, [searchParams]);

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };


  useEffect(() => {
    if (state.message === "Report successful" && state.result) {
      sessionStorage.setItem("reportData", JSON.stringify(state.result));
      router.push("/report");
    }
  }, [state.message, state.result, router]);


  return (
    <div className="min-h-[calc(100vh-100px)] bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col justify-center items-center py-6 px-4">
      {/* Logo Section */}
      <div className="w-full max-w-xs sm:max-w-sm flex justify-center mb-4">
        <Link href="/">
          <Image
            src="/logo.png"
            alt="HomeLabBD Logo"
            width={160}
            height={50}
            className="h-12 w-auto object-contain"
            priority
          />
        </Link>
      </div>

      <div className="w-full max-w-sm bg-white shadow-lg rounded-md px-4 py-6 sm:px-6 sm:py-8">
        <h2 className="text-center text-xl font-semibold text-gray-800 mb-1">
          Access Your Reports
        </h2>
        <p className="text-center text-xs text-gray-500 mb-4">
          Enter registration details to view your reports
        </p>

        <form className="space-y-3" action={formAction}>
          {/* Registration Field */}
          <div>
            <label htmlFor="ORDERID" className="block text-sm font-medium text-gray-700 mb-1">
              Registration/Invoice Number
            </label>
            <div className="relative">
              <DocumentTextIcon className="h-4 w-4 text-gray-400 absolute top-3 left-2.5" />
              <input
                id="ORDERID"
                name="ORDERID"
                type="text"
                required
                value={formData?.ORDERID}
                onChange={handleInputChange}
                className="w-full pl-9 pr-3 py-2 text-base border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="12345678"
              />
            </div>
          </div>

          {/* Mobile Field */}
          <div>
            <label htmlFor="contactNo" className="block text-sm font-medium text-gray-700 mb-1">
              Mobile Number
            </label>
            <div className="relative">
              <PhoneIcon className="h-4 w-4 text-gray-400 absolute top-3 left-2.5" />
              <input
                id="contactNo"
                name="contactNo"
                type="tel"
                required
                value={formData?.contactNo}
                onChange={handleInputChange}
                className="w-full pl-9 pr-3 py-2 text-base border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="017XXXXXXXX"
                maxLength={11}
              />
            </div>
            <p className="mt-1 text-xs text-gray-400">
              The number you provided during order
            </p>
          </div>

          {/* Message */}
          <p
            aria-live="polite"
            className={`text-sm ${state?.message === 'Report successful' ? 'text-green-600' : 'text-red-500'
              }`}
          >
            {state?.message}
          </p>

          {/* Submit */}
          <button
            disabled={pending}
            type="submit"
            className="w-full flex justify-center items-center py-3 text-base font-medium text-white bg-primary hover:bg-primary-dark rounded-md shadow-sm transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {pending ? 'Finding Report...' : 'View Reports'}
          </button>
        </form>

        {/* Help */}
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-2 bg-white text-gray-500">Need help?</span>
            </div>
          </div>

          <div className="mt-4 flex flex-row gap-2">
            <a
              href="tel:+8801337460997"
              className="w-full flex items-center justify-center py-2 px-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              <PhoneIcon className="h-4 w-4 mr-1" />
              Call Support
            </a>
            <Link
              href="/faq"
              className="w-full flex items-center justify-center py-2 px-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              FAQ
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 text-center text-[10px] text-gray-500 max-w-xs">
        <p>Your reports are confidential and securely stored.</p>
        <p className="mt-1">We adhere to strict privacy policies.</p>
      </div>
    </div>
  );

}