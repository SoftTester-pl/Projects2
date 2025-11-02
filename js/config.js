/* ========================================
   ⚙️ PLANET GENERATOR 3D - CONFIGURATION
   Stałe, nazwy, kolory i parametry gry
   ======================================== */

export const CONFIG = {
    // Parametry renderowania
    RENDER: {
        CANVAS_SIZE: 600,
        PLANET_SIZE_MULTIPLIER: 0.35,
        TEXTURE_SIZE: 256,
        ATMOSPHERE_MULTIPLIER: 15,
        MIN_LIGHTING: 0.2,
        HIGHLIGHT_OPACITY: 0.3,
        SHADOW_OPACITY: 0.5
    },

    // Parametry fizyczne planety
    PLANET: {
        MIN_SIZE: 0.3,
        MAX_SIZE: 1.4,
        DEFAULT_SIZE: 1,
        MIN_ROTATION_SPEED: 0,
        MAX_ROTATION_SPEED: 3,
        DEFAULT_ROTATION_SPEED: 1,
        MIN_TEMPERATURE: -50,
        MAX_TEMPERATURE: 50,
        DEFAULT_TEMPERATURE: 15,
        MIN_WATER_LEVEL: 0,
        MAX_WATER_LEVEL: 100,
        DEFAULT_WATER_LEVEL: 70,
        MIN_ATMOSPHERE: 0,
        MAX_ATMOSPHERE: 3,
        DEFAULT_ATMOSPHERE: 1
    },

    // Cywilizacje
    CIVILIZATIONS: {
        MIN_COUNT: 0,
        MAX_COUNT: 8,
        DEFAULT_COUNT: 3,
        MIN_TECH_LEVEL: 1,
        MAX_TECH_LEVEL: 10,
        DEFAULT_TECH_LEVEL: 5,
        MIN_POPULATION: 1000000000,
        MAX_POPULATION: 6000000000,
        MIN_MILITARY: 50,
        MAX_MILITARY: 150,
        MIN_ECONOMY: 50,
        MAX_ECONOMY: 150,
        MIN_RELATIONS: -100,
        MAX_RELATIONS: 100
    },

    // Ekonomia
    ECONOMY: {
        STARTING_CREDITS: 5000,
        STARTING_ENERGY: 100,
        STARTING_MINERALS: 500,
        STARTING_RESEARCH: 0,
        
        BASE_PRODUCTION: {
            credits: 10,
            energy: 5,
            minerals: 3,
            research: 1
        },
        
        COSTS: {
            COLONY_SHIP: 1000,
            WARSHIP: 2000,
            TRADE_ROUTE: 1000,
            GIFT: 500,
            FLEET_MAINTENANCE: 2,
            WARSHIP_MAINTENANCE: 5,
            STATION_MAINTENANCE: 1
        },

        MARKET: {
            INITIAL_ENERGY_PRICE: 10,
            INITIAL_MINERALS_PRICE: 5,
            INITIAL_RESEARCH_PRICE: 50,
            MIN_ENERGY_PRICE: 5,
            MAX_ENERGY_PRICE: 50,
            MIN_MINERALS_PRICE: 2,
            MAX_MINERALS_PRICE: 20,
            MIN_RESEARCH_PRICE: 20,
            MAX_RESEARCH_PRICE: 100,
            PRICE_VOLATILITY: {
                energy: 2,
                minerals: 1,
                research: 5
            }
        },

        TRADE: {
            MIN_ROUTE_VALUE: 50,
            MAX_ROUTE_VALUE: 200,
            ALLIANCE_BONUS: 20
        },

        REWARDS: {
            BATTLE_WIN: 100,
            WAR_VICTORY: 1000,
            WAR_VICTORY_MINERALS: 500,
            MIN_RAID_LOOT: 100,
            MAX_RAID_LOOT: 600,
            RAID_SUCCESS_CHANCE: 0.6
        }
    },

    // Kolonie i flota
    FLEET: {
        BASE_SPEED: 1,
        MAX_SPEED_BONUS: 1,
        BASE_HEALTH: 100,
        ORBIT_RADIUS_MULTIPLIER: 1.3,
        TRAVEL_TIME: 5000,
        COLONIZATION_TIME: 3000,
        
        COLONY_PRODUCTION: {
            credits: 5,
            minerals: 2
        }
    },

    // Wojsko
    MILITARY: {
        BASE_STRENGTH: 100,
        WARSHIP_STRENGTH: 50,
        MAX_WARSHIP_BONUS: 50,
        BASE_WARSHIP_SPEED: 1.5,
        ORBIT_RADIUS_MULTIPLIER: 1.4,
        BATTLE_CHANCE: 0.3,
        BATTLE_DAMAGE: 10,
        SHIP_LOSS_CHANCE: 0.1
    },

    // Dyplomacja
    DIPLOMACY: {
        ALLIANCE_MIN_RELATION: 50,
        PEACE_TREATY_MIN_RELATION: -30,
        WAR_DECLARATION_RELATION: -100,
        GIFT_RELATION_BONUS: 20,
        AI_RELATION_IMPROVEMENT: 5,
        AI_RELATION_IMPROVEMENT_CHANCE: 0.3,
        AI_WAR_MIN_RELATION: -50,
        AI_WAR_CHANCE: 0.05
    },

    // Symulacja
    SIMULATION: {
        TICK_INTERVAL: 2000,
        RANDOM_EVENT_CHANCE: 0.1,
        POPULATION_GROWTH_RATE: 1.001,
        TECH_PROGRESS_CHANCE: 0.05,
        TECH_PROGRESS_AMOUNT: 0.1,
        AI_ACTION_CHANCE: 0.1,
        MAX_EVENT_LOG_ENTRIES: 10,
        MAX_BATTLE_LOG_ENTRIES: 10
    },

    // Gwiazdy w tle
    STARFIELD: {
        STAR_COUNT: 1000,
        MAX_STAR_SIZE: 2,
        NEBULA_POSITION: { x: 0.7, y: 0.3 },
        NEBULA_RADIUS: 400,
        NEBULA_COLORS: [
            { stop: 0, color: 'rgba(102, 126, 234, 0.05)' },
            { stop: 0.5, color: 'rgba(164, 92, 234, 0.02)' },
            { stop: 1, color: 'transparent' }
        ]
    },

    // Tekstury planety
    TERRAIN: {
        NOISE_OCTAVES: 5,
        NOISE_BASE_FREQUENCY: 2,
        NOISE_AMPLITUDE_DECAY: 0.5,
        NOISE_FREQUENCY_GROWTH: 2,
        USE_RANDOM_SEED: true,
        COLOR_NOISE_INTENSITY: 10
    }
};

// Nazwy cywilizacji
export const CIVILIZATION_NAMES = [
    'Federacja Solarna',
    'Imperium Gwiezdne',
    'Republika Kosmiczna',
    'Unia Planetarna',
    'Królestwo Oriona',
    'Konfederacja Układów',
    'Liga Handlowa',
    'Zakon Technologiczny'
];

// Kolory cywilizacji
export const CIVILIZATION_COLORS = [
    '#ff6b6b', // Czerwony
    '#4ecdc4', // Turkusowy
    '#45b7d1', // Niebieski
    '#f7b731', // Żółty
    '#5f27cd', // Fioletowy
    '#00d2d3', // Cyjan
    '#ff9ff3', // Różowy
    '#54a0ff'  // Jasnoniebieski
];

// Poziomy technologii
export const TECH_LEVELS = [
    'Prymitywna',      // 1
    'Starożytna',      // 2
    'Klasyczna',       // 3
    'Średniowieczna',  // 4
    'Przemysłowa',     // 5
    'Atomowa',         // 6
    'Kosmiczna',       // 7
    'Międzygwiezdna',  // 8
    'Galaktyczna',     // 9
    'Transcendentna'   // 10
];

// Prefiksy nazw planet
export const PLANET_NAME_PREFIXES = [
    'Nova', 'Prima', 'Sigma', 'Omega', 'Delta', 'Epsilon'
];

// Główne nazwy planet
export const PLANET_NAME_CORES = [
    'Centauri', 'Draconis', 'Pegasi', 'Orionis', 'Cygni', 'Aquarii'
];

// Sufiksy nazw planet
export const PLANET_NAME_SUFFIXES = [
    'Alpha', 'Beta', 'Gamma', 'Prime', 'Major', 'Minor'
];

// Kolory terenu (na podstawie wysokości i temperatury)
export const TERRAIN_COLORS = {
    DEEP_OCEAN: { r: 5, g: 30, b: 60 },
    SHALLOW_OCEAN: { r: 15, g: 50, b: 100 },
    BEACH: { r: 220, g: 200, b: 160 },
    TUNDRA: { r: 200, g: 200, b: 220 },
    DESERT: { r: 220, g: 180, b: 80 },
    GRASSLAND: { r: 80, g: 150, b: 60 },
    FOREST: { r: 40, g: 100, b: 40 },
    MOUNTAIN: { r: 120, g: 120, b: 130 },
    SNOW: { r: 240, g: 240, b: 250 }
};

// Progi wysokości terenu
export const TERRAIN_THRESHOLDS = {
    DEEP_WATER: 0.5,      // * waterLevel
    SHALLOW_WATER: 1.0,   // * waterLevel
    BEACH: 0.02,          // waterLevel + 0.02
    LOWLAND: 0.6,
    HIGHLAND: 0.8,
    MOUNTAIN: 0.9
};

// Progi temperatur
export const TEMPERATURE_THRESHOLDS = {
    COLD: -10,
    HOT: 30
};

// Zasoby na planecie
export const PLANET_RESOURCES = [
    { type: '💎', angle: 0.3, dist: 0.6, lat: 0.2, name: 'Kryształy' },
    { type: '⚡', angle: 0.7, dist: 0.5, lat: -0.3, name: 'Energia' },
    { type: '🏗️', angle: 1.2, dist: 0.7, lat: 0.1, name: 'Minerały' },
    { type: '🧬', angle: 1.8, dist: 0.4, lat: -0.2, name: 'Badania' },
    { type: '💰', angle: 2.3, dist: 0.6, lat: 0.4, name: 'Złoto' }
];

// Losowe wydarzenia
export const RANDOM_EVENTS = [
    { 
        msg: '🌟 Odkryto nowe złoża minerałów!', 
        bonus: (game) => game.resources.minerals += 50,
        type: 'success'
    },
    { 
        msg: '⚡ Burza energetyczna!', 
        bonus: (game) => game.resources.energy += 20,
        type: 'success'
    },
    { 
        msg: '📡 Przełom naukowy!', 
        bonus: (game) => game.resources.research += 30,
        type: 'success'
    },
    { 
        msg: '💫 Przelot komety zwiększył zainteresowanie nauką', 
        bonus: (game) => game.resources.research += 10,
        type: 'info'
    },
    { 
        msg: '🌊 Katastrofa naturalna!', 
        bonus: (game) => game.resources.credits -= 100,
        type: 'info'
    }
];

// Kolory komunikatów
export const EVENT_COLORS = {
    success: 'rgba(76, 175, 80, 0.2)',
    error: 'rgba(244, 67, 54, 0.2)',
    war: 'rgba(255, 152, 0, 0.2)',
    info: 'rgba(102, 126, 234, 0.2)'
};

// ... reszta kodu ...

// Mapowanie sliderów do wartości
export const SLIDER_VALUE_FORMATTERS = {
    'planetSize': (v) => `${v}x`,
    'rotationSpeed': (v) => `${v}x`,
    'temperature': (v) => `${v}°C`,
    'waterLevel': (v) => `${v}%`,
    'atmosphere': (v) => `${v} atm`,
    'civCount': (v) => v,
    'techLevel': (v) => v
};

// Mapowanie ID sliderów na ID wartości
export const SLIDER_VALUE_IDS = {
    'planetSize': 'sizeValue',
    'rotationSpeed': 'rotationValue',
    'temperature': 'tempValue',
    'waterLevel': 'waterValue',
    'atmosphere': 'atmosValue',
    'civCount': 'civValue',
    'techLevel': 'techValue'
};

// Widoki planety
export const PLANET_VIEWS = {
    TERRAIN: 'terrain',
    POLITICAL: 'political',
    CLIMATE: 'climate',
    RESOURCES: 'resources',
    TRADE: 'trade',
    MILITARY: 'military',
    COLONIES: 'colonies'
};


// Statusy floty
export const FLEET_STATUS = {
    IDLE: 'idle',
    TRAVELING: 'traveling',
    COLONIZING: 'colonizing',
    COMBAT: 'combat'
};

// Statusy okrętów wojennych
export const WARSHIP_STATUS = {
    PATROL: 'patrol',
    COMBAT: 'combat',
    DAMAGED: 'damaged'
};

// Typy planet (na podstawie parametrów)
export const PLANET_TYPES = {
    ROCKY: 'Skalista',
    OCEAN: 'Oceaniczna',
    ICE: 'Lodowa',
    DESERT: 'Pustynna',
    EARTH_LIKE: 'Podobna do Ziemi'
};

// Progi dla typów planet
export const PLANET_TYPE_THRESHOLDS = {
    OCEAN_WATER: 80,
    ICE_TEMP: -20,
    DESERT_TEMP: 40,
    EARTH_MIN_WATER: 40,
    EARTH_MIN_TEMP: 0,
    EARTH_MAX_TEMP: 30
};