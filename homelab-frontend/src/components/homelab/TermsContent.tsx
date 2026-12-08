
import Link from 'next/link';

const TermsContent = () => {
    return (
        <div className="container">
            <div className='mx-auto px-4 max-w-4xl'>
                <div className="text-center">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-700 mb-4">
                        Terms of <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary">Service</span>
                    </h1>
                    <p className="text-gray-600">Last Updated: June 22, 2025</p>
                </div>

                <div className="prose prose-lg text-gray-700">
                    <h2 className="text-2xl font-semibold text-gray-900 mt-8">1. Introduction</h2>
                    <p>
                        Welcome to our medical diagnostic service. These Terms of Service govern your use of our website and services. By accessing or using our service, you agree to be bound by these terms.
                    </p>

                    <h2 className="text-2xl font-semibold text-gray-900 mt-8">2. Service Description</h2>
                    <p>
                        We provide at-home sample collection services and diagnostic testing in partnership with certified medical laboratories. Our services include:
                    </p>
                    <ul className="list-disc pl-6">
                        <li>Booking diagnostic tests online</li>
                        <li>Home sample collection by trained professionals</li>
                        <li>Delivery of test results electronically and physically</li>
                        <li>Consultation for test interpretation when needed</li>
                    </ul>

                    <h2 className="text-2xl font-semibold text-gray-900 mt-8">3. User Responsibilities</h2>
                    <p>
                        As a user of our service, you agree to:
                    </p>
                    <ul className="list-disc pl-6">
                        <li>Provide accurate and complete information during registration and booking</li>
                        <li>Follow all pre-test instructions (like fasting) as provided</li>
                        <li>Be available at the scheduled time for sample collection</li>
                        <li>Keep your login credentials secure</li>
                    </ul>

                    <h2 className="text-2xl font-semibold text-gray-900 mt-8">4. Payments and Refunds</h2>
                    <p>
                        All test fees must be paid in advance. We accept various payment methods as listed on our website. Refunds are available under the following conditions:
                    </p>
                    <ul className="list-disc pl-6">
                        <li>Full refund if cancellation is made 24 hours before sample collection</li>
                        <li>50% refund if cancellation is made less than 24 hours before collection</li>
                        <li>No refund after sample collection has been completed</li>
                    </ul>

                    <h2 className="text-2xl font-semibold text-gray-900 mt-8">5. Limitation of Liability</h2>
                    <p>
                        Our service acts as an intermediary between patients and certified laboratories. While we ensure high standards, we are not liable for:
                    </p>
                    <ul className="list-disc pl-6">
                        <li>Any diagnosis or treatment decisions made based on test results</li>
                        <li>Delays in sample collection or result delivery due to unforeseen circumstances</li>
                        <li>Inaccuracies in results that originate from the laboratory</li>
                    </ul>

                    <h2 className="text-2xl font-semibold text-gray-900 mt-8">6. Changes to Terms</h2>
                    <p>
                        We may update these terms periodically. Continued use of our service after changes constitutes acceptance of the new terms.
                    </p>

                    <div className="mt-12 border-t border-gray-200 pt-6">
                        <p className="text-gray-600">
                            For any questions about these Terms of Service, please contact us at <Link href="mailto:legal@homelabbd.com" className="text-primary">legal@homelabbd.com</Link>.
                        </p>
                    </div>
                </div>
            </div>
            <div className='relative mt-10'>
                <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent" aria-hidden="true"></div>

                <div className='text-center'>
                    <p className='text-center text-gray-500 relative inline-block text-base bg-white px-4'>*** The End ***</p>
                </div>
            </div>
        </div>
    );
};

export default TermsContent;