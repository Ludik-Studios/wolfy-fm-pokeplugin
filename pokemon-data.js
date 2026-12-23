(function initWolfyPokemonData() {
    const SPECIES_CACHE_KEY = "wolfy_pk_species_index_v1";
    let speciesMemoryCache = null;
    let speciesPromise = null;

    const SCRIPT_BASE_URL = (() => {
        try {
            const src = document.currentScript?.src || "";
            if (src) return src.replace(/[^/?#]+([?#].*)?$/, "");
        } catch { }
        return "http://localhost:5123/plugins/pokemon/";
    })();

    const PALDEA_GYMS = [
        { id: "bug_p",    name: "Bicho",     img: "paldea/gyms/1.png", color: "#94d82d", accent: "#5c940d", shape: "hex" },
        { id: "grass_p",  name: "Planta",    img: "paldea/gyms/2.png", color: "#40c057", accent: "#2b8a3e", shape: "flower" },
        { id: "elec_p",   name: "Eléctrico", img: "paldea/gyms/3.png", color: "#ffd43b", accent: "#e67700", shape: "bolt" },
        { id: "water_p",  name: "Agua",      img: "paldea/gyms/4.png", color: "#339af0", accent: "#1971c2", shape: "drop" },
        { id: "normal_p", name: "Normal",    img: "paldea/gyms/5.png", color: "#ced4da", accent: "#495057", shape: "diamond" },
        { id: "ghost_p",  name: "Fantasma",  img: "paldea/gyms/6.png", color: "#9775fa", accent: "#5f3dc4", shape: "crescent" },
        { id: "psy_p",    name: "Psíquico",  img: "paldea/gyms/7.png", color: "#f783ac", accent: "#ae3ec9", shape: "ring" },
        { id: "ice_p",    name: "Hielo",     img: "paldea/gyms/8.png", color: "#66d9e8", accent: "#0b7285", shape: "crystal" }
    ];

    const PALDEA_TITANS = [
        { id: "titan_rock",   name: "Roca",   img: "paldea/titans/1.png", color: "#c2956e", accent: "#7f4f24", shape: "octagon" },
        { id: "titan_flying", name: "Cielo",  img: "paldea/titans/2.png", color: "#74c0fc", accent: "#1971c2", shape: "wing" },
        { id: "titan_steel",  name: "Acero",  img: "paldea/titans/3.png", color: "#adb5bd", accent: "#495057", shape: "shield" },
        { id: "titan_ground", name: "Tierra", img: "paldea/titans/4.png", color: "#d9480f", accent: "#8d5524", shape: "prism" },
        { id: "titan_dragon", name: "Dragón", img: "paldea/titans/5.png", color: "#5c7cfa", accent: "#f03e3e", shape: "dragon" }
    ];

    const PALDEA_STAR = [
        { id: "star_dark",     name: "Siniestro", img: "paldea/star/1.png", color: "#495057", accent: "#e64980", shape: "crescent" },
        { id: "star_fire",     name: "Fuego",     img: "paldea/star/2.png", color: "#ff595e", accent: "#ff922b", shape: "flame" },
        { id: "star_poison",   name: "Veneno",    img: "paldea/star/3.png", color: "#ae3ec9", accent: "#5f3dc4", shape: "drop" },
        { id: "star_fairy",    name: "Hada",      img: "paldea/star/4.png", color: "#f783ac", accent: "#d6336c", shape: "heart" },
        { id: "star_fighting", name: "Lucha",     img: "paldea/star/5.png", color: "#f08c00", accent: "#a61e4d", shape: "star8" }
    ];

    const GAMES = [
        {
            id: "kanto",
            name: "Kanto (Rojo / Azul / Amarillo / FRLG)",
            region: "Kanto",
            badges: [
                { id: "boulder", name: "Roca",     img: "kanto/1.png", color: "#a8a77a", accent: "#6d6c4e", shape: "octagon" },
                { id: "cascade", name: "Cascada",  img: "kanto/2.png", color: "#52b6f5", accent: "#1c6ca8", shape: "drop" },
                { id: "thunder", name: "Trueno",   img: "kanto/3.png", color: "#f7d02c", accent: "#d97706", shape: "star8" },
                { id: "rainbow", name: "Arcoíris", img: "kanto/4.png", color: "#52c41a", accent: "#ff4d6d", shape: "flower" },
                { id: "soul",    name: "Alma",     img: "kanto/5.png", color: "#f06595", accent: "#9c36b5", shape: "heart" },
                { id: "marsh",   name: "Pantano",  img: "kanto/6.png", color: "#ffd43b", accent: "#ae3ec9", shape: "ring" },
                { id: "volcano", name: "Volcán",   img: "kanto/7.png", color: "#ff595e", accent: "#ffca3a", shape: "flame" },
                { id: "earth",   name: "Tierra",   img: "kanto/8.png", color: "#40c057", accent: "#8d5524", shape: "leaf" }
            ]
        },
        {
            id: "johto",
            name: "Johto (Oro / Plata / Cristal / HGSS)",
            region: "Johto",
            badges: [
                { id: "zephyr",  name: "Céfiro",   img: "johto/1.png", color: "#74c0fc", accent: "#1971c2", shape: "wing" },
                { id: "hive",    name: "Colmena",  img: "johto/2.png", color: "#fcc419", accent: "#7c4d00", shape: "hex" },
                { id: "plain",   name: "Planicie", img: "johto/3.png", color: "#ff8787", accent: "#e9ecef", shape: "diamond" },
                { id: "fog",     name: "Niebla",   img: "johto/4.png", color: "#b197fc", accent: "#5f3dc4", shape: "crescent" },
                { id: "storm",   name: "Tormenta", img: "johto/5.png", color: "#ff922b", accent: "#c92a2a", shape: "shield" },
                { id: "mineral", name: "Mineral",  img: "johto/6.png", color: "#ced4da", accent: "#495057", shape: "prism" },
                { id: "glacier", name: "Glaciar",  img: "johto/7.png", color: "#66d9e8", accent: "#0b7285", shape: "crystal" },
                { id: "rising",  name: "Dragón",   img: "johto/8.png", color: "#4dabf7", accent: "#f03e3e", shape: "dragon" }
            ]
        },
        {
            id: "hoenn",
            name: "Hoenn (Rubí / Zafiro / Esmeralda / ROZA)",
            region: "Hoenn",
            badges: [
                { id: "stone",   name: "Piedra",     img: "hoenn/1.png", color: "#c2956e", accent: "#7f4f24", shape: "octagon" },
                { id: "knuckle", name: "Puño",       img: "hoenn/2.png", color: "#f08c00", accent: "#a61e4d", shape: "shield" },
                { id: "dynamo",  name: "Dínamo",     img: "hoenn/3.png", color: "#ffd43b", accent: "#1864ab", shape: "bolt" },
                { id: "heat",    name: "Calor",      img: "hoenn/4.png", color: "#ff595e", accent: "#ff922b", shape: "flame" },
                { id: "balance", name: "Equilibrio", img: "hoenn/5.png", color: "#f8f9fa", accent: "#3b82f6", shape: "diamond" },
                { id: "feather", name: "Pluma",      img: "hoenn/6.png", color: "#a5d8ff", accent: "#f06595", shape: "wing" },
                { id: "mind",    name: "Mente",      img: "hoenn/7.png", color: "#da77f2", accent: "#ff6b6b", shape: "heart" },
                { id: "rain",    name: "Lluvia",     img: "hoenn/8.png", color: "#38d9a9", accent: "#1c7ed6", shape: "drop" }
            ]
        },
        {
            id: "sinnoh",
            name: "Sinnoh (Diamante / Perla / Platino / DBPR)",
            region: "Sinnoh",
            badges: [
                { id: "coal",   name: "Carbón",    img: "sinnoh/1.png", color: "#868e96", accent: "#343a40", shape: "hex" },
                { id: "forest", name: "Bosque",    img: "sinnoh/2.png", color: "#51cf66", accent: "#2b8a3e", shape: "leaf" },
                { id: "cobble", name: "Adoquín",   img: "sinnoh/3.png", color: "#ff8787", accent: "#c92a2a", shape: "prism" },
                { id: "fen",    name: "Ciénaga",   img: "sinnoh/4.png", color: "#339af0", accent: "#1864ab", shape: "drop" },
                { id: "relic",  name: "Reliquia",  img: "sinnoh/5.png", color: "#cc5de8", accent: "#5f3dc4", shape: "crescent" },
                { id: "mine",   name: "Mina",      img: "sinnoh/6.png", color: "#adb5bd", accent: "#495057", shape: "shield" },
                { id: "icicle", name: "Carámbano", img: "sinnoh/7.png", color: "#99e9f2", accent: "#1098ad", shape: "crystal" },
                { id: "beacon", name: "Faro",      img: "sinnoh/8.png", color: "#ffe066", accent: "#f08c00", shape: "star8" }
            ]
        },
        {
            id: "unova",
            name: "Teselia / Unova (Negro / Blanco)",
            region: "Teselia",
            badges: [
                { id: "trio",   name: "Trío",      img: "unova/1.png", color: "#ff6b6b", accent: "#339af0", shape: "prism" },
                { id: "basic",  name: "Base",      img: "unova/2.png", color: "#dee2e6", accent: "#495057", shape: "shield" },
                { id: "insect", name: "Élitro",    img: "unova/3.png", color: "#94d82d", accent: "#5c940d", shape: "wing" },
                { id: "bolt",   name: "Voltio",    img: "unova/4.png", color: "#ffd43b", accent: "#e67700", shape: "bolt" },
                { id: "quake",  name: "Temblor",   img: "unova/5.png", color: "#d9480f", accent: "#8d5524", shape: "octagon" },
                { id: "jet",    name: "Jet",       img: "unova/6.png", color: "#74c0fc", accent: "#1971c2", shape: "diamond" },
                { id: "freeze", name: "Candelizo", img: "unova/7.png", color: "#66d9e8", accent: "#0c8599", shape: "crystal" },
                { id: "legend", name: "Leyenda",   img: "unova/8.png", color: "#495057", accent: "#f76707", shape: "dragon" }
            ]
        },
        {
            id: "unova_b2w2",
            name: "Teselia / Unova (Negro 2 / Blanco 2)",
            region: "Teselia B2W2",
            badges: [
                { id: "basic_2",  name: "Base",    img: "unova_b2w2/1.png", color: "#dee2e6", accent: "#495057", shape: "shield" },
                { id: "toxic_2",  name: "Ponzoña", img: "unova_b2w2/2.png", color: "#ae3ec9", accent: "#5f3dc4", shape: "drop" },
                { id: "insect_2", name: "Élitro",  img: "unova_b2w2/3.png", color: "#94d82d", accent: "#5c940d", shape: "wing" },
                { id: "bolt_2",   name: "Voltio",  img: "unova_b2w2/4.png", color: "#ffd43b", accent: "#e67700", shape: "bolt" },
                { id: "quake_2",  name: "Temblor", img: "unova_b2w2/5.png", color: "#d9480f", accent: "#8d5524", shape: "octagon" },
                { id: "jet_2",    name: "Jet",     img: "unova_b2w2/6.png", color: "#74c0fc", accent: "#1971c2", shape: "diamond" },
                { id: "legend_2", name: "Leyenda", img: "unova_b2w2/7.png", color: "#495057", accent: "#f76707", shape: "dragon" },
                { id: "wave_2",   name: "Ola",     img: "unova_b2w2/8.png", color: "#339af0", accent: "#1864ab", shape: "drop" }
            ]
        },
        {
            id: "kalos",
            name: "Kalos (X / Y)",
            region: "Kalos",
            badges: [
                { id: "bug",     name: "Insecto", img: "kalos/1.png", color: "#a9e34b", accent: "#2b8a3e", shape: "hex" },
                { id: "cliff",   name: "Muro",    img: "kalos/2.png", color: "#e8590c", accent: "#7f4f24", shape: "octagon" },
                { id: "rumble",  name: "Lid",     img: "kalos/3.png", color: "#fa5252", accent: "#fcc419", shape: "shield" },
                { id: "plant",   name: "Hoja",    img: "kalos/4.png", color: "#40c057", accent: "#2b8a3e", shape: "leaf" },
                { id: "voltage", name: "Voltaje", img: "kalos/5.png", color: "#ffd43b", accent: "#1864ab", shape: "bolt" },
                { id: "fairy",   name: "Hada",    img: "kalos/6.png", color: "#f783ac", accent: "#d6336c", shape: "flower" },
                { id: "psychic", name: "Psique",  img: "kalos/7.png", color: "#be4bdb", accent: "#3b5bdb", shape: "ring" },
                { id: "iceberg", name: "Iceberg", img: "kalos/8.png", color: "#74c0fc", accent: "#15aabf", shape: "crystal" }
            ]
        },
        {
            id: "galar_sword",
            name: "Galar (Espada)",
            region: "Galar (Espada)",
            badges: [
                { id: "grass_sw",    name: "Planta",    img: "galar_sword/1.png", color: "#40c057", accent: "#2b8a3e", shape: "leaf" },
                { id: "water_sw",    name: "Agua",      img: "galar_sword/2.png", color: "#339af0", accent: "#1864ab", shape: "drop" },
                { id: "fire_sw",     name: "Fuego",     img: "galar_sword/3.png", color: "#ff595e", accent: "#f08c00", shape: "flame" },
                { id: "fighting_sw", name: "Lucha",     img: "galar_sword/4.png", color: "#f08c00", accent: "#a61e4d", shape: "shield" },
                { id: "fairy_sw",    name: "Hada",      img: "galar_sword/5.png", color: "#f783ac", accent: "#e64980", shape: "heart" },
                { id: "rock_sw",     name: "Roca",      img: "galar_sword/6.png", color: "#c2956e", accent: "#7f4f24", shape: "octagon" },
                { id: "dark_sw",     name: "Siniestro", img: "galar_sword/7.png", color: "#495057", accent: "#e64980", shape: "crescent" },
                { id: "dragon_sw",   name: "Dragón",    img: "galar_sword/8.png", color: "#5c7cfa", accent: "#f03e3e", shape: "dragon" }
            ]
        },
        {
            id: "galar_shield",
            name: "Galar (Escudo)",
            region: "Galar (Escudo)",
            badges: [
                { id: "grass_sh",  name: "Planta",    img: "galar_shield/1.png", color: "#40c057", accent: "#2b8a3e", shape: "leaf" },
                { id: "water_sh",  name: "Agua",      img: "galar_shield/2.png", color: "#339af0", accent: "#1864ab", shape: "drop" },
                { id: "fire_sh",   name: "Fuego",     img: "galar_shield/3.png", color: "#ff595e", accent: "#f08c00", shape: "flame" },
                { id: "ghost_sh",  name: "Fantasma",  img: "galar_shield/4.png", color: "#9775fa", accent: "#5f3dc4", shape: "crescent" },
                { id: "fairy_sh",  name: "Hada",      img: "galar_shield/5.png", color: "#f783ac", accent: "#e64980", shape: "heart" },
                { id: "ice_sh",    name: "Hielo",     img: "galar_shield/6.png", color: "#66d9e8", accent: "#0b7285", shape: "crystal" },
                { id: "dark_sh",   name: "Siniestro", img: "galar_shield/7.png", color: "#495057", accent: "#e64980", shape: "crescent" },
                { id: "dragon_sh", name: "Dragón",    img: "galar_shield/8.png", color: "#5c7cfa", accent: "#f03e3e", shape: "dragon" }
            ]
        },
        {
            id: "paldea_gyms",
            name: "Paldea — Travesía de la Victoria (8 Gimnasios)",
            region: "Paldea (Gimnasios)",
            badges: PALDEA_GYMS
        },
        {
            id: "paldea_titans",
            name: "Paldea — Senda Legendaria (5 Dominantes)",
            region: "Paldea (Senda Legendaria)",
            badges: PALDEA_TITANS
        },
        {
            id: "paldea_star",
            name: "Paldea — Vía Stardust (5 Team Star)",
            region: "Paldea (Vía Stardust)",
            badges: PALDEA_STAR
        },
        {
            id: "paldea_all",
            name: "Paldea — Completa (18 Medallas)",
            region: "Paldea (Completa)",
            badges: [
                ...PALDEA_GYMS.map(b => ({ ...b, groupGameId: "paldea_gyms" })),
                ...PALDEA_TITANS.map(b => ({ ...b, groupGameId: "paldea_titans" })),
                ...PALDEA_STAR.map(b => ({ ...b, groupGameId: "paldea_star" }))
            ]
        }
    ];

    const LEGACY_GAME_MAP = {
        galar: "galar_sword",
        paldea: "paldea_gyms"
    };

    function resolveGameId(gameId) {
        const mapped = LEGACY_GAME_MAP[gameId] || gameId;
        return GAMES.some(g => g.id === mapped) ? mapped : GAMES[0].id;
    }

    function getGameById(gameId) {
        const resolved = resolveGameId(gameId);
        return GAMES.find(g => g.id === resolved) || GAMES[0];
    }

    function getBadgeStorageId(game, badge) {
        return badge?.groupGameId || game.id;
    }

    function isBadgeEarned(pkState, game, badge) {
        const key = getBadgeStorageId(game, badge);
        const list = pkState?.badges?.[key];
        return Array.isArray(list) && list.includes(badge.id);
    }

    function countEarnedBadges(pkState, game) {
        let count = 0;
        for (const badge of game.badges) {
            if (isBadgeEarned(pkState, game, badge)) count++;
        }
        return count;
    }

    function getBadgeImageUrl(badge) {
        if (!badge || !badge.img) return "";
        return `${SCRIPT_BASE_URL}assets/badges/${badge.img}`;
    }

    function createDefaultState() {
        return {
            gameId: "kanto",
            spriteStyle: "pixel",
            showTeamNames: true,
            showBadgeNames: true,
            teamFrameStyle: "window",   // "window" | "game" | "clean"
            badgesFrameStyle: "window", // "window" | "bar"  | "clean"
            teamColorMode: "skin",      // "skin" | "classic"
            badgesColorMode: "skin",    // "skin" | "classic"
            team: [null, null, null, null, null, null],
            badges: {}
        };
    }

    function normalizeState(raw) {
        const base = createDefaultState();
        if (!raw || typeof raw !== "object") return base;

        base.gameId = resolveGameId(raw.gameId);
        base.spriteStyle = (raw.spriteStyle === "animated" || raw.spriteStyle === "artwork") ? raw.spriteStyle : "pixel";
        base.showTeamNames = raw.showTeamNames !== false;
        base.showBadgeNames = raw.showBadgeNames !== false;
        base.teamFrameStyle = (raw.teamFrameStyle === "game" || raw.teamFrameStyle === "clean") ? raw.teamFrameStyle : "window";
        base.badgesFrameStyle = (raw.badgesFrameStyle === "bar" || raw.badgesFrameStyle === "clean") ? raw.badgesFrameStyle : "window";
        base.teamColorMode = raw.teamColorMode === "classic" ? "classic" : "skin";
        base.badgesColorMode = raw.badgesColorMode === "classic" ? "classic" : "skin";

        if (Array.isArray(raw.team)) {
            for (let i = 0; i < 6; i++) {
                const slot = raw.team[i];
                if (slot && Number(slot.id) > 0) {
                    base.team[i] = {
                        id: Number(slot.id),
                        name: String(slot.name || `#${slot.id}`),
                        nickname: String(slot.nickname || ""),
                        shiny: Boolean(slot.shiny)
                    };
                }
            }
        }

        if (raw.badges && typeof raw.badges === "object") {
            for (const [gid, arr] of Object.entries(raw.badges)) {
                if (Array.isArray(arr)) {
                    const targetKey = LEGACY_GAME_MAP[gid] || gid;
                    const merged = new Set([...(base.badges[targetKey] || []), ...arr.map(String)]);
                    base.badges[targetKey] = Array.from(merged);
                }
            }
        }

        return base;
    }

    function formatPokemonName(rawName) {
        if (!rawName) return "";
        return String(rawName)
            .split("-")
            .map(part => part ? part[0].toUpperCase() + part.slice(1) : "")
            .join(" ");
    }

    function getSpriteUrl(id, style = "pixel", shiny = false) {
        const num = Number(id);
        if (!(num > 0)) return "";
        const base = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";
        if (style === "artwork") {
            return shiny
                ? `${base}/other/official-artwork/shiny/${num}.png`
                : `${base}/other/official-artwork/${num}.png`;
        }
        if (style === "animated") {
            return shiny
                ? `${base}/versions/generation-v/black-white/animated/shiny/${num}.gif`
                : `${base}/versions/generation-v/black-white/animated/${num}.gif`;
        }
        return shiny ? `${base}/shiny/${num}.png` : `${base}/${num}.png`;
    }

    function getFallbackSpriteUrl(id, shiny = false) {
        const num = Number(id);
        if (!(num > 0)) return "";
        const base = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";
        return shiny ? `${base}/shiny/${num}.png` : `${base}/${num}.png`;
    }

    async function loadSpeciesIndex() {
        if (speciesMemoryCache) return speciesMemoryCache;

        try {
            const cached = localStorage.getItem(SPECIES_CACHE_KEY);
            if (cached) {
                const parsed = JSON.parse(cached);
                if (Array.isArray(parsed) && parsed.length > 100) {
                    speciesMemoryCache = parsed;
                    return speciesMemoryCache;
                }
            }
        } catch { }

        if (!speciesPromise) {
            speciesPromise = fetch("https://pokeapi.co/api/v2/pokemon?limit=1025")
                .then(res => res.ok ? res.json() : null)
                .then(data => {
                    const list = (data?.results || []).map((entry, idx) => {
                        const match = /\/(\d+)\/?$/.exec(entry.url || "");
                        const id = match ? Number(match[1]) : idx + 1;
                        return { id, name: entry.name, display: formatPokemonName(entry.name) };
                    });
                    if (list.length > 0) {
                        speciesMemoryCache = list;
                        try { localStorage.setItem(SPECIES_CACHE_KEY, JSON.stringify(list)); } catch { }
                    }
                    return list;
                })
                .catch(() => []);
        }

        return speciesPromise;
    }

    function renderBadgeSvg(badge) {
        const c = badge.color || "#ffd43b";
        const a = badge.accent || "#495057";
        const shapes = {
            octagon:  `<polygon points="15,4 33,4 44,15 44,33 33,44 15,44 4,33 4,15" fill="${c}" stroke="${a}" stroke-width="3"/><polygon points="18,12 30,12 36,18 36,30 30,36 18,36 12,30 12,18" fill="${a}" opacity="0.45"/>`,
            drop:     `<path d="M24 4 C24 4 39 20 39 30 A15 15 0 1 1 9 30 C9 20 24 4 24 4 Z" fill="${c}" stroke="${a}" stroke-width="3"/><circle cx="19" cy="27" r="4" fill="#ffffff" opacity="0.55"/>`,
            star8:    `<polygon points="24,3 29,14 41,11 34,21 45,27 33,30 36,42 25,35 17,44 17,32 5,31 14,22 7,12 19,15" fill="${c}" stroke="${a}" stroke-width="2.5"/><circle cx="24" cy="24" r="6" fill="${a}" opacity="0.5"/>`,
            flower:   `<circle cx="24" cy="13" r="8" fill="${c}"/><circle cx="35" cy="21" r="8" fill="${a}"/><circle cx="31" cy="34" r="8" fill="#ffd43b"/><circle cx="17" cy="34" r="8" fill="#4dabf7"/><circle cx="13" cy="21" r="8" fill="#9775fa"/><circle cx="24" cy="24" r="7" fill="#fff3bf" stroke="#222" stroke-width="2"/>`,
            heart:    `<path d="M24 42 C24 42 6 30 6 17 A9 9 0 0 1 24 12 A9 9 0 0 1 42 17 C42 30 24 42 24 42 Z" fill="${c}" stroke="${a}" stroke-width="3"/><circle cx="17" cy="17" r="3" fill="#ffffff" opacity="0.5"/>`,
            ring:     `<circle cx="24" cy="24" r="18" fill="${c}" stroke="${a}" stroke-width="3"/><circle cx="24" cy="24" r="10" fill="${a}"/><circle cx="24" cy="24" r="5" fill="${c}"/>`,
            flame:    `<path d="M25 4 C33 13 39 20 39 29 A15 15 0 1 1 9 29 C9 21 15 15 18 11 C18 17 22 18 22 18 C21 12 25 4 25 4 Z" fill="${c}" stroke="${a}" stroke-width="2.8"/><path d="M24 20 C29 25 31 29 31 33 A7 7 0 1 1 17 33 C17 29 20 25 24 20 Z" fill="${a}"/>`,
            leaf:     `<path d="M39 7 C22 7 9 17 9 35 C15 39 29 41 37 29 C42 22 41 13 39 7 Z" fill="${c}" stroke="${a}" stroke-width="3"/><path d="M11 36 L34 13" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>`,
            wing:     `<path d="M7 33 C10 16 24 7 41 9 C38 18 33 23 26 25 C32 27 36 28 38 28 C31 35 20 38 7 33 Z" fill="${c}" stroke="${a}" stroke-width="2.8"/>`,
            hex:      `<polygon points="24,4 41,14 41,34 24,44 7,34 7,14" fill="${c}" stroke="${a}" stroke-width="3"/><polygon points="24,13 33,18 33,30 24,35 15,30 15,18" fill="${a}" opacity="0.45"/>`,
            diamond:  `<polygon points="24,4 43,24 24,44 5,24" fill="${c}" stroke="${a}" stroke-width="3"/><polygon points="24,13 34,24 24,35 14,24" fill="${a}" opacity="0.45"/>`,
            crescent: `<path d="M33 8 A17 17 0 1 0 38 35 A13 13 0 1 1 33 8 Z" fill="${c}" stroke="${a}" stroke-width="2.8"/>`,
            shield:   `<path d="M24 4 L40 10 V24 C40 34 32 40 24 44 C16 40 8 34 8 24 V10 Z" fill="${c}" stroke="${a}" stroke-width="3"/><path d="M24 11 V37" stroke="${a}" stroke-width="2.5" opacity="0.6"/>`,
            prism:    `<polygon points="24,5 42,38 6,38" fill="${c}" stroke="${a}" stroke-width="3"/><polygon points="24,16 33,33 15,33" fill="${a}" opacity="0.45"/>`,
            crystal:  `<polygon points="24,3 35,16 31,44 17,44 13,16" fill="${c}" stroke="${a}" stroke-width="3"/><line x1="24" y1="5" x2="24" y2="43" stroke="#ffffff" stroke-width="2" opacity="0.5"/>`,
            bolt:     `<polygon points="28,4 10,27 22,27 18,44 38,20 26,20" fill="${c}" stroke="${a}" stroke-width="2.8" stroke-linejoin="round"/>`,
            dragon:   `<path d="M10 38 C9 22 18 8 37 7 C31 15 30 21 38 25 C31 28 29 34 34 41 C23 42 15 41 10 38 Z" fill="${c}" stroke="${a}" stroke-width="2.8"/><circle cx="24" cy="18" r="3" fill="${a}"/>`
        };

        return `<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">${shapes[badge.shape] || shapes.octagon}</svg>`;
    }

    function mountBadgeVisual(container, badge) {
        if (!container) return;
        container.innerHTML = "";
        const url = getBadgeImageUrl(badge);
        if (!url) {
            container.innerHTML = renderBadgeSvg(badge);
            return;
        }
        const img = document.createElement("img");
        img.className = "pk-badge-img";
        img.src = url;
        img.alt = badge.name || "";
        img.draggable = false;
        img.addEventListener("error", () => {
            container.innerHTML = renderBadgeSvg(badge);
        }, { once: true });
        container.appendChild(img);
    }

    const POKEBALL_SVG = `
      <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" stroke-width="3" opacity="0.35"/>
        <line x1="5" y1="24" x2="43" y2="24" stroke="currentColor" stroke-width="3" opacity="0.35"/>
        <circle cx="24" cy="24" r="6" fill="none" stroke="currentColor" stroke-width="3" opacity="0.45"/>
      </svg>`;

    window.WolfyPokemonData = {
        GAMES,
        POKEBALL_SVG,
        getGameById,
        getBadgeStorageId,
        isBadgeEarned,
        countEarnedBadges,
        getBadgeImageUrl,
        createDefaultState,
        normalizeState,
        formatPokemonName,
        getSpriteUrl,
        getFallbackSpriteUrl,
        loadSpeciesIndex,
        renderBadgeSvg,
        mountBadgeVisual
    };
})();