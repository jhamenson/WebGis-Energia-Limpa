/**
 * =============================================================================
 * [PT-BR] CATÁLOGO DE CAMADAS ESPACIAIS & POPUPS CARTOGRÁFICOS
 * [EN] SPATIAL LAYER CATALOG & CARTOGRAPHIC POPUPS
 * =============================================================================
 * Projeto: Energia Limpa, Vida Sustentável
 * Elaboração feita por: Jhamenson Nascimento
 * Referência Geodésica: SIRGAS 2000 (EPSG:4674)
 * 
 * [PT-BR] Gerencia o carregamento de vetores GeoJSON (Terras Indígenas, Aldeias,
 *         Recursos Hídricos), simbologia visual, estilização de marcadores
 *         com anéis de pulso, popups translúcidos em glassmorphism e controle
 *         de opacidade.
 * [EN] Manages GeoJSON vector loading (Indigenous Lands, Villages, Water
 *         Resources), visual symbology, pulsed village markers, dark
 *         glassmorphic popups, and layer opacity controls.
 * =============================================================================
 */

class LayerCatalog {
  constructor(mapManager) {
    this.mapManager = mapManager;

    /**
     * [PT-BR] Configuração das camadas do projeto (Estratigrafia / Ordem do Bolo)
     *         1. Aldeias Indígenas Participantes do Projetos (Pontos - Topo)
     *         2. Recursos Hídricos que Banham a Área de Estudo (Rios - Meio)
     *         3. Territórios Indígenas (Áreas - Base)
     * [EN] Layer configurations with cake stratification order
     */
    this.layers = {
      aldeias: {
        id: "aldeias",
        name: "Aldeias Indígenas Participantes do Projetos",
        category: "aldeias",
        pane: "aldeiasPane",
        path: "data/Pontos_aldeias.geojson",
        color: "#fbbf24",
        visible: true,
        opacity: 1.0,
        geoJsonData: null,
        leafletLayer: null,
        count: 15,
        sourceName: "FUNAI",
        sourceUrl: "https://www.gov.br/funai/pt-br/atuacao/terras-indigenas/geoprocessamento-e-mapas",
        licenseNote: "Citação obrigatória da fonte • Dados TI/povos: IBGE (Censo 2022), Planalto e ISA",
        sensitiveNotice: "Dados de povos originários: localizações aproximadas para fins informativos, sem dados pessoais de moradores."
      },
      massaDeAgua: {
        id: "massaDeAgua",
        name: "Recursos Hídricos que Banham a Área de Estudo",
        category: "hidrografia",
        pane: "waterPane",
        path: "data/massa_de_agua.geojson",
        color: "#0ea5e9",
        weight: 1.5,
        fillOpacity: 0.45,
        visible: true,
        opacity: 0.85,
        geoJsonData: null,
        leafletLayer: null,
        count: 62,
        sourceName: "ANA (BHO)",
        sourceUrl: "https://dadosabertos.ana.gov.br/",
        licenseNote: "Dados Abertos (Decreto nº 8.777/2016) • ANA — Massas d'Água 2019"
      },
      trechosDrenagem: {
        id: "trechosDrenagem",
        name: "Trechos de Drenagem (BHO 6)",
        category: "hidrografia",
        pane: "trechosPane",
        path: "data/trecho_drenagem.geojson",
        color: "#38bdf8",
        weight: 1.2,
        visible: false,
        opacity: 0.9,
        geoJsonData: null,
        leafletLayer: null,
        count: 35401,
        segmentCount: 35401,
        orderCounts: {1: 37, 2: 415, 3: 3099, 4: 8747, 5: 11818, 6: 8100, 7: 2766, 8: 396, 9: 23},
        orderVisibility: {1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 9: true},
        subLayers: null,
        lazy: true,
        sourceName: "ANA (BHO 6)",
        sourceUrl: "https://dadosabertos.ana.gov.br/",
        licenseNote: "Dados Abertos (Decreto nº 8.777/2016) • BHO 6, versão 2022-10-11"
      },
      terrasIndigenas: {
        id: "terrasIndigenas",
        name: "Territórios Indígenas",
        category: "indigena",
        pane: "terrasPane",
        path: "data/area_de_estudo.geojson",
        color: "#10b981",
        weight: 2,
        dashArray: "5, 5",
        fillOpacity: 0.20,
        visible: true,
        opacity: 0.85,
        geoJsonData: null,
        leafletLayer: null,
        count: 4,
        sourceName: "FUNAI / IBGE",
        sourceUrl: "https://www.gov.br/funai/pt-br/atuacao/terras-indigenas/geoprocessamento-e-mapas",
        licenseNote: "Reprodução permitida mediante citação obrigatória da fonte"
      }
    };

    this.isLoaded = false;
  }

  /**
   * ===========================================================================
   * [PT-BR] CARREGAMENTO GERAL DE TODAS AS CAMADAS
   * [EN] GENERAL LOADING OF ALL SPATIAL LAYERS
   * ===========================================================================
   */
  async loadAllLayers() {
    this.renderCatalogTree();

    // Painel próprio dos trechos (zIndex 450): acima das TIs (410) e das massas (440),
    // abaixo das aldeias (550), para as linhas e os popups não ficarem por baixo dos polígonos
    if (this.mapManager && this.mapManager.map1 && typeof this.mapManager.map1.createPane === "function") {
      const map = this.mapManager.map1;
      if (!map.getPane("trechosPane")) {
        map.createPane("trechosPane");
        map.getPane("trechosPane").style.zIndex = "450";
      }
    }

    try {
      // Ordem de carregamento estratigráfica (Base: Territórios -> Meio: Rios -> Topo: Aldeias)
      // Stratigraphic loading order (Base: Territories -> Middle: Rivers -> Top: Villages)
      const loadOrder = ["terrasIndigenas", "massaDeAgua", "aldeias"];
      for (const layerId of loadOrder) {
        if (this.layers[layerId]) {
          await this.loadLayer(this.layers[layerId]);
        }
      }
      this.isLoaded = true;

      this.renderCatalogTree();

      // Ajusta enquadramento do mapa para as áreas de estudo
      // Auto-fit map camera to study areas
      if (this.mapManager && this.mapManager.map1) {
        this.mapManager.resetToStudyArea();
      }

      // Notifica e atualiza tabela de atributos, busca e gráficos
      // Trigger updates for search, table, analytics
      if (window.AttributeTable) {
        window.AttributeTable.populateLayerSelect();
        window.AttributeTable.renderTable();
      }
      if (window.AnalyticsPanel) window.AnalyticsPanel.init();
      if (window.App) window.App.buildSearchIndex();
    } catch (err) {
      console.error("[WebGIS] Erro ao carregar camadas:", err);
      this.renderCatalogTree();
    }
  }

  /**
   * ===========================================================================
   * [PT-BR] CARREGAMENTO INDIVIDUAL DE CAMADA (FALLBACK EMBEDDED + FETCH)
   * [EN] INDIVIDUAL LAYER LOADING (EMBEDDED BUNDLE + FETCH FALLBACK)
   * ===========================================================================
   */
  async loadLayer(config) {
    try {
      let data = null;

      // 1. Dados embutidos em memória primeiro (100% offline e sem restrição de CORS)
      //    Embedded memory bundle first (100% offline & local file:// support)
      if (window.EMBEDDED_DATA && window.EMBEDDED_DATA[config.id]) {
        data = window.EMBEDDED_DATA[config.id];
      }

      // 2. Fallback via requisição HTTP fetch
      //    HTTP fetch fallback
      if (!data && typeof fetch === "function") {
        try {
          const response = await fetch(config.path);
          if (response && response.ok) {
            data = await response.json();
          }
        } catch (err) {
          console.warn("[WebGIS] Fetch fallback:", err);
        }
      }

      if (!data) {
        console.warn(`[WebGIS] Dados da camada ${config.name} não encontrados.`);
        return;
      }

      config.geoJsonData = data;
      config.count = data.features ? data.features.length : 0;
      // Trechos: o contador mostra os 35.401 trechos originais, não as 395 linhas mescladas
      if (config.segmentCount) config.count = config.segmentCount;

      // Normalização e enriquecimento de propriedades
      // Enhance and normalize feature properties
      if (data.features) {
        data.features.forEach((feat, idx) => {
          feat._id = `${config.id}_${idx}`;
          const coords = feat.geometry && feat.geometry.type === "Point" ? feat.geometry.coordinates : null;

          if (config.id === "terrasIndigenas" && window.enhanceTerraIndigenaFeature) {
            feat.properties = window.enhanceTerraIndigenaFeature(feat.properties);
          } else if (config.id === "aldeias" && window.enhanceAldeiaFeature) {
            feat.properties = window.enhanceAldeiaFeature(feat.properties, coords);
          } else if (config.id === "massaDeAgua" && window.enhanceMassaDaguaFeature) {
            feat.properties = window.enhanceMassaDaguaFeature(feat.properties);
          } else if (config.id === "trechosDrenagem" && window.enhanceTrechoDrenagemFeature) {
            feat.properties = window.enhanceTrechoDrenagemFeature(feat.properties);
          }
        });
      }

      config.leafletLayer = this.createLayer(config);

      if (config.visible && config.leafletLayer) {
        if (this.mapManager && this.mapManager.map1) {
          config.leafletLayer.addTo(this.mapManager.map1);
        }
      }
    } catch (err) {
      console.error(`[WebGIS] Erro ao carregar camada ${config.id}:`, err);
    }
  }

  /**
   * ===========================================================================
   * [PT-BR] CRIAÇÃO DAS CAMADAS VETORIAIS LEAFLET (SIMBOLOGIA & POPUPS)
   * [EN] LEAFLET VECTOR LAYER FACTORY (SYMBOLOGY & POPUP BINDINGS)
   * ===========================================================================
   */
  createLayer(config) {
    if (!config.geoJsonData) return null;

    // -------------------------------------------------------------------------
    // 1. Aldeias Indígenas (Pontos Georreferenciados + Polos Base com Pulso)
    //    Indigenous Villages (Georeferenced Points + Pulsing Health Bases)
    // -------------------------------------------------------------------------
    if (config.id === "aldeias") {
      return L.geoJSON(config.geoJsonData, {
        pane: config.pane || "aldeiasPane",
        pointToLayer: (feature, latlng) => {
          const isPolo = feature.properties.e_polo_base;
          const svgIcon = isPolo
            ? '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-landmark"><line x1="2" x2="22" y1="2" y2="2"/><line x1="12" x2="12" y1="6" y2="15"/><line x1="6" x2="6" y1="10" y2="15"/><polygon points="12 2 20 7 4 7"/><line x1="2" x2="22" y1="22" y2="22"/><rect width="18" height="3" x="3" y="19" rx="1"/></svg>'
            : '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-home"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>';
          const iconHtml = `
            <div class="custom-aldeia-marker" title="${feature.properties.nome_aldei || 'Aldeia'}">
              ${isPolo ? '<div class="marker-pulse-ring"></div>' : ''}
              <div class="marker-pin ${isPolo ? 'polo' : ''}">
                ${svgIcon}
              </div>
            </div>
          `;
          const customIcon = L.divIcon({
            html: iconHtml,
            className: "aldeia-div-icon",
            iconSize: [30, 30],
            iconAnchor: [15, 15],
            popupAnchor: [0, -16]
          });
          return L.marker(latlng, {
            icon: customIcon,
            pane: config.pane || "aldeiasPane",
            opacity: config.opacity !== undefined ? config.opacity : 1.0,
            alt: `${feature.properties.nome_aldei || 'Aldeia indígena'} (localização aproximada)`
          });
        },
        onEachFeature: (feature, layer) => {
          layer.bindPopup(this.createPopupContent(config.id, feature.properties));
          layer.on("mouseover", () => {
            layer.bindTooltip(`<strong>${feature.properties.nome_aldei || 'Aldeia'}</strong><br><span style="font-size:0.75em;color:#94a3b8">${feature.properties.nommunic || ''} - ${feature.properties.nomuf || ''}</span>`, {
              sticky: true,
              direction: "top"
            });
          });
        }
      });
    }

    // -------------------------------------------------------------------------
    // 2. Terras Indígenas (Polígonos Demarcados SIRGAS 2000 - Base do Bolo)
    //    Indigenous Lands (Demarcated Polygons in SIRGAS 2000 - Cake Base)
    // -------------------------------------------------------------------------
    if (config.id === "terrasIndigenas") {
      let currentLayerGroup = null;
      currentLayerGroup = L.geoJSON(config.geoJsonData, {
        pane: config.pane || "terrasPane",
        style: () => ({
          color: "#10b981",
          weight: 2,
          opacity: config.opacity !== undefined ? config.opacity : 0.85,
          fillColor: "#10b981",
          fillOpacity: (config.opacity !== undefined ? config.opacity : 0.85) * 0.20,
          dashArray: "5, 5"
        }),
        onEachFeature: (feature, layer) => {
          layer.bindPopup(this.createPopupContent(config.id, feature.properties));

          layer.on("mouseover", e => {
            const l = e.target;
            l.setStyle({
              weight: 3.5,
              fillOpacity: 0.38,
              color: "#34d399"
            });
            l.bringToFront();

            const label = feature.properties.nome_oficial || feature.properties.terrai_nom || "Terra Indígena";
            l.bindTooltip(`<strong>${label}</strong>`, { sticky: true });
          });

          layer.on("mouseout", e => {
            if (currentLayerGroup) {
              currentLayerGroup.resetStyle(e.target);
            }
          });
        }
      });
      return currentLayerGroup;
    }

    // -------------------------------------------------------------------------
    // 3. Recursos Hídricos & Rios (Meio do Bolo)
    //    Water Resources & Rivers (Cake Middle Layer)
    // -------------------------------------------------------------------------
    if (config.id === "massaDeAgua") {
      let currentLayerGroup = null;
      currentLayerGroup = L.geoJSON(config.geoJsonData, {
        pane: config.pane || "waterPane",
        style: () => ({
          color: "#0284c7",
          weight: 1.5,
          opacity: config.opacity !== undefined ? config.opacity : 0.85,
          fillColor: "#0ea5e9",
          fillOpacity: (config.opacity !== undefined ? config.opacity : 0.85) * 0.45
        }),
        onEachFeature: (feature, layer) => {
          layer.bindPopup(this.createPopupContent(config.id, feature.properties));

          layer.on("mouseover", e => {
            const l = e.target;
            l.setStyle({
              weight: 2.8,
              fillOpacity: 0.70,
              color: "#38bdf8"
            });
            l.bringToFront();

            const label = feature.properties.nome_formatado || feature.properties.nmoriginal || "Massa de Água";
            l.bindTooltip(`<strong>${label}</strong><br><span style="font-size:0.75em;color:#0ea5e9">${feature.properties.tipo_formatado || ''}</span>`, { sticky: true });
          });

          layer.on("mouseout", e => {
            if (currentLayerGroup) {
              currentLayerGroup.resetStyle(e.target);
            }
          });
        }
      });
      return currentLayerGroup;
    }

    // -------------------------------------------------------------------------
    // 4. Trechos de Drenagem BHO 6 (Linhas mescladas por ordem + nome)
    //    Drainage reaches BHO 6 (Lines merged by order + name, 395 feições)
    //    Uma subcamada por ordem (1 a 9), para ligar/desligar cada ordem
    // -------------------------------------------------------------------------
    if (config.id === "trechosDrenagem") {
      config.subLayers = {};
      config.hitLayers = {};
      const orders = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      // ATENÇÃO: getOwner é uma função e NÃO o GeoJSON direto, porque o L.geoJSON
      // chama onEachFeature DURANTE a construção, antes de 'sub'/'hit' existirem.
      // Passar 'sub' direto aqui dava ReferenceError (TDZ) e a camada nem carregava.
      const bindTrechoEvents = (feature, layer, getOwner) => {
        layer.bindPopup(this.createPopupContent(config.id, feature.properties));
        layer.on("mouseover", e => {
          const l = e.target;
          l.setStyle({ weight: 2.5, color: "#7dd3fc" });
          const label = feature.properties.nome_formatado || feature.properties.nooriginal || "Trecho de drenagem";
          l.bindTooltip(`<strong>${label}</strong><br><span style="font-size:0.75em;color:#38bdf8">${feature.properties.comprimento_km_formatado || ''}</span>`, { sticky: true });
        });
        layer.on("mouseout", e => {
          const owner = getOwner();
          if (owner) owner.resetStyle(e.target);
        });
      };
      orders.forEach(orderNum => {
        const feats = config.geoJsonData.features.filter(f => f.properties && f.properties.nuordemcda === orderNum);
        if (!feats.length) return;
        const sub = L.geoJSON({ type: "FeatureCollection", features: feats }, {
          pane: config.pane || "trechosPane",
          style: () => ({
            color: "#38bdf8",
            weight: 1.2,
            opacity: config.opacity !== undefined ? config.opacity : 0.9
          }),
          onEachFeature: (feature, layer) => bindTrechoEvents(feature, layer, () => sub)
        });
        config.subLayers[orderNum] = sub;
        // Camada invisível e larga (8px) com o mesmo popup: a linha fina de 1.2px é
        // quase impossível de clicar por cima do polígono da TI; a camada larga
        // pega o clique perto do rio e abre o popup do trecho, não o da TI.
        const hit = L.geoJSON({ type: "FeatureCollection", features: feats }, {
          pane: config.pane || "trechosPane",
          style: () => ({ color: "#38bdf8", weight: 8, opacity: 0.01 }),
          onEachFeature: (feature, layer) => bindTrechoEvents(feature, layer, () => hit)
        });
        config.hitLayers[orderNum] = hit;
      });
      // Só entram no grupo as ordens marcadas como visíveis
      const visibleOrders = orders.filter(orderNum => (!config.orderVisibility || config.orderVisibility[orderNum] !== false) && config.subLayers[orderNum]);
      // FeatureGroup (e não LayerGroup): só ele tem setStyle, para a barra de opacidade funcionar
      const group = L.featureGroup(visibleOrders.flatMap(orderNum => [config.subLayers[orderNum], config.hitLayers[orderNum]]));
      return group;
    }

    return null;
  }

  /**
   * ===========================================================================
   * [PT-BR] GERADOR DE CONTEÚDO DOS POPUPS (TEMA ESCURO GLASSMORPHISM)
   * [EN] POPUP CONTENT GENERATOR (DARK GLASSMORPHIC THEME)
   * ===========================================================================
   */
  createPopupContent(layerId, p) {
    // -------------------------------------------------------------------------
    // POPUP: TERRAS INDÍGENAS
    // -------------------------------------------------------------------------
    if (layerId === "terrasIndigenas") {
      const nome = p.nome_oficial || p.terrai_nom || "Terra Indígena";
      const etnias = p.etnia_nome || "Povos Tradicionais";
      const fase = p.fase_ti || "Regularizada";
      const pop = p.populacao_estimada ? `${Number(p.populacao_estimada).toLocaleString('pt-BR')} hab.` : "Sob levantamento";
      const popFonte = p.populacao_fonte ? ` (${p.populacao_fonte})` : "";
      const area = p.superficie_ha_formatada || (p.superficie ? `${Number(p.superficie).toLocaleString('pt-BR')} ha` : "N/D");
      const mun = p.municipios_lista || p.municipio_ || "Norte do Brasil";
      const uf = p.uf_sigla || "PA / AM / AP";
      const bacia = p.bacia_principal || "Bacia Amazônica";
      const desc = p.descricao_etnoambiental || "Território indígena demarcado de alta relevância socioambiental e biológica.";
      const decreto = p.decreto_homologacao || "Homologado pelo Governo Federal";
      const bioma = p.bioma || "Amazônia";

      return `
        <div class="popup-card">
          <div class="popup-header ti-header">
            <div class="popup-category">
              <i data-lucide="shield-check" style="width:12px;height:12px"></i>
              TERRA INDÍGENA • ${fase.toUpperCase()}
            </div>
            <div class="popup-title">${nome}</div>
          </div>
          <div class="popup-body">
            <div class="popup-desc">${desc}</div>
            <div class="popup-data-grid">
              <div class="popup-data-cell full-width">
                <span class="popup-data-label">Povos e Etnias</span>
                <span class="popup-data-val" style="color:#10b981">${etnias}</span>
              </div>
              <div class="popup-data-cell">
                <span class="popup-data-label">Superfície Total</span>
                <span class="popup-data-val">${area}</span>
              </div>
              <div class="popup-data-cell">
                <span class="popup-data-label">População Residente</span>
                <span class="popup-data-val">${pop}<span style="display:block;font-size:0.62rem;color:#b8b2ad;font-weight:400">${popFonte}</span></span>
              </div>
              <div class="popup-data-cell">
                <span class="popup-data-label">Localização / UF</span>
                <span class="popup-data-val">${mun} (${uf})</span>
              </div>
              <div class="popup-data-cell">
                <span class="popup-data-label">Datum</span>
                <span class="popup-data-val" style="color:#ea580c">SIRGAS 2000</span>
              </div>
              <div class="popup-data-cell full-width">
                <span class="popup-data-label">Bacia Hidrográfica</span>
                <span class="popup-data-val" style="color:#0ea5e9">${bacia}</span>
              </div>
              <div class="popup-data-cell full-width">
                <span class="popup-data-label">Ato Legal de Homologação</span>
                <span class="popup-data-val" style="font-size:0.75rem">${decreto}</span>
              </div>
              <div class="popup-data-cell full-width">
                <span class="popup-data-label">Fonte & Licença</span>
                <span class="popup-data-val" style="font-size:0.7rem;color:#d6d3d1">
                  <a href="https://www.gov.br/funai/pt-br/atuacao/terras-indigenas/geoprocessamento-e-mapas" target="_blank" rel="noopener noreferrer" style="color:#6ee7b7">FUNAI</a> •
                  <a href="https://www.ibge.gov.br/geociencias/downloads-geociencias.html" target="_blank" rel="noopener noreferrer" style="color:#6ee7b7">IBGE</a>
                  (citação obrigatória da fonte)
                </span>
              </div>
            </div>
          </div>
          <div class="popup-footer">
            <span class="badge badge-emerald"><i data-lucide="trees" aria-hidden="true" style="width:12px;height:12px"></i> ${bioma}</span>
            <button type="button" class="popup-btn" onclick="window.App.zoomToCurrentFeature()"><i data-lucide="maximize-2" aria-hidden="true" style="width:12px;height:12px"></i> Centralizar</button>
          </div>
        </div>
      `;
    }

    // -------------------------------------------------------------------------
    // POPUP: ALDEIAS INDÍGENAS
    // -------------------------------------------------------------------------
    if (layerId === "aldeias") {
      const nome = p.nome_aldei || p.nome_formatado || "Aldeia Indígena";
      const ti = p.terra_indigena || "Território Tradicional Indígena";
      const etnia = p.etnia_predominante || "Povos Indígenas Regionais";
      const rio = p.rio_proximo || "Rio de Acesso Local";
      const mun = p.nommunic || "Oriximiná";
      const uf = p.nomuf || "Pará";
      const pop = p.populacao_texto || "Não divulgada individualmente (ver TI)";
      const saude = p.unidade_saude || "Atendimento DSEI";
      const desc = p.descricao_detalhada || "Aldeia atendida pelo Projeto Energia Limpa.";
      const latDeg = p.coord_lat_deg || "";
      const longDeg = p.coord_long_deg || "";
      const latDms = p.coord_lat_dms || "";
      const longDms = p.coord_long_dms || "";
      const utm = p.utm_sirgas || "SIRGAS 2000";
      const isPolo = p.e_polo_base;

      return `
        <div class="popup-card">
          <div class="popup-header aldeia-header">
            <div class="popup-category" style="color:#fbbf24">
              <i data-lucide="${isPolo ? 'landmark' : 'home'}" style="width:12px;height:12px"></i>
              ALDEIA INDÍGENA ${isPolo ? '• POLO BASE' : ''}
            </div>
            <div class="popup-title">${nome}</div>
          </div>
          <div class="popup-body">
            <div class="popup-desc">${desc}</div>
            <div class="popup-data-grid">
              <div class="popup-data-cell full-width">
                <span class="popup-data-label">Terra Indígena</span>
                <span class="popup-data-val" style="color:#10b981">${ti}</span>
              </div>
              <div class="popup-data-cell">
                <span class="popup-data-label">Etnia / Povo</span>
                <span class="popup-data-val" style="color:#fbbf24">${etnia}</span>
              </div>
              <div class="popup-data-cell">
                <span class="popup-data-label">População</span>
                <span class="popup-data-val">${pop}</span>
              </div>
              <div class="popup-data-cell">
                <span class="popup-data-label">Curso Hídrico Principal</span>
                <span class="popup-data-val" style="color:#0ea5e9">${rio}</span>
              </div>
              <div class="popup-data-cell">
                <span class="popup-data-label">Município / UF</span>
                <span class="popup-data-val">${mun} - ${uf}</span>
              </div>
              <div class="popup-data-cell full-width">
                <span class="popup-data-label">Atenção à Saúde Indígena</span>
                <span class="popup-data-val" style="color:#f59e0b">${saude}</span>
              </div>
              <div class="popup-data-cell full-width">
                <span class="popup-data-label">Coordenadas Aproximadas (SIRGAS 2000)</span>
                <span class="popup-data-val" style="font-family:var(--font-mono);font-size:0.72rem">
                  Lat: ${latDeg} • Long: ${longDeg}<br>
                  <span style="color:#b8b2ad">${latDms} • ${longDms}</span>
                </span>
              </div>
              <div class="popup-data-cell full-width">
                <span class="popup-data-label">Referência Geodésica & Fonte</span>
                <span class="popup-data-val" style="font-size:0.7rem;color:#6ee7b7">
                  ${utm} • <a href="https://www.gov.br/funai/pt-br/atuacao/terras-indigenas/geoprocessamento-e-mapas" target="_blank" rel="noopener noreferrer" style="color:#6ee7b7">FUNAI</a>
                </span>
              </div>
              <div class="popup-data-cell full-width" style="background:rgba(245,158,11,0.12);border:1px solid rgba(251,191,36,0.35);border-radius:4px;padding:0.4rem 0.5rem;">
                <span class="popup-data-val" style="font-size:0.68rem;color:#fcd34d;font-weight:500;">
                  Aviso: localização aproximada para fins informativos e educacionais, sem dados pessoais de moradores (fonte oficial: FUNAI).
                </span>
              </div>
            </div>
          </div>
          <div class="popup-footer">
            <span class="badge badge-amber"><i data-lucide="sun" aria-hidden="true" style="width:12px;height:12px"></i> Projeto Energia Limpa</span>
            <button type="button" class="popup-btn" onclick="window.App.zoomToCurrentFeature()"><i data-lucide="maximize-2" aria-hidden="true" style="width:12px;height:12px"></i> Centralizar</button>
          </div>
        </div>
      `;
    }

    // -------------------------------------------------------------------------
    // POPUP: MASSA DE ÁGUA & RIOS
    // -------------------------------------------------------------------------
    if (layerId === "massaDeAgua") {
      const nome = p.nome_formatado || "Corpo Hídrico";
      const tipo = p.tipo_formatado || "Curso d'Água";
      const dominio = p.dominio_formatado || "Domínio Público";
      const mun = p.municipio_formatado || "Norte do Brasil";
      const uf = p.uf_formatada || "PA / AM / AP";
      const area = p.area_km2_formatada || "-";
      const perim = p.perimetro_km_formatado || "-";

      return `
        <div class="popup-card">
          <div class="popup-header hydro-header">
            <div class="popup-category" style="color:#0ea5e9">
              <i data-lucide="droplets" style="width:12px;height:12px"></i>
              RECURSO HÍDRICO • ANA (BHO)
            </div>
            <div class="popup-title">${nome}</div>
          </div>
          <div class="popup-body">
            <div class="popup-data-grid">
              <div class="popup-data-cell">
                <span class="popup-data-label">Tipologia</span>
                <span class="popup-data-val">${tipo}</span>
              </div>
              <div class="popup-data-cell">
                <span class="popup-data-label">Domínio</span>
                <span class="popup-data-val">${dominio}</span>
              </div>
              <div class="popup-data-cell">
                <span class="popup-data-label">Área Superficial</span>
                <span class="popup-data-val" style="color:#0ea5e9">${area}</span>
              </div>
              <div class="popup-data-cell">
                <span class="popup-data-label">Perímetro</span>
                <span class="popup-data-val">${perim}</span>
              </div>
              <div class="popup-data-cell full-width">
                <span class="popup-data-label">Localização</span>
                <span class="popup-data-val">${mun} (${uf})</span>
              </div>
              <div class="popup-data-cell full-width">
                <span class="popup-data-label">Fonte & Licença</span>
                <span class="popup-data-val" style="font-size:0.7rem;color:#6ee7b7">
                  <a href="https://dadosabertos.ana.gov.br/" target="_blank" rel="noopener noreferrer" style="color:#6ee7b7">ANA (BHO / Massas d'Água 2019)</a> • SIRGAS 2000
                </span>
              </div>
            </div>
          </div>
          <div class="popup-footer">
            <span class="badge badge-blue"><i data-lucide="waves" aria-hidden="true" style="width:12px;height:12px"></i> BHO / Hidrografia</span>
            <button type="button" class="popup-btn" onclick="window.App.zoomToCurrentFeature()"><i data-lucide="maximize-2" aria-hidden="true" style="width:12px;height:12px"></i> Centralizar</button>
          </div>
        </div>
      `;
    }

    // -------------------------------------------------------------------------
    // POPUP: TRECHOS DE DRENAGEM (BHO 6)
    // -------------------------------------------------------------------------
    if (layerId === "trechosDrenagem") {
      const nome = p.nome_formatado || "Trecho de drenagem";
      const tipo = p.tipo_formatado || "Trecho BHO 6";
      const dominio = p.dominio_formatado || "Domínio Público";
      const comp = p.comprimento_km_formatado || "-";
      return `
        <div class="popup-card">
          <div class="popup-header hydro-header">
            <div class="popup-category" style="color:#38bdf8">
              <i data-lucide="droplets" style="width:12px;height:12px"></i>
              TRECHO DE DRENAGEM • ANA (BHO 6)
            </div>
            <div class="popup-title">${nome}</div>
          </div>
          <div class="popup-body">
            <div class="popup-data-grid">
              <div class="popup-data-cell">
                <span class="popup-data-label">Tipo</span>
                <span class="popup-data-val">${tipo}</span>
              </div>
              <div class="popup-data-cell">
                <span class="popup-data-label">Comprimento</span>
                <span class="popup-data-val" style="color:#38bdf8">${comp}</span>
              </div>
              ${p.ntrechos && p.ntrechos > 1 ? `<div class="popup-data-cell">
                <span class="popup-data-label">Trechos</span>
                <span class="popup-data-val">${Number(p.ntrechos).toLocaleString('pt-BR')} trechos mesclados</span>
              </div>` : ''}
              <div class="popup-data-cell">
                <span class="popup-data-label">Domínio</span>
                <span class="popup-data-val">${dominio}</span>
              </div>
              <div class="popup-data-cell full-width">
                <span class="popup-data-label">Fonte & Licença</span>
                <span class="popup-data-val" style="font-size:0.7rem;color:#6ee7b7">
                  <a href="https://dadosabertos.ana.gov.br/" target="_blank" rel="noopener noreferrer" style="color:#6ee7b7">ANA (BHO 6)</a> • SIRGAS 2000
                </span>
              </div>
            </div>
          </div>
          <div class="popup-footer">
            <span class="badge badge-blue"><i data-lucide="waves" aria-hidden="true" style="width:12px;height:12px"></i> BHO 6 / Hidrografia</span>
            <button type="button" class="popup-btn" onclick="window.App.zoomToCurrentFeature()"><i data-lucide="maximize-2" aria-hidden="true" style="width:12px;height:12px"></i> Centralizar</button>
          </div>
        </div>
      `;
    }

    return `<div>Sem detalhes adicionais.</div>`;
  }

  /**
   * ===========================================================================
   * [PT-BR] RENDERIZAÇÃO DA ÁRVORE DO CATÁLOGO DE CAMADAS
   * [EN] LAYER CATALOG TREE UI RENDERING
   * ===========================================================================
   */
  renderCatalogTree() {
    const container = document.getElementById("layer-catalog-container") || document.getElementById("layer-catalog-tree");
    if (!container) return;

    // [PT-BR] 3 Balões/Grupos Separados em Ordem Estratigráfica (Pontos -> Rios -> Áreas)
    // [EN] 3 Separate Layer Groups in Stratigraphic Order (Points -> Rivers -> Areas)
    const groups = [
      {
        id: "group-aldeias",
        name: "Aldeias Indígenas Participantes do Projetos",
        icon: "home",
        layerId: "aldeias"
      },
      {
        id: "group-hidrografia",
        name: "Recursos Hídricos que Banham a Área de Estudo",
        icon: "waves",
        layerId: "massaDeAgua"
      },
      {
        id: "group-trechos",
        name: "Trechos de Drenagem (BHO 6)",
        icon: "droplets",
        layerId: "trechosDrenagem"
      },
      {
        id: "group-territorios",
        name: "Territórios Indígenas",
        icon: "shield",
        layerId: "terrasIndigenas"
      }
    ];

    let html = "";
    groups.forEach(g => {
      const layer = this.layers[g.layerId];
      if (!layer) return;

      const sourceHtml = layer.sourceName && layer.sourceUrl
        ? `<div class="layer-source-meta">
             <span>Fonte: <a href="${layer.sourceUrl}" target="_blank" rel="noopener noreferrer">${layer.sourceName}</a></span>
             ${layer.licenseNote ? `<span class="layer-license-note">${layer.licenseNote}</span>` : ''}
             ${layer.sensitiveNotice ? `<span class="layer-sensitive-note">${layer.sensitiveNotice}</span>` : ''}
           </div>`
        : "";

      html += `
        <div class="layer-catalog-group" id="${g.id}">
          <button type="button" class="layer-group-header" aria-expanded="true" aria-controls="${g.id}-items" onclick="const grp=this.parentElement;const isCollapsed=grp.classList.toggle('collapsed');this.setAttribute('aria-expanded', String(!isCollapsed));">
            <span class="layer-group-title">
              <i data-lucide="${g.icon}" aria-hidden="true" style="width:14px;height:14px;color:#fb923c"></i>
              ${g.name}
            </span>
            <i data-lucide="chevron-down" aria-hidden="true" class="layer-group-collapse-icon"></i>
          </button>
          <div class="layer-group-items" id="${g.id}-items">
            <div class="layer-item-card" data-layer-id="${layer.id}">
              <div class="layer-card-top">
                <label class="layer-check-label" for="chk-${layer.id}">
                  <input type="checkbox" id="chk-${layer.id}" class="layer-checkbox" ${layer.visible ? 'checked' : ''} onchange="window.LayerCatalog.toggleLayer('${layer.id}', this.checked)">
                  <span class="layer-legend-swatch" aria-hidden="true" style="background:${layer.color}"></span>
                  <span class="layer-title-text">${layer.name}</span>
                  <span class="layer-badge-count" aria-label="${layer.count || 0} feições">${layer.count || 0}</span>
                </label>
                <div class="layer-card-actions">
                  <button type="button" class="layer-mini-btn" aria-label="Centralizar camada ${layer.name} no mapa" title="Centralizar camada no mapa" onclick="window.LayerCatalog.zoomToLayer('${layer.id}')">
                    <i data-lucide="maximize-2" aria-hidden="true" style="width:13px;height:13px"></i>
                  </button>
                  <button type="button" class="layer-mini-btn" aria-label="Abrir tabela de atributos de ${layer.name}" title="Abrir Tabela de Atributos" onclick="window.AttributeTable.openLayerTable('${layer.id}')">
                    <i data-lucide="table-2" aria-hidden="true" style="width:13px;height:13px"></i>
                  </button>
                </div>
              </div>
              <div class="layer-controls-row">
                <div class="layer-slider-wrapper">
                  <label class="layer-slider-label" for="opacity-${layer.id}">Opacidade</label>
                  <input id="opacity-${layer.id}" type="range" min="0" max="1" step="0.05" value="${layer.opacity}" class="layer-opacity-slider" aria-label="Ajustar opacidade de ${layer.name}" oninput="window.LayerCatalog.setOpacity('${layer.id}', this.value)">
                </div>
              </div>
              ${sourceHtml}
              ${layer.id === "trechosDrenagem" ? this.renderTrechoOrderBox(layer) : ""}
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
    if (window.lucide) {
      try { window.lucide.createIcons(); } catch (e) {}
    }
  }

  /**
   * [PT-BR] Caixa de ordens dos trechos (liga/desliga cada ordem 1 a 9)
   * [EN] Drainage order toggles (turn each order 1-9 on/off)
   */
  renderTrechoOrderBox(layer) {
    const counts = layer.orderCounts || {};
    const vis = layer.orderVisibility || {};
    const boxes = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(orderNum => `
      <label style="display:inline-flex;align-items:center;gap:4px;font-size:0.72rem;color:#d6d3d1;cursor:pointer;padding:2px 6px;border:1px solid rgba(255,255,255,0.12);border-radius:6px;background:rgba(255,255,255,0.04)">
        <input type="checkbox" ${vis[orderNum] !== false ? 'checked' : ''} onchange="window.LayerCatalog.toggleTrechoOrder(${orderNum}, this.checked)" style="accent-color:#38bdf8">
        Ordem ${orderNum} <span style="color:#a8a29e">(${(counts[orderNum] || 0).toLocaleString('pt-BR')})</span>
      </label>`).join("");
    return `
      <div style="margin-top:8px;padding:8px;border-top:1px solid rgba(255,255,255,0.08)">
        <div style="font-size:0.72rem;font-weight:700;color:#7dd3fc;margin-bottom:6px">Mostrar por ordem</div>
        <div style="display:flex;flex-wrap:wrap;gap:5px">${boxes}</div>
        <div style="font-size:0.68rem;color:#a8a29e;margin-top:6px">Ordem 1 = rios principais; quanto maior a ordem, mais afluente e fino. Desmarque as ordens maiores para limpar o mapa.</div>
      </div>`;
  }

  /**
   * [PT-BR] Liga/desliga uma ordem de trecho (1 a 9) sem recarregar a camada
   * [EN] Toggles one drainage order (1-9) without reloading the layer
   */
  toggleTrechoOrder(orderNum, isVisible) {
    const layer = this.layers.trechosDrenagem;
    if (!layer) return;
    if (!layer.orderVisibility) layer.orderVisibility = {};
    layer.orderVisibility[orderNum] = isVisible;
    const sub = layer.subLayers && layer.subLayers[orderNum];
    const hit = layer.hitLayers && layer.hitLayers[orderNum];
    if (!sub || !layer.leafletLayer) return;
    if (isVisible) {
      layer.leafletLayer.addLayer(sub);
      if (hit) layer.leafletLayer.addLayer(hit);
    } else {
      layer.leafletLayer.removeLayer(sub);
      if (hit) layer.leafletLayer.removeLayer(hit);
    }
  }

  /**
   * [PT-BR] Alterna visibilidade da camada (Ligar / Desligar)
   * [EN] Toggles layer visibility (Turn On / Off)
   */
  async toggleLayer(layerId, isVisible) {
    const layer = this.layers[layerId];
    if (!layer) return;

    layer.visible = isVisible;

    // Carregamento preguiçoso: trechos só baixam quando ligados, para não pesar a abertura do site
    if (isVisible && !layer.leafletLayer && layer.lazy) {
      await this.loadLayer(layer);
      this.renderCatalogTree();
      if (window.AttributeTable) window.AttributeTable.populateLayerSelect();
      if (window.App) window.App.buildSearchIndex();
    }
    if (layer.leafletLayer) {
      if (isVisible) {
        if (this.mapManager && this.mapManager.map1) {
          layer.leafletLayer.addTo(this.mapManager.map1);
        }
      } else {
        if (this.mapManager && this.mapManager.map1) {
          this.mapManager.map1.removeLayer(layer.leafletLayer);
        }
      }
    }
    if (window.lucide) {
      try { window.lucide.createIcons(); } catch (e) {}
    }
  }

  /**
   * [PT-BR] Ajusta o nível de opacidade/transparência da camada (Aldeias, Rios, Territórios)
   * [EN] Adjusts layer opacity/transparency level (Villages, Rivers, Territories)
   */
  setOpacity(layerId, opacityVal) {
    const layer = this.layers[layerId];
    if (!layer || !layer.leafletLayer) return;

    layer.opacity = parseFloat(opacityVal);

    if (layerId === "aldeias") {
      // Ajusta opacidade para os marcadores de aldeias (Marker + DivIcon)
      layer.leafletLayer.eachLayer(l => {
        if (typeof l.setOpacity === "function") {
          l.setOpacity(layer.opacity);
        }
        const el = l.getElement ? l.getElement() : l._icon;
        if (el) {
          el.style.opacity = layer.opacity;
        }
      });
    } else if (layerId === "massaDeAgua") {
      if (typeof layer.leafletLayer.setStyle === "function") {
        layer.leafletLayer.setStyle({
          opacity: layer.opacity,
          fillOpacity: layer.opacity * 0.45
        });
      }
    } else if (layerId === "terrasIndigenas") {
      if (typeof layer.leafletLayer.setStyle === "function") {
        layer.leafletLayer.setStyle({
          opacity: layer.opacity,
          fillOpacity: layer.opacity * 0.20
        });
      }
    } else if (layerId === "trechosDrenagem") {
      // LayerGroup não tem setStyle, por isso a barra não funcionava: aplica em cada subcamada
      Object.values(layer.subLayers || {}).forEach(sub => {
        if (typeof sub.setStyle === "function") sub.setStyle({ opacity: layer.opacity });
      });
      // A camada invisível de clique continua invisível, não segue a barra de opacidade
      Object.values(layer.hitLayers || {}).forEach(hit => {
        if (typeof hit.setStyle === "function") hit.setStyle({ opacity: 0.01 });
      });
    }
  }

  /**
   * [PT-BR] Aproxima e centraliza a visualização na camada especificada
   * [EN] Zooms and centers view to specified layer bounds
   */
  zoomToLayer(layerId) {
    const layer = this.layers[layerId];
    if (!layer || !layer.leafletLayer) return;

    if (typeof layer.leafletLayer.getBounds === "function") {
      const bounds = layer.leafletLayer.getBounds();
      if (bounds && bounds.isValid()) {
        this.mapManager.fitBounds(bounds);
      }
    }
  }
}

if (typeof window !== "undefined") {
  window.LayerCatalog = LayerCatalog;
}
