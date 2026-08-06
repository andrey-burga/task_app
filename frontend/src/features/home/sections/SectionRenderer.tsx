import { motion } from "framer-motion";
import HeroSection from "../components/HeroComponent";
import FAQComponent from "../components/FAQComponent";
import type { Section } from "./types";

type Props = {
  section: Section;
};

export default function SectionRenderer({ section }: Props) {
  switch (section.type) {
    case "hero":
      return <HeroSection {...section} />;

    case "features-grid":
      return (
        <section className="max-w-6xl mx-auto px-4 py-16 text-black">
          <h2 className="text-2xl font-bold mb-8">{section.title}</h2>

          <div className="grid md:grid-cols-2 gap-10">
            {section.items.map((item, i) => (
              <div key={i}>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="text-slate-600 mt-2">{item.description}</p>
              </div>
            ))}
          </div>
        </section>
      );

    case "faq":
      return (
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="bg-slate-950/40 py-16 rounded-3xl max-w-6xl mx-auto border border-slate-900 backdrop-blur-md"
        >
          <FAQComponent
            title="Preguntas frecuentes"
            subtitle="Todo lo que necesitas saber antes de empezar"
            image="https://images.unsplash.com/photo-1555212697-194d092e3b8f"
            faqs={[
              {
                question: "¿Esto reemplaza otras apps?",
                answer:
                  "Sí, centraliza productividad, finanzas y hábitos.",
              },
              {
                question: "¿Habrá IA real?",
                answer:
                  "Sí, evolucionará hacia agentes inteligentes.",
              },
              {
                question: "¿Es gratis?",
                answer: "Puedes empezar gratis.",
              },
            ]}
          />
        </motion.section>
      );

    default:
      return null;
  }
}