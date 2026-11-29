import { Link } from "react-router-dom";
import { Check, ArrowRight } from "lucide-react";
import { KAWSAY_PLANS } from "../../billing/plansData";

export default function PricingAndProofSection() {
  return (
    <section id="precios" className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
          Planes y Precios
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1.5 text-balance">
          Empieza gratis hoy y escala cuando tu rutina o consulta lo necesite
        </h2>
        <p className="text-sm text-slate-600 mt-2">
          Todos los planes pagos incluyen 7 días de prueba gratuita sin compromiso.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {KAWSAY_PLANS.map((tier) => {
          const featured = Boolean(tier.highlighted);
          const ctaTo = tier.id === "free" ? "/register" : `/register?plan=${tier.id}`;

          return (
            <div
              key={tier.id}
              className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-6 border ${
                featured
                  ? "bg-slate-900 text-white border-slate-800"
                  : "bg-white text-slate-900 border-slate-200/80"
              }`}
            >
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold">{tier.name}</h3>
                    {featured && (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-emerald-500 text-slate-950">
                        Más popular
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      featured ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {tier.tagline}
                  </p>
                  <div className="mt-4 flex items-baseline gap-1.5 tabular-nums">
                    <span className="text-3xl font-bold">{tier.priceMonthly}</span>
                    <span
                      className={`text-xs ${
                        featured ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      {tier.cadence}
                    </span>
                  </div>
                </div>

                <ul
                  className={`space-y-2.5 pt-4 border-t ${
                    featured ? "border-slate-800" : "border-slate-100"
                  }`}
                >
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          featured ? "text-emerald-400" : "text-emerald-600"
                        }`}
                      />
                      <span className={featured ? "text-slate-200" : "text-slate-700"}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to={ctaTo}
                className={`inline-flex items-center justify-center gap-2 h-11 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                  featured
                    ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                    : "bg-slate-900 hover:bg-slate-800 text-white"
                }`}
              >
                <span>{tier.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
