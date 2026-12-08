
import Link from 'next/link';

const PrivacyContent = () => {
    return (
        <div className="container">
            <div className='mx-auto px-4 max-w-4xl'>
                <div className="text-center md:mb-12 mb-6">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-700 mb-4">
                        Privacy <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary">Policy</span>
                    </h1>
                    <p className="text-gray-600">Last Updated: June 22, 2025</p>
                </div>

                <div className="prose prose-lg text-gray-700">
                    <h2 className="text-2xl font-semibold text-gray-900 mt-8">1. Information We Collect</h2>
                    <p>
                        To provide our diagnostic services, we collect the following information:
                    </p>
                    <ul className="list-disc pl-6">
                        <li>Personal identification (name, date of birth, gender)</li>
                        <li>Contact information (address, email, phone number)</li>
                        <li>Health information relevant to the tests being conducted</li>
                        <li>Payment information for service fees</li>
                        <li>Technical data (IP address, browser type, device information)</li>
                    </ul>

                    <h2 className="text-2xl font-semibold text-gray-900 mt-8">2. How We Use Your Information</h2>
                    <p>
                        We use your personal data for the following purposes:
                    </p>
                    <ul className="list-disc pl-6">
                        <li>To provide and manage our diagnostic services</li>
                        <li>To communicate with you about your tests and results</li>
                        <li>To process payments and send receipts</li>
                        <li>To improve our services and website functionality</li>
                        <li>To comply with legal and regulatory requirements</li>
                    </ul>

                    <h2 className="text-2xl font-semibold text-gray-900 mt-8">3. Data Sharing and Disclosure</h2>
                    <p>
                        We may share your information with:
                    </p>
                    <ul className="list-disc pl-6">
                        <li>Certified medical laboratories for test processing</li>
                        <li>Healthcare providers if you request results to be shared</li>
                        <li>Payment processors for transaction completion</li>
                        <li>Legal authorities when required by law</li>
                    </ul>
                    <p className="mt-4">
                        We do not sell your personal data to third parties.
                    </p>

                    <h2 className="text-2xl font-semibold text-gray-900 mt-8">4. Data Security</h2>
                    <p>
                        We implement robust security measures to protect your data:
                    </p>
                    <ul className="list-disc pl-6">
                        <li>Encryption of sensitive data in transit and at rest</li>
                        <li>Secure access controls to personal information</li>
                        <li>Regular security audits and vulnerability testing</li>
                        <li>Staff training on data protection protocols</li>
                    </ul>

                    <h2 className="text-2xl font-semibold text-gray-900 mt-8">5. Your Rights</h2>
                    <p>
                        You have the right to:
                    </p>
                    <ul className="list-disc pl-6">
                        <li>Access the personal data we hold about you</li>
                        <li>Request correction of inaccurate data</li>
                        <li>Request deletion of your data, subject to legal requirements</li>
                        <li>Object to or restrict certain processing activities</li>
                        <li>Receive your data in a portable format</li>
                    </ul>

                    <h2 className="text-2xl font-semibold text-gray-900 mt-8">6. Cookies and Tracking</h2>
                    <p>
                        Our website uses cookies to:
                    </p>
                    <ul className="list-disc pl-6">
                        <li>Remember your preferences</li>
                        <li>Analyze website traffic and usage patterns</li>
                        <li>Improve user experience</li>
                    </ul>
                    <p className="mt-4">
                        You can control cookie settings through your browser.
                    </p>

                    <h2 className="text-2xl font-semibold text-gray-900 mt-8">7. Changes to This Policy</h2>
                    <p>
                        We may update this policy periodically. Significant changes will be communicated through our website or directly to users when required by law.
                    </p>

                    <div className="mt-12 border-t border-gray-200 pt-6">
                        <p className="text-gray-600">
                            For any privacy-related concerns or requests, please contact our Data Protection Officer at <Link href="mailto:privacy@homelabbd.com" className="text-primary">privacy@homelabbd.com</Link>.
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

export default PrivacyContent;