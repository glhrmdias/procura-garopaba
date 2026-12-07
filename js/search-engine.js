// Motor de busca semântica + busca em tempo real em Garopaba (OpenStreetMap Overpass & Nominatim)
(function () {
  const GAROPABA_CENTER = { lat: -28.0235, lon: -48.6135 };
  const SEARCH_RADIUS_M = 13000; // Cobre Centro, Ferrugem, Silveira, Siriú, Gamboa, Ouvidor, Campo Duna

  // Regras específicas (têm prioridade e NÃO disparam regras genéricas)
  const SPECIFIC_RULES = [
    {
      id: "pizza",
      triggers: ["pizza", "pizzaria", "pizzarias", "pizzas", "forneria", "napolitana"],
      keywords: ["pizza", "pizzaria", "pizzeria", "forneria", "napolitana", "forno a lenha", "rodizio de pizza"],
      osmNamePattern: "pizza|pizzeria|forneria",
      osmCuisinePattern: "pizza"
    },
    {
      id: "sushi",
      triggers: ["sushi", "japones", "japonês", "japonesa", "temaki", "sashimi", "oriental"],
      keywords: ["sushi", "temaki", "sashimi", "japonesa", "japonês", "oriental"],
      osmNamePattern: "sushi|temaki|japon",
      osmCuisinePattern: "japanese|sushi"
    },
    {
      id: "burger",
      triggers: ["hamburguer", "hambúrguer", "hamburgueria", "burger", "xis", "x-salada", "smash"],
      keywords: ["hambúrguer", "hamburguer", "burger", "hamburgueria", "artesanal", "alaminuta"],
      osmNamePattern: "burger|hamburgu|xis",
      osmCuisinePattern: "burger"
    },
    {
      id: "acai_sorvete",
      triggers: ["acai", "açaí", "sorvete", "sorveteria", "gelato", "picole", "picolé"],
      keywords: ["açaí", "acai", "sorvete", "sorveteria", "gelato"],
      osmNamePattern: "acai|açaí|sorvet|gelato",
      osmAmenities: ["ice_cream"]
    },
    {
      id: "cafe_padaria",
      triggers: ["cafe", "café", "cafeteria", "padaria", "pao", "pão", "croissant", "brunch", "cha", "chá", "doceria", "bolo"],
      keywords: ["café", "cafeteria", "padaria", "pães", "croissant", "brunch", "chá", "doceria", "bolos", "torrefação"],
      osmAmenities: ["cafe"],
      osmShops: ["bakery", "pastry", "confectionery"]
    },
    {
      id: "farmacia",
      triggers: ["farmacia", "farmácia", "remedio", "remédio", "medicamento", "drogaria", "manipulacao", "manipulação"],
      keywords: ["farmácia", "drogaria", "medicamento", "manipulação", "genéricos", "vacinas"],
      osmAmenities: ["pharmacy"]
    },
    {
      id: "veterinario_pet",
      triggers: ["veterinario", "veterinário", "petshop", "pet shop", "pet"],
      keywords: ["pet friendly", "veterinário", "pet shop"],
      osmAmenities: ["veterinary"],
      osmShops: ["pet"]
    },
    {
      id: "eletrico",
      triggers: ["carro eletrico", "carro elétrico", "carregador", "recarga", "eletroposto", "ev"],
      keywords: ["carro elétrico", "carregamento", "recarga"],
      osmAmenities: ["charging_station"]
    },
    {
      id: "dentista",
      triggers: ["dentista", "odonto", "odontologia", "dente", "canal", "siso", "ortodontia"],
      keywords: ["dentista", "odontológica", "odontologia", "dente"],
      osmAmenities: ["dentist"]
    },
    {
      id: "mecanica_bateria",
      triggers: ["mecanica", "mecânica", "oficina", "borracharia", "bateria", "guincho", "pneu", "pneus", "auto eletrica", "auto elétrica", "alinhamento"],
      keywords: ["mecânica", "oficina", "bateria", "pneus", "auto socorro", "alinhamento"],
      osmShops: ["car_repair", "tyres"]
    },
    {
      id: "academia",
      triggers: ["academia", "crossfit", "musculacao", "musculação", "treino", "funcional", "pilates", "fitness"],
      keywords: ["academia", "crossfit", "musculação", "funcional", "treinamento"],
      osmLeisure: ["fitness_centre", "sports_centre"]
    },
    {
      id: "bar",
      triggers: ["bar", "bares", "pub", "chopp", "chope", "cerveja", "drink", "drinks", "drinques", "balada", "musica ao vivo", "música ao vivo"],
      keywords: ["bar", "pub", "drinques", "chope", "cerveja", "música ao vivo"],
      osmAmenities: ["bar", "pub", "nightclub"]
    },
    {
      id: "banco",
      triggers: ["banco", "caixa", "dinheiro", "atm", "saque", "loterica", "lotérica"],
      keywords: ["banco", "caixa eletrônico", "agência"],
      osmAmenities: ["bank", "atm"]
    },
    {
      id: "surf",
      triggers: ["surf", "prancha", "aula de surf", "escola de surf"],
      keywords: ["surf", "aulas", "prancha"],
      osmNamePattern: "surf"
    },
    {
      id: "barbearia",
      triggers: ["barbeiro", "barbearia", "barber", "cabeleireiro", "cabeleireira", "salao de beleza", "salão de beleza", "corte de cabelo", "barba"],
      keywords: ["barbearia", "barbeiro", "cabeleireiro", "salão de beleza", "barba", "corte"],
      osmShops: ["hairdresser", "beauty", "barber"],
      osmNamePattern: "barbear|barber|cabeleireir|hair"
    },
    {
      id: "construcao",
      triggers: ["construcao", "construção", "material de construcao", "materiais de construcao", "ferragem", "ferragens", "ferramenta", "ferramentas", "madeira", "madeireira", "tinta", "tintas", "eletrica", "elétrica", "hidraulica", "hidráulica", "cimento", "pisos", "reforma"],
      keywords: ["construção", "ferragens", "elétrica", "hidráulica", "ferramentas", "tintas", "materiais"],
      osmShops: ["hardware", "doityourself", "building_materials", "paint", "trade", "electrical"],
      osmNamePattern: "constru|ferrag|madeir|tinta|eletric|hidraul|materiais"
    },
    {
      id: "floricultura",
      triggers: ["floricultura", "flor", "flores", "buque", "buquê", "jardinagem", "paisagismo", "planta", "plantas", "mudas", "orquidea", "orquídea"],
      keywords: ["floricultura", "flores", "jardinagem", "paisagismo", "buquês", "plantas"],
      osmShops: ["florist", "garden_centre"],
      osmNamePattern: "flor|floricult|jardin|garden|plantas|viveiro"
    },
    {
      id: "lavanderia",
      triggers: ["lavanderia", "lavar roupa", "tinturaria"],
      keywords: ["lavanderia", "lavar roupa"],
      osmShops: ["laundry", "dry_cleaning"],
      osmNamePattern: "lavand"
    },
    {
      id: "chaveiro",
      triggers: ["chaveiro", "chave", "copia de chave", "cópia de chave"],
      keywords: ["chaveiro", "chaves"],
      osmShops: ["locksmith"],
      osmNamePattern: "chaveir"
    },
    {
      id: "otica",
      triggers: ["otica", "ótica", "oculos", "óculos", "lente", "lentes"],
      keywords: ["ótica", "óculos", "lentes"],
      osmShops: ["optician"],
      osmNamePattern: "otica|ótica|oculos|óculos"
    },
    {
      id: "papelaria",
      triggers: ["papelaria", "livraria", "livro", "livros", "material escolar"],
      keywords: ["papelaria", "livraria", "livros"],
      osmShops: ["stationery", "books"],
      osmNamePattern: "papelaria|livraria"
    },
    {
      id: "bicicletaria",
      triggers: ["bicicleta", "bicicletas", "bicicletaria", "bike"],
      keywords: ["bicicleta", "bike", "bicicletaria"],
      osmShops: ["bicycle"],
      osmNamePattern: "bike|biciclet"
    },
    {
      id: "calcados",
      triggers: ["sapato", "sapatos", "calcado", "calcados", "calçado", "calçados", "tenis", "tênis", "sandalia", "sandália", "sandalias", "sandálias", "chinelo", "chinelos", "bota", "botas", "sapataria"],
      keywords: ["sapato", "sapatos", "calçado", "calçados", "tênis", "sandália", "sandálias", "botas", "chinelos", "shoes"],
      osmShops: ["shoes"],
      osmNamePattern: "sapato|calcad|calçad|shoes|tenis|sandal"
    },
    {
      id: "moda_praia",
      triggers: ["roupa", "roupas", "loja de roupa", "camiseta", "camisetas", "blusa", "bermuda", "short", "vestido", "biquini", "biquíni", "moda"],
      keywords: ["roupas", "camisetas", "moda", "biquíni"],
      osmShops: ["clothes", "boutique"]
    },
    {
      id: "eletrodomesticos",
      triggers: ["eletrodomestico", "eletrodoméstico", "eletrodomesticos", "eletrodomésticos", "geladeira", "fogao", "fogão", "microondas", "maquina de lavar", "tv", "televisao", "eletronico", "eletrônico", "eletronicos", "celular", "ar condicionado", "ventilador"],
      keywords: ["eletrodoméstico", "eletrônicos", "celular", "geladeira", "tv"],
      osmShops: ["electronics", "appliance", "department_store", "mobile_phone"],
      osmNamePattern: "colombo|koerich|magalu|schumann|eletro|celular"
    },
    {
      id: "tatuagem",
      triggers: ["tatuagem", "tattoo", "piercing", "estudio de tatuagem"],
      keywords: ["tatuagem", "tattoo", "piercing"],
      osmShops: ["tattoo"],
      osmNamePattern: "tattoo|tatuag"
    }
  ];

  // Stop-words removidas antes da busca para evitar falsos positivos (ex: "perto", "melhor")
  const STOP_WORDS = new Set([
    "de", "da", "do", "das", "dos", "em", "na", "no", "nas", "nos",
    "para", "pra", "com", "sem", "por", "um", "uma", "uns", "umas",
    "o", "a", "os", "as", "e", "ou", "que", "onde", "tem", "qual",
    "perto", "proximo", "próximo", "melhor", "melhores", "bom", "boa",
    "garopaba", "sc", "cidade", "aqui", "agora", "de", "en", "la", "el",
    "the", "in", "at", "near", "best", "for"
  ]);

  // Regras amplas (usadas quando nenhuma regra específica corresponde)
  const BROAD_RULES = [
    {
      id: "lanche",
      triggers: ["lanche", "lanches", "lanchonete", "lanchonetes", "snack", "salgado", "pastel", "crepe", "cachorro quente", "hot dog"],
      keywords: ["lanche", "lanchonete", "hambúrguer", "crepe", "salgado", "pastel", "cachorro-quente", "sanduíche", "café", "padaria", "açaí"],
      osmAmenities: ["fast_food", "cafe", "ice_cream"],
      osmShops: ["bakery", "pastry"]
    },
    {
      id: "saude",
      triggers: ["saude", "saúde", "medico", "médico", "hospital", "clinica", "clínica", "upa", "ubs", "posto de saude", "posto de saúde", "emergencia", "emergência", "pronto atendimento", "ambulancia", "ambulância", "laboratorio", "laboratório"],
      keywords: ["saúde", "médico", "pronto atendimento", "upa", "ubs", "farmácia", "medicamento", "urgência", "bombeiros", "dentista", "clínica"],
      osmAmenities: ["hospital", "clinic", "doctors", "dentist", "pharmacy"]
    },
    {
      id: "restaurante",
      triggers: ["comer", "almoco", "almoço", "jantar", "restaurante", "restaurantes", "frutos do mar", "peixe", "camarao", "camarão", "carne", "churrasco", "parrilla", "comida"],
      keywords: ["restaurante", "frutos do mar", "pescados", "parrilla", "carnes", "caseira", "açoriana", "gourmet", "almoço", "jantar"],
      osmAmenities: ["restaurant", "food_court"]
    },
    {
      id: "hospedagem",
      triggers: ["dormir", "hotel", "hoteis", "hotéis", "pousada", "pousadas", "hospedagem", "hostel", "chale", "chalé", "resort", "camping"],
      keywords: ["hotel", "pousada", "hospedagem", "chalé", "apart-hotel", "café da manhã"],
      osmTourism: ["hotel", "guest_house", "hostel", "motel", "chalet", "camp_site", "apartment"]
    },
    {
      id: "mercado",
      triggers: ["mercado", "supermercado", "supermercados", "compras", "atacado", "atacadista", "acougue", "açougue", "hortifruti", "emporio", "empório"],
      keywords: ["supermercado", "mercado", "atacadista", "empório", "hortifruti", "açougue"],
      osmShops: ["supermarket", "convenience", "greengrocer", "butcher", "wine", "deli"]
    },
    {
      id: "posto",
      triggers: ["gasolina", "posto", "postos", "combustivel", "combustível", "etanol", "diesel", "abastecer"],
      keywords: ["posto", "combustível", "conveniência", "calibrador", "lava-jato"],
      osmAmenities: ["fuel", "charging_station", "car_wash"]
    },
    {
      id: "praia",
      triggers: ["praia", "praias", "mar", "dunas", "trilha", "turismo", "passeio", "mirante", "por do sol", "pôr do sol"],
      keywords: ["praia", "dunas", "surf", "trilha", "sandboard", "beira-mar"],
      osmNatural: ["beach", "dune"],
      osmTourism: ["viewpoint", "attraction"]
    }
  ];

  const cache = new Map();

  function normalizeText(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function hasWholeWord(text, term) {
    if (!text || !term) return false;
    return new RegExp(`(?:^|[^a-z0-9])${escapeRegex(term)}(?:$|[^a-z0-9])`).test(text);
  }

  function matchRule(rule, cleanNorm) {
    return rule.triggers.some((trig) => {
      const nt = normalizeText(trig);
      if (cleanNorm === nt) return true;
      if (hasWholeWord(cleanNorm, nt)) return true;
      if (cleanNorm.length >= 4 && nt.startsWith(cleanNorm) && !cleanNorm.includes(" ")) return true;
      return false;
    });
  }

  function expandQuery(rawQuery) {
    const norm = normalizeText(rawQuery);
    let meaningfulWords = norm
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
    const genericContainers = new Set(["loja", "lojas", "casa", "casas", "centro", "clinica", "clínica"]);
    const specificWords = meaningfulWords.filter((w) => !genericContainers.has(w));
    if (specificWords.length > 0) meaningfulWords = specificWords;
    const cleanNorm = meaningfulWords.join(" ") || norm;
    const terms = new Set(meaningfulWords.length ? meaningfulWords : [norm]);

    const osmFilters = {
      amenities: new Set(),
      shops: new Set(),
      tourism: new Set(),
      natural: new Set(),
      leisure: new Set(),
      namePatterns: [],
      cuisinePatterns: []
    };

    const matchedSpecific = SPECIFIC_RULES.filter((r) => matchRule(r, cleanNorm));
    const rulesToApply =
      matchedSpecific.length > 0 ? matchedSpecific : BROAD_RULES.filter((r) => matchRule(r, cleanNorm));

    rulesToApply.forEach((rule) => {
      rule.keywords.forEach((kw) => terms.add(normalizeText(kw)));
      (rule.osmAmenities || []).forEach((a) => osmFilters.amenities.add(a));
      (rule.osmShops || []).forEach((s) => osmFilters.shops.add(s));
      (rule.osmTourism || []).forEach((t) => osmFilters.tourism.add(t));
      (rule.osmNatural || []).forEach((n) => osmFilters.natural.add(n));
      (rule.osmLeisure || []).forEach((l) => osmFilters.leisure.add(l));
      if (rule.osmNamePattern) osmFilters.namePatterns.push(rule.osmNamePattern);
      if (rule.osmCuisinePattern) osmFilters.cuisinePatterns.push(rule.osmCuisinePattern);
    });

    return {
      raw: rawQuery.trim(),
      norm: cleanNorm,
      isSpecific: matchedSpecific.length > 0,
      hasSemanticRule: rulesToApply.length > 0,
      terms: [...terms],
      osmFilters
    };
  }

  function scoreLocalPlace(place, expanded) {
    if (!expanded.norm) return 1;
    const nameNorm = normalizeText(place.name);
    const descNorm = normalizeText(place.description);
    const tagsNorm = normalizeText((place.tags || []).join(" "));
    const catNorm = normalizeText(place.category);
    const addrNorm = normalizeText(`${place.neighborhood} ${place.address}`);

    let score = 0;
    if (hasWholeWord(nameNorm, expanded.norm) || (expanded.norm.length >= 4 && nameNorm.includes(expanded.norm))) score += 20;
    if (hasWholeWord(tagsNorm, expanded.norm)) score += 14;
    if (hasWholeWord(descNorm, expanded.norm)) score += 8;
    if (hasWholeWord(addrNorm, expanded.norm)) score += 6;
    if (hasWholeWord(catNorm, expanded.norm)) score += 5;

    expanded.terms.forEach((term) => {
      const stem = term.length >= 5 && term.endsWith("s") ? term.slice(0, -1) : null;
      if (hasWholeWord(nameNorm, term) || (term.length >= 5 && nameNorm.includes(term)) || (stem && hasWholeWord(nameNorm, stem))) score += 6;
      else if (hasWholeWord(tagsNorm, term) || (term.length >= 5 && tagsNorm.includes(term)) || (stem && hasWholeWord(tagsNorm, stem))) score += 4;
      else if (hasWholeWord(descNorm, term) || (stem && hasWholeWord(descNorm, stem))) score += 2;
      else if (hasWholeWord(catNorm, term)) score += 1;
    });

    return score;
  }

  function mapOsmTagsToCategory(tags) {
    const a = tags.amenity || "";
    const s = tags.shop || "";
    const t = tags.tourism || "";
    const n = tags.natural || "";

    if (["pharmacy"].includes(a)) return "farmacias";
    if (["hospital", "clinic", "doctors", "dentist"].includes(a)) return "saude";
    if (["fast_food", "cafe", "ice_cream"].includes(a) || ["bakery", "pastry", "confectionery"].includes(s)) return "lanchonetes";
    if (["bar", "pub", "nightclub"].includes(a)) return "bares";
    if (["restaurant", "food_court"].includes(a)) return "restaurantes";
    if (["hotel", "guest_house", "hostel", "motel", "chalet", "camp_site", "apartment"].includes(t)) return "hoteis";
    if (["supermarket", "convenience", "greengrocer", "butcher", "wine", "beverages", "deli"].includes(s)) return "supermercados";
    if (["fuel", "charging_station", "car_wash"].includes(a)) return "postos";
    if (["beach", "dune", "peak"].includes(n) || ["viewpoint", "attraction", "information"].includes(t)) return "praias";
    return "servicos";
  }

  function formatOsmPlace(el, fallbackCategory) {
    const tags = el.tags || {};
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    const name = tags.name || tags["name:pt"];
    if (!name || !lat || !lon) return null;

    const street = [tags["addr:street"], tags["addr:housenumber"]].filter(Boolean).join(", ");
    const suburb = tags["addr:suburb"] || tags["addr:neighbourhood"] || "Garopaba";
    const address = street ? `${street} - ${suburb}, Garopaba - SC` : `${suburb}, Garopaba - SC`;

    const phone = tags.phone || tags["contact:phone"] || tags["contact:whatsapp"] || "";
    const website = tags.website || tags["contact:website"] || "";
    const is24h = tags.opening_hours === "24/7";

    const extraTags = ["Tempo real"];
    if (tags.cuisine) extraTags.push(tags.cuisine.split(";")[0].replace(/_/g, " "));
    if (tags.outdoor_seating === "yes") extraTags.push("Mesas externas");
    if (tags.wheelchair === "yes") extraTags.push("Acessível");
    if (tags.internet_access === "wlan" || tags.internet_access === "yes") extraTags.push("Wi-Fi");

    return {
      id: `osm-${el.type}-${el.id}`,
      name,
      category: fallbackCategory || mapOsmTagsToCategory(tags),
      neighborhood: suburb,
      address,
      phone,
      rating: null,
      reviews: 0,
      price: "",
      description:
        tags.description ||
        `${tags.amenity || tags.shop || tags.tourism || "Local"} em ${suburb}, Garopaba. Encontrado em tempo real via mapa da cidade.`,
      tags: extraTags,
      mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name + " Garopaba SC")}`,
      website,
      is24h,
      isLiveResult: true,
      hoursText: tags.opening_hours || null,
      hours: null
    };
  }

  async function queryOverpass(expanded) {
    const { amenities, shops, tourism, natural, leisure, namePatterns, cuisinePatterns } = expanded.osmFilters;
    const clauses = [];
    const around = `(around:${SEARCH_RADIUS_M},${GAROPABA_CENTER.lat},${GAROPABA_CENTER.lon})`;

    namePatterns.forEach((rx) => {
      clauses.push(`nwr["name"~"${rx}",i]${around};`);
    });
    cuisinePatterns.forEach((rx) => {
      clauses.push(`nwr["cuisine"~"${rx}",i]["name"]${around};`);
    });

    if (amenities.size) {
      const rx = [...amenities].join("|");
      clauses.push(`nwr["amenity"~"^(${rx})$"]["name"]${around};`);
    }
    if (shops.size) {
      const rx = [...shops].join("|");
      clauses.push(`nwr["shop"~"^(${rx})$"]["name"]${around};`);
    }
    if (tourism.size) {
      const rx = [...tourism].join("|");
      clauses.push(`nwr["tourism"~"^(${rx})$"]["name"]${around};`);
    }
    if (natural.size) {
      const rx = [...natural].join("|");
      clauses.push(`nwr["natural"~"^(${rx})$"]["name"]${around};`);
    }
    if (leisure && leisure.size) {
      const rx = [...leisure].join("|");
      clauses.push(`nwr["leisure"~"^(${rx})$"]["name"]${around};`);
    }

    if (clauses.length === 0 && expanded.raw.length >= 2) {
      const safe = expanded.raw.replace(/["\\]/g, "");
      clauses.push(`nwr["name"~"${safe}",i]${around};`);
      clauses.push(`nwr["cuisine"~"${safe}",i]["name"]${around};`);
    }

    if (clauses.length === 0) return [];

    const ql = `[out:json][timeout:12];(${clauses.join("")});out center 50;`;
    const mirrors = [
      "https://overpass-api.de/api/interpreter",
      "https://overpass.kumi.systems/api/interpreter"
    ];

    for (const endpoint of mirrors) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
          body: `data=${encodeURIComponent(ql)}`
        });
        if (!res.ok) continue;
        const data = await res.json();
        return (data.elements || []).map((el) => formatOsmPlace(el)).filter(Boolean);
      } catch (_) {}
    }
    return [];
  }

  async function queryNominatim(rawQuery) {
    const url =
      `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=10` +
      `&countrycodes=br&viewbox=-48.75,-27.92,-48.55,-28.16&bounded=1` +
      `&q=${encodeURIComponent(rawQuery + " Garopaba")}`;

    const res = await fetch(url, {
      headers: { Accept: "application/json" }
    });
    if (!res.ok) throw new Error("Nominatim error");
    const items = await res.json();

    return items
      .filter((item) => item.name && item.lat && item.lon)
      .map((item) => {
        const addr = item.address || {};
        const suburb = addr.suburb || addr.neighbourhood || addr.city_district || "Garopaba";
        const road = [addr.road, addr.house_number].filter(Boolean).join(", ");
        return {
          id: `nom-${item.place_id}`,
          name: item.name,
          category: mapOsmTagsToCategory({ [item.class]: item.type }),
          neighborhood: suburb,
          address: road ? `${road} - ${suburb}, Garopaba - SC` : `${suburb}, Garopaba - SC`,
          phone: "",
          rating: null,
          reviews: 0,
          price: "",
          description: `${item.type ? item.type.replace(/_/g, " ") : "Local"} em ${suburb}, Garopaba. Resultado em tempo real.`,
          tags: ["Tempo real", item.type ? item.type.replace(/_/g, " ") : "Garopaba"],
          mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.name + " Garopaba SC")}`,
          website: "",
          is24h: false,
          isLiveResult: true,
          hours: null
        };
      });
  }

  function isLiveItemRelevant(item, expanded) {
    if (expanded.hasSemanticRule && (item.id.startsWith("osm-") || !expanded.isSpecific)) {
      return true;
    }
    const text = normalizeText(`${item.name} ${item.description} ${(item.tags || []).join(" ")}`);
    return expanded.terms.some((term) => hasWholeWord(text, term) || (term.length >= 5 && text.includes(term)));
  }

  function dedupeKey(name) {
    return (
      normalizeText(name)
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\b(garopaba|sc|ltda|me|epp|restaurante|pizzaria|barbearia|farmacia|clinica|loja|supermercado|mercado|hotel|pousada)\b/g, "")
        .replace(/\s+/g, " ")
        .trim() || normalizeText(name)
    );
  }

  async function tryBackendSearch(rawQuery) {
    if (typeof window === "undefined") return null;
    const base = window.location.protocol === "file:" ? "http://localhost:3000" : "";
    try {
      const res = await fetch(`${base}/api/search?q=${encodeURIComponent(rawQuery)}`);
      if (!res.ok) return null;
      const data = await res.json();
      return Array.isArray(data.results) ? data.results : null;
    } catch (_) {
      return null;
    }
  }

  async function searchLiveCity(rawQuery) {
    const expanded = expandQuery(rawQuery);
    if (!expanded.norm || expanded.norm.length < 2) return [];

    if (cache.has(expanded.norm)) {
      return cache.get(expanded.norm);
    }

    const [backendRes, overpassRes, nominatimRes] = await Promise.allSettled([
      tryBackendSearch(expanded.raw),
      queryOverpass(expanded),
      queryNominatim(expanded.raw)
    ]);

    const combined = [];
    if (backendRes.status === "fulfilled" && Array.isArray(backendRes.value)) {
      combined.push(...backendRes.value);
    }
    if (overpassRes.status === "fulfilled") combined.push(...overpassRes.value);
    if (nominatimRes.status === "fulfilled") combined.push(...nominatimRes.value);

    // Deduplica por nome exato e chave normalizada sem prefixos genéricos
    const seen = new Set();
    const unique = [];
    combined.forEach((item) => {
      if (item.source !== "google" && item.source !== "web" && !isLiveItemRelevant(item, expanded)) return;
      const k1 = normalizeText(item.name);
      const k2 = dedupeKey(item.name);
      if (seen.has(k1) || (k2.length >= 4 && seen.has(k2))) return;
      seen.add(k1);
      if (k2.length >= 4) seen.add(k2);
      unique.push(item);
    });

    cache.set(expanded.norm, unique);
    return unique;
  }

  function getExternalLinks(q) {
    const encoded = encodeURIComponent(q + " Garopaba SC");
    const encodedShort = encodeURIComponent(q + " Garopaba");
    return [
      { label: "Google", url: "https://www.google.com/search?q=" + encoded },
      { label: "Google Maps", url: "https://www.google.com/maps/search/" + encoded },
      { label: "TripAdvisor", url: "https://www.tripadvisor.com.br/Search?q=" + encodedShort }
    ];
  }

  window.GAROPABA_SEARCH = {
    normalizeText,
    dedupeKey,
    expandQuery,
    scoreLocalPlace,
    searchLiveCity,
    getExternalLinks
  };
})();
