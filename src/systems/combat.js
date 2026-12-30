// =====================================================================
// SISTEMA DE COMBATE: TIRO, PROJÉTEIS, EXPLOSÕES, DASH, DANO E PICKUPS
// =====================================================================
import { PLAY_MIN, PLAY_MAX, STATE_PLAYING } from '../core/config.js';
import { game, spawnParticles, spawnFloatingText } from '../core/state.js';
import { SoundFX } from '../core/audio.js';
import { MINOR_TYPES } from '../data/upgrades.js';
import { screenToWorld, addShake } from '../core/iso.js';
import { resolveObstacleCollisions, bulletHitsObstacle } from '../world/city.js';
import { updateHUD, triggerGameOver } from '../ui/hud.js';

export function spawnPickup(wx, wy, forcedId = null) {
    let def = null;
    if (forcedId) {
        def = MINOR_TYPES.find(m => m.id === forcedId);
    }
    if (!def) {
        const totalWeight = MINOR_TYPES.reduce((s, m) => s + m.weight, 0);
        let r = Math.random() * totalWeight;
        for (const m of MINOR_TYPES) {
            r -= m.weight;
            if (r <= 0) {
                def = m;
                break;
            }
        }
        if (!def) def = MINOR_TYPES[0];
    }

    const clampedX = Math.max(PLAY_MIN + 0.5, Math.min(PLAY_MAX - 0.5, wx));
    const clampedY = Math.max(PLAY_MIN + 0.5, Math.min(PLAY_MAX - 0.5, wy));

    game.pickups.push({
        id: def.id,
        def,
        x: clampedX,
        y: clampedY,
        life: 24,
        bobPhase: Math.random() * Math.PI * 2
    });
}

export function triggerDash() {
    const { player, keys, touch, zombies, shockwaves } = game;
    if (!player || player.dashTimer > 0 || player.dashActive > 0) return;

    let dx = 0, dy = 0;
    if (keys['w'] || keys['arrowup']) { dx -= 1; dy -= 1; }
    if (keys['s'] || keys['arrowdown']) { dx += 1; dy += 1; }
    if (keys['a'] || keys['arrowleft']) { dx -= 1; dy += 1; }
    if (keys['d'] || keys['arrowright']) { dx += 1; dy -= 1; }

    if (Math.abs(touch.moveX) > 0.1 || Math.abs(touch.moveY) > 0.1) {
        // Converte direção de tela do joystick para espaço de mundo isométrico
        dx = touch.moveX + touch.moveY;
        dy = touch.moveY - touch.moveX;
    }

    const len = Math.hypot(dx, dy);
    if (len > 0.05) {
        player.dashDirX = dx / len;
        player.dashDirY = dy / len;
    } else {
        player.dashDirX = Math.cos(player.aimAngle);
        player.dashDirY = Math.sin(player.aimAngle);
    }

    player.dashActive = 0.17;
    player.dashTimer = player.dashCooldown;
    player.invulnTimer = Math.max(player.invulnTimer, 0.28);
    game.stats.dashesUsed++;
    SoundFX.dash();
    spawnParticles(player.x, player.y, 10, '#38bdf8', 2.8, 0.3, 5);

    // Upgrade Major: Dash Eletrostático
    if (player.shockDashLevel > 0) {
        const shockRadius = 2.0 + player.shockDashLevel * 0.55;
        const shockDmg = Math.round(player.damage * (0.9 + player.shockDashLevel * 0.55));
        shockwaves.push({ x: player.x, y: player.y, r: 0.2, maxR: shockRadius, color: '#38bdf8', life: 0.28, maxLife: 0.28 });
        for (let i = zombies.length - 1; i >= 0; i--) {
            const z = zombies[i];
            if (!z) continue;
            const d = Math.hypot(z.x - player.x, z.y - player.y);
            if (d <= shockRadius) {
                const nx = (z.x - player.x) / (d || 1);
                const ny = (z.y - player.y) / (d || 1);
                const pushMult = z.isBoss ? 0.2 : 1.0;
                z.vx += nx * 5.5 * pushMult;
                z.vy += ny * 5.5 * pushMult;
                z.chillTimer = Math.max(z.chillTimer, 1.5);
                damageZombie(z, shockDmg, '#38bdf8', false);
            }
        }
    }
}

export function firePlayerWeapon() {
    const { player, bullets } = game;
    const isFire = player.fireAmmo > 0;
    const isPierce = player.pierceAmmo > 0;
    const isExplosive = player.explosiveAmmo > 0;

    if (isFire) player.fireAmmo--;
    if (isPierce) player.pierceAmmo--;
    if (isExplosive) player.explosiveAmmo--;

    const count = player.multishot;
    const spreadStep = 0.14;

    for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * spreadStep + (Math.random() - 0.5) * 0.03;
        const ang = player.aimAngle + offset;
        const isCrit = Math.random() < player.critChance;
        const dmg = Math.round(player.damage * (isCrit ? player.critMult : 1));
        const speed = isExplosive ? 13.5 : 17.5;

        let color = '#fef08a';
        if (isExplosive) color = '#ef4444';
        else if (isFire) color = '#f97316';
        else if (isPierce) color = '#c084fc';
        else if (player.cryoDuration > 0) color = '#38bdf8';

        bullets.push({
            x: player.x + Math.cos(ang) * 0.35,
            y: player.y + Math.sin(ang) * 0.35,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            dmg,
            isCrit,
            isFire,
            isExplosive,
            isPlayerShot: true,
            didHit: false,
            pierceLeft: isPierce ? 2 : 0,
            ricochetLeft: player.ricochet,
            hitIds: new Set(),
            color,
            life: 1.1
        });
        game.stats.shotsFired++;
    }

    player.muzzleFlash = 0.06;
    SoundFX.shoot(isFire, isExplosive);
    addShake(isExplosive ? 1.8 : 0.7, 0.06);
}

export function triggerExplosion(wx, wy, radius, dmg, color = '#f97316') {
    SoundFX.explosion();
    addShake(3.2, 0.2);
    game.shockwaves.push({ x: wx, y: wy, r: 0.15, maxR: radius, color, life: 0.28, maxLife: 0.28 });
    spawnParticles(wx, wy, 16, color, 3.8, 0.42, 6);
    spawnParticles(wx, wy, 8, '#fef08a', 2.2, 0.3, 8);

    for (let i = game.zombies.length - 1; i >= 0; i--) {
        const z = game.zombies[i];
        if (!z) continue;
        const d = Math.hypot(z.x - wx, z.y - wy);
        if (d <= radius + z.radius) {
            const falloff = 1 - (d / (radius + z.radius)) * 0.45;
            const nx = (z.x - wx) / (d || 1);
            const ny = (z.y - wy) / (d || 1);
            const pushMult = z.isBoss ? 0.2 : 1.0;
            z.vx += nx * 4.5 * pushMult;
            z.vy += ny * 4.5 * pushMult;
            damageZombie(z, Math.round(dmg * falloff), color, false);
        }
    }
}

export function damageZombie(z, dmg, color = '#ffffff', isCrit = false) {
    if (!z || z.hp <= 0) return;
    const dealt = Math.max(0, Math.round(dmg));
    z.hp -= dmg;
    z.hitFlash = 0.09;

    game.stats.damageDealt += dealt;
    if (dealt > game.stats.maxHit) game.stats.maxHit = dealt;
    if (isCrit) game.stats.crits++;

    spawnParticles(z.x, z.y, isCrit ? 6 : 3, z.type === 'toxic' ? '#4ade80' : '#dc2626', 2.2, 0.28, 7);
    spawnFloatingText(z.x + (Math.random() - 0.5) * 0.25, z.y, isCrit ? `${dmg}!` : String(dmg), isCrit ? '#facc15' : color, isCrit ? 1.15 : 0.9);

    if (z.hp <= 0) {
        killZombie(z);
    } else {
        SoundFX.zombieHit(isCrit);
    }
}

export function killZombie(z) {
    const idx = game.zombies.indexOf(z);
    if (idx !== -1) game.zombies.splice(idx, 1);

    game.totalKills++;
    game.hordeKilled++;
    if (z.isBoss) {
        game.stats.bossesKilled++;
        game.stats.killsByType.boss++;
    } else if (game.stats.killsByType[z.type] !== undefined) {
        game.stats.killsByType[z.type]++;
    }
    const scoreMult = game.currentMap ? game.currentMap.scoreMult : 1.0;
    game.score += Math.round(z.score * Math.max(1, Math.ceil(game.horde * 0.5)) * scoreMult);
    SoundFX.zombieDie();

    // Marca no asfalto
    game.decals.push({
        x: z.x,
        y: z.y,
        color: z.type === 'toxic' ? 'rgba(34, 197, 94, 0.45)' : 'rgba(127, 29, 29, 0.55)',
        r: z.isBoss ? 12 : (z.type === 'brute' ? 8 : 5)
    });
    if (game.decals.length > 70) game.decals.shift();

    spawnParticles(z.x, z.y, 12, z.type === 'toxic' ? '#22c55e' : '#b91c1c', 3.0, 0.45, 6);

    const player = game.player;

    // Upgrade Major: Vampirismo / Sobrevivência Bruta
    if (player && player.vampLevel > 0) {
        player.vampCounter++;
        if (player.vampCounter >= 3) {
            player.vampCounter = 0;
            const heal = player.vampLevel * 2;
            player.hp = Math.min(player.maxHp, player.hp + heal);
        }
    }

    // Zumbi Tóxico explode ácido ao morrer
    if (z.type === 'toxic') {
        game.shockwaves.push({ x: z.x, y: z.y, r: 0.15, maxR: 1.75, color: '#22c55e', life: 0.3, maxLife: 0.3 });
        if (player && Math.hypot(player.x - z.x, player.y - z.y) < 1.65) {
            damagePlayer(12);
        }
    }

    // Upgrade Major: Explosão Viral
    if (player && player.viralChance > 0 && Math.random() < player.viralChance) {
        triggerExplosion(z.x, z.y, 1.85, Math.round(player.damage * 1.4), '#a855f7');
    }

    // Recompensas especiais e efeitos ao derrotar um Chefe
    if (z.isBoss) {
        SoundFX.bossDie();
        addShake(7.5, 0.48);
        game.bossTelegraphs = game.bossTelegraphs.filter(t => t.owner !== z);
        game.shockwaves.push({ x: z.x, y: z.y, r: 0.2, maxR: 3.4, color: z.bossColor, life: 0.45, maxLife: 0.45 });
        game.shockwaves.push({ x: z.x, y: z.y, r: 0.1, maxR: 2.2, color: '#facc15', life: 0.35, maxLife: 0.35 });
        spawnParticles(z.x, z.y, 32, z.bossColor, 4.5, 0.6, 8);
        spawnParticles(z.x, z.y, 18, '#facc15', 3.4, 0.5, 8);
        spawnFloatingText(z.x, z.y, 'CHEFE DERROTADO!', '#facc15', 1.4);

        // Chuva de 3 upgrades minors garantidos
        const bonusDrops = ['shield', 'medkit', Math.random() < 0.5 ? 'explosive' : 'fire'];
        bonusDrops.forEach((dropId, i) => {
            const ang = (i * Math.PI * 2) / 3 + Math.random() * 0.5;
            spawnPickup(z.x + Math.cos(ang) * 0.85, z.y + Math.sin(ang) * 0.85, dropId);
        });
        return;
    }

    // Chance de dropar Upgrade Minor no chão
    const dropMult = game.currentMap ? game.currentMap.dropMult : 1.0;
    const dropChance = z.dropChance * (1 + (player ? player.dropBonus : 0)) * dropMult;
    if (Math.random() < dropChance) {
        spawnPickup(z.x, z.y);
    }
}

export function damagePlayer(amount, { grantInvuln = true, isHazard = false } = {}) {
    const player = game.player;
    if (!player || game.gameState !== STATE_PLAYING) return;
    if (grantInvuln && player.invulnTimer > 0) return;
    if (isHazard && player.dashActive > 0) return;

    let rem = amount;
    let hitShield = false;
    if (player.shield > 0) {
        hitShield = true;
        const absorbed = Math.min(player.shield, rem);
        player.shield -= absorbed;
        rem -= absorbed;
        game.stats.damageBlocked += absorbed;
        if (player.shield <= 0) player.shieldTimer = 0;
    }

    if (rem > 0) {
        player.hp = Math.max(0, player.hp - rem);
        game.stats.damageTaken += rem;
        game.stats.tookDamageThisHorde = true;
    }

    if (grantInvuln) {
        player.invulnTimer = 0.55;
        player.hitFlash = 0.2;
    } else {
        player.hitFlash = Math.max(player.hitFlash, 0.12);
    }
    const fullyBlocked = hitShield && rem <= 0;
    SoundFX.playerHurt(fullyBlocked);
    addShake(isHazard ? 1.4 : 3.6, isHazard ? 0.12 : 0.22);
    spawnParticles(player.x, player.y, isHazard ? 4 : 8, fullyBlocked ? '#22d3ee' : (isHazard ? '#a3e635' : '#ef4444'), 2.6, 0.32, 7);
    spawnFloatingText(
        player.x,
        player.y,
        fullyBlocked ? 'BLOQUEADO' : (isHazard ? `-${Math.round(amount)} ÁCIDO` : `-${Math.round(amount)}`),
        fullyBlocked ? '#38bdf8' : (isHazard ? '#a3e635' : '#f43f5e'),
        isHazard ? 0.95 : 1.15
    );

    updateHUD(true);

    if (player.hp <= 0) {
        triggerGameOver();
    }
}

export function updatePlayer(dt) {
    const { player, keys, mouse, touch, zombies, bullets } = game;

    // --- Temporizadores do Jogador ---
    if (player.invulnTimer > 0) player.invulnTimer -= dt;
    if (player.hitFlash > 0) player.hitFlash -= dt;
    if (player.dashTimer > 0) player.dashTimer -= dt;
    if (player.muzzleFlash > 0) player.muzzleFlash -= dt;
    if (player.fireCooldown > 0) player.fireCooldown -= dt;

    if (player.adrenalineTimer > 0) {
        player.adrenalineTimer = Math.max(0, player.adrenalineTimer - dt);
    }

    // Escudo Temporário (decai quando o tempo termina)
    if (player.shield > 0) {
        player.shieldTimer -= dt;
        if (player.shieldTimer <= 0) {
            player.shield = 0;
            player.shieldTimer = 0;
            spawnFloatingText(player.x, player.y, 'ESCUDO EXPIROU', '#64748b', 0.95);
        }
    }

    // --- Hazards Ambientais (Óleo no Hard / Ácido no Expert; Dash ignora ambos) ---
    let hazardSpeedMult = 1.0;
    let inAcidHazard = null;
    if (player.dashActive <= 0 && game.hazards && game.hazards.length > 0) {
        for (const hz of game.hazards) {
            if (Math.hypot(player.x - hz.x, player.y - hz.y) <= hz.r) {
                if (hz.kind === 'oil') {
                    hazardSpeedMult = Math.min(hazardSpeedMult, hz.slowMult || 0.68);
                } else if (hz.kind === 'acid') {
                    inAcidHazard = hz;
                }
            }
        }
    }
    game.playerInOil = hazardSpeedMult < 1.0;

    if (inAcidHazard) {
        game.playerHazardTick += dt;
        if (Math.random() < 0.25) {
            spawnParticles(player.x, player.y, 1, '#a3e635', 1.2, 0.22, 3);
        }
        if (game.playerHazardTick >= 0.5) {
            game.playerHazardTick = 0;
            damagePlayer(inAcidHazard.tickDamage || 2, { grantInvuln: false, isHazard: true });
            if (game.gameState !== STATE_PLAYING) return;
        }
    } else {
        game.playerHazardTick = Math.min(game.playerHazardTick, 0.3);
    }

    // --- Movimento do Jogador (Isométrico Alinhado à Tela) ---
    const adrSpeed = player.adrenalineTimer > 0 ? 1.35 : 1.0;
    const adrFire = player.adrenalineTimer > 0 ? 1.45 : 1.0;

    if (player.dashActive > 0) {
        player.dashActive -= dt;
        const dashSpeed = player.speed * 3.2;
        player.x += player.dashDirX * dashSpeed * dt;
        player.y += player.dashDirY * dashSpeed * dt;
        resolveObstacleCollisions(player, player.radius);
        if (Math.random() < 0.7) {
            spawnParticles(player.x, player.y, 1, '#38bdf8', 0.8, 0.2, 5);
        }
    } else {
        let mx = 0, my = 0;
        if (keys['w'] || keys['arrowup']) { mx -= 1; my -= 1; }
        if (keys['s'] || keys['arrowdown']) { mx += 1; my += 1; }
        if (keys['a'] || keys['arrowleft']) { mx -= 1; my += 1; }
        if (keys['d'] || keys['arrowright']) { mx += 1; my -= 1; }

        if (Math.abs(touch.moveX) > 0.08 || Math.abs(touch.moveY) > 0.08) {
            mx = touch.moveX + touch.moveY;
            my = touch.moveY - touch.moveX;
        }

        const mLen = Math.hypot(mx, my);
        if (mLen > 0.01) {
            mx /= mLen;
            my /= mLen;
            const spd = player.speed * adrSpeed * hazardSpeedMult;
            player.x += mx * spd * dt;
            player.y += my * spd * dt;
            player.walkPhase += dt * (spd * 2.4);
            resolveObstacleCollisions(player, player.radius);
        }
    }

    // --- Mira e Disparo ---
    if (touch.aimActive) {
        const wx = touch.aimX + touch.aimY;
        const wy = touch.aimY - touch.aimX;
        player.aimAngle = Math.atan2(wy, wx);
    } else if (mouse.active) {
        const worldMouse = screenToWorld(mouse.sx, mouse.sy, game.camX, game.camY);
        player.aimAngle = Math.atan2(worldMouse.y - player.y, worldMouse.x - player.x);
    }

    // Orientação horizontal do sprite na tela
    const aimScreenX = Math.cos(player.aimAngle) - Math.sin(player.aimAngle);
    if (Math.abs(aimScreenX) > 0.05) {
        player.facingLeft = aimScreenX < 0;
    }

    const wantsFire = mouse.down || touch.aimActive;
    if (wantsFire && player.fireCooldown <= 0) {
        firePlayerWeapon();
        player.fireCooldown = 1 / (player.fireRate * adrFire);
    }

    // --- Drones Sentinelas (Upgrade Major) ---
    if (player.drones > 0) {
        player.droneAngle += dt * 2.5;
        player.droneCooldown -= dt;
        if (player.droneCooldown <= 0 && zombies.length > 0) {
            let closest = null;
            let bestD = 7.5;
            for (const z of zombies) {
                const d = Math.hypot(z.x - player.x, z.y - player.y);
                if (d < bestD) { bestD = d; closest = z; }
            }
            if (closest) {
                for (let dIdx = 0; dIdx < player.drones; dIdx++) {
                    const angOrb = player.droneAngle + (dIdx * Math.PI);
                    const dx = player.x + Math.cos(angOrb) * 0.95;
                    const dy = player.y + Math.sin(angOrb) * 0.95;
                    const shotAng = Math.atan2(closest.y - dy, closest.x - dx);
                    bullets.push({
                        x: dx, y: dy,
                        vx: Math.cos(shotAng) * 16,
                        vy: Math.sin(shotAng) * 16,
                        dmg: Math.max(10, Math.round(player.damage * 0.55)),
                        isCrit: false,
                        isFire: false,
                        isExplosive: false,
                        pierceLeft: 0,
                        ricochetLeft: 0,
                        hitIds: new Set(),
                        color: '#38bdf8',
                        life: 0.9
                    });
                }
                SoundFX.droneShoot();
                player.droneCooldown = 0.65;
            }
        }
    }
}

export function updateProjectiles(dt) {
    const { player, bullets, enemyBullets, zombies } = game;

    // --- Atualização dos Projéteis do Jogador ---
    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;

        if (b.life <= 0 || bulletHitsObstacle(b.x, b.y)) {
            if (b.isExplosive) {
                triggerExplosion(b.x, b.y, 2.0, Math.round(b.dmg * 1.45), '#f97316');
            } else {
                spawnParticles(b.x, b.y, 3, b.color, 1.5, 0.2, 6);
            }
            bullets.splice(i, 1);
            continue;
        }

        let destroyed = false;
        for (let j = zombies.length - 1; j >= 0; j--) {
            const z = zombies[j];
            if (!z || b.hitIds.has(z)) continue;
            const dist = Math.hypot(b.x - z.x, b.y - z.y);
            if (dist <= z.radius + 0.16) {
                b.hitIds.add(z);
                if (b.isPlayerShot && !b.didHit) {
                    b.didHit = true;
                    game.stats.shotsHit++;
                }

                // Efeitos especiais de munição
                if (b.isFire) {
                    z.burnTimer = Math.max(z.burnTimer, 3.6);
                }
                if (player.cryoDuration > 0) {
                    z.chillTimer = Math.max(z.chillTimer, player.cryoDuration);
                }

                // Empurrão
                const bSpd = Math.hypot(b.vx, b.vy) || 1;
                const kb = (z.isBoss ? 0.12 : (z.type === 'brute' ? 0.35 : 1.0)) * player.knockback;
                z.vx += (b.vx / bSpd) * kb;
                z.vy += (b.vy / bSpd) * kb;

                if (b.isExplosive) {
                    triggerExplosion(b.x, b.y, 2.1, Math.round(b.dmg * 1.5), '#f97316');
                    destroyed = true;
                    break;
                } else {
                    damageZombie(z, b.dmg, b.color, b.isCrit);
                }

                // Perfuração ou Ricochete
                if (b.pierceLeft > 0) {
                    b.pierceLeft--;
                } else if (b.ricochetLeft > 0) {
                    b.ricochetLeft--;
                    let nextTarget = null;
                    let minD = 5.0;
                    for (const cand of zombies) {
                        if (cand === z || b.hitIds.has(cand) || cand.hp <= 0) continue;
                        const d2 = Math.hypot(cand.x - b.x, cand.y - b.y);
                        if (d2 < minD) { minD = d2; nextTarget = cand; }
                    }
                    if (nextTarget) {
                        const ang = Math.atan2(nextTarget.y - b.y, nextTarget.x - b.x);
                        b.vx = Math.cos(ang) * bSpd;
                        b.vy = Math.sin(ang) * bSpd;
                        b.life = 0.6;
                    } else {
                        destroyed = true;
                        break;
                    }
                } else {
                    destroyed = true;
                    break;
                }
            }
        }

        if (destroyed) bullets.splice(i, 1);
    }

    // --- Atualização dos Projéteis de Chefes ---
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const eb = enemyBullets[i];
        eb.x += eb.vx * dt;
        eb.y += eb.vy * dt;
        eb.life -= dt;

        if (eb.life <= 0 || bulletHitsObstacle(eb.x, eb.y)) {
            spawnParticles(eb.x, eb.y, 4, eb.color, 1.6, 0.22, 5);
            enemyBullets.splice(i, 1);
            continue;
        }

        if (Math.hypot(eb.x - player.x, eb.y - player.y) <= player.radius + eb.radius) {
            damagePlayer(eb.dmg);
            spawnParticles(eb.x, eb.y, 7, eb.color, 2.2, 0.25, 6);
            enemyBullets.splice(i, 1);
        }
    }
}

export function updatePickups(dt) {
    const { player, pickups } = game;

    // --- Atualização e Coleta de Upgrades Minors (Passar por cima!) ---
    for (let i = pickups.length - 1; i >= 0; i--) {
        const pk = pickups[i];
        pk.life -= dt;
        pk.bobPhase += dt * 4.5;
        if (pk.life <= 0) {
            pickups.splice(i, 1);
            continue;
        }

        const dx = player.x - pk.x;
        const dy = player.y - pk.y;
        const dist = Math.hypot(dx, dy);

        // Atração suave quando perto (ampliada pelo Upgrade Major Ímã)
        if (dist < player.pickupRadius && dist > 0.05) {
            const pull = 6.5 * dt;
            pk.x += (dx / dist) * pull;
            pk.y += (dy / dist) * pull;
        }

        // Coleta imediata ao passar por cima
        if (dist <= 0.62) {
            pk.def.apply(player);
            game.stats.pickupsCollected++;
            spawnParticles(pk.x, pk.y, 10, pk.def.color, 2.6, 0.35, 5);
            pickups.splice(i, 1);
            updateHUD(true);
        }
    }
}

export function updateEffects(dt) {
    const { particles, shockwaves, floatingTexts } = game;

    // --- Partículas, Ondas de Choque e Textos Flutuantes ---
    for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.z += pt.vz * dt;
        pt.vz -= 42 * dt;
        if (pt.z < 0) { pt.z = 0; pt.vx *= 0.4; pt.vy *= 0.4; }
        pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.life -= dt;
        const t = 1 - (sw.life / sw.maxLife);
        sw.r = sw.maxR * t;
        if (sw.life <= 0) shockwaves.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.z += 16 * dt;
        ft.life -= dt;
        if (ft.life <= 0) floatingTexts.splice(i, 1);
    }
}
