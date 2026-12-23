/**
 * =============================================================================
 * [PT-BR] ENRIQUECEDOR DE DADOS ESPACIAIS, ETNOGRAFIA & CONVERSOR SIRGAS 2000
 * [EN] SPATIAL DATA ENHANCER, ETHNOGRAPHY & SIRGAS 2000 CONVERTER
 * =============================================================================
 * Projeto: Energia Limpa, Vida Sustentável
 * Elaboração feita por: Jhamenson Nascimento
 * Referência Geodésica: SIRGAS 2000 (EPSG:4674)
 * 
 * [PT-BR] Contém base de conhecimento etnográfica, correção toponímica (FUNAI),
 *         limpeza de caracteres UTF-8 e conversores geodésicos para
 *         Graus Decimais, DMS e Projeções UTM Fuso 21N/22N.
 * [EN] Contains ethnographic knowledge base, official toponymic corrections,
 *         UTF-8 accent normalization, and geodetic converters for
 *         Decimal Degrees, DMS, and UTM Zone 21N/22N Projections.
 * =============================================================================
 */

/**
 * [PT-BR] Limpeza e correção de acentuação e caracteres corrompidos (mojibake)
 * [EN] Clean and normalize UTF-8 accented characters and mojibake tokens
 */
function cleanAccents(str) {
  if (!str) return "";
  let s = String(str);

  const exactMojibake = {
    "HÃ­drico": "Hídrico",
    "HÃdrico": "Hídrico",
    "HÃƒÂ­drico": "Hídrico",
    "JOSÃ‰": "JOSÉ",
    "JOSÃ": "JOSÉ",
    "PORFÃ RIO": "PORFÍRIO",
    "PORFÃRIO": "PORFÍRIO",
    "VITÃ“RIA": "VITÓRIA",
    "VITÃRIA": "VITÓRIA",
    "ORIXIMINÃ": "ORIXIMINÁ",
    "NHAMUNDÃ": "NHAMUNDÁ",
    "SANTARÃ‰M": "SANTARÉM",
    "SANTARÃM": "SANTARÉM",
    "URUCARÃ": "URUCARÁ",
    "CURUÃ": "CURUÁ",
    "GURUPÃ": "GURUPÁ",
    "VÃ RZEA": "VÁRZEA",
    "VÃRZEA": "VÁRZEA",
    "Ã“BIDOS": "ÓBIDOS",
    "ÃBIDOS": "ÓBIDOS",
    "PARÃ": "PARÁ",
    "AMAPÃ": "AMAPÁ",
    "AMAZÃ”NAS": "AMAZONAS",
    "AMAZÃ”NIA": "AMAZÔNIA",
    "DomÃ­nio": "Domínio",
    "DomÃnio": "Domínio",
    "PÃºblico": "Público",
    "PÃblico": "Público",
    "MunicÃ­pio": "Município",
    "MunicÃpio": "Município",
    "IndÃ­gena": "Indígena",
    "IndÃgena": "Indígena",
    "IndÃ­genas": "Indígenas",
    "IndÃgenas": "Indígenas",
    "RegiÃ£o": "Região",
    "PerÃ­metro": "Perímetro",
    "ExtensÃ£o": "Extensão",
    "DescriÃ§Ã£o": "Descrição",
    "PopulaÃ§Ã£o": "População",
    "LocalizaÃ§Ã£o": "Localização",
    "SaÃºde": "Saúde",
    "Ã rea": "Área",
    "d'Ã¡gua": "d'água",
    "D'Ã gua": "D'Água"
  };

  for (const [bad, good] of Object.entries(exactMojibake)) {
    s = s.split(bad).join(good);
  }

  return s;
}

/**
 * =============================================================================
 * [PT-BR] BASE DE CONHECIMENTO ETNOGRÁFICA & HIDROGRÁFICA
 * [EN] ETHNOGRAPHIC & HYDROGRAPHIC KNOWLEDGE BASE
 * =============================================================================
 */
const ETNO_KNOWLEDGE_BASE = {
  etnias: {
    "Wai Wai": {
      familia: "Karib",
      regiao: "Calha Norte do Pará, Amazonas e Roraima (Bacia do Rio Mapuera e Trombetas)",
      populacao: "2.691 pessoas no Brasil (SIASI/SESAI 2020, via ISA)",
      caracteristicas: "Mestres canoeiros e guardiões das matas setentrionais da Amazônia, com a Grande Aldeia Mapuera entre os principais centros sociopolíticos."
    },
    "Karipuna do Amapá": {
      familia: "Kheuol (crioulo de base lexical francesa) e português",
      regiao: "Complexo do Oiapoque (AP) — especialmente Rio Curipi (TI Uaçá)",
      populacao: "3.030 pessoas (SIASI/SESAI 2020, via ISA)",
      caracteristicas: "Povo do Oiapoque com expressiva presença na Aldeia Manga (margem esquerda do Rio Curipi), importante polo político e cultural da região."
    },
    "Galibi-Marworno": {
      familia: "Kheuol (crioulo de base lexical francesa) e português",
      regiao: "Complexo do Oiapoque (Amapá) — Rio Uaçá (TI Uaçá)",
      populacao: "2.822 pessoas (SIASI/SESAI 2020, via ISA)",
      caracteristicas: "Povo tradicional dos campos inundáveis e lagos do Rio Uaçá, tendo a Aldeia Kumarumã como um dos principais centros comunitários."
    },
    "Palikur-Arukwayene": {
      familia: "Aruak",
      regiao: "Rio Urucauá (Urukawá) e Curipi (Amapá) — TI Uaçá",
      populacao: "1.935 pessoas no Brasil (SIASI/SESAI 2020, via ISA)",
      caracteristicas: "Habitantes ancestrais dos campos inundáveis do Oiapoque, com sede na Aldeia Polo Kumenê e rica tradição astronômica e manejo hídrico."
    },
    "Hixkaryana": {
      familia: "Karib",
      regiao: "Médio e Alto Rio Nhamundá e Mapuera (AM/PA)",
      populacao: "1.242 pessoas (SIASI/SESAI 2012, via ISA)",
      caracteristicas: "Tradicionais navegadores e habitantes da bacia do Rio Nhamundá e das TIs Nhamundá/Mapuera e Trombetas/Mapuera."
    },
    "Kaxuyana e Tunayana": {
      familia: "Karib",
      regiao: "Bacias dos rios Cachorro e Katxuru (Oriximiná e Faro/PA; Nhamundá/AM)",
      populacao: "Katxuyana: 540 (SIASI/SESAI 2020) • Tunayana: 107 (ref. ISA/IBGE)",
      caracteristicas: "Povos tradicionalmente ligados aos rios Cachorro e Katxuru; conquistaram a homologação da TI Kaxuyana-Tunayana pelo Decreto nº 12.720, de 17/11/2025."
    }
  },
  rios: {
    "Rio Mapuera": {
      bacia: "Bacia do Rio Trombetas / Baixo Amazonas",
      extensao: "Mais de 340 km",
      descricao: "Principal via de navegação fluvial que interliga as comunidades Wai Wai de norte a sul da TI Trombetas/Mapuera."
    },
    "Rio Nhamundá": {
      bacia: "Bacia do Baixo Amazonas",
      extensao: "Divisa natural entre o Pará e o Amazonas",
      descricao: "Histórico rio de águas escuras que abriga comunidades Hixkaryana e extensas áreas de castanhais nativos."
    },
    "Rio Uaçá": {
      bacia: "Bacia Costeira do Extremo Norte do Amapá",
      extensao: "Campos alagáveis e estuários do Oiapoque",
      descricao: "Sistema fluvial e lacustre pulsante que alimenta o território dos Galibi-Marworno."
    },
    "Rio Oiapoque": {
      bacia: "Bacia Transfronteiriça Brasil - Guiana Francesa",
      extensao: "Mais de 370 km de curso fluvial",
      descricao: "Canal internacional estratégico de comunicação entre povos indígenas transfronteiriços e o Oceano Atlântico."
    },
    "Rio Katxuru / Cachorro": {
      bacia: "Alto Trombetas",
      extensao: "Afluente direto do Rio Trombetas",
      descricao: "Rio encachoeirado de floresta densa que corta o território dos povos Kaxuyana e Tunayana."
    }
  }
};

/**
 * =============================================================================
 * [PT-BR] CONVERSORES GEODÉSICOS SIRGAS 2000 (DMS & PROJEÇÃO UTM)
 * [EN] SIRGAS 2000 GEODETIC CONVERTERS (DMS & UTM PROJECTION)
 * =============================================================================
 */
function toSIRGAS2000DMSApprox(deg, isLat) {
  if (deg === null || deg === undefined || isNaN(deg)) return "N/D";
  const absolute = Math.abs(deg);
  const degrees = Math.floor(absolute);
  const minutes = Math.round((absolute - degrees) * 60);
  const adjDeg = minutes === 60 ? degrees + 1 : degrees;
  const adjMin = minutes === 60 ? 0 : minutes;

  const direction = isLat ? (deg >= 0 ? "N" : "S") : (deg >= 0 ? "E" : "W");
  return `≈ ${adjDeg}° ${String(adjMin).padStart(2, '0')}' ${direction}`;
}

function getSIRGAS2000UTM(lng, lat) {
  if (lng === null || lat === null || isNaN(lng) || isNaN(lat)) return "SIRGAS 2000";
  const zone = Math.floor((lng + 180) / 6) + 1;
  const hemi = lat >= 0 ? "N" : "S";
  return `UTM ${zone}${hemi} (SIRGAS 2000 / EPSG:4674)`;
}

/**
 * =============================================================================
 * [PT-BR] NORMALIZAÇÃO E ENRIQUECIMENTO DE TERRAS INDÍGENAS
 * [EN] INDIGENOUS LANDS FEATURE ENHANCEMENT & NORMALIZATION
 * =============================================================================
 */
window.enhanceTerraIndigenaFeature = function(props) {
  const p = { ...props };
  const nameNorm = (p.terrai_nom || "").toLowerCase().trim();

  const tiData = {
    "trombetas/mapuera": {
      nome_oficial: "Terra Indígena Trombetas/Mapuera",
      superficie_ha: 3970898,
      populacao_estimada: 896,
      populacao_fonte: "IBGE Censo 2022 (via ISA)",
      etnia_nome: "Wai Wai, Hixkaryana, Katuena, Karapawyana, Mawayana, Xereu, Cikiyana, Tunayana, Pianokoto, Waimiri-Atroari",
      familia_linguistica: "Karib e Aruak",
      fase_ti: "Regularizada / Homologada",
      decreto_homologacao: "Decreto s/nº de 21/12/2009 (DOU 22/12/2009)",
      municipios_lista: "Oriximiná, Faro (PA); Nhamundá, Urucará (AM); Caroebe, São João da Baliza (RR)",
      uf_sigla: "PA / AM / RR",
      bacia_principal: "Bacia do Rio Trombetas / Rio Mapuera",
      bioma: "Amazônia",
      descricao_etnoambiental: "Maior Terra Indígena contígua da Calha Norte. Nota: os limites oficiais concentram 896 residentes no Censo IBGE 2022; parte das comunidades Wai Wai do complexo Mapuera também se articula com a TI Nhamundá/Mapuera."
    },
    "kaxuyana-tunayana": {
      nome_oficial: "Terra Indígena Kaxuyana-Tunayana",
      superficie_ha: 2182910,
      populacao_estimada: 841,
      populacao_fonte: "ISA / Base TI (Censo 2022 / FUNAI)",
      etnia_nome: "Kaxuyana, Tunayana, Kahyana, Katuenayana, Mawayana, Txikiyana, Xereu-Hixkaryana, Xereu-Katuena",
      familia_linguistica: "Karib",
      fase_ti: "Homologada",
      decreto_homologacao: "Decreto nº 12.720, de 17/11/2025 (ant. Portaria MJ nº 1.510/2018)",
      municipios_lista: "Oriximiná, Faro (PA); Nhamundá (AM)",
      uf_sigla: "PA / AM",
      bacia_principal: "Bacia do Rio Katxuru e Rio Cachorro",
      bioma: "Amazônia",
      descricao_etnoambiental: "Território tradicional homologado pelo Decreto nº 12.720/2025 (2.182.910 ha no decreto; 2.184.120 ha no polígono local FUNAI), após décadas de luta pelo retorno dos povos Kaxuyana e Tunayana."
    },
    "nhamundá/mapuera": {
      nome_oficial: "Terra Indígena Nhamundá/Mapuera",
      superficie_ha: 1049520,
      populacao_estimada: 2293,
      populacao_fonte: "ISA / Iepé / Sesai (Censo IBGE 2010: 1.961)",
      etnia_nome: "Hixkaryana, Katuenayana, Katxuyana, Wai Wai",
      familia_linguistica: "Karib",
      fase_ti: "Regularizada / Homologada",
      decreto_homologacao: "Decreto nº 98.063, de 17/08/1989 (DOU 18/08/1989)",
      municipios_lista: "Nhamundá, Urucará (AM); Faro, Oriximiná (PA)",
      uf_sigla: "AM / PA",
      bacia_principal: "Bacia do Rio Nhamundá e Rio Mapuera",
      bioma: "Amazônia",
      descricao_etnoambiental: "Território homologado em 1989 na divisa AM/PA, com 99,92% de autodeclaração indígena registrada no recorte do Censo 2022 no Pará."
    },
    "uaçá": {
      nome_oficial: "Terra Indígena Uaçá",
      superficie_ha: 470164,
      populacao_estimada: 6105,
      populacao_fonte: "IBGE Censo 2022 (via ISA)",
      etnia_nome: "Galibi-Marworno, Karipuna do Amapá, Palikur",
      familia_linguistica: "Kheuol (crioulo francês), Aruak (Palikur) e Português",
      fase_ti: "Regularizada / Homologada",
      decreto_homologacao: "Decreto nº 298, de 29/10/1991 (DOU 30/10/1991)",
      municipios_lista: "Oiapoque",
      uf_sigla: "AP",
      bacia_principal: "Bacia dos Rios Uaçá, Curipi e Urukawá (Urucauá)",
      bioma: "Amazônia / Campos Inundáveis",
      descricao_etnoambiental: "Maior Terra Indígena do Amapá (TI Uaçá I e II), situada no Complexo Transfronteiriço do Oiapoque, com 6.105 habitantes segundo o Censo Demográfico IBGE 2022."
    }
  };

  let matched = null;
  for (const [key, val] of Object.entries(tiData)) {
    if (nameNorm.includes(key) || key.includes(nameNorm)) {
      matched = val;
      break;
    }
  }

  if (matched) {
    p.nome_oficial = matched.nome_oficial;
    p.terrai_nom = matched.nome_oficial;
    p.superficie_ha = matched.superficie_ha;
    p.superficie = matched.superficie_ha;
    p.superficie_ha_formatada = Number(matched.superficie_ha).toLocaleString('pt-BR') + " ha";
    p.populacao_estimada = matched.populacao_estimada;
    p.populacao_fonte = matched.populacao_fonte;
    p.etnia_nome = matched.etnia_nome;
    p.fase_ti = matched.fase_ti;
    p.decreto_homologacao = matched.decreto_homologacao;
    p.municipios_lista = matched.municipios_lista;
    p.uf_sigla = matched.uf_sigla;
    p.bacia_principal = matched.bacia_principal;
    p.bioma = matched.bioma;
    p.descricao_etnoambiental = matched.descricao_etnoambiental;
  } else {
    p.nome_oficial = cleanAccents(p.terrai_nom || "Terra Indígena");
    p.superficie_ha_formatada = p.superficie ? Number(p.superficie).toLocaleString('pt-BR') + " ha" : "N/D";
  }

  p.fonte_oficial = "FUNAI — Geoprocessamento e Mapas (com referência IBGE)";
  p.datum_oficial = "SIRGAS 2000 (EPSG: 4674)";
  return p;
};

/**
 * =============================================================================
 * [PT-BR] NORMALIZAÇÃO E TOPONÍMIA RIGOROSA DE ALDEIAS INDÍGENAS
 * [EN] INDIGENOUS VILLAGES TOPONYMY & OFFICIAL HEALTH BASE NORMALIZATION
 * =============================================================================
 */
window.enhanceAldeiaFeature = function(props, coords) {
  const p = { ...props };
  const cod = String(p.cod_aldeia || p.cod || "");

  const officialVillageNames = {
    "1860": "Aldeia Paraíso",
    "5270": "Aldeia Qkecekere",
    "157": "Aldeia Polo Kumarumã",
    "144": "Aldeia Polo Manga",
    "145": "Aldeia Polo Kumenê",
    "1806": "Aldeia Polo Mapuera",
    "1863": "Aldeia Kwanaramari",
    "1852": "Aldeia Bateria",
    "1801": "Aldeia Tamyuru",
    "1802": "Aldeia Ponkuru"
  };

  // [PT-BR] Correções factuais verificadas em fontes oficiais/acadêmicas (UNIFAP, ISA, Funasa/Sesai, ENAJUS)
  // [EN] Verified factual corrections from official/academic sources
  const verifiedVillageOverrides = {
    "144": {
      etnia_predominante: "Karipuna do Amapá",
      rio_proximo: "Rio Curipi",
      populacao_texto: "~980 hab. (ref. Funasa/Sesai, via UNIFAP)",
      descricao_detalhada: "Uma das maiores aldeias Karipuna do Oiapoque, situada à margem esquerda do Rio Curipi na TI Uaçá."
    },
    "145": {
      etnia_predominante: "Palikur",
      rio_proximo: "Rio Urucauá (Urukawá)",
      populacao_texto: "~958 a 1.400 hab. (estudos locais / UNIFAP)",
      descricao_detalhada: "Aldeia polo do povo Palikur na TI Uaçá, localizada na região do Rio Urukawá (Oiapoque/AP)."
    },
    "157": {
      etnia_predominante: "Galibi-Marworno / Karipuna",
      rio_proximo: "Rio Uaçá",
      populacao_texto: "~1.400 hab. (estimativa local)",
      descricao_detalhada: "Uma das maiores aldeias da TI Uaçá, referência comunitária e de saúde indígena no Rio Uaçá (Oiapoque/AP)."
    },
    "1806": {
      etnia_predominante: "Wai Wai",
      rio_proximo: "Rio Mapuera",
      populacao_texto: "~1.000 a 2.000 hab. (estudos acadêmicos / ENAJUS; ver nota da TI)",
      descricao_detalhada: "Grande Aldeia Mapuera, principal polo sociopolítico e de saúde indígena Wai Wai na bacia do Rio Mapuera."
    }
  };

  let rawName = officialVillageNames[cod] || p.nome_aldei || "Aldeia Indígena";
  if (cod === "1860") {
    rawName = "Aldeia Paraíso";
  } else if (cod === "5270") {
    rawName = "Aldeia Qkecekere";
  } else if (cod === "157") {
    rawName = "Aldeia Polo Kumarumã";
  } else if (cod === "1863") {
    rawName = "Aldeia Kwanaramari";
  }

  const lng = coords ? coords[0] : (p.coord_long ? parseFloat(p.coord_long) : null);
  const lat = coords ? coords[1] : (p.coord_lat ? parseFloat(p.coord_lat) : null);
  const ov = verifiedVillageOverrides[cod] || null;

  p.nome_formatado = rawName;
  p.nome_aldei = rawName;
  p.terra_indigena = cleanAccents(p.terra_indigena || (lat > 2.0 ? "TI Uaçá" : "TI Trombetas/Mapuera"));
  p.etnia_predominante = ov ? ov.etnia_predominante : cleanAccents(p.etnia_predominante || (lat > 2.0 ? "Galibi-Marworno / Karipuna / Palikur" : "Wai Wai / Kaxuyana"));
  p.nommunic = cleanAccents(p.nommunic || (lat > 2.0 ? "Oiapoque" : "Oriximiná"));
  p.nomuf = cleanAccents(p.nomuf || (lat > 2.0 ? "Amapá" : "Pará"));
  p.rio_proximo = ov ? ov.rio_proximo : cleanAccents(p.rio_proximo || (lat > 2.0 ? "Rio Uaçá" : "Rio Mapuera"));
  p.populacao_texto = ov ? ov.populacao_texto : "Não divulgada individualmente (ver TI)";
  p.populacao_estimada = ov ? p.populacao_estimada : "N/D";
  p.unidade_saude = cleanAccents(p.unidade_saude || "Atendimento Periódico EMSI (DSEI)");
  p.descricao_detalhada = ov ? ov.descricao_detalhada : cleanAccents(p.descricao_detalhada || "Comunidade indígena mapeada em base pública oficial (FUNAI).");

  p.datum_oficial = "SIRGAS 2000 (EPSG: 4674)";
  p.fonte_oficial = "FUNAI (localização aproximada)";
  p.aviso_sensibilidade = "Localização aproximada para fins informativos e educacionais • Sem dados pessoais de moradores • Fonte oficial: FUNAI";
  // [PT-BR] Minimização de precisão na exibição (dados de povos originários): 3 casas decimais (~110 m) e DMS sem segundos
  // [EN] Display precision minimization (Indigenous communities): 3 decimal places (~110 m) and DMS without seconds
  if (lng !== null && lat !== null) {
    p.coord_lat_deg = `≈ ${lat.toFixed(3)}°`;
    p.coord_long_deg = `≈ ${lng.toFixed(3)}°`;
    p.coord_lat_dms = toSIRGAS2000DMSApprox(lat, true);
    p.coord_long_dms = toSIRGAS2000DMSApprox(lng, false);
    p.utm_sirgas = getSIRGAS2000UTM(lng, lat);
  }

  return p;
};

/**
 * =============================================================================
 * [PT-BR] NORMALIZAÇÃO DE RECURSOS HÍDRICOS (ANA BHO)
 * [EN] WATER RESOURCES & RIVERS NORMALIZATION (ANA BHO)
 * =============================================================================
 */
window.enhanceMassaDaguaFeature = function(props) {
  const p = { ...props };
  const nomeRaw = cleanAccents(p.nmoriginal || "").trim();

  p.nome_formatado = nomeRaw ? nomeRaw : "Massa de Água / Curso Hídrico";
  p.tipo_formatado = cleanAccents(p.detipomda || "Curso d'Água Natural");
  p.dominio_formatado = cleanAccents(p.dedominio || "Domínio Público Federal / Estadual");
  p.municipio_formatado = cleanAccents(p.nmmun || "Calha Norte / Oiapoque");
  p.uf_formatada = cleanAccents(p.nmufe || "PA / AM / AP");

  if (p.nuareakm2) {
    const a = parseFloat(p.nuareakm2);
    p.area_km2_formatada = !isNaN(a) ? `${a.toFixed(2)} km²` : `${p.nuareakm2} km²`;
  } else {
    p.area_km2_formatada = "Sob medição";
  }

  if (p.nuperimkm) {
    const per = parseFloat(p.nuperimkm);
    p.perimetro_km_formatado = !isNaN(per) ? `${per.toFixed(2)} km` : `${p.nuperimkm} km`;
  }

  p.fonte_oficial = "ANA (BHO / Massas d'Água 2019)";
  p.datum_oficial = "SIRGAS 2000 (EPSG: 4674)";
  return p;
};

/**
 * =============================================================================
 * [PT-BR] NORMALIZAÇÃO DE TRECHOS DE DRENAGEM (ANA BHO 6)
 * [EN] DRAINAGE REACHES NORMALIZATION (ANA BHO 6)
 * =============================================================================
 */
window.enhanceTrechoDrenagemFeature = function(props) {
  const p = { ...props };
  const nomeRaw = cleanAccents(p.nooriginal || p.noriocomp || "").trim();
  p.nome_formatado = nomeRaw ? nomeRaw : "Trecho de drenagem";
  p.tipo_formatado = p.nuordemcda ? `Trecho BHO 6 • Ordem ${p.nuordemcda}` : "Trecho BHO 6";
  if (p.ntrechos && p.ntrechos > 1) p.tipo_formatado += ` • ${p.ntrechos} trechos`;
  p.dominio_formatado = cleanAccents(p.dedominial || "Domínio Público");
  if (p.nucomptrec) {
    const c = parseFloat(p.nucomptrec);
    p.comprimento_km_formatado = !isNaN(c) ? `${c.toFixed(2)} km` : `${p.nucomptrec} km`;
  } else {
    p.comprimento_km_formatado = "-";
  }
  p.fonte_oficial = "ANA (BHO 6, versão 2022-10-11)";
  p.datum_oficial = "SIRGAS 2000 (EPSG: 4674)";
  return p;
};

window.ETNO_KNOWLEDGE_BASE = ETNO_KNOWLEDGE_BASE;
