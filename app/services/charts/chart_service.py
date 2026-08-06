import base64
from io import BytesIO
import matplotlib
# Configurar backend no interactivo ANTES de importar pyplot (crítico para servidor/prod)
matplotlib.use('Agg')
import matplotlib.pyplot as plt


class ChartService:

    # Paleta de colores moderna
    PRIMARY = "#2563EB"
    TEXT = "#1E293B"
    MUTED = "#64748B"

    @staticmethod
    def fig_to_base64(fig) -> str:
        buffer = BytesIO()
        # dpi=130 es el "sweet spot" entre nitidez e instantaneidad de renderizado
        fig.savefig(
            buffer,
            format="png",
            dpi=130,
            transparent=True,
            bbox_inches="tight",
            pad_inches=0.05
        )
        plt.close(fig)
        buffer.seek(0)
        return base64.b64encode(buffer.read()).decode("utf-8")

    @classmethod
    def donut_chart(cls, values, labels, colors, center_text, title) -> str:
        fig, ax = plt.subplots(figsize=(3.5, 3.5))

        wedges, texts, autotexts = ax.pie(
            values,
            labels=labels,
            colors=colors,
            startangle=90,
            autopct="%1.1f%%",
            pctdistance=0.75,
            wedgeprops=dict(width=0.35, edgecolor="white", linewidth=2)
        )

        # Formato de texto dentro de la dona
        for text in texts:
            text.set_color(cls.TEXT)
            text.set_fontsize(9)
            text.set_weight("bold")
            
        for autotext in autotexts:
            autotext.set_color("white")
            autotext.set_fontsize(8)
            autotext.set_weight("bold")

        ax.text(
            0, 0, center_text,
            ha="center", va="center",
            fontsize=13, fontweight="bold", color=cls.TEXT
        )

        ax.set_title(title, fontsize=11, fontweight="bold", color=cls.TEXT, pad=10)
        return cls.fig_to_base64(fig)

    @classmethod
    def gauge_chart(cls, value, minimum, maximum, thresholds, colors, title, unit="") -> str:
        fig, ax = plt.subplots(figsize=(6.0, 1.1))

        # Asegurar que el valor no salga de las fronteras físicas del gráfico
        clamped_value = max(minimum, min(value, maximum))

        ax.set_xlim(minimum, maximum)
        ax.set_ylim(0, 1)

        start = minimum
        for limit, color in zip(thresholds, colors):
            ax.barh(0.5, limit - start, left=start, height=0.35, color=color)
            start = limit

        if maximum > start:
            ax.barh(0.5, maximum - start, left=start, height=0.35, color=colors[-1])

        # Marcador del indicador (línea + punto para mayor precisión visual)
        ax.scatter(clamped_value, 0.5, s=120, color="#0F172A", zorder=10, edgecolor="white", linewidth=1.5)

        # Etiqueta sobre el punto
        ax.text(
            clamped_value, 0.82, f"{value:.1f}{unit}",
            ha="center", fontsize=9, fontweight="bold", color=cls.TEXT
        )

        ax.set_title(title, fontsize=10, fontweight="bold", color=cls.TEXT, loc="left", pad=2)
        ax.axis("off") # Elimina bordes y ejes inútiles en un solo comando

        return cls.fig_to_base64(fig)

    @classmethod
    def body_composition_chart(cls, fat_mass, lean_mass) -> str:
        total = fat_mass + lean_mass
        return cls.donut_chart(
            values=[lean_mass, fat_mass],
            labels=["M. Magra", "M. Grasa"],
            colors=[cls.PRIMARY, "#F97316"],
            center_text=f"{total:.1f}\nkg",
            title="Composición Corporal"
        )

    @classmethod
    def bmi_chart(cls, bmi) -> str:
        return cls.gauge_chart(
            value=bmi, minimum=15, maximum=40,
            thresholds=[18.5, 25, 30],
            colors=["#60A5FA", "#22C55E", "#EAB308", "#EF4444"],
            title="Índice de Masa Corporal (IMC)"
        )

    @classmethod
    def body_fat_chart(cls, fat_percentage) -> str:
        return cls.gauge_chart(
            value=fat_percentage, minimum=2, maximum=40,
            thresholds=[6, 14, 20, 30],
            colors=["#60A5FA", "#22C55E", "#EAB308", "#F97316", "#EF4444"],
            title="% Grasa Corporal",
            unit="%"
        )