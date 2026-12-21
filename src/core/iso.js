// =====================================================================
// PROJEÇÃO ISOMÉTRICA, CANVAS PIXEL ART, CÂMERA E SCREEN SHAKE
// =====================================================================
import { TILE_W, TILE_H } from './config.js';
import { game } from './state.js';

export function initCanvas(canvasEl) {
    game.canvas = canvasEl;
    game.ctx = canvasEl.getContext('2d');
}

export function resizeCanvas() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    game.pixelScale = w < 640 ? 2.35 : (w < 1280 ? 3 : 3.4);
    game.viewW = Math.max(168, Math.floor(w / game.pixelScale));
    game.viewH = Math.max(140, Math.floor(h / game.pixelScale));
    game.canvas.width = game.viewW;
    game.canvas.height = game.viewH;
    game.ctx.imageSmoothingEnabled = false;
}

export function worldToScreen(wx, wy, camX = game.camX, camY = game.camY) {
    const dx = wx - camX;
    const dy = wy - camY;
    return {
        x: game.viewW * 0.5 + (dx - dy) * (TILE_W * 0.5),
        y: game.viewH * 0.5 + (dx + dy) * (TILE_H * 0.5)
    };
}

export function screenToWorld(sx, sy, camX = game.camX, camY = game.camY) {
    const rx = (sx - game.viewW * 0.5) / (TILE_W * 0.5);
    const ry = (sy - game.viewH * 0.5) / (TILE_H * 0.5);
    return {
        x: camX + (rx + ry) * 0.5,
        y: camY + (ry - rx) * 0.5
    };
}

export function addShake(mag, duration) {
    game.shakeMag = Math.max(game.shakeMag, mag);
    game.shakeTime = Math.max(game.shakeTime, duration);
}

export function updateShake(dt) {
    if (game.shakeTime > 0) {
        game.shakeTime -= dt;
        if (game.shakeTime <= 0) game.shakeMag = 0;
    }
}

export function updateCamera(dt) {
    const player = game.player;
    if (!player) return;
    const lookAheadX = Math.cos(player.aimAngle) * 0.65;
    const lookAheadY = Math.sin(player.aimAngle) * 0.65;
    const targetCamX = player.x + lookAheadX;
    const targetCamY = player.y + lookAheadY;
    game.camX += (targetCamX - game.camX) * Math.min(1, dt * 7);
    game.camY += (targetCamY - game.camY) * Math.min(1, dt * 7);
}
