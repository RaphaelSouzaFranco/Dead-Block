// =====================================================================
// TRILHA SONORA CHIPTUNE PROCEDURAL ADAPTATIVA (4 CANAIS + ANTI-DESYNC)
// =====================================================================
import { STATE_TITLE, STATE_PLAYING, STATE_UPGRADE, STATE_PAUSED, STATE_GAMEOVER } from './config.js';
import { SoundFX } from './audio.js';

// Conversão MIDI -> frequência (Hz)
function midiToFreq(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
}

// =====================================================================
// PADRÕES MUSICAIS (16 PASSOS POR COMPASSO — RÉ MENOR / RÉ FRÍGIO)
// null = silêncio | número = nota MIDI
// =====================================================================
const PATTERNS = {
    // Menu Inicial: atmosférico, noturno e tenso (92 BPM)
    title: {
        baseBpm: 92,
        sections: [
            {
                bass: [38, null, null, null, 38, null, 41, null, 45, null, null, null, 43, null, 41, null],
                arp:  [62, null, 65, null, 69, null, 65, null, 60, null, 64, null, 67, null, 64, null],
                lead: [null, null, null, null, 74, null, null, null, null, null, 72, null, 69, null, null, null],
                kick: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                snare:[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0]
            },
            {
                bass: [34, null, null, null, 34, null, 38, null, 36, null, null, null, 40, null, 37, null],
                arp:  [58, null, 62, null, 65, null, 62, null, 60, null, 64, null, 67, null, 61, null],
                lead: [null, null, null, null, 70, null, null, null, 69, null, null, null, 67, null, 65, null],
                kick: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                snare:[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0]
            }
        ]
    },

    // Combate: 4 compassos (A -> B -> A -> C) para evitar repetição monótona
    combat: {
        baseBpm: 126,
        sections: [
            // Seção A (Dm -> C)
            {
                bass: [38, null, 50, null, 38, null, 50, null, 36, null, 48, null, 36, null, 48, null],
                arp:  [62, 65, 69, 65, 62, 65, 69, 65, 60, 64, 67, 64, 60, 64, 67, 64],
                lead: [74, null, 77, null, 81, null, 77, 74, 72, null, 76, null, 79, null, 76, null],
                kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
                snare:[0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
                hat:  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1]
            },
            // Seção B (Bb -> A)
            {
                bass: [34, null, 46, null, 34, null, 46, null, 33, null, 45, null, 37, null, 45, null],
                arp:  [58, 62, 65, 62, 58, 62, 65, 62, 57, 61, 64, 61, 57, 61, 64, 69],
                lead: [70, null, 74, null, 77, null, 74, null, 73, null, 76, null, 81, null, 76, 73],
                kick: [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0],
                snare:[0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
                hat:  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0]
            },
            // Seção A2 (variação melódica)
            {
                bass: [38, null, 50, null, 41, null, 53, null, 43, null, 55, null, 41, null, 48, null],
                arp:  [62, 65, 69, 74, 65, 69, 72, 69, 67, 70, 74, 70, 65, 69, 72, 69],
                lead: [81, null, 77, 74, 77, null, 81, null, 82, null, 79, 76, 77, null, 74, null],
                kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0],
                snare:[0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
                hat:  [1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1]
            },
            // Seção C (tensão e retorno ao Dm)
            {
                bass: [34, null, 46, null, 36, null, 48, null, 33, 33, 45, null, 37, null, 40, null],
                arp:  [58, 62, 65, 69, 60, 64, 67, 72, 57, 61, 64, 69, 64, 61, 57, 61],
                lead: [77, null, 74, 70, 76, null, 72, null, 73, null, 76, 79, 81, null, 79, 76],
                kick: [1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0],
                snare:[0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1],
                hat:  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0]
            }
        ]
    },

    // Chefe: Ré Frígio agressivo (144 BPM) — mesma tônica do combate para transição suave
    boss: {
        baseBpm: 144,
        sections: [
            {
                bass: [38, 38, 50, 38, 39, 39, 51, 39, 38, 38, 50, 38, 43, 38, 39, 36],
                arp:  [62, 63, 69, 63, 62, 63, 69, 70, 62, 63, 69, 63, 67, 65, 63, 62],
                lead: [74, null, 75, null, 81, null, 75, 74, 77, null, 75, 74, 72, null, 70, null],
                kick: [1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0],
                snare:[0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
                hat:  [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1]
            },
            {
                bass: [39, 39, 51, 39, 38, 38, 50, 38, 36, 36, 48, 36, 33, 37, 40, 45],
                arp:  [63, 67, 70, 67, 62, 65, 69, 65, 60, 63, 67, 63, 61, 64, 69, 73],
                lead: [82, null, 81, 79, 77, null, 75, 74, 79, null, 75, null, 76, null, 81, 79],
                kick: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1],
                snare:[0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1],
                hat:  [1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1]
            }
        ]
    },

    // Chefe em Modo Fúria (< 50% HP): 156 BPM, camada extra de arpejos rápidos em 16 avos
    boss_enraged: {
        baseBpm: 156,
        sections: [
            {
                bass: [38, 50, 38, 50, 39, 51, 39, 51, 38, 50, 41, 53, 43, 55, 39, 51],
                arp:  [74, 75, 81, 75, 74, 75, 82, 81, 74, 77, 81, 77, 79, 77, 75, 74],
                lead: [86, 87, 86, null, 81, null, 82, 81, 77, null, 79, 81, 82, 81, 75, 74],
                kick: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0],
                snare:[0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1],
                hat:  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
            },
            {
                bass: [39, 51, 39, 51, 38, 50, 38, 50, 36, 48, 39, 51, 33, 45, 37, 49],
                arp:  [75, 79, 82, 79, 74, 77, 81, 77, 72, 75, 79, 75, 73, 76, 81, 85],
                lead: [87, null, 86, 82, 81, null, 86, 81, 84, 82, 79, null, 85, null, 81, 76],
                kick: [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1],
                snare:[0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1],
                hat:  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
            }
        ]
    }
};

export const MusicEngine = (() => {
    // Lookahead curto para manter resposta rápida e ritmo 100% cravado
    const SCHEDULER_INTERVAL_MS = 25;
    const LOOKAHEAD_SEC = 0.085;
    const BPM_GLIDE_FACTOR = 0.28;

    let timerId = null;
    let stopTimeoutId = null;
    let stopToken = 0;

    let activeMode = 'off';
    let desiredMode = 'off';
    let isMuffled = false;
    let currentHorde = 1;
    let mapProfile = { transpose: 0, bpmOffset: 0, bassWave: 'triangle' };

    let currentBpm = 126;
    let targetBpm = 126;
    let stepIndex = 0;      // 0..15 dentro do compasso
    let barIndex = 0;       // contador de compassos para alternar seções A/B/C
    let nextStepTime = 0;
    let scheduledStepsCount = 0;
    let lastScheduledStepTime = -1;

    function computeTargetBpm(mode, horde) {
        if (mode === 'title') return PATTERNS.title.baseBpm;
        const offset = mapProfile.bpmOffset || 0;
        if (mode === 'boss') return PATTERNS.boss.baseBpm + Math.min(8, Math.floor(horde / 5) * 2) + offset;
        if (mode === 'boss_enraged') return PATTERNS.boss_enraged.baseBpm + Math.min(6, Math.floor(horde / 5) * 2) + offset;
        // Combate acelera sutilmente conforme a horda avança (126 -> 142 BPM + offset do mapa)
        return PATTERNS.combat.baseBpm + Math.min(16, Math.max(0, horde - 1) * 1.5) + offset;
    }

    // --- Sintetizadores de cada canal (todos conectados em musicInput) ---
    function playSynthNote(nodes, freq, time, duration, type, volume, detune = 0) {
        const { audioCtx, musicInput } = nodes;
        try {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, time);
            if (detune) osc.detune.setValueAtTime(detune, time);

            gain.gain.setValueAtTime(0.0001, time);
            gain.gain.linearRampToValueAtTime(volume, time + 0.008);
            gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

            osc.connect(gain);
            gain.connect(musicInput);
            osc.start(time);
            osc.stop(time + duration + 0.01);
        } catch (e) {}
    }

    function playKick(nodes, time, volume) {
        const { audioCtx, musicInput } = nodes;
        try {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(145, time);
            osc.frequency.exponentialRampToValueAtTime(38, time + 0.09);

            gain.gain.setValueAtTime(volume, time);
            gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

            osc.connect(gain);
            gain.connect(musicInput);
            osc.start(time);
            osc.stop(time + 0.12);
        } catch (e) {}
    }

    function playSnare(nodes, time, volume) {
        const { audioCtx, musicInput, noiseBuffer } = nodes;
        try {
            const src = audioCtx.createBufferSource();
            src.buffer = noiseBuffer;
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1750, time);
            filter.Q.value = 0.9;

            const gain = audioCtx.createGain();
            gain.gain.setValueAtTime(volume, time);
            gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.085);

            src.connect(filter);
            filter.connect(gain);
            gain.connect(musicInput);
            src.start(time);
            src.stop(time + 0.09);
        } catch (e) {}
    }

    function playHat(nodes, time, volume) {
        const { audioCtx, musicInput, noiseBuffer } = nodes;
        try {
            const src = audioCtx.createBufferSource();
            src.buffer = noiseBuffer;
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.setValueAtTime(6500, time);

            const gain = audioCtx.createGain();
            gain.gain.setValueAtTime(volume, time);
            gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.032);

            src.connect(filter);
            filter.connect(gain);
            gain.connect(musicInput);
            src.start(time);
            src.stop(time + 0.035);
        } catch (e) {}
    }

    function scheduleStep(nodes, time) {
        // Troca quantizada na cabeça do tempo (step % 4 === 0) para impedir desync
        // em transições rápidas (ex.: boss -> boss_enraged -> combat).
        if (desiredMode !== activeMode && desiredMode !== 'off' && (stepIndex % 4 === 0 || activeMode === 'off')) {
            activeMode = desiredMode;
            // Mantém barIndex válido para o novo conjunto de seções sem quebrar o pulso
            const secLen = PATTERNS[activeMode].sections.length;
            barIndex = barIndex % secLen;
        }

        const pattern = PATTERNS[activeMode];
        if (!pattern) return;

        const section = pattern.sections[barIndex % pattern.sections.length];
        const stepDur = (60 / currentBpm) / 4; // semicolcheia (1/16)
        const s = stepIndex;
        const tr = mapProfile.transpose || 0;
        const bassWave = mapProfile.bassWave || 'triangle';

        // 1. Baixo
        const bassNote = section.bass[s];
        if (bassNote !== null) {
            const baseBassVol = activeMode === 'title' ? 0.14 : 0.16;
            const bassVol = bassWave === 'sawtooth' ? baseBassVol * 0.62 : baseBassVol;
            playSynthNote(nodes, midiToFreq(bassNote + tr), time, stepDur * 1.45, bassWave, bassVol);
        }

        // 2. Arpejo / Harmonia
        const arpNote = section.arp[s];
        if (arpNote !== null) {
            const arpVol = activeMode === 'boss_enraged' ? 0.065 : (activeMode === 'title' ? 0.045 : 0.05);
            playSynthNote(nodes, midiToFreq(arpNote + tr), time, stepDur * 0.9, 'square', arpVol);
        }

        // 3. Melodia Principal (suavizada quando abafada em Pausa/Upgrade)
        const leadNote = section.lead[s];
        if (leadNote !== null) {
            const leadVol = isMuffled ? 0.04 : (activeMode === 'title' ? 0.05 : 0.075);
            const leadDur = activeMode === 'title' ? stepDur * 3.2 : stepDur * 1.3;
            playSynthNote(nodes, midiToFreq(leadNote + tr), time, leadDur, 'square', leadVol);
        }

        // 4. Bateria (pausada quando abafado para deixar a tela de pausa/upgrade limpa)
        if (!isMuffled) {
            if (section.kick[s]) playKick(nodes, time, activeMode === 'boss_enraged' ? 0.22 : 0.19);
            if (section.snare[s]) playSnare(nodes, time, activeMode === 'boss_enraged' ? 0.11 : 0.09);
            if (section.hat[s]) playHat(nodes, time, activeMode === 'title' ? 0.018 : 0.032);
        }

        lastScheduledStepTime = time;
        scheduledStepsCount++;
    }

    function advanceClock() {
        // Interpolação suave do BPM por passo (nunca salta nem sobrepõe batidas)
        const diff = targetBpm - currentBpm;
        if (Math.abs(diff) < 0.4) {
            currentBpm = targetBpm;
        } else {
            currentBpm += diff * BPM_GLIDE_FACTOR;
        }

        const stepDuration = (60 / currentBpm) / 4;
        nextStepTime += stepDuration;

        stepIndex = (stepIndex + 1) % 16;
        if (stepIndex === 0) {
            barIndex++;
        }
    }

    function schedulerTick() {
        const nodes = SoundFX.getAudioNodes();
        if (!nodes || !nodes.audioCtx) return;

        const now = nodes.audioCtx.currentTime;
        if (desiredMode === 'off' && activeMode === 'off') return;

        // Proteção contra aba em segundo plano: ressincroniza para frente sem rajada acumulada
        if (nextStepTime < now - 0.18) {
            nextStepTime = now + 0.02;
        }

        while (nextStepTime < now + LOOKAHEAD_SEC) {
            scheduleStep(nodes, nextStepTime);
            advanceClock();
        }
    }

    function ensureSchedulerRunning(audioCtx) {
        if (timerId !== null) return;
        nextStepTime = Math.max(nextStepTime, audioCtx.currentTime + 0.04);
        timerId = setInterval(schedulerTick, SCHEDULER_INTERVAL_MS);
    }

    function stopScheduler() {
        if (timerId !== null) {
            clearInterval(timerId);
            timerId = null;
        }
        activeMode = 'off';
        stepIndex = 0;
        barIndex = 0;
    }

    function cancelPendingStop() {
        stopToken++;
        if (stopTimeoutId !== null) {
            clearTimeout(stopTimeoutId);
            stopTimeoutId = null;
        }
    }

    function setMode(mode, { horde = currentHorde, immediate = false } = {}) {
        currentHorde = Math.max(1, horde || 1);

        if (mode === 'off') {
            desiredMode = 'off';
            if (activeMode === 'off' && timerId === null) return;

            const token = ++stopToken;
            SoundFX.setMusicStateGain(0.0001, 0.06);
            if (stopTimeoutId !== null) clearTimeout(stopTimeoutId);
            stopTimeoutId = setTimeout(() => {
                if (token !== stopToken) return;
                stopTimeoutId = null;
                stopScheduler();
            }, 220);
            return;
        }

        if (!PATTERNS[mode]) return;

        // Cancela qualquer fade-out anterior (ex.: jogador clicou "Jogar Novamente" rápido)
        cancelPendingStop();

        desiredMode = mode;
        targetBpm = computeTargetBpm(mode, currentHorde);

        const nodes = SoundFX.getAudioNodes();
        if (!nodes || !nodes.audioCtx) return;

        if (activeMode === 'off' || immediate) {
            activeMode = mode;
            currentBpm = targetBpm;
            if (timerId === null) {
                stepIndex = 0;
                barIndex = 0;
                nextStepTime = nodes.audioCtx.currentTime + 0.04;
            }
        }

        SoundFX.setMusicStateGain(isMuffled ? 0.65 : 1.0, 0.08);
        ensureSchedulerRunning(nodes.audioCtx);
    }

    function setMuffled(muffled) {
        const next = Boolean(muffled);
        if (next === isMuffled) return;
        isMuffled = next;
        SoundFX.setMusicMuffled(isMuffled);
        if (desiredMode !== 'off') {
            SoundFX.setMusicStateGain(isMuffled ? 0.65 : 1.0, 0.08);
        }
    }

    function setMapProfile(profile) {
        if (!profile) return;
        const nextTr = profile.transpose || 0;
        const nextOff = profile.bpmOffset || 0;
        const nextWave = profile.bassWave || 'triangle';
        if (mapProfile.transpose === nextTr && mapProfile.bpmOffset === nextOff && mapProfile.bassWave === nextWave) {
            return;
        }
        mapProfile = { transpose: nextTr, bpmOffset: nextOff, bassWave: nextWave };
        if (desiredMode !== 'off') {
            targetBpm = computeTargetBpm(desiredMode, currentHorde);
        }
    }

    function syncFromGameState(gameState, horde, activeBoss = null, musicProfile = null) {
        if (musicProfile) {
            setMapProfile(musicProfile);
        }
        if (gameState === STATE_GAMEOVER) {
            setMuffled(false);
            setMode('off', { horde });
            return;
        }

        if (gameState === STATE_TITLE) {
            setMuffled(false);
            setMode('title', { horde: 1 });
            return;
        }

        if (gameState === STATE_PAUSED) {
            setMuffled(true);
            // Mantém o tema atual (combate ou chefe) no mesmo compasso, apenas abafado
            if (activeMode === 'off') {
                setMode('combat', { horde });
            }
            return;
        }

        if (gameState === STATE_UPGRADE) {
            setMuffled(true);
            // Horda/chefe concluído: transita suavemente para tema base abafado na próxima batida
            setMode('combat', { horde });
            return;
        }

        if (gameState === STATE_PLAYING) {
            setMuffled(false);
            if (activeBoss) {
                setMode(activeBoss.enraged ? 'boss_enraged' : 'boss', { horde });
            } else {
                setMode('combat', { horde });
            }
        }
    }

    function getDebugState() {
        return {
            running: timerId !== null,
            activeMode,
            desiredMode,
            isMuffled,
            currentBpm,
            targetBpm,
            stepIndex,
            barIndex,
            nextStepTime,
            scheduledStepsCount,
            lastScheduledStepTime,
            mapProfile: { ...mapProfile }
        };
    }

    return {
        setMode,
        setMuffled,
        setMapProfile,
        syncFromGameState,
        schedulerTick,
        stopImmediate() {
            cancelPendingStop();
            desiredMode = 'off';
            stopScheduler();
            SoundFX.setMusicStateGain(0.0001, 0.01);
        },
        getDebugState
    };
})();
