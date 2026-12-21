// =====================================================================
// MAPA URBANO ISOMÉTRICO (RUAS, CALÇADAS, PRÉDIOS, CARROS, POSTES) E COLISÕES
// =====================================================================
import { MAP_SIZE, PLAY_MIN, PLAY_MAX } from '../core/config.js';
import { game } from '../core/state.js';

// Tipos de tile: 0 = asfalto, 1 = calçada, 2 = faixa pedestre, 3 = prédio/lote
export function buildUrbanCity() {
    game.mapGrid = [];
    game.tileNoise = [];
    game.obstacles = [];
    game.streetLights = [];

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
                // Faixas de pedestre ao redor do cruzamento
                if ((x === 8 || x === 15) && isRoadY) t = 2;
                if ((y === 8 || y === 15) && isRoadX) t = 2;
                if ((x === 9 || x === 14) && (y === 8 || y === 15)) t = 2;
                if ((y === 9 || y === 14) && (x === 8 || x === 15)) t = 2;
                if (((x === 9 || x === 14) && y >= 10 && y <= 13) || ((y === 9 || y === 14) && x >= 10 && x <= 13)) {
                    // Borda do cruzamento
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

    // Prédios Perimetrais densos em múltiplas alturas (horizonte urbano clássico)
    const buildingPalette = [
        { roof: '#5b4b63', left: '#43364a', right: '#2c2233', win: '#fde047' },
        { roof: '#73423a', left: '#572f29', right: '#3b1e1a', win: '#fb923c' },
        { roof: '#5a5f4b', left: '#444838', right: '#2e3126', win: '#fde047' },
        { roof: '#4b5b6e', left: '#364352', right: '#232c38', win: '#38bdf8' }
    ];

    const bSpecs = [];
    function addTowerStrip(xs, ys, w, d) {
        for (const bx of xs) {
            for (const by of ys) {
                const seed = Math.abs(Math.floor(bx * 17 + by * 31));
                const h = 22 + (seed % 5) * 6;
                bSpecs.push({ x: bx, y: by, w, d, h, p: seed % buildingPalette.length });
            }
        }
    }

    // Duas fileiras densas de torres nos 4 quadrantes (mantendo avenidas e arena livres)
    // Quadrante Norte-Oeste
    addTowerStrip([0.1, 1.6, 3.1, 4.6, 6.1, 7.5], [0.1, 1.6], 1.35, 1.35);
    addTowerStrip([0.1, 1.6], [3.1, 4.6, 6.1, 7.5], 1.35, 1.35);
    // Quadrante Norte-Leste
    addTowerStrip([15.2, 16.6, 18.1, 19.6, 21.1, 22.5], [0.1, 1.6], 1.35, 1.35);
    addTowerStrip([21.1, 22.5], [3.1, 4.6, 6.1, 7.5], 1.35, 1.35);
    // Quadrante Sul-Oeste
    addTowerStrip([0.1, 1.6], [15.2, 16.6, 18.1, 19.6, 21.1, 22.5], 1.35, 1.35);
    addTowerStrip([3.1, 4.6, 6.1, 7.5], [21.1, 22.5], 1.35, 1.35);
    // Quadrante Sul-Leste
    addTowerStrip([21.1, 22.5], [15.2, 16.6, 18.1, 19.6, 21.1, 22.5], 1.35, 1.35);
    addTowerStrip([15.2, 16.6, 18.1, 19.6], [21.1, 22.5], 1.35, 1.35);

    for (const b of bSpecs) {
        const pal = buildingPalette[b.p % buildingPalette.length];
        game.obstacles.push({
            kind: 'building',
            x: b.x, y: b.y, w: b.w, d: b.d, h: b.h,
            pal,
            solid: true,
            blocksBullets: true
        });
    }

    // Carros Abandonados (Funcionam como cobertura tática nas ruas!)
    const cars = [
        { x: 10.1, y: 6.2, w: 1.1, d: 2.1, h: 11, style: 'police' },
        { x: 15.8, y: 10.2, w: 2.1, d: 1.1, h: 10, style: 'taxi' },
        { x: 6.1, y: 12.7, w: 2.0, d: 1.1, h: 10, style: 'sedan' },
        { x: 12.8, y: 16.2, w: 1.1, d: 2.0, h: 12, style: 'van' }
    ];
    for (const c of cars) {
        game.obstacles.push({
            kind: 'car',
            ...c,
            solid: true,
            blocksBullets: true
        });
    }

    // Barricadas de Concreto e Caçambas nas esquinas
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
        game.obstacles.push({
            ...p,
            solid: true,
            blocksBullets: p.kind !== 'barrel'
        });
    }

    // Postes de Luz Urbanos nos 4 cantos do cruzamento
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
