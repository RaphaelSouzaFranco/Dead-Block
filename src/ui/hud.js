// =====================================================================
// HUD, BANNER DE HORDA E MODAIS (UPGRADES MAJORS, PAUSA, GAME OVER)
// =====================================================================
import { STATE_PLAYING, STATE_UPGRADE, STATE_PAUSED, STATE_GAMEOVER } from '../core/config.js';
import { game, saveRecords, spawnFloatingText } from '../core/state.js';
import { SoundFX } from '../core/audio.js';
import { MajorIcons } from '../assets/sprites.js';
import { MAJOR_UPGRADES, BONUS_MAJOR_UPGRADES } from '../data/upgrades.js';

let onNextHordeCallback = null;

export function setOnNextHorde(cb) {
    onNextHordeCallback = cb;
}

export function initHighScoreBanner() {
    if (game.bestScore > 0 || game.bestHorde > 0) {
        document.getElementById('highScoreBanner').classList.remove('hidden');
        document.getElementById('bestHordeText').textContent = String(game.bestHorde);
        document.getElementById('bestScoreText').textContent = String(game.bestScore);
    }
}

export function showWaveBanner(title, sub) {
    const el = document.getElementById('waveBanner');
    document.getElementById('waveBannerTitle').textContent = title;
    document.getElementById('waveBannerSub').textContent = sub;
    el.classList.remove('hidden');
    game.waveBannerTimer = 2.6;
}

export function updateWaveBanner(dt) {
    if (game.waveBannerTimer > 0) {
        game.waveBannerTimer -= dt;
        if (game.waveBannerTimer <= 0) {
            document.getElementById('waveBanner').classList.add('hidden');
        }
    }
}

export function openMajorUpgradeModal() {
    const player = game.player;
    game.gameState = STATE_UPGRADE;
    SoundFX.hordeClear();

    const isBossHorde = (game.horde % 5 === 0);

    // Filtra upgrades que ainda não atingiram nível máximo
    const pool = MAJOR_UPGRADES.filter(u => (player.majors[u.id] || 0) < u.maxLevel);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    game.currentMajorChoices = shuffled.slice(0, 3);

    // Em hordas de Chefe, garante pelo menos 1 carta Épica disponível
    if (isBossHorde && !game.currentMajorChoices.some(u => u.rarity === 'epico')) {
        const epicCandidate = shuffled.find(u => u.rarity === 'epico');
        if (epicCandidate && game.currentMajorChoices.length === 3) {
            game.currentMajorChoices[0] = epicCandidate;
        }
    }

    // Caso o jogador maximize todos os upgrades
    if (game.currentMajorChoices.length === 0) {
        game.currentMajorChoices = [...BONUS_MAJOR_UPGRADES];
    }

    const bonusPts = isBossHorde ? game.horde * 250 : game.horde * 150;
    document.getElementById('upgradeClearedLabel').textContent = isBossHorde
        ? `☠ CHEFE DA HORDA ${game.horde} DERROTADO! (+${bonusPts} PTS)`
        : `HORDA ${game.horde} ELIMINADA! (+${bonusPts} PTS)`;
    game.score += bonusPts;

    const container = document.getElementById('upgradeCardsContainer');
    container.innerHTML = '';

    game.currentMajorChoices.forEach((upg, idx) => {
        const curLv = player.majors[upg.id] || 0;
        const nextLv = curLv + 1;
        const badgeColor = upg.rarity === 'epico' ? 'bg-purple-900/90 text-purple-200 border-purple-400'
            : upg.rarity === 'raro' ? 'bg-sky-900/90 text-sky-200 border-sky-400'
            : 'bg-slate-800 text-slate-200 border-slate-500';

        const card = document.createElement('button');
        card.type = 'button';
        card.className = `upgrade-card rarity-${upg.rarity} rounded-xl p-4 sm:p-5 text-left flex flex-col justify-between gap-3`;
        card.innerHTML = `
            <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                    <span class="px-2 py-0.5 text-[9px] sm:text-[10px] font-bold border rounded ${badgeColor}">${upg.rarityLabel}</span>
                    <span class="text-[10px] text-amber-300 font-bold">NV. ${nextLv}/${upg.maxLevel === 99 ? '∞' : upg.maxLevel}</span>
                </div>
                <div class="major-icon-frame rarity-${upg.rarity} rounded-lg mb-3">
                    ${MajorIcons.svg(upg.id, 'w-11 h-11 sm:w-12 sm:h-12')}
                </div>
                <h3 class="font-pixel text-xs sm:text-sm text-white leading-snug">${upg.name}</h3>
                <p class="text-[11px] sm:text-xs text-slate-300 mt-2 leading-relaxed">${upg.desc}</p>
            </div>
            <div class="pt-2 border-t border-slate-700/80 flex items-center justify-between text-[10px] text-amber-400 font-bold">
                <span>SELECIONAR</span>
                <span class="px-1.5 py-0.5 bg-slate-900 border border-slate-600 rounded text-slate-200">[${idx + 1}]</span>
            </div>
        `;
        card.addEventListener('click', () => selectMajorUpgrade(idx));
        container.appendChild(card);
    });

    document.getElementById('upgradeModal').classList.remove('hidden');
    updateHUD(true);
}

export function selectMajorUpgrade(index) {
    const upg = game.currentMajorChoices[index];
    const player = game.player;
    if (!upg || game.gameState !== STATE_UPGRADE) return;

    SoundFX.selectMajor();
    upg.apply(player);
    if (upg.maxLevel < 99) {
        player.majors[upg.id] = (player.majors[upg.id] || 0) + 1;
    }

    // Pequena cura de respiro entre hordas
    player.hp = Math.min(player.maxHp, player.hp + 15);
    spawnFloatingText(player.x, player.y, upg.name.toUpperCase(), '#facc15', 1.25);

    document.getElementById('upgradeModal').classList.add('hidden');
    game.gameState = STATE_PLAYING;
    if (onNextHordeCallback) {
        onNextHordeCallback(game.horde + 1);
    }
}

export function pauseGame() {
    if (game.gameState !== STATE_PLAYING) return;
    game.gameState = STATE_PAUSED;
    document.getElementById('pauseModal').classList.remove('hidden');
}

export function resumeGame() {
    if (game.gameState !== STATE_PAUSED) return;
    game.gameState = STATE_PLAYING;
    document.getElementById('pauseModal').classList.add('hidden');
}

export function triggerGameOver() {
    const player = game.player;
    game.gameState = STATE_GAMEOVER;
    SoundFX.gameOver();
    saveRecords();

    document.getElementById('goHorde').textContent = String(game.horde);
    document.getElementById('goKills').textContent = String(game.totalKills);
    document.getElementById('goScore').textContent = `${game.score} PTS`;
    document.getElementById('goBest').textContent = `${game.bestScore} PTS`;

    const listEl = document.getElementById('goUpgradesList');
    const mKeys = Object.keys(player.majors);
    if (mKeys.length === 0) {
        listEl.innerHTML = '<span class="text-slate-500">Nenhum upgrade major coletado nesta partida.</span>';
    } else {
        listEl.innerHTML = '<div class="text-amber-400 font-bold mb-1.5">UPGRADES MAJORS ATIVOS:</div><div class="flex flex-wrap gap-2">' +
            mKeys.map(id => {
                const def = MAJOR_UPGRADES.find(m => m.id === id);
                return def ? `<span class="inline-flex items-center gap-1 bg-slate-800/80 border border-slate-700 rounded px-1.5 py-0.5">${MajorIcons.svg(id, 'w-4 h-4')}<span>${def.name} (Nv.${player.majors[id]})</span></span>` : '';
            }).join('') + '</div>';
    }

    document.getElementById('gameOverModal').classList.remove('hidden');
}

export function updateHUD(force = false) {
    const player = game.player;
    if (!player) return;

    // Vida
    const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
    document.getElementById('hpText').textContent = `${Math.ceil(player.hp)}/${player.maxHp}`;
    document.getElementById('hpBar').style.width = `${hpPct}%`;

    // Escudo Temporário
    const shieldBox = document.getElementById('shieldContainer');
    if (player.shield > 0) {
        shieldBox.classList.remove('hidden');
        document.getElementById('shieldText').textContent = `${Math.ceil(player.shield)} (${Math.ceil(player.shieldTimer)}s)`;
        document.getElementById('shieldBar').style.width = `${Math.min(100, (player.shield / 75) * 100)}%`;
    } else {
        shieldBox.classList.add('hidden');
    }

    // Badges de Upgrades Menores Ativos
    const buffsEl = document.getElementById('activeBuffs');
    const badges = [];
    if (player.fireAmmo > 0) {
        badges.push(`<span class="pixel-panel rounded px-2 py-0.5 text-[10px] border-orange-500 text-orange-300">🔥 INCEND. ${player.fireAmmo}</span>`);
    }
    if (player.pierceAmmo > 0) {
        badges.push(`<span class="pixel-panel rounded px-2 py-0.5 text-[10px] border-purple-500 text-purple-300">🟣 PERFUR. ${player.pierceAmmo}</span>`);
    }
    if (player.explosiveAmmo > 0) {
        badges.push(`<span class="pixel-panel rounded px-2 py-0.5 text-[10px] border-red-500 text-red-300">💣 EXPLOS. ${player.explosiveAmmo}</span>`);
    }
    if (player.adrenalineTimer > 0) {
        badges.push(`<span class="pixel-panel rounded px-2 py-0.5 text-[10px] border-amber-400 text-amber-300">⚡ ADREN. ${Math.ceil(player.adrenalineTimer)}s</span>`);
    }
    buffsEl.innerHTML = badges.join('');

    // Horda e Progresso
    const remaining = Math.max(0, game.hordeTotalZombies - game.hordeKilled);
    document.getElementById('hordeTitle').textContent = (game.horde % 5 === 0) ? `HORDA ${game.horde} ☠` : `HORDA ${game.horde}`;
    document.getElementById('zombiesRemaining').textContent = `ZUMBIS: ${remaining}/${game.hordeTotalZombies}`;
    document.getElementById('hordeProgressBar').style.width = `${(remaining / Math.max(1, game.hordeTotalZombies)) * 100}%`;

    // Barra de Vida do Chefe
    const activeBoss = game.zombies.find(z => z.isBoss);
    const bossHud = document.getElementById('bossHud');
    if (activeBoss) {
        bossHud.classList.remove('hidden');
        document.getElementById('bossName').textContent = activeBoss.bossName;
        document.getElementById('bossHpText').textContent = `${Math.ceil(activeBoss.hp)}/${activeBoss.maxHp}`;
        const bPct = Math.max(0, Math.min(100, (activeBoss.hp / activeBoss.maxHp) * 100));
        document.getElementById('bossHpBar').style.width = `${bPct}%`;
        document.getElementById('bossPhaseTag').classList.toggle('hidden', !activeBoss.enraged);
    } else {
        bossHud.classList.add('hidden');
    }

    // Pontuação e Abates
    document.getElementById('killsText').textContent = String(game.totalKills);
    document.getElementById('scoreText').textContent = `${game.score} PTS`;

    // Dash Bar
    const dashReady = 1 - (player.dashTimer / Math.max(0.01, player.dashCooldown));
    document.getElementById('dashBar').style.width = `${Math.max(0, Math.min(100, dashReady * 100))}%`;

    // Stats da arma
    document.getElementById('statDmg').textContent = String(player.damage);
    document.getElementById('statMulti').textContent = String(player.multishot);
    document.getElementById('statCrit').textContent = `${Math.round(player.critChance * 100)}%`;

    // Bandeja de Upgrades Majors
    if (force || Math.random() < 0.25) {
        const tray = document.getElementById('majorTray');
        const majorKeys = Object.keys(player.majors);
        tray.innerHTML = majorKeys.map(id => {
            const def = MAJOR_UPGRADES.find(m => m.id === id);
            if (!def) return '';
            return `<div title="${def.name} (Nv. ${player.majors[id]})" class="pixel-panel rounded px-1.5 py-0.5 text-[10px] flex items-center gap-1">${MajorIcons.svg(id, 'w-4 h-4')}<span class="text-amber-300 font-bold">${player.majors[id]}</span></div>`;
        }).join('');
    }
}
