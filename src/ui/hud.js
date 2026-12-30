// =====================================================================
// HUD, BANNER DE HORDA, CONQUISTAS E MODAIS (UPGRADES, PAUSA, GAME OVER)
// =====================================================================
import { STATE_PLAYING, STATE_UPGRADE, STATE_PAUSED, STATE_GAMEOVER } from '../core/config.js';
import { game, saveRecords, spawnFloatingText } from '../core/state.js';
import { SoundFX } from '../core/audio.js';
import { MajorIcons } from '../assets/sprites.js';
import { MAJOR_UPGRADES, BONUS_MAJOR_UPGRADES } from '../data/upgrades.js';
import { ACHIEVEMENTS, evaluateAchievements } from '../data/achievements.js';
import { MAPS, isMapUnlocked } from '../data/maps.js';

let onNextHordeCallback = null;
let onSelectMapCallback = null;

export function setOnNextHorde(cb) {
    onNextHordeCallback = cb;
}

export function setOnSelectMap(cb) {
    onSelectMapCallback = cb;
}

function formatDuration(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getAchievementContext() {
    return {
        mapId: game.selectedMapId,
        horde: game.horde,
        score: game.score,
        totalKills: game.totalKills,
        stats: game.stats
    };
}

function getUnlockedCount() {
    return ACHIEVEMENTS.filter(a => Boolean(game.unlockedAchievements[a.id])).length;
}

export function updateTitleAchievementsCount() {
    const count = getUnlockedCount();
    const el = document.getElementById('titleAchCount');
    if (el) el.textContent = `${count}/${ACHIEVEMENTS.length}`;
}

export function syncAudioUI() {
    const { sfxVolume, musicVolume, sfxMuted, musicMuted } = SoundFX.getSettings();
    const sfxPct = sfxMuted ? 0 : Math.round(sfxVolume * 100);
    const musicPct = musicMuted ? 0 : Math.round(musicVolume * 100);

    const sfxIcon = (sfxMuted || sfxVolume <= 0) ? '🔇' : '🔊';
    const musicIcon = (musicMuted || musicVolume <= 0) ? '🎵✕' : '🎵';
    const musicDim = (musicMuted || musicVolume <= 0);

    for (const id of ['btnMute', 'btnTitleSfxMute']) {
        const btn = document.getElementById(id);
        if (btn) btn.textContent = sfxIcon;
    }
    for (const id of ['btnMusicMute', 'btnTitleMusicMute']) {
        const btn = document.getElementById(id);
        if (btn) {
            btn.textContent = musicIcon;
            btn.classList.toggle('opacity-50', musicDim);
        }
    }

    const musicSlider = /** @type {HTMLInputElement | null} */ (document.getElementById('musicVolSlider'));
    const musicLabel = document.getElementById('musicVolLabel');
    if (musicSlider) musicSlider.value = String(musicPct);
    if (musicLabel) musicLabel.textContent = musicDim ? 'MUDO' : `${musicPct}%`;

    const sfxSlider = /** @type {HTMLInputElement | null} */ (document.getElementById('sfxVolSlider'));
    const sfxLabel = document.getElementById('sfxVolLabel');
    if (sfxSlider) sfxSlider.value = String(sfxPct);
    if (sfxLabel) sfxLabel.textContent = (sfxMuted || sfxVolume <= 0) ? 'MUDO' : `${sfxPct}%`;
}

export function renderMapSelector() {
    const container = document.getElementById('mapSelector');
    if (!container) return;

    // Garante que o mapa selecionado esteja desbloqueado
    const selectedDef = MAPS.find(m => m.id === game.selectedMapId) || MAPS[0];
    if (!isMapUnlocked(selectedDef, game.mapRecords, game.bestHorde)) {
        game.selectedMapId = MAPS[0].id;
    }

    container.innerHTML = '';

    for (const m of MAPS) {
        const unlocked = isMapUnlocked(m, game.mapRecords, game.bestHorde);
        const isSelected = unlocked && game.selectedMapId === m.id;
        const rec = game.mapRecords[m.id] || { bestHorde: 0, bestScore: 0 };

        const badgeClass = m.accent === 'rose'
            ? 'bg-rose-950/90 text-rose-300 border-rose-500/80'
            : m.accent === 'amber'
                ? 'bg-amber-950/90 text-amber-300 border-amber-500/80'
                : 'bg-emerald-950/90 text-emerald-300 border-emerald-500/80';

        const card = document.createElement('button');
        card.type = 'button';
        card.disabled = !unlocked;
        card.className = `map-card rounded-lg p-2.5 text-left flex flex-col justify-between gap-1.5 ${isSelected ? 'selected' : ''} ${unlocked ? '' : 'locked'}`;
        card.innerHTML = `
            <div>
                <div class="flex items-center justify-between gap-1 mb-1">
                    <span class="px-1.5 py-0.5 text-[9px] font-bold border rounded ${badgeClass}">${m.difficultyLabel}</span>
                    <span class="text-[9px] text-amber-300 font-bold">${m.scoreMult.toFixed(m.scoreMult % 1 === 0 ? 1 : 2)}× PTS</span>
                </div>
                <div class="font-pixel text-[10px] sm:text-[11px] text-white leading-snug">${m.name}</div>
                <div class="text-[10px] text-slate-300 mt-1 leading-snug">${m.summary}</div>
            </div>
            <div class="pt-1.5 mt-1 border-t border-slate-700/70 flex items-center justify-between gap-1 text-[9px]">
                ${unlocked
                    ? `<span class="text-slate-400">${rec.bestHorde > 0 ? `REC: H${rec.bestHorde} • ${rec.bestScore}` : m.hazardSummary}</span>
                       <span class="${isSelected ? 'text-amber-300 font-bold' : 'text-slate-500'}">${isSelected ? '★ ATIVO' : 'SELECIONAR'}</span>`
                    : `<span class="text-rose-300 font-bold">🔒 ${m.unlockReq.label}</span>`
                }
            </div>
        `;
        if (unlocked) {
            card.addEventListener('click', () => {
                if (onSelectMapCallback) onSelectMapCallback(m.id);
            });
        }
        container.appendChild(card);
    }
}

export function initHighScoreBanner() {
    if (game.bestScore > 0 || game.bestHorde > 0) {
        document.getElementById('highScoreBanner').classList.remove('hidden');
        document.getElementById('bestHordeText').textContent = String(game.bestHorde);
        document.getElementById('bestScoreText').textContent = String(game.bestScore);
    }
    updateTitleAchievementsCount();
    renderMapSelector();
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

export function checkAndNotifyAchievements({ playSound = true } = {}) {
    const newlyUnlocked = evaluateAchievements(getAchievementContext(), game.unlockedAchievements);
    if (newlyUnlocked.length === 0) return newlyUnlocked;

    for (const ach of newlyUnlocked) {
        if (!game.runUnlockedAchievements.includes(ach.id)) {
            game.runUnlockedAchievements.push(ach.id);
        }
        game.achievementQueue.push(ach);
    }

    if (playSound) {
        SoundFX.achievement();
    }
    updateTitleAchievementsCount();
    return newlyUnlocked;
}

export function notifyNewlyUnlockedMaps(maps) {
    if (!maps || maps.length === 0) return;
    for (const m of maps) {
        game.achievementQueue.push({
            header: 'NOVO MAPA DESBLOQUEADO!',
            icon: '🗺️',
            name: `${m.name} (${m.difficultyLabel})`,
            desc: m.summary
        });
    }
    SoundFX.achievement();
    renderMapSelector();
}

export function updateAchievementToast(dt) {
    const toastEl = document.getElementById('achievementToast');
    if (!toastEl) return;

    if (game.achievementToastTimer > 0) {
        game.achievementToastTimer -= dt;
        if (game.achievementToastTimer <= 0) {
            toastEl.classList.add('hidden');
        }
        return;
    }

    if (game.achievementQueue.length > 0) {
        const next = game.achievementQueue.shift();
        const headerEl = document.getElementById('achToastHeader');
        if (headerEl) headerEl.textContent = next.header || 'CONQUISTA DESBLOQUEADA!';
        document.getElementById('achToastIcon').textContent = next.icon;
        document.getElementById('achToastTitle').textContent = next.name;
        document.getElementById('achToastDesc').textContent = next.desc;
        toastEl.classList.remove('hidden');
        game.achievementToastTimer = 3.1;
    }
}

export function renderAchievementsTable(containerEl, { showRunProgress = false } = {}) {
    const ctx = getAchievementContext();
    const runSet = new Set(game.runUnlockedAchievements);

    const rowsHtml = ACHIEVEMENTS.map((ach) => {
        const isUnlocked = Boolean(game.unlockedAchievements[ach.id]);
        const isNewThisRun = runSet.has(ach.id);
        const rarityClass = ach.rarity === 'epico'
            ? 'bg-purple-950/90 text-purple-200 border-purple-400/70'
            : ach.rarity === 'raro'
                ? 'bg-sky-950/90 text-sky-200 border-sky-400/70'
                : 'bg-slate-800 text-slate-300 border-slate-500/70';

        let statusHtml = '';
        if (isNewThisRun) {
            statusHtml = '<span class="inline-block px-2 py-0.5 text-[9px] font-bold rounded bg-amber-500/20 border border-amber-400 text-amber-300">★ NOVA!</span>';
        } else if (isUnlocked) {
            statusHtml = '<span class="inline-block px-2 py-0.5 text-[9px] font-bold rounded bg-emerald-500/20 border border-emerald-400 text-emerald-300">✓ DESBLOQ.</span>';
        } else if (showRunProgress && ach.progress) {
            const prog = ach.progress(ctx);
            const suffix = prog.suffix || '';
            statusHtml = `<span class="inline-block px-2 py-0.5 text-[9px] rounded bg-slate-900 border border-slate-700 text-slate-400">${prog.cur}${suffix}/${prog.max}${suffix}</span>`;
        } else {
            statusHtml = '<span class="inline-block px-2 py-0.5 text-[9px] rounded bg-slate-900 border border-slate-700 text-slate-500">🔒 BLOQ.</span>';
        }

        const rowTone = isNewThisRun
            ? 'bg-amber-950/25 border-b border-amber-500/30'
            : isUnlocked
                ? 'bg-slate-900/70 border-b border-slate-800'
                : 'bg-slate-950/50 border-b border-slate-800/80 opacity-65';

        return `
            <tr class="${rowTone}">
                <td class="py-2 px-2.5 align-middle">
                    <div class="flex items-center gap-2.5">
                        <span class="text-lg sm:text-xl shrink-0 ${isUnlocked ? '' : 'grayscale'}">${ach.icon}</span>
                        <div class="min-w-0">
                            <div class="text-[11px] sm:text-xs font-bold ${isUnlocked ? 'text-white' : 'text-slate-400'}">${ach.name}</div>
                            <div class="text-[10px] text-slate-400 leading-snug">${ach.desc}</div>
                        </div>
                    </div>
                </td>
                <td class="py-2 px-2 align-middle text-center whitespace-nowrap hidden sm:table-cell">
                    <span class="px-1.5 py-0.5 text-[9px] font-bold border rounded ${rarityClass}">${ach.rarityLabel}</span>
                </td>
                <td class="py-2 px-2.5 align-middle text-right whitespace-nowrap">
                    ${statusHtml}
                </td>
            </tr>
        `;
    }).join('');

    containerEl.innerHTML = `
        <table class="w-full border-collapse text-left">
            <thead class="sticky top-0 bg-slate-900/95 border-b border-slate-700 text-[9px] sm:text-[10px] text-slate-400">
                <tr>
                    <th class="py-2 px-2.5 font-bold">CONQUISTA</th>
                    <th class="py-2 px-2 font-bold text-center hidden sm:table-cell">RARIDADE</th>
                    <th class="py-2 px-2.5 font-bold text-right">STATUS</th>
                </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
        </table>
    `;
}

export function openAchievementsModal() {
    const unlocked = getUnlockedCount();
    const total = ACHIEVEMENTS.length;
    const pct = Math.round((unlocked / Math.max(1, total)) * 100);

    document.getElementById('achModalProgressText').textContent = `${unlocked}/${total} (${pct}%)`;
    document.getElementById('achModalProgressBar').style.width = `${pct}%`;
    renderAchievementsTable(document.getElementById('achModalTableWrap'), { showRunProgress: false });
    document.getElementById('achievementsModal').classList.remove('hidden');
}

export function closeAchievementsModal() {
    document.getElementById('achievementsModal').classList.add('hidden');
}

export function setGameOverTab(tabName) {
    const isStats = tabName !== 'achievements';
    document.getElementById('goStatsPanel').classList.toggle('hidden', !isStats);
    document.getElementById('goAchievementsPanel').classList.toggle('hidden', isStats);
    document.getElementById('tabGoStats').classList.toggle('active', isStats);
    document.getElementById('tabGoAchievements').classList.toggle('active', !isStats);
}

export function openMajorUpgradeModal() {
    const player = game.player;
    game.gameState = STATE_UPGRADE;
    SoundFX.hordeClear();

    game.stats.hordesCleared++;
    if (!game.stats.tookDamageThisHorde) {
        game.stats.flawlessHordes++;
    }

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

    const bonusPts = Math.round((isBossHorde ? game.horde * 250 : game.horde * 150) * (game.currentMap ? game.currentMap.scoreMult : 1));
    document.getElementById('upgradeClearedLabel').textContent = isBossHorde
        ? `☠ CHEFE DA HORDA ${game.horde} DERROTADO! (+${bonusPts} PTS)`
        : `HORDA ${game.horde} ELIMINADA! (+${bonusPts} PTS)`;
    game.score += bonusPts;

    checkAndNotifyAchievements();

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
    const stats = game.stats;
    const map = game.currentMap;
    game.gameState = STATE_GAMEOVER;
    SoundFX.gameOver();
    saveRecords();

    // Avaliação final das conquistas da partida
    checkAndNotifyAchievements({ playSound: false });

    const mapBadge = document.getElementById('goMapBadge');
    if (mapBadge && map) {
        const colorCls = map.accent === 'rose'
            ? 'bg-rose-950/80 border-rose-500/70 text-rose-300'
            : map.accent === 'amber'
                ? 'bg-amber-950/80 border-amber-500/70 text-amber-300'
                : 'bg-emerald-950/80 border-emerald-500/70 text-emerald-300';
        mapBadge.className = `inline-block mt-1.5 px-2.5 py-0.5 text-[10px] font-bold border rounded ${colorCls}`;
        mapBadge.textContent = `${map.difficultyLabel} • ${map.name.toUpperCase()} (${map.scoreMult}× PTS)`;
    }

    const unlockedBanner = document.getElementById('goUnlockedMapBanner');
    if (unlockedBanner) {
        if (game.runUnlockedMaps.length > 0) {
            const labels = game.runUnlockedMaps
                .map(id => MAPS.find(m => m.id === id))
                .filter(Boolean)
                .map(m => `<b>${m.name} (${m.difficultyLabel})</b>`)
                .join(', ');
            unlockedBanner.innerHTML = `🗺️ <b>NOVO MAPA DESBLOQUEADO!</b> Agora disponível no Menu Inicial: ${labels}`;
            unlockedBanner.classList.remove('hidden');
        } else {
            unlockedBanner.classList.add('hidden');
            unlockedBanner.innerHTML = '';
        }
    }

    const mapRec = game.mapRecords[game.selectedMapId] || { bestScore: game.bestScore };
    document.getElementById('goHorde').textContent = String(game.horde);
    document.getElementById('goKills').textContent = String(game.totalKills);
    document.getElementById('goScore').textContent = `${game.score} PTS`;
    document.getElementById('goBest').textContent = `${mapRec.bestScore} PTS`;

    // Faixa de novas conquistas desbloqueadas nesta run
    const newBanner = document.getElementById('goNewAchievementsBanner');
    if (game.runUnlockedAchievements.length > 0) {
        const itemsHtml = game.runUnlockedAchievements.map(id => {
            const ach = ACHIEVEMENTS.find(a => a.id === id);
            return ach
                ? `<span class="inline-flex items-center gap-1 bg-amber-900/60 border border-amber-400/70 rounded px-2 py-0.5 text-[10px] text-amber-100"><span>${ach.icon}</span><span>${ach.name}</span></span>`
                : '';
        }).join('');
        newBanner.innerHTML = `<div class="text-amber-300 text-[10px] font-bold mb-1.5">★ CONQUISTAS DESBLOQUEADAS NESTA PARTIDA (${game.runUnlockedAchievements.length}):</div><div class="flex flex-wrap gap-1.5">${itemsHtml}</div>`;
        newBanner.classList.remove('hidden');
    } else {
        newBanner.classList.add('hidden');
        newBanner.innerHTML = '';
    }

    // Estatísticas detalhadas de combate
    const accuracy = stats.shotsFired > 0 ? Math.round((stats.shotsHit / stats.shotsFired) * 100) : 0;
    const statCards = [
        { label: 'TEMPO VIVO', value: formatDuration(stats.timeSurvived), sub: `${stats.hordesCleared} hordas limpas`, color: 'text-sky-300' },
        { label: 'PRECISÃO', value: `${accuracy}%`, sub: `${stats.shotsHit}/${stats.shotsFired} tiros`, color: 'text-amber-300' },
        { label: 'DANO CAUSADO', value: String(Math.round(stats.damageDealt)), sub: `Máx: ${stats.maxHit} (${stats.crits} crít.)`, color: 'text-orange-300' },
        { label: 'DANO SOFRIDO', value: String(Math.round(stats.damageTaken)), sub: `Escudo: ${Math.round(stats.damageBlocked)}`, color: 'text-rose-300' },
        { label: 'DASHES USADOS', value: String(stats.dashesUsed), sub: 'Evasões táticas', color: 'text-cyan-300' },
        { label: 'SUPRIMENTOS', value: String(stats.pickupsCollected), sub: 'Minors coletados', color: 'text-emerald-300' },
        { label: 'HORDAS S/ DANO', value: String(stats.flawlessHordes), sub: 'Ondas perfeitas', color: 'text-purple-300' },
        { label: 'CHEFES ABATIDOS', value: String(stats.bossesKilled), sub: 'Encontros épicos', color: 'text-yellow-300' }
    ];

    document.getElementById('goDetailedStats').innerHTML = statCards.map(card => `
        <div class="bg-slate-900/90 border border-slate-700 rounded-lg p-2">
            <div class="text-[9px] text-slate-400">${card.label}</div>
            <div class="font-pixel text-xs sm:text-sm ${card.color} mt-1">${card.value}</div>
            <div class="text-[9px] text-slate-500 mt-0.5 truncate">${card.sub}</div>
        </div>
    `).join('');

    // Abates detalhados por tipo de inimigo
    const kb = stats.killsByType;
    const enemyRows = [
        { label: 'Andarilhos', count: kb.walker, color: 'text-lime-400' },
        { label: 'Corredores', count: kb.runner, color: 'text-rose-300' },
        { label: 'Tóxicos', count: kb.toxic, color: 'text-emerald-400' },
        { label: 'Brutamontes', count: kb.brute, color: 'text-slate-200' },
        { label: 'Chefes', count: kb.boss, color: 'text-amber-300' }
    ];
    document.getElementById('goKillsByType').innerHTML =
        '<div class="text-emerald-400 text-[10px] font-bold mb-1.5">ABATES POR INIMIGO:</div>' +
        '<div class="grid grid-cols-3 sm:grid-cols-5 gap-1.5">' +
        enemyRows.map(r => `
            <div class="bg-slate-950/70 border border-slate-800 rounded px-2 py-1 flex items-center justify-between gap-1">
                <span class="text-[10px] text-slate-400 truncate">${r.label}</span>
                <span class="font-bold text-[11px] ${r.color}">${r.count}</span>
            </div>
        `).join('') + '</div>';

    // Upgrades Majors coletados
    const listEl = document.getElementById('goUpgradesList');
    const mKeys = Object.keys(player.majors);
    if (mKeys.length === 0) {
        listEl.innerHTML = '<span class="text-slate-500">Nenhum upgrade major coletado nesta partida.</span>';
    } else {
        listEl.innerHTML = '<div class="text-amber-400 text-[10px] font-bold mb-1.5">UPGRADES MAJORS ATIVOS:</div><div class="flex flex-wrap gap-1.5">' +
            mKeys.map(id => {
                const def = MAJOR_UPGRADES.find(m => m.id === id);
                return def ? `<span class="inline-flex items-center gap-1 bg-slate-800/80 border border-slate-700 rounded px-1.5 py-0.5 text-[10px]">${MajorIcons.svg(id, 'w-4 h-4')}<span>${def.name} (Nv.${player.majors[id]})</span></span>` : '';
            }).join('') + '</div>';
    }

    // Tabela de conquistas no modal de Game Over
    const unlockedCount = getUnlockedCount();
    const totalCount = ACHIEVEMENTS.length;
    const pct = Math.round((unlockedCount / Math.max(1, totalCount)) * 100);
    document.getElementById('goAchTabCount').textContent = `${unlockedCount}/${totalCount}`;
    document.getElementById('goAchProgressText').textContent = `${unlockedCount}/${totalCount} (${pct}%)`;
    document.getElementById('goAchProgressBar').style.width = `${pct}%`;
    renderAchievementsTable(document.getElementById('goAchievementsTable'), { showRunProgress: true });

    setGameOverTab('stats');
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

    // Horda, Mapa e Progresso
    const mapBadge = document.getElementById('hudMapBadge');
    if (mapBadge && game.currentMap) {
        const badgeCol = game.currentMap.accent === 'rose'
            ? 'text-rose-400'
            : game.currentMap.accent === 'amber'
                ? 'text-amber-300'
                : 'text-emerald-400';
        mapBadge.className = `text-[8px] sm:text-[9px] font-bold tracking-wider mb-0.5 ${badgeCol}`;
        mapBadge.textContent = `${game.currentMap.difficultyLabel} • ${game.currentMap.shortName}`;
    }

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
