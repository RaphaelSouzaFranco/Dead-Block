// =====================================================================
// ESTADO CENTRALIZADO DA PARTIDA E AUXILIARES DE ENTIDADES
// =====================================================================
import { STATE_TITLE } from './config.js';
import { loadUnlockedAchievements } from '../data/achievements.js';
import { MAPS, DEFAULT_MAP_ID, getMapById, loadMapRecords, saveMapRecords, isMapUnlocked } from '../data/maps.js';

export function createMatchStats() {
    return {
        timeSurvived: 0,
        shotsFired: 0,
        shotsHit: 0,
        damageDealt: 0,
        damageTaken: 0,
        damageBlocked: 0,
        crits: 0,
        maxHit: 0,
        dashesUsed: 0,
        pickupsCollected: 0,
        hordesCleared: 0,
        flawlessHordes: 0,
        tookDamageThisHorde: false,
        bossesKilled: 0,
        killsByType: {
            walker: 0,
            runner: 0,
            toxic: 0,
            brute: 0,
            boss: 0
        }
    };
}

let initialBestScore = 0;
let initialBestHorde = 0;

try {
    initialBestScore = parseInt(localStorage.getItem('deadblock_best_score') || '0', 10) || 0;
    initialBestHorde = parseInt(localStorage.getItem('deadblock_best_horde') || '0', 10) || 0;
} catch (e) {}

export const game = {
    // Canvas e escala pixel art
    canvas: null,
    ctx: null,
    pixelScale: 3,
    viewW: 320,
    viewH: 180,

    // Mapa urbano e dificuldade
    selectedMapId: DEFAULT_MAP_ID,
    currentMap: getMapById(DEFAULT_MAP_ID),
    mapGrid: [],
    tileNoise: [],
    obstacles: [],
    streetLights: [],
    hazards: [],
    playerHazardTick: 0,
    playerInOil: false,

    // Estado geral e temporizadores
    gameState: STATE_TITLE,
    timeElapsed: 0,
    hudTimer: 0,
    waveBannerTimer: 0,

    // Entidades da partida
    player: null,
    zombies: [],
    bullets: [],
    enemyBullets: [],
    bossTelegraphs: [],
    pickups: [],
    particles: [],
    decals: [],
    floatingTexts: [],
    shockwaves: [],

    // Estado da Horda
    horde: 1,
    hordeTotalZombies: 0,
    hordeSpawned: 0,
    hordeKilled: 0,
    bossSpawnedThisHorde: false,
    spawnTimer: 0,
    hordeClearDelay: 0,
    supplyDropTimer: 14,
    currentMajorChoices: [],

    // Câmera e Screen Shake
    camX: 12,
    camY: 12,
    shakeMag: 0,
    shakeTime: 0,

    // Pontuação e Recorde (global + por mapa)
    score: 0,
    totalKills: 0,
    bestScore: initialBestScore,
    bestHorde: initialBestHorde,
    mapRecords: loadMapRecords(initialBestHorde, initialBestScore),
    runUnlockedMaps: [],

    // Estatísticas detalhadas da partida e Conquistas
    stats: createMatchStats(),
    unlockedAchievements: loadUnlockedAchievements(),
    runUnlockedAchievements: [],
    achievementQueue: [],
    achievementToastTimer: 0,
    achievementCheckTimer: 0,

    // Estado de Inputs
    keys: {},
    mouse: { sx: 0, sy: 0, down: false, active: false },
    touch: {
        enabled: ('ontouchstart' in window) || (navigator.maxTouchPoints > 0),
        moveX: 0,
        moveY: 0,
        aimX: 0,
        aimY: 0,
        aimActive: false
    }
};

export function saveRecords() {
    const previouslyUnlocked = new Set(
        MAPS.filter(m => isMapUnlocked(m, game.mapRecords, game.bestHorde)).map(m => m.id)
    );

    const mapId = game.selectedMapId || DEFAULT_MAP_ID;
    if (!game.mapRecords[mapId]) {
        game.mapRecords[mapId] = { bestHorde: 0, bestScore: 0 };
    }

    let mapRecChanged = false;
    if (game.score > game.mapRecords[mapId].bestScore) {
        game.mapRecords[mapId].bestScore = game.score;
        mapRecChanged = true;
    }
    if (game.horde > game.mapRecords[mapId].bestHorde) {
        game.mapRecords[mapId].bestHorde = game.horde;
        mapRecChanged = true;
    }

    try {
        if (game.score > game.bestScore) {
            game.bestScore = game.score;
            localStorage.setItem('deadblock_best_score', String(game.bestScore));
        }
        if (game.horde > game.bestHorde) {
            game.bestHorde = game.horde;
            localStorage.setItem('deadblock_best_horde', String(game.bestHorde));
        }
        if (mapRecChanged) {
            saveMapRecords(game.mapRecords);
        }
    } catch (e) {}

    // Detecta mapas recém-desbloqueados nesta atualização
    const newlyUnlocked = [];
    for (const m of MAPS) {
        if (!previouslyUnlocked.has(m.id) && isMapUnlocked(m, game.mapRecords, game.bestHorde)) {
            newlyUnlocked.push(m);
            if (!game.runUnlockedMaps.includes(m.id)) {
                game.runUnlockedMaps.push(m.id);
            }
        }
    }
    return newlyUnlocked;
}

export function createPlayer() {
    return {
        x: 12.0,
        y: 12.0,
        vx: 0,
        vy: 0,
        radius: 0.3,
        hp: 100,
        maxHp: 100,
        shield: 0,
        shieldTimer: 0,
        speed: 4.3,
        damage: 22,
        fireRate: 4.8, // tiros por segundo
        fireCooldown: 0,
        multishot: 1,
        critChance: 0.1,
        critMult: 1.8,
        knockback: 1.6,
        ricochet: 0,
        viralChance: 0,
        cryoDuration: 0,
        shockDashLevel: 0,
        drones: 0,
        droneAngle: 0,
        droneCooldown: 0,
        vampLevel: 0,
        vampCounter: 0,
        pickupRadius: 0.95,
        dropBonus: 0,
        // Munições e buffs menores
        fireAmmo: 0,
        pierceAmmo: 0,
        explosiveAmmo: 0,
        adrenalineTimer: 0,
        // Dash e invulnerabilidade
        dashCooldown: 2.2,
        dashTimer: 0,
        dashActive: 0,
        dashDirX: 0,
        dashDirY: 0,
        invulnTimer: 0,
        hitFlash: 0,
        walkPhase: 0,
        aimAngle: 0,
        facingLeft: false,
        muzzleFlash: 0,
        majors: {}
    };
}

export function clearGameState() {
    game.player = null;
    game.zombies = [];
    game.bullets = [];
    game.enemyBullets = [];
    game.bossTelegraphs = [];
    game.pickups = [];
    game.particles = [];
    game.decals = [];
    game.floatingTexts = [];
    game.shockwaves = [];
    game.currentMajorChoices = [];
    game.waveBannerTimer = 0;
    game.achievementQueue = [];
    game.achievementToastTimer = 0;
    game.shakeTime = 0;
    game.shakeMag = 0;
    game.mouse.down = false;
    game.touch.moveX = 0;
    game.touch.moveY = 0;
    game.touch.aimX = 0;
    game.touch.aimY = 0;
    game.touch.aimActive = false;
    for (const k in game.keys) game.keys[k] = false;
}

export function resetGameState() {
    game.player = createPlayer();
    game.zombies = [];
    game.bullets = [];
    game.enemyBullets = [];
    game.bossTelegraphs = [];
    game.pickups = [];
    game.particles = [];
    game.decals = [];
    game.floatingTexts = [];
    game.shockwaves = [];

    game.horde = 1;
    game.score = 0;
    game.totalKills = 0;
    game.stats = createMatchStats();
    game.runUnlockedAchievements = [];
    game.runUnlockedMaps = [];
    game.achievementQueue = [];
    game.achievementToastTimer = 0;
    game.achievementCheckTimer = 0;
    game.playerHazardTick = 0;
    game.playerInOil = false;
    game.bossSpawnedThisHorde = false;
    game.hordeClearDelay = 0;
    game.supplyDropTimer = 11;
    game.shakeTime = 0;
    game.shakeMag = 0;
    game.camX = game.player.x;
    game.camY = game.player.y;
}

export function spawnParticles(wx, wy, count, color, speed = 2.4, life = 0.35, zHeight = 6) {
    for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = speed * (0.4 + Math.random() * 0.9);
        game.particles.push({
            x: wx,
            y: wy,
            z: zHeight + Math.random() * 3,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            vz: 8 + Math.random() * 14,
            color,
            size: Math.random() < 0.35 ? 2 : 1,
            life: life * (0.7 + Math.random() * 0.5),
            maxLife: life
        });
    }
}

export function spawnFloatingText(wx, wy, text, color = '#ffffff', scale = 1) {
    game.floatingTexts.push({
        x: wx,
        y: wy,
        z: 14,
        text,
        color,
        scale,
        life: 0.95,
        maxLife: 0.95
    });
}
