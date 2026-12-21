// =====================================================================
// DEFINIÇÕES DE UPGRADES MINORS (CHÃO) E MAJORS (FIM DE HORDA)
// =====================================================================
import { SoundFX } from '../core/audio.js';
import { spawnFloatingText } from '../core/state.js';

export const MINOR_TYPES = [
    {
        id: 'shield',
        label: '+25 ESCUDO',
        color: '#22d3ee',
        weight: 22,
        apply(p) {
            p.shield = Math.min(75, p.shield + 25);
            p.shieldTimer = 18;
            SoundFX.pickup('shield');
            spawnFloatingText(p.x, p.y, '+25 ESCUDO TEMP.', '#22d3ee', 1.1);
        }
    },
    {
        id: 'fire',
        label: '10 INCENDIÁRIAS',
        color: '#f97316',
        weight: 22,
        apply(p) {
            p.fireAmmo += 10;
            SoundFX.pickup('fire');
            spawnFloatingText(p.x, p.y, '+10 BALAS INCENDIÁRIAS', '#fb923c', 1.1);
        }
    },
    {
        id: 'pierce',
        label: '12 PERFURANTES',
        color: '#c084fc',
        weight: 18,
        apply(p) {
            p.pierceAmmo += 12;
            SoundFX.pickup('good');
            spawnFloatingText(p.x, p.y, '+12 BALAS PERFURANTES', '#c084fc', 1.05);
        }
    },
    {
        id: 'explosive',
        label: '6 EXPLOSIVAS',
        color: '#ef4444',
        weight: 14,
        apply(p) {
            p.explosiveAmmo += 6;
            SoundFX.pickup('fire');
            spawnFloatingText(p.x, p.y, '+6 BALAS EXPLOSIVAS', '#f87171', 1.1);
        }
    },
    {
        id: 'medkit',
        label: '+25 VIDA',
        color: '#4ade80',
        weight: 15,
        apply(p) {
            const healed = Math.min(p.maxHp - p.hp, 25);
            p.hp = Math.min(p.maxHp, p.hp + 25);
            SoundFX.pickup('good');
            spawnFloatingText(p.x, p.y, healed > 0 ? `+${Math.round(healed)} VIDA` : 'VIDA CHEIA!', '#4ade80', 1.05);
        }
    },
    {
        id: 'adrenaline',
        label: 'ADRENALINA',
        color: '#facc15',
        weight: 13,
        apply(p) {
            p.adrenalineTimer = Math.max(p.adrenalineTimer, 8);
            SoundFX.pickup('good');
            spawnFloatingText(p.x, p.y, 'ADRENALINA 8s!', '#facc15', 1.1);
        }
    }
];

export const MAJOR_UPGRADES = [
    {
        id: 'multishot',
        name: 'Cano Múltiplo',
        icon: '🔫',
        rarity: 'epico',
        rarityLabel: 'ÉPICO',
        maxLevel: 3,
        desc: 'Adiciona +1 projétil em leque a cada disparo da sua arma.',
        apply(p) { p.multishot += 1; }
    },
    {
        id: 'drone',
        name: 'Drone Sentinela',
        icon: '🛸',
        rarity: 'epico',
        rarityLabel: 'ÉPICO',
        maxLevel: 2,
        desc: 'Ativa um drone orbital que mira e dispara automaticamente nos zumbis próximos.',
        apply(p) { p.drones += 1; }
    },
    {
        id: 'ricochet',
        name: 'Balas Ricochete',
        icon: '⚡',
        rarity: 'epico',
        rarityLabel: 'ÉPICO',
        maxLevel: 2,
        desc: 'Seus projéteis ricocheteiam para +1 zumbi próximo ao acertar um alvo.',
        apply(p) { p.ricochet += 1; }
    },
    {
        id: 'viral',
        name: 'Explosão Viral',
        icon: '☣️',
        rarity: 'epico',
        rarityLabel: 'ÉPICO',
        maxLevel: 3,
        desc: '+22% de chance de zumbis abatidos explodirem causando dano em área.',
        apply(p) { p.viralChance = Math.min(0.85, p.viralChance + 0.22); }
    },
    {
        id: 'shock_dash',
        name: 'Dash Eletrostático',
        icon: '🌩️',
        rarity: 'raro',
        rarityLabel: 'RARO',
        maxLevel: 2,
        desc: 'Usar o Dash dispara uma onda de choque elétrica que fere, empurra e desacelera zumbis.',
        apply(p) { p.shockDashLevel += 1; }
    },
    {
        id: 'cryo',
        name: 'Munição Criogênica',
        icon: '❄️',
        rarity: 'raro',
        rarityLabel: 'RARO',
        maxLevel: 2,
        desc: 'Todos os seus tiros congelam e reduzem a velocidade dos inimigos atingidos.',
        apply(p) { p.cryoDuration += 1.6; }
    },
    {
        id: 'firerate',
        name: 'Gatilho Rápido',
        icon: '🔥',
        rarity: 'comum',
        rarityLabel: 'COMUM',
        maxLevel: 4,
        desc: 'Aumenta a cadência de tiro em +22%.',
        apply(p) { p.fireRate *= 1.22; }
    },
    {
        id: 'damage',
        name: 'Calibre Pesado',
        icon: '💥',
        rarity: 'comum',
        rarityLabel: 'COMUM',
        maxLevel: 4,
        desc: 'Aumenta o dano base dos disparos em +28% e amplia o impacto de empurrão.',
        apply(p) { p.damage = Math.round(p.damage * 1.28); p.knockback += 0.35; }
    },
    {
        id: 'crit',
        name: 'Mira Letal',
        icon: '🎯',
        rarity: 'raro',
        rarityLabel: 'RARO',
        maxLevel: 3,
        desc: '+15% de chance de acerto crítico e +0.4x no multiplicador de dano crítico.',
        apply(p) { p.critChance = Math.min(0.75, p.critChance + 0.15); p.critMult += 0.4; }
    },
    {
        id: 'vampirism',
        name: 'Sobrevivência Bruta',
        icon: '❤️',
        rarity: 'raro',
        rarityLabel: 'RARO',
        maxLevel: 3,
        desc: '+20 de Vida Máxima, cura imediata de +25 e recupera +2 de vida a cada 3 abates.',
        apply(p) { p.maxHp += 20; p.hp = Math.min(p.maxHp, p.hp + 25); p.vampLevel += 1; }
    },
    {
        id: 'magnet',
        name: 'Ímã de Suprimentos',
        icon: '🧲',
        rarity: 'comum',
        rarityLabel: 'COMUM',
        maxLevel: 3,
        desc: 'Atrai upgrades menores no chão de muito mais longe e aumenta a chance de drop em +25%.',
        apply(p) { p.pickupRadius += 1.35; p.dropBonus += 0.25; }
    },
    {
        id: 'boots',
        name: 'Botas Táticas',
        icon: '👟',
        rarity: 'comum',
        rarityLabel: 'COMUM',
        maxLevel: 3,
        desc: '+15% de velocidade de movimento e -20% no tempo de recarga do Dash.',
        apply(p) { p.speed *= 1.15; p.dashCooldown *= 0.8; }
    }
];

export const BONUS_MAJOR_UPGRADES = [
    {
        id: 'bonus_hp',
        name: 'Sobrevivente Lendário',
        icon: '👑',
        rarity: 'epico',
        rarityLabel: 'ÉPICO',
        maxLevel: 99,
        desc: 'Cura 100% da vida e concede +50 de Escudo Temporário.',
        apply(p) { p.hp = p.maxHp; p.shield = 50; p.shieldTimer = 25; }
    },
    {
        id: 'bonus_dmg',
        name: 'Fúria Urbana',
        icon: '🔥',
        rarity: 'epico',
        rarityLabel: 'ÉPICO',
        maxLevel: 99,
        desc: '+20% de dano base e +20 balas incendiárias.',
        apply(p) { p.damage = Math.round(p.damage * 1.2); p.fireAmmo += 20; }
    },
    {
        id: 'bonus_ammo',
        name: 'Arsenal Completo',
        icon: '💣',
        rarity: 'epico',
        rarityLabel: 'ÉPICO',
        maxLevel: 99,
        desc: '+15 Balas Explosivas e +20 Balas Perfurantes.',
        apply(p) { p.explosiveAmmo += 15; p.pierceAmmo += 20; }
    }
];
