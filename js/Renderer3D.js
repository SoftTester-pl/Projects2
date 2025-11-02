/* ========================================
   🎨 PLANET GENERATOR 3D - 3D RENDERER
   Silnik renderowania planety 3D
   ======================================== */

import { CONFIG } from './config.js';
import { cartesianToSpherical, sphericalToCartesian } from './utils.js';

/**
 * Klasa renderująca planetę w 3D
 */
export class Renderer3D {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.rotation = 0;
        this.currentView = 'terrain';
    }

    /**
     * Główna funkcja renderowania planety
     * @param {Object} planet - Obiekt planety
     * @param {HTMLCanvasElement} sphereCanvas - Canvas z teksturą
     * @param {Uint8ClampedArray} textureData - Dane tekstury
     */
    render(planet, sphereCanvas, textureData) {
        if (!planet || !sphereCanvas) return;
        
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const radius = Math.min(this.canvas.width, this.canvas.height) * 
                      CONFIG.RENDER.PLANET_SIZE_MULTIPLIER * planet.size;
        
        // Czyść canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Rysuj atmosferę
        if (planet.atmosphere > 0) {
            this.renderAtmosphere(centerX, centerY, radius, planet.atmosphere);
        }
        
        // Rysuj planetę
        this.renderPlanetSphere(centerX, centerY, radius, sphereCanvas, textureData);
        
        // Dodaj efekty świetlne
        this.renderHighlight(centerX, centerY, radius);
        this.renderShadow(centerX, centerY, radius);
    }

    /**
     * Renderuje atmosferę planety
     * @param {number} centerX - Środek X
     * @param {number} centerY - Środek Y
     * @param {number} radius - Promień planety
     * @param {number} atmosphere - Grubość atmosfery
     */
    renderAtmosphere(centerX, centerY, radius, atmosphere) {
        const atmosRadius = radius + CONFIG.RENDER.ATMOSPHERE_MULTIPLIER * atmosphere;
        
        const gradient = this.ctx.createRadialGradient(
            centerX, centerY, radius,
            centerX, centerY, atmosRadius
        );
        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(0.7, 'rgba(100, 150, 255, 0.05)');
        gradient.addColorStop(1, 'rgba(100, 150, 255, 0)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, atmosRadius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    /**
     * Renderuje sferę planety z mapowaniem tekstury
     * @param {number} centerX - Środek X
     * @param {number} centerY - Środek Y
     * @param {number} radius - Promień planety
     * @param {HTMLCanvasElement} sphereCanvas - Canvas z teksturą
     * @param {Uint8ClampedArray} textureData - Dane tekstury
     */
    renderPlanetSphere(centerX, centerY, radius, sphereCanvas, textureData) {
        this.ctx.save();
        
        // Tworzymy bufor dla wydajności
        const diameter = Math.ceil(radius * 2);
        const imageData = this.ctx.createImageData(diameter, diameter);
        const data = imageData.data;
        
        // Renderuj każdy piksel sfery
        for (let py = 0; py < diameter; py++) {
            for (let px = 0; px < diameter; px++) {
                // Pozycja względem centrum
                const x = px - radius;
                const y = py - radius;
                
                // Sprawdź czy piksel jest w obrębie koła
                const distanceSquared = x * x + y * y;
                if (distanceSquared <= radius * radius) {
                    // Oblicz pozycję 3D na sferze
                    const z = Math.sqrt(radius * radius - distanceSquared);
                    
                    // Normalizuj do wektorów jednostkowych
                    const nx = x / radius;
                    const ny = y / radius;
                    const nz = z / radius;
                    
                    // Konwertuj na współrzędne sferyczne
                    let longitude = Math.atan2(nx, nz);
                    const latitude = Math.asin(ny);
                    
                    // Dodaj rotację do longitude (obrót z zachodu na wschód)
                    longitude = longitude - this.rotation;
                    
                    // Normalizuj longitude do zakresu 0-1 dla tekstury
                    let u = (longitude + Math.PI) / (2 * Math.PI);
                    const v = (latitude + Math.PI / 2) / Math.PI;
                    
                    // Zapewnij że współrzędne są w zakresie [0, 1]
                    u = ((u % 1) + 1) % 1;
                    
                    // Mapuj na współrzędne tekstury
                    const texX = Math.floor(u * sphereCanvas.width);
                    const texY = Math.floor(v * sphereCanvas.height);
                    
                    // Pobierz kolor z tekstury
                    const texIndex = (texY * sphereCanvas.width + texX) * 4;
                    
                    if (textureData) {
                        const r = textureData[texIndex];
                        const g = textureData[texIndex + 1];
                        const b = textureData[texIndex + 2];
                        
                        // Oblicz oświetlenie (światło z lewej górnej strony)
                        const lighting = this.calculateLighting(nx, ny, nz);
                        
                        // Oblicz zanikanie na krawędziach (efekt atmosferyczny)
                        const edgeFactor = 1 - (distanceSquared / (radius * radius));
                        const edgeLighting = 0.7 + edgeFactor * 0.3;
                        
                        // Zastosuj oświetlenie
                        const finalLighting = lighting * edgeLighting;
                        
                        // Ustaw piksel w image data
                        const imgIndex = (py * diameter + px) * 4;
                        data[imgIndex] = Math.min(255, r * finalLighting);
                        data[imgIndex + 1] = Math.min(255, g * finalLighting);
                        data[imgIndex + 2] = Math.min(255, b * finalLighting);
                        data[imgIndex + 3] = 255;
                    }
                }
            }
        }
        
        // Rysuj image data na canvas
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = diameter;
        tempCanvas.height = diameter;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.putImageData(imageData, 0, 0);
        
        this.ctx.drawImage(tempCanvas, centerX - radius, centerY - radius);
        
        this.ctx.restore();
    }

    /**
     * Oblicza oświetlenie dla punktu na sferze
     * @param {number} nx - Normalized X
     * @param {number} ny - Normalized Y
     * @param {number} nz - Normalized Z
     * @returns {number} Wartość oświetlenia (0-1)
     */
    calculateLighting(nx, ny, nz) {
        // Kierunek światła (z lewej górnej strony)
        const lightX = -0.5;
        const lightY = -0.5;
        const lightZ = 0.7;
        
        // Oblicz iloczyn skalarny dla oświetlenia
        const dotProduct = nx * lightX + ny * lightY + nz * lightZ;
        
        // Minimum aby nie było całkiem czarno
        return Math.max(CONFIG.RENDER.MIN_LIGHTING, dotProduct);
    }

    /**
     * Renderuje efekt połysku (highlight)
     * @param {number} centerX - Środek X
     * @param {number} centerY - Środek Y
     * @param {number} radius - Promień planety
     */
    renderHighlight(centerX, centerY, radius) {
        const highlight = this.ctx.createRadialGradient(
            centerX - radius * 0.3, centerY - radius * 0.3, 0,
            centerX - radius * 0.1, centerY - radius * 0.1, radius * 0.5
        );
        highlight.addColorStop(0, `rgba(255, 255, 255, ${CONFIG.RENDER.HIGHLIGHT_OPACITY})`);
        highlight.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)');
        highlight.addColorStop(1, 'transparent');
        
        this.ctx.save();
        this.ctx.globalCompositeOperation = 'screen';
        this.ctx.fillStyle = highlight;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
    }

    /**
     * Renderuje cień planety
     * @param {number} centerX - Środek X
     * @param {number} centerY - Środek Y
     * @param {number} radius - Promień planety
     */
    renderShadow(centerX, centerY, radius) {
        const shadow = this.ctx.createRadialGradient(
            centerX, centerY, radius * 0.9,
            centerX, centerY, radius
        );
        shadow.addColorStop(0, 'transparent');
        shadow.addColorStop(0.8, 'transparent');
        shadow.addColorStop(1, `rgba(0, 0, 0, ${CONFIG.RENDER.SHADOW_OPACITY})`);
        
        this.ctx.fillStyle = shadow;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    /**
     * Renderuje granice polityczne cywilizacji
     * @param {number} centerX - Środek X
     * @param {number} centerY - Środek Y
     * @param {number} radius - Promień planety
     * @param {Array} civilizations - Tablica cywilizacji
     */
    renderPoliticalBorders(centerX, centerY, radius, civilizations) {
        if (!civilizations || civilizations.length === 0) return;
        
        this.ctx.save();
        this.ctx.globalAlpha = 0.6;
        
        civilizations.forEach((civ, index) => {
            // Pozycja cywilizacji na sferze
            const baseLon = (index / civilizations.length) * Math.PI * 2;
            const baseLat = (Math.random() - 0.5) * Math.PI * 0.6;
            
            // Zastosuj rotację planety
            const lon = baseLon - this.rotation;
            
            // Sprawdź czy cywilizacja jest widoczna (na przedniej stronie planety)
            const cosLon = Math.cos(lon);
            if (cosLon > 0) {
                // Konwertuj współrzędne sferyczne na 2D
                const pos = sphericalToCartesian(lon, baseLat, 1);
                
                // Projekcja na płaszczyznę 2D
                const x = centerX + pos.x * radius * 0.8;
                const y = centerY + pos.y * radius * 0.8;
                
                // Skaluj rozmiar terytorium w zależności od pozycji na sferze
                const scale = pos.z;
                const territoryRadius = radius * 0.2 * scale;
                
                // Rysuj terytorium
                const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, territoryRadius);
                gradient.addColorStop(0, civ.color + 'aa');
                gradient.addColorStop(0.5, civ.color + '44');
                gradient.addColorStop(1, civ.color + '00');
                
                this.ctx.fillStyle = gradient;
                this.ctx.globalAlpha = cosLon * 0.8;
                this.ctx.beginPath();
                this.ctx.arc(x, y, territoryRadius, 0, Math.PI * 2);
                this.ctx.fill();
                
                // Rysuj nazwę cywilizacji
                if (cosLon > 0.3) {
                    this.ctx.globalAlpha = cosLon;
                    this.ctx.fillStyle = '#fff';
                    this.ctx.font = `${10 * scale}px Arial`;
                    this.ctx.fillText(civ.name, x - 30 * scale, y - territoryRadius - 5);
                }
            }
        });
        
        this.ctx.restore();
    }

    /**
     * Renderuje zasoby na planecie - STACJONARNE WZGLĘDEM TERENU
     * @param {number} centerX - Środek X
     * @param {number} centerY - Środek Y
     * @param {number} radius - Promień planety
     * @param {Array} resources - Tablica zasobów
     */
    drawResources(centerX, centerY, radius, resources) {
        // Zabezpieczenie przed undefined
        if (!resources || !Array.isArray(resources)) {
            console.warn('Brak zasobów do wyświetlenia');
            return;
        }
        
        this.ctx.save();
        
        resources.forEach(res => {
            // KLUCZOWE: Zasoby mają stałe współrzędne (longitude, latitude)
            // Rotacja planety jest aplikowana przez ODJĘCIE rotation od longitude
            // (tak samo jak w przypadku tekstury planety)
            const longitude = res.longitude - this.rotation;
            const latitude = res.latitude;
            
            // Konwertuj współrzędne sferyczne na kartezjańskie
            // Używamy tej samej konwencji co w renderPlanetSphere
            const pos = sphericalToCartesian(longitude, latitude, 1);
            
            // Sprawdź czy zasób jest widoczny (na przedniej półkuli)
            if (pos.z > 0) {
                // Pozycja na ekranie - zasoby są dokładnie na powierzchni planety
                const x = centerX + pos.x * radius * 0.98;
                const y = centerY + pos.y * radius * 0.98;
                
                // Przezroczystość zależy od tego jak bardzo z przodu jest zasób
                const alpha = Math.pow(pos.z, 0.7); // Łagodniejsze zanikanie
                
                // Tło dla lepszej widoczności
                this.ctx.globalAlpha = alpha * 0.4;
                this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                this.ctx.beginPath();
                this.ctx.arc(x, y, 16, 0, Math.PI * 2);
                this.ctx.fill();
                
                // Ikona zasobu
                this.ctx.globalAlpha = alpha;
                this.ctx.font = 'bold 22px Arial';
                this.ctx.fillText(res.type, x - 11, y + 7);
                
                // Nazwa zasobu (tylko gdy dobrze widoczny)
                if (pos.z > 0.5) {
                    this.ctx.globalAlpha = alpha * 0.9;
                    this.ctx.font = 'bold 10px Arial';
                    this.ctx.fillStyle = '#fff';
                    this.ctx.strokeStyle = '#000';
                    this.ctx.lineWidth = 2;
                    this.ctx.strokeText(res.name, x - 18, y + 24);
                    this.ctx.fillText(res.name, x - 18, y + 24);
                }
            }
        });
        
        this.ctx.restore();
    }

    /**
     * Renderuje szlaki handlowe
     * @param {number} centerX - Środek X
     * @param {number} centerY - Środek Y
     * @param {number} radius - Promień planety
     * @param {Array} tradeRoutes - Tablica szlaków handlowych
     * @param {Array} civilizations - Tablica cywilizacji
     */
    renderTradeRoutes(centerX, centerY, radius, tradeRoutes, civilizations) {
        this.ctx.save();
        this.ctx.strokeStyle = '#667eea';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        this.ctx.globalAlpha = 0.6;
        
        tradeRoutes.forEach(route => {
            if (route.from < civilizations.length && route.to < civilizations.length) {
                const angle1 = (route.from / civilizations.length) * Math.PI * 2 - this.rotation;
                const angle2 = (route.to / civilizations.length) * Math.PI * 2 - this.rotation;
                
                const x1 = centerX + Math.sin(angle1) * radius * 0.8;
                const y1 = centerY;
                const x2 = centerX + Math.sin(angle2) * radius * 0.8;
                const y2 = centerY;
                
                this.ctx.beginPath();
                this.ctx.moveTo(x1, y1);
                this.ctx.quadraticCurveTo(centerX, centerY - radius * 0.3, x2, y2);
                this.ctx.stroke();
                
                // Rysuj wartość handlu
                this.ctx.fillStyle = '#ffd700';
                this.ctx.font = '12px Arial';
                const midX = (x1 + x2) / 2;
                const midY = (y1 + y2) / 2 - 10;
                this.ctx.fillText(`+${route.value}¢`, midX, midY);
            }
        });
        
        this.ctx.restore();
    }

    /**
     * Renderuje stacje orbitalne
     * @param {number} centerX - Środek X
     * @param {number} centerY - Środek Y
     * @param {number} radius - Promień planety
     * @param {Array} stations - Tablica stacji
     */
    renderStations(centerX, centerY, radius, stations) {
        stations.forEach((station, index) => {
            const angle = station.orbit - this.rotation;
            const orbitRadius = radius * 1.2;
            
            const pos = sphericalToCartesian(angle, 0, 1);
            
            if (pos.z > 0) {
                const x = centerX + pos.x * orbitRadius;
                const y = centerY + Math.sin(index * 0.5) * radius * 0.2;
                
                this.ctx.save();
                this.ctx.globalAlpha = pos.z;
                this.ctx.fillStyle = '#fff';
                this.ctx.font = '14px Arial';
                this.ctx.fillText('🛰️', x - 7, y + 5);
                
                this.ctx.font = '10px Arial';
                this.ctx.fillText(station.name, x - 20, y + 20);
                this.ctx.restore();
            }
        });
    }

    /**
     * Renderuje statki kolonizacyjne
     * @param {number} centerX - Środek X
     * @param {number} centerY - Środek Y
     * @param {number} radius - Promień planety
     * @param {Array} fleet - Tablica statków
     */
    renderFleet(centerX, centerY, radius, fleet) {
        fleet.forEach((ship, index) => {
            if (ship.status === 'traveling') {
                const orbitRadius = radius * 1.3;
                const angle = (Date.now() * 0.0001 * ship.speed + index) % (Math.PI * 2);
                
                const pos = sphericalToCartesian(angle, 0, 1);
                
                if (pos.z > 0) {
                    const x = centerX + pos.x * orbitRadius;
                    const y = centerY;
                    
                    this.ctx.save();
                    this.ctx.globalAlpha = pos.z;
                    this.ctx.fillStyle = '#667eea';
                    this.ctx.font = '16px Arial';
                    this.ctx.fillText('🚀', x - 8, y + 5);
                    this.ctx.restore();
                }
            }
        });
    }

    /**
     * Renderuje okręty wojenne
     * @param {number} centerX - Środek X
     * @param {number} centerY - Środek Y
     * @param {number} radius - Promień planety
     * @param {Array} warships - Tablica okrętów
     */
    renderWarships(centerX, centerY, radius, warships) {
        warships.forEach((ship, index) => {
            const angle = (Date.now() * 0.0002 * ship.speed + index) % (Math.PI * 2) - this.rotation;
            const distance = radius * 1.4;
            
            const x = centerX + Math.sin(angle) * distance;
            const y = centerY + Math.sin(angle * 0.5) * distance * 0.3;
            
            this.ctx.save();
            this.ctx.fillStyle = ship.status === 'combat' ? '#ff4444' : '#667eea';
            this.ctx.font = '16px Arial';
            this.ctx.fillText('🚁', x - 8, y + 5);
            this.ctx.restore();
        });
    }

    /**
     * Renderuje aktywne wojny
     * @param {number} centerX - Środek X
     * @param {number} centerY - Środek Y
     * @param {number} radius - Promień planety
     * @param {Array} wars - Tablica wojen
     * @param {Array} civilizations - Tablica cywilizacji
     */
    renderWars(centerX, centerY, radius, wars, civilizations) {
        wars.forEach(war => {
            if (war.attacker < civilizations.length && war.defender < civilizations.length) {
                const angle1 = (war.attacker / civilizations.length) * Math.PI * 2 - this.rotation;
                const angle2 = (war.defender / civilizations.length) * Math.PI * 2 - this.rotation;
                
                const x1 = centerX + Math.sin(angle1) * radius * 0.7;
                const y1 = centerY;
                const x2 = centerX + Math.sin(angle2) * radius * 0.7;
                const y2 = centerY;
                
                this.ctx.save();
                this.ctx.strokeStyle = '#ff4444';
                this.ctx.lineWidth = 3;
                this.ctx.globalAlpha = 0.7;
                this.ctx.setLineDash([10, 5]);
                
                this.ctx.beginPath();
                this.ctx.moveTo(x1, y1);
                this.ctx.lineTo(x2, y2);
                this.ctx.stroke();
                
                this.ctx.fillStyle = '#ff4444';
                this.ctx.font = '20px Arial';
                this.ctx.fillText('⚔️', (x1 + x2) / 2 - 10, (y1 + y2) / 2);
                
                this.ctx.font = '10px Arial';
                this.ctx.fillStyle = '#fff';
                this.ctx.fillText(`Siła: ${war.attackerStrength}`, x1 - 20, y1 + 20);
                this.ctx.fillText(`Siła: ${war.defenderStrength}`, x2 - 20, y2 + 20);
                
                this.ctx.restore();
            }
        });
    }

    /**
     * Ustawia rotację planety
     * @param {number} rotation - Kąt rotacji w radianach
     */
    setRotation(rotation) {
        this.rotation = rotation;
    }

    /**
     * Pobiera aktualną rotację
     * @returns {number} Kąt rotacji w radianach
     */
    getRotation() {
        return this.rotation;
    }

    /**
     * Ustawia aktualny widok
     * @param {string} view - Nazwa widoku
     */
    setView(view) {
        this.currentView = view;
    }

    /**
     * Pobiera aktualny widok
     * @returns {string} Nazwa widoku
     */
    getView() {
        return this.currentView;
    }
}