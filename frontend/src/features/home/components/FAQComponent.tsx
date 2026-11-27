import { useState } from "react";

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
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-start justify-between gap-10 px-2 md:px-4 py-6 antialiased selection:bg-emerald-100">
      <div className="w-full md:w-5/12 shrink-0">
        <img
          className="w-full rounded-xl border border-slate-200 bg-slate-50 h-auto object-cover"
          src={image}
          alt="Vista clínica y de productividad en Kawsay"
        />
      </div>

      <div className="w-full md:w-7/12">
        <p className="text-emerald-700 text-xs font-semibold tracking-[0.16em] uppercase">
          Preguntas Frecuentes
        </p>

        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5 tracking-tight">
          {title}
        </h2>

        <p className="text-sm text-slate-600 mt-2 pb-5 border-b border-slate-200">
          {subtitle}
        </p>

        <div className="divide-y divide-slate-200">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div key={faq.question} className="py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <span className="text-base font-semibold text-slate-800 group-hover:text-emerald-700 transition-colors">
                    {faq.question}
                  </span>

                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                    className={`transition-transform duration-300 ease-in-out shrink-0 ${
                      isOpen ? "rotate-180 text-emerald-700" : "text-slate-500"
                    }`}
                  >
                    <path
                      d="m4.5 7.2 3.793 3.793a1 1 0 0 0 1.414 0L13.5 7.2"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {isOpen && (
                  <p className="text-sm text-slate-600 leading-relaxed pt-3 pr-6">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}