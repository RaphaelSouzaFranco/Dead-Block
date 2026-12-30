// =====================================================================
// MAPAS ISOMÉTRICOS (QUARTEIRÃO CENTRAL, PÁTIO INDUSTRIAL, ZONA QUARENTENA)
// =====================================================================
import { MAP_SIZE, PLAY_MIN, PLAY_MAX } from '../core/config.js';
import { game } from '../core/state.js';
import { getMapById } from '../data/maps.js';

function addPerimeterTowers(specs, palette) {
    for (const b of specs) {
        const pal = palette[b.p % palette.length];
        game.obstacles.push({
            kind: 'building',
            x: b.x, y: b.y, w: b.w, d: b.d, h: b.h,
            pal,
            solid: true,
            blocksBullets: true
        });
    }
}

function makeTowerStrip(bSpecs, xs, ys, w, d, paletteLen, minH = 22, stepH = 6) {
    for (const bx of xs) {
        for (const by of ys) {
            const seed = Math.abs(Math.floor(bx * 17 + by * 31));
            const h = minH + (seed % 5) * stepH;
            bSpecs.push({ x: bx, y: by, w, d, h, p: seed % paletteLen });
        }
    }
}

function buildCentralBlock() {
    for (let y = 0; y < MAP_SIZE; y++) {
        const row = [];
        const nRow = [];
        for (let x = 0; x < MAP_SIZE; x++) {
            const isRoadX = (x >= 9 && x <= 14);
            const isRoadY = (y >= 9 && y <= 14);
            const isBorder = (x <= 2 || x >= MAP_SIZE - 3 || y <= 2 || y >= MAP_SIZE - 3);

            let t = 1; // Calçada
            if (isRoadX || isRoadY) {
                t = 0; // Asfalto
                if ((x === 8 || x === 15) && isRoadY) t = 2;
                if ((y === 8 || y === 15) && isRoadX) t = 2;
                if ((x === 9 || x === 14) && (y === 8 || y === 15)) t = 2;
                if ((y === 9 || y === 14) && (x === 8 || x === 15)) t = 2;
                if (((x === 9 || x === 14) && y >= 10 && y <= 13) || ((y === 9 || y === 14) && x >= 10 && x <= 13)) {
                    if (x === 9 || x === 14 || y === 9 || y === 14) t = 2;
                }
            } else if (isBorder) {
                t = 3; // Prédios no perímetro
            }
            row.push(t);
            nRow.push(((x * 73 + y * 137) % 17) / 17);
        }
        game.mapGrid.push(row);
        game.tileNoise.push(nRow);
    }

    const buildingPalette = [
        { roof: '#5b4b63', left: '#43364a', right: '#2c2233', win: '#fde047' },
        { roof: '#73423a', left: '#572f29', right: '#3b1e1a', win: '#fb923c' },
        { roof: '#5a5f4b', left: '#444838', right: '#2e3126', win: '#fde047' },
        { roof: '#4b5b6e', left: '#364352', right: '#232c38', win: '#38bdf8' }
    ];

    const bSpecs = [];
    makeTowerStrip(bSpecs, [0.1, 1.6, 3.1, 4.6, 6.1, 7.5], [0.1, 1.6], 1.35, 1.35, buildingPalette.length);
    makeTowerStrip(bSpecs, [0.1, 1.6], [3.1, 4.6, 6.1, 7.5], 1.35, 1.35, buildingPalette.length);
    makeTowerStrip(bSpecs, [15.2, 16.6, 18.1, 19.6, 21.1, 22.5], [0.1, 1.6], 1.35, 1.35, buildingPalette.length);
    makeTowerStrip(bSpecs, [21.1, 22.5], [3.1, 4.6, 6.1, 7.5], 1.35, 1.35, buildingPalette.length);
    makeTowerStrip(bSpecs, [0.1, 1.6], [15.2, 16.6, 18.1, 19.6, 21.1, 22.5], 1.35, 1.35, buildingPalette.length);
    makeTowerStrip(bSpecs, [3.1, 4.6, 6.1, 7.5], [21.1, 22.5], 1.35, 1.35, buildingPalette.length);
    makeTowerStrip(bSpecs, [21.1, 22.5], [15.2, 16.6, 18.1, 19.6, 21.1, 22.5], 1.35, 1.35, buildingPalette.length);
    makeTowerStrip(bSpecs, [15.2, 16.6, 18.1, 19.6], [21.1, 22.5], 1.35, 1.35, buildingPalette.length);
    addPerimeterTowers(bSpecs, buildingPalette);

    const cars = [
        { x: 10.1, y: 6.2, w: 1.1, d: 2.1, h: 11, style: 'police' },
        { x: 15.8, y: 10.2, w: 2.1, d: 1.1, h: 10, style: 'taxi' },
        { x: 6.1, y: 12.7, w: 2.0, d: 1.1, h: 10, style: 'sedan' },
        { x: 12.8, y: 16.2, w: 1.1, d: 2.0, h: 12, style: 'van' }
    ];
    for (const c of cars) {
        game.obstacles.push({ kind: 'car', ...c, solid: true, blocksBullets: true });
    }

    const props = [
        { kind: 'barricade', x: 7.4, y: 8.1, w: 1.2, d: 0.5, h: 6 },
        { kind: 'barricade', x: 15.4, y: 15.4, w: 1.2, d: 0.5, h: 6 },
        { kind: 'dumpster', x: 4.5, y: 4.6, w: 1.3, d: 0.9, h: 9 },
        { kind: 'dumpster', x: 18.2, y: 18.1, w: 1.3, d: 0.9, h: 9 },
        { kind: 'barrel', x: 8.2, y: 15.8, w: 0.6, d: 0.6, h: 8, burning: true },
        { kind: 'barrel', x: 15.6, y: 7.8, w: 0.6, d: 0.6, h: 8, burning: true },
        { kind: 'barrel', x: 5.5, y: 17.5, w: 0.6, d: 0.6, h: 8, burning: true },
        { kind: 'barrel', x: 18.0, y: 5.8, w: 0.6, d: 0.6, h: 8, burning: true }
    ];
    for (const p of props) {
        game.obstacles.push({ ...p, solid: true, blocksBullets: p.kind !== 'barrel' });
    }

    const lampCoords = [
        { x: 8.6, y: 8.6 },
        { x: 15.4, y: 8.6 },
        { x: 8.6, y: 15.4 },
        { x: 15.4, y: 15.4 }
    ];
    for (const lp of lampCoords) {
        game.streetLights.push(lp);
        game.obstacles.push({
            kind: 'lamp',
            x: lp.x - 0.15, y: lp.y - 0.15, w: 0.3, d: 0.3, h: 24,
            solid: true,
            blocksBullets: false
        });
    }
}

function buildIndustrialDock() {
    for (let y = 0; y < MAP_SIZE; y++) {
        const row = [];
        const nRow = [];
        for (let x = 0; x < MAP_SIZE; x++) {
            const isBorder = (x <= 2 || x >= MAP_SIZE - 3 || y <= 2 || y >= MAP_SIZE - 3);
            const isMainLane = (x >= 9 && x <= 14) || (y >= 9 && y <= 14);
            const isSideDock = (y >= 5 && y <= 7) || (y >= 16 && y <= 18);

            let t = 1; // Plataforma de concreto
            if (isMainLane || (isSideDock && (x <= 7 || x >= 16))) {
                t = 0; // Pátio asfaltado de carga
                if ((x === 9 || x === 14) && (y === 9 || y === 14)) t = 2;
                if ((x === 8 || x === 15) && (y >= 10 && y <= 13)) t = 2;
                if ((y === 8 || y === 15) && (x >= 10 && x <= 13)) t = 2;
            } else if (isBorder) {
                t = 3; // Galpões perimetrais
            }
            row.push(t);
            nRow.push(((x * 89 + y * 131) % 17) / 17);
        }
        game.mapGrid.push(row);
        game.tileNoise.push(nRow);
    }

    const warehousePal = [
        { roof: '#5c3c2e', left: '#442b21', right: '#2c1b14', win: '#fb923c' },
        { roof: '#4a4e57', left: '#353840', right: '#22252b', win: '#facc15' },
        { roof: '#594a36', left: '#423626', right: '#2b2318', win: '#fbbf24' }
    ];

    const bSpecs = [];
    // Mantém 6 portões abertos (4 avenidas + 2 docas laterais)
    makeTowerStrip(bSpecs, [0.1, 1.6, 3.1, 4.6, 6.1, 7.5], [0.1, 1.6], 1.35, 1.35, warehousePal.length, 20, 5);
    makeTowerStrip(bSpecs, [0.1, 1.6], [3.1, 4.6], 1.35, 1.35, warehousePal.length, 20, 5);
    makeTowerStrip(bSpecs, [15.2, 16.6, 18.1, 19.6, 21.1, 22.5], [0.1, 1.6], 1.35, 1.35, warehousePal.length, 20, 5);
    makeTowerStrip(bSpecs, [21.1, 22.5], [3.1, 4.6], 1.35, 1.35, warehousePal.length, 20, 5);
    makeTowerStrip(bSpecs, [0.1, 1.6], [19.6, 21.1, 22.5], 1.35, 1.35, warehousePal.length, 20, 5);
    makeTowerStrip(bSpecs, [3.1, 4.6, 6.1, 7.5], [21.1, 22.5], 1.35, 1.35, warehousePal.length, 20, 5);
    makeTowerStrip(bSpecs, [21.1, 22.5], [19.6, 21.1, 22.5], 1.35, 1.35, warehousePal.length, 20, 5);
    makeTowerStrip(bSpecs, [15.2, 16.6, 18.1, 19.6], [21.1, 22.5], 1.35, 1.35, warehousePal.length, 20, 5);
    addPerimeterTowers(bSpecs, warehousePal);

    // Ilhas convexas de containers (bem espaçadas para não prender zumbis)
    const containers = [
        { x: 5.2, y: 5.8, w: 2.4, d: 1.1, h: 14, style: 'red' },
        { x: 16.4, y: 5.8, w: 2.4, d: 1.1, h: 14, style: 'blue' },
        { x: 5.2, y: 17.0, w: 2.4, d: 1.1, h: 14, style: 'steel' },
        { x: 16.4, y: 17.0, w: 2.4, d: 1.1, h: 14, style: 'red' },
        { x: 10.6, y: 5.6, w: 1.1, d: 2.2, h: 13, style: 'blue' },
        { x: 12.4, y: 16.2, w: 1.1, d: 2.2, h: 13, style: 'steel' }
    ];
    for (const c of containers) {
        game.obstacles.push({ kind: 'container', ...c, solid: true, blocksBullets: true });
    }

    // Tanques químicos, barricadas e barris em chamas
    const props = [
        { kind: 'tank', x: 6.4, y: 13.0, w: 1.1, d: 1.1, h: 13 },
        { kind: 'tank', x: 16.6, y: 9.8, w: 1.1, d: 1.1, h: 13 },
        { kind: 'barricade', x: 8.6, y: 7.4, w: 1.2, d: 0.5, h: 6 },
        { kind: 'barricade', x: 14.2, y: 16.0, w: 1.2, d: 0.5, h: 6 },
        { kind: 'barrel', x: 9.2, y: 14.2, w: 0.6, d: 0.6, h: 8, burning: true },
        { kind: 'barrel', x: 14.2, y: 9.2, w: 0.6, d: 0.6, h: 8, burning: true },
        { kind: 'barrel', x: 4.8, y: 11.6, w: 0.6, d: 0.6, h: 8, burning: true },
        { kind: 'barrel', x: 18.6, y: 11.6, w: 0.6, d: 0.6, h: 8, burning: true }
    ];
    for (const p of props) {
        game.obstacles.push({ ...p, solid: true, blocksBullets: p.kind !== 'barrel' });
    }

    // Torres de holofote âmbar
    const lights = [
        { x: 7.8, y: 8.2 },
        { x: 16.2, y: 8.2 },
        { x: 7.8, y: 15.8 },
        { x: 16.2, y: 15.8 }
    ];
    for (const lp of lights) {
        game.streetLights.push(lp);
        game.obstacles.push({
            kind: 'floodlight',
            x: lp.x - 0.16, y: lp.y - 0.16, w: 0.32, d: 0.32, h: 27,
            solid: true,
            blocksBullets: false
        });
    }
}

function buildQuarantineZone() {
    for (let y = 0; y < MAP_SIZE; y++) {
        const row = [];
        const nRow = [];
        for (let x = 0; x < MAP_SIZE; x++) {
            const isBorder = (x <= 2 || x >= MAP_SIZE - 3 || y <= 2 || y >= MAP_SIZE - 3);
            const isCenterArena = (x >= 7 && x <= 16 && y >= 7 && y <= 16);
            const isCross = (x >= 10 && x <= 13) || (y >= 10 && y <= 13);

            let t = 1; // Concreto de quarentena
            if (isCenterArena || isCross) {
                t = 0;
                // Faixas de perímetro de quarentena ao redor da zona central
                if (isCenterArena && (x === 7 || x === 16 || y === 7 || y === 16)) {
                    t = 2;
                }
            } else if (isBorder) {
                t = 3;
            }
            row.push(t);
            nRow.push(((x * 67 + y * 149) % 17) / 17);
        }
        game.mapGrid.push(row);
        game.tileNoise.push(nRow);
    }

    const militaryPal = [
        { roof: '#3d3038', left: '#2c2128', right: '#1b1419', win: '#ef4444' },
        { roof: '#3b424d', left: '#292e36', right: '#1a1d24', win: '#f87171' },
        { roof: '#4a3a3a', left: '#342828', right: '#211818', win: '#facc15' }
    ];

    const bSpecs = [];
    // Deixa os 4 cantos e as 4 avenidas livres para o cerco por 8 entradas
    makeTowerStrip(bSpecs, [4.6, 6.1, 7.5], [0.1, 1.6], 1.35, 1.35, militaryPal.length, 24, 5);
    makeTowerStrip(bSpecs, [15.2, 16.6, 18.1], [0.1, 1.6], 1.35, 1.35, militaryPal.length, 24, 5);
    makeTowerStrip(bSpecs, [4.6, 6.1, 7.5], [21.1, 22.5], 1.35, 1.35, militaryPal.length, 24, 5);
    makeTowerStrip(bSpecs, [15.2, 16.6, 18.1], [21.1, 22.5], 1.35, 1.35, militaryPal.length, 24, 5);
    makeTowerStrip(bSpecs, [0.1, 1.6], [4.6, 6.1, 7.5, 15.2, 16.6, 18.1], 1.35, 1.35, militaryPal.length, 24, 5);
    makeTowerStrip(bSpecs, [21.1, 22.5], [4.6, 6.1, 7.5, 15.2, 16.6, 18.1], 1.35, 1.35, militaryPal.length, 24, 5);
    addPerimeterTowers(bSpecs, militaryPal);

    // Módulos de contenção militar (pouca cobertura, arena aberta de alta pressão)
    const pods = [
        { x: 5.4, y: 11.2, w: 1.8, d: 1.4, h: 11 },
        { x: 16.8, y: 11.2, w: 1.8, d: 1.4, h: 11 },
        { x: 11.2, y: 5.4, w: 1.4, d: 1.8, h: 11 },
        { x: 11.2, y: 16.8, w: 1.4, d: 1.8, h: 11 }
    ];
    for (const pod of pods) {
        game.obstacles.push({ kind: 'pod', ...pod, solid: true, blocksBullets: true });
    }

    const props = [
        { kind: 'barricade', x: 9.6, y: 9.2, w: 1.0, d: 0.45, h: 6 },
        { kind: 'barricade', x: 13.4, y: 14.3, w: 1.0, d: 0.45, h: 6 },
        { kind: 'barrel', x: 9.4, y: 14.2, w: 0.6, d: 0.6, h: 8, burning: true },
        { kind: 'barrel', x: 14.0, y: 9.2, w: 0.6, d: 0.6, h: 8, burning: true }
    ];
    for (const p of props) {
        game.obstacles.push({ ...p, solid: true, blocksBullets: p.kind !== 'barrel' });
    }

    // Antenas de alerta vermelho pulsante nos 4 cantos da zona central
    const beacons = [
        { x: 6.8, y: 6.8 },
        { x: 17.2, y: 6.8 },
        { x: 6.8, y: 17.2 },
        { x: 17.2, y: 17.2 }
    ];
    for (const bc of beacons) {
        game.streetLights.push(bc);
        game.obstacles.push({
            kind: 'beacon',
            x: bc.x - 0.16, y: bc.y - 0.16, w: 0.32, d: 0.32, h: 25,
            solid: true,
            blocksBullets: false
        });
    }
}

// Tipos de tile: 0 = asfalto/pista, 1 = calçada/concreto, 2 = faixa/sinalização, 3 = prédio/perímetro
export function buildUrbanCity(mapId = game.selectedMapId) {
    const mapDef = getMapById(mapId);
    game.selectedMapId = mapDef.id;
    game.currentMap = mapDef;
    game.mapGrid = [];
    game.tileNoise = [];
    game.obstacles = [];
    game.streetLights = [];
    game.hazards = mapDef.hazards.map(h => ({ ...h }));

    if (mapDef.id === 'industrial_dock') {
        buildIndustrialDock();
    } else if (mapDef.id === 'quarantine_zone') {
        buildQuarantineZone();
    } else {
        buildCentralBlock();
    }
}

export function resolveObstacleCollisions(ent, radius) {
    let collided = false;
    // Limites da arena jogável
    if (ent.x < PLAY_MIN) { ent.x = PLAY_MIN; collided = true; }
    if (ent.x > PLAY_MAX) { ent.x = PLAY_MAX; collided = true; }
    if (ent.y < PLAY_MIN) { ent.y = PLAY_MIN; collided = true; }
    if (ent.y > PLAY_MAX) { ent.y = PLAY_MAX; collided = true; }

    for (const o of game.obstacles) {
        if (!o.solid) continue;
        const closestX = Math.max(o.x, Math.min(ent.x, o.x + o.w));
        const closestY = Math.max(o.y, Math.min(ent.y, o.y + o.d));
        const dx = ent.x - closestX;
        const dy = ent.y - closestY;
        const distSq = dx * dx + dy * dy;
        if (distSq < radius * radius) {
            collided = true;
            const dist = Math.sqrt(distSq);
            if (dist > 0.0001) {
                const push = radius - dist;
                ent.x += (dx / dist) * push;
                ent.y += (dy / dist) * push;
            } else {
                ent.x += radius;
            }
        }
    }
    return collided;
}

export function bulletHitsObstacle(bx, by) {
    if (bx < PLAY_MIN - 1 || bx > PLAY_MAX + 1 || by < PLAY_MIN - 1 || by > PLAY_MAX + 1) return true;
    for (const o of game.obstacles) {
        if (!o.blocksBullets) continue;
        if (bx >= o.x && bx <= o.x + o.w && by >= o.y && by <= o.y + o.d) {
            return true;
        }
    }
    return false;
}
