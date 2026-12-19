/**
 * =============================================================================
 * [PT-BR] PAINEL DE ESTATÍSTICAS TERRITORIAIS & DEMOGRÁFICAS (CHART.JS)
 * [EN] TERRITORIAL & DEMOGRAPHIC ANALYTICS DASHBOARD (CHART.JS)
 * =============================================================================
 * Projeto: Energia Limpa, Vida Sustentável
 * Elaboração feita por: Jhamenson Nascimento
 * Referência Geodésica: SIRGAS 2000 (EPSG:4674)
 * 
 * [PT-BR] Calcula indicadores-chave (KPIs) de área, população e aldeias,
 *         e renderiza gráficos interativos de etnias e distribuição territorial.
 * [EN] Calculates key performance indicators (KPIs) for area, population,
 *         and villages, and renders interactive demographic charts.
 * =============================================================================
 */

class AnalyticsPanel {
  constructor(layerCatalog) {
    this.layerCatalog = layerCatalog;
    this.chartEtnias = null;
    this.chartType = null;
    this.chartPopulation = null;
  }

  /**
   * [PT-BR] Inicializa os cálculos de KPI e renderização de gráficos
   * [EN] Initializes KPI calculations and chart rendering
   */
  init() {
    this.calculateKPIs();
    this.renderCharts();
  }

  /**
   * ===========================================================================
   * [PT-BR] CÁLCULO DOS INDICADORES TERRITORIAIS CONSOLIDADOS (KPIS)
   * [EN] CONSOLIDATED TERRITORIAL METRICS CALCULATION (KPIS)
   * ===========================================================================
   */
  calculateKPIs() {
    const tiConfig = this.layerCatalog.layers.terrasIndigenas;
    const aldConfig = this.layerCatalog.layers.aldeias;

    let totalAreaHa = 7673492;
    let totalPop = 10135;

    if (tiConfig && tiConfig.geoJsonData && tiConfig.geoJsonData.features) {
      let calcArea = 0;
      let calcPop = 0;
      tiConfig.geoJsonData.features.forEach(f => {
        if (f.properties.superficie) calcArea += Number(f.properties.superficie);
        else if (f.properties.superficie_ha) calcArea += Number(f.properties.superficie_ha);
        if (f.properties.populacao_estimada) calcPop += Number(f.properties.populacao_estimada);
      });
      if (calcArea > 0) totalAreaHa = calcArea;
      if (calcPop > 0) totalPop = calcPop;
    }

    const totalAldeias = aldConfig && aldConfig.count ? aldConfig.count : 15;
    let totalPolos = 4;
    if (aldConfig && aldConfig.geoJsonData && aldConfig.geoJsonData.features) {
      totalPolos = aldConfig.geoJsonData.features.filter(f => f.properties && f.properties.e_polo_base).length;
    }
    const waterConfig = this.layerCatalog.layers.massaDeAgua;
    const totalWater = waterConfig && waterConfig.count ? waterConfig.count : 250;

    // Atualiza os elementos visuais dos cards de métricas
    // Update KPI card DOM elements
    const kpiArea = document.getElementById("kpi-total-area");
    const kpiPop = document.getElementById("kpi-total-pop");
    const kpiAld = document.getElementById("kpi-total-aldeias");
    const kpiAldSub = document.getElementById("kpi-total-aldeias-sub");
    const kpiWater = document.getElementById("kpi-total-water");

    if (kpiArea) kpiArea.textContent = (totalAreaHa / 1000000).toFixed(2) + " M ha";
    if (kpiPop) kpiPop.textContent = "~" + totalPop.toLocaleString('pt-BR') + " hab.";
    if (kpiAld) kpiAld.textContent = `${totalAldeias}`;
    if (kpiAldSub) kpiAldSub.textContent = `${totalPolos} Polos Base de Saúde`;
    if (kpiWater) kpiWater.textContent = `${totalWater}`;
  }

  /**
   * ===========================================================================
   * [PT-BR] RENDERIZAÇÃO DOS GRÁFICOS (CHART.JS)
   * [EN] CHART.JS GRAPHICAL RENDERING
   * ===========================================================================
   */
  renderCharts() {
    if (typeof Chart === "undefined") {
      console.warn("[WebGIS Analytics] Chart.js não carregado.");
      return;
    }

    this.renderEtniasChart();
    this.renderVillageTypeChart();
    this.renderPopulationChart();
  }

  /**
   * [PT-BR] Gráfico 1: População Total dos Povos no Brasil (SIASI/SESAI via ISA)
   * [EN] Chart 1: Ethnic Population in Brazil (SIASI/SESAI via ISA)
   */
  renderEtniasChart() {
    const ctx = document.getElementById("chart-etnias") || document.getElementById("chart-etnias-dist");
    if (!ctx) return;

    if (this.chartEtnias) this.chartEtnias.destroy();

    this.chartEtnias = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ["Karipuna (AP)", "Galibi-Marworno", "Wai Wai", "Palikur", "Hixkaryana", "Katxuyana", "Tunayana"],
        datasets: [{
          data: [3030, 2822, 2691, 1935, 1242, 540, 107],
          backgroundColor: ["#f97316", "#10b981", "#ea580c", "#38bdf8", "#34d399", "#fbbf24", "#a78bfa"],
          borderColor: "#12100e",
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: "#e7e5e4", font: { size: 9, family: "'Plus Jakarta Sans'" } }
          }
        }
      }
    });
  }

  /**
   * [PT-BR] Gráfico 2: Classificação das Aldeias (calculado dinamicamente da camada)
   * [EN] Chart 2: Village Classification (dynamically computed from layer)
   */
  renderVillageTypeChart() {
    const ctx = document.getElementById("chart-aldeias-type") || document.getElementById("chart-superficie");
    if (!ctx) return;

    if (this.chartType) this.chartType.destroy();

    let poloCount = 4;
    let totalCount = 15;
    const aldConfig = this.layerCatalog.layers.aldeias;
    if (aldConfig && aldConfig.geoJsonData && aldConfig.geoJsonData.features) {
      totalCount = aldConfig.geoJsonData.features.length;
      poloCount = aldConfig.geoJsonData.features.filter(f => f.properties && f.properties.e_polo_base).length;
    }
    const otherCount = Math.max(0, totalCount - poloCount);

    this.chartType = new Chart(ctx, {
      type: "pie",
      data: {
        labels: [`Polos Base de Saúde (${poloCount})`, `Aldeias e Comunidades (${otherCount})`],
        datasets: [{
          data: [poloCount, otherCount],
          backgroundColor: ["#c2410c", "#d97706"],
          borderColor: "#12100e",
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: "#e7e5e4", font: { size: 10, family: "'Plus Jakarta Sans'" } }
          }
        }
      }
    });
  }

  /**
   * [PT-BR] Gráfico 3: População por Terra Indígena (IBGE Censo 2022 / ISA / Sesai)
   * [EN] Chart 3: Population by Indigenous Land (IBGE Census 2022 / ISA / Sesai)
   */
  renderPopulationChart() {
    const ctx = document.getElementById("chart-population");
    if (!ctx) return;

    if (this.chartPopulation) this.chartPopulation.destroy();

    this.chartPopulation = new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["Uaçá (IBGE 22)", "Nhamundá/Map. (ISA)", "Trombetas/Map. (IBGE 22)", "Kaxuyana-Tun. (ISA)"],
        datasets: [{
          label: "População residente",
          data: [6105, 2293, 896, 841],
          backgroundColor: "#f59e0b",
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { ticks: { color: "#b8b2ad", font: { size: 9 } }, grid: { display: false } },
          y: { ticks: { color: "#b8b2ad", font: { size: 9 } }, grid: { color: "rgba(255,255,255,0.08)" } }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }
}

if (typeof window !== "undefined") {
  window.AnalyticsPanel = AnalyticsPanel;
}
