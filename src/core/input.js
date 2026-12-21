// =====================================================================
// INPUTS (TECLADO, MOUSE E CONTROLES TOUCH DUPLOS)
// =====================================================================
import { STATE_PLAYING, STATE_PAUSED, STATE_UPGRADE } from './config.js';
import { game } from './state.js';
import { SoundFX } from './audio.js';

export function setupInputs({ onDash, onPause, onResume, onSelectMajor, onToggleSfx, onToggleMusic }) {
    const { keys, mouse, canvas } = game;

    window.addEventListener('keydown', (e) => {
        const k = e.key.toLowerCase();
        keys[k] = true;

        if (k === 'm' && onToggleSfx) {
            onToggleSfx();
            return;
        }
        if (k === 'n' && onToggleMusic) {
            onToggleMusic();
            return;
        }

        if (game.gameState === STATE_PLAYING) {
            if (e.code === 'Space') {
                e.preventDefault();
                onDash();
            } else if (k === 'p' || k === 'escape') {
                onPause();
            }
        } else if (game.gameState === STATE_PAUSED) {
            if (k === 'p' || k === 'escape') onResume();
        } else if (game.gameState === STATE_UPGRADE) {
            if (k === '1' && game.currentMajorChoices[0]) onSelectMajor(0);
            if (k === '2' && game.currentMajorChoices[1]) onSelectMajor(1);
            if (k === '3' && game.currentMajorChoices[2]) onSelectMajor(2);
        }
    });

    window.addEventListener('keyup', (e) => {
        keys[e.key.toLowerCase()] = false;
    });

    window.addEventListener('blur', () => {
        for (const k in keys) keys[k] = false;
        mouse.down = false;
    });

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.sx = (e.clientX - rect.left) * (game.viewW / rect.width);
        mouse.sy = (e.clientY - rect.top) * (game.viewH / rect.height);
        mouse.active = true;
    });

    canvas.addEventListener('mousedown', (e) => {
        if (e.button === 0) {
            SoundFX.init();
            mouse.down = true;
            const rect = canvas.getBoundingClientRect();
            mouse.sx = (e.clientX - rect.left) * (game.viewW / rect.width);
            mouse.sy = (e.clientY - rect.top) * (game.viewH / rect.height);
            mouse.active = true;
        }
    });

    window.addEventListener('mouseup', () => {
        mouse.down = false;
    });
}

export function setupTouchControls({ onDash }) {
    const { touch } = game;
    const moveBase = document.getElementById('moveStick');
    const moveKnob = document.getElementById('moveKnob');
    const aimBase = document.getElementById('aimStick');
    const aimKnob = document.getElementById('aimKnob');
    const dashBtn = document.getElementById('touchDashBtn');

    let moveTouchId = null;
    let aimTouchId = null;

    function handleStick(base, knob, clientX, clientY, isMove) {
        const rect = base.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const maxR = rect.width * 0.36;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
            dx = (dx / dist) * maxR;
            dy = (dy / dist) * maxR;
        }
        knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
        const nx = dx / maxR;
        const ny = dy / maxR;
        if (isMove) {
            touch.moveX = nx;
            touch.moveY = ny;
        } else {
            touch.aimX = nx;
            touch.aimY = ny;
            touch.aimActive = dist > 8;
        }
    }

    moveBase.addEventListener('touchstart', (e) => {
        e.preventDefault();
        SoundFX.init();
        const t = e.changedTouches[0];
        moveTouchId = t.identifier;
        handleStick(moveBase, moveKnob, t.clientX, t.clientY, true);
    }, { passive: false });

    moveBase.addEventListener('touchmove', (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) {
            if (t.identifier === moveTouchId) {
                handleStick(moveBase, moveKnob, t.clientX, t.clientY, true);
            }
        }
    }, { passive: false });

    const resetMove = (e) => {
        for (const t of e.changedTouches) {
            if (t.identifier === moveTouchId) {
                moveTouchId = null;
                touch.moveX = 0;
                touch.moveY = 0;
                moveKnob.style.transform = 'translate(-50%, -50%)';
            }
        }
    };
    moveBase.addEventListener('touchend', resetMove);
    moveBase.addEventListener('touchcancel', resetMove);

    aimBase.addEventListener('touchstart', (e) => {
        e.preventDefault();
        SoundFX.init();
        const t = e.changedTouches[0];
        aimTouchId = t.identifier;
        handleStick(aimBase, aimKnob, t.clientX, t.clientY, false);
    }, { passive: false });

    aimBase.addEventListener('touchmove', (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) {
            if (t.identifier === aimTouchId) {
                handleStick(aimBase, aimKnob, t.clientX, t.clientY, false);
            }
        }
    }, { passive: false });

    const resetAim = (e) => {
        for (const t of e.changedTouches) {
            if (t.identifier === aimTouchId) {
                aimTouchId = null;
                touch.aimX = 0;
                touch.aimY = 0;
                touch.aimActive = false;
                aimKnob.style.transform = 'translate(-50%, -50%)';
            }
        }
    };
    aimBase.addEventListener('touchend', resetAim);
    aimBase.addEventListener('touchcancel', resetAim);

    dashBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (game.gameState === STATE_PLAYING) onDash();
    }, { passive: false });
}
