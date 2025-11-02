/* ========================================
   🚀 PLANET GENERATOR 3D - MAIN
   Inicjalizacja gry i funkcje globalne
   ======================================== */

import { PlanetGame } from './PlanetGame.js';

// Globalna instancja gry
let game = null;

/**
 * Inicjalizacja przy załadowaniu strony
 */
window.addEventListener('load', () => {
    game = new PlanetGame();
    
    // Eksportuj do window dla kompatybilności z inline handlers
    window.game = game;
    
    console.log('🌍 Planet Generator 3D uruchomiony!');
});

/**
 * Funkcje globalne wywoływane z HTML
 */

window.generateNewPlanet = function() {
    if (game) game.generatePlanet();
};

window.randomizeAll = function() {
    if (game) game.randomizeAll();
};

window.exportPlanet = function() {
    if (game) game.exportPlanet();
};

window.resetView = function() {
    if (game) game.resetView();
};

window.setView = function(view) {
    if (game) game.setView(view);
};

window.toggleSimulation = function() {
    if (game) game.toggleSimulation();
};

window.switchTab = function(tabName) {
    if (game) game.switchTab(tabName);
};

window.buildColonyShip = function() {
    if (game) game.buildColonyShip();
};

window.buildWarship = function() {
    if (game) game.buildWarship();
};

window.declareWar = function() {
    if (game) game.declareWar();
};

window.proposePeaceTreaty = function() {
    if (game) game.proposePeaceTreaty();
};

window.formAlliance = function() {
    if (game) game.formAlliance();
};

window.sendGift = function() {
    if (game) game.sendGift();
};

window.establishTradeRoute = function() {
    if (game) game.establishTradeRoute();
};

window.buyResource = function(type) {
    if (game) game.buyResource(type);
};

window.sellResource = function(type) {
    if (game) game.sellResource(type);
};

window.conductRaid = function(warId) {
    if (game) game.conductRaid(warId);
};

window.regenerateTerrain = function() {
    if (game && game.planet) {
        // Generuj nową teksturę z tymi samymi parametrami
        const terrain = game.terrainGenerator.generateSphereTexture({
            temperature: game.planet.temperature,
            waterLevel: game.planet.waterLevel
        });
        
        game.sphereCanvas = terrain.canvas;
        game.textureData = terrain.textureData;
        game.uiManager.addEvent('🗺️ Wygenerowano nowy teren', 'info');
    }
};
