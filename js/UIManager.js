/* ========================================
   🎨 PLANET GENERATOR 3D - UI MANAGER
   Zarządzanie interfejsem użytkownika
   ======================================== */

import { 
    CONFIG, 
    TECH_LEVELS, 
    SLIDER_VALUE_FORMATTERS,
    SLIDER_VALUE_IDS,
    EVENT_COLORS,
    FLEET_STATUS
} from './config.js';

import { formatNumber, formatCurrency, formatTime, determinePlanetType } from './utils.js';

/**
 * Klasa zarządzająca interfejsem użytkownika
 */
export class UIManager {
    constructor() {
        this.eventLog = [];
        this.activeTab = 'basic';
    }

    /**
     * Inicjalizuje nasłuchiwanie zdarzeń UI
     */
    initializeEventListeners() {
        // Slidery
        document.querySelectorAll('input[type="range"]').forEach(input => {
            input.addEventListener('input', () => this.updateSliderValue(input));
        });
    }

    /**
     * Aktualizuje wartość slidera
     * @param {HTMLElement} input - Element input
     */
    updateSliderValue(input) {
        const valueId = this.getSliderValueId(input.id);
        const valueElement = document.getElementById(valueId);
        
        if (valueElement) {
            const formatter = SLIDER_VALUE_FORMATTERS[input.id] || ((v) => v);
            valueElement.textContent = formatter(input.value);
        }
    }

    /**
     * Pobiera ID elementu wyświetlającego wartość slidera
     * @param {string} inputId - ID inputa
     * @returns {string} ID elementu wartości
     */
    getSliderValueId(inputId) {
    // Użyj bezpośredniego mapowania z config
    return SLIDER_VALUE_IDS[inputId] || inputId + 'Value';
  }

    /**
     * Przełącza zakładkę
     * @param {string} tabName - Nazwa zakładki
     */
    switchTab(tabName) {
        // Ukryj wszystkie zakładki
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Usuń aktywny stan z przycisków
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Pokaż wybraną zakładkę
        const tabContent = document.getElementById(`${tabName}-tab`);
        if (tabContent) {
            tabContent.classList.add('active');
        }
        
        // Zaznacz aktywny przycisk (znajdujemy go po tekście)
        document.querySelectorAll('.tab-btn').forEach(btn => {
            if (btn.textContent.toLowerCase().includes(tabName) || 
                btn.getAttribute('onclick')?.includes(tabName)) {
                btn.classList.add('active');
            }
        });
        
        this.activeTab = tabName;
    }

    /**
     * Ustawia widok planety
     * @param {string} view - Nazwa widoku
     */
    setView(view) {
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Znajdź i zaznacz aktywny przycisk
        document.querySelectorAll('.view-btn').forEach(btn => {
            if (btn.getAttribute('onclick')?.includes(`'${view}'`)) {
                btn.classList.add('active');
            }
        });
    }

    /**
     * Aktualizuje informacje o planecie
     * @param {Object} planet - Obiekt planety
     * @param {Array} civilizations - Tablica cywilizacji
     */
    updatePlanetInfo(planet, civilizations) {
        if (!planet) return;
        
        // Nazwa planety
        const nameElement = document.getElementById('planetName');
        if (nameElement) {
            nameElement.textContent = planet.name;
        }
        
        // Typ planety
        const planetType = determinePlanetType(planet.waterLevel, planet.temperature);
        this.updateElement('planetType', planetType);
        
        // Populacja
        const totalPop = civilizations.reduce((sum, civ) => sum + civ.population, 0);
        this.updateElement('totalPop', formatNumber(totalPop));
        
        // Rozwój technologiczny
        const avgTech = civilizations.length > 0 
            ? civilizations.reduce((sum, civ) => sum + civ.techLevel, 0) / civilizations.length
            : 0;
        
        this.updateElement('development', `Poziom ${avgTech.toFixed(1)}`);
        
        // Pasek rozwoju
        const devBar = document.getElementById('devBar');
        if (devBar) {
            devBar.style.width = `${avgTech * 10}%`;
        }
    }

    /**
     * Aktualizuje listę cywilizacji
     * @param {Array} civilizations - Tablica cywilizacji
     * @param {Array} wars - Tablica wojen
     */
    updateCivilizationsList(civilizations, wars) {
        const container = document.getElementById('civilizationsList');
        if (!container) return;
        
        container.innerHTML = '';
        
        civilizations.forEach(civ => {
            const card = document.createElement('div');
            card.className = 'civilization-card';
            card.style.borderLeftColor = civ.color;
            
            const techName = TECH_LEVELS[Math.max(0, Math.min(TECH_LEVELS.length - 1, Math.floor(civ.techLevel) - 1))];
            
            const isAtWar = wars.some(w => 
                (w.attacker === 0 && w.defender === civ.id) ||
                (w.defender === 0 && w.attacker === civ.id)
            );
            
            card.innerHTML = `
                <div class="civ-header">
                    <span class="civ-name" style="color: ${civ.color}">
                        ${civ.name} ${civ.isPlayer ? '(Ty)' : ''}
                        ${isAtWar ? '⚔️' : ''}
                    </span>
                    <span class="civ-tech">${techName}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Populacja:</span>
                    <span class="stat-value">${formatNumber(civ.population)}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Siła militarna:</span>
                    <span class="stat-value">${civ.military}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Ekonomia:</span>
                    <span class="stat-value">${civ.economy}</span>
                </div>
            `;
            
            container.appendChild(card);
        });
    }

    /**
     * Aktualizuje zasoby ekonomiczne
     * @param {Object} resources - Obiekt z zasobami
     */
    updateEconomy(resources) {
        this.updateElement('credits', Math.floor(resources.credits));
        this.updateElement('energy', Math.floor(resources.energy));
        this.updateElement('minerals', Math.floor(resources.minerals));
        this.updateElement('research', Math.floor(resources.research));
    }

    /**
     * Aktualizuje stawki produkcji
     * @param {Object} productionRates - Stawki produkcji
     */
    updateProductionDisplay(productionRates) {
        const container = document.getElementById('productionRates');
        if (!container) return;
        
        container.innerHTML = `
            <div class="production-item">
                <span>💵 Kredyty</span>
                <span class="production-rate">+${Math.floor(productionRates.credits)}/turę</span>
            </div>
            <div class="production-item">
                <span>⚡ Energia</span>
                <span class="production-rate">+${Math.floor(productionRates.energy)}/turę</span>
            </div>
            <div class="production-item">
                <span>🏗️ Minerały</span>
                <span class="production-rate">+${Math.floor(productionRates.minerals)}/turę</span>
            </div>
            <div class="production-item">
                <span>🧬 Badania</span>
                <span class="production-rate">+${Math.floor(productionRates.research)}/turę</span>
            </div>
        `;
    }

    /**
     * Aktualizuje ceny rynkowe
     * @param {Object} marketPrices - Ceny rynkowe
     */
    updateMarket(marketPrices) {
        const pricesContainer = document.getElementById('marketPrices');
        if (pricesContainer) {
            pricesContainer.innerHTML = `
                <div class="stat-row">
                    <span>⚡ Energia</span>
                    <span>${Math.round(marketPrices.energy)} ¢</span>
                </div>
                <div class="stat-row">
                    <span>🏗️ Minerały</span>
                    <span>${Math.round(marketPrices.minerals)} ¢</span>
                </div>
                <div class="stat-row">
                    <span>🧬 Badania</span>
                    <span>${Math.round(marketPrices.research)} ¢</span>
                </div>
            `;
        }
        
        const actionsContainer = document.getElementById('marketActions');
        if (actionsContainer) {
            actionsContainer.innerHTML = `
                <div class="market-item" onclick="buyResource('energy')">
                    <div>⚡ Kup</div>
                    <div class="market-price">${Math.round(marketPrices.energy)}¢</div>
                </div>
                <div class="market-item" onclick="sellResource('minerals')">
                    <div>🏗️ Sprzedaj</div>
                    <div class="market-price">${Math.round(marketPrices.minerals * 10)}¢</div>
                </div>
                <div class="market-item" onclick="buyResource('research')">
                    <div>🧬 Kup</div>
                    <div class="market-price">${Math.round(marketPrices.research)}¢</div>
                </div>
            `;
        }
    }

    /**
     * Aktualizuje szlaki handlowe
     * @param {Array} tradeRoutes - Tablica szlaków
     * @param {Array} civilizations - Tablica cywilizacji
     */
    updateTradeRoutes(tradeRoutes, civilizations) {
        const container = document.getElementById('tradeRoutes');
        if (!container) return;
        
        container.innerHTML = '';
        
        tradeRoutes.forEach(route => {
            const div = document.createElement('div');
            div.className = 'stat-row';
            
            const fromName = route.from === 0 ? 'Ty' : civilizations[route.from]?.name || 'Nieznany';
            const toName = route.to === 0 ? 'Ty' : civilizations[route.to]?.name || 'Nieznany';
            
            div.innerHTML = `
                <span>📦 ${fromName} → ${toName}</span>
                <span>+${Math.floor(route.value / 10)} ¢/turę</span>
            `;
            container.appendChild(div);
        });
        
        // Aktualizuj bilans handlowy
        const tradeBalance = Math.floor(tradeRoutes.reduce((sum, route) => sum + route.value / 10, 0));
        this.updateElement('tradeBalance', `+${tradeBalance} ¢/turę`);
    }

    /**
     * Aktualizuje listę floty
     * @param {Array} fleet - Tablica statków
     * @param {Function} launchCallback - Callback do uruchamiania misji
     */
    updateFleetList(fleet, launchCallback) {
        const container = document.getElementById('fleetList');
        if (!container) return;
        
        container.innerHTML = '';
        
        fleet.forEach(ship => {
            const div = document.createElement('div');
            div.className = 'fleet-item';
            
            let statusClass = 'idle';
            let statusText = 'Bezczynny';
            
            if (ship.status === FLEET_STATUS.TRAVELING) {
                statusClass = 'traveling';
                statusText = 'W podróży';
            } else if (ship.status === FLEET_STATUS.COLONIZING) {
                statusClass = 'colonizing';
                statusText = 'Kolonizuje';
            }
            
            div.innerHTML = `
                <span>🚀 Statek #${ship.id.toString().substr(-4)}</span>
                <span class="fleet-status ${statusClass}">${statusText}</span>
            `;
            
            if (ship.status === FLEET_STATUS.IDLE && launchCallback) {
                const btn = document.createElement('button');
                btn.textContent = 'Wyślij';
                btn.style.padding = '2px 8px';
                btn.style.fontSize = '0.75em';
                btn.onclick = () => {
                    const target = prompt('Podaj cel misji:');
                    if (target) launchCallback(ship.id, target);
                };
                div.appendChild(btn);
            }
            
            container.appendChild(div);
        });
    }

    /**
     * Aktualizuje listę stacji orbitalnych
     * @param {Array} stations - Tablica stacji
     */
    updateStationsList(stations) {
        const container = document.getElementById('stationsList');
        if (!container) return;
        
        container.innerHTML = '';
        
        stations.forEach(station => {
            const div = document.createElement('div');
            div.className = 'fleet-item';
            div.innerHTML = `<span>🛰️ ${station.name}</span>`;
            container.appendChild(div);
        });
    }

    /**
     * Aktualizuje informacje o dyplomacji
     * @param {Array} wars - Tablica wojen
     * @param {Array} alliances - Tablica sojuszy
     * @param {Array} civilizations - Tablica cywilizacji
     */
    updateDiplomacy(wars, alliances, civilizations) {
        this.updateWars(wars, civilizations);
        this.updateAlliances(alliances, civilizations);
        this.updateRelations(civilizations, wars, alliances);
        
        // Status wojny
        const warStatus = wars.length > 0 ? `Wojna (${wars.length})` : 'Pokój';
        this.updateElement('warStatus', warStatus);
    }

    /**
     * Aktualizuje listę aktywnych wojen
     * @param {Array} wars - Tablica wojen
     * @param {Array} civilizations - Tablica cywilizacji
     */
    updateWars(wars, civilizations) {
        const container = document.getElementById('activeWars');
        if (!container) return;
        
        container.innerHTML = '';
        
        wars.forEach(war => {
            const div = document.createElement('div');
            div.className = 'war-card';
            
            const enemy = civilizations[war.defender];
            if (!enemy) return;
            
            div.innerHTML = `
                <div class="war-header">
                    <span style="color: ${enemy.color}">${enemy.name}</span>
                    <span class="war-status">Wojna</span>
                </div>
                <div class="stat-row">
                    <span>Twoje siły:</span>
                    <span>${war.attackerStrength}</span>
                </div>
                <div class="stat-row">
                    <span>Siły wroga:</span>
                    <span>${war.defenderStrength}</span>
                </div>
            `;
            
            container.appendChild(div);
        });
        
        if (wars.length === 0) {
            container.innerHTML = '<p style="color: #888; font-size: 0.9em;">Brak aktywnych konfliktów</p>';
        }
    }

    /**
     * Aktualizuje listę sojuszy
     * @param {Array} alliances - Tablica sojuszy
     * @param {Array} civilizations - Tablica cywilizacji
     */
    updateAlliances(alliances, civilizations) {
        const container = document.getElementById('activeAlliances');
        if (!container) return;
        
        container.innerHTML = '';
        
        alliances.forEach(alliance => {
            const ally = civilizations[alliance.members[1]];
            if (!ally) return;
            
            const div = document.createElement('div');
            div.className = 'alliance-card';
            
            div.innerHTML = `
                <div style="color: ${ally.color}; font-weight: bold;">${ally.name}</div>
                <div class="stat-row">
                    <span>Bonus handlowy:</span>
                    <span>+${alliance.tradeBonus} ¢/turę</span>
                </div>
            `;
            
            container.appendChild(div);
        });
        
        if (alliances.length === 0) {
            container.innerHTML = '<p style="color: #888; font-size: 0.9em;">Brak sojuszy</p>';
        }
    }

    /**
     * Aktualizuje relacje dyplomatyczne
     * @param {Array} civilizations - Tablica cywilizacji
     * @param {Array} wars - Tablica wojen
     * @param {Array} alliances - Tablica sojuszy
     */
    updateRelations(civilizations, wars, alliances) {
        const container = document.getElementById('diplomaticRelations');
        if (!container) return;
        
        container.innerHTML = '';
        
        civilizations.forEach((civ, index) => {
            if (index === 0) return; // Pomijamy gracza
            
            const div = document.createElement('div');
            div.style.marginBottom = '10px';
            
            const relation = civ.relations[0] || 0;
            let indicator = '😐';
            
            if (relation > 50) indicator = '😊';
            else if (relation > 20) indicator = '🙂';
            else if (relation < -50) indicator = '😠';
            else if (relation < -20) indicator = '😑';
            
            const isAtWar = wars.some(w => 
                (w.attacker === 0 && w.defender === index) ||
                (w.defender === 0 && w.attacker === index)
            );
            
            const isAllied = alliances.some(a => 
                a.members.includes(0) && a.members.includes(index)
            );
            
            div.innerHTML = `
                <div style="display: flex; align-items: center; justify-content: space-between;">
                    <span style="color: ${civ.color}">${civ.name}</span>
                    <span>
                        ${indicator} ${Math.round(relation)}
                        ${isAtWar ? '<span class="war-indicator war"></span>' : ''}
                        ${isAllied ? '🤝' : ''}
                    </span>
                </div>
            `;
            
            container.appendChild(div);
        });
    }

    /**
     * Aktualizuje informacje militarne
     * @param {Array} warships - Tablica okrętów
     * @param {Array} wars - Tablica wojen
     * @param {Array} civilizations - Tablica cywilizacji
     */
    updateMilitary(warships, wars, civilizations) {
        const container = document.getElementById('militaryForces');
        if (!container) return;
        
        const totalStrength = warships.length * 50 + 100;
        
        container.innerHTML = `
            <div class="stat-row">
                <span>🚁 Okręty wojenne:</span>
                <span>${warships.length}</span>
            </div>
            <div class="stat-row">
                <span>💪 Całkowita siła:</span>
                <span>${totalStrength}</span>
            </div>
        `;
        
        // Operacje wojskowe
        const opsContainer = document.getElementById('militaryOperations');
        if (opsContainer) {
            opsContainer.innerHTML = '';
            
            if (wars.length > 0) {
                wars.forEach(war => {
                    const enemy = civilizations[war.defender];
                    if (!enemy) return;
                    
                    const div = document.createElement('div');
                    div.className = 'production-item';
                    div.innerHTML = `
                        <span>⚔️ Wojna z ${enemy.name}</span>
                        <button onclick="conductRaid(${war.id})" style="padding: 2px 8px; font-size: 0.75em;">Rajd</button>
                    `;
                    opsContainer.appendChild(div);
                });
            } else {
                opsContainer.innerHTML = '<p style="color: #888; font-size: 0.9em;">Brak aktywnych operacji</p>';
            }
        }
    }

    /**
     * Aktualizuje dropdown cywilizacji
     * @param {Array} civilizations - Tablica cywilizacji
     */
    updateCivilizationDropdown(civilizations) {
        const select = document.getElementById('targetCiv');
        if (!select) return;
        
        select.innerHTML = '<option value="">Wybierz cywilizację</option>';
        
        civilizations.forEach((civ, index) => {
            if (index > 0) { // Pomijamy gracza
                const option = document.createElement('option');
                option.value = index;
                option.textContent = civ.name;
                option.style.color = civ.color;
                select.appendChild(option);
            }
        });
    }

    /**
     * Dodaje wydarzenie do logu
     * @param {string} message - Wiadomość
     * @param {string} type - Typ wydarzenia (success, error, war, info)
     */
    addEvent(message, type = 'info') {
        const log = document.getElementById('eventLog');
        if (!log) return;
        
        const event = document.createElement('div');
        event.style.marginBottom = '5px';
        event.style.padding = '5px';
        event.style.borderRadius = '3px';
        event.style.background = EVENT_COLORS[type] || EVENT_COLORS.info;
        
        const time = formatTime();
        event.innerHTML = `<small style="color: #888">${time}</small><br>${message}`;
        
        log.insertBefore(event, log.firstChild);
        
        // Zachowaj tylko ostatnie wydarzenia
        while (log.children.length > CONFIG.SIMULATION.MAX_EVENT_LOG_ENTRIES) {
            log.removeChild(log.lastChild);
        }
        
        // Zapisz w pamięci
        this.eventLog.unshift({ message, type, time });
        if (this.eventLog.length > CONFIG.SIMULATION.MAX_EVENT_LOG_ENTRIES) {
            this.eventLog.pop();
        }
    }

    /**
     * Aktualizuje dziennik bitew
     * @param {Array} battleLog - Tablica wpisów
     */
    updateBattleLog(battleLog) {
        const container = document.getElementById('battleLog');
        if (!container) return;
        
        container.innerHTML = '';
        
        battleLog.forEach(entry => {
            const div = document.createElement('div');
            div.className = 'battle-entry';
            div.textContent = `[${formatTime()}] ${entry.message || entry}`;
            container.appendChild(div);
        });
    }

    /**
     * Pokazuje overlay ładowania
     * @param {boolean} show - Czy pokazać
     */
    showLoading(show = true) {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = show ? 'flex' : 'none';
        }
    }

    /**
     * Aktualizuje przycisk symulacji
     * @param {boolean} isRunning - Czy symulacja działa
     */
    updateSimulationButton(isRunning) {
        const btn = document.getElementById('simBtn');
        if (btn) {
            btn.innerHTML = isRunning ? '⏸️ Zatrzymaj symulację' : '▶️ Rozpocznij symulację';
        }
    }

    /**
     * Pomocnicza funkcja do aktualizacji elementu tekstowego
     * @param {string} id - ID elementu
     * @param {string|number} value - Wartość
     */
    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    /**
     * Czyści wszystkie logi
     */
    clearLogs() {
        this.eventLog = [];
        
        const eventLogElement = document.getElementById('eventLog');
        if (eventLogElement) {
            eventLogElement.innerHTML = '';
        }
        
        const battleLogElement = document.getElementById('battleLog');
        if (battleLogElement) {
            battleLogElement.innerHTML = '';
        }
    }

    /**
     * Pobiera log wydarzeń
     * @returns {Array} Tablica wydarzeń
     */
    getEventLog() {
        return [...this.eventLog];
    }
}