'use client'

import { useState } from 'react';

const FAQComponent = () => {
  // FAQ dummy data array
  const faqs = [
    {
      question: "How do I book a diagnostic test?",
      answer: "You can book tests through our website, mobile app, or by calling our customer service. Online booking takes just 2 minutes with instant confirmation."
    },
    {
      question: "What are your sample collection hours?",
      answer: "Our phlebotomists collect samples daily from 8:00 AM to 8:00 PM. You can select your preferred time slot during booking."
    },
    {
      question: "How long does it take to get test results?",
      answer: "Most test results are delivered within 24-48 hours. Some specialized tests may take 3-5 days. You'll receive results digitally via email and our app."
    },
    {
      question: "Do I need to fast before my blood test?",
      answer: "Fasting is required for certain tests like glucose or cholesterol (8-12 hours). We'll provide specific preparation instructions when you book."
    },
    {
      question: "What safety measures do you follow?",
      answer: "We use sterile, single-use equipment, PPE for all staff, and follow WHO safety protocols. Our phlebotomists are fully vaccinated and temperature-screened daily."
    },
    {
      question: "Can I cancel or reschedule my appointment?",
      answer: "Yes, you can reschedule or cancel up to 2 hours before your appointment through your account or by calling our support team."
    }
  ];

  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section className="py-8 md:py-16 bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-xl lg:text-4xl font-bold text-gray-900 md:mb-3 mb-1">
            Frequently Asked <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary">Questions</span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-lg">
            Find quick answers to common queries about our diagnostic services
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid gap-3 md:gap-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className={`rounded-xl overflow-hidden transition-all border border-gray-200 duration-300 ${activeIndex === index ? 'ring-2 ring-primary shadow-lg' : 'shadow-md hover:shadow-lg'} bg-white`}
            >
              <button
                onClick={() => toggleFAQ(index)}
                className={`flex justify-between items-center w-full px-4 py-4 md:px-6 md:py-5 text-left focus:outline-none bg-gray-50  hover:bg-gray-100 cursor-pointer`}
              >
                <h3 className={`text-base md:text-lg font-semibold pr-2 ${activeIndex === index ? 'text-primary-dark' : 'text-gray-700'}`}>
                  {faq.question}
                </h3>
                <svg
                  className={`flex-shrink-0 w-5 h-5 md:w-6 md:h-6 text-primary-dark transform transition-transform duration-300 ${activeIndex === index ? 'rotate-180' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              <div
                className={`px-4 md:px-6 transition-all duration-300 ease-in-out ${activeIndex === index ? 'max-h-96 pb-4 md:pb-6 opacity-100' : 'max-h-0 opacity-0'}`}
              >
                <div className="pt-1 pb-3 text-gray-700 text-sm md:text-base">
                  {faq.answer}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 md:mt-16 text-center">
          <div className="inline-flex flex-col items-center">
            <p className="text-gray-600 mb-4 md:mb-6 text-sm md:text-base">Still have questions?</p>
            <a href='tel:01337460997' className="bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white font-medium py-2 px-6 md:py-3 md:px-8 rounded-lg shadow-md transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQComponent;