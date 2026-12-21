// =====================================================================
// MOTOR DE ÁUDIO RETRÔ 8-BIT / 16-BIT + MIXER SEPARADO (WEB AUDIO API)
// =====================================================================

const AUDIO_SETTINGS_KEY = 'deadblock_audio_settings';

function clamp01(v) {
    return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
}

function loadAudioSettings() {
    const defaults = {
        sfxVolume: 0.85,
        musicVolume: 0.55,
        sfxMuted: false,
        musicMuted: false
    };
    try {
        const raw = localStorage.getItem(AUDIO_SETTINGS_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return defaults;
        return {
            sfxVolume: clamp01(parsed.sfxVolume ?? defaults.sfxVolume),
            musicVolume: clamp01(parsed.musicVolume ?? defaults.musicVolume),
            sfxMuted: Boolean(parsed.sfxMuted),
            musicMuted: Boolean(parsed.musicMuted)
        };
    } catch (e) {
        return defaults;
    }
}

export const SoundFX = (() => {
    let audioCtx = null;
    let masterGain = null;
    let sfxGain = null;
    let musicGain = null;
    let musicStateGain = null;
    let musicFilter = null;
    let sharedNoiseBuffer = null;

    const settings = loadAudioSettings();

    function saveSettings() {
        try {
            localStorage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(settings));
        } catch (e) {}
    }

    function applyGainLevels() {
        if (!audioCtx) return;
        const now = audioCtx.currentTime;
        const targetSfx = settings.sfxMuted ? 0 : settings.sfxVolume;
        const targetMusic = settings.musicMuted ? 0 : settings.musicVolume;
        try {
            sfxGain.gain.setTargetAtTime(targetSfx, now, 0.015);
            musicGain.gain.setTargetAtTime(targetMusic, now, 0.025);
        } catch (e) {
            sfxGain.gain.value = targetSfx;
            musicGain.gain.value = targetMusic;
        }
    }

    function ensureNoiseBuffer() {
        if (!audioCtx || sharedNoiseBuffer) return sharedNoiseBuffer;
        const len = Math.max(1, Math.floor(audioCtx.sampleRate * 1.0));
        const buffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        sharedNoiseBuffer = buffer;
        return sharedNoiseBuffer;
    }

    function init() {
        try {
            if (!audioCtx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (!AC) return null;
                audioCtx = new AC();

                masterGain = audioCtx.createGain();
                masterGain.gain.value = 1.0;
                masterGain.connect(audioCtx.destination);

                // Barramento de Efeitos Sonoros (SFX)
                sfxGain = audioCtx.createGain();
                sfxGain.gain.value = settings.sfxMuted ? 0 : settings.sfxVolume;
                sfxGain.connect(masterGain);

                // Barramento de Música: musicFilter -> musicStateGain -> musicGain -> masterGain
                musicFilter = audioCtx.createBiquadFilter();
                musicFilter.type = 'lowpass';
                musicFilter.frequency.value = 16000;
                musicFilter.Q.value = 0.8;

                musicStateGain = audioCtx.createGain();
                musicStateGain.gain.value = 1.0;

                musicGain = audioCtx.createGain();
                musicGain.gain.value = settings.musicMuted ? 0 : settings.musicVolume;

                musicFilter.connect(musicStateGain);
                musicStateGain.connect(musicGain);
                musicGain.connect(masterGain);

                ensureNoiseBuffer();
            }
            if (audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
        } catch (e) {}
        return audioCtx;
    }

    function getAudioNodes() {
        if (!audioCtx) init();
        if (!audioCtx) return null;
        return {
            audioCtx,
            musicInput: musicFilter,
            musicFilter,
            musicStateGain,
            noiseBuffer: ensureNoiseBuffer()
        };
    }

    function getSettings() {
        return { ...settings };
    }

    function setSfxVolume(vol) {
        settings.sfxVolume = clamp01(vol);
        if (settings.sfxVolume > 0 && settings.sfxMuted) {
            settings.sfxMuted = false;
        }
        saveSettings();
        applyGainLevels();
        return getSettings();
    }

    function setMusicVolume(vol) {
        settings.musicVolume = clamp01(vol);
        if (settings.musicVolume > 0 && settings.musicMuted) {
            settings.musicMuted = false;
        }
        saveSettings();
        applyGainLevels();
        return getSettings();
    }

    function toggleSfxMute() {
        settings.sfxMuted = !settings.sfxMuted;
        saveSettings();
        applyGainLevels();
        return settings.sfxMuted;
    }

    function toggleMusicMute() {
        settings.musicMuted = !settings.musicMuted;
        saveSettings();
        applyGainLevels();
        return settings.musicMuted;
    }

    function setMusicMuffled(muffled) {
        if (!audioCtx || !musicFilter || !musicStateGain) return;
        const now = audioCtx.currentTime;
        const targetFreq = muffled ? 620 : 16000;
        try {
            musicFilter.frequency.setTargetAtTime(targetFreq, now, 0.08);
        } catch (e) {
            musicFilter.frequency.value = targetFreq;
        }
    }

    function setMusicStateGain(level, timeConstant = 0.08) {
        if (!audioCtx || !musicStateGain) return;
        const now = audioCtx.currentTime;
        const safeLevel = Math.max(0.0001, clamp01(level));
        try {
            musicStateGain.gain.setTargetAtTime(safeLevel, now, timeConstant);
        } catch (e) {
            musicStateGain.gain.value = safeLevel;
        }
    }

    function tone(type, startFreq, endFreq, duration, vol = 0.08, delay = 0) {
        if (settings.sfxMuted || settings.sfxVolume <= 0 || !audioCtx || !sfxGain) return;
        try {
            const now = audioCtx.currentTime + delay;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(startFreq, now);
            if (endFreq !== startFreq) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
            }
            gain.gain.setValueAtTime(vol, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
            osc.connect(gain);
            gain.connect(sfxGain);
            osc.start(now);
            osc.stop(now + duration);
        } catch (e) {}
    }

    function noise(duration, vol = 0.08, filterFreq = 900) {
        if (settings.sfxMuted || settings.sfxVolume <= 0 || !audioCtx || !sfxGain) return;
        try {
            const src = audioCtx.createBufferSource();
            src.buffer = ensureNoiseBuffer();
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = filterFreq;
            const gain = audioCtx.createGain();
            const now = audioCtx.currentTime;
            gain.gain.setValueAtTime(vol, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
            src.connect(filter);
            filter.connect(gain);
            gain.connect(sfxGain);
            src.start(now);
            src.stop(now + duration);
        } catch (e) {}
    }

    return {
        init,
        getAudioNodes,
        getSettings,
        setSfxVolume,
        setMusicVolume,
        toggleMute: toggleSfxMute,
        toggleSfxMute,
        toggleMusicMute,
        setMusicMuffled,
        setMusicStateGain,
        shoot(isFire, isExplosive) {
            if (isExplosive) {
                tone('sawtooth', 190, 55, 0.14, 0.11);
                noise(0.11, 0.1, 750);
            } else if (isFire) {
                tone('square', 460, 140, 0.09, 0.07);
                noise(0.07, 0.06, 1600);
            } else {
                tone('square', 520, 150, 0.07, 0.06);
                noise(0.04, 0.04, 1800);
            }
        },
        droneShoot() {
            tone('triangle', 880, 420, 0.06, 0.04);
        },
        zombieHit(isCrit) {
            tone('triangle', isCrit ? 620 : 280, 110, 0.06, isCrit ? 0.08 : 0.05);
        },
        zombieDie() {
            tone('sawtooth', 180, 45, 0.16, 0.07);
            noise(0.09, 0.06, 650);
        },
        playerHurt(blocked) {
            if (blocked) {
                tone('sine', 640, 920, 0.1, 0.08);
            } else {
                tone('sawtooth', 160, 50, 0.2, 0.12);
                noise(0.12, 0.09, 500);
            }
        },
        pickup(kind) {
            if (kind === 'shield') {
                tone('sine', 440, 660, 0.08, 0.08, 0);
                tone('sine', 660, 990, 0.12, 0.08, 0.06);
            } else if (kind === 'fire') {
                tone('square', 330, 520, 0.08, 0.07, 0);
                tone('square', 520, 740, 0.1, 0.07, 0.06);
            } else {
                tone('triangle', 520, 880, 0.1, 0.08, 0);
            }
        },
        dash() {
            tone('sine', 300, 680, 0.11, 0.07);
            noise(0.08, 0.04, 1400);
        },
        explosion() {
            tone('sawtooth', 120, 28, 0.3, 0.13);
            noise(0.26, 0.14, 520);
        },
        hordeClear() {
            tone('square', 440, 440, 0.09, 0.07, 0);
            tone('square', 554, 554, 0.09, 0.07, 0.09);
            tone('square', 659, 659, 0.12, 0.07, 0.18);
            tone('square', 880, 880, 0.22, 0.08, 0.28);
        },
        selectMajor() {
            tone('triangle', 523, 784, 0.1, 0.09, 0);
            tone('triangle', 784, 1046, 0.18, 0.09, 0.08);
        },
        gameOver() {
            tone('sawtooth', 300, 220, 0.22, 0.1, 0);
            tone('sawtooth', 220, 140, 0.26, 0.1, 0.2);
            tone('sawtooth', 140, 60, 0.45, 0.11, 0.42);
        },
        bossSpawn() {
            tone('sawtooth', 110, 55, 0.35, 0.12, 0);
            tone('square', 146, 73, 0.4, 0.1, 0.18);
            noise(0.35, 0.1, 420);
        },
        bossRoar() {
            tone('sawtooth', 150, 48, 0.38, 0.12, 0);
            noise(0.28, 0.11, 520);
        },
        bossSlam() {
            tone('sawtooth', 95, 30, 0.32, 0.14, 0);
            noise(0.25, 0.15, 420);
        },
        bossShoot() {
            tone('square', 280, 95, 0.12, 0.08, 0);
        },
        bossDie() {
            tone('sawtooth', 180, 35, 0.5, 0.14, 0);
            noise(0.45, 0.16, 620);
            tone('square', 523, 659, 0.12, 0.08, 0.25);
            tone('square', 659, 1046, 0.24, 0.09, 0.38);
        },
        achievement() {
            tone('triangle', 523, 523, 0.08, 0.09, 0);
            tone('triangle', 659, 659, 0.08, 0.09, 0.07);
            tone('triangle', 784, 784, 0.09, 0.09, 0.14);
            tone('triangle', 1046, 1046, 0.22, 0.1, 0.22);
        }
    };
})();
