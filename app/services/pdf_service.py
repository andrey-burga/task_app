from io import BytesIO
from jinja2 import Template
from weasyprint import HTML

HTML_TEMPLATE = """
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <style>
        @page {
            size: A4 portrait;
            margin: 1cm;
            @bottom-right {
                content: "Página " counter(page) " de " counter(pages);
                font-size: 8px;
                color: #94a3b8;
                font-family: Helvetica, Arial, sans-serif;
            }
        }
        
        body {
            font-family: Helvetica, Arial, sans-serif;
            color: #1e293b;
            font-size: 9px;
            line-height: 1.4;
            margin: 0;
            background-color: #ffffff;
        }

        /* Evitar cortes feos entre páginas */
        .section, .grid-2, .kpi-container {
            page-break-inside: avoid;
        }
        
        /* Header moderno con Flexbox */
        .header {
            background-color: #0f172a;
            color: #ffffff;
            padding: 14px 18px;
            margin-bottom: 12px;
            border-radius: 6px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .title {
            font-size: 16px;
            font-weight: bold;
            margin: 0;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .subtitle {
            font-size: 9px;
            color: #94a3b8;
            margin: 2px 0 0 0;
        }
        .header-right {
            text-align: right;
        }

        /* Secciones */
        .section {
            margin-bottom: 12px;
        }
        .section-title {
            font-size: 10px;
            color: #0f172a;
            border-bottom: 1.5px solid #cbd5e1;
            padding-bottom: 3px;
            margin-bottom: 6px;
            text-transform: uppercase;
            font-weight: bold;
        }

        /* Tarjetas KPI con Flexbox */
        .kpi-container {
            display: flex;
            gap: 8px;
            margin-bottom: 12px;
        }
        .kpi-card {
            flex: 1;
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-top: 3px solid #2563eb;
            border-radius: 6px;
            padding: 8px;
            text-align: center;
        }
        .kpi-card.green {
            border-top-color: #10b981;
        }
        .kpi-label {
            font-size: 8px;
            color: #64748b;
            text-transform: uppercase;
            font-weight: bold;
        }
        .kpi-value {
            font-size: 15px;
            font-weight: bold;
            color: #0f172a;
            margin: 4px 0 2px 0;
        }
        .kpi-sub {
            font-size: 8.5px;
            color: #2563eb;
            font-weight: 600;
        }

        /* Grilla de 2 columnas moderna */
        .grid-2 {
            display: flex;
            gap: 12px;
            margin-bottom: 12px;
        }
        .grid-col {
            flex: 1;
        }

        /* Tablas de Datos estilizadas */
        table.data-table {
            width: 100%;
            border-collapse: collapse;
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            overflow: hidden;
        }
        table.data-table td, table.data-table th {
            padding: 7px 10px;
            text-align: left;
            border-bottom: 1px solid #f1f5f9;
            font-size: 9px;
        }
        table.data-table tr:last-child td {
            border-bottom: none;
        }

        /* Badges */
        .badge {
            background-color: #dbeafe;
            color: #1e40af;
            padding: 2px 6px;
            border-radius: 4px;
            font-weight: bold;
            font-size: 8px;
        }
        .badge-risk {
            background-color: #dcfce7;
            color: #166534;
            padding: 2px 6px;
            border-radius: 4px;
            font-weight: bold;
            font-size: 8px;
        }

        /* Sección de Gráficos */
        .charts-container {
            display: flex;
            align-items: center;
            gap: 12px;
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            padding: 10px;
        }
        .chart-donut {
            width: 35%;
            text-align: center;
        }
        .chart-donut img {
            width: 100%;
            max-width: 150px;
            height: auto;
        }
        .chart-bars {
            width: 65%;
            display: flex;
            flex-direction: column;
            gap: 6px;
        }
        .chart-bars img {
            width: 100%;
            height: auto;
        }
        
        /* Notas clínicas */
        .notes-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            padding: 10px;
            font-size: 9px;
            color: #475569;
            min-height: 35px;
        }
    </style>
</head>
<body>

    <!-- Header -->
    <div class="header">
        <div>
            <h1 class="title">Informe Antropométrico</h1>
            <p class="subtitle">Protocolo ISAK &bull; Evaluación de Composición Corporal</p>
        </div>
        <div class="header-right">
            <span class="subtitle" style="color: #ffffff; font-weight: bold;">ID: #{{ data.assessment_id }}</span><br>
            <span class="subtitle">Fecha: {{ data.measured_at.strftime('%Y-%m-%d') if data.measured_at else 'N/A' }}</span>
        </div>
    </div>

    <!-- Datos del Paciente -->
    <div class="section">
        <table class="data-table">
            <tr>
                <td><strong>Paciente:</strong> {{ data.patient.username }}</td>
                <td><strong>Edad:</strong> {{ data.patient.age }} años</td>
                <td><strong>Género:</strong> {{ data.patient.sex }}</td>
                <td><strong>Objetivo:</strong> <span style="text-transform: capitalize; color: #2563eb; font-weight: bold;">{{ data.patient.goal }}</span></td>
            </tr>
        </table>
    </div>

    <!-- KPI Cards Resumen -->
    <div class="kpi-container">
        <div class="kpi-card">
            <div class="kpi-label">Peso / Talla</div>
            <div class="kpi-value">{{ data.anthropometry_summary.weight_kg }} <span style="font-size: 10px; font-weight: normal;">kg</span></div>
            <div class="kpi-sub">{{ data.anthropometry_summary.height_cm }} cm</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Masa Grasa</div>
            <div class="kpi-value">{{ data.body_composition.body_fat_percentage }}%</div>
            <div class="kpi-sub">{{ data.body_composition.fat_mass_kg }} kg</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Masa Magra</div>
            <div class="kpi-value">{{ data.body_composition.lean_mass_kg }} <span style="font-size: 10px; font-weight: normal;">kg</span></div>
            <div class="kpi-sub">FFMI: {{ data.body_composition.ffmi }}</div>
        </div>
        <div class="kpi-card green">
            <div class="kpi-label">IMC</div>
            <div class="kpi-value">{{ data.anthropometry_summary.bmi }}</div>
            <div class="kpi-sub" style="color: #10b981;">{{ data.anthropometry_summary.bmi_classification }}</div>
        </div>
    </div>

    <!-- Grid de 2 Columnas: Perímetros Corregidos & Ratios -->
    <div class="grid-2">
        <div class="grid-col">
            <div class="section-title">Perímetros Corregidos</div>
            <table class="data-table">
                <tr>
                    <td>Brazo Corregido:</td>
                    <td style="text-align: right;"><strong>{{ data.muscularity_corrected_perimeters.arm_corrected_cm }} cm</strong></td>
                </tr>
                <tr>
                    <td>Muslo Corregido:</td>
                    <td style="text-align: right;"><strong>{{ data.muscularity_corrected_perimeters.thigh_corrected_cm }} cm</strong></td>
                </tr>
                <tr>
                    <td>Pantorrilla Corregida:</td>
                    <td style="text-align: right;"><strong>{{ data.muscularity_corrected_perimeters.calf_corrected_cm }} cm</strong></td>
                </tr>
                <tr>
                    <td>Suma 6 Pliegues:</td>
                    <td style="text-align: right;"><strong>{{ data.anthropometry_summary.sum_6_skinfolds_mm }} mm</strong></td>
                </tr>
            </table>
        </div>
        <div class="grid-col">
            <div class="section-title">Ratios & Vitales</div>
            <table class="data-table">
                <tr>
                    <td>Cintura/Cadera:</td>
                    <td style="text-align: right;"><strong>{{ data.health_ratios.waist_hip_ratio }}</strong></td>
                </tr>
                <tr>
                    <td>Cintura/Altura:</td>
                    <td style="text-align: right;"><strong>{{ data.health_ratios.waist_height_ratio }}</strong></td>
                </tr>
                <tr>
                    <td>Riesgo Salud:</td>
                    <td style="text-align: right;"><span class="badge-risk">{{ data.health_ratios.risk_level }}</span></td>
                </tr>
                <tr>
                    <td>Presión / Pulso:</td>
                    <td style="text-align: right;"><strong>{{ data.vitals.systolic_pressure }}/{{ data.vitals.diastolic_pressure }} mmHg</strong></td>
                </tr>
            </table>
        </div>
    </div>

    <!-- Grid de 2 Columnas Adicional: Somatotipo & Diámetros/Pliegues -->
    <div class="grid-2">
        <div class="grid-col">
            <div class="section-title">Somatotipo (Heath-Carter)</div>
            <table class="data-table">
                <tr>
                    <td>Endomorfia (Grasa):</td>
                    <td style="text-align: right;"><strong>{{ data.somatotype.endomorphy }}</strong></td>
                </tr>
                <tr>
                    <td>Mesomorfia (Músculo):</td>
                    <td style="text-align: right;"><strong>{{ data.somatotype.mesomorphy }}</strong></td>
                </tr>
                <tr>
                    <td>Ectomorfia (Linealidad):</td>
                    <td style="text-align: right;"><strong>{{ data.somatotype.ectomorphy }}</strong></td>
                </tr>
                <tr>
                    <td>Perfil General:</td>
                    <td style="text-align: right;"><span class="badge">{{ data.somatotype.category|default('Balanceado') }}</span></td>
                </tr>
            </table>
        </div>
        <div class="grid-col">
            <div class="section-title">Gasto Energético & Objetivos</div>
            <table class="data-table" style="height: 100%;">
                <tr>
                    <td>TMB (Basal):</td>
                    <td style="text-align: right;"><strong>{{ data.energy_expenditure.bmr_kcal }} kcal</strong></td>
                </tr>
                <tr>
                    <td>TDEE (Total):</td>
                    <td style="text-align: right;"><strong>{{ data.energy_expenditure.tdee_kcal }} kcal</strong></td>
                </tr>
                <tr>
                    <td>Meta Calórica:</td>
                    <td style="text-align: right;"><span class="badge">{{ data.energy_expenditure.target_calories }} kcal</span></td>
                </tr>
                <tr>
                    <td>Densidad Corporal:</td>
                    <td style="text-align: right;"><strong>{{ data.body_composition.density }} g/cm³</strong></td>
                </tr>
            </table>
        </div>
    </div>

    <!-- Sección de Análisis Visual -->
    {% if data.charts %}
    <div class="section">
        <div class="section-title">Análisis Visual</div>
        <div class="charts-container">
            <div class="chart-donut">
                {% if data.charts.body_composition %}
                    <img src="data:image/png;base64,{{ data.charts.body_composition }}" />
                {% endif %}
            </div>
            <div class="chart-bars">
                {% if data.charts.bmi %}
                    <img src="data:image/png;base64,{{ data.charts.bmi }}" />
                {% endif %}
                {% if data.charts.body_fat %}
                    <img src="data:image/png;base64,{{ data.charts.body_fat }}" />
                {% endif %}
            </div>
        </div>
    </div>
    {% endif %}

    <!-- Observaciones y Recomendaciones -->
    <div class="section">
        <div class="section-title">Observaciones y Recomendaciones Clínicas</div>
        <div class="notes-box">
            {{ data.notes | default('Continuar con el plan nutricional asignado y mantener hidratación adecuada. Control en 4 semanas para evaluar progreso métrico.') }}
        </div>
    </div>

</body>
</html>
"""


def generate_pdf_report(report_data: dict) -> BytesIO:
    """Genera un PDF profesional utilizando WeasyPrint."""
    template = Template(HTML_TEMPLATE)
    rendered_html = template.render(data=report_data)

    pdf_buffer = BytesIO()
    # WeasyPrint escribe directamente al buffer de bytes
    HTML(string=rendered_html).write_pdf(pdf_buffer)
    
    pdf_buffer.seek(0)
    return pdf_buffer