/* ========================================
   🔧 PLANET GENERATOR 3D - UTILITIES
   Funkcje pomocnicze i narzędziowe
   ======================================== */

import { 
    PLANET_NAME_PREFIXES, 
    PLANET_NAME_CORES, 
    PLANET_NAME_SUFFIXES,
    PLANET_TYPES,
    PLANET_TYPE_THRESHOLDS
} from './config.js';

/* ========================================
   GENERATORY NAZW I IDENTYFIKATORÓW
   ======================================== */

/**
 * Generuje losową nazwę planety
 * @returns {string} Wygenerowana nazwa planety
 */
export function generatePlanetName() {
    const prefix = randomElement(PLANET_NAME_PREFIXES);
    const core = randomElement(PLANET_NAME_CORES);
    const suffix = randomElement(PLANET_NAME_SUFFIXES);
    
    return `${prefix} ${core} ${suffix}`;
}

/**
 * Generuje unikalny identyfikator
 * @returns {number} Timestamp jako ID
 */
export function generateId() {
    return Date.now();
}

/**
 * Generuje krótki identyfikator (4 ostatnie cyfry)
 * @param {number} id - Pełny identyfikator
 * @returns {string} Skrócony identyfikator
 */
export function shortId(id) {
    return id.toString().substr(-4);
}

/* ========================================
   FUNKCJE MATEMATYCZNE
   ======================================== */

/**
 * Losuje liczbę z zakresu
 * @param {number} min - Wartość minimalna
 * @param {number} max - Wartość maksymalna
 * @returns {number} Wylosowana liczba
 */
export function randomRange(min, max) {
    return Math.random() * (max - min) + min;
}

/**
 * Losuje całkowitą liczbę z zakresu
 * @param {number} min - Wartość minimalna
 * @param {number} max - Wartość maksymalna
 * @returns {number} Wylosowana liczba całkowita
 */
export function randomInt(min, max) {
    return Math.floor(randomRange(min, max));
}

/**
 * Wybiera losowy element z tablicy
 * @param {Array} array - Tablica do wyboru
 * @returns {*} Wybrany element
 */
export function randomElement(array) {
    return array[Math.floor(Math.random() * array.length)];
}

/**
 * Ogranicza wartość do zakresu
 * @param {number} value - Wartość do ograniczenia
 * @param {number} min - Minimalna wartość
 * @param {number} max - Maksymalna wartość
 * @returns {number} Ograniczona wartość
 */
export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

/**
 * Interpolacja liniowa
 * @param {number} a - Wartość początkowa
 * @param {number} b - Wartość końcowa
 * @param {number} t - Współczynnik interpolacji (0-1)
 * @returns {number} Interpolowana wartość
 */
export function lerp(a, b, t) {
    return a + (b - a) * t;
}

/**
 * Normalizuje wartość do zakresu 0-1
 * @param {number} value - Wartość do normalizacji
 * @param {number} min - Minimalna wartość zakresu
 * @param {number} max - Maksymalna wartość zakresu
 * @returns {number} Znormalizowana wartość
 */
export function normalize(value, min, max) {
    return (value - min) / (max - min);
}

/* ========================================
   FORMATOWANIE TEKSTU I LICZB
   ======================================== */

/**
 * Formatuje dużą liczbę do czytelnej formy
 * @param {number} num - Liczba do sformatowania
 * @returns {string} Sformatowana liczba
 */
export function formatNumber(num) {
    if (num > 1000000000) return `${(num / 1000000000).toFixed(1)} mld`;
    if (num > 1000000) return `${(num / 1000000).toFixed(1)} mln`;
    if (num > 1000) return `${(num / 1000).toFixed(1)} tys`;
    return Math.floor(num).toString();
}

/**
 * Formatuje liczbę jako walutę
 * @param {number} amount - Kwota
 * @returns {string} Sformatowana waluta
 */
export function formatCurrency(amount) {
    return `${Math.floor(amount)} ¢`;
}

/**
 * Formatuje czas (timestamp) jako string
 * @returns {string} Sformatowany czas
 */
export function formatTime() {
    return new Date().toLocaleTimeString();
}

/**
 * Skraca tekst do określonej długości
 * @param {string} text - Tekst do skrócenia
 * @param {number} maxLength - Maksymalna długość
 * @returns {string} Skrócony tekst
 */
export function truncate(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength - 3) + '...';
}

/* ========================================
   KONWERSJE KOLORÓW
   ======================================== */

/**
 * Konwertuje obiekt RGB na string CSS
 * @param {Object} color - Obiekt z właściwościami r, g, b
 * @param {number} alpha - Opcjonalna przezroczystość (0-1)
 * @returns {string} String koloru CSS
 */
export function rgbToString(color, alpha = 1) {
    if (alpha < 1) {
        return `rgba(${Math.floor(color.r)}, ${Math.floor(color.g)}, ${Math.floor(color.b)}, ${alpha})`;
    }
    return `rgb(${Math.floor(color.r)}, ${Math.floor(color.g)}, ${Math.floor(color.b)})`;
}

/**
 * Dodaje alpha (przezroczystość) do hex koloru
 * @param {string} hex - Kolor w formacie hex (#rrggbb)
 * @param {string} alpha - Przezroczystość w hex (00-ff)
 * @returns {string} Kolor z alpha
 */
export function hexWithAlpha(hex, alpha) {
    return hex + alpha;
}

/**
 * Miesza dwa kolory
 * @param {Object} color1 - Pierwszy kolor RGB
 * @param {Object} color2 - Drugi kolor RGB
 * @param {number} ratio - Stosunek mieszania (0-1)
 * @returns {Object} Zmieszany kolor RGB
 */
export function mixColors(color1, color2, ratio) {
    return {
        r: lerp(color1.r, color2.r, ratio),
        g: lerp(color1.g, color2.g, ratio),
        b: lerp(color1.b, color2.b, ratio)
    };
}

/* ========================================
   GEOMETRIA I MATEMATYKA 3D
   ======================================== */

/**
 * Konwertuje współrzędne kartezjańskie na sferyczne
 * @param {number} x - Współrzędna x
 * @param {number} y - Współrzędna y
 * @param {number} z - Współrzędna z
 * @returns {Object} Obiekt z longitude i latitude
 */
export function cartesianToSpherical(x, y, z) {
    const longitude = Math.atan2(x, z);
    const latitude = Math.asin(y);
    return { longitude, latitude };
}

/**
 * Konwertuje współrzędne sferyczne na kartezjańskie
 * @param {number} longitude - Długość geograficzna (radiany)
 * @param {number} latitude - Szerokość geograficzna (radiany)
 * @param {number} radius - Promień
 * @returns {Object} Obiekt z x, y, z
 */
export function sphericalToCartesian(longitude, latitude, radius = 1) {
    return {
        x: Math.sin(longitude) * Math.cos(latitude) * radius,
        y: Math.sin(latitude) * radius,
        z: Math.cos(longitude) * Math.cos(latitude) * radius
    };
}

/**
 * Oblicza odległość między dwoma punktami 2D
 * @param {number} x1 - X pierwszego punktu
 * @param {number} y1 - Y pierwszego punktu
 * @param {number} x2 - X drugiego punktu
 * @param {number} y2 - Y drugiego punktu
 * @returns {number} Odległość
 */
export function distance2D(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Oblicza odległość między dwoma punktami 3D
 * @param {Object} p1 - Pierwszy punkt {x, y, z}
 * @param {Object} p2 - Drugi punkt {x, y, z}
 * @returns {number} Odległość
 */
export function distance3D(p1, p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dz = p2.z - p1.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Oblicza iloczyn skalarny dwóch wektorów
 * @param {Object} v1 - Pierwszy wektor {x, y, z}
 * @param {Object} v2 - Drugi wektor {x, y, z}
 * @returns {number} Iloczyn skalarny
 */
export function dotProduct(v1, v2) {
    return v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
}

/**
 * Normalizuje wektor
 * @param {Object} v - Wektor {x, y, z}
 * @returns {Object} Znormalizowany wektor
 */
export function normalizeVector(v) {
    const length = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
    if (length === 0) return { x: 0, y: 0, z: 0 };
    return {
        x: v.x / length,
        y: v.y / length,
        z: v.z / length
    };
}

/* ========================================
   TYPY PLANET
   ======================================== */

/**
 * Określa typ planety na podstawie parametrów
 * @param {number} waterLevel - Poziom wody (0-100)
 * @param {number} temperature - Temperatura
 * @returns {string} Typ planety
 */
export function determinePlanetType(waterLevel, temperature) {
    if (waterLevel > PLANET_TYPE_THRESHOLDS.OCEAN_WATER) {
        return PLANET_TYPES.OCEAN;
    }
    
    if (temperature < PLANET_TYPE_THRESHOLDS.ICE_TEMP) {
        return PLANET_TYPES.ICE;
    }
    
    if (temperature > PLANET_TYPE_THRESHOLDS.DESERT_TEMP) {
        return PLANET_TYPES.DESERT;
    }
    
    if (waterLevel > PLANET_TYPE_THRESHOLDS.EARTH_MIN_WATER && 
        temperature > PLANET_TYPE_THRESHOLDS.EARTH_MIN_TEMP && 
        temperature < PLANET_TYPE_THRESHOLDS.EARTH_MAX_TEMP) {
        return PLANET_TYPES.EARTH_LIKE;
    }
    
    return PLANET_TYPES.ROCKY;
}

/* ========================================
   SPRAWDZANIE PRAWDOPODOBIEŃSTWA
   ======================================== */

/**
 * Sprawdza czy zdarzenie o danym prawdopodobieństwie wystąpiło
 * @param {number} chance - Prawdopodobieństwo (0-1)
 * @returns {boolean} Czy zdarzenie wystąpiło
 */
export function chance(probability) {
    return Math.random() < probability;
}

/**
 * Losuje z wagami
 * @param {Array} items - Tablica obiektów z właściwością weight
 * @returns {*} Wylosowany element
 */
export function weightedRandom(items) {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;
    
    for (const item of items) {
        random -= item.weight;
        if (random <= 0) return item;
    }
    
    return items[items.length - 1];
}

/* ========================================
   OPERACJE NA TABLICACH
   ======================================== */

/**
 * Miesza tablicę (Fisher-Yates shuffle)
 * @param {Array} array - Tablica do wymieszania
 * @returns {Array} Wymieszana tablica
 */
export function shuffle(array) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

/**
 * Usuwa element z tablicy (niemutowalnie)
 * @param {Array} array - Tablica
 * @param {*} item - Element do usunięcia
 * @returns {Array} Nowa tablica bez elementu
 */
export function removeItem(array, item) {
    return array.filter(x => x !== item);
}

/**
 * Usuwa element z tablicy po indeksie (niemutowalnie)
 * @param {Array} array - Tablica
 * @param {number} index - Indeks do usunięcia
 * @returns {Array} Nowa tablica bez elementu
 */
export function removeAt(array, index) {
    return [...array.slice(0, index), ...array.slice(index + 1)];
}

/* ========================================
   DEBOUNCING I THROTTLING
   ======================================== */

/**
 * Tworzy funkcję z debouncing
 * @param {Function} func - Funkcja do opóźnienia
 * @param {number} wait - Czas oczekiwania w ms
 * @returns {Function} Funkcja z debouncing
 */
export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Tworzy funkcję z throttling
 * @param {Function} func - Funkcja do ograniczenia
 * @param {number} limit - Minimalny odstęp między wywołaniami w ms
 * @returns {Function} Funkcja z throttling
 */
export function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/* ========================================
   WALIDACJA
   ======================================== */

/**
 * Sprawdza czy wartość jest liczbą
 * @param {*} value - Wartość do sprawdzenia
 * @returns {boolean} Czy jest liczbą
 */
export function isNumber(value) {
    return typeof value === 'number' && !isNaN(value);
}

/**
 * Sprawdza czy wartość jest w zakresie
 * @param {number} value - Wartość do sprawdzenia
 * @param {number} min - Minimalna wartość
 * @param {number} max - Maksymalna wartość
 * @returns {boolean} Czy wartość jest w zakresie
 */
export function inRange(value, min, max) {
    return value >= min && value <= max;
}

/* ========================================
   LOKALNE PRZECHOWYWANIE DANYCH
   ======================================== */

/**
 * Zapisuje dane do localStorage
 * @param {string} key - Klucz
 * @param {*} data - Dane do zapisania
 */
export function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (e) {
        console.error('Błąd zapisu do localStorage:', e);
        return false;
    }
}

/**
 * Odczytuje dane z localStorage
 * @param {string} key - Klucz
 * @returns {*} Odczytane dane lub null
 */
export function loadFromStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.error('Błąd odczytu z localStorage:', e);
        return null;
    }
}

/**
 * Usuwa dane z localStorage
 * @param {string} key - Klucz
 */
export function removeFromStorage(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (e) {
        console.error('Błąd usuwania z localStorage:', e);
        return false;
    }
}

/* ========================================
   DEEP COPY
   ======================================== */

/**
 * Tworzy głęboką kopię obiektu
 * @param {*} obj - Obiekt do skopiowania
 * @returns {*} Głęboka kopia
 */
export function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    
    if (obj instanceof Date) {
        return new Date(obj.getTime());
    }
    
    if (obj instanceof Array) {
        return obj.map(item => deepClone(item));
    }
    
    if (obj instanceof Object) {
        const clonedObj = {};
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                clonedObj[key] = deepClone(obj[key]);
            }
        }
        return clonedObj;
    }
}