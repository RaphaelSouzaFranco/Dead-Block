// =====================================================================
// PRESETS DE ZUMBIS E VARIANTES DE CHEFES URBANOS
// =====================================================================

export const ZOMBIE_PRESETS = {
    walker: { hp: 46, speed: 1.75, dmg: 11, radius: 0.31, score: 25, drop: 0.16 },
    runner: { hp: 30, speed: 2.95, dmg: 9, radius: 0.28, score: 35, drop: 0.20 },
    toxic:  { hp: 58, speed: 1.9, dmg: 13, radius: 0.32, score: 45, drop: 0.28 },
    brute:  { hp: 145, speed: 1.35, dmg: 20, radius: 0.42, score: 85, drop: 0.42 }
};

// Definições dos Chefes Urbanos (aparecem a cada 5 hordas)
export const BOSS_VARIANTS = [
    {
        type: 'boss_colossus',
        name: 'COLOSSO DO ASFALTO',
        subtitle: 'IMPACTO SÍSMICO E ONDAS DE CHOQUE!',
        color: '#ef4444',
        bulletColor: '#f87171',
        attacks: ['slam', 'charge', 'volley']
    },
    {
        type: 'boss_toxic',
        name: 'MATRIARCA TÓXICA',
        subtitle: 'RAJADAS ÁCIDAS E NUVENS VENENOSAS!',
        color: '#22c55e',
        bulletColor: '#4ade80',
        attacks: ['volley', 'slam', 'volley']
    },
    {
        type: 'boss_butcher',
        name: 'CARNICEIRO BLINDADO',
        subtitle: 'INVESTIDAS FURIOSAS E FOGO PESADO!',
        color: '#f97316',
        bulletColor: '#fb923c',
        attacks: ['charge', 'volley', 'slam']
    }
];
