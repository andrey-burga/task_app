import { useState } from 'react';

export interface FAQItem {
  question: string;
  answer: string;
}

interface FAQComponentProps {
  title: string;
  subtitle: string;
  image: string;
  faqs: FAQItem[];
}

export default function FAQComponent({
  title,
  subtitle,
  image,
  faqs,
}: FAQComponentProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-start justify-center gap-8 px-4 md:px-0 py-10 antialiased selection:bg-indigo-100">
      {/* Imagen lateral */}
      <img
        className="max-w-sm w-full rounded-xl h-auto object-cover"
        src={image}
        alt={title}
      />

      {/* Contenido FAQ */}
      <div className="w-full">
        <p className="text-indigo-600 text-sm font-medium tracking-wide uppercase">
          FAQ's
        </p>

        <h1 className="text-3xl font-semibold text-slate-900 mt-1">
          {title}
        </h1>

        <p className="text-sm text-slate-500 mt-2 pb-4 border-b border-slate-100">
          {subtitle}
        </p>

        <div className="mt-2">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={index}
                onClick={() => toggleFaq(index)}
                className="border-b border-slate-200 py-4 cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-base font-medium text-slate-800 group-hover:text-slate-900 transition-colors">
                    {faq.question}
                  </h3>

                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className={`transition-transform duration-500 ease-in-out shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  >
                    <path
                      d="m4.5 7.2 3.793 3.793a1 1 0 0 0 1.414 0L13.5 7.2"
                      stroke="#1D293D"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div
                  className={`transition-all duration-500 ease-in-out overflow-hidden max-w-md ${
                    isOpen
                      ? 'max-h-[300px] opacity-100 translate-y-0 pt-4'
                      : 'max-h-0 opacity-0 -translate-y-2 pt-0'
                  }`}
                >
                  <p className="text-sm text-slate-500 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}