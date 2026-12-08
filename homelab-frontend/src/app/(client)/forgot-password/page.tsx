// app/forgot-password/page.tsx
'use client';

import { useState, useEffect, useRef, useActionState } from 'react';
import {
    LockClosedIcon,
    PhoneIcon,
    CheckCircleIcon,
    EyeIcon,
    EyeSlashIcon
} from '@heroicons/react/24/outline';
import { forgotPassword, sendOTPForgotPassword, verifyOTP } from './action';
import { useRouter } from 'next/navigation';
import toastSuccess from '@/helpers/toastSuccess';

const initialState = {
    message: "",
    result: "",
};


export default function ForgotPasswordPage() {
    const OTPReSendFormRef = useRef<HTMLFormElement>(null);
    const [otpSendStatus, handleSendOTP, isSendPending] = useActionState(sendOTPForgotPassword, initialState);
    const [otpVerifyStatus, handleVerifyOTP, isVerifyPending] = useActionState(verifyOTP, initialState);
    const [forgotPasswordStatus, handleForgotPassword, isForgotPasswordPending] = useActionState(forgotPassword, initialState);

    const router = useRouter();

    const [step, setStep] = useState<number>(1); // 1 = Phone entry, 2 = OTP verification, 3 = Password reset
    const [phone, setPhone] = useState<string>('');
    const [otp, setOtp] = useState<string>('');
    const [newPassword, setNewPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');
    const [countdown, setCountdown] = useState<number>(0);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

    // Start the countdown timer
    const startCountdown = () => {
        if (countdownRef.current) {
            clearInterval(countdownRef.current);
        }

        setCountdown(OTP_DURATION);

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
            setStep(3);

            // Clear countdown
            if (countdownRef.current) {
                clearInterval(countdownRef.current);
            }
        }
    }, [otpVerifyStatus.message]);

    // Signup success go to login
    useEffect(() => {
        if (forgotPasswordStatus?.message.includes('successful')) {
            toastSuccess('Signup successfully!')
            router.push('/login')
        }
    }, [forgotPasswordStatus.message]);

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
        <div className="min-h-[calc(100vh-100px)] bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col justify-center pb-12 sm:py-12 px-4 sm:px-6 lg:px-8">
            <div className="mt-4 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white pt-8 pb-6 px-4 shadow-xl rounded-lg sm:px-10">

                    <div className="mb-8">
                        <h2 className="text-center text-2xl font-extrabold text-gray-900">
                            {step === 1 ? "Reset Your Password" : step === 2 ? "Verify Your Identity" : "Create New Password"}
                        </h2>
                        <p className="mt-2 text-center text-sm text-gray-600 max-w">
                            {step === 1 ? "Enter your phone number to receive a verification code" :
                                step === 2 ? `We sent a code to ${phone}` :
                                    "Enter your new password"}
                        </p>
                    </div>

                    {/* Step 1: Phone Entry */}
                    {step === 1 && (
                        <form action={handleSendOTP} className="space-y-6">
                            <div>
                                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                                    Mobile Number
                                </label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    {/* Phone icon */}
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <PhoneIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                    </div>

                                    {/* +88 fixed prefix */}
                                    <div className="absolute inset-y-0 left-10 flex items-center pl-2 text-gray-500 text-base pointer-events-none">
                                        +88
                                    </div>

                                    <input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        value={phone}
                                        onChange={handlePhoneChange}
                                        autoComplete="tel"
                                        required
                                        className="py-3 pl-20 pr-3 block w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base"
                                        placeholder="01XXXXXXXXX"
                                        maxLength={11} // only for main number
                                    />
                                </div>
                                <p className="mt-1 text-sm text-gray-500">
                                    We'll send a verification code to this number
                                </p>

                                <ul aria-live="polite" className={otpSendStatus?.message.includes('successful') ? 'text-green-600 mt-2 list-disc' : 'text-red-500 mt-2 list-disc'}>
                                    {
                                        otpSendStatus?.errorMessages?.length > 0 ? otpSendStatus.errorMessages.map((error: any, index: any) => (
                                            <li key={index} className='ml-4'>{error?.message}</li>
                                        )) : otpSendStatus?.message
                                    }
                                </ul>
                            </div>

                            <div>
                                <button
                                    disabled={isSendPending}
                                    type="submit"
                                    className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all ${isSendPending ? 'opacity-50 cursor-not-allowed' : 'cupsor-pointer'}`}
                                >
                                    {isSendPending ? 'Loading...' : ' Send Verification Code'}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Step 2: OTP Verification */}
                    {step === 2 && (
                        <form action={handleVerifyOTP} className="space-y-6">
                            {/* Timer Progress Bar */}
                            <div className="mb-4">
                                <div className="flex justify-between text-sm text-blue-600 mb-1">
                                    <span>OTP valid for:</span>
                                    <span className="font-medium">{formatTime(countdown)}</span>
                                </div>
                                <div className="h-2 w-full bg-blue-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-blue-500 transition-all duration-1000 ease-linear"
                                        style={{ width: `${(countdown / OTP_DURATION) * 100}%` }}
                                    ></div>
                                </div>
                            </div>

                            <div className="text-center">
                                <CheckCircleIcon className="h-12 w-12 text-blue-500 mx-auto" />
                                <p className="mt-2 text-sm text-gray-600">
                                    Verification code sent to <span className="font-medium">{phone}</span>
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    (Expires in {formatTime(countdown)})
                                </p>
                            </div>

                            <div>
                                <label htmlFor="otp" className="block text-sm font-medium text-gray-700">
                                    Enter Verification Code
                                </label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    <input type='hidden' name="phone" value={phone} />
                                    <input
                                        id="otp"
                                        name="otp"
                                        type="text"
                                        value={otp}
                                        onChange={handleOtpChange}
                                        required
                                        className="py-3 px-4 block w-full border border-gray-300 rounded-lg text-center text-xl tracking-widest focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="000000"
                                        maxLength={6}
                                    />
                                </div>
                                <ul aria-live="polite" className={otpVerifyStatus?.message.includes('successful') ? 'text-green-600 mt-2 list-disc' : 'text-red-500 mt-2 list-disc'}>
                                    {
                                        otpVerifyStatus?.errorMessages?.length > 0 ? otpVerifyStatus.errorMessages.map((error: any, index: any) => (
                                            <li key={index} className='ml-4'>{error?.message}</li>
                                        )) : otpVerifyStatus?.message
                                    }
                                </ul>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <button
                                        type='button'
                                        onClick={resendOtp}
                                        disabled={countdown > 0}
                                        className={`text-sm font-medium ${countdown > 0
                                            ? 'text-gray-400'
                                            : 'text-blue-600 hover:text-blue-500 cursor-pointer'
                                            }`}
                                    >
                                        Resend Code
                                    </button>
                                </div>

                                <button
                                    type='submit'
                                    className={`py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all  ${isVerifyPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                >
                                    {isVerifyPending ? 'Loading...' : 'Verify'}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* resend form */}
                    <form ref={OTPReSendFormRef} action={handleSendOTP}>
                        <input type="hidden" name="phone" value={phone} />
                    </form>

                    {/* Step 3: Password Reset */}
                    {step === 3 && (
                        <form className="space-y-6" action={handleForgotPassword}>
                            <input type='hidden' name='phone' value={phone} />
                            <input type='hidden' name='otp' value={otp} />
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                    New Password
                                </label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <LockClosedIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                    </div>
                                    <input
                                        id="password"
                                        name="password"
                                        type={showNewPassword ? "text" : "password"}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                        className="py-3 pl-10 pr-10 block w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="••••••••"
                                    />
                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                        <button
                                            type="button"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            className="text-gray-400 hover:text-gray-500 focus:outline-none"
                                        >
                                            {showNewPassword ? (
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
                                    Confirm New Password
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
                                        className={`py-3 pl-10 pr-10 block w-full border border-gray-300 rounded-lg focus:ring-2  ${newPassword !== confirmPassword ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'focus:ring-blue-500 focus:border-blue-500'}`}
                                        // className="py-3 pl-10 pr-10 block w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                                    newPassword !== confirmPassword && confirmPassword.length > 0 && (
                                        <p className="mt-1 text-sm text-red-600">Confirm password do not match</p>
                                    )
                                }
                            </div>

                            <ul aria-live="polite" className={forgotPasswordStatus?.message.includes('successful') ? 'text-green-600 mt-2 list-disc' : 'text-red-500 mt-2 list-disc'}>
                                {
                                    forgotPasswordStatus?.errorMessages?.length > 0 ? forgotPasswordStatus.errorMessages.map((error: any, index: any) => (
                                        <li key={index} className='ml-4'>{error?.message}</li>
                                    )) : forgotPasswordStatus?.message
                                }
                            </ul>


                            <div>
                                <button
                                    disabled={isForgotPasswordPending || newPassword !== confirmPassword}
                                    type="submit"
                                    className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer`}
                                >
                                    {isForgotPasswordPending ? 'Loading...' : 'Reset Password'}
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="mt-6">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-gray-500">
                                    Remembered your password?
                                </span>
                            </div>
                        </div>

                        <div className="mt-6">
                            <a
                                href="/login"
                                className="w-full flex items-center justify-center py-3 px-4 rounded-lg shadow-sm text-sm font-medium text-blue-600 bg-white border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                                Login to your account
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}