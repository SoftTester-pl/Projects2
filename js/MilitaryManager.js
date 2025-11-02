/* ========================================
   ⚔️ PLANET GENERATOR 3D - MILITARY MANAGER
   Zarządzanie flotą, wojskiem i operacjami bojowymi
   ======================================== */

import { CONFIG, FLEET_STATUS, WARSHIP_STATUS } from './config.js';
import { randomRange, randomInt, generateId, chance } from './utils.js';

/**
 * Klasa zarządzająca systemem wojskowym
 */
export class MilitaryManager {
    constructor() {
        this.fleet = [];
        this.warships = [];
        this.stations = [];
        this.battles = [];
        this.battleLog = [];
    }

    /**
     * Resetuje system wojskowy
     */
    reset() {
        this.fleet = [];
        this.warships = [];
        this.stations = [];
        this.battles = [];
        this.battleLog = [];
    }

    /**
     * Buduje statek kolonizacyjny
     * @returns {Object} Nowy statek
     */
    buildColonyShip() {
        const ship = {
            id: generateId(),
            type: 'colony',
            status: FLEET_STATUS.IDLE,
            speed: CONFIG.FLEET.BASE_SPEED + randomRange(0, CONFIG.FLEET.MAX_SPEED_BONUS),
            health: CONFIG.FLEET.BASE_HEALTH,
            target: null,
            position: { angle: Math.random() * Math.PI * 2 }
        };
        
        this.fleet.push(ship);
        return ship;
    }

    /**
     * Buduje okręt wojenny
     * @returns {Object} Nowy okręt
     */
    buildWarship() {
        const warship = {
            id: generateId(),
            type: 'warship',
            status: WARSHIP_STATUS.PATROL,
            speed: CONFIG.MILITARY.BASE_WARSHIP_SPEED + randomRange(0, CONFIG.FLEET.MAX_SPEED_BONUS),
            strength: CONFIG.MILITARY.WARSHIP_STRENGTH + randomInt(0, CONFIG.MILITARY.MAX_WARSHIP_BONUS),
            health: CONFIG.FLEET.BASE_HEALTH,
            experience: 0,
            kills: 0,
            position: { angle: Math.random() * Math.PI * 2 }
        };
        
        this.warships.push(warship);
        return warship;
    }

    /**
     * Wysyła statek kolonizacyjny w misję
     * @param {number} shipId - ID statku
     * @param {string} target - Cel misji
     * @returns {boolean} Czy misja została rozpoczęta
     */
    launchColonyShip(shipId, target) {
        const ship = this.fleet.find(s => s.id === shipId);
        
        if (!ship || ship.status !== FLEET_STATUS.IDLE) {
            return false;
        }
        
        ship.status = FLEET_STATUS.TRAVELING;
        ship.target = target;
        
        // Symuluj podróż
        setTimeout(() => {
            if (ship.status === FLEET_STATUS.TRAVELING) {
                ship.status = FLEET_STATUS.COLONIZING;
                
                // Symuluj kolonizację
                setTimeout(() => {
                    if (ship.status === FLEET_STATUS.COLONIZING) {
                        this.establishColony(ship, target);
                        ship.status = FLEET_STATUS.IDLE;
                        ship.target = null;
                    }
                }, CONFIG.FLEET.COLONIZATION_TIME);
            }
        }, CONFIG.FLEET.TRAVEL_TIME);
        
        return true;
    }

    /**
     * Zakłada kolonię (stację orbitalną)
     * @param {Object} ship - Statek kolonizacyjny
     * @param {string} target - Nazwa celu
     * @returns {Object} Nowa stacja
     */
    establishColony(ship, target) {
        const station = {
            id: generateId(),
            name: `Kolonia ${target}`,
            orbit: Math.random() * Math.PI * 2,
            production: {
                credits: CONFIG.FLEET.COLONY_PRODUCTION.credits,
                minerals: CONFIG.FLEET.COLONY_PRODUCTION.minerals
            },
            population: 1000,
            defense: 10,
            createdAt: Date.now()
        };
        
        this.stations.push(station);
        return station;
    }

    /**
     * Usuwa statek z floty
     * @param {number} shipId - ID statku
     * @returns {boolean} Czy statek został usunięty
     */
    removeShip(shipId) {
        const index = this.fleet.findIndex(s => s.id === shipId);
        
        if (index !== -1) {
            this.fleet.splice(index, 1);
            return true;
        }
        
        return false;
    }

    /**
     * Usuwa okręt wojenny
     * @param {number} warshipId - ID okrętu
     * @returns {boolean} Czy okręt został usunięty
     */
    removeWarship(warshipId) {
        const index = this.warships.findIndex(w => w.id === warshipId);
        
        if (index !== -1) {
            this.warships.splice(index, 1);
            return true;
        }
        
        return false;
    }

    /**
     * Usuwa stację
     * @param {number} stationId - ID stacji
     * @returns {boolean} Czy stacja została usunięta
     */
    removeStation(stationId) {
        const index = this.stations.findIndex(s => s.id === stationId);
        
        if (index !== -1) {
            this.stations.splice(index, 1);
            return true;
        }
        
        return false;
    }

    /**
     * Oblicza całkowitą siłę militarną gracza
     * @returns {number} Siła militarna
     */
    calculateTotalStrength() {
        const fleetStrength = this.fleet.length * 10;
        const warshipStrength = this.warships.reduce((sum, ship) => sum + ship.strength, 0);
        const stationDefense = this.stations.reduce((sum, station) => sum + station.defense, 0);
        
        return CONFIG.MILITARY.BASE_STRENGTH + fleetStrength + warshipStrength + stationDefense;
    }

    /**
     * Symuluje bitwę
     * @param {Object} war - Obiekt wojny
     * @returns {Object} Wynik bitwy
     */
    simulateBattle(war) {
        if (!chance(CONFIG.MILITARY.BATTLE_CHANCE)) {
            return null; // Brak bitwy w tej turze
        }
        
        const attackerWins = chance(war.attackerStrength / (war.attackerStrength + war.defenderStrength));
        
        const battle = {
            id: generateId(),
            warId: war.id,
            timestamp: Date.now(),
            attackerWins: attackerWins,
            casualties: {
                attacker: 0,
                defender: 0
            }
        };
        
        if (attackerWins) {
            // Atakujący wygrywa
            war.defenderStrength = Math.max(0, war.defenderStrength - CONFIG.MILITARY.BATTLE_DAMAGE);
            battle.casualties.defender = CONFIG.MILITARY.BATTLE_DAMAGE;
            
            this.addBattleLog(`Zwycięstwo! Siły przeciwnika: ${war.defenderStrength}`);
            
            // Nagroda
            return {
                ...battle,
                reward: CONFIG.ECONOMY.REWARDS.BATTLE_WIN
            };
        } else {
            // Obrońca wygrywa
            war.attackerStrength = Math.max(0, war.attackerStrength - CONFIG.MILITARY.BATTLE_DAMAGE);
            battle.casualties.attacker = CONFIG.MILITARY.BATTLE_DAMAGE;
            
            this.addBattleLog(`Porażka! Twoje siły: ${war.attackerStrength}`);
            
            // Możliwa strata okrętu
            if (chance(CONFIG.MILITARY.SHIP_LOSS_CHANCE) && this.warships.length > 0) {
                const lostShip = this.warships.pop();
                this.addBattleLog(`Stracono okręt wojenny #${lostShip.id.toString().substr(-4)}!`);
            }
            
            return battle;
        }
    }

    /**
     * Przeprowadza rajd na wroga
     * @param {Object} war - Obiekt wojny
     * @returns {Object|null} Wynik rajdu
     */
    conductRaid(war) {
        if (this.warships.length === 0) {
            return null;
        }
        
        const success = chance(CONFIG.ECONOMY.REWARDS.RAID_SUCCESS_CHANCE);
        
        const raid = {
            id: generateId(),
            warId: war.id,
            timestamp: Date.now(),
            success: success,
            loot: 0
        };
        
        if (success) {
            const loot = randomInt(
                CONFIG.ECONOMY.REWARDS.MIN_RAID_LOOT,
                CONFIG.ECONOMY.REWARDS.MAX_RAID_LOOT
            );
            
            raid.loot = loot;
            this.addBattleLog(`Rajd udany! Zdobyto ${loot} kredytów`);
            
            // Dodaj doświadczenie okrętom
            this.warships.forEach(ship => {
                ship.experience += 5;
            });
            
            return raid;
        } else {
            this.addBattleLog('Rajd nieudany! Okręty wycofały się');
            
            // Niewielkie uszkodzenia
            if (this.warships.length > 0) {
                const randomShip = this.warships[randomInt(0, this.warships.length)];
                randomShip.health = Math.max(0, randomShip.health - 10);
                
                if (randomShip.health === 0) {
                    this.removeWarship(randomShip.id);
                    this.addBattleLog(`Okręt #${randomShip.id.toString().substr(-4)} został zniszczony!`);
                }
            }
            
            return raid;
        }
    }

    /**
     * Sprawdza warunki zakończenia wojny
     * @param {Object} war - Obiekt wojny
     * @returns {Object|null} Wynik wojny lub null jeśli trwa
     */
    checkWarEnd(war) {
        if (war.defenderStrength <= 0) {
            return {
                victor: war.attacker,
                loser: war.defender,
                type: 'victory',
                rewards: {
                    credits: CONFIG.ECONOMY.REWARDS.WAR_VICTORY,
                    minerals: CONFIG.ECONOMY.REWARDS.WAR_VICTORY_MINERALS
                }
            };
        }
        
        if (war.attackerStrength <= 0) {
            return {
                victor: war.defender,
                loser: war.attacker,
                type: 'defeat',
                penalties: {
                    credits: -500
                }
            };
        }
        
        return null;
    }

    /**
     * Naprawia okręt wojenny
     * @param {number} warshipId - ID okrętu
     * @param {number} amount - Ilość punktów zdrowia do naprawy
     * @returns {boolean} Czy naprawa się powiodła
     */
    repairWarship(warshipId, amount = 50) {
        const warship = this.warships.find(w => w.id === warshipId);
        
        if (!warship) {
            return false;
        }
        
        warship.health = Math.min(CONFIG.FLEET.BASE_HEALTH, warship.health + amount);
        return true;
    }

    /**
     * Ulepsza okręt wojenny
     * @param {number} warshipId - ID okrętu
     * @returns {boolean} Czy ulepszenie się powiodło
     */
    upgradeWarship(warshipId) {
        const warship = this.warships.find(w => w.id === warshipId);
        
        if (!warship) {
            return false;
        }
        
        warship.strength += 10;
        warship.health = CONFIG.FLEET.BASE_HEALTH; // Pełne zdrowie po ulepszeniu
        
        return true;
    }

    /**
     * Ulepsza stację orbitalną
     * @param {number} stationId - ID stacji
     * @returns {boolean} Czy ulepszenie się powiodło
     */
    upgradeStation(stationId) {
        const station = this.stations.find(s => s.id === stationId);
        
        if (!station) {
            return false;
        }
        
        // Zwiększ produkcję
        station.production.credits = Math.floor(station.production.credits * 1.5);
        station.production.minerals = Math.floor(station.production.minerals * 1.5);
        
        // Zwiększ obronę
        station.defense += 5;
        
        // Zwiększ populację
        station.population = Math.floor(station.population * 1.3);
        
        return true;
    }

    /**
     * Przypisuje okręty do wojny
     * @param {Object} war - Obiekt wojny
     * @param {number} warshipCount - Liczba okrętów do przypisania
     * @returns {Array} Przypisane okręty
     */
    assignWarshipsToWar(war, warshipCount) {
        const availableWarships = this.warships.filter(w => w.status === WARSHIP_STATUS.PATROL);
        const assigned = [];
        
        for (let i = 0; i < Math.min(warshipCount, availableWarships.length); i++) {
            availableWarships[i].status = WARSHIP_STATUS.COMBAT;
            assigned.push(availableWarships[i]);
        }
        
        return assigned;
    }

    /**
     * Zwalnia okręty z wojny
     * @param {Array} warshipIds - Tablica ID okrętów
     */
    releaseWarships(warshipIds) {
        warshipIds.forEach(id => {
            const warship = this.warships.find(w => w.id === id);
            if (warship) {
                warship.status = WARSHIP_STATUS.PATROL;
            }
        });
    }

    /**
     * Dodaje wpis do dziennika bitew
     * @param {string} message - Wiadomość
     */
    addBattleLog(message) {
        this.battleLog.unshift({
            message,
            timestamp: Date.now()
        });
        
        // Zachowaj tylko ostatnie wpisy
        if (this.battleLog.length > CONFIG.SIMULATION.MAX_BATTLE_LOG_ENTRIES) {
            this.battleLog.pop();
        }
    }

    /**
     * Pobiera dziennik bitew
     * @param {number} limit - Maksymalna liczba wpisów
     * @returns {Array} Wpisy dziennika
     */
    getBattleLog(limit = 10) {
        return this.battleLog.slice(0, limit);
    }

    /**
     * Czyści dziennik bitew
     */
    clearBattleLog() {
        this.battleLog = [];
    }

    /**
     * Aktualizuje pozycje statków i okrętów (animacja)
     * @param {number} deltaTime - Czas od ostatniej aktualizacji
     */
    updatePositions(deltaTime = 1) {
        // Aktualizuj pozycje statków kolonizacyjnych
        this.fleet.forEach(ship => {
            if (ship.status === FLEET_STATUS.TRAVELING) {
                ship.position.angle += ship.speed * 0.01 * deltaTime;
                ship.position.angle %= Math.PI * 2;
            }
        });
        
        // Aktualizuj pozycje okrętów wojennych
        this.warships.forEach(ship => {
            ship.position.angle += ship.speed * 0.01 * deltaTime;
            ship.position.angle %= Math.PI * 2;
        });
    }

    /**
     * Oblicza statystyki militarne
     * @returns {Object} Statystyki
     */
    getMilitaryStats() {
        return {
            totalFleet: this.fleet.length,
            totalWarships: this.warships.length,
            totalStations: this.stations.length,
            totalStrength: this.calculateTotalStrength(),
            idleShips: this.fleet.filter(s => s.status === FLEET_STATUS.IDLE).length,
            activeWarships: this.warships.filter(w => w.status === WARSHIP_STATUS.COMBAT).length,
            totalExperience: this.warships.reduce((sum, w) => sum + w.experience, 0),
            totalKills: this.warships.reduce((sum, w) => sum + w.kills, 0),
            averageWarshipHealth: this.warships.length > 0 
                ? this.warships.reduce((sum, w) => sum + w.health, 0) / this.warships.length 
                : 0
        };
    }

    /**
     * Pobiera flotę
     * @returns {Array} Tablica statków
     */
    getFleet() {
        return [...this.fleet];
    }

    /**
     * Pobiera okręty wojenne
     * @returns {Array} Tablica okrętów
     */
    getWarships() {
        return [...this.warships];
    }

    /**
     * Pobiera stacje
     * @returns {Array} Tablica stacji
     */
    getStations() {
        return [...this.stations];
    }

    /**
     * Pobiera statek po ID
     * @param {number} shipId - ID statku
     * @returns {Object|null} Statek lub null
     */
    getShip(shipId) {
        return this.fleet.find(s => s.id === shipId) || null;
    }

    /**
     * Pobiera okręt po ID
     * @param {number} warshipId - ID okrętu
     * @returns {Object|null} Okręt lub null
     */
    getWarship(warshipId) {
        return this.warships.find(w => w.id === warshipId) || null;
    }

    /**
     * Pobiera stację po ID
     * @param {number} stationId - ID stacji
     * @returns {Object|null} Stacja lub null
     */
    getStation(stationId) {
        return this.stations.find(s => s.id === stationId) || null;
    }

    /**
     * Eksportuje stan systemu wojskowego
     * @returns {Object} Stan do eksportu
     */
    exportState() {
        return {
            fleet: this.fleet,
            warships: this.warships,
            stations: this.stations,
            battles: this.battles,
            battleLog: this.battleLog
        };
    }

    /**
     * Importuje stan systemu wojskowego
     * @param {Object} state - Stan do importu
     */
    importState(state) {
        if (state.fleet) this.fleet = state.fleet;
        if (state.warships) this.warships = state.warships;
        if (state.stations) this.stations = state.stations;
        if (state.battles) this.battles = state.battles;
        if (state.battleLog) this.battleLog = state.battleLog;
    }

    /**
     * Pobiera liczbę statków według statusu
     * @param {string} status - Status statku
     * @returns {number} Liczba statków
     */
    getFleetCountByStatus(status) {
        return this.fleet.filter(s => s.status === status).length;
    }

    /**
     * Pobiera liczbę okrętów według statusu
     * @param {string} status - Status okrętu
     * @returns {number} Liczba okrętów
     */
    getWarshipCountByStatus(status) {
        return this.warships.filter(w => w.status === status).length;
    }

    /**
     * Oblicza całkowitą produkcję ze stacji
     * @returns {Object} Produkcja {credits, minerals}
     */
    getStationProduction() {
        return this.stations.reduce((total, station) => {
            return {
                credits: total.credits + (station.production.credits || 0),
                minerals: total.minerals + (station.production.minerals || 0)
            };
        }, { credits: 0, minerals: 0 });
    }

    /**
     * Oblicza całkowitą obronę ze stacji
     * @returns {number} Wartość obrony
     */
    getTotalStationDefense() {
        return this.stations.reduce((sum, station) => sum + station.defense, 0);
    }
}