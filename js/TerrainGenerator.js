/* ========================================
   🏔️ PLANET GENERATOR 3D - TERRAIN GENERATOR
   Generator tekstur i terenu planety
   ======================================== */

import { 
    CONFIG,
    TERRAIN_COLORS,
    TERRAIN_THRESHOLDS,
    TEMPERATURE_THRESHOLDS
} from './config.js';

import { clamp } from './utils.js';

/**
 * Klasa generująca tereny planet
 */
export class TerrainGenerator {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.textureData = null;
        this.seed = { x: 0, y: 0, z: 0 };  // Losowy seed dla terenu
    }
    
    /**
     * Generuje losowy seed dla terenu
     */
    generateRandomSeed() {
        this.seed = {
            x: Math.random() * 1000,
            y: Math.random() * 1000,
            z: Math.random() * 1000
        };
    }

    /**
     * Generuje teksturę sferyczną planety
     * @param {Object} planetParams - Parametry planety (temperature, waterLevel)
     * @returns {Object} Obiekt z canvas i textureData
     */
    generateSphereTexture(planetParams) {
        const { temperature, waterLevel } = planetParams;
        const size = CONFIG.RENDER.TEXTURE_SIZE;
        
        // Generuj nowy losowy seed dla każdej planety
        if (CONFIG.TERRAIN.USE_RANDOM_SEED) {
            this.generateRandomSeed();
        }
        
        // Twórz canvas dla tekstury
        this.canvas = document.createElement('canvas');
        this.canvas.width = size * 2;
        this.canvas.height = size;
        this.ctx = this.canvas.getContext('2d');
        
        // Twórz ImageData
        const imageData = this.ctx.createImageData(this.canvas.width, this.canvas.height);
        this.textureData = imageData.data;
        
        const waterLevelNormalized = waterLevel / 100;
        
        // Generuj każdy piksel tekstury
        for (let y = 0; y < this.canvas.height; y++) {
            for (let x = 0; x < this.canvas.width; x++) {
                const index = (y * this.canvas.width + x) * 4;
                
                // Konwertuj na współrzędne sferyczne
                const theta = (x / this.canvas.width) * Math.PI * 2;
                const phi = (y / this.canvas.height) * Math.PI;
                
                // Oblicz pozycję 3D na sferze
                const nx = Math.sin(phi) * Math.cos(theta);
                const ny = Math.sin(phi) * Math.sin(theta);
                const nz = Math.cos(phi);
                
                // Generuj wysokość terenu
                const elevation = this.generateElevation(nx, ny, nz);
                
                // Określ kolor na podstawie wysokości i klimatu
                const color = this.getTerrainColor(elevation, waterLevelNormalized, temperature);
                
                // Dodaj szum dla realizmu
                const noise = (Math.random() - 0.5) * CONFIG.TERRAIN.COLOR_NOISE_INTENSITY;
                
                // Zapisz kolor do textureData
                this.textureData[index] = clamp(color.r + noise, 0, 255);
                this.textureData[index + 1] = clamp(color.g + noise, 0, 255);
                this.textureData[index + 2] = clamp(color.b + noise, 0, 255);
                this.textureData[index + 3] = 255; // Alpha
            }
        }
        
        // Rysuj ImageData na canvas
        this.ctx.putImageData(imageData, 0, 0);
        
        return {
            canvas: this.canvas,
            textureData: this.textureData
        };
    }

    /**
     * Generuje wysokość terenu używając szumu 3D
     * @param {number} nx - Normalized X coordinate
     * @param {number} ny - Normalized Y coordinate
     * @param {number} nz - Normalized Z coordinate
     * @returns {number} Wysokość (0-1)
     */
    generateElevation(nx, ny, nz) {
        let elevation = 0;
        let amplitude = 1;
        let frequency = CONFIG.TERRAIN.NOISE_BASE_FREQUENCY;
        
        // Użyj losowego seed zamiast stałych wartości
        const offset = this.seed;
        
        // Wielooktawowy szum (Fractional Brownian Motion)
        for (let i = 0; i < CONFIG.TERRAIN.NOISE_OCTAVES; i++) {
            // Dodaj więcej wariacji używając różnych funkcji trygonometrycznych
            elevation += Math.sin(nx * frequency + offset.x) * 
                        Math.cos(ny * frequency + offset.y) * 
                        Math.sin(nz * frequency + offset.z) * amplitude;
            
            // Dodaj drugą warstwę szumu dla większej losowości
            elevation += Math.cos(nx * frequency - offset.y) * 
                        Math.sin(ny * frequency + offset.z) * 
                        Math.cos(nz * frequency - offset.x) * amplitude * 0.5;
            
            amplitude *= CONFIG.TERRAIN.NOISE_AMPLITUDE_DECAY;
            frequency *= CONFIG.TERRAIN.NOISE_FREQUENCY_GROWTH;
        }
        
        // Normalizuj do zakresu 0-1
        elevation = (elevation + 1) / 2;
        
        return elevation;
    }

    /**
     * Określa kolor terenu na podstawie wysokości i klimatu
     * @param {number} elevation - Wysokość terenu (0-1)
     * @param {number} waterLevel - Poziom wody (0-1)
     * @param {number} temperature - Temperatura planety
     * @returns {Object} Kolor RGB {r, g, b}
     */
    getTerrainColor(elevation, waterLevel, temperature) {
        // Głęboki ocean
        if (elevation < waterLevel * TERRAIN_THRESHOLDS.DEEP_WATER) {
            return { ...TERRAIN_COLORS.DEEP_OCEAN };
        }
        
        // Płytki ocean
        if (elevation < waterLevel * TERRAIN_THRESHOLDS.SHALLOW_WATER) {
            return { ...TERRAIN_COLORS.SHALLOW_OCEAN };
        }
        
        // Plaża
        if (elevation < waterLevel + TERRAIN_THRESHOLDS.BEACH) {
            return { ...TERRAIN_COLORS.BEACH };
        }
        
        // Niziny
        if (elevation < TERRAIN_THRESHOLDS.LOWLAND) {
            return this.getLowlandColor(temperature);
        }
        
        // Wyżyny
        if (elevation < TERRAIN_THRESHOLDS.HIGHLAND) {
            return { ...TERRAIN_COLORS.FOREST };
        }
        
        // Góry
        if (elevation < TERRAIN_THRESHOLDS.MOUNTAIN) {
            return { ...TERRAIN_COLORS.MOUNTAIN };
        }
        
        // Szczyty górskie (śnieg)
        return { ...TERRAIN_COLORS.SNOW };
    }

    /**
     * Określa kolor nizin na podstawie temperatury
     * @param {number} temperature - Temperatura planety
     * @returns {Object} Kolor RGB {r, g, b}
     */
    getLowlandColor(temperature) {
        if (temperature < TEMPERATURE_THRESHOLDS.COLD) {
            return { ...TERRAIN_COLORS.TUNDRA };
        }
        
        if (temperature > TEMPERATURE_THRESHOLDS.HOT) {
            return { ...TERRAIN_COLORS.DESERT };
        }
        
        return { ...TERRAIN_COLORS.GRASSLAND };
    }

    /**
     * Znajduje lokalizacje gór na planecie
     * @param {number} waterLevel - Poziom wody (0-1)
     * @param {number} count - Liczba lokalizacji do znalezienia
     * @returns {Array} Tablica pozycji gór
     */
    findMountainLocations(waterLevel, count = 5) {
        const locations = [];
        const attempts = 100;
        
        for (let i = 0; i < count; i++) {
            let bestLocation = null;
            let highestElevation = 0;
            
            for (let attempt = 0; attempt < attempts; attempt++) {
                // Losowa pozycja na sferze
                const longitude = (Math.random() - 0.5) * Math.PI * 2; // -π do π
                const latitude = (Math.random() - 0.5) * Math.PI * 0.8; // -0.4π do 0.4π
                
                // Konwertuj na współrzędne 3D dla obliczenia elevation
                const phi = latitude + Math.PI / 2; // konwersja na polar angle
                const theta = longitude + Math.PI; // konwersja na 0-2π
                
                const nx = Math.sin(phi) * Math.cos(theta);
                const ny = Math.sin(phi) * Math.sin(theta);
                const nz = Math.cos(phi);
                
                // Pobierz wysokość terenu
                const elevation = this.generateElevation(nx, ny, nz);
                
                // Szukamy miejsc powyżej poziomu wody i wysokich (góry)
                if (elevation > waterLevel && elevation > 0.7) {
                    if (elevation > highestElevation) {
                        highestElevation = elevation;
                        bestLocation = {
                            longitude: longitude,
                            latitude: latitude,
                            elevation: elevation
                        };
                    }
                }
            }
            
            if (bestLocation) {
                locations.push(bestLocation);
            }
        }
        
        return locations;
    }

    /**
     * Znajduje losowe lokalizacje na lądzie
     * @param {number} waterLevel - Poziom wody (0-1)
     * @param {number} count - Liczba lokalizacji
     * @returns {Array} Tablica pozycji na lądzie
     */
    findLandLocations(waterLevel, count = 5) {
        const locations = [];
        const maxAttempts = 50;
        
        for (let i = 0; i < count; i++) {
            let attempts = 0;
            let found = false;
            
            while (!found && attempts < maxAttempts) {
                // Losowa pozycja
                const longitude = (Math.random() - 0.5) * Math.PI * 2;
                const latitude = (Math.random() - 0.5) * Math.PI * 0.8;
                
                // Konwertuj na 3D
                const phi = latitude + Math.PI / 2;
                const theta = longitude + Math.PI;
                
                const nx = Math.sin(phi) * Math.cos(theta);
                const ny = Math.sin(phi) * Math.sin(theta);
                const nz = Math.cos(phi);
                
                const elevation = this.generateElevation(nx, ny, nz);
                
                // Szukamy miejsc na lądzie (powyżej wody, ale nie w górach)
                if (elevation > waterLevel && elevation < 0.8) {
                    locations.push({
                        longitude: longitude,
                        latitude: latitude,
                        elevation: elevation
                    });
                    found = true;
                }
                
                attempts++;
            }
        }
        
        return locations;
    }

    /**
     * Generuje pozycje zasobów na podstawie terenu
     * @param {number} waterLevel - Poziom wody (0-100)
     * @returns {Array} Tablica zasobów z pozycjami
     */
    generateResourceLocations(waterLevel) {
        const waterLevelNormalized = waterLevel / 100;
        const resources = [];
        
        // Znajdź lokalizacje gór dla zasobów górskich
        const mountainLocations = this.findMountainLocations(waterLevelNormalized, 6);
        
        // Znajdź lokalizacje na lądzie dla innych zasobów
        const landLocations = this.findLandLocations(waterLevelNormalized, 4);
        
        // Kryształy - w górach (2-3 lokalizacje)
        const crystalCount = Math.min(3, mountainLocations.length);
        for (let i = 0; i < crystalCount; i++) {
            if (mountainLocations[i]) {
                resources.push({
                    type: '💎',
                    name: 'Kryształy',
                    category: 'mineral',
                    longitude: mountainLocations[i].longitude,
                    latitude: mountainLocations[i].latitude,
                    elevation: mountainLocations[i].elevation
                });
            }
        }
        
        // Minerały - w górach (2-3 lokalizacje)
        const mineralStart = crystalCount;
        const mineralCount = Math.min(3, mountainLocations.length - mineralStart);
        for (let i = 0; i < mineralCount; i++) {
            if (mountainLocations[mineralStart + i]) {
                resources.push({
                    type: '🏗️',
                    name: 'Minerały',
                    category: 'mineral',
                    longitude: mountainLocations[mineralStart + i].longitude,
                    latitude: mountainLocations[mineralStart + i].latitude,
                    elevation: mountainLocations[mineralStart + i].elevation
                });
            }
        }
        
        // Złoto - w górach (1 lokalizacja)
        const goldStart = mineralStart + mineralCount;
        if (mountainLocations[goldStart]) {
            resources.push({
                type: '💰',
                name: 'Złoto',
                category: 'precious',
                longitude: mountainLocations[goldStart].longitude,
                latitude: mountainLocations[goldStart].latitude,
                elevation: mountainLocations[goldStart].elevation
            });
        }
        
        // Energia - na lądzie (2-3 lokalizacje)
        const energyCount = Math.min(3, landLocations.length);
        for (let i = 0; i < energyCount; i++) {
            if (landLocations[i]) {
                resources.push({
                    type: '⚡',
                    name: 'Energia',
                    category: 'energy',
                    longitude: landLocations[i].longitude,
                    latitude: landLocations[i].latitude,
                    elevation: landLocations[i].elevation
                });
            }
        }
        
        // Badania - na lądzie (1-2 lokalizacje)
        const researchStart = energyCount;
        const researchCount = Math.min(2, landLocations.length - researchStart);
        for (let i = 0; i < researchCount; i++) {
            if (landLocations[researchStart + i]) {
                resources.push({
                    type: '🧬',
                    name: 'Badania',
                    category: 'science',
                    longitude: landLocations[researchStart + i].longitude,
                    latitude: landLocations[researchStart + i].latitude,
                    elevation: landLocations[researchStart + i].elevation
                });
            }
        }
        
        return resources;
    }

    /**
     * Generuje mapę wysokości (heightmap) jako tablica
     * @param {number} width - Szerokość mapy
     * @param {number} height - Wysokość mapy
     * @returns {Float32Array} Mapa wysokości
     */
    generateHeightmap(width, height) {
        const heightmap = new Float32Array(width * height);
        
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const index = y * width + x;
                
                // Konwertuj na współrzędne sferyczne
                const theta = (x / width) * Math.PI * 2;
                const phi = (y / height) * Math.PI;
                
                const nx = Math.sin(phi) * Math.cos(theta);
                const ny = Math.sin(phi) * Math.sin(theta);
                const nz = Math.cos(phi);
                
                heightmap[index] = this.generateElevation(nx, ny, nz);
            }
        }
        
        return heightmap;
    }

    /**
     * Generuje gradient kolorów dla wizualizacji temperatury
     * @param {number} temperature - Temperatura (-50 do 50)
     * @returns {Object} Kolor RGB {r, g, b}
     */
    getTemperatureColor(temperature) {
        // Normalizuj temperaturę do 0-1
        const normalized = (temperature + 50) / 100;
        
        if (normalized < 0.25) {
            // Bardzo zimno - niebieski do cyan
            const t = normalized / 0.25;
            return {
                r: 0,
                g: t * 100,
                b: 255
            };
        } else if (normalized < 0.5) {
            // Zimno - cyan do zielony
            const t = (normalized - 0.25) / 0.25;
            return {
                r: 0,
                g: 100 + t * 155,
                b: 255 - t * 155
            };
        } else if (normalized < 0.75) {
            // Ciepło - zielony do żółty
            const t = (normalized - 0.5) / 0.25;
            return {
                r: t * 255,
                g: 255,
                b: 0
            };
        } else {
            // Bardzo gorąco - żółty do czerwony
            const t = (normalized - 0.75) / 0.25;
            return {
                r: 255,
                g: 255 - t * 155,
                b: 0
            };
        }
    }

    /**
     * Generuje mapę klimatu
     * @param {number} width - Szerokość mapy
     * @param {number} height - Wysokość mapy
     * @param {number} baseTemperature - Podstawowa temperatura
     * @returns {Object} Canvas z mapą klimatu
     */
    generateClimateMap(width, height, baseTemperature) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        const imageData = ctx.createImageData(width, height);
        const data = imageData.data;
        
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const index = (y * width + x) * 4;
                
                // Oblicz szerokość geograficzną
                const latitude = (y / height - 0.5) * Math.PI;
                
                // Temperatura maleje w kierunku biegunów
                const latitudeFactor = Math.cos(latitude);
                const temperature = baseTemperature * latitudeFactor;
                
                // Dodaj szum dla realizmu
                const noise = (Math.random() - 0.5) * 10;
                const finalTemp = temperature + noise;
                
                const color = this.getTemperatureColor(finalTemp);
                
                data[index] = color.r;
                data[index + 1] = color.g;
                data[index + 2] = color.b;
                data[index + 3] = 255;
            }
        }
        
        ctx.putImageData(imageData, 0, 0);
        return canvas;
    }

    /**
     * Generuje mapę wilgotności
     * @param {number} width - Szerokość mapy
     * @param {number} height - Wysokość mapy
     * @param {number} waterLevel - Poziom wody (0-100)
     * @returns {Object} Canvas z mapą wilgotności
     */
    generateHumidityMap(width, height, waterLevel) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        const imageData = ctx.createImageData(width, height);
        const data = imageData.data;
        
        const waterLevelNormalized = waterLevel / 100;
        
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const index = (y * width + x) * 4;
                
                const theta = (x / width) * Math.PI * 2;
                const phi = (y / height) * Math.PI;
                
                const nx = Math.sin(phi) * Math.cos(theta);
                const ny = Math.sin(phi) * Math.sin(theta);
                const nz = Math.cos(phi);
                
                const elevation = this.generateElevation(nx, ny, nz);
                
                // Wilgotność wyższa przy wodzie
                let humidity;
                if (elevation < waterLevelNormalized) {
                    humidity = 1.0;
                } else {
                    const distanceFromWater = elevation - waterLevelNormalized;
                    humidity = Math.max(0, 1 - distanceFromWater * 2);
                }
                
                // Gradient od brązowego (sucho) do niebieskiego (wilgotno)
                const r = 139 - humidity * 100;
                const g = 90 + humidity * 90;
                const b = 43 + humidity * 212;
                
                data[index] = r;
                data[index + 1] = g;
                data[index + 2] = b;
                data[index + 3] = 255;
            }
        }
        
        ctx.putImageData(imageData, 0, 0);
        return canvas;
    }

    /**
     * Pobiera teksturę canvas
     * @returns {HTMLCanvasElement} Canvas z teksturą
     */
    getCanvas() {
        return this.canvas;
    }

    /**
     * Pobiera dane tekstury
     * @returns {Uint8ClampedArray} Dane tekstury
     */
    getTextureData() {
        return this.textureData;
    }
}