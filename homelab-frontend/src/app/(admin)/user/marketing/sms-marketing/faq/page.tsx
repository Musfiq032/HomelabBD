const FAQPage = () => {
    return (
        <div className="p-3">
            <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-6 bg-white rounded-lg">
                <div className="md:w-2/3 p-6 bg-white shadow-lg rounded-lg">
                    <h1 className="2xl:text-2xl text-xl font-bold mb-4 text-blue-600">
                        📌 SMS Encoding ও কাউন্টিং সম্পর্কিত সাধারণ প্রশ্ন (FAQ)
                    </h1>

                    <div className="mb-6">
                        <h2 className="2xl:text-lg text-base font-semibold text-gray-800">❓ GSM_7BIT_EX কি?</h2>
                        <p className="text-gray-700">
                            GSM_7BIT_EX হলো একটি এনকোডিং ফরম্যাট যা শুধুমাত্র ইংরেজি অক্ষর এবং কিছু বিশেষ চিহ্ন সমর্থন করে।
                            <strong> ১ SMS = ১৬০ অক্ষর</strong> পর্যন্ত হয়।
                        </p>
                    </div>

                    <div className="mb-6">
                        <h2 className="2xl:text-lg text-base font-semibold text-gray-800">❓ UTF-16 কি?</h2>
                        <p className="text-gray-700">
                            UTF-16 এনকোডিং ব্যবহার করা হয় বাংলাসহ অন্যান্য ইউনিকোড ভাষার জন্য। এটি বেশি ডাটা ব্যবহার করে এবং
                            <strong> ১ SMS = ৭০ অক্ষর</strong> পর্যন্ত হয়।
                        </p>
                    </div>

                    <div className="mb-6">
                        <h2 className="2xl:text-lg text-base font-semibold text-gray-800">❓ SMS কিভাবে গণনা করা হয়?</h2>
                        <p className="text-gray-700">
                            💡 <strong>GSM_7BIT_EX মেসেজ কাউন্ট:</strong> <br />
                            ✅ <strong>১-১৬০</strong> অক্ষর = <strong>১ SMS</strong> <br />
                            ✅ <strong>১৬১-৩০৫</strong> অক্ষর = <strong>২ SMS</strong> <br />
                            ✅ <strong>৩০৬-৪৫৮</strong> অক্ষর = <strong>৩ SMS</strong> <br /><br />

                            💡 <strong>UTF-16 মেসেজ কাউন্ট:</strong> <br />
                            ✅ <strong>১-৭০</strong> অক্ষর = <strong>১ SMS</strong> <br />
                            ✅ <strong>৭১-১৩৪</strong> অক্ষর = <strong>২ SMS</strong> <br />
                            ✅ <strong>১৩৫-২০০</strong> অক্ষর = <strong>৩ SMS</strong>
                        </p>
                    </div>

                    <div className="mb-6">
                        <h2 className="2xl:text-lg text-base font-semibold text-gray-800">❓ আমার SMS কেন ৭০ বা ১৬০ এর বেশি হলে দ্বিগুণ হয়?</h2>
                        <p className="text-gray-700">
                            SMS প্রটোকলে <strong>একটি মেসেজে সীমিত সংখ্যক বাইট সংরক্ষণ করা যায়</strong>। যখন আপনি এই সীমা অতিক্রম করেন, তখন SMS বিভক্ত হয়ে
                            <strong> মাল্টিপল মেসেজ</strong> হয়ে যায়।
                        </p>
                    </div>

                    <div className="mb-6">
                        <h2 className="2xl:text-lg text-base font-semibold text-gray-800">❓ আমি কিভাবে জানতে পারবো যে আমার SMS UTF-16 নাকি GSM?</h2>
                        <p className="text-gray-700">
                            🔹 <strong>শুধুমাত্র ইংরেজি (A-Z, a-z, 0-9, কিছু স্পেশাল চিহ্ন) থাকলে → GSM_7BIT_EX</strong> <br />
                            🔹 <strong>বাংলা, ইমোজি বা অন্যান্য ইউনিকোড থাকলে → UTF-16</strong>
                        </p>
                    </div>
                </div>

                {/* Right Side - Reference Section */}
                <div className="md:w-1/3 p-6 bg-gray-100 shadow-lg rounded-lg">
                    <h2 className="text-lg font-semibold text-gray-800">📜 রেফারেন্স:</h2>
                    <ul className="list-disc pl-5 text-gray-700">
                        <li>
                            <a
                                href="https://www.btrc.gov.bd/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline"
                            >
                                বাংলাদেশ টেলিযোগাযোগ নিয়ন্ত্রণ কমিশন (BTRC) নিয়মাবলী
                            </a>
                        </li>
                        <li>
                            <a
                                href="https://en.wikipedia.org/wiki/Short_Message_Service"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline"
                            >
                                SMS Encoding ও গ্লোবাল স্ট্যান্ডার্ড (Wikipedia)
                            </a>
                        </li>
                        <li>
                            <a
                                href="https://www.twilio.com/docs/glossary/what-is-gsm-7-character-encoding"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline"
                            >
                                GSM-7BIT ও Unicode স্ট্যান্ডার্ড (Twilio)
                            </a>
                        </li>
                        <li>
                            <a
                                href="https://www.twilio.com/docs/glossary/what-sms-character-limit"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline"
                            >
                                SMS Character Limit (Twilio)
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default FAQPage;
