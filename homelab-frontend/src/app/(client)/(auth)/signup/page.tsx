// app/signup/page.tsx
'use client';

import { useState, useEffect, useRef, useActionState } from 'react';
import {
    LockClosedIcon,
    UserCircleIcon,
    PhoneIcon,
    CheckCircleIcon,
    EyeIcon,
    EyeSlashIcon,
} from '@heroicons/react/24/outline';
import { sendOTP, signup, verifyOTP } from './actions';
import { useRouter, useSearchParams } from 'next/navigation';
import toastSuccess from '@/helpers/toastSuccess';
import TermsContent from '@/components/homelab/TermsContent';
import { FiArrowLeft } from 'react-icons/fi';
import PrivacyContent from '@/components/homelab/PrivacyContent';
import Link from 'next/link';
import { useUser } from '@/providers/UserProvider';

// Define the user type
type IUser = {
    phone: string;
    password: string;
    name: string;
    DOB: string; // Using string for easier form handling
    gender: 'male' | 'female' | 'other' | '';
    address: string;
};

const initialState = {
    message: "",
    result: "",
};


export default function SignupPage() {
    const [openModal, setOpenModal] = useState(false)
    const [openModalCotent, setOpenModalContent] = useState<'terms' | 'privacy'>('terms')
    const OTPReSendFormRef = useRef<HTMLFormElement>(null);
    const [otpSendStatus, handleSendOTP, isSendPending] = useActionState(sendOTP, initialState);
    const [otpVerifyStatus, handleVerifyOTP, isVerifyPending] = useActionState(verifyOTP, initialState);
    const [signupStatus, handleSignup, isSignupPending] = useActionState(signup, initialState);

    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectTo = searchParams.get('redirectTo') || '/';

    const { setUser } = useUser(); // from context

    const [step, setStep] = useState<number>(1); // 1 = OTP request, 2 = OTP verification, 3 = Signup form
    const [phone, setPhone] = useState<string>('');
    const [otp, setOtp] = useState<string>('');
    const [countdown, setCountdown] = useState<number>(0);
    const [userData, setUserData] = useState<IUser>({
        phone: '',
        password: '',
        name: '',
        DOB: '',
        gender: '',
        address: '',
    });

    // Password visibility states
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState('');

    const countdownRef = useRef<NodeJS.Timeout | null>(null);
    const OTP_DURATION = 120; // 2 minutes

    // Handle phone number input
    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, ''); // Remove non-digit characters
        setPhone(value);
    };

    // Handle OTP input
    const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, ''); // Remove non-digit characters
        setOtp(value);
    };

    // Handle form input changes
    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setUserData(prev => ({ ...prev, [name]: value }));
    };

    // Start the countdown timer
    const startCountdown = () => {
        if (countdownRef.current) {
            clearInterval(countdownRef.current);
        }

        setCountdown(OTP_DURATION); // 120 seconds countdown

        countdownRef.current = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    if (countdownRef.current) {
                        clearInterval(countdownRef.current);
                    }
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    // Send OTP and state management
    useEffect(() => {
        if (otpSendStatus?.message.includes('successful')) {
            setStep(2);
            startCountdown();
            setOtp('')
        }
    }, [otpSendStatus.message]);

    // Verify OTP
    useEffect(() => {
        if (otpVerifyStatus?.message.includes('successful')) {
            setUserData(prev => ({ ...prev, phone }));
            setStep(3);

            // Clear countdown
            if (countdownRef.current) {
                clearInterval(countdownRef.current);
            }
        }
    }, [otpVerifyStatus.message]);

    // Signup success go to login
    useEffect(() => {
        if (signupStatus?.message.includes('successful') && signupStatus?.message.includes('login failed')) {
            toastSuccess('Signup successfully! Please login to continue.')
            router.push(`/login${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`);
        } else if (signupStatus?.message.includes('successful')) {
            toastSuccess('Signup successfully!');
            setUser(signupStatus?.user);
            router.push(redirectTo); // Redirect to the original page
        }
    }, [signupStatus.message]);

    // Resend OTP
    const resendOtp = () => {
        OTPReSendFormRef.current?.requestSubmit();
        toastSuccess('OTP resent successfully!');
        setOtp('');
        startCountdown();
    };


    // Format time for display (mm:ss)
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Clean up interval on unmount
    useEffect(() => {
        return () => {
            if (countdownRef.current) {
                clearInterval(countdownRef.current);
            }
        };
    }, []);

    return (
        <>
            <div className="min-h-[calc(100vh-100px)] bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col justify-center pb-12 sm:py-12 px-4 sm:px-6 lg:px-8">
                <div className="mt-4 sm:mx-auto sm:w-full sm:max-w-sm">
                    <div className="bg-white py-6 px-4 shadow-xl rounded-lg sm:px-10">
                        {/* Header */}
                        <div className="text-center mb-6">
                            <h2 className="text-xl font-bold text-gray-900">
                                {step === 1 ? "Create Account" : step === 2 ? "Verify Number" : "Complete Profile"}
                            </h2>
                            <p className="mt-1 text-sm text-gray-600">
                                {step === 1 ? "Enter your mobile number to get started" :
                                    step === 2 ? `Code sent to ${phone}` :
                                        "Add your personal information"}
                            </p>
                        </div>

                        {/* Step 1: OTP Request - Horizontal Layout */}
                        {step === 1 && (
                            <form action={handleSendOTP} className="space-y-4">
                                <div>
                                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                                        Mobile Number
                                    </label>
                                    <div className="flex gap-3">
                                        <div className="flex-1 relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <PhoneIcon className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <div className="absolute inset-y-0 left-7 flex items-center pl-1 text-gray-500 pointer-events-none">
                                                +88
                                            </div>
                                            <input
                                                id="phone"
                                                name="phone"
                                                type="tel"
                                                value={phone}
                                                onChange={handlePhoneChange}
                                                required
                                                className="py-3 pl-16 pr-3 block w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base"
                                                placeholder="01XXXXXXXXX"
                                                maxLength={11}
                                            />
                                        </div>
                                        <button
                                            disabled={isSendPending}
                                            type="submit"
                                            className={`px-4 py-3 border border-transparent rounded-lg text-sm font-medium text-white bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all whitespace-nowrap ${isSendPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                        >
                                            {isSendPending ? 'Sending...' : 'Send OTP'}
                                        </button>
                                    </div>
                                    <p className="mt-2 text-xs text-gray-500">
                                        We'll send a verification code to this number
                                    </p>

                                    <ul aria-live="polite" className={otpSendStatus?.message.includes('successful') ? 'text-green-600 mt-2 text-sm' : 'text-red-500 mt-2 text-sm'}>
                                        {otpSendStatus?.errorMessages?.length > 0 ?
                                            otpSendStatus.errorMessages.map((error: any, index: any) => (
                                                <li key={index}>{error?.message}</li>
                                            )) :
                                            otpSendStatus?.message
                                        }
                                    </ul>
                                </div>
                            </form>
                        )}

                        {/* Step 2: OTP Verification - Minimal Design */}
                        {step === 2 && (
                            <form action={handleVerifyOTP} className="space-y-4">
                                {/* Timer */}
                                <div className="text-center">
                                    <div className="flex justify-between text-sm text-blue-600 mb-2">
                                        <span>Code expires in:</span>
                                        <span className="font-medium">{formatTime(countdown)}</span>
                                    </div>
                                    <div className="h-1 w-full bg-blue-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-blue-500 transition-all duration-1000 ease-linear"
                                            style={{ width: `${(countdown / OTP_DURATION) * 100}%` }}
                                        />
                                    </div>
                                </div>

                                {/* OTP Input and Verify Button in one line */}
                                <div>
                                    <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
                                        Verification Code
                                    </label>
                                    <div className="flex gap-3">
                                        <div className="flex-1">
                                            <input type='hidden' name="phone" value={phone} />
                                            <input
                                                id="otp"
                                                name="otp"
                                                type="text"
                                                value={otp}
                                                onChange={handleOtpChange}
                                                required
                                                className="py-3 px-4 block w-full border border-gray-300 rounded-lg text-center text-lg tracking-widest focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                placeholder="000000"
                                                maxLength={6}
                                            />
                                        </div>
                                        <button
                                            type='submit'
                                            disabled={isVerifyPending}
                                            className={`px-6 py-3 border border-transparent rounded-lg text-sm font-medium text-white bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all whitespace-nowrap ${isVerifyPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                        >
                                            {isVerifyPending ? 'Verifying...' : 'Verify'}
                                        </button>
                                    </div>
                                </div>

                                {/* Resend Code */}
                                <div className="text-center">
                                    <button
                                        type='button'
                                        onClick={resendOtp}
                                        disabled={countdown > 90} // Prevent spamming resend
                                        className={`text-sm ${countdown > 90 ? 'text-gray-400' : 'text-primary hover:text-primary-dark cursor-pointer'}`}
                                    >
                                        Didn't receive code? {countdown > 90 ? `Resend in ${formatTime(countdown - 90)}` : 'Resend now'}
                                    </button>
                                </div>

                                <ul aria-live="polite" className={otpVerifyStatus?.message.includes('successful') ? 'text-green-600 mt-2 text-sm' : 'text-red-500 mt-2 text-sm'}>
                                    {otpVerifyStatus?.errorMessages?.length > 0 ?
                                        otpVerifyStatus.errorMessages.map((error: any, index: any) => (
                                            <li key={index}>{error?.message}</li>
                                        )) :
                                        otpVerifyStatus?.message
                                    }
                                </ul>
                            </form>
                        )}

                        {/* Hidden resend form */}
                        <form ref={OTPReSendFormRef} action={handleSendOTP}>
                            <input type="hidden" name="phone" value={phone} />
                        </form>

                        {/* Step 3: Signup Form (unchanged) */}

                        {/* Step 3: Signup Form */}
                        {step === 3 && (
                            <div className='relative'>
                                <div className="absolute -top-3 right-0 text-xs text-gray-500"><span className='text-red-500'>*</span> Required <span className="sm:inline hidden">fields</span></div>
                                <form className="space-y-4" action={handleSignup}>
                                    <input type='hidden' name='phone' value={phone} />
                                    <input type='hidden' name='otp' value={otp} />
                                    <div>
                                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                                            Full Name<span className='text-red-500'>*</span>
                                        </label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <UserCircleIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                            </div>
                                            <input
                                                id="name"
                                                name="name"
                                                type="text"
                                                value={userData?.name}
                                                onChange={handleInputChange}
                                                required
                                                className="py-3 pl-10 pr-3 block w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                placeholder="Enter your full name"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                                            Address<span className='text-red-500'>*</span>
                                        </label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <textarea
                                                id="address"
                                                name="address"
                                                required
                                                value={userData?.address}
                                                onChange={handleInputChange}
                                                className="py-3 px-3 block w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                placeholder="Enter your full address"
                                                rows={3}
                                            />
                                        </div>
                                    </div>

                                    <div className='h-px bg-blue-300'></div>

                                    <div>
                                        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                            Password<span className='text-red-500'>*</span>
                                        </label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <LockClosedIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                            </div>
                                            <input
                                                id="password"
                                                name="password"
                                                type={showPassword ? "text" : "password"}
                                                value={userData?.password}
                                                onChange={handleInputChange}
                                                required
                                                className="py-3 pl-10 pr-10 block w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                placeholder="••••••••"
                                            />
                                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="text-gray-400 hover:text-gray-500 focus:outline-none"
                                                >
                                                    {showPassword ? (
                                                        <EyeSlashIcon className="h-5 w-5" aria-hidden="true" />
                                                    ) : (
                                                        <EyeIcon className="h-5 w-5" aria-hidden="true" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                                            Confirm Password<span className='text-red-500'>*</span>
                                        </label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <LockClosedIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                            </div>
                                            <input
                                                id="confirmPassword"
                                                name="confirmPassword"
                                                type={showConfirmPassword ? "text" : "password"}
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                required
                                                className={`py-3 pl-10 pr-10 block w-full border border-gray-300 rounded-lg focus:ring-2  ${userData?.password !== confirmPassword ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'focus:ring-blue-500 focus:border-blue-500'}`}
                                                placeholder="••••••••"
                                            />
                                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    className="text-gray-400 hover:text-gray-500 focus:outline-none"
                                                >
                                                    {showConfirmPassword ? (
                                                        <EyeSlashIcon className="h-5 w-5" aria-hidden="true" />
                                                    ) : (
                                                        <EyeIcon className="h-5 w-5" aria-hidden="true" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                        {
                                            userData?.password !== confirmPassword && confirmPassword.length > 0 && (
                                                <p className="mt-1 text-sm text-red-600">Confirm password do not match</p>
                                            )
                                        }
                                    </div>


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
                                            I agree to the <button type='button' onClick={() => { setOpenModal(true); setOpenModalContent('terms') }} className="text-blue-600 hover:text-blue-500 cursor-pointer">Terms of Service</button> and <button type='button' onClick={() => { setOpenModal(true); setOpenModalContent('privacy') }} className="text-blue-600 hover:text-blue-500">Privacy Policy</button>
                                        </label>
                                    </div>

                                    <ul aria-live="polite" className={signupStatus?.message.includes('successful') ? 'text-green-600 mt-2 list-disc' : 'text-red-500 mt-2 list-disc'}>
                                        {
                                            signupStatus?.errorMessages?.length > 0 ? signupStatus.errorMessages.map((error: any, index: any) => (
                                                <li key={index} className='ml-4'>{error?.message}</li>
                                            )) : signupStatus?.message
                                        }
                                    </ul>

                                    <div>
                                        <button
                                            disabled={isSignupPending || userData?.password !== confirmPassword}
                                            type="submit"
                                            className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer`}
                                        >
                                            {isSignupPending ? 'Loading...' : 'Create Account'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}


                        {/* Footer - Back to Login */}
                        <div className="mt-6 pt-4 border-t border-gray-200">
                            <Link
                                href={`/login${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`}
                                className="w-full flex items-center justify-center py-2 px-4 rounded-lg text-sm font-medium text-primary-dark bg-white border border-gray-300 hover:bg-gray-50"
                            >
                                Back to login
                            </Link>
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
}