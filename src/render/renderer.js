// =====================================================================
// RENDERIZAÇÃO ISOMÉTRICA PIXEL ART (ORDENAÇÃO 2.5D, PROPS E HAZARDS)
// =====================================================================
import { TILE_W, TILE_H, MAP_SIZE, STATE_PLAYING } from '../core/config.js';
import { game } from '../core/state.js';
import { worldToScreen } from '../core/iso.js';
import { Sprites } from '../assets/sprites.js';

function drawIsoTile(wx, wy, topColor, strokeColor) {
    const { ctx, camX, camY } = game;
    const p = worldToScreen(wx, wy, camX, camY);
    const hw = TILE_W * 0.5;
    const hh = TILE_H * 0.5;
    ctx.fillStyle = topColor;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + hw, p.y + hh);
    ctx.lineTo(p.x, p.y + TILE_H);
    ctx.lineTo(p.x - hw, p.y + hh);
    ctx.closePath();
    ctx.fill();
    if (strokeColor) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 0.5;
        ctx.stroke();
    }
}

function drawIsoBox(x, y, w, d, h, topCol, leftCol, rightCol) {
    const { ctx, camX, camY } = game;
    const p00 = worldToScreen(x, y, camX, camY);
    const p10 = worldToScreen(x + w, y, camX, camY);
    const p11 = worldToScreen(x + w, y + d, camX, camY);
    const p01 = worldToScreen(x, y + d, camX, camY);

    // Face esquerda (lado Y+D)
    ctx.fillStyle = leftCol;
    ctx.beginPath();
    ctx.moveTo(p01.x, p01.y);
    ctx.lineTo(p11.x, p11.y);
    ctx.lineTo(p11.x, p11.y - h);
    ctx.lineTo(p01.x, p01.y - h);
    ctx.closePath();
    ctx.fill();

    // Face direita (lado X+W)
    ctx.fillStyle = rightCol;
    ctx.beginPath();
    ctx.moveTo(p10.x, p10.y);
    ctx.lineTo(p11.x, p11.y);
    ctx.lineTo(p11.x, p11.y - h);
    ctx.lineTo(p10.x, p10.y - h);
    ctx.closePath();
    ctx.fill();

    // Topo / Telhado
    ctx.fillStyle = topCol;
    ctx.beginPath();
    ctx.moveTo(p00.x, p00.y - h);
    ctx.lineTo(p10.x, p10.y - h);
    ctx.lineTo(p11.x, p11.y - h);
    ctx.lineTo(p01.x, p01.y - h);
    ctx.closePath();
    ctx.fill();

    return { p00, p10, p11, p01 };
}

function drawObstacle(o) {
    const { ctx, camX, camY, timeElapsed } = game;

    if (o.kind === 'building') {
        const { p00, p10, p11, p01 } = drawIsoBox(o.x, o.y, o.w, o.d, o.h, o.pal.roof, o.pal.left, o.pal.right);
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p00.x, p00.y - o.h);
        ctx.lineTo(p10.x, p10.y - o.h);
        ctx.lineTo(p11.x, p11.y - o.h);
        ctx.lineTo(p01.x, p01.y - o.h);
        ctx.closePath();
        ctx.stroke();

        const rows = Math.floor((o.h - 4) / 6);
        for (let r = 0; r < rows; r++) {
            const fy = 4 + r * 6;
            for (let c = 1; c <= 2; c++) {
                const t = c / 3;
                const seedL = Math.floor(o.x * 13 + o.y * 7 + r * 5 + c * 11);
                const litL = (seedL % 5) === 0;
                ctx.fillStyle = litL ? o.pal.win : '#141824';
                const lx = p01.x + (p11.x - p01.x) * t;
                const ly = p01.y + (p11.y - p01.y) * t - o.h + fy;
                ctx.fillRect(Math.round(lx - 1), Math.round(ly), 2, 3);

                const seedR = Math.floor(o.y * 13 + o.x * 5 + r * 7 + c * 17);
                const litR = (seedR % 6) === 0;
                ctx.fillStyle = litR ? o.pal.win : '#0d111a';
                const rx = p11.x + (p10.x - p11.x) * t;
                const ry = p11.y + (p10.y - p11.y) * t - o.h + fy;
                ctx.fillRect(Math.round(rx - 1), Math.round(ry), 2, 3);
            }
        }
    } else if (o.kind === 'car') {
        const styles = {
            police: { top: '#f8fafc', left: '#1e293b', right: '#0f172a', cab: '#cbd5e1' },
            taxi:   { top: '#facc15', left: '#ca8a04', right: '#a16207', cab: '#fde047' },
            sedan:  { top: '#b91c1c', left: '#7f1d1d', right: '#450a0a', cab: '#dc2626' },
            van:    { top: '#94a3b8', left: '#475569', right: '#334155', cab: '#cbd5e1' }
        };
        const st = styles[o.style] || styles.sedan;
        drawIsoBox(o.x, o.y, o.w, o.d, Math.floor(o.h * 0.6), st.top, st.left, st.right);
        const cw = o.w * 0.62;
        const cd = o.d * 0.62;
        const cx = o.x + (o.w - cw) * 0.5;
        const cy = o.y + (o.d - cd) * 0.5;
        const cab = drawIsoBox(cx, cy, cw, cd, o.h, st.cab, '#1e3a5f', '#0f172a');

        if (o.style === 'police') {
            const midX = (cab.p00.x + cab.p11.x) * 0.5;
            const midY = (cab.p00.y + cab.p11.y) * 0.5 - o.h - 2;
            const redOn = Math.floor(timeElapsed * 7) % 2 === 0;
            ctx.fillStyle = redOn ? '#ef4444' : '#3b82f6';
            ctx.fillRect(Math.round(midX - 2), Math.round(midY), 4, 2);
            ctx.fillStyle = redOn ? 'rgba(239,68,68,0.22)' : 'rgba(59,130,246,0.22)';
            ctx.beginPath();
            ctx.arc(midX, midY, 12, 0, Math.PI * 2);
            ctx.fill();
        }
    } else if (o.kind === 'container') {
        const styles = {
            red:   { top: '#b91c1c', left: '#7f1d1d', right: '#450a0a', stripe: '#f87171' },
            blue:  { top: '#1d4ed8', left: '#1e3a8a', right: '#172554', stripe: '#60a5fa' },
            steel: { top: '#64748b', left: '#475569', right: '#334155', stripe: '#cbd5e1' }
        };
        const st = styles[o.style] || styles.steel;
        const box = drawIsoBox(o.x, o.y, o.w, o.d, o.h, st.top, st.left, st.right);
        ctx.strokeStyle = 'rgba(0,0,0,0.35)';
        ctx.lineWidth = 1;
        for (let r = 1; r <= 3; r++) {
            const t = r / 4;
            const lx = box.p01.x + (box.p11.x - box.p01.x) * t;
            const ly = box.p01.y + (box.p11.y - box.p01.y) * t;
            ctx.beginPath();
            ctx.moveTo(lx, ly - 1);
            ctx.lineTo(lx, ly - o.h + 1);
            ctx.stroke();
        }
        ctx.strokeStyle = st.stripe;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.moveTo(box.p00.x, box.p00.y - o.h);
        ctx.lineTo(box.p10.x, box.p10.y - o.h);
        ctx.lineTo(box.p11.x, box.p11.y - o.h);
        ctx.lineTo(box.p01.x, box.p01.y - o.h);
        ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 1;
    } else if (o.kind === 'tank') {
        const box = drawIsoBox(o.x, o.y, o.w, o.d, o.h, '#cbd5e1', '#64748b', '#475569');
        const midX = (box.p00.x + box.p11.x) * 0.5;
        const midY = (box.p00.y + box.p11.y) * 0.5 - o.h;
        ctx.fillStyle = '#eab308';
        ctx.fillRect(Math.round(midX - 5), Math.round(midY + 4), 10, 2);
        ctx.fillStyle = '#334155';
        ctx.fillRect(Math.round(midX - 2), Math.round(midY - 2), 4, 3);
    } else if (o.kind === 'pod') {
        const box = drawIsoBox(o.x, o.y, o.w, o.d, o.h, '#e2e8f0', '#64748b', '#475569');
        const midX = (box.p00.x + box.p11.x) * 0.5;
        const midY = (box.p00.y + box.p11.y) * 0.5 - o.h;
        // Sinalização médica / quarentena no topo do módulo
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(Math.round(midX - 4), Math.round(midY - 1), 8, 2);
        ctx.fillRect(Math.round(midX - 1), Math.round(midY - 4), 2, 8);
    } else if (o.kind === 'barricade') {
        drawIsoBox(o.x, o.y, o.w, o.d, o.h, '#94a3b8', '#64748b', '#475569');
    } else if (o.kind === 'dumpster') {
        drawIsoBox(o.x, o.y, o.w, o.d, o.h, '#15803d', '#166534', '#14532d');
    } else if (o.kind === 'barrel') {
        const b = drawIsoBox(o.x, o.y, o.w, o.d, o.h, '#7c2d12', '#9a3412', '#431407');
        if (o.burning) {
            const fx = (b.p00.x + b.p11.x) * 0.5;
            const fy = (b.p00.y + b.p11.y) * 0.5 - o.h;
            const flick = Math.sin(timeElapsed * 18 + o.x * 5) * 1.5;
            ctx.fillStyle = 'rgba(249, 115, 22, 0.16)';
            ctx.beginPath();
            ctx.ellipse(fx, fy + 4, 18 + flick, 10 + flick * 0.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ea580c';
            ctx.fillRect(Math.round(fx - 3), Math.round(fy - 5 - flick * 0.5), 6, 6);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(Math.round(fx - 2), Math.round(fy - 3), 4, 4);
            ctx.fillStyle = '#fef9c3';
            ctx.fillRect(Math.round(fx - 1), Math.round(fy - 2), 2, 2);
        }
    } else if (o.kind === 'lamp') {
        const pos = worldToScreen(o.x + 0.15, o.y + 0.15, camX, camY);
        const sx = Math.round(pos.x);
        const sy = Math.round(pos.y);
        ctx.fillStyle = '#334155';
        ctx.fillRect(sx - 1, sy - o.h, 2, o.h);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(sx - 1, sy - o.h, 5, 2);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(sx + 2, sy - o.h + 2, 3, 2);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.08)';
        ctx.beginPath();
        ctx.ellipse(sx + 2, sy + 2, 26, 13, 0, 0, Math.PI * 2);
        ctx.fill();
    } else if (o.kind === 'floodlight') {
        const pos = worldToScreen(o.x + 0.16, o.y + 0.16, camX, camY);
        const sx = Math.round(pos.x);
        const sy = Math.round(pos.y);
        ctx.fillStyle = '#475569';
        ctx.fillRect(sx - 1, sy - o.h, 2, o.h);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(sx - 4, sy - o.h, 8, 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(sx - 3, sy - o.h + 2, 2, 2);
        ctx.fillRect(sx + 1, sy - o.h + 2, 2, 2);
        ctx.fillStyle = 'rgba(251, 146, 60, 0.10)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2, 30, 15, 0, 0, Math.PI * 2);
        ctx.fill();
    } else if (o.kind === 'beacon') {
        const pos = worldToScreen(o.x + 0.16, o.y + 0.16, camX, camY);
        const sx = Math.round(pos.x);
        const sy = Math.round(pos.y);
        const pulse = 0.5 + 0.5 * Math.sin(timeElapsed * 7 + o.x);
        ctx.fillStyle = '#334155';
        ctx.fillRect(sx - 1, sy - o.h, 2, o.h);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(sx - 2, sy - o.h + 4, 4, 2);
        ctx.fillStyle = pulse > 0.45 ? '#ef4444' : '#7f1d1d';
        ctx.fillRect(sx - 2, sy - o.h - 1, 4, 3);
        ctx.fillStyle = `rgba(239, 68, 68, ${(0.06 + pulse * 0.12).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2, 26, 13, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawHazards() {
    const { ctx, camX, camY, hazards, timeElapsed } = game;
    if (!hazards || hazards.length === 0) return;

    for (const hz of hazards) {
        const pos = worldToScreen(hz.x, hz.y, camX, camY);
        const rx = hz.r * (TILE_W * 0.5);
        const ry = hz.r * (TILE_H * 0.5);

        if (hz.kind === 'oil') {
            ctx.fillStyle = 'rgba(12, 10, 18, 0.72)';
            ctx.beginPath();
            ctx.ellipse(pos.x, pos.y, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(pos.x, pos.y, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();

            // Reflexo oleoso sutil
            const shift = Math.sin(timeElapsed * 2.5 + hz.x) * 2;
            ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
            ctx.beginPath();
            ctx.ellipse(pos.x - rx * 0.25 + shift, pos.y - ry * 0.15, rx * 0.35, ry * 0.25, 0, 0, Math.PI * 2);
            ctx.fill();
        } else if (hz.kind === 'acid') {
            const pulse = 0.75 + 0.25 * Math.sin(timeElapsed * 5.5 + hz.x * 2);
            ctx.fillStyle = `rgba(34, 197, 94, ${(0.22 + pulse * 0.14).toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(pos.x, pos.y, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = 'rgba(163, 230, 53, 0.24)';
            ctx.beginPath();
            ctx.ellipse(pos.x, pos.y, rx * 0.62, ry * 0.62, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = `rgba(163, 230, 53, ${(0.45 + pulse * 0.35).toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.ellipse(pos.x, pos.y, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();

            // Bolhas radioativas
            const bx = pos.x + Math.cos(timeElapsed * 3 + hz.y) * (rx * 0.4);
            const by = pos.y + Math.sin(timeElapsed * 4 + hz.x) * (ry * 0.35);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(Math.round(bx), Math.round(by), 2, 2);
        }
    }
}

export function render() {
    const {
        ctx, viewW, viewH, camX, camY, shakeTime, shakeMag, timeElapsed,
        mapGrid, tileNoise, decals, shockwaves, bossTelegraphs,
        obstacles, pickups, zombies, player, bullets, enemyBullets,
        particles, floatingTexts, gameState, currentMap
    } = game;
    const theme = currentMap.theme;

    ctx.save();

    // Aplica screen shake
    if (shakeTime > 0 && shakeMag > 0) {
        const shakeX = (Math.random() - 0.5) * 2 * shakeMag;
        const shakeY = (Math.random() - 0.5) * 2 * shakeMag;
        ctx.translate(Math.round(shakeX), Math.round(shakeY));
    }

    // Fundo temático do mapa
    ctx.fillStyle = theme.bg;
    ctx.fillRect(-10, -10, viewW + 20, viewH + 20);

    // 1. CHÃO ISOMÉTRICO (Ruas, Calçadas, Faixas / Sinalização)
    for (let y = 0; y < MAP_SIZE; y++) {
        for (let x = 0; x < MAP_SIZE; x++) {
            const p = worldToScreen(x, y, camX, camY);
            if (p.x < -TILE_W || p.x > viewW + TILE_W || p.y < -TILE_H * 2 || p.y > viewH + TILE_H * 2) continue;

            const t = mapGrid[y][x];
            const n = tileNoise[y][x];
            if (t === 0 || t === 2) {
                const col = n > 0.65 ? theme.asphaltHigh : (n < 0.25 ? theme.asphaltLow : theme.asphaltMid);
                drawIsoTile(x, y, col, theme.asphaltStroke);

                if (theme.roadMarking === 'urban') {
                    // Linhas amarelas tracejadas no centro das avenidas
                    if (t === 0 && ((x === 11 && (y < 9 || y > 14) && y % 2 === 0) || (y === 11 && (x < 9 || x > 14) && x % 2 === 0))) {
                        ctx.fillStyle = '#ca8a04';
                        ctx.fillRect(Math.round(p.x - 1), Math.round(p.y + TILE_H * 0.5 - 1), 3, 2);
                    }
                    // Faixas brancas de pedestre
                    if (t === 2 && ((x + y) % 2 === 0)) {
                        ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
                        ctx.fillRect(Math.round(p.x - 4), Math.round(p.y + TILE_H * 0.5 - 1), 8, 2);
                    }
                } else if (theme.roadMarking === 'industrial') {
                    if (t === 2 && ((x + y) % 2 === 0)) {
                        ctx.fillStyle = 'rgba(245, 158, 11, 0.45)';
                        ctx.fillRect(Math.round(p.x - 4), Math.round(p.y + TILE_H * 0.5 - 1), 8, 2);
                    }
                } else if (theme.roadMarking === 'quarantine') {
                    if (t === 2) {
                        ctx.fillStyle = ((x + y) % 2 === 0) ? 'rgba(250, 204, 21, 0.42)' : 'rgba(239, 68, 68, 0.30)';
                        ctx.fillRect(Math.round(p.x - 4), Math.round(p.y + TILE_H * 0.5 - 1), 8, 2);
                    }
                }
            } else if (t === 1) {
                const col = ((x + y) % 2 === 0) ? theme.sidewalkA : theme.sidewalkB;
                drawIsoTile(x, y, col, theme.sidewalkStroke);
            } else {
                drawIsoTile(x, y, theme.borderTile, null);
            }
        }
    }

    // 2. MARCAS NO CHÃO (Decals de combate)
    for (const d of decals) {
        const pos = worldToScreen(d.x, d.y, camX, camY);
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y, d.r, d.r * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    // 2.5 HAZARDS AMBIENTAIS (Óleo Químico no Hard / Vazamento Ácido no Expert)
    drawHazards();

    // 3. ONDAS DE CHOQUE NO CHÃO
    for (const sw of shockwaves) {
        const pos = worldToScreen(sw.x, sw.y, camX, camY);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y, sw.r * (TILE_W * 0.55), sw.r * (TILE_H * 0.55), 0, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 3.5 AVISOS TELEGRAFADOS DE ATAQUES DO CHEFE NO CHÃO
    for (const tg of bossTelegraphs) {
        const prog = 1 - Math.max(0, tg.life / tg.maxLife);
        const pos = worldToScreen(tg.x, tg.y, camX, camY);
        ctx.save();
        if (tg.kind === 'circle') {
            const rx = tg.r * (TILE_W * 0.52);
            const ry = tg.r * (TILE_H * 0.52);
            ctx.fillStyle = tg.color;
            ctx.globalAlpha = 0.14 + prog * 0.22;
            ctx.beginPath();
            ctx.ellipse(pos.x, pos.y, rx * prog, ry * prog, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = tg.color;
            ctx.globalAlpha = 0.75;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(pos.x, pos.y, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
        } else if (tg.kind === 'line') {
            const tpos = worldToScreen(tg.tx, tg.ty, camX, camY);
            ctx.strokeStyle = tg.color;
            ctx.globalAlpha = 0.35 + prog * 0.55;
            ctx.lineWidth = 6;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(pos.x, pos.y);
            ctx.lineTo(tpos.x, tpos.y);
            ctx.stroke();
        }
        ctx.restore();
    }

    // 4. COLETA E ORDENAÇÃO POR PROFUNDIDADE ISOMÉTRICA (x + y)
    const renderList = [];

    for (const o of obstacles) {
        renderList.push({
            kind: 'obstacle',
            depth: (o.x + o.w) + (o.y + o.d),
            obj: o
        });
    }

    for (const pk of pickups) {
        renderList.push({
            kind: 'pickup',
            depth: pk.x + pk.y,
            obj: pk
        });
    }

    for (const z of zombies) {
        renderList.push({
            kind: 'zombie',
            depth: z.x + z.y,
            obj: z
        });
    }

    if (player) {
        renderList.push({
            kind: 'player',
            depth: player.x + player.y,
            obj: player
        });

        for (let dIdx = 0; dIdx < player.drones; dIdx++) {
            const angOrb = player.droneAngle + (dIdx * Math.PI);
            const dx = player.x + Math.cos(angOrb) * 0.95;
            const dy = player.y + Math.sin(angOrb) * 0.95;
            renderList.push({
                kind: 'drone',
                depth: dx + dy + 0.1,
                x: dx,
                y: dy
            });
        }
    }

    renderList.sort((a, b) => a.depth - b.depth);

    // 5. DESENHO DAS ENTIDADES EM ORDEM DE PROFUNDIDADE
    for (const item of renderList) {
        if (item.kind === 'obstacle') {
            drawObstacle(item.obj);
        } else if (item.kind === 'pickup') {
            const pk = item.obj;
            const pos = worldToScreen(pk.x, pk.y, camX, camY);
            const sx = Math.round(pos.x);
            const sy = Math.round(pos.y);
            const bob = Math.sin(pk.bobPhase) * 2.5;
            const pulse = 6 + Math.sin(pk.bobPhase * 1.4) * 1.5;

            if (pk.life < 4 && Math.floor(pk.life * 10) % 2 === 0) continue;

            ctx.strokeStyle = pk.def.color;
            ctx.fillStyle = pk.def.color;
            ctx.globalAlpha = 0.22;
            ctx.beginPath();
            ctx.ellipse(sx, sy, pulse, pulse * 0.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 0.85;
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.globalAlpha = 1;

            const spr = Sprites.pickups[pk.id];
            if (spr) {
                ctx.drawImage(spr, sx - Math.floor(spr.width / 2), Math.round(sy - spr.height - 2 + bob));
            }
        } else if (item.kind === 'zombie') {
            const z = item.obj;
            const pos = worldToScreen(z.x, z.y, camX, camY);
            const sx = Math.round(pos.x);
            const sy = Math.round(pos.y);

            if (z.isBoss) {
                const pulse = Math.sin(timeElapsed * (z.enraged ? 14 : 6)) * 2;
                ctx.strokeStyle = z.bossColor;
                ctx.fillStyle = z.bossColor;
                ctx.globalAlpha = z.bossState === 'windup' ? 0.32 : 0.16;
                ctx.beginPath();
                ctx.ellipse(sx, sy, 13 + pulse, 6.5 + pulse * 0.4, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 0.85;
                ctx.lineWidth = 1.5;
                ctx.stroke();
                ctx.globalAlpha = 1;
            }

            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.beginPath();
            ctx.ellipse(sx, sy, z.isBoss ? 11 : (z.type === 'brute' ? 8 : 5), z.isBoss ? 5 : 2.5, 0, 0, Math.PI * 2);
            ctx.fill();

            const frame = Math.floor(z.walkPhase) % 2;
            const flashWhite = z.hitFlash > 0 || (z.isBoss && z.bossState === 'windup' && Math.floor(timeElapsed * 18) % 2 === 0);
            const sprSet = flashWhite ? Sprites[z.type + 'White'] : Sprites[z.type];
            const spr = sprSet[frame];

            ctx.save();
            ctx.translate(sx, sy);
            if (z.facingLeft) ctx.scale(-1, 1);
            ctx.drawImage(spr, -Math.floor(spr.width / 2), -spr.height + 1);
            ctx.restore();

            if (z.chillTimer > 0) {
                ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
                ctx.fillRect(sx - 4, sy - spr.height + 2, 8, spr.height - 3);
            }

            if (z.hp < z.maxHp) {
                const bw = z.isBoss ? 22 : (z.type === 'brute' ? 16 : 10);
                const pct = Math.max(0, z.hp / z.maxHp);
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(sx - bw / 2 - 1, sy - spr.height - 4, bw + 2, 3);
                ctx.fillStyle = z.isBoss ? z.bossColor : (z.burnTimer > 0 ? '#f97316' : '#ef4444');
                ctx.fillRect(sx - bw / 2, sy - spr.height - 3, Math.ceil(bw * pct), 1);
            }
        } else if (item.kind === 'player') {
            const p = item.obj;
            const pos = worldToScreen(p.x, p.y, camX, camY);
            const sx = Math.round(pos.x);
            const sy = Math.round(pos.y);

            if (p.shield > 0) {
                ctx.strokeStyle = '#38bdf8';
                ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.ellipse(sx, sy - 6, 10, 10, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            }

            if (p.adrenalineTimer > 0) {
                ctx.strokeStyle = '#facc15';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.ellipse(sx, sy, 8 + Math.sin(timeElapsed * 16), 4, 0, 0, Math.PI * 2);
                ctx.stroke();
            }

            if (game.playerInOil) {
                ctx.strokeStyle = '#f59e0b';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.ellipse(sx, sy, 7, 3.5, 0, 0, Math.PI * 2);
                ctx.stroke();
            }

            ctx.fillStyle = 'rgba(0,0,0,0.48)';
            ctx.beginPath();
            ctx.ellipse(sx, sy, 5, 2.5, 0, 0, Math.PI * 2);
            ctx.fill();

            const frame = Math.floor(p.walkPhase) % 2;
            const blinkInvuln = p.invulnTimer > 0 && Math.floor(timeElapsed * 22) % 2 === 0;
            const spr = (p.hitFlash > 0 ? Sprites.playerWhite : Sprites.player)[frame];

            ctx.save();
            if (blinkInvuln) ctx.globalAlpha = 0.55;
            ctx.translate(sx, sy);
            if (p.facingLeft) ctx.scale(-1, 1);
            ctx.drawImage(spr, -Math.floor(spr.width / 2), -spr.height + 1);
            ctx.restore();

            const aimPos = worldToScreen(p.x + Math.cos(p.aimAngle) * 0.55, p.y + Math.sin(p.aimAngle) * 0.55, camX, camY);
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(sx, sy - 7);
            ctx.lineTo(aimPos.x, aimPos.y - 7);
            ctx.stroke();
            ctx.strokeStyle = p.fireAmmo > 0 ? '#f97316' : (p.explosiveAmmo > 0 ? '#ef4444' : '#cbd5e1');
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(sx, sy - 7);
            ctx.lineTo(aimPos.x, aimPos.y - 7);
            ctx.stroke();

            if (p.muzzleFlash > 0) {
                ctx.fillStyle = p.fireAmmo > 0 ? '#fb923c' : '#fef08a';
                ctx.fillRect(Math.round(aimPos.x - 2), Math.round(aimPos.y - 9), 4, 4);
            }
        } else if (item.kind === 'drone') {
            const pos = worldToScreen(item.x, item.y, camX, camY);
            const hover = Math.sin(timeElapsed * 8) * 2;
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.beginPath();
            ctx.ellipse(pos.x, pos.y, 3, 1.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(Sprites.drone, Math.round(pos.x - 4), Math.round(pos.y - 16 + hover));
        }
    }

    // 6. PROJÉTEIS DO JOGADOR
    for (const b of bullets) {
        const pos = worldToScreen(b.x, b.y, camX, camY);
        const prev = worldToScreen(b.x - b.vx * 0.025, b.y - b.vy * 0.025, camX, camY);
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.isExplosive ? 2.5 : (b.isCrit ? 2 : 1.5);
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y - 6);
        ctx.lineTo(pos.x, pos.y - 6);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(pos.x - 1), Math.round(pos.y - 7), 2, 2);
    }

    // 6.5 PROJÉTEIS INIMIGOS (Orbes dos Chefes)
    for (const eb of enemyBullets) {
        const pos = worldToScreen(eb.x, eb.y, camX, camY);
        const sx = Math.round(pos.x);
        const sy = Math.round(pos.y - 6);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(sx - 3, sy - 3, 6, 6);
        ctx.fillStyle = eb.color;
        ctx.fillRect(sx - 2, sy - 2, 4, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx - 1, sy - 1, 2, 2);
    }

    // 7. PARTÍCULAS
    for (const pt of particles) {
        const pos = worldToScreen(pt.x, pt.y, camX, camY);
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pos.x), Math.round(pos.y - pt.z), pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    // 8. TEXTOS FLUTUANTES (Dano e Coleta)
    ctx.textAlign = 'center';
    for (const ft of floatingTexts) {
        const pos = worldToScreen(ft.x, ft.y, camX, camY);
        ctx.globalAlpha = Math.min(1, ft.life / (ft.maxLife * 0.6));
        ctx.font = `bold ${Math.round(6 * ft.scale)}px "Silkscreen", monospace`;
        ctx.fillStyle = '#090d16';
        ctx.fillText(ft.text, Math.round(pos.x) + 1, Math.round(pos.y - ft.z) + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, Math.round(pos.x), Math.round(pos.y - ft.z));
    }
    ctx.globalAlpha = 1;

    // 9. SETAS INDICADORAS DE ZUMBIS / CHEFE FORA DA TELA
    if (gameState === STATE_PLAYING && zombies.length > 0) {
        for (const z of zombies) {
            if (!z.isBoss && zombies.length > 8) continue;
            const pos = worldToScreen(z.x, z.y, camX, camY);
            if (pos.x < 8 || pos.x > viewW - 8 || pos.y < 8 || pos.y > viewH - 8) {
                const ang = Math.atan2(pos.y - viewH * 0.5, pos.x - viewW * 0.5);
                const ix = Math.max(14, Math.min(viewW - 14, viewW * 0.5 + Math.cos(ang) * (viewW * 0.44)));
                const iy = Math.max(24, Math.min(viewH - 18, viewH * 0.5 + Math.sin(ang) * (viewH * 0.42)));
                if (z.isBoss) {
                    ctx.fillStyle = '#0f172a';
                    ctx.fillRect(Math.round(ix - 4), Math.round(iy - 4), 8, 8);
                    ctx.fillStyle = z.bossColor;
                    ctx.fillRect(Math.round(ix - 3), Math.round(iy - 3), 6, 6);
                    ctx.fillStyle = '#fef08a';
                    ctx.fillRect(Math.round(ix - 1), Math.round(iy - 1), 2, 2);
                } else {
                    ctx.fillStyle = '#ef4444';
                    ctx.fillRect(Math.round(ix - 2), Math.round(iy - 2), 4, 4);
                    ctx.fillStyle = '#fef08a';
                    ctx.fillRect(Math.round(ix - 1), Math.round(iy - 1), 2, 2);
                }
            }
        }
    }

    // 10. VINHETA NOTURNA SUTIL E FLASH DE DANO
    const vig = ctx.createRadialGradient(viewW * 0.5, viewH * 0.5, viewH * 0.32, viewW * 0.5, viewH * 0.5, viewW * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, theme.vignette);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, viewW, viewH);

    if (player && player.hitFlash > 0) {
        ctx.fillStyle = `rgba(225, 29, 72, ${player.hitFlash * 1.1})`;
        ctx.fillRect(0, 0, viewW, viewH);
    }

    ctx.restore();
}
