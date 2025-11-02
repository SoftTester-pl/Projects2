/* ========================================
   💰 PLANET GENERATOR 3D - ECONOMY MANAGER
   Zarządzanie ekonomią, zasobami i handlem
   ======================================== */

import { CONFIG } from './config.js';
import { randomInt, randomRange, clamp } from './utils.js';

/**
 * Klasa zarządzająca ekonomią
 */
export class EconomyManager {
    constructor() {
        this.resources = {
            credits: CONFIG.ECONOMY.STARTING_CREDITS,
            energy: CONFIG.ECONOMY.STARTING_ENERGY,
            minerals: CONFIG.ECONOMY.STARTING_MINERALS,
            research: CONFIG.ECONOMY.STARTING_RESEARCH
        };
        
        this.productionRates = {
            credits: CONFIG.ECONOMY.BASE_PRODUCTION.credits,
            energy: CONFIG.ECONOMY.BASE_PRODUCTION.energy,
            minerals: CONFIG.ECONOMY.BASE_PRODUCTION.minerals,
            research: CONFIG.ECONOMY.BASE_PRODUCTION.research
        };
        
        this.marketPrices = {
            energy: CONFIG.ECONOMY.MARKET.INITIAL_ENERGY_PRICE,
            minerals: CONFIG.ECONOMY.MARKET.INITIAL_MINERALS_PRICE,
            research: CONFIG.ECONOMY.MARKET.INITIAL_RESEARCH_PRICE
        };
        
        this.tradeRoutes = [];
        this.productionBuildings = [];
        this.tradingHistory = [];
    }

    /**
     * Resetuje ekonomię do stanu początkowego
     */
    reset() {
        this.resources = {
            credits: CONFIG.ECONOMY.STARTING_CREDITS,
            energy: CONFIG.ECONOMY.STARTING_ENERGY,
            minerals: CONFIG.ECONOMY.STARTING_MINERALS,
            research: CONFIG.ECONOMY.STARTING_RESEARCH
        };
        
        this.productionRates = {
            credits: CONFIG.ECONOMY.BASE_PRODUCTION.credits,
            energy: CONFIG.ECONOMY.BASE_PRODUCTION.energy,
            minerals: CONFIG.ECONOMY.BASE_PRODUCTION.minerals,
            research: CONFIG.ECONOMY.BASE_PRODUCTION.research
        };
        
        this.tradeRoutes = [];
        this.productionBuildings = [];
        this.tradingHistory = [];
    }

    /**
     * Aktualizuje produkcję zasobów
     * @param {Object} modifiers - Modyfikatory produkcji (flota, stacje itp.)
     */
    updateProduction(modifiers = {}) {
        // Podstawowa produkcja
        this.resources.credits += this.productionRates.credits;
        this.resources.energy += this.productionRates.energy;
        this.resources.minerals += this.productionRates.minerals;
        this.resources.research += this.productionRates.research;
        
        // Koszty utrzymania
        if (modifiers.fleetCount) {
            this.resources.credits -= modifiers.fleetCount * CONFIG.ECONOMY.COSTS.FLEET_MAINTENANCE;
        }
        
        if (modifiers.warshipCount) {
            this.resources.credits -= modifiers.warshipCount * CONFIG.ECONOMY.COSTS.WARSHIP_MAINTENANCE;
        }
        
        if (modifiers.stationCount) {
            this.resources.energy -= modifiers.stationCount * CONFIG.ECONOMY.COSTS.STATION_MAINTENANCE;
        }
        
        // Produkcja ze stacji
        if (modifiers.stations) {
            modifiers.stations.forEach(station => {
                if (station.production) {
                    this.resources.credits += station.production.credits || 0;
                    this.resources.minerals += station.production.minerals || 0;
                }
            });
        }
        
        // Handel
        this.tradeRoutes.forEach(route => {
            if (route.active !== false) {
                this.resources.credits += route.value / 10;
            }
        });
        
        // Zapobiegaj ujemnym wartościom
        this.resources.credits = Math.max(0, this.resources.credits);
        this.resources.energy = Math.max(0, this.resources.energy);
        this.resources.minerals = Math.max(0, this.resources.minerals);
        this.resources.research = Math.max(0, this.resources.research);
    }

    /**
     * Aktualizuje ceny na rynku
     */
    updateMarketPrices() {
        const volatility = CONFIG.ECONOMY.MARKET.PRICE_VOLATILITY;
        
        // Energia
        this.marketPrices.energy += (Math.random() - 0.5) * volatility.energy * 2;
        this.marketPrices.energy = clamp(
            this.marketPrices.energy,
            CONFIG.ECONOMY.MARKET.MIN_ENERGY_PRICE,
            CONFIG.ECONOMY.MARKET.MAX_ENERGY_PRICE
        );
        
        // Minerały
        this.marketPrices.minerals += (Math.random() - 0.5) * volatility.minerals * 2;
        this.marketPrices.minerals = clamp(
            this.marketPrices.minerals,
            CONFIG.ECONOMY.MARKET.MIN_MINERALS_PRICE,
            CONFIG.ECONOMY.MARKET.MAX_MINERALS_PRICE
        );
        
        // Badania
        this.marketPrices.research += (Math.random() - 0.5) * volatility.research * 2;
        this.marketPrices.research = clamp(
            this.marketPrices.research,
            CONFIG.ECONOMY.MARKET.MIN_RESEARCH_PRICE,
            CONFIG.ECONOMY.MARKET.MAX_RESEARCH_PRICE
        );
    }

    /**
     * Kupuje zasób z rynku
     * @param {string} resourceType - Typ zasobu (energy, minerals, research)
     * @param {number} amount - Ilość do kupienia
     * @returns {boolean} Czy transakcja się powiodła
     */
    buyResource(resourceType, amount = 10) {
        const price = this.marketPrices[resourceType];
        const totalCost = price * (amount / 10);
        
        if (this.resources.credits >= totalCost) {
            this.resources.credits -= totalCost;
            this.resources[resourceType] += amount;
            
            this.recordTrade('buy', resourceType, amount, totalCost);
            
            // Cena rośnie po zakupie
            this.marketPrices[resourceType] *= 1.05;
            
            return true;
        }
        
        return false;
    }

    /**
     * Sprzedaje zasób na rynku
     * @param {string} resourceType - Typ zasobu (energy, minerals, research)
     * @param {number} amount - Ilość do sprzedania
     * @returns {boolean} Czy transakcja się powiodła
     */
    sellResource(resourceType, amount = 10) {
        if (this.resources[resourceType] >= amount) {
            const price = this.marketPrices[resourceType];
            const totalValue = price * (amount / 10);
            
            this.resources[resourceType] -= amount;
            this.resources.credits += totalValue;
            
            this.recordTrade('sell', resourceType, amount, totalValue);
            
            // Cena spada po sprzedaży
            this.marketPrices[resourceType] *= 0.95;
            
            return true;
        }
        
        return false;
    }

    /**
     * Zapisuje transakcję w historii
     * @param {string} type - Typ transakcji (buy/sell)
     * @param {string} resource - Typ zasobu
     * @param {number} amount - Ilość
     * @param {number} value - Wartość w kredytach
     */
    recordTrade(type, resource, amount, value) {
        this.tradingHistory.push({
            type,
            resource,
            amount,
            value,
            timestamp: Date.now()
        });
        
        // Zachowaj tylko ostatnie 100 transakcji
        if (this.tradingHistory.length > 100) {
            this.tradingHistory.shift();
        }
    }

    /**
     * Tworzy nowy szlak handlowy
     * @param {number} fromCivId - ID cywilizacji źródłowej
     * @param {number} toCivId - ID cywilizacji docelowej
     * @param {number} civilizationsCount - Liczba cywilizacji
     * @returns {Object|null} Utworzony szlak lub null
     */
    createTradeRoute(fromCivId, toCivId, civilizationsCount) {
        if (this.resources.credits < CONFIG.ECONOMY.COSTS.TRADE_ROUTE) {
            return null;
        }
        
        if (toCivId >= civilizationsCount) {
            return null;
        }
        
        this.resources.credits -= CONFIG.ECONOMY.COSTS.TRADE_ROUTE;
        
        const route = {
            id: Date.now(),
            from: fromCivId,
            to: toCivId,
            value: randomInt(
                CONFIG.ECONOMY.TRADE.MIN_ROUTE_VALUE,
                CONFIG.ECONOMY.TRADE.MAX_ROUTE_VALUE
            ),
            active: true,
            createdAt: Date.now()
        };
        
        this.tradeRoutes.push(route);
        
        // Zwiększ produkcję kredytów
        this.productionRates.credits += route.value / 10;
        
        return route;
    }

    /**
     * Zamyka szlak handlowy
     * @param {number} routeId - ID szlaku
     * @returns {boolean} Czy szlak został zamknięty
     */
    closeTradeRoute(routeId) {
        const index = this.tradeRoutes.findIndex(r => r.id === routeId);
        
        if (index === -1) {
            return false;
        }
        
        const route = this.tradeRoutes[index];
        
        // Zmniejsz produkcję kredytów
        this.productionRates.credits -= route.value / 10;
        
        this.tradeRoutes.splice(index, 1);
        return true;
    }

    /**
     * Dodaje bonus handlowy (np. z sojuszu)
     * @param {number} bonus - Wartość bonusu
     */
    addTradeBonus(bonus) {
        this.productionRates.credits += bonus;
    }

    /**
     * Usuwa bonus handlowy
     * @param {number} bonus - Wartość bonusu
     */
    removeTradeBonus(bonus) {
        this.productionRates.credits = Math.max(0, this.productionRates.credits - bonus);
    }

    /**
     * Buduje budynek produkcyjny
     * @param {string} type - Typ budynku
     * @returns {Object|null} Zbudowany budynek lub null
     */
    buildProductionBuilding(type) {
        const buildingTypes = {
            mine: {
                cost: 500,
                production: { minerals: 5 },
                name: 'Kopalnia'
            },
            powerPlant: {
                cost: 750,
                production: { energy: 10 },
                name: 'Elektrownia'
            },
            factory: {
                cost: 1000,
                production: { credits: 15 },
                name: 'Fabryka'
            },
            lab: {
                cost: 1500,
                production: { research: 5 },
                name: 'Laboratorium'
            }
        };
        
        const buildingConfig = buildingTypes[type];
        
        if (!buildingConfig || this.resources.credits < buildingConfig.cost) {
            return null;
        }
        
        this.resources.credits -= buildingConfig.cost;
        
        const building = {
            id: Date.now(),
            type: type,
            name: buildingConfig.name,
            production: buildingConfig.production,
            level: 1,
            createdAt: Date.now()
        };
        
        this.productionBuildings.push(building);
        
        // Dodaj produkcję
        Object.keys(buildingConfig.production).forEach(resource => {
            this.productionRates[resource] += buildingConfig.production[resource];
        });
        
        return building;
    }

    /**
     * Ulepsza budynek produkcyjny
     * @param {number} buildingId - ID budynku
     * @returns {boolean} Czy ulepszenie się powiodło
     */
    upgradeBuilding(buildingId) {
        const building = this.productionBuildings.find(b => b.id === buildingId);
        
        if (!building) {
            return false;
        }
        
        const upgradeCost = 500 * building.level;
        
        if (this.resources.credits < upgradeCost) {
            return false;
        }
        
        this.resources.credits -= upgradeCost;
        
        // Zwiększ produkcję
        Object.keys(building.production).forEach(resource => {
            const increase = building.production[resource] * 0.5;
            building.production[resource] += increase;
            this.productionRates[resource] += increase;
        });
        
        building.level++;
        
        return true;
    }

    /**
     * Sprawdza czy można kupić przedmiot
     * @param {string} itemType - Typ przedmiotu (colony_ship, warship, etc.)
     * @returns {boolean} Czy stać na przedmiot
     */
    canAfford(itemType) {
        const costs = CONFIG.ECONOMY.COSTS;
        
        const itemCosts = {
            'colony_ship': costs.COLONY_SHIP,
            'warship': costs.WARSHIP,
            'trade_route': costs.TRADE_ROUTE,
            'gift': costs.GIFT
        };
        
        const cost = itemCosts[itemType];
        
        if (!cost) {
            return false;
        }
        
        return this.resources.credits >= cost;
    }

    /**
     * Odejmuje koszt przedmiotu
     * @param {string} itemType - Typ przedmiotu
     * @returns {boolean} Czy transakcja się powiodła
     */
    purchase(itemType) {
        const costs = CONFIG.ECONOMY.COSTS;
        
        const itemCosts = {
            'colony_ship': costs.COLONY_SHIP,
            'warship': costs.WARSHIP,
            'trade_route': costs.TRADE_ROUTE,
            'gift': costs.GIFT
        };
        
        const cost = itemCosts[itemType];
        
        if (!cost || this.resources.credits < cost) {
            return false;
        }
        
        this.resources.credits -= cost;
        return true;
    }

    /**
     * Dodaje zasoby (np. z łupów)
     * @param {string} resourceType - Typ zasobu
     * @param {number} amount - Ilość
     */
    addResource(resourceType, amount) {
        if (this.resources.hasOwnProperty(resourceType)) {
            this.resources[resourceType] += amount;
        }
    }

    /**
     * Usuwa zasoby
     * @param {string} resourceType - Typ zasobu
     * @param {number} amount - Ilość
     * @returns {boolean} Czy operacja się powiodła
     */
    removeResource(resourceType, amount) {
        if (this.resources.hasOwnProperty(resourceType)) {
            if (this.resources[resourceType] >= amount) {
                this.resources[resourceType] -= amount;
                return true;
            }
        }
        return false;
    }

    /**
     * Oblicza całkowity bilans handlowy
     * @returns {number} Bilans w kredytach na turę
     */
    getTradeBalance() {
        return this.tradeRoutes.reduce((sum, route) => {
            return sum + (route.active ? route.value / 10 : 0);
        }, 0);
    }

    /**
     * Oblicza całkowitą produkcję zasobu
     * @param {string} resourceType - Typ zasobu
     * @returns {number} Produkcja na turę
     */
    getProductionRate(resourceType) {
        return this.productionRates[resourceType] || 0;
    }

    /**
     * Oblicza całkowite koszty utrzymania
     * @param {Object} modifiers - Modyfikatory (flota, stacje)
     * @returns {number} Koszty w kredytach na turę
     */
    getMaintenanceCosts(modifiers = {}) {
        let total = 0;
        
        if (modifiers.fleetCount) {
            total += modifiers.fleetCount * CONFIG.ECONOMY.COSTS.FLEET_MAINTENANCE;
        }
        
        if (modifiers.warshipCount) {
            total += modifiers.warshipCount * CONFIG.ECONOMY.COSTS.WARSHIP_MAINTENANCE;
        }
        
        return total;
    }

    /**
     * Pobiera zasoby
     * @returns {Object} Aktualne zasoby
     */
    getResources() {
        return { ...this.resources };
    }

    /**
     * Pobiera stawki produkcji
     * @returns {Object} Stawki produkcji
     */
    getProductionRates() {
        return { ...this.productionRates };
    }

    /**
     * Pobiera ceny rynkowe
     * @returns {Object} Aktualne ceny
     */
    getMarketPrices() {
        return { ...this.marketPrices };
    }

    /**
     * Pobiera szlaki handlowe
     * @returns {Array} Tablica szlaków
     */
    getTradeRoutes() {
        return [...this.tradeRoutes];
    }

    /**
     * Pobiera budynki produkcyjne
     * @returns {Array} Tablica budynków
     */
    getProductionBuildings() {
        return [...this.productionBuildings];
    }

    /**
     * Pobiera historię handlu
     * @param {number} limit - Maksymalna liczba wpisów
     * @returns {Array} Ostatnie transakcje
     */
    getTradingHistory(limit = 10) {
        return this.tradingHistory.slice(-limit);
    }

    /**
     * Oblicza statystyki ekonomiczne
     * @param {Object} modifiers - Modyfikatory
     * @returns {Object} Statystyki
     */
    getEconomyStats(modifiers = {}) {
        return {
            totalWealth: this.resources.credits + 
                        this.resources.minerals * this.marketPrices.minerals +
                        this.resources.energy * this.marketPrices.energy +
                        this.resources.research * this.marketPrices.research,
            netIncome: this.productionRates.credits - this.getMaintenanceCosts(modifiers),
            tradeBalance: this.getTradeBalance(),
            productionBuildings: this.productionBuildings.length,
            activeTradeRoutes: this.tradeRoutes.filter(r => r.active).length
        };
    }

    /**
     * Eksportuje stan ekonomii
     * @returns {Object} Stan do eksportu
     */
    exportState() {
        return {
            resources: this.resources,
            productionRates: this.productionRates,
            marketPrices: this.marketPrices,
            tradeRoutes: this.tradeRoutes,
            productionBuildings: this.productionBuildings,
            tradingHistory: this.tradingHistory
        };
    }

    /**
     * Importuje stan ekonomii
     * @param {Object} state - Stan do importu
     */
    importState(state) {
        if (state.resources) this.resources = state.resources;
        if (state.productionRates) this.productionRates = state.productionRates;
        if (state.marketPrices) this.marketPrices = state.marketPrices;
        if (state.tradeRoutes) this.tradeRoutes = state.tradeRoutes;
        if (state.productionBuildings) this.productionBuildings = state.productionBuildings;
        if (state.tradingHistory) this.tradingHistory = state.tradingHistory;
    }
}