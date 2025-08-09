# Diseño UX/UI — Dashboard de Score Crediticio (versión en Markdown)

**Contexto:** Diseño para un dashboard financiero que muestre score crediticio por empresa, desglose de factores (ventas, reputación, referencias), comparativos sectoriales y un simulador “qué pasaría si…”.

---

# 1. Objetivo (1 línea)

Dar a analistas y gestores una vista única y accionable del riesgo crediticio de una empresa, explicando por qué obtuvo su score y permitiendo simular escenarios para apoyar decisiones.

# 3. Pantallas principales

1. **Listado / Búsqueda de Empresas** (filtros: sector, tamaño, score range).
2. **Perfil de Empresa** — header, score global, KPIs, gráfico histórico, botón “Simular”.
3. **Panel Scoring — Desglose y Justificación** (factores, pesos, evidencia).
4. **Comparativo Sectorial** — percentiles, ranking, peers.
5. **Simulador Financiero (“Qué pasaría si…”)** — sliders/inputs + resultados inmediatos.
6. **Historial / Auditoría** — cambios de score, versión de modelo.
7. **Export / Alerts** — exportar PDF/CSV, crear alertas por umbrales.

# 4. Layout — Vista Empresa (alto nivel)

- **Header:** logo / selector empresa / acciones (exportar, compartir).
- **Row 1 (summary cards):** Score global (grande), PD estimada, Límite recomendado, Última actualización.
- **Row 2 (KPI cards):** Ventas (12M), Margen, Liquidez, DSO, Reputación digital, N° Referencias.
- **Row 3 (principal):**
  - **Izquierda (60%)**: gráfico histórico del score + timeline de eventos.
  - **Derecha (40%)**: panel “Por qué este score” (donut / barras con pesos) + botón “Ver evidencia”.
- **Bottom:** Comparativo sectorial (boxplot + top/bottom peers) y botón “Abrir simulador”.

# 5. Componentes UI clave y comportamiento

- **Score Card:** número grande + gauge semicircular + color por rango:
  - 0–39 → rojo, 40–69 → amarillo, 70–100 → verde. Tooltip con definición.
- **Factor Breakdown:** barras apiladas con pesos; cada factor expandible (fórmula, fuente, fecha).
- **Evidencias:** lista triangulada (ERP, reviews, referencias) con link a documento.
- **Comparativo:** boxplot sectorial + tabla de peers con sparklines.
- **Simulador:** sliders (ventas %, reputación delta, mejora DSO, % pago a tiempo) + previsualización en tiempo real.
- **Why modal:** explicación humana + fórmula matemática + link a política crediticia.
- **Audit trail:** quién cambió qué, timestamp, versión de modelo.

# 6. Microcopy recomendado (ejemplos)

- **Score tooltip:** “Score crediticio: valoración 0–100 que sintetiza la probabilidad de incumplimiento. Calculado con ventas, reputación y referencias.”
- **Justificación header:** “¿Por qué 56? — Principales factores: ventas (50%), reputación (30%), referencias (20%).”
- **Simulador hint:** “Arrastra los sliders para ver cómo afectarían los cambios al score y al riesgo estimado.”

# 8. Simulador — UX detallado

- **Inputs:** sliders + campos numéricos editables, cada uno con tooltip de supuestos.
- **Feedback inmediato:** nuevo score grande + delta (ej.: +6 puntos → +10.7%), gráfico waterfall que indica qué factor cambió y cuánto aportó.
- **Acciones:** “Aplicar escenario” (snapshots), “Guardar como plan”, comparar escenarios guardados, exportar informe.

# 9. Comparativo sectorial (UX)

- **Visual principal:** boxplot del score del sector con punto marcado de la empresa.
- **Percentiles:** 10 / 25 / 50 / 75 / 90 mostrados.
- **Tabla lateral:** Top 5 / Bottom 5 peers con KPIs y YoY change.
- **Interacción:** click en peer → mini-card con KPIs y botón “copiar escenario” (aplicar sus parámetros).

# 10. Transparencia y gobernanza

- Mostrar versión del modelo (p.ej. `v1.3 — 2025-07-01 — equipo modelado`).
- Para cada factor mostrar: cómo se mide, fuente, fecha y confidence score.
- Botón “ver cálculo completo / exportar JSON” para reproducibilidad.
