// =====================================================================
// CONTROLE DE HORDAS, SPAWN DE ZUMBIS E IA DOS CHEFES
// =====================================================================
import { PLAY_MIN, PLAY_MAX } from '../core/config.js';
import { game, spawnParticles, spawnFloatingText } from '../core/state.js';
import { SoundFX } from '../core/audio.js';
import { ZOMBIE_PRESETS, BOSS_VARIANTS } from '../data/enemies.js';
import { addShake } from '../core/iso.js';
import { resolveObstacleCollisions } from '../world/city.js';
import { showWaveBanner, updateHUD, openMajorUpgradeModal } from '../ui/hud.js';
import { spawnPickup, damageZombie, damagePlayer } from './combat.js';

export function startHorde(num) {
    game.horde = num;
    const isBossHorde = (num % 5 === 0);
    game.hordeTotalZombies = Math.round(9 + num * 4.5 + Math.pow(num, 1.25));
    game.hordeSpawned = 0;
    game.hordeKilled = 0;
    game.bossSpawnedThisHorde = false;
    game.spawnTimer = 0.6;
    game.hordeClearDelay = 0;
    game.stats.tookDamageThisHorde = false;

    if (isBossHorde) {
        const variant = BOSS_VARIANTS[(Math.floor(num / 5) - 1) % BOSS_VARIANTS.length];
        SoundFX.bossSpawn();
        addShake(4.5, 0.35);
        showWaveBanner(`HORDA ${game.horde} — CHEFE!`, `${variant.name}: ${variant.subtitle}`);
    } else {
        showWaveBanner(`HORDA ${game.horde}`, game.horde === 1 ? 'SOBREVIVA À INVASÃO!' : 'OS ZUMBIS ESTÃO MAIS FORTES!');
    }
    updateHUD(true);
}

export function spawnZombie() {
    // Escolhe uma das 4 entradas de avenida nas extremidades do quarteirão
    const lane = Math.floor(Math.random() * 4);
    let sx = 12, sy = 12;
    const offset = (Math.random() - 0.5) * 4.2;
    if (lane === 0) { sx = PLAY_MIN - 0.4; sy = 12 + offset; }
    else if (lane === 1) { sx = PLAY_MAX + 0.4; sy = 12 + offset; }
    else if (lane === 2) { sx = 12 + offset; sy = PLAY_MIN - 0.4; }
    else { sx = 12 + offset; sy = PLAY_MAX + 0.4; }

    // Distribuição de tipos conforme a horda avança
    const roll = Math.random();
    let type = 'walker';
    if (game.horde >= 4 && roll < Math.min(0.22, 0.08 + game.horde * 0.015)) {
        type = 'brute';
    } else if (game.horde >= 3 && roll < Math.min(0.42, 0.2 + game.horde * 0.02)) {
        type = 'toxic';
    } else if (game.horde >= 2 && roll < Math.min(0.68, 0.35 + game.horde * 0.03)) {
        type = 'runner';
    }

    const hpScale = 1 + (game.horde - 1) * 0.22;
    const spdScale = 1 + Math.min(0.55, (game.horde - 1) * 0.035);
    const dmgScale = 1 + (game.horde - 1) * 0.08;

    const p = ZOMBIE_PRESETS[type];

    game.zombies.push({
        type,
        isBoss: false,
        x: sx,
        y: sy,
        vx: 0,
        vy: 0,
        hp: Math.round(p.hp * hpScale),
        maxHp: Math.round(p.hp * hpScale),
        speed: p.speed * spdScale * (0.92 + Math.random() * 0.16),
        dmg: Math.round(p.dmg * dmgScale),
        radius: p.radius,
        score: p.score,
        dropChance: p.drop,
        walkPhase: Math.random() * 10,
        facingLeft: false,
        hitFlash: 0,
        burnTimer: 0,
        burnTick: 0,
        chillTimer: 0,
        attackCooldown: 0
    });

    game.hordeSpawned++;
}

export function spawnBoss() {
    const tier = Math.max(1, Math.floor(game.horde / 5));
    const variant = BOSS_VARIANTS[(tier - 1) % BOSS_VARIANTS.length];
    const player = game.player;

    // Entra pela avenida mais distante do jogador
    const lanes = [
        { x: PLAY_MIN + 0.5, y: 12.0 },
        { x: PLAY_MAX - 0.5, y: 12.0 },
        { x: 12.0, y: PLAY_MIN + 0.5 },
        { x: 12.0, y: PLAY_MAX - 0.5 }
    ];
    lanes.sort((a, b) => Math.hypot(b.x - player.x, b.y - player.y) - Math.hypot(a.x - player.x, a.y - player.y));
    const spot = lanes[0];

    const maxHp = Math.round(520 * Math.pow(1.48, tier - 1) + game.horde * 24);
    const speed = 1.55 + Math.min(0.55, (tier - 1) * 0.12);
    const dmg = Math.round(22 + tier * 5);

    game.zombies.push({
        type: variant.type,
        isBoss: true,
        bossName: tier > 3 ? `${variant.name} MK-${tier}` : variant.name,
        bossColor: variant.color,
        bulletColor: variant.bulletColor,
        attacks: variant.attacks,
        x: spot.x,
        y: spot.y,
        vx: 0,
        vy: 0,
        hp: maxHp,
        maxHp,
        speed,
        dmg,
        radius: 0.62,
        score: 500,
        dropChance: 1.0,
        walkPhase: 0,
        facingLeft: false,
        hitFlash: 0,
        burnTimer: 0,
        burnTick: 0,
        chillTimer: 0,
        attackCooldown: 0,
        // Máquina de estados do Chefe
        enraged: false,
        bossState: 'chase',
        abilityTimer: 2.2,
        stateTimer: 0,
        currentAttack: 'slam',
        attackIndex: 0,
        chargeDirX: 1,
        chargeDirY: 0
    });

    game.bossSpawnedThisHorde = true;
    game.hordeSpawned++;
    game.shockwaves.push({ x: spot.x, y: spot.y, r: 0.2, maxR: 2.6, color: variant.color, life: 0.4, maxLife: 0.4 });
    spawnParticles(spot.x, spot.y, 20, variant.color, 3.6, 0.5, 6);
}

export function fireBossBullet(bx, by, angle, speed, dmg, color) {
    game.enemyBullets.push({
        x: bx,
        y: by,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        dmg,
        color,
        radius: 0.22,
        life: 2.6
    });
}

export function updateHordeSpawning(dt) {
    // --- Suprimento Tático Aleatório no Mapa ---
    game.supplyDropTimer -= dt;
    if (game.supplyDropTimer <= 0) {
        game.supplyDropTimer = 13 + Math.random() * 5;
        if (game.pickups.length < 10) {
            const rx = 5 + Math.random() * 14;
            const ry = 5 + Math.random() * 14;
            spawnPickup(rx, ry);
        }
    }

    // --- Spawn de Zumbis e Chefe da Horda ---
    if (game.hordeSpawned < game.hordeTotalZombies) {
        game.spawnTimer -= dt;
        const maxAlive = Math.min(48, 12 + game.horde * 3);
        if (game.spawnTimer <= 0 && game.zombies.length < maxAlive) {
            // A cada 5 hordas, o Chefe entra logo no início da onda!
            if (game.horde % 5 === 0 && !game.bossSpawnedThisHorde) {
                spawnBoss();
                game.spawnTimer = 1.25;
            } else {
                const batch = Math.min(game.hordeTotalZombies - game.hordeSpawned, game.horde >= 4 ? 2 : 1);
                for (let b = 0; b < batch; b++) spawnZombie();
                game.spawnTimer = Math.max(0.28, 1.15 - game.horde * 0.075);
            }
        }
    } else if (game.zombies.length === 0) {
        // Horda finalizada! Aguarda breve instante e abre modal de Upgrade Major
        game.hordeClearDelay += dt;
        if (game.hordeClearDelay >= 0.85) {
            openMajorUpgradeModal();
            return true;
        }
    }

    return false;
}

export function updateEnemiesAndTelegraphs(dt) {
    const { player, zombies, bossTelegraphs, particles, shockwaves } = game;

    // --- Atualização dos Avisos Telegrafados no Chão ---
    for (let i = bossTelegraphs.length - 1; i >= 0; i--) {
        const tg = bossTelegraphs[i];
        tg.life -= dt;
        if (tg.life <= 0 || (tg.owner && tg.owner.hp <= 0)) {
            bossTelegraphs.splice(i, 1);
        }
    }

    // --- Atualização dos Zumbis e Chefes ---
    for (let i = zombies.length - 1; i >= 0; i--) {
        const z = zombies[i];
        if (!z) continue;
        if (z.hitFlash > 0) z.hitFlash -= dt;
        if (z.attackCooldown > 0) z.attackCooldown -= dt;

        // Dano de Queimadura (Balas Incendiárias)
        if (z.burnTimer > 0) {
            z.burnTimer -= dt;
            z.burnTick += dt;
            if (Math.random() < 0.35) {
                particles.push({
                    x: z.x + (Math.random() - 0.5) * 0.3,
                    y: z.y + (Math.random() - 0.5) * 0.3,
                    z: 7,
                    vx: (Math.random() - 0.5) * 0.6,
                    vy: (Math.random() - 0.5) * 0.6,
                    vz: 14,
                    color: Math.random() < 0.5 ? '#f97316' : '#fde047',
                    size: 1,
                    life: 0.25,
                    maxLife: 0.25
                });
            }
            if (z.burnTick >= 0.45) {
                z.burnTick = 0;
                const burnDmg = Math.max(7, Math.round(player.damage * 0.42));
                damageZombie(z, burnDmg, '#fb923c', false);
                if (z.hp <= 0) continue;
            }
        }

        // Efeito de Gelo (Munição Criogênica)
        let slowMult = 1.0;
        if (z.chillTimer > 0) {
            z.chillTimer -= dt;
            slowMult = z.isBoss ? 0.75 : 0.5;
        }

        // Direção até o jogador
        const dx = player.x - z.x;
        const dy = player.y - z.y;
        const dist = Math.hypot(dx, dy) || 1;
        const dirX = dx / dist;
        const dirY = dy / dist;

        // --- Comportamento Especial do Chefe ---
        if (z.isBoss) {
            if (!z.enraged && z.hp <= z.maxHp * 0.5) {
                z.enraged = true;
                z.speed *= 1.22;
                SoundFX.bossRoar();
                addShake(5.5, 0.35);
                shockwaves.push({ x: z.x, y: z.y, r: 0.2, maxR: 2.8, color: z.bossColor, life: 0.38, maxLife: 0.38 });
                spawnParticles(z.x, z.y, 18, z.bossColor, 3.8, 0.45, 7);
                spawnFloatingText(z.x, z.y, 'MODO FÚRIA!', z.bossColor, 1.3);

                // Invoca 2 corredores de reforço
                for (let r = 0; r < 2; r++) {
                    const ang = Math.random() * Math.PI * 2;
                    zombies.push({
                        type: 'runner',
                        isBoss: false,
                        x: Math.max(PLAY_MIN, Math.min(PLAY_MAX, z.x + Math.cos(ang) * 1.1)),
                        y: Math.max(PLAY_MIN, Math.min(PLAY_MAX, z.y + Math.sin(ang) * 1.1)),
                        vx: 0, vy: 0,
                        hp: Math.round(30 * (1 + (game.horde - 1) * 0.2)),
                        maxHp: Math.round(30 * (1 + (game.horde - 1) * 0.2)),
                        speed: 3.1,
                        dmg: Math.round(10 * (1 + (game.horde - 1) * 0.08)),
                        radius: 0.29,
                        score: 35,
                        dropChance: 0.25,
                        walkPhase: Math.random() * 10,
                        facingLeft: false,
                        hitFlash: 0, burnTimer: 0, burnTick: 0, chillTimer: 0, attackCooldown: 0.5
                    });
                    game.hordeTotalZombies++;
                    game.hordeSpawned++;
                }
            }

            const curSpd = z.speed * slowMult;
            const scrDir = dirX - dirY;
            if (Math.abs(scrDir) > 0.08) z.facingLeft = scrDir < 0;

            if (z.bossState === 'chase') {
                z.x += (dirX * curSpd + z.vx) * dt;
                z.y += (dirY * curSpd + z.vy) * dt;
                z.vx *= Math.pow(0.02, dt);
                z.vy *= Math.pow(0.02, dt);
                const hitObs = resolveObstacleCollisions(z, z.radius);
                if (hitObs) {
                    z.x += -dirY * curSpd * 0.7 * dt;
                    z.y += dirX * curSpd * 0.7 * dt;
                    resolveObstacleCollisions(z, z.radius);
                }
                z.walkPhase += dt * (curSpd * 3.6);

                z.abilityTimer -= dt;
                if (z.abilityTimer <= 0 && dist < 11) {
                    z.currentAttack = z.attacks[z.attackIndex % z.attacks.length];
                    z.attackIndex++;
                    z.bossState = 'windup';
                    z.chargeDirX = dirX;
                    z.chargeDirY = dirY;

                    if (z.currentAttack === 'slam') {
                        z.stateTimer = z.enraged ? 0.62 : 0.78;
                        bossTelegraphs.push({
                            kind: 'circle', owner: z, x: z.x, y: z.y,
                            r: 2.55, color: z.bossColor,
                            life: z.stateTimer, maxLife: z.stateTimer
                        });
                    } else if (z.currentAttack === 'charge') {
                        z.stateTimer = z.enraged ? 0.52 : 0.65;
                        bossTelegraphs.push({
                            kind: 'line', owner: z, x: z.x, y: z.y,
                            tx: z.x + dirX * 4.8, ty: z.y + dirY * 4.8,
                            color: z.bossColor,
                            life: z.stateTimer, maxLife: z.stateTimer
                        });
                    } else {
                        z.stateTimer = z.enraged ? 0.45 : 0.58;
                        bossTelegraphs.push({
                            kind: 'circle', owner: z, x: z.x, y: z.y,
                            r: 1.25, color: z.bulletColor,
                            life: z.stateTimer, maxLife: z.stateTimer
                        });
                    }
                }
            } else if (z.bossState === 'windup') {
                z.stateTimer -= dt;
                if (Math.random() < 0.45) {
                    spawnParticles(z.x, z.y, 1, z.bossColor, 1.5, 0.25, 8);
                }
                if (z.stateTimer <= 0) {
                    if (z.currentAttack === 'slam') {
                        SoundFX.bossSlam();
                        addShake(5.0, 0.26);
                        shockwaves.push({ x: z.x, y: z.y, r: 0.2, maxR: 2.6, color: z.bossColor, life: 0.32, maxLife: 0.32 });
                        spawnParticles(z.x, z.y, 16, z.bossColor, 3.6, 0.4, 5);
                        if (Math.hypot(player.x - z.x, player.y - z.y) <= 2.55) {
                            damagePlayer(Math.round(z.dmg * 0.9));
                        }
                        const projCount = z.enraged ? 12 : 8;
                        for (let p = 0; p < projCount; p++) {
                            const ang = (p * Math.PI * 2) / projCount + (z.attackIndex * 0.2);
                            fireBossBullet(z.x, z.y, ang, z.enraged ? 7.4 : 6.2, Math.round(z.dmg * 0.65), z.bulletColor);
                        }
                        z.bossState = 'recover';
                        z.stateTimer = z.enraged ? 0.45 : 0.65;
                    } else if (z.currentAttack === 'charge') {
                        SoundFX.bossRoar();
                        z.bossState = 'charge';
                        z.stateTimer = 0.55;
                    } else {
                        SoundFX.bossShoot();
                        const baseAng = Math.atan2(player.y - z.y, player.x - z.x);
                        const shots = z.enraged ? 7 : 5;
                        const spread = 0.22;
                        for (let s = 0; s < shots; s++) {
                            const ang = baseAng + (s - (shots - 1) / 2) * spread;
                            fireBossBullet(z.x, z.y, ang, z.enraged ? 8.2 : 6.8, Math.round(z.dmg * 0.65), z.bulletColor);
                        }
                        z.bossState = 'recover';
                        z.stateTimer = z.enraged ? 0.4 : 0.58;
                    }
                }
            } else if (z.bossState === 'charge') {
                z.stateTimer -= dt;
                const chargeSpd = curSpd * 3.35;
                z.x += z.chargeDirX * chargeSpd * dt;
                z.y += z.chargeDirY * chargeSpd * dt;
                z.walkPhase += dt * 15;
                if (Math.random() < 0.7) {
                    spawnParticles(z.x, z.y, 1, z.bossColor, 1.4, 0.22, 4);
                }
                const hitObs = resolveObstacleCollisions(z, z.radius);
                if (hitObs || z.stateTimer <= 0) {
                    if (hitObs) {
                        SoundFX.bossSlam();
                        addShake(3.5, 0.2);
                        shockwaves.push({ x: z.x, y: z.y, r: 0.2, maxR: 1.8, color: z.bossColor, life: 0.25, maxLife: 0.25 });
                    }
                    z.bossState = 'recover';
                    z.stateTimer = z.enraged ? 0.42 : 0.62;
                }
            } else if (z.bossState === 'recover') {
                z.stateTimer -= dt;
                if (z.stateTimer <= 0) {
                    z.bossState = 'chase';
                    z.abilityTimer = z.enraged ? 1.85 : 2.65;
                }
            }

            if (Math.hypot(player.x - z.x, player.y - z.y) < z.radius + player.radius + 0.16 && z.attackCooldown <= 0) {
                z.attackCooldown = 0.85;
                damagePlayer(z.dmg);
            }
            continue;
        }

        // Separação suave entre zumbis comuns
        let sepX = 0, sepY = 0;
        for (let j = 0; j < zombies.length; j++) {
            if (i === j) continue;
            const o = zombies[j];
            const ox = z.x - o.x;
            const oy = z.y - o.y;
            const odSq = ox * ox + oy * oy;
            const minSep = z.radius + o.radius + 0.12;
            if (odSq > 0.0001 && odSq < minSep * minSep) {
                const od = Math.sqrt(odSq);
                const push = (minSep - od) / minSep;
                sepX += (ox / od) * push * 1.4;
                sepY += (oy / od) * push * 1.4;
            }
        }

        const curSpd = z.speed * slowMult;
        z.x += (dirX * curSpd + sepX + z.vx) * dt;
        z.y += (dirY * curSpd + sepY + z.vy) * dt;
        z.vx *= Math.pow(0.015, dt);
        z.vy *= Math.pow(0.015, dt);

        const hitObs = resolveObstacleCollisions(z, z.radius);
        if (hitObs) {
            // Contorna carros e barricadas de forma natural
            z.x += -dirY * curSpd * 0.65 * dt;
            z.y += dirX * curSpd * 0.65 * dt;
            resolveObstacleCollisions(z, z.radius);
        }

        z.walkPhase += dt * (curSpd * 3.8);
        const scrDir = dirX - dirY;
        if (Math.abs(scrDir) > 0.08) z.facingLeft = scrDir < 0;

        // Ataque corpo a corpo no jogador
        if (Math.hypot(player.x - z.x, player.y - z.y) < z.radius + player.radius + 0.12 && z.attackCooldown <= 0) {
            z.attackCooldown = 0.85;
            damagePlayer(z.dmg);
        }
    }
}
