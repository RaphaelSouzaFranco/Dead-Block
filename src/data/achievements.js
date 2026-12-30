// =====================================================================
// CONQUISTAS DO JOGO E PERSISTÊNCIA (LOCALSTORAGE)
// =====================================================================

const STORAGE_KEY = 'deadblock_achievements';

export const ACHIEVEMENTS = [
    {
        id: 'first_blood',
        name: 'Primeiro Sangue',
        icon: '🩸',
        rarity: 'comum',
        rarityLabel: 'COMUM',
        desc: 'Abata seu primeiro zumbi no quarteirão.',
        check: ({ totalKills }) => totalKills >= 1,
        progress: ({ totalKills }) => ({ cur: Math.min(1, totalKills), max: 1 })
    },
    {
        id: 'survivor_horde_3',
        name: 'Sobrevivente do Quarteirão',
        icon: '🏙️',
        rarity: 'comum',
        rarityLabel: 'COMUM',
        desc: 'Alcance a Horda 3 em uma partida.',
        check: ({ horde }) => horde >= 3,
        progress: ({ horde }) => ({ cur: Math.min(3, horde), max: 3 })
    },
    {
        id: 'crit_master',
        name: 'Golpe Cirúrgico',
        icon: '🎯',
        rarity: 'comum',
        rarityLabel: 'COMUM',
        desc: 'Acerte 25 golpes críticos em uma única partida.',
        check: ({ stats }) => stats.crits >= 25,
        progress: ({ stats }) => ({ cur: Math.min(25, stats.crits), max: 25 })
    },
    {
        id: 'scavenger',
        name: 'Catador Tático',
        icon: '🎒',
        rarity: 'comum',
        rarityLabel: 'COMUM',
        desc: 'Colete 10 suprimentos (Upgrades Minors) na mesma partida.',
        check: ({ stats }) => stats.pickupsCollected >= 10,
        progress: ({ stats }) => ({ cur: Math.min(10, stats.pickupsCollected), max: 10 })
    },
    {
        id: 'dash_master',
        name: 'Sombra Evasiva',
        icon: '💨',
        rarity: 'comum',
        rarityLabel: 'COMUM',
        desc: 'Execute 15 dashes em uma única partida.',
        check: ({ stats }) => stats.dashesUsed >= 15,
        progress: ({ stats }) => ({ cur: Math.min(15, stats.dashesUsed), max: 15 })
    },
    {
        id: 'boss_slayer',
        name: 'Caçador de Chefes',
        icon: '☠️',
        rarity: 'raro',
        rarityLabel: 'RARO',
        desc: 'Derrote um Chefe Urbano.',
        check: ({ stats }) => stats.bossesKilled >= 1,
        progress: ({ stats }) => ({ cur: Math.min(1, stats.bossesKilled), max: 1 })
    },
    {
        id: 'slayer_100',
        name: 'Exterminador',
        icon: '💀',
        rarity: 'raro',
        rarityLabel: 'RARO',
        desc: 'Abata 100 zumbis em uma única partida.',
        check: ({ totalKills }) => totalKills >= 100,
        progress: ({ totalKills }) => ({ cur: Math.min(100, totalKills), max: 100 })
    },
    {
        id: 'sharpshooter',
        name: 'Atirador de Elite',
        icon: '🔫',
        rarity: 'raro',
        rarityLabel: 'RARO',
        desc: 'Mantenha 65% ou mais de precisão após pelo menos 30 disparos.',
        check: ({ stats }) => stats.shotsFired >= 30 && (stats.shotsHit / stats.shotsFired) >= 0.65,
        progress: ({ stats }) => {
            const pct = stats.shotsFired > 0 ? Math.round((stats.shotsHit / stats.shotsFired) * 100) : 0;
            return { cur: Math.min(65, pct), max: 65, suffix: '%' };
        }
    },
    {
        id: 'untouchable_wave',
        name: 'Intocável',
        icon: '🛡️',
        rarity: 'raro',
        rarityLabel: 'RARO',
        desc: 'Complete uma horda inteira sem perder vida.',
        check: ({ stats }) => stats.flawlessHordes >= 1,
        progress: ({ stats }) => ({ cur: Math.min(1, stats.flawlessHordes), max: 1 })
    },
    {
        id: 'heavy_hitter',
        name: 'Artilharia Pesada',
        icon: '💥',
        rarity: 'raro',
        rarityLabel: 'RARO',
        desc: 'Cause 5.000 de dano total em uma única partida.',
        check: ({ stats }) => stats.damageDealt >= 5000,
        progress: ({ stats }) => ({ cur: Math.min(5000, Math.round(stats.damageDealt)), max: 5000 })
    },
    {
        id: 'veteran_horde_10',
        name: 'Veterano da Quarentena',
        icon: '🔥',
        rarity: 'epico',
        rarityLabel: 'ÉPICO',
        desc: 'Alcance a Horda 10 em uma partida.',
        check: ({ horde }) => horde >= 10,
        progress: ({ horde }) => ({ cur: Math.min(10, horde), max: 10 })
    },
    {
        id: 'high_scorer',
        name: 'Lenda de Dead Block',
        icon: '👑',
        rarity: 'epico',
        rarityLabel: 'ÉPICO',
        desc: 'Alcance 15.000 pontos em uma única partida.',
        check: ({ score }) => score >= 15000,
        progress: ({ score }) => ({ cur: Math.min(15000, score), max: 15000 })
    },
    {
        id: 'hard_horde_5',
        name: 'Sobrevivente Industrial',
        icon: '🏭',
        rarity: 'raro',
        rarityLabel: 'RARO',
        desc: 'Alcance a Horda 5 no Pátio Industrial (Hard).',
        check: ({ mapId, horde }) => mapId === 'industrial_dock' && horde >= 5,
        progress: ({ mapId, horde }) => ({ cur: mapId === 'industrial_dock' ? Math.min(5, horde) : 0, max: 5 })
    },
    {
        id: 'hard_horde_10',
        name: 'Mestre da Doca',
        icon: '⚙️',
        rarity: 'epico',
        rarityLabel: 'ÉPICO',
        desc: 'Alcance a Horda 10 no Pátio Industrial (Hard).',
        check: ({ mapId, horde }) => mapId === 'industrial_dock' && horde >= 10,
        progress: ({ mapId, horde }) => ({ cur: mapId === 'industrial_dock' ? Math.min(10, horde) : 0, max: 10 })
    },
    {
        id: 'expert_horde_5',
        name: 'Sobrevivente do Epicentro',
        icon: '☢️',
        rarity: 'epico',
        rarityLabel: 'ÉPICO',
        desc: 'Alcance a Horda 5 na Zona de Quarentena (Expert).',
        check: ({ mapId, horde }) => mapId === 'quarantine_zone' && horde >= 5,
        progress: ({ mapId, horde }) => ({ cur: mapId === 'quarantine_zone' ? Math.min(5, horde) : 0, max: 5 })
    },
    {
        id: 'crowd_crusher_250',
        name: 'Aniquilador de Multidões',
        icon: '⚔️',
        rarity: 'epico',
        rarityLabel: 'ÉPICO',
        desc: 'Abata 250 zumbis em uma única partida.',
        check: ({ totalKills }) => totalKills >= 250,
        progress: ({ totalKills }) => ({ cur: Math.min(250, totalKills), max: 250 })
    }
];

export function loadUnlockedAchievements() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (e) {
        return {};
    }
}

export function saveUnlockedAchievements(unlockedMap) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(unlockedMap));
    } catch (e) {}
}

export function evaluateAchievements(context, unlockedMap) {
    const newlyUnlocked = [];
    const now = Date.now();

    for (const ach of ACHIEVEMENTS) {
        if (unlockedMap[ach.id]) continue;
        if (ach.check(context)) {
            unlockedMap[ach.id] = { unlockedAt: now };
            newlyUnlocked.push(ach);
        }
    }

    if (newlyUnlocked.length > 0) {
        saveUnlockedAchievements(unlockedMap);
    }

    return newlyUnlocked;
}
