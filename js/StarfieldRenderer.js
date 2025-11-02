/* ========================================
   ✨ PLANET GENERATOR 3D - STARFIELD RENDERER
   Renderer tła gwiezdnego z gwiazdami i mgławicami
   ======================================== */

import { CONFIG } from './config.js';

/**
 * Klasa renderująca tło gwiezdne
 */
export class StarfieldRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.stars = [];
        this.nebulae = [];
        this.animationFrame = null;
        this.animate = false;
    }

    /**
     * Inicjalizuje tło gwiezdne
     */
    initialize() {
        this.resizeCanvas();
        this.generateStars();
        this.generateNebulae();
        this.render();
    }

    /**
     * Dostosowuje rozmiar canvas do okna
     */
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    /**
     * Generuje gwiazdy
     */
    generateStars() {
        this.stars = [];
        
        for (let i = 0; i < CONFIG.STARFIELD.STAR_COUNT; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * CONFIG.STARFIELD.MAX_STAR_SIZE,
                brightness: Math.random(),
                twinkleSpeed: Math.random() * 0.02 + 0.01,
                twinkleOffset: Math.random() * Math.PI * 2,
                color: this.getStarColor()
            });
        }
    }

    /**
     * Generuje kolor gwiazdy
     * @returns {string} Kolor w formacie RGB
     */
    getStarColor() {
        const colors = [
            { r: 255, g: 255, b: 255 }, // Biała
            { r: 255, g: 240, b: 220 }, // Żółtawa
            { r: 220, g: 230, b: 255 }, // Niebieska
            { r: 255, g: 200, b: 180 }, // Czerwonawa
        ];
        
        const color = colors[Math.floor(Math.random() * colors.length)];
        return `rgb(${color.r}, ${color.g}, ${color.b})`;
    }

    /**
     * Generuje mgławice
     */
    generateNebulae() {
        this.nebulae = [];
        
        // Główna mgławica
        const nebulaConfig = CONFIG.STARFIELD.NEBULA_POSITION;
        
        this.nebulae.push({
            x: this.canvas.width * nebulaConfig.x,
            y: this.canvas.height * nebulaConfig.y,
            radius: CONFIG.STARFIELD.NEBULA_RADIUS,
            colors: CONFIG.STARFIELD.NEBULA_COLORS,
            rotation: 0,
            rotationSpeed: 0.0001
        });
        
        // Dodatkowe mniejsze mgławice
        for (let i = 0; i < 3; i++) {
            this.nebulae.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                radius: Math.random() * 200 + 100,
                colors: [
                    { stop: 0, color: `rgba(${Math.random() * 100 + 100}, ${Math.random() * 100 + 100}, 234, 0.03)` },
                    { stop: 0.5, color: `rgba(164, ${Math.random() * 100 + 92}, 234, 0.01)` },
                    { stop: 1, color: 'transparent' }
                ],
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.0002
            });
        }
    }

    /**
     * Renderuje tło gwiezdne
     */
    render() {
        // Czyść tło
        this.ctx.fillStyle = '#000011';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Rysuj mgławice
        this.renderNebulae();
        
        // Rysuj gwiazdy
        this.renderStars();
        
        // Dodaj gradient na krawędziach (vignette)
        this.renderVignette();
    }

    /**
     * Renderuje gwiazdy
     * @param {number} time - Czas dla animacji (opcjonalny)
     */
    renderStars(time = 0) {
        this.stars.forEach(star => {
            // Efekt migotania
            let brightness = star.brightness;
            if (this.animate) {
                brightness = star.brightness * (0.5 + 0.5 * Math.sin(time * star.twinkleSpeed + star.twinkleOffset));
            }
            
            this.ctx.fillStyle = star.color.replace('rgb', 'rgba').replace(')', `, ${brightness})`);
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Dodaj połysk dla większych gwiazd
            if (star.size > 1.5) {
                const glowGradient = this.ctx.createRadialGradient(
                    star.x, star.y, 0,
                    star.x, star.y, star.size * 3
                );
                glowGradient.addColorStop(0, star.color.replace('rgb', 'rgba').replace(')', `, ${brightness * 0.5})`));
                glowGradient.addColorStop(1, 'transparent');
                
                this.ctx.fillStyle = glowGradient;
                this.ctx.beginPath();
                this.ctx.arc(star.x, star.y, star.size * 3, 0, Math.PI * 2);
                this.ctx.fill();
            }
        });
    }

    /**
     * Renderuje mgławice
     */
    renderNebulae() {
        this.nebulae.forEach(nebula => {
            this.ctx.save();
            
            // Zastosuj rotację
            this.ctx.translate(nebula.x, nebula.y);
            this.ctx.rotate(nebula.rotation);
            this.ctx.translate(-nebula.x, -nebula.y);
            
            // Utwórz gradient radialny
            const gradient = this.ctx.createRadialGradient(
                nebula.x, nebula.y, 0,
                nebula.x, nebula.y, nebula.radius
            );
            
            nebula.colors.forEach(colorStop => {
                gradient.addColorStop(colorStop.stop, colorStop.color);
            });
            
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(
                nebula.x - nebula.radius,
                nebula.y - nebula.radius,
                nebula.radius * 2,
                nebula.radius * 2
            );
            
            this.ctx.restore();
            
            // Aktualizuj rotację dla animacji
            if (this.animate) {
                nebula.rotation += nebula.rotationSpeed;
            }
        });
    }

    /**
     * Renderuje efekt vignette (przyciemnienie na krawędziach)
     */
    renderVignette() {
        const gradient = this.ctx.createRadialGradient(
            this.canvas.width / 2,
            this.canvas.height / 2,
            this.canvas.height * 0.3,
            this.canvas.width / 2,
            this.canvas.height / 2,
            this.canvas.height * 0.8
        );
        
        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(1, 'rgba(0, 0, 17, 0.5)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Dodaje asteroidę/kometę przelatującą przez ekran
     * @param {number} x - Pozycja startowa X
     * @param {number} y - Pozycja startowa Y
     * @param {number} vx - Prędkość X
     * @param {number} vy - Prędkość Y
     */
    addShootingStar(x, y, vx, vy) {
        const shootingStar = {
            x: x || Math.random() * this.canvas.width,
            y: y || 0,
            vx: vx || (Math.random() - 0.5) * 5,
            vy: vy || Math.random() * 3 + 2,
            length: Math.random() * 50 + 30,
            opacity: 1,
            decay: 0.02
        };
        
        return shootingStar;
    }

    /**
     * Renderuje spadającą gwiazdę
     * @param {Object} shootingStar - Obiekt spadającej gwiazdy
     */
    renderShootingStar(shootingStar) {
        if (shootingStar.opacity <= 0) return false;
        
        this.ctx.save();
        this.ctx.globalAlpha = shootingStar.opacity;
        
        // Rysuj ślad
        const gradient = this.ctx.createLinearGradient(
            shootingStar.x,
            shootingStar.y,
            shootingStar.x - shootingStar.vx * shootingStar.length / 5,
            shootingStar.y - shootingStar.vy * shootingStar.length / 5
        );
        
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.5, 'rgba(200, 220, 255, 0.5)');
        gradient.addColorStop(1, 'transparent');
        
        this.ctx.strokeStyle = gradient;
        this.ctx.lineWidth = 2;
        this.ctx.lineCap = 'round';
        
        this.ctx.beginPath();
        this.ctx.moveTo(shootingStar.x, shootingStar.y);
        this.ctx.lineTo(
            shootingStar.x - shootingStar.vx * shootingStar.length / 5,
            shootingStar.y - shootingStar.vy * shootingStar.length / 5
        );
        this.ctx.stroke();
        
        // Rysuj główny punkt
        this.ctx.fillStyle = 'rgba(255, 255, 255, 1)';
        this.ctx.beginPath();
        this.ctx.arc(shootingStar.x, shootingStar.y, 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.restore();
        
        // Aktualizuj pozycję
        shootingStar.x += shootingStar.vx;
        shootingStar.y += shootingStar.vy;
        shootingStar.opacity -= shootingStar.decay;
        
        return true; // Kontynuuj renderowanie
    }

    /**
     * Rozpoczyna animację tła
     */
    startAnimation() {
        this.animate = true;
        
        const animationLoop = (time) => {
            this.render();
            this.renderStars(time);
            
            if (this.animate) {
                this.animationFrame = requestAnimationFrame(animationLoop);
            }
        };
        
        this.animationFrame = requestAnimationFrame(animationLoop);
    }

    /**
     * Zatrzymuje animację tła
     */
    stopAnimation() {
        this.animate = false;
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
    }

    /**
     * Dodaje efekt paralaksy przy ruchu myszy
     * @param {number} mouseX - Pozycja myszy X
     * @param {number} mouseY - Pozycja myszy Y
     */
    applyParallax(mouseX, mouseY) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        const offsetX = (mouseX - centerX) * 0.01;
        const offsetY = (mouseY - centerY) * 0.01;
        
        this.ctx.save();
        this.ctx.translate(offsetX, offsetY);
        this.render();
        this.ctx.restore();
    }

    /**
     * Dodaje dodatkowe gwiazdy w określonym obszarze (np. dla Drogi Mlecznej)
     * @param {number} centerX - Środek X
     * @param {number} centerY - Środek Y
     * @param {number} width - Szerokość obszaru
     * @param {number} height - Wysokość obszaru
     * @param {number} density - Gęstość gwiazd
     */
    addStarCluster(centerX, centerY, width, height, density = 100) {
        for (let i = 0; i < density; i++) {
            this.stars.push({
                x: centerX + (Math.random() - 0.5) * width,
                y: centerY + (Math.random() - 0.5) * height,
                size: Math.random() * 1.5,
                brightness: Math.random() * 0.5 + 0.5,
                twinkleSpeed: Math.random() * 0.02 + 0.01,
                twinkleOffset: Math.random() * Math.PI * 2,
                color: this.getStarColor()
            });
        }
    }

    /**
     * Dodaje Drogę Mleczną
     */
    addMilkyWay() {
        const centerY = this.canvas.height * 0.6;
        const width = this.canvas.width;
        const height = this.canvas.height * 0.4;
        
        // Gradient dla Drogi Mlecznej
        const gradient = this.ctx.createLinearGradient(
            0, centerY - height / 2,
            0, centerY + height / 2
        );
        
        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(0.3, 'rgba(180, 180, 220, 0.05)');
        gradient.addColorStop(0.5, 'rgba(200, 200, 240, 0.08)');
        gradient.addColorStop(0.7, 'rgba(180, 180, 220, 0.05)');
        gradient.addColorStop(1, 'transparent');
        
        this.ctx.save();
        this.ctx.rotate(-0.2); // Lekki skos
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, centerY - height / 2, width, height);
        this.ctx.restore();
        
        // Dodaj gęstsze gwiazdy w obszarze Drogi Mlecznej
        this.addStarCluster(width / 2, centerY, width, height, 500);
    }

    /**
     * Renderuje planet w tle (dalekie planety)
     * @param {number} x - Pozycja X
     * @param {number} y - Pozycja Y
     * @param {number} radius - Promień planety
     * @param {string} color - Kolor planety
     */
    renderDistantPlanet(x, y, radius, color) {
        // Planeta
        const gradient = this.ctx.createRadialGradient(
            x - radius * 0.3, y - radius * 0.3, 0,
            x, y, radius
        );
        
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Blask atmosfery
        const glowGradient = this.ctx.createRadialGradient(
            x, y, radius,
            x, y, radius * 1.3
        );
        
        glowGradient.addColorStop(0, color.replace('rgb', 'rgba').replace(')', ', 0.3)'));
        glowGradient.addColorStop(1, 'transparent');
        
        this.ctx.fillStyle = glowGradient;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius * 1.3, 0, Math.PI * 2);
        this.ctx.fill();
    }

    /**
     * Odświeża tło (np. po zmianie rozmiaru okna)
     */
    refresh() {
        this.resizeCanvas();
        this.generateStars();
        this.generateNebulae();
        this.render();
    }

    /**
     * Eksportuje tło jako obraz
     * @returns {string} Data URL obrazu
     */
    exportAsImage() {
        return this.canvas.toDataURL('image/png');
    }

    /**
     * Czyści canvas
     */
    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Pobiera canvas
     * @returns {HTMLCanvasElement} Canvas element
     */
    getCanvas() {
        return this.canvas;
    }

    /**
     * Pobiera context
     * @returns {CanvasRenderingContext2D} Context 2D
     */
    getContext() {
        return this.ctx;
    }
}