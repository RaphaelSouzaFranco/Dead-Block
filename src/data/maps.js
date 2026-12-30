// =====================================================================
// DEFINIÇÕES DOS 3 MAPAS, VOLUMETRIA DE HORDA, HAZARDS E DESBLOQUEIO
// =====================================================================

export const DEFAULT_MAP_ID = 'central_block';
const MAP_RECORDS_KEY = 'deadblock_map_records';

export const MAPS = [
    {
        id: 'central_block',
        name: 'Quarteirão Central',
        shortName: 'QUARTEIRÃO',
        difficulty: 'normal',
        difficultyLabel: 'NORMAL',
        accent: 'emerald',
        summary: 'Cruzamento urbano clássico com hordas equilibradas.',
        hazardSummary: 'Sem riscos ambientais',
        unlockReq: null,
        volumetry: {
            totalMult: 1.0,
            maxAliveBase: 12,
            maxAlivePerHorde: 3,
            maxAliveCap: 48,
            batchEarly: 1,
            batchLate: 2,
            batchLateHorde: 4,
            spawnRateMult: 1.0,
            minSpawnDelay: 0.28,
            spawnPattern: 'avenues'
        },
        enemyStats: {
            hpMult: 1.0,
            speedMult: 1.0,
            dmgMult: 1.0,
            runnerHorde: 2,
            toxicHorde: 3,
            bruteHorde: 4,
            specialBoost: 0
        },
        boss: {
            hpMult: 1.0,
            entranceEscort: 0,
            enrageEscort: 2
        },
        scoreMult: 1.0,
        dropMult: 1.0,
        music: {
            transpose: 0,
            bpmOffset: 0,
            bassWave: 'triangle'
        },
        theme: {
            bg: '#090c12',
            asphaltLow: '#242b38',
            asphaltMid: '#28303f',
            asphaltHigh: '#2d3545',
            asphaltStroke: 'rgba(15,23,42,0.22)',
            sidewalkA: '#4b5568',
            sidewalkB: '#434d5f',
            sidewalkStroke: 'rgba(15,23,42,0.52)',
            borderTile: '#141821',
            roadMarking: 'urban',
            vignette: 'rgba(5, 8, 16, 0.52)'
        },
        hazards: []
    },
    {
        id: 'industrial_dock',
        name: 'Pátio Industrial',
        shortName: 'DOCA INDUSTRIAL',
        difficulty: 'hard',
        difficultyLabel: 'HARD',
        accent: 'amber',
        summary: 'Hordas 1.45× maiores por 6 entradas e poças de óleo.',
        hazardSummary: 'Óleo químico (desacelera)',
        unlockReq: {
            mapId: 'central_block',
            horde: 5,
            label: 'Horda 5 no Normal'
        },
        volumetry: {
            totalMult: 1.45,
            maxAliveBase: 18,
            maxAlivePerHorde: 4,
            maxAliveCap: 68,
            batchEarly: 2,
            batchLate: 3,
            batchLateHorde: 4,
            spawnRateMult: 1.28,
            minSpawnDelay: 0.20,
            spawnPattern: 'industrial'
        },
        enemyStats: {
            hpMult: 1.15,
            speedMult: 1.10,
            dmgMult: 1.15,
            runnerHorde: 1,
            toxicHorde: 2,
            bruteHorde: 3,
            specialBoost: 0.08
        },
        boss: {
            hpMult: 1.20,
            entranceEscort: 2,
            enrageEscort: 3
        },
        scoreMult: 1.4,
        dropMult: 0.95,
        music: {
            transpose: -2,
            bpmOffset: 4,
            bassWave: 'sawtooth'
        },
        theme: {
            bg: '#100d0b',
            asphaltLow: '#27221f',
            asphaltMid: '#2f2925',
            asphaltHigh: '#37302b',
            asphaltStroke: 'rgba(18,12,8,0.28)',
            sidewalkA: '#4d433b',
            sidewalkB: '#433a33',
            sidewalkStroke: 'rgba(18,12,8,0.55)',
            borderTile: '#181310',
            roadMarking: 'industrial',
            vignette: 'rgba(20, 12, 6, 0.56)'
        },
        hazards: [
            { kind: 'oil', x: 8.6, y: 10.6, r: 1.45, slowMult: 0.68 },
            { kind: 'oil', x: 15.4, y: 13.4, r: 1.45, slowMult: 0.68 },
            { kind: 'oil', x: 10.4, y: 15.8, r: 1.35, slowMult: 0.68 },
            { kind: 'oil', x: 13.6, y: 8.2, r: 1.35, slowMult: 0.68 }
        ]
    },
    {
        id: 'quarantine_zone',
        name: 'Zona de Quarentena',
        shortName: 'EPICENTRO',
        difficulty: 'expert',
        difficultyLabel: 'EXPERT',
        accent: 'rose',
        summary: 'Cerco por 8 entradas, 1.9× zumbis e zonas radioativas.',
        hazardSummary: 'Vazamento ácido (dano contínuo)',
        unlockReq: {
            mapId: 'industrial_dock',
            horde: 5,
            label: 'Horda 5 no Hard'
        },
        volumetry: {
            totalMult: 1.90,
            maxAliveBase: 24,
            maxAlivePerHorde: 5,
            maxAliveCap: 90,
            batchEarly: 3,
            batchLate: 4,
            batchLateHorde: 3,
            spawnRateMult: 1.55,
            minSpawnDelay: 0.15,
            spawnPattern: 'siege'
        },
        enemyStats: {
            hpMult: 1.30,
            speedMult: 1.18,
            dmgMult: 1.28,
            runnerHorde: 1,
            toxicHorde: 1,
            bruteHorde: 2,
            specialBoost: 0.15
        },
        boss: {
            hpMult: 1.40,
            entranceEscort: 4,
            enrageEscort: 4
        },
        scoreMult: 1.85,
        dropMult: 0.90,
        music: {
            transpose: 1,
            bpmOffset: 8,
            bassWave: 'sawtooth'
        },
        theme: {
            bg: '#12080c',
            asphaltLow: '#20242c',
            asphaltMid: '#262b35',
            asphaltHigh: '#2d3340',
            asphaltStroke: 'rgba(15,8,12,0.32)',
            sidewalkA: '#3d333a',
            sidewalkB: '#342b31',
            sidewalkStroke: 'rgba(20,8,14,0.58)',
            borderTile: '#150b10',
            roadMarking: 'quarantine',
            vignette: 'rgba(28, 6, 12, 0.58)'
        },
        hazards: [
            { kind: 'acid', x: 8.2, y: 8.4, r: 1.35, tickDamage: 2 },
            { kind: 'acid', x: 15.8, y: 8.4, r: 1.35, tickDamage: 2 },
            { kind: 'acid', x: 8.2, y: 15.6, r: 1.35, tickDamage: 2 },
            { kind: 'acid', x: 15.8, y: 15.6, r: 1.35, tickDamage: 2 }
        ]
    }
];

export function getMapById(id) {
    return MAPS.find(m => m.id === id) || MAPS[0];
}

export function loadMapRecords(legacyBestHorde = 0, legacyBestScore = 0) {
    const base = {
        central_block: { bestHorde: legacyBestHorde || 0, bestScore: legacyBestScore || 0 },
        industrial_dock: { bestHorde: 0, bestScore: 0 },
        quarantine_zone: { bestHorde: 0, bestScore: 0 }
    };
    try {
        const raw = localStorage.getItem(MAP_RECORDS_KEY);
        if (!raw) return base;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return base;
        for (const m of MAPS) {
            const rec = parsed[m.id];
            if (rec && typeof rec === 'object') {
                base[m.id] = {
                    bestHorde: Math.max(base[m.id].bestHorde, parseInt(rec.bestHorde || '0', 10) || 0),
                    bestScore: Math.max(base[m.id].bestScore, parseInt(rec.bestScore || '0', 10) || 0)
                };
            }
        }
    } catch (e) {}
    return base;
}

export function saveMapRecords(mapRecords) {
    try {
        localStorage.setItem(MAP_RECORDS_KEY, JSON.stringify(mapRecords));
    } catch (e) {}
}

export function isMapUnlocked(mapDef, mapRecords, globalBestHorde = 0) {
    if (!mapDef || !mapDef.unlockReq) return true;
    const req = mapDef.unlockReq;
    const rec = mapRecords && mapRecords[req.mapId];
    const reachedOnReqMap = rec ? (rec.bestHorde || 0) : 0;
    // Compatibilidade com jogadores antigos que já tinham bestHorde >= 5 antes da atualização
    if (req.mapId === 'central_block' && globalBestHorde >= req.horde) {
        return true;
    }
    return reachedOnReqMap >= req.horde;
}
