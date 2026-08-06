import type { Section } from "./types";

export const homepageSections: Section[] = [
  {
    type: "hero",
    variant: "split",
    badge: "Productividad, finanzas, hábitos y IA en un solo sistema",
    title: "Tu sistema operativo personal para construir una mejor vida",
    description:
      "Centraliza tus tareas, finanzas, hábitos y decisiones en una sola plataforma impulsada por inteligencia artificial. Menos apps. Más claridad. Más control.",
    image: "src\\assets\\Primera.png",
    primaryButton: {
      label: "Comenzar gratis",
      to: "/register",
    },
    secondaryButton: {
      label: "Ver cómo funciona",
      to: "/features",
    },
  },

  {
    type: "hero",
    variant: "split",
    imagePosition: "left",
    badge: "El problema actual",
    title: "Tu vida está fragmentada en demasiadas apps",
    description:
      "Una app para tareas. Otra para finanzas. Otra para hábitos. Otra para notas. Ninguna está conectada entre sí, y ninguna entiende tu contexto completo.",
    image: "src/assets/Primera.png",
  },
  {
    type: "hero",
    variant: "split",
    imagePosition: "right",
    badge: "Un único sistema que conecta todo",
    title: "Tu vida está fragmentada en demasiadas apps",
    description:
      "Organiza tu vida en un solo lugar: productividad, dinero, disciplina y bienestar mental. Todo conectado por inteligencia artificial que aprende de ti.",
    image: "src/assets/lorem.jpg",
  },

  {
    type: "hero",
    variant: "centered",
    title: "Diseñado para simplificar tu vida, no complicarla",
    description:
      "Registra lo importante, deja que la IA analice tu contexto y recibe sugerencias accionables cada día.",
    primaryButton: {
      label: "Empezar ahora",
      to: "/register",
    },
    children: (
      <div className="grid md:grid-cols-3 gap-6 mt-10">
        <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/40">
          <h3 className="font-semibold">1. Captura todo</h3>
          <p className="text-sm text-slate-300 mt-2">
            Tareas, gastos, hábitos y pensamientos.
          </p>
        </div>

        <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/40">
          <h3 className="font-semibold">2. IA analiza</h3>
          <p className="text-sm text-slate-300 mt-2">
            Detecta patrones en tu comportamiento.
          </p>
        </div>

        <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/40">
          <h3 className="font-semibold">3. Te guía</h3>
          <p className="text-sm text-slate-300 mt-2">
            Recomendaciones diarias personalizadas.
          </p>
        </div>
      </div>
    ),
  },

  {


    type: "features-grid",

    title: "Módulos principales",

    items: [
      {
        title: "📈 Finanzas personales",
        description: "Control de gastos y hábitos financieros.",
      },
      {
        title: "⚡ Productividad",
        description: "Tareas y enfoque sin distracciones.",
      },
      {
        title: "🎯 Hábitos",
        description: "Seguimiento automático de disciplina.",
      },
      {
        title: "🧠 Filosofía & journaling",
        description: "Reflexión y claridad mental.",
      },
    ],
  },

  {
    type: "faq",
  },
];