'use client';

import { applyCoupons } from '@/api-services/coupon/applyCoupons';
import { createOrder } from '@/api-services/order/createOrder';
import OrderSuccess from '@/components/homelab/OrderSuccess';
import PrivacyContent from '@/components/homelab/PrivacyContent';
import TermsContent from '@/components/homelab/TermsContent';
import calculateAmountToPercentage from '@/helpers/calculateAmountToPercentage';
import { calculateDOBToAge } from '@/helpers/calculateDOBToAge';
import calculatePercentageToAmount from '@/helpers/calculatePercentageToAmount';
import toastError from '@/helpers/toastError';
import { removeEmptyFields } from '@/lib/removeEmptyFields';
import tagRevalidate from '@/lib/tagRevalidate';
import { useCart } from '@/providers/CartProvider';
import { useUser } from '@/providers/UserProvider';
import { addDays, format, isAfter, set } from 'date-fns';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaUser, FaLock, FaCalendarAlt, FaTag, FaShoppingCart, } from 'react-icons/fa';
import { FiArrowLeft } from 'react-icons/fi';

const CheckoutForm = ({ thanas, availableCoupons }: { thanas: any, availableCoupons: any }) => {
  const { user } = useUser();
  const [openModal, setOpenModal] = useState(false)
  const [openModalCotent, setOpenModalContent] = useState<'terms' | 'privacy'>('terms')
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderSuccessData, setOrderSuccessData] = useState(null);
  const { cartItems, selectedPackage: packageData, selectedHospital: hospital, clearCart, clearSelectedHospital, clearSelectedPackage } = useCart();

  const formRef = useRef<HTMLFormElement | null>(null);
  const sheetRef = useRef(null);
  const dragStartRef = useRef(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState(false);
  const [discount, setDiscount] = useState<number>(0);


  const [formData, setFormData] = useState({
    name: user?.name || '',
    year: user.DOB ? calculateDOBToAge(user.DOB)?.age?.year : '',
    month: user.DOB ? calculateDOBToAge(user.DOB)?.age?.month : '',
    day: user.DOB ? calculateDOBToAge(user.DOB)?.age?.day : '',
    gender: user?.gender || '',
    contactNo: user?.phone || '',
    sampleCollectionDate: format(
      isAfter(new Date(), set(new Date(), { hours: 12, minutes: 0, seconds: 0, milliseconds: 0 }))
        ? addDays(new Date(), 1)
        : new Date(),
      'yyyy-MM-dd'
    ),
    timeSlot: '',
    district: 'Dhaka',
    thana: '',
    address: user?.address || `Flat no/Level: 
House: 
Road: 
Block: 
Details:`,
    referredBy: '',
    coupon: '',
    reportHardCopy: true,
  });

  if (cartItems.length > 0 && packageData) {
    throw new Error('Somethign went wrong!')
  }

  const tests = packageData ? packageData?.tests : cartItems.map((item: any) => {
    return {
      _id: item?._id,
      name: item?.name,
      price: item.priceVariant.filter((item: any) => item.code === hospital?.code)[0]?.price,
      discountPercent: item.priceVariant.filter((item: any) => item.code === hospital?.code)[0]?.discount || 0,
    }
  });

  // Calculate prices
  const subtotal = tests
    .reduce((sum: any, test: any) => sum + test?.price, 0);

  const timeSlotOptions = [
    { label: "8am-10am", value: "8am-10am" },
    { label: "10am-12pm", value: "10am-12pm" },
    { label: "12pm-2pm", value: "12pm-2pm" },
    { label: "2pm-4pm", value: "2pm-4pm" },
    { label: "4pm-6pm", value: "4pm-6pm" },
    { label: "6pm-8pm", value: "6pm-8pm" },
  ];


  // Get available time slots based on current time and selected date
  const getAvailableTimeSlots = () => {
    const today = new Date();
    const selectedDate = new Date(formData.sampleCollectionDate);

    // If selected date is not today, return all options
    if (selectedDate.toDateString() !== today.toDateString()) {
      return timeSlotOptions;
    }

    const currentHour = today.getHours();

    // Parse time slot strings to get start hours
    return timeSlotOptions.filter(slot => {
      // Extract the start time from the value (e.g., "8am" from "8am-10am")
      const startTime = slot.value.split('-')[0];

      // Convert to 24-hour format
      let hour = parseInt(startTime.replace(/\D/g, ''));
      const isPM = startTime.toLowerCase().includes('pm');

      if (isPM && hour !== 12) {
        hour += 12;
      } else if (!isPM && hour === 12) {
        hour = 0; // midnight
      }

      // Only show slots that start at least 2 hours from now
      return hour >= currentHour + 2;
    });
  };

  // set default time slot
  useEffect(() => {
    const availableTimeSlots = getAvailableTimeSlots();
    setFormData({ ...formData, timeSlot: availableTimeSlots[0]?.value || '' })
  }, [])

  // set package default discount
  useEffect(() => {
    if (packageData) {
      setDiscount(packageData?.originalPrice - packageData?.price)
    }
  }, [packageData])

  // set hospital default discount
  useEffect(() => {
    if (!packageData && cartItems.length > 0) {

      const discountAmount =
        tests.reduce((sum: any, item: any) => sum + (calculatePercentageToAmount(item?.discountPercent, item?.price)), 0);

      setDiscount(discountAmount)
    }
  }, [cartItems])

  const [showOrderSummary, setShowOrderSummary] = useState(false);



  const collectionCharge = formData?.reportHardCopy === true ? 300 : 200;
  const materialCost = 50;
  const total = subtotal + collectionCharge + materialCost - discount;

  // Handle form changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Handle form submission
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formDatas = new FormData(event.currentTarget);

    try {
      // const age = {
      //   year: (formDatas?.get("year") ?? "") as string,
      //   month: (formDatas?.get("month") ?? "") as string,
      //   day: (formDatas?.get("day") ?? "") as string,
      // };

      // const nonEmptyAge = removeEmptyFields(age);

      // const yearAsNumber: number = convertStringToNumber(nonEmptyAge.year);
      // const monthAsNumber: number = convertStringToNumber(nonEmptyAge.month);
      // const dayAsNumber: number = convertStringToNumber(nonEmptyAge.day);

      const patientData = {
        name: (formDatas?.get("name") ?? "") as string,
        // age: {
        //   year: yearAsNumber,
        //   month: monthAsNumber,
        //   day: dayAsNumber,
        // },
        // gender: (formDatas?.get("gender") ?? "") as string,
        contactNo: (formDatas?.get("contactNo") ?? "") as string,
        thana: (formDatas?.get("thana") ?? "") as string,
        district: 'Dhaka',
        address: (formDatas?.get("address") ?? "") as string,
        email: (formDatas?.get("email") ?? "") as string,
      };

      if (patientData.address === `Flat no/Level: 
House: 
Road: 
Block: 
Details:`) {
        toastError('Please provide your address')
        return
      }

      const nonEmptyPatient = removeEmptyFields(patientData);
      // nonEmptyPatient.age = {
      //   year: yearAsNumber,
      //   month: monthAsNumber,
      //   day: dayAsNumber,
      // } as never;


      const payload: any = {
        source: 'online',
        patient: nonEmptyPatient,
        orderItems: [],
        discountAmount: 0,
        discountPercent: 0,
        receivedAmount: 0,
        referredBy: (formDatas?.get("referredBy") ?? "") as string,
        sampleCollectionDate: (formDatas?.get("sampleCollectionDate") ?? "") as string,
        timeSlot: (formDatas?.get("timeSlot") ?? "") as string,
        hospital: hospital?._id || '',

        // new updated values
        collectionCharge: collectionCharge,
        materialCost: materialCost,
        type: packageData ? 'package' : 'regular',
        reportMode: formData?.reportHardCopy ? 'both' : 'soft-copy',
        coupon: formData?.coupon || '',
      };

      const nonEmptyPayload = removeEmptyFields(payload);


      nonEmptyPayload.patient = nonEmptyPatient as never;
      nonEmptyPayload.orderItems = packageData ? packageData?.tests?.map((test: any) => test?._id) : [] as never;

      if (packageData) {
        nonEmptyPayload.orderItems = packageData?.tests?.map((test: any) => test?._id) as never;
        nonEmptyPayload.package = packageData?._id
      } else {
        nonEmptyPayload.orderItems = cartItems.length > 0 ? cartItems.map((item: any) => item?._id) : []
      }


      const result = await createOrder(nonEmptyPayload);
      if (result && result.success === true) {
        tagRevalidate("order");
        setOrderSuccess(true);
        window.scrollTo({ top: 0, behavior: 'smooth' }); // 👈 scrolls to top smoothly

        clearCart();
        clearSelectedHospital();
        clearSelectedPackage();

        setOrderSuccessData(result.data);

      }
    } finally {
      setLoading(false);
    }
  };


  const handleDragMove = (e: any) => {
    e.preventDefault();
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const delta = dragStartRef.current - clientY;

    if (delta > 0 && !showOrderSummary) {
      setShowOrderSummary(true);
    } else if (delta < -50 && showOrderSummary) {
      setShowOrderSummary(false);
    }
  };

  const handleDragEnd = () => {
    document.removeEventListener('mousemove', handleDragMove);
    document.removeEventListener('mouseup', handleDragEnd);
    document.removeEventListener('touchmove', handleDragMove);
    document.removeEventListener('touchend', handleDragEnd);
  };

  // Apply coupon function
  const handleApplyCoupon = async () => {
    if (formData.coupon.trim() === '') {
      setCouponError(true);
      setTimeout(() => setCouponError(false), 3000);
      return;
    }

    const result = await applyCoupons({ subtotal: subtotal, code: formData?.coupon })

    if (result && result.success === true) {
      const discountAmount =
        tests.reduce((sum: any, item: any) => sum + (calculatePercentageToAmount(item?.discountPercent, item?.price)), 0);

      setDiscount(result?.data?.discountAmount + discountAmount)
      setCouponError(false);
      setCouponApplied(true)
    } else {
      if (!packageData) {
        setDiscount(0)
      }
      setCouponError(true);
      setCouponApplied(false)
      setTimeout(() => { setCouponError(false), setCouponApplied(false), setFormData({ ...formData, coupon: '' }) }, 3000);
    }
  };

  if (!packageData && cartItems.length === 0) {
    if (orderSuccess) {
      return (<div>
        <OrderSuccess data={orderSuccessData} />
      </div>)
    } else {
      return <div className="h-[calc(100vh-100px)] flex flex-col items-center justify-center p-8 text-center">
        <div className="mb-4 text-gray-300">
          <FaShoppingCart size={64} />
        </div>
        <h3 className="text-xl font-medium text-gray-900 mb-2">Your cart is empty</h3>
        <p className="text-gray-500 mb-6">Add some items to get started</p>
        <Link href={'/diagnostic'}
          className="px-6 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition cursor-pointer"
        >
          Add Some Test
        </Link>
      </div>
    }
  }


  return (
    <>
      <div className="min-h-[calc(100vh-100px)] bg-gray-50 relative">
        {
          loading && (
            <div className="fixed inset-0 z-50 bg-white/70 backdrop-blur-sm flex items-center justify-center h-full w-full">
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-2"></div>
                <span className="text-gray-700 font-medium">Checking and confirming...</span>
              </div>
            </div>
          )
        }
        <div className="container mx-auto p-4">
          <div className="flex flex-col lg:flex-row gap-4 max-w-5xl mx-auto">
            {/* Left Column - Form */}
            <div className="lg:w-8/12">
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 mb-6">
                {/* Patient Information Header */}
                <div className="flex items-center gap-5 justify-between mb-4 2xl:mb-6">
                  <h2 className="text-xl 2xl:text-2xl font-bold text-gray-900 flex items-center text-nowrap">
                    <button onClick={() => router.back()} className="flex items-center text-primary-dark font-medium mr-2 cursor-pointer">
                      <FaChevronLeft className='pr-1' />
                    </button>
                    <span className='text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary'> Checkout</span>
                  </h2>
                  <div className="md:text-sm text-xs text-red-500 font-semibold"> *Available in Dhaka city</div>
                </div>

                <div className="flex items-center justify-between mt-6 mb-4 border-b border-b-blue-200 border-dashed ">
                  <h2 className="text-base font-bold text-gray-900 flex items-center">
                    <FaUser className="mr-2 text-primary text-sm sm:text-base" />
                    Patient Info
                  </h2>
                  <div className="text-xs text-gray-500">* Required</div>
                </div>

                <form ref={formRef} onSubmit={handleSubmit}>
                  <div className="grid sm:grid-cols-2 gap-3 2xl:gap-4 mb-4">
                    {/* Name Field */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Patient Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        className="w-full px-3 py-2.5  border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                        placeholder="Patient full name"
                        value={formData?.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    {/* Contact Information */}
                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Phone *
                      </label>
                      <div className="flex">
                        <div className="flex items-center justify-center px-2 sm:px-3 bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg text-xs sm:text-sm">
                          +88
                        </div>
                        <input
                          type="tel"
                          name="contactNo"
                          className="w-full px-3 py-2.5  border border-gray-300 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                          placeholder="1XXXXXXXXX"
                          value={formData?.contactNo}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="mb-4 2xl:mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Patient Address *
                    </label>
                    <textarea
                      name="address"
                      className="w-full px-3 py-2.5  border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                      rows={3}
                      placeholder="House #, Road #, Area details"
                      value={formData?.address}
                      onChange={handleChange}
                      required
                    ></textarea>
                  </div>



                  {/* Sample Collection Header */}
                  <div className="flex items-center justify-between mt-6 mb-4 border-b border-b-blue-200 border-dashed ">
                    <h2 className="text-base font-bold text-gray-900 flex items-center">
                      <FaCalendarAlt className="mr-2 text-primary-dark text-sm sm:text-base" />
                      Sample Collection
                    </h2>
                    <div className="sm:hidden text-xs text-gray-500">* Required</div>
                  </div>

                  {/* Collection Details */}
                  <div className="grid grid-cols-2 gap-3 2xl:gap-4 mb-4">
                    {/* Collection Date */}
                    <div className=''>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Shedule Date *
                      </label>
                      <input
                        type="date"
                        name="sampleCollectionDate"
                        className="w-full px-3 py-2.5  border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                        value={formData?.sampleCollectionDate}
                        onChange={handleChange}
                        min={new Date().toISOString().split('T')[0]} // This prevents selecting past dates
                        required
                      />
                    </div>

                    {/* Prefer tmie slot */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Shedule Time *
                      </label>
                      <select
                        name="timeSlot"
                        className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base ${formData?.timeSlot ? "border-gray-300" : "border-red-500"
                          }`}
                        value={formData?.timeSlot}
                        onChange={handleChange}
                        required
                      >
                        <option value="">--Select time slot--</option>
                        {getAvailableTimeSlots()?.length > 0 ? (
                          getAvailableTimeSlots()?.map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))
                        ) : (
                          <option value="" disabled>
                            No available time slots today - please select another date
                          </option>
                        )}
                      </select>
                      {!formData?.timeSlot && (
                        <p className="mt-1 text-sm text-red-600">Please select a time slot</p>
                      )}
                    </div>
                  </div>


                  <div className="grid mb-6 sm:mb-8">

                    {/* referredBy */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Reference <span className='text-xs text-gray-500'>(Optional)</span>
                      </label>
                      <input
                        type="text"
                        name="referredBy"
                        className="w-full px-3 py-2.5  border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                        placeholder="Enter reference. eg. Friends, doctors, hospital name or phone number"
                        value={formData?.referredBy}
                        onChange={handleChange}
                      />
                    </div>


                    <label className='text-sm font-semibold text-gray-700 flex items-center gap-2 lg:mt-6 mt-4 mb-2'>
                      <input type='checkbox' className='w-4 h-4' checked={formData?.reportHardCopy} onChange={(e) => setFormData({ ...formData, reportHardCopy: e.target.checked })} />
                      Hard copy of Report
                    </label>
                    <p className='lg:text-sm text-xs text-gray-700'>Report wil be delivered within 2-4 working days. Hard Copy Conveyance are non-refundable once the reports have been dispatched.</p>
                  </div>


                  {/* Submit Button */}
                  <button
                    disabled={loading}
                    type={loading ? 'button' : 'submit'}
                    className={`lg:static sticky md:bottom-[80px] bottom-[150px] w-full py-3 bg-gradient-to-r from-primary-dark to-primary hover:from-primary hover:to-primary-dark text-white font-medium rounded-lg transition duration-300 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed disabled:opacity-80 text-base`}
                  >
                    {loading ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Processing...
                      </div>
                    ) : (
                      <>
                        <FaLock className="mr-2" />
                        Confirm Booking
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column - Summary (Desktop) */}
            <div className="lg:w-4/12 hidden lg:block">
              <div className="bg-white rounded-xl shadow-sm overflow-hidden sticky top-8">
                <div className="py-4 px-6 border-b border-gray-200">
                  <h2 className="text-base font-bold text-gray-900 mb-3">Order Summary</h2>

                  <div className="flex items-center mb-3">
                    <div className="bg-gray-200 border-1 border-gray-300 border-dashed rounded-lg w-12 h-12 mr-3 flex items-center justify-center overflow-hidden">
                      <Image width={48} height={48} alt={hospital?.name} src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${hospital?.imgURL}`} className='max-w-full w-auto h-auto object-contain' />
                    </div>
                    <div>
                      <p className='text-gray-500'>Hospital</p>
                      <h3 className="font-semibold text-gray-900">{hospital?.name}</h3>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-3">
                    {
                      packageData &&
                      <h4 className="font-medium text-green-700 mb-2">Package: {packageData?.name}</h4>
                    }
                    <h4 className="font-medium text-gray-900 mb-2">Selected Tests ({tests.length})</h4>
                    <div className="max-h-60 overflow-y-auto pr-2">
                      {tests.map((test: any, index: number) => (
                        <div
                          key={test?._id}
                          className="flex justify-between py-1 text-sm border-b border-gray-100"
                        >
                          <span className="text-gray-700 flex gap-1.5"><span className='text-gray-800'>{index + 1}.</span> {test?.name}</span>
                          <span className={`font-medium text-gray-800}`}>
                            ৳{test?.price}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-6 py-3">
                  <div className="space-y-2 mb-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-medium">৳{subtotal}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-600">Discount({(calculateAmountToPercentage(discount, subtotal).toFixed())}%)</span>
                      <span className="font-medium text-green-600">-৳{discount}</span>
                    </div>


                    <div className="flex justify-between">
                      <span className="text-gray-600">Collection Charge</span>
                      <span className="font-medium">৳{collectionCharge}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-600">Material Cost</span>
                      <span className="font-medium">৳{materialCost}</span>
                    </div>

                    <div className="flex justify-between pt-3 border-t border-gray-200">
                      <span className="text-lg font-bold text-gray-900">Total</span>
                      <span className="text-lg font-bold text-primary-dark">৳{total}</span>
                    </div>
                  </div>

                  {
                    // Coupon Section
                    !packageData &&
                    <div className="border-t border-gray-200 pt-3 mb-6">
                      <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                        <FaTag className="mr-2 text-primary" />
                        Apply Coupon
                      </h4>
                      <div className="flex">
                        <input
                          type="text"
                          placeholder="Enter coupon code"
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-primary-dark w-full"
                          value={formData?.coupon}
                          onChange={(e) => setFormData({ ...formData, coupon: e.target.value })}
                        />

                        <button
                          className={`py-2 px-4 font-medium transition-colors ${couponApplied
                            ? 'bg-green-500 text-white'
                            : 'bg-primary hover:bg-primary-dark text-white'
                            } rounded-r-xl`}
                          onClick={handleApplyCoupon}
                        >
                          {couponApplied ? 'Applied' : 'Apply'}
                        </button>
                      </div>
                      {couponError && (
                        <p className="text-red-500 text-sm mt-2">Invalid coupon code. Please try again.</p>
                      )}
                      {couponApplied && (
                        <p className="text-green-600 text-sm mt-2">Coupon applied successfully!</p>
                      )}


                      {/* Available Coupons */}
                      {availableCoupons.length > 0 && (
                        <div className="mt-3">
                          <div className="flex flex-wrap gap-2.5">
                            {availableCoupons?.filter((coupon: any) => coupon?.minOrderAmount <= subtotal)?.map((coupon: any) => (
                              <button
                                onClick={() => setFormData({ ...formData, coupon: coupon?.code })}
                                className={`
            px-3.5 py-1.5 rounded-lg font-medium text-sm
            border-2 border-dashed transition-all
            ${formData.coupon === coupon.code
                                    ? " border-red-500 bg-red-50 text-red-600 hover:bg-red-100" // Selected (red)
                                    : "border-blue-300 bg-blue-50 text-primary-dark shadow-sm" // Available (blue)
                                  }
          `}
                                key={coupon?.code}
                              >
                                {coupon?.code}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                    </div>
                  }


                  <div className="flex items-top mb-3">
                    <input
                      id="terms"
                      name="terms"
                      type="checkbox"
                      defaultChecked={true}
                      required
                      className="h-4 w-4  text-primary-dark focus:ring-primary border-gray-300 rounded"
                    />
                    <label htmlFor="terms" className="ml-2 -mt-0.5 block text-sm text-gray-700">
                      I agree to the <button onClick={() => { setOpenModal(true); setOpenModalContent('terms') }} className="text-primary-dark hover:text-primary cursor-pointer">Terms of Service</button> and <button onClick={() => { setOpenModal(true); setOpenModalContent('privacy') }} className="text-primary-dark hover:text-primary">Privacy Policy</button>
                    </label>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg mb-6">
                    <h4 className="font-medium text-gray-900 mb-2">Important Notes</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Fasting required for 8-12 hours before blood tests</li>
                      <li>• Bring previous test reports if available</li>
                      <li>• Home collection between 8am-8pm</li>
                      <li>• Reports delivered within 24-48 hours</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Confirm Button and order details show */}
        <div className="lg:hidden">
          {/* Fixed bottom bar - always visible */}
          <div
            className={`fixed md:bottom-0 bottom-[69px] left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_12px_rgba(0,0,0,0.1)] transition-transform duration-300 z-10 ${showOrderSummary ? 'transform translate-y-full' : ''
              }`}
          >
            <div className="container mx-auto px-4 py-3">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-gray-600 text-sm">Total</div>
                  <div className="font-bold text-primary-dark text-lg">৳{total}</div>
                </div>
                <button
                  className="py-2.5 px-5 bg-gradient-to-r from-primary to-primary-dark text-white font-medium rounded-lg transition-all duration-300 flex items-center shadow-md hover:shadow-lg active:scale-95"
                  onClick={() => setShowOrderSummary(true)}
                >
                  <FaLock className="mr-2 text-sm" />
                  View Details
                </button>
              </div>
            </div>
          </div>

          {/* Bottom sheet - appears when activated */}
          <div
            className={`fixed inset-0 z-50 transition-opacity duration-300 ${showOrderSummary ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity duration-300"
              onClick={() => setShowOrderSummary(false)}
            />

            {/* Sheet content */}
            <div
              ref={sheetRef}
              className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl transition-transform duration-300 ${showOrderSummary ? 'transform translate-y-0' : 'transform translate-y-full'
                }`}
              style={{ maxHeight: '85vh' }}
            >
              {/* Draggable handle */}
              <div
                className="py-3 flex justify-center cursor-grab touch-none"
                onClick={() => setShowOrderSummary(false)}
              >
                <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
              </div>


              {/* Order summary header */}
              <div className="px-6 pt-1 pb-3 border-b border-gray-100">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-bold text-gray-900 text-sm flex items-center">
                      <div className="bg-gray-200 border-1 border-gray-300 border-dashed rounded-lg w-8 h-8 mr-2 flex gap-6 items-center justify-center overflow-hidden">
                        <Image width={32} height={32} alt={hospital?.name} src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${hospital?.imgURL}`} className='max-w-full object-contain' />
                      </div>
                      {hospital?.name}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Order Summary</div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-primary-dark text-xl">৳{total}</span>
                    <div className="text-xs text-gray-500">Total Amount</div>
                  </div>
                </div>
              </div>

              {/* Order details */}


              <div className="overflow-y-auto" style={{ maxHeight: 'calc(85vh - 200px)' }}>
                <div className="px-6 py-5">
                  <div>
                    {
                      packageData &&
                      <h4 className="font-medium text-green-700 mb-2">Package: {packageData?.name}</h4>
                    }
                    <h4 className="font-medium text-gray-900 mb-2">Selected Tests ({tests.length})</h4>
                    <div className="max-h-60 overflow-y-auto pr-2">
                      {tests.map((test: any, index: number) => (
                        <div
                          key={test?._id}
                          className="flex justify-between py-1 text-sm border-b border-gray-100"
                        >
                          <span className="text-gray-700 flex gap-1.5"><span className='text-gray-800'>{index + 1}.</span> {test?.name}</span>
                          <span className={`font-medium text-gray-800}`}>
                            ৳{test?.price}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 mb-5 border-t border-t-blue-300 pt-3 mt-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-medium">৳{subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Discount({(calculateAmountToPercentage(discount, subtotal).toFixed())}%)</span>
                      <span className="font-medium text-green-600">-৳{discount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Collection Charge</span>
                      <span className="font-medium">৳{collectionCharge}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Material Cost</span>
                      <span className="font-medium">৳{materialCost}</span>
                    </div>
                    <div className="flex justify-between pt-3 border-t border-gray-100">
                      <span className="font-bold text-gray-900">Total</span>
                      <span className="font-bold text-primary-dark">৳{total}</span>
                    </div>
                  </div>

                  {
                    //Coupon Section
                    !packageData &&
                    <div className="border-t border-gray-100 pt-4 mb-4">
                      <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                        <FaTag className="mr-2 text-primary-dark" />
                        Apply Coupon
                      </h4>
                      <div className="flex w-full">
                        <input
                          type="text"
                          placeholder="Enter coupon code"
                          className={`flex-1 px-4 py-3 border w-full ${couponError ? 'border-red-500' : 'border-gray-200'
                            } rounded-l-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500`}
                          value={formData?.coupon}
                          onChange={(e) => setFormData({ ...formData, coupon: e.target.value })}
                        />
                        <button
                          className={`py-3 px-4 font-medium transition-colors ${couponApplied
                            ? 'bg-green-500 text-white'
                            : 'bg-gradient-to-r from-primary-dark to-primary text-white hover:from-primary hover:to-primary-dark'
                            } rounded-r-xl`}
                          onClick={handleApplyCoupon}
                        >
                          {couponApplied ? 'Applied' : 'Apply'}
                        </button>
                      </div>
                      {couponError && (
                        <p className="text-red-500 text-sm mt-2">Invalid coupon code. Please try again.</p>
                      )}
                      {couponApplied && (
                        <p className="text-green-600 text-sm mt-2">Coupon applied successfully!</p>
                      )}

                      {/* Available Coupons */}
                      {availableCoupons.length > 0 && (
                        <div className="mt-4">
                          <div className="flex flex-wrap gap-2.5">
                            {availableCoupons?.filter((coupon: any) => coupon?.minOrderAmount <= subtotal)?.map((coupon: any) => (
                              <button
                                onClick={() => setFormData({ ...formData, coupon: coupon?.code })}
                                className={`
            px-3.5 py-1.5 rounded-lg font-medium text-sm
            border-2 border-dashed transition-all
            ${formData.coupon === coupon.code
                                    ? " border-red-500 bg-red-50 text-red-600 hover:bg-red-100" // Selected (red)
                                    : "border-blue-300 bg-blue-50 text-blue-600 shadow-sm" // Available (blue)
                                  }
          `}
                                key={coupon?.code}
                              >
                                {coupon?.code}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  }

                  <div className="flex items-top">
                    <input
                      id="terms"
                      name="terms"
                      type="checkbox"
                      defaultChecked={true}
                      required
                      className="h-4 w-4  text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="terms" className="ml-2 -mt-0.5 block text-sm text-gray-700">
                      I agree to the <button onClick={() => { setOpenModal(true); setOpenModalContent('terms') }} className="text-blue-600 hover:text-blue-500 cursor-pointer">Terms of Service</button> and <button onClick={() => { setOpenModal(true); setOpenModalContent('privacy') }} className="text-blue-600 hover:text-blue-500">Privacy Policy</button>
                    </label>
                  </div>
                </div>
              </div>

              {/* Confirm button */}
              <div className="sticky bottom-0 bg-white border-t border-gray-100 py-4 px-6 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
                <button
                  onClick={() => { setShowOrderSummary(false); formRef.current ? formRef.current.requestSubmit() : '' }}
                  className="w-full py-4 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white font-medium rounded-xl transition-all duration-300 flex items-center justify-center shadow-md hover:shadow-lg active:scale-[0.98]"
                >
                  <FaLock className="mr-2" />
                  Confirm Order - ৳{total}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Modal */}
      {
        openModal &&
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          {/* Backdrop click */}
          <div
            className="fixed inset-0"
            onClick={() => setOpenModal(!openModal)}
            aria-hidden="true"
          />

          {/* Modal content */}
          <div className="bg-white rounded-lg md:p-6 p-4 !pb-16 max-w-4xl w-full max-h-[80vh] overflow-y-auto relative z-10">
            <button
              onClick={() => setOpenModal(!openModal)}
              className="flex items-center text-red-500 font-bold mb-6 hover:text-primary-dark transition-colors cursor-pointer"
            >
              <FiArrowLeft className="mr-2" />
              Back
            </button>

            {
              openModalCotent === 'terms' ?
                <TermsContent /> : <PrivacyContent />
            }

            <div className='text-center mt-6'>
              <button
                onClick={() => setOpenModal(!openModal)}
                className="text-white px-5 py-3 rounded bg-red-500 hover:bg-red-600 font-bold mb-6 transition-colors cursor-pointer text-base"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      }
    </>
  );
};

export default CheckoutForm;