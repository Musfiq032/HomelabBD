'use client';

import PrivacyContent from '@/components/homelab/PrivacyContent';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FiArrowLeft } from 'react-icons/fi';

const PrivacyPolicy = () => {
    const router = useRouter();

    return (
        <section className="py-12 md:py-16 !pt-4 bg-white">
            <div className="container">
                <div className='mx-auto px-4 max-w-4xl'>
                    {/* Back button */}
                    <button
                        onClick={() => router.back()}
                        className="flex items-center text-primary mb-6 hover:text-primary-dark transition-colors cursor-pointer"
                    >
                        <FiArrowLeft className="mr-2" />
                        Back
                    </button>
                    <PrivacyContent />
                </div>
            </div>
        </section>
    );
};

export default PrivacyPolicy;