// =====================================================================
// PONTO DE ENTRADA, GAMELOOP E INICIALIZAÇÃO — DEAD BLOCK
// =====================================================================
import { STATE_TITLE, STATE_PLAYING, STATE_UPGRADE, STATE_PAUSED } from './core/config.js';
import { game, resetGameState, clearGameState } from './core/state.js';
import { getMapById, isMapUnlocked } from './data/maps.js';
import { SoundFX } from './core/audio.js';
import { MusicEngine } from './core/music.js';
import { initCanvas, resizeCanvas, updateShake, updateCamera } from './core/iso.js';
import { setupInputs, setupTouchControls } from './core/input.js';
import { buildUrbanCity } from './world/city.js';
import {
    spawnPickup,
    triggerDash,
    updatePlayer,
    updateProjectiles,
    updatePickups,
    updateEffects
} from './systems/combat.js';
import {
    startHorde,
    updateHordeSpawning,
    updateEnemiesAndTelegraphs
} from './systems/waves.js';
import { render } from './render/renderer.js';
import {
    setOnNextHorde,
    setOnSelectMap,
    initHighScoreBanner,
    renderMapSelector,
    updateWaveBanner,
    updateHUD,
    selectMajorUpgrade,
    pauseGame,
    resumeGame,
    checkAndNotifyAchievements,
    updateAchievementToast,
    openAchievementsModal,
    closeAchievementsModal,
    setGameOverTab,
    syncAudioUI
} from './ui/hud.js';

let audioUnlocked = false;

function syncMusic() {
    if (!audioUnlocked) return;
    const activeBoss = game.zombies.find(z => z.isBoss) || null;
    const musicProfile = game.currentMap ? game.currentMap.music : null;
    MusicEngine.syncFromGameState(game.gameState, game.horde, activeBoss, musicProfile);
}

function handleSelectMap(mapId) {
    const mapDef = getMapById(mapId);
    if (!isMapUnlocked(mapDef, game.mapRecords, game.bestHorde)) return;
    buildUrbanCity(mapDef.id);
    renderMapSelector();
    syncMusic();
}

function unlockAudio() {
    SoundFX.init();
    if (!audioUnlocked) {
        audioUnlocked = true;
    }
    syncMusic();
}

function resetGame() {
    buildUrbanCity(game.selectedMapId);
    resetGameState();

    // Dá um pequeno incentivo inicial no mapa para o jogador já testar a coleta!
    spawnPickup(10.2, 11.4, 'fire');
    spawnPickup(13.8, 12.6, 'shield');

    startHorde(1);
}

function startGameFlow() {
    unlockAudio();
    document.getElementById('titleScreen').classList.add('hidden');
    document.getElementById('achievementsModal').classList.add('hidden');
    document.getElementById('achievementToast').classList.add('hidden');
    document.getElementById('gameOverModal').classList.add('hidden');
    document.getElementById('pauseModal').classList.add('hidden');
    document.getElementById('upgradeModal').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');

    if (game.touch.enabled) {
        document.getElementById('touchControls').classList.remove('hidden');
    }

    game.gameState = STATE_PLAYING;
    resetGame();
    syncMusic();
    updateHUD(true);
}

function returnToTitleScreen() {
    clearGameState();
    game.gameState = STATE_TITLE;
    syncMusic();

    document.getElementById('gameOverModal').classList.add('hidden');
    document.getElementById('achievementsModal').classList.add('hidden');
    document.getElementById('achievementToast').classList.add('hidden');
    document.getElementById('pauseModal').classList.add('hidden');
    document.getElementById('upgradeModal').classList.add('hidden');
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('touchControls').classList.add('hidden');
    document.getElementById('waveBanner').classList.add('hidden');
    document.getElementById('bossHud').classList.add('hidden');
    document.getElementById('titleScreen').classList.remove('hidden');

    initHighScoreBanner();
}

function update(dt) {
    game.timeElapsed += dt;
    syncMusic();

    // Câmera lenta animada na tela inicial
    if (game.gameState === STATE_TITLE) {
        game.camX = 12 + Math.cos(game.timeElapsed * 0.25) * 2.2;
        game.camY = 12 + Math.sin(game.timeElapsed * 0.25) * 2.2;
        return;
    }

    if (game.gameState === STATE_UPGRADE) {
        updateAchievementToast(dt);
        return;
    }

    if (game.gameState !== STATE_PLAYING || !game.player) return;

    game.stats.timeSurvived += dt;

    // Banner de horda e toast de conquista
    updateWaveBanner(dt);
    updateAchievementToast(dt);

    // Screen Shake
    updateShake(dt);

    // Jogador, movimento, dash, mira, disparo e drones
    updatePlayer(dt);

    // Câmera suave com leve antecipação da mira
    updateCamera(dt);

    // Suprimentos aleatórios, spawn de zumbis/chefe e fim de horda
    if (updateHordeSpawning(dt)) {
        return;
    }

    // Projéteis do jogador e dos chefes
    updateProjectiles(dt);

    // Avisos telegrafados, zumbis e chefes
    updateEnemiesAndTelegraphs(dt);

    // Pickups (upgrades minors no chão)
    updatePickups(dt);

    // Partículas, ondas de choque e textos flutuantes
    updateEffects(dt);

    // Atualiza HUD periodicamente
    game.hudTimer -= dt;
    if (game.hudTimer <= 0) {
        game.hudTimer = 0.09;
        updateHUD(false);
    }

    // Verifica conquistas periodicamente
    game.achievementCheckTimer -= dt;
    if (game.achievementCheckTimer <= 0) {
        game.achievementCheckTimer = 0.45;
        checkAndNotifyAchievements();
    }
}

let lastFrameTime = 0;
let appInitialized = false;

function gameLoop(timestamp) {
    if (!lastFrameTime) lastFrameTime = timestamp;
    const dt = Math.min(0.05, (timestamp - lastFrameTime) / 1000);
    lastFrameTime = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
}

function handleToggleSfx() {
    unlockAudio();
    SoundFX.toggleSfxMute();
    syncAudioUI();
}

function handleToggleMusic() {
    unlockAudio();
    SoundFX.toggleMusicMute();
    syncAudioUI();
}

function bindUIButtons() {
    document.getElementById('btnStartGame').addEventListener('click', startGameFlow);
    document.getElementById('btnPlayAgain').addEventListener('click', startGameFlow);
    document.getElementById('btnBackToMenu').addEventListener('click', returnToTitleScreen);
    document.getElementById('btnAchievements').addEventListener('click', openAchievementsModal);
    document.getElementById('btnCloseAchievements').addEventListener('click', closeAchievementsModal);
    document.getElementById('achievementsModal').addEventListener('click', (e) => {
        if (e.target.id === 'achievementsModal') closeAchievementsModal();
    });
    document.getElementById('tabGoStats').addEventListener('click', () => setGameOverTab('stats'));
    document.getElementById('tabGoAchievements').addEventListener('click', () => setGameOverTab('achievements'));
    document.getElementById('btnResume').addEventListener('click', resumeGame);
    document.getElementById('btnRestartFromPause').addEventListener('click', startGameFlow);
    document.getElementById('btnPause').addEventListener('click', () => {
        if (game.gameState === STATE_PLAYING) pauseGame();
        else if (game.gameState === STATE_PAUSED) resumeGame();
    });
    document.getElementById('btnMute').addEventListener('click', handleToggleSfx);
    document.getElementById('btnTitleSfxMute').addEventListener('click', handleToggleSfx);
    document.getElementById('btnMusicMute').addEventListener('click', handleToggleMusic);
    document.getElementById('btnTitleMusicMute').addEventListener('click', handleToggleMusic);

    document.getElementById('musicVolSlider').addEventListener('input', (e) => {
        unlockAudio();
        SoundFX.setMusicVolume(Number(e.target.value) / 100);
        syncAudioUI();
    });
    document.getElementById('sfxVolSlider').addEventListener('input', (e) => {
        unlockAudio();
        SoundFX.setSfxVolume(Number(e.target.value) / 100);
        syncAudioUI();
    });

    const firstGestureUnlock = () => {
        unlockAudio();
        window.removeEventListener('pointerdown', firstGestureUnlock);
        window.removeEventListener('keydown', firstGestureUnlock);
    };
    window.addEventListener('pointerdown', firstGestureUnlock);
    window.addEventListener('keydown', firstGestureUnlock);
}

function initApp() {
    if (appInitialized) return;
    appInitialized = true;

    const canvas = document.getElementById('gameCanvas');
    initCanvas(canvas);
    setOnNextHorde(startHorde);
    setOnSelectMap(handleSelectMap);

    buildUrbanCity(game.selectedMapId);
    resizeCanvas();

    setupInputs({
        onDash: triggerDash,
        onPause: pauseGame,
        onResume: resumeGame,
        onSelectMajor: selectMajorUpgrade,
        onToggleSfx: handleToggleSfx,
        onToggleMusic: handleToggleMusic
    });
    setupTouchControls({ onDash: triggerDash });
    bindUIButtons();
    initHighScoreBanner();
    syncAudioUI();

    window.addEventListener('resize', resizeCanvas);
    requestAnimationFrame(gameLoop);
}

window.addEventListener('load', initApp);
if (document.readyState !== 'loading') {
    initApp();
}
