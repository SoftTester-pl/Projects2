/* ========================================
   🎮 PLANET GENERATOR 3D - MAIN GAME CLASS
   Główna klasa gry łącząca wszystkie moduły
   ======================================== */

import { CONFIG, RANDOM_EVENTS, PLANET_RESOURCES } from './config.js';
import { generatePlanetName, randomInt, chance } from './utils.js';
import { TerrainGenerator } from './TerrainGenerator.js';
import { Renderer3D } from './Renderer3D.js';
import { CivilizationManager } from './CivilizationManager.js';
import { EconomyManager } from './EconomyManager.js';
import { MilitaryManager } from './MilitaryManager.js';
import { UIManager } from './UIManager.js';
import { StarfieldRenderer } from './StarfieldRenderer.js';

/**
 * Główna klasa gry
 */
export class PlanetGame {
    constructor() {
        // Canvas elementy
        this.planetCanvas = document.getElementById('planetCanvas');
        this.starfieldCanvas = document.getElementById('starfield');
        
        // Inicjalizacja modułów
        this.terrainGenerator = new TerrainGenerator();
        this.renderer = new Renderer3D(this.planetCanvas);
        this.civilizationManager = new CivilizationManager();
        this.economyManager = new EconomyManager();
        this.militaryManager = new MilitaryManager();
        this.uiManager = new UIManager();
        this.starfieldRenderer = new StarfieldRenderer(this.starfieldCanvas);
        
        // Stan gry
        this.planet = null;
        this.sphereCanvas = null;
        this.textureData = null;
        this.simulationRunning = false;
        this.simulationInterval = null;
        
        // Kontrola myszy
        this.mouseDown = false;
        this.lastMouseX = 0;
        
        // Inicjalizacja
        this.initialize();
    }

    /**
     * Inicjalizuje grę
     */
    initialize() {
        // Ustaw tło gwiezdne
        this.starfieldRenderer.initialize();
        
        // Inicjalizuj UI
        this.uiManager.initializeEventListeners();
        
        // Obsługa myszy i dotyku
        this.setupInputHandlers();
        
        // Obsługa zmiany rozmiaru okna
        window.addEventListener('resize', () => {
            this.starfieldRenderer.refresh();
        });
        
        // Rozpocznij animację
        this.startAnimationLoop();
        
        // Generuj początkową planetę
        setTimeout(() => {
            this.generatePlanet();
        }, 100);
    }

    /**
     * Ustawia obsługę myszy i dotyku
     */
    setupInputHandlers() {
        // Mysz
        this.planetCanvas.addEventListener('mousedown', (e) => {
            this.mouseDown = true;
            this.lastMouseX = e.clientX;
        });

        document.addEventListener('mousemove', (e) => {
            if (this.mouseDown) {
                const deltaX = e.clientX - this.lastMouseX;
                const rotation = this.renderer.getRotation();
                this.renderer.setRotation(rotation + deltaX * 0.01);
                this.lastMouseX = e.clientX;
            }
        });

        document.addEventListener('mouseup', () => {
            this.mouseDown = false;
        });

        // Dotyk
        this.planetCanvas.addEventListener('touchstart', (e) => {
            this.mouseDown = true;
            this.lastMouseX = e.touches[0].clientX;
            e.preventDefault();
        });

        this.planetCanvas.addEventListener('touchmove', (e) => {
            if (this.mouseDown) {
                const deltaX = e.touches[0].clientX - this.lastMouseX;
                const rotation = this.renderer.getRotation();
                this.renderer.setRotation(rotation + deltaX * 0.01);
                this.lastMouseX = e.touches[0].clientX;
            }
            e.preventDefault();
        });

        this.planetCanvas.addEventListener('touchend', () => {
            this.mouseDown = false;
        });
    }

    /**
     * Generuje nową planetę
     */
    generatePlanet() {
        this.uiManager.showLoading(true);
        
        setTimeout(() => {
            // Pobierz parametry z UI
            const params = this.getPlanetParameters();
            
            // Utwórz obiekt planety
            this.planet = {
                name: generatePlanetName(),
                size: params.size,
                temperature: params.temperature,
                waterLevel: params.waterLevel,
                atmosphere: params.atmosphere,
                civilizations: []
            };
            
            // Generuj cywilizacje
            this.planet.civilizations = this.civilizationManager.generateCivilizations(
                params.civCount,
                params.techLevel
            );
            
            // Generuj teksturę planety
            const terrain = this.terrainGenerator.generateSphereTexture({
            temperature: this.planet.temperature,
            waterLevel: this.planet.waterLevel
            });

            this.sphereCanvas = terrain.canvas;
            this.textureData = terrain.textureData;

            // Zapisz seed dla możliwości odtworzenia planety
            this.planet.seed = { ...this.terrainGenerator.seed };

            // Generuj lokalizacje zasobów na podstawie terenu
            this.planet.resources = this.terrainGenerator.generateResourceLocations(
            this.planet.waterLevel
            );
            
            // Reset systemów
            this.economyManager.reset();
            this.militaryManager.reset();
            
            // Inicjalizuj początkowe szlaki handlowe
            this.initializeTradeRoutes();
            
            // Aktualizuj UI
            this.updateAllUI();
            
            this.uiManager.addEvent(`🌍 Planeta ${this.planet.name} została wygenerowana!`, 'success');
            this.uiManager.showLoading(false);
        }, 100);
    }

    /**
     * Pobiera parametry planety z UI
     * @returns {Object} Parametry planety
     */
    getPlanetParameters() {
        return {
            size: parseFloat(document.getElementById('planetSize')?.value || 1),
            temperature: parseFloat(document.getElementById('temperature')?.value || 15),
            waterLevel: parseFloat(document.getElementById('waterLevel')?.value || 70),
            atmosphere: parseFloat(document.getElementById('atmosphere')?.value || 1),
            civCount: parseInt(document.getElementById('civCount')?.value || 3),
            techLevel: parseInt(document.getElementById('techLevel')?.value || 5)
        };
    }

    /**
     * Inicjalizuje początkowe szlaki handlowe
     */
    initializeTradeRoutes() {
        const civCount = this.planet.civilizations.length;
        
        if (civCount > 1) {
            for (let i = 0; i < Math.min(2, civCount - 1); i++) {
                this.economyManager.createTradeRoute(i, (i + 1) % civCount, civCount);
            }
        }
    }

    /**
     * Rozpoczyna pętlę animacji
     */
    startAnimationLoop() {
        const animate = () => {
            if (this.planet && this.sphereCanvas && this.textureData) {
                // Automatyczna rotacja jeśli nie przeciągamy myszą
                const rotationSpeed = parseFloat(document.getElementById('rotationSpeed')?.value || 1);
                if (!this.mouseDown && rotationSpeed > 0) {
                    const rotation = this.renderer.getRotation();
                    this.renderer.setRotation(rotation + 0.005 * rotationSpeed);
                }
                
                // Renderuj planetę
                this.renderer.render(this.planet, this.sphereCanvas, this.textureData);
                
                // Renderuj overlay w zależności od widoku
                this.renderViewOverlay();
            }
            
            requestAnimationFrame(animate);
        };
        
        animate();
    }

    /**
     * Renderuje overlay dla aktualnego widoku
     */
    renderViewOverlay() {
        const centerX = this.planetCanvas.width / 2;
        const centerY = this.planetCanvas.height / 2;
        const radius = Math.min(this.planetCanvas.width, this.planetCanvas.height) * 
                      CONFIG.RENDER.PLANET_SIZE_MULTIPLIER * this.planet.size;
        
        const view = this.renderer.getView();
        
        switch(view) {
            case 'political':
                this.renderer.renderPoliticalBorders(
                    centerX, centerY, radius,
                    this.planet.civilizations
                );
                break;
            case 'trade':
                this.renderer.renderTradeRoutes(
                    centerX, centerY, radius,
                    this.economyManager.getTradeRoutes(),
                    this.planet.civilizations
                );
                break;
            case 'military':
                this.renderer.renderWars(
                    centerX, centerY, radius,
                    this.civilizationManager.getWars(),
                    this.planet.civilizations
                );
                this.renderer.renderWarships(
                    centerX, centerY, radius,
                    this.militaryManager.getWarships()
                );
                break;
            case 'colonies':
                this.renderer.renderStations(
                    centerX, centerY, radius,
                    this.militaryManager.getStations()
                );
                this.renderer.renderFleet(
                    centerX, centerY, radius,
                    this.militaryManager.getFleet()
                );
                break;
            case 'resources':
                this.renderer.drawResources(
                    centerX, centerY, radius,
                    this.planet.resources || []  // Użyj zasobów planety zamiast stałych
                );
                break;
        }
    }

    /**
     * Rozpoczyna symulację
     */
    startSimulation() {
        if (this.simulationRunning) return;
        
        this.simulationRunning = true;
        this.uiManager.updateSimulationButton(true);
        
        this.simulationInterval = setInterval(() => {
            this.simulateTurn();
        }, CONFIG.SIMULATION.TICK_INTERVAL);
    }

    /**
     * Zatrzymuje symulację
     */
    stopSimulation() {
        this.simulationRunning = false;
        this.uiManager.updateSimulationButton(false);
        
        if (this.simulationInterval) {
            clearInterval(this.simulationInterval);
            this.simulationInterval = null;
        }
    }

    /**
     * Przełącza symulację
     */
    toggleSimulation() {
        if (this.simulationRunning) {
            this.stopSimulation();
        } else {
            this.startSimulation();
        }
    }

    /**
     * Symuluje jedną turę gry
     */
    simulateTurn() {
        // Aktualizuj ekonomię
        const modifiers = {
            fleetCount: this.militaryManager.getFleet().length,
            warshipCount: this.militaryManager.getWarships().length,
            stationCount: this.militaryManager.getStations().length,
            stations: this.militaryManager.getStations()
        };
        
        this.economyManager.updateProduction(modifiers);
        this.economyManager.updateMarketPrices();
        
        // Symuluj wojny
        this.simulateWars();
        
        // Symuluj AI
        this.civilizationManager.simulateAI({ resources: this.economyManager.getResources() });
        
        // Aktualizuj cywilizacje
        this.civilizationManager.updatePopulations();
        this.civilizationManager.updateTechnology();
        
        // Losowe wydarzenia
        if (chance(CONFIG.SIMULATION.RANDOM_EVENT_CHANCE)) {
            this.triggerRandomEvent();
        }
        
        // Aktualizuj UI
        this.updateAllUI();
    }

    /**
     * Symuluje wojny
     */
    simulateWars() {
        const wars = this.civilizationManager.getWars();
        
        wars.forEach(war => {
            // Symuluj bitwę
            const battleResult = this.militaryManager.simulateBattle(war);
            
            if (battleResult) {
                if (battleResult.reward) {
                    this.economyManager.addResource('credits', battleResult.reward);
                }
            }
            
            // Sprawdź zakończenie wojny
            const warEnd = this.militaryManager.checkWarEnd(war);
            
            if (warEnd) {
                if (warEnd.type === 'victory') {
                    this.uiManager.addEvent(
                        `🏆 Zwycięstwo nad ${this.planet.civilizations[war.defender].name}!`,
                        'success'
                    );
                    this.economyManager.addResource('credits', warEnd.rewards.credits);
                    this.economyManager.addResource('minerals', warEnd.rewards.minerals);
                } else if (warEnd.type === 'defeat') {
                    this.uiManager.addEvent(
                        `💀 Przegrana z ${this.planet.civilizations[war.defender].name}`,
                        'error'
                    );
                }
                
                // Usuń wojnę
                this.civilizationManager.makePeace(war.attacker, war.defender);
            }
        });
    }

    /**
     * Wyzwala losowe wydarzenie
     */
    triggerRandomEvent() {
        const event = RANDOM_EVENTS[randomInt(0, RANDOM_EVENTS.length)];
        event.bonus(this);
        this.uiManager.addEvent(event.msg, event.type);
    }

    /**
     * Aktualizuje cały UI
     */
    updateAllUI() {
        if (!this.planet) return;
        
        this.uiManager.updatePlanetInfo(this.planet, this.planet.civilizations);
        this.uiManager.updateCivilizationsList(
            this.planet.civilizations,
            this.civilizationManager.getWars()
        );
        this.uiManager.updateEconomy(this.economyManager.getResources());
        this.uiManager.updateProductionDisplay(this.economyManager.getProductionRates());
        this.uiManager.updateMarket(this.economyManager.getMarketPrices());
        this.uiManager.updateTradeRoutes(
            this.economyManager.getTradeRoutes(),
            this.planet.civilizations
        );
        this.uiManager.updateFleetList(
            this.militaryManager.getFleet(),
            (shipId, target) => this.launchColonyShip(shipId, target)
        );
        this.uiManager.updateStationsList(this.militaryManager.getStations());
        this.uiManager.updateDiplomacy(
            this.civilizationManager.getWars(),
            this.civilizationManager.getAlliances(),
            this.planet.civilizations
        );
        this.uiManager.updateMilitary(
            this.militaryManager.getWarships(),
            this.civilizationManager.getWars(),
            this.planet.civilizations
        );
        this.uiManager.updateCivilizationDropdown(this.planet.civilizations);
        this.uiManager.updateBattleLog(this.militaryManager.getBattleLog());
    }

    /**
     * Buduje statek kolonizacyjny
     */
    buildColonyShip() {
        if (this.economyManager.purchase('colony_ship')) {
            this.militaryManager.buildColonyShip();
            this.uiManager.addEvent('🚀 Zbudowano statek kolonizacyjny', 'success');
            this.updateAllUI();
        } else {
            this.uiManager.addEvent('⚠️ Niewystarczające kredyty!', 'error');
        }
    }

    /**
     * Wysyła statek kolonizacyjny
     */
    launchColonyShip(shipId, target) {
        if (this.militaryManager.launchColonyShip(shipId, target)) {
            this.uiManager.addEvent(`🛸 Wysłano statek do: ${target}`, 'success');
            
            // Po kolonizacji zaktualizuj produkcję
            setTimeout(() => {
                const production = this.militaryManager.getStationProduction();
                this.economyManager.productionRates.credits += production.credits;
                this.economyManager.productionRates.minerals += production.minerals;
                this.updateAllUI();
            }, CONFIG.FLEET.TRAVEL_TIME + CONFIG.FLEET.COLONIZATION_TIME + 100);
        }
    }

    /**
     * Buduje okręt wojenny
     */
    buildWarship() {
        if (this.economyManager.purchase('warship')) {
            this.militaryManager.buildWarship();
            this.uiManager.addEvent('🚁 Zbudowano okręt wojenny', 'success');
            this.updateAllUI();
        } else {
            this.uiManager.addEvent('⚠️ Niewystarczające kredyty!', 'error');
        }
    }

    /**
     * Wypowiada wojnę
     */
    declareWar() {
        const targetId = parseInt(document.getElementById('targetCiv')?.value);
        if (!targetId && targetId !== 0) {
            this.uiManager.addEvent('⚠️ Wybierz cel!', 'error');
            return;
        }
        
        const war = this.civilizationManager.declareWar(0, targetId);
        
        if (war) {
            this.uiManager.addEvent(
                `⚔️ Wypowiedziano wojnę: ${this.planet.civilizations[targetId].name}!`,
                'war'
            );
            this.militaryManager.addBattleLog(
                `Wojna rozpoczęta! Twoje siły: ${war.attackerStrength} vs ${war.defenderStrength}`
            );
            this.updateAllUI();
        } else {
            this.uiManager.addEvent('⚠️ Już jesteś w stanie wojny z tą cywilizacją!', 'error');
        }
    }

    /**
     * Proponuje pokój
     */
    proposePeaceTreaty() {
        const targetId = parseInt(document.getElementById('targetCiv')?.value);
        if (!targetId && targetId !== 0) {
            this.uiManager.addEvent('⚠️ Wybierz cywilizację!', 'error');
            return;
        }
        
        const relation = this.civilizationManager.getRelation(targetId, 0);
        
        if (this.civilizationManager.makePeace(0, targetId)) {
            this.uiManager.addEvent(
                `☮️ Pokój z ${this.planet.civilizations[targetId].name} został zawarty`,
                'success'
            );
            this.militaryManager.addBattleLog('Traktat pokojowy podpisany');
            this.updateAllUI();
        } else if (relation < CONFIG.DIPLOMACY.PEACE_TREATY_MIN_RELATION) {
            this.uiManager.addEvent(
                `❌ ${this.planet.civilizations[targetId].name} odrzuca propozycję pokoju`,
                'error'
            );
        } else {
            this.uiManager.addEvent('ℹ️ Nie jesteś w stanie wojny z tą cywilizacją', 'info');
        }
    }

    /**
     * Tworzy sojusz
     */
    formAlliance() {
        const targetId = parseInt(document.getElementById('targetCiv')?.value);
        if (!targetId && targetId !== 0) {
            this.uiManager.addEvent('⚠️ Wybierz cywilizację!', 'error');
            return;
        }
        
        const alliance = this.civilizationManager.formAlliance(0, targetId);
        
        if (alliance) {
            this.economyManager.addTradeBonus(alliance.tradeBonus);
            this.uiManager.addEvent(
                `🤝 Sojusz z ${this.planet.civilizations[targetId].name} został zawarty`,
                'success'
            );
            this.updateAllUI();
        } else {
            this.uiManager.addEvent(
                '⚠️ Relacje są zbyt słabe dla sojuszu (wymagane: 50+)',
                'error'
            );
        }
    }

    /**
     * Wysyła dar
     */
    sendGift() {
        const targetId = parseInt(document.getElementById('targetCiv')?.value);
        if (!targetId && targetId !== 0) {
            this.uiManager.addEvent('⚠️ Wybierz cywilizację!', 'error');
            return;
        }
        
        if (this.economyManager.purchase('gift')) {
            this.civilizationManager.sendGift(0, targetId);
            this.uiManager.addEvent(
                `🎁 Wysłano dar do ${this.planet.civilizations[targetId].name} (+20 relacji)`,
                'success'
            );
            this.updateAllUI();
        } else {
            this.uiManager.addEvent('⚠️ Niewystarczające kredyty!', 'error');
        }
    }

    /**
     * Ustanawia szlak handlowy
     */
    establishTradeRoute() {
        if (this.planet.civilizations.length < 2) {
            this.uiManager.addEvent('⚠️ Brak partnerów handlowych!', 'error');
            return;
        }
        
        const to = randomInt(1, this.planet.civilizations.length);
        const route = this.economyManager.createTradeRoute(0, to, this.planet.civilizations.length);
        
        if (route) {
            this.uiManager.addEvent(
                `📦 Ustanowiono nowy szlak handlowy (+${Math.floor(route.value / 10)} ¢/turę)`,
                'success'
            );
            this.updateAllUI();
        } else {
            this.uiManager.addEvent('⚠️ Niewystarczające kredyty!', 'error');
        }
    }

    /**
     * Kupuje zasób
     */
    buyResource(type) {
        if (this.economyManager.buyResource(type)) {
            this.uiManager.addEvent(`⚡ Zakupiono ${type}`, 'success');
            this.updateAllUI();
        } else {
            this.uiManager.addEvent('⚠️ Niewystarczające kredyty!', 'error');
        }
    }

    /**
     * Sprzedaje zasób
     */
    sellResource(type) {
        if (this.economyManager.sellResource(type)) {
            this.uiManager.addEvent(`💰 Sprzedano ${type}`, 'success');
            this.updateAllUI();
        } else {
            this.uiManager.addEvent('⚠️ Niewystarczające zasoby!', 'error');
        }
    }

    /**
     * Przeprowadza rajd
     */
    conductRaid(warId) {
        const war = this.civilizationManager.getWars().find(w => w.id === warId);
        if (!war) return;
        
        const raid = this.militaryManager.conductRaid(war);
        
        if (raid) {
            if (raid.success) {
                this.economyManager.addResource('credits', raid.loot);
                this.uiManager.addEvent(`💰 Udany rajd! +${raid.loot} kredytów`, 'success');
            } else {
                this.uiManager.addEvent('❌ Rajd nieudany', 'error');
            }
            this.updateAllUI();
        } else {
            this.uiManager.addEvent('⚠️ Brak okrętów wojennych!', 'error');
        }
    }

    /**
     * Ustawia widok planety
     */
    setView(view) {
        this.renderer.setView(view);
        this.uiManager.setView(view);
    }

    /**
     * Resetuje widok (rotację)
     */
    resetView() {
        this.renderer.setRotation(0);
    }

    /**
     * Losuje wszystkie parametry i generuje planetę
     */
    randomizeAll() {
        document.getElementById('planetSize').value = (Math.random() * 1.1 + 0.3).toFixed(1);
        document.getElementById('rotationSpeed').value = (Math.random() * 2 + 0.5).toFixed(1);
        document.getElementById('temperature').value = Math.floor(Math.random() * 80 - 30);
        document.getElementById('waterLevel').value = Math.floor(Math.random() * 80 + 10);
        document.getElementById('atmosphere').value = (Math.random() * 2 + 0.5).toFixed(1);
        document.getElementById('civCount').value = Math.floor(Math.random() * 6) + 2;
        document.getElementById('techLevel').value = Math.floor(Math.random() * 8) + 2;
        
        document.querySelectorAll('input[type="range"]').forEach(input => {
            this.uiManager.updateSliderValue(input);
        });
        
        this.generatePlanet();
    }

    /**
     * Regeneruje tylko teren (zachowuje parametry)
     */
    regenerateTerrain() {
    if (!this.planet) {
        this.uiManager.addEvent('⚠️ Najpierw wygeneruj planetę!', 'error');
        return;
    }
    
    // Generuj nową teksturę z tymi samymi parametrami
    const terrain = this.terrainGenerator.generateSphereTexture({
        temperature: this.planet.temperature,
        waterLevel: this.planet.waterLevel
    });
    
    this.sphereCanvas = terrain.canvas;
    this.textureData = terrain.textureData;
    this.planet.seed = { ...this.terrainGenerator.seed };
    
    // Regeneruj również zasoby dla nowego terenu
    this.planet.resources = this.terrainGenerator.generateResourceLocations(
        this.planet.waterLevel
    );
    
    this.uiManager.addEvent('🗺️ Wygenerowano nowy teren i zasoby', 'info');
    }

    /**
     * Eksportuje stan gry
     */
    exportPlanet() {
        if (!this.planet) {
            alert('Najpierw wygeneruj planetę!');
            return;
        }
        
        const data = {
            planet: this.planet,
            economy: this.economyManager.exportState(),
            military: this.militaryManager.exportState(),
            civilizations: this.civilizationManager.exportState(),
            timestamp: Date.now()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.planet.name.replace(/\s+/g, '_')}.json`;
        a.click();
        
        this.uiManager.addEvent('💾 Planeta wyeksportowana', 'success');
    }

    /**
     * Przełącza zakładkę
     */
    switchTab(tabName) {
        this.uiManager.switchTab(tabName);
    }
}