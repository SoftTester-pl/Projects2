/* ========================================
   👥 PLANET GENERATOR 3D - CIVILIZATION MANAGER
   Zarządzanie cywilizacjami, relacjami i dyplomacją
   ======================================== */

import { 
    CONFIG,
    CIVILIZATION_NAMES,
    CIVILIZATION_COLORS,
    TECH_LEVELS
} from './config.js';

import { randomInt, randomRange, clamp } from './utils.js';

/**
 * Klasa zarządzająca cywilizacjami
 */
export class CivilizationManager {
    constructor() {
        this.civilizations = [];
        this.wars = [];
        this.alliances = [];
    }

    /**
     * Generuje cywilizacje dla planety
     * @param {number} count - Liczba cywilizacji
     * @param {number} techLevel - Podstawowy poziom technologii
     * @returns {Array} Tablica cywilizacji
     */
    generateCivilizations(count, techLevel) {
        this.civilizations = [];
        
        for (let i = 0; i < count; i++) {
            const civilization = this.createCivilization(i, techLevel);
            this.civilizations.push(civilization);
        }
        
        // Ustaw początkowe relacje między cywilizacjami
        this.initializeRelations();
        
        return this.civilizations;
    }

    /**
     * Tworzy pojedynczą cywilizację
     * @param {number} id - ID cywilizacji
     * @param {number} baseTechLevel - Podstawowy poziom technologii
     * @returns {Object} Obiekt cywilizacji
     */
    createCivilization(id, baseTechLevel) {
        // Dodaj losową wariancję do poziomu tech
        const techVariation = randomInt(-1, 2);
        const techLevel = clamp(
            baseTechLevel + techVariation,
            CONFIG.CIVILIZATIONS.MIN_TECH_LEVEL,
            CONFIG.CIVILIZATIONS.MAX_TECH_LEVEL
        );
        
        return {
            id: id,
            name: this.getCivilizationName(id),
            color: this.getCivilizationColor(id),
            techLevel: techLevel,
            population: randomInt(
                CONFIG.CIVILIZATIONS.MIN_POPULATION,
                CONFIG.CIVILIZATIONS.MIN_POPULATION + CONFIG.CIVILIZATIONS.MAX_POPULATION
            ),
            military: randomInt(
                CONFIG.CIVILIZATIONS.MIN_MILITARY,
                CONFIG.CIVILIZATIONS.MAX_MILITARY
            ),
            economy: randomInt(
                CONFIG.CIVILIZATIONS.MIN_ECONOMY,
                CONFIG.CIVILIZATIONS.MAX_ECONOMY
            ),
            relations: {},
            isPlayer: id === 0, // Pierwsza cywilizacja to gracz
            
            // Dodatkowe właściwości
            territory: this.generateTerritory(id),
            culture: this.generateCulture(),
            government: this.generateGovernment(),
            traits: this.generateTraits()
        };
    }

    /**
     * Pobiera nazwę cywilizacji
     * @param {number} index - Indeks cywilizacji
     * @returns {string} Nazwa cywilizacji
     */
    getCivilizationName(index) {
        return CIVILIZATION_NAMES[index % CIVILIZATION_NAMES.length];
    }

    /**
     * Pobiera kolor cywilizacji
     * @param {number} index - Indeks cywilizacji
     * @returns {string} Kolor w formacie hex
     */
    getCivilizationColor(index) {
        return CIVILIZATION_COLORS[index % CIVILIZATION_COLORS.length];
    }

    /**
     * Generuje terytorium cywilizacji
     * @param {number} id - ID cywilizacji
     * @returns {Object} Dane terytorium
     */
    generateTerritory(id) {
        return {
            longitude: (id / 8) * Math.PI * 2, // Równomierne rozmieszczenie
            latitude: (Math.random() - 0.5) * Math.PI * 0.6,
            size: randomRange(0.1, 0.3)
        };
    }

    /**
     * Generuje kulturę cywilizacji
     * @returns {Object} Dane kulturowe
     */
    generateCulture() {
        const cultures = [
            'Militarystyczna', 'Pokojowa', 'Handlowa', 'Naukowa',
            'Duchowa', 'Industrialna', 'Ekologiczna', 'Ekspansjonistyczna'
        ];
        
        return {
            type: cultures[randomInt(0, cultures.length)],
            openness: randomRange(0, 1),
            traditionalism: randomRange(0, 1)
        };
    }

    /**
     * Generuje typ rządu
     * @returns {Object} Dane rządu
     */
    generateGovernment() {
        const governments = [
            'Demokracja', 'Monarchia', 'Republika', 'Dyktatura',
            'Federacja', 'Imperium', 'Teokracja', 'Anarchia'
        ];
        
        return {
            type: governments[randomInt(0, governments.length)],
            stability: randomRange(0.3, 1)
        };
    }

    /**
     * Generuje cechy cywilizacji
     * @returns {Array} Tablica cech
     */
    generateTraits() {
        const allTraits = [
            'Agresywna', 'Dyplomatyczna', 'Izolacjonistyczna', 'Ekspansjonistyczna',
            'Technologiczna', 'Religijna', 'Handlowa', 'Wojownicza',
            'Naukowa', 'Kulturowa'
        ];
        
        // Losuj 2-3 cechy
        const traitCount = randomInt(2, 4);
        const traits = [];
        const availableTraits = [...allTraits];
        
        for (let i = 0; i < traitCount; i++) {
            const index = randomInt(0, availableTraits.length);
            traits.push(availableTraits.splice(index, 1)[0]);
        }
        
        return traits;
    }

    /**
     * Inicjalizuje relacje między cywilizacjami
     */
    initializeRelations() {
        this.civilizations.forEach((civ, i) => {
            this.civilizations.forEach((other, j) => {
                if (i !== j) {
                    // Losowe początkowe relacje
                    civ.relations[j] = randomRange(
                        CONFIG.CIVILIZATIONS.MIN_RELATIONS,
                        CONFIG.CIVILIZATIONS.MAX_RELATIONS
                    );
                }
            });
        });
    }

    /**
     * Aktualizuje populację cywilizacji
     * @param {number} deltaTime - Czas od ostatniej aktualizacji
     */
    updatePopulations(deltaTime = 1) {
        this.civilizations.forEach(civ => {
            // Wzrost populacji zależy od poziomu tech i ekonomii
            const growthRate = CONFIG.SIMULATION.POPULATION_GROWTH_RATE;
            const techBonus = 1 + (civ.techLevel / 100);
            const economyBonus = 1 + (civ.economy / 1000);
            
            civ.population *= growthRate * techBonus * economyBonus;
            
            // Ogranicz maksymalną populację
            civ.population = Math.min(civ.population, 50000000000);
        });
    }

    /**
     * Aktualizuje poziom technologii
     */
    updateTechnology() {
        this.civilizations.forEach(civ => {
            if (Math.random() < CONFIG.SIMULATION.TECH_PROGRESS_CHANCE) {
                civ.techLevel = Math.min(
                    CONFIG.CIVILIZATIONS.MAX_TECH_LEVEL,
                    civ.techLevel + CONFIG.SIMULATION.TECH_PROGRESS_AMOUNT
                );
            }
        });
    }

    /**
     * Pobiera nazwę poziomu technologii
     * @param {number} level - Poziom tech (1-10)
     * @returns {string} Nazwa poziomu
     */
    getTechLevelName(level) {
        const index = Math.max(0, Math.min(TECH_LEVELS.length - 1, Math.floor(level) - 1));
        return TECH_LEVELS[index];
    }

    /**
     * Wypowiada wojnę między cywilizacjami
     * @param {number} attackerId - ID atakującego
     * @param {number} defenderId - ID obrońcy
     * @returns {Object} Obiekt wojny
     */
    declareWar(attackerId, defenderId) {
        // Sprawdź czy wojna już istnieje
        const existingWar = this.wars.find(w =>
            (w.attacker === attackerId && w.defender === defenderId) ||
            (w.defender === attackerId && w.attacker === defenderId)
        );
        
        if (existingWar) {
            return null; // Wojna już istnieje
        }
        
        const attacker = this.civilizations[attackerId];
        const defender = this.civilizations[defenderId];
        
        if (!attacker || !defender) {
            return null;
        }
        
        const war = {
            id: Date.now(),
            attacker: attackerId,
            defender: defenderId,
            startTime: Date.now(),
            attackerStrength: this.calculateMilitaryStrength(attacker),
            defenderStrength: this.calculateMilitaryStrength(defender),
            battles: []
        };
        
        // Ustaw wrogie relacje
        attacker.relations[defenderId] = CONFIG.DIPLOMACY.WAR_DECLARATION_RELATION;
        defender.relations[attackerId] = CONFIG.DIPLOMACY.WAR_DECLARATION_RELATION;
        
        this.wars.push(war);
        return war;
    }

    /**
     * Oblicza siłę militarną cywilizacji
     * @param {Object} civilization - Cywilizacja
     * @returns {number} Siła militarna
     */
    calculateMilitaryStrength(civilization) {
        const baseMilitary = civilization.military;
        const techBonus = civilization.techLevel * 10;
        const populationBonus = Math.log10(civilization.population) * 5;
        
        return Math.floor(baseMilitary + techBonus + populationBonus);
    }

    /**
     * Zawiera pokój między cywilizacjami
     * @param {number} civ1Id - ID pierwszej cywilizacji
     * @param {number} civ2Id - ID drugiej cywilizacji
     * @returns {boolean} Czy pokój został zawarty
     */
    makePeace(civ1Id, civ2Id) {
        const warIndex = this.wars.findIndex(w =>
            (w.attacker === civ1Id && w.defender === civ2Id) ||
            (w.defender === civ1Id && w.attacker === civ2Id)
        );
        
        if (warIndex === -1) {
            return false;
        }
        
        this.wars.splice(warIndex, 1);
        
        // Normalizuj relacje
        this.civilizations[civ1Id].relations[civ2Id] = 0;
        this.civilizations[civ2Id].relations[civ1Id] = 0;
        
        return true;
    }

    /**
     * Tworzy sojusz między cywilizacjami
     * @param {number} civ1Id - ID pierwszej cywilizacji
     * @param {number} civ2Id - ID drugiej cywilizacji
     * @returns {Object|null} Obiekt sojuszu lub null
     */
    formAlliance(civ1Id, civ2Id) {
        // Sprawdź relacje
        const civ1 = this.civilizations[civ1Id];
        const civ2 = this.civilizations[civ2Id];
        
        if (!civ1 || !civ2) {
            return null;
        }
        
        if (civ1.relations[civ2Id] < CONFIG.DIPLOMACY.ALLIANCE_MIN_RELATION) {
            return null; // Relacje zbyt słabe
        }
        
        // Sprawdź czy sojusz już istnieje
        const existingAlliance = this.alliances.find(a =>
            a.members.includes(civ1Id) && a.members.includes(civ2Id)
        );
        
        if (existingAlliance) {
            return null;
        }
        
        const alliance = {
            id: Date.now(),
            members: [civ1Id, civ2Id],
            strength: 100,
            tradeBonus: CONFIG.ECONOMY.TRADE.ALLIANCE_BONUS,
            createdAt: Date.now()
        };
        
        // Ustaw maksymalne relacje
        civ1.relations[civ2Id] = CONFIG.CIVILIZATIONS.MAX_RELATIONS;
        civ2.relations[civ1Id] = CONFIG.CIVILIZATIONS.MAX_RELATIONS;
        
        this.alliances.push(alliance);
        return alliance;
    }

    /**
     * Rozwiązuje sojusz
     * @param {number} allianceId - ID sojuszu
     * @returns {boolean} Czy sojusz został rozwiązany
     */
    breakAlliance(allianceId) {
        const index = this.alliances.findIndex(a => a.id === allianceId);
        
        if (index === -1) {
            return false;
        }
        
        const alliance = this.alliances[index];
        
        // Obniż relacje
        const [civ1Id, civ2Id] = alliance.members;
        this.civilizations[civ1Id].relations[civ2Id] = 0;
        this.civilizations[civ2Id].relations[civ1Id] = 0;
        
        this.alliances.splice(index, 1);
        return true;
    }

    /**
     * Wysyła dar do innej cywilizacji
     * @param {number} fromId - ID nadawcy
     * @param {number} toId - ID odbiorcy
     * @returns {boolean} Czy dar został wysłany
     */
    sendGift(fromId, toId) {
        const from = this.civilizations[fromId];
        const to = this.civilizations[toId];
        
        if (!from || !to) {
            return false;
        }
        
        // Popraw relacje
        to.relations[fromId] = Math.min(
            CONFIG.CIVILIZATIONS.MAX_RELATIONS,
            to.relations[fromId] + CONFIG.DIPLOMACY.GIFT_RELATION_BONUS
        );
        
        return true;
    }

    /**
     * Symuluje akcje AI dla cywilizacji
     * @param {Object} gameState - Stan gry (zasoby gracza, flota itp.)
     */
    simulateAI(gameState) {
        this.civilizations.forEach((civ, i) => {
            if (i === 0) return; // Pomijamy gracza
            
            // AI próbuje poprawić relacje
            if (civ.relations[0] < 50 && Math.random() < CONFIG.DIPLOMACY.AI_RELATION_IMPROVEMENT_CHANCE) {
                civ.relations[0] += CONFIG.DIPLOMACY.AI_RELATION_IMPROVEMENT;
            }
            
            // AI może wypowiedzieć wojnę
            if (civ.relations[0] < CONFIG.DIPLOMACY.AI_WAR_MIN_RELATION && 
                Math.random() < CONFIG.DIPLOMACY.AI_WAR_CHANCE) {
                
                const warExists = this.wars.some(w =>
                    (w.attacker === i && w.defender === 0) ||
                    (w.defender === i && w.attacker === 0)
                );
                
                if (!warExists && gameState) {
                    this.declareWar(i, 0);
                }
            }
            
            // AI rozwija się
            if (Math.random() < 0.1) {
                civ.military = Math.min(200, civ.military + randomInt(1, 5));
                civ.economy = Math.min(200, civ.economy + randomInt(1, 5));
            }
        });
    }

    /**
     * Pobiera wszystkie cywilizacje
     * @returns {Array} Tablica cywilizacji
     */
    getCivilizations() {
        return this.civilizations;
    }

    /**
     * Pobiera cywilizację po ID
     * @param {number} id - ID cywilizacji
     * @returns {Object|null} Cywilizacja lub null
     */
    getCivilization(id) {
        return this.civilizations.find(c => c.id === id) || null;
    }

    /**
     * Pobiera wszystkie wojny
     * @returns {Array} Tablica wojen
     */
    getWars() {
        return this.wars;
    }

    /**
     * Pobiera wszystkie sojusze
     * @returns {Array} Tablica sojuszy
     */
    getAlliances() {
        return this.alliances;
    }

    /**
     * Sprawdza czy dwie cywilizacje są w stanie wojny
     * @param {number} civ1Id - ID pierwszej cywilizacji
     * @param {number} civ2Id - ID drugiej cywilizacji
     * @returns {boolean} Czy są w stanie wojny
     */
    areAtWar(civ1Id, civ2Id) {
        return this.wars.some(w =>
            (w.attacker === civ1Id && w.defender === civ2Id) ||
            (w.defender === civ1Id && w.attacker === civ2Id)
        );
    }

    /**
     * Sprawdza czy dwie cywilizacje są sprzymierzone
     * @param {number} civ1Id - ID pierwszej cywilizacji
     * @param {number} civ2Id - ID drugiej cywilizacji
     * @returns {boolean} Czy są sprzymierzone
     */
    areAllied(civ1Id, civ2Id) {
        return this.alliances.some(a =>
            a.members.includes(civ1Id) && a.members.includes(civ2Id)
        );
    }

    /**
     * Pobiera relacje między cywilizacjami
     * @param {number} civ1Id - ID pierwszej cywilizacji
     * @param {number} civ2Id - ID drugiej cywilizacji
     * @returns {number} Wartość relacji (-100 do 100)
     */
    getRelation(civ1Id, civ2Id) {
        const civ = this.civilizations[civ1Id];
        if (!civ) return 0;
        return civ.relations[civ2Id] || 0;
    }

    /**
     * Zmienia relacje między cywilizacjami
     * @param {number} civ1Id - ID pierwszej cywilizacji
     * @param {number} civ2Id - ID drugiej cywilizacji
     * @param {number} amount - Zmiana relacji
     */
    modifyRelation(civ1Id, civ2Id, amount) {
        const civ1 = this.civilizations[civ1Id];
        const civ2 = this.civilizations[civ2Id];
        
        if (civ1) {
            civ1.relations[civ2Id] = clamp(
                (civ1.relations[civ2Id] || 0) + amount,
                CONFIG.CIVILIZATIONS.MIN_RELATIONS,
                CONFIG.CIVILIZATIONS.MAX_RELATIONS
            );
        }
        
        if (civ2) {
            civ2.relations[civ1Id] = clamp(
                (civ2.relations[civ1Id] || 0) + amount,
                CONFIG.CIVILIZATIONS.MIN_RELATIONS,
                CONFIG.CIVILIZATIONS.MAX_RELATIONS
            );
        }
    }

    /**
     * Resetuje wszystkie dane
     */
    reset() {
        this.civilizations = [];
        this.wars = [];
        this.alliances = [];
    }

    /**
     * Eksportuje stan cywilizacji do JSON
     * @returns {Object} Stan do eksportu
     */
    exportState() {
        return {
            civilizations: this.civilizations,
            wars: this.wars,
            alliances: this.alliances
        };
    }

    /**
     * Importuje stan cywilizacji z JSON
     * @param {Object} state - Stan do importu
     */
    importState(state) {
        if (state.civilizations) this.civilizations = state.civilizations;
        if (state.wars) this.wars = state.wars;
        if (state.alliances) this.alliances = state.alliances;
    }
}