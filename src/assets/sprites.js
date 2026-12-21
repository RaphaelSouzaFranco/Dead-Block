// =====================================================================
// GERADOR PROCEDURAL DE SPRITES PIXEL ART (ESTILO CLÁSSICO)
// =====================================================================

export const Sprites = (() => {
    function bakeSprite(rows, palette) {
        const h = rows.length;
        const w = rows[0].length;
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const g = c.getContext('2d');
        for (let y = 0; y < h; y++) {
            const row = rows[y];
            for (let x = 0; x < w; x++) {
                const ch = row[x];
                if (ch !== '.' && palette[ch]) {
                    g.fillStyle = palette[ch];
                    g.fillRect(x, y, 1, 1);
                }
            }
        }
        return c;
    }

    function bakeWhiteSilhouette(src) {
        const c = document.createElement('canvas');
        c.width = src.width;
        c.height = src.height;
        const g = c.getContext('2d');
        g.drawImage(src, 0, 0);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, c.width, c.height);
        return c;
    }

    // Sobrevivente (12x13 pixels — estilo tático compacto com visor ciano)
    const playerPal = {
        'k': '#090d16', 'b': '#1e3a5f', 'w': '#e0f2fe', 'c': '#38bdf8',
        'd': '#334155', 'v': '#475569', 'p': '#1e293b', 't': '#0f172a'
    };
    const playerF1 = bakeSprite([
        '...kkkkkk...',
        '..kbbbbbbk..',
        '..kbwwwwbk..',
        '..kbccccbk..',
        '.kkddddddkk.',
        '.kdvbbbbvdk.',
        '.kdvbbbbvdk.',
        '.kkvvvvvvkk.',
        '..kppppppk..',
        '..kppkkppk..',
        '..kpk..kpk..',
        '..ktk..ktk..',
        '..kkk..kkk..'
    ], playerPal);
    const playerF2 = bakeSprite([
        '...kkkkkk...',
        '..kbbbbbbk..',
        '..kbwwwwbk..',
        '..kbccccbk..',
        '.kkddddddkk.',
        '.kdvbbbbvdk.',
        '.kdvbbbbvdk.',
        '.kkvvvvvvkk.',
        '..kppppppk..',
        '..kppppppk..',
        '.kpk....kpk.',
        '.ktk....ktk.',
        '.kkk....kkk.'
    ], playerPal);

    // Zumbi Andarilho (12x12 — estilo clássico robusto com olhos vermelhos)
    const walkerPal = {
        'k': '#0a100c', 'g': '#65a30d', 'd': '#3f6212', 'r': '#ef4444',
        's': '#64748b', 't': '#475569', 'p': '#1e293b'
    };
    const walkerF1 = bakeSprite([
        '...kkkkkk...',
        '..kggggggk..',
        '..kgrggrgk..',
        '..kgddddgk..',
        '.kksssssskk.',
        'kggsttttsggk',
        'kkgsttttsgkk',
        '..kssssssk..',
        '..kppppppk..',
        '..kppkkppk..',
        '..kpk..kpk..',
        '..kkk..kkk..'
    ], walkerPal);
    const walkerF2 = bakeSprite([
        '...kkkkkk...',
        '..kggggggk..',
        '..kgrggrgk..',
        '..kgddddgk..',
        '.kksssssskk.',
        'kggsttttsggk',
        '.kksttttskk.',
        '..kssssssk..',
        '..kppppppk..',
        '..kppppppk..',
        '.kpk....kpk.',
        '.kkk....kkk.'
    ], walkerPal);

    // Zumbi Corredor (12x11 — ágil, cinza pálido e olhos vermelhos)
    const runnerPal = {
        'k': '#140808', 'g': '#a8a29e', 'd': '#78716c', 'r': '#ef4444',
        's': '#991b1b', 't': '#7f1d1d', 'p': '#1c1917'
    };
    const runnerF1 = bakeSprite([
        '....kkkkkk..',
        '...kggggggk.',
        '...kgrggrgk.',
        '..kkgddddgk.',
        '.kggssssssk.',
        'kgg.kstttsk.',
        '.kk..kssssk.',
        '.....kppppk.',
        '....kppkkppk',
        '...kpk...kpk',
        '...kkk...kkk'
    ], runnerPal);
    const runnerF2 = bakeSprite([
        '....kkkkkk..',
        '...kggggggk.',
        '...kgrggrgk.',
        '..kkgddddgk.',
        '.kggssssssk.',
        '.kk.kstttsk.',
        '.....kssssk.',
        '.....kppppk.',
        '.....kppppk.',
        '....kpk.kpk.',
        '....kkk.kkk.'
    ], runnerPal);

    // Zumbi Brutamontes (16x14 — blindagem metálica e ombros largos)
    const brutePal = {
        'k': '#0a0d12', 'g': '#65a30d', 'd': '#3f6212', 'r': '#ef4444',
        'a': '#475569', 'm': '#94a3b8', 'p': '#1e293b', 't': '#0f172a'
    };
    const bruteF1 = bakeSprite([
        '....kkkkkkkk....',
        '...kggggggggk...',
        '...kggrggrggk...',
        '...kggddddggk...',
        '.kkmmmaaaammmkk.',
        'kggmmaaaaaammggk',
        'kggmaammmmaamggk',
        'kggdaaaaaaaaadgk',
        '.kkkaaaaaaaakkk.',
        '...kppppppppk...',
        '..kppppkkppppk..',
        '..kppk....kppk..',
        '..kttk....kttk..',
        '..kkkk....kkkk..'
    ], brutePal);
    const bruteF2 = bakeSprite([
        '....kkkkkkkk....',
        '...kggggggggk...',
        '...kggrggrggk...',
        '...kggddddggk...',
        '.kkmmmaaaammmkk.',
        'kggmmaaaaaammggk',
        'kggmaammmmaamggk',
        '.kkdaaaaaaaaadk.',
        '...kaaaaaaaak...',
        '...kppppppppk...',
        '...kpppkkpppk...',
        '.kppk......kppk.',
        '.kttk......kttk.',
        '.kkkk......kkkk.'
    ], brutePal);

    // Zumbi Tóxico (12x12 — bolhas ácidas neon e traje contaminado)
    const toxicPal = {
        'k': '#061a0e', 'g': '#22c55e', 'y': '#fef08a', 'b': '#a3e635',
        's': '#166534', 'p': '#052e16'
    };
    const toxicF1 = bakeSprite([
        '...kkkkkk...',
        '..kggggggk..',
        '..kgyggygk..',
        '..kgbbbbgk..',
        '.kksssssskk.',
        'kggsbbbbsggk',
        'kkgssssssgkk',
        '..ksbbbbsk..',
        '..kppppppk..',
        '..kppkkppk..',
        '..kpk..kpk..',
        '..kkk..kkk..'
    ], toxicPal);
    const toxicF2 = bakeSprite([
        '...kkkkkk...',
        '..kggggggk..',
        '..kgyggygk..',
        '..kgbbbbgk..',
        '.kksssssskk.',
        'kggsbbbbsggk',
        '.kksssssskk.',
        '..ksbbbbsk..',
        '..kppppppk..',
        '..kppppppk..',
        '.kpk....kpk.',
        '.kkk....kkk.'
    ], toxicPal);

    // Chefes Urbanos (18x16 — estética robusta blindada coerente com o estilo clássico)
    const bossRowsF1 = [
        '.....kkkkkkkk.....',
        '....krrrrrrrrk....',
        '...krggggggggrk...',
        '...kggygggggygk...',
        '...kgggddddgggk...',
        '.kkmmmmaaaammmmkk.',
        'kggmmmaaaaaammmggk',
        'kggmaammmmmmaamggk',
        'kggdaaaaaaaaaadggk',
        'kkgdaammmmmmaadgkk',
        '..kkaaaaaaaaaakk..',
        '...kppppppppppk...',
        '..kppppkkkkppppk..',
        '..kpppk....kpppk..',
        '..ktttk....ktttk..',
        '..kkkkk....kkkkk..'
    ];
    const bossRowsF2 = [
        '.....kkkkkkkk.....',
        '....krrrrrrrrk....',
        '...krggggggggrk...',
        '...kggygggggygk...',
        '...kgggddddgggk...',
        '.kkmmmmaaaammmmkk.',
        'kggmmmaaaaaammmggk',
        'kggmaammmmmmaamggk',
        '.kgdaaaaaaaaaadgk.',
        '.kkdaammmmmmaadkk.',
        '...kaaaaaaaaaak...',
        '...kppppppppppk...',
        '...kpppkkkkpppk...',
        '.kpppk......kpppk.',
        '.ktttk......ktttk.',
        '.kkkkk......kkkkk.'
    ];

    const bossColossusPal = {
        'k': '#0a0c12', 'r': '#dc2626', 'g': '#65a30d', 'd': '#3f6212',
        'y': '#ef4444', 'a': '#475569', 'm': '#cbd5e1', 'p': '#1e293b', 't': '#0f172a'
    };
    const bossToxicPal = {
        'k': '#06140b', 'r': '#4ade80', 'g': '#22c55e', 'd': '#15803d',
        'y': '#fef08a', 'a': '#3b0764', 'm': '#a3e635', 'p': '#1e1b4b', 't': '#064e3b'
    };
    const bossButcherPal = {
        'k': '#0f0909', 'r': '#f97316', 'g': '#94a3b8', 'd': '#475569',
        'y': '#ef4444', 'a': '#292524', 'm': '#f59e0b', 'p': '#0f172a', 't': '#7c2d12'
    };

    const bossColossusF1 = bakeSprite(bossRowsF1, bossColossusPal);
    const bossColossusF2 = bakeSprite(bossRowsF2, bossColossusPal);
    const bossToxicF1 = bakeSprite(bossRowsF1, bossToxicPal);
    const bossToxicF2 = bakeSprite(bossRowsF2, bossToxicPal);
    const bossButcherF1 = bakeSprite(bossRowsF1, bossButcherPal);
    const bossButcherF2 = bakeSprite(bossRowsF2, bossButcherPal);

    // Drone Sentinela (Upgrade Major)
    const drone = bakeSprite([
        '..kkkk..',
        '.kbbbbk.',
        'kbcwwcbk',
        'kbbbbbbk',
        '.kddddk.',
        '..k..k..'
    ], { 'k': '#0f172a', 'b': '#38bdf8', 'c': '#0284c7', 'w': '#fef08a', 'd': '#475569' });

    // Pickups (Upgrades Minors no chão — 9x9)
    const pickups = {
        shield: bakeSprite([
            '.kkkkkkk.',
            'kccccccck',
            'kcwwwwwck',
            'kcwcccbck',
            'kcwcccbck',
            '.kcbbcbk.',
            '..kcbck..',
            '...kck...',
            '....k....'
        ], { 'k': '#082f49', 'c': '#22d3ee', 'b': '#0284c7', 'w': '#ecfeff' }),
        fire: bakeSprite([
            '....k....',
            '...krk...',
            '..krrrk..',
            '.krryrrk.',
            '.kryyyrk.',
            'kryyyyyrk',
            'krrwwwrrk',
            '.krrrrrk.',
            '..kkkkk..'
        ], { 'k': '#431407', 'r': '#f97316', 'y': '#facc15', 'w': '#fef9c3' }),
        pierce: bakeSprite([
            '......kk.',
            '.....kcck',
            '....kccwk',
            '...kccwk.',
            '..kccwk..',
            '.kccwk...',
            'kccwk....',
            'kbbk.....',
            '.kk......'
        ], { 'k': '#1e1b4b', 'c': '#a855f7', 'w': '#f5d0fe', 'b': '#6b21a8' }),
        explosive: bakeSprite([
            '.....kyy.',
            '....krk..',
            '..kkkkk..',
            '.kdddddk.',
            'kddwwdddk',
            'kddddrrdk',
            'kddddrrdk',
            '.kdddddk.',
            '..kkkkk..'
        ], { 'k': '#0f172a', 'd': '#334155', 'w': '#94a3b8', 'r': '#ef4444', 'y': '#facc15' }),
        medkit: bakeSprite([
            '..kkkkk..',
            'kkwwwwwkk',
            'kwwrrrwwk',
            'kwwrrrwwk',
            'kwrrrrrwk',
            'kwwrrrwwk',
            'kwwrrrwwk',
            'kkwwwwwkk',
            '..kkkkk..'
        ], { 'k': '#14532d', 'w': '#f8fafc', 'r': '#ef4444' }),
        adrenaline: bakeSprite([
            '....kkk..',
            '...kyyyk.',
            '..kyyyk..',
            '.kyyykkk.',
            'kyyyyyyk.',
            '..kkkyyk.',
            '...kyyk..',
            '..kyyk...',
            '..kkk....'
        ], { 'k': '#422006', 'y': '#facc15' })
    };

    return {
        player: [playerF1, playerF2],
        playerWhite: [bakeWhiteSilhouette(playerF1), bakeWhiteSilhouette(playerF2)],
        walker: [walkerF1, walkerF2],
        walkerWhite: [bakeWhiteSilhouette(walkerF1), bakeWhiteSilhouette(walkerF2)],
        runner: [runnerF1, runnerF2],
        runnerWhite: [bakeWhiteSilhouette(runnerF1), bakeWhiteSilhouette(runnerF2)],
        brute: [bruteF1, bruteF2],
        bruteWhite: [bakeWhiteSilhouette(bruteF1), bakeWhiteSilhouette(bruteF2)],
        toxic: [toxicF1, toxicF2],
        toxicWhite: [bakeWhiteSilhouette(toxicF1), bakeWhiteSilhouette(toxicF2)],
        boss_colossus: [bossColossusF1, bossColossusF2],
        boss_colossusWhite: [bakeWhiteSilhouette(bossColossusF1), bakeWhiteSilhouette(bossColossusF2)],
        boss_toxic: [bossToxicF1, bossToxicF2],
        boss_toxicWhite: [bakeWhiteSilhouette(bossToxicF1), bakeWhiteSilhouette(bossToxicF2)],
        boss_butcher: [bossButcherF1, bossButcherF2],
        boss_butcherWhite: [bakeWhiteSilhouette(bossButcherF1), bakeWhiteSilhouette(bossButcherF2)],
        drone,
        pickups
    };
})();

// =====================================================================
// SPRITES PIXEL ART 16x16 PARA UPGRADES MAJORS (SVG CRISP)
// =====================================================================

export const MajorIcons = (() => {
    // Compila uma grade pixel art em SVG inline otimizado (sem base64 e 100% nítido)
    function buildRects(rows, palette) {
        const rects = [];
        for (let y = 0; y < rows.length; y++) {
            const row = rows[y];
            let x = 0;
            while (x < row.length) {
                const ch = row[x];
                const color = ch !== '.' ? palette[ch] : null;
                if (!color) {
                    x++;
                    continue;
                }
                let run = 1;
                while (x + run < row.length && row[x + run] === ch) {
                    run++;
                }
                rects.push(`<rect x="${x}" y="${y}" width="${run}" height="1" fill="${color}"/>`);
                x += run;
            }
        }
        return rects.join('');
    }

    const defs = {
        // Cano Múltiplo: 3 projéteis disparando em leque de um cano triplo
        multishot: {
            palette: {
                'k': '#090d16', 'm': '#475569', 's': '#94a3b8',
                'y': '#facc15', 'o': '#f97316', 'w': '#fef9c3'
            },
            rows: [
                '........kk......',
                '.......kyyk..kk.',
                '......kywwykkyyk',
                '..kk..koyyokkwyk',
                '.kyyk..kookyoyk.',
                'kyywyk..kk..kk..',
                'koyyok...k..k...',
                '.kooky..kwkkwk..',
                '..kk...kyywwyyk.',
                '...k..koyywwyyok',
                '...kkkkoooookkkk',
                '..kssssmmmmssssk',
                '..ksmmksssskmmsk',
                '..ksmmksmmkkmmsk',
                '..kmmmmmmmmmmmmk',
                '...kkkkkkkkkkkk.'
            ]
        },
        // Drone Sentinela: unidade tática orbital com visor ciano e propulsores
        drone: {
            palette: {
                'k': '#090d16', 'd': '#334155', 's': '#94a3b8',
                'b': '#0284c7', 'c': '#38bdf8', 'w': '#e0f2fe', 'y': '#facc15'
            },
            rows: [
                '................',
                '.kkkk......kkkk.',
                'kcccck....kcccck',
                '.kkdkk.kk.kkdkk.',
                '...kdksssskdk...',
                '..kdsbbbbbbsdk..',
                '..ksbbccccbbsk..',
                '.kdsbcwwwwcbsdk.',
                '.kdsbcwccwcbsdk.',
                '..ksbbccccbbsk..',
                '..kdsddddddsdk..',
                '...kkddddddkk...',
                '.....kksskk.....',
                '.....kdyydk.....',
                '......kkkk......',
                '................'
            ]
        },
        // Balas Ricochete: projétil quicando em barreira metálica com faíscas
        ricochet: {
            palette: {
                'k': '#090d16', 'm': '#475569', 's': '#cbd5e1',
                'c': '#38bdf8', 'y': '#facc15', 'w': '#ffffff', 'o': '#f97316'
            },
            rows: [
                '............kkkk',
                '............ksmk',
                '.kkk........ksmk',
                'kyywk.......ksmk',
                '.kkwwk......ksmk',
                '...kcck....kksmk',
                '....kcck..kyosmk',
                '.....kcckkwyykmk',
                '......kccwwyykmk',
                '.....kcckkwyykmk',
                '....kcck..kyosmk',
                '...kcck....kksmk',
                '..kcck......ksmk',
                '.kcck.......ksmk',
                'kcck........ksmk',
                '.kk.........kkkk'
            ]
        },
        // Explosão Viral: frasco biohazard rachado com nuvem mutagênica roxa e verde
        viral: {
            palette: {
                'k': '#090d16', 'p': '#7e22ce', 'v': '#c084fc',
                'g': '#22c55e', 'l': '#a3e635', 'w': '#ecfccb', 'm': '#475569'
            },
            rows: [
                '....kkk..kkk....',
                '...kpvvkkvvpk...',
                '..kpvllvvllvpk..',
                '.kpvlggllgglvpk.',
                '.kpvlgkllkglvpk.',
                '..kppkkmmkkppk..',
                '....kkmmmmkk....',
                '...kggggggggk...',
                '..kggllwwllggk..',
                '.kgglkwllwklggk.',
                '.kggllkwwkllggk.',
                '.kgglkwllwklggk.',
                '..kggllllllggk..',
                '..kggggggggggk..',
                '...kggggggggk...',
                '....kkkkkkkk....'
            ]
        },
        // Dash Eletrostático: descarga de raio com rastros de impulso lateral
        shock_dash: {
            palette: {
                'k': '#090d16', 'b': '#0284c7', 'c': '#38bdf8',
                'w': '#f0f9ff', 'y': '#facc15'
            },
            rows: [
                '........kkkk....',
                '.......kccwk....',
                '.kk...kccwwk....',
                'kcck.kccwwk.....',
                '.kcckccwwk..kk..',
                '..kccwwwkkkkcyk.',
                '.kccwwwwwwwcck..',
                'kccwwwwwwwwck...',
                '.kbbccccccwwk...',
                '..kkbb..kwwck...',
                '.kkbb..kwwck....',
                'kbbk..kwwck.kk..',
                '.kk..kwwck.kcyk.',
                '....kwwck...kk..',
                '...kccck........',
                '...kkkk.........'
            ]
        },
        // Munição Criogênica: cristal glacial multifacetado
        cryo: {
            palette: {
                'k': '#090d16', 'd': '#0369a1', 'b': '#0ea5e9',
                'c': '#7dd3fc', 'w': '#ffffff'
            },
            rows: [
                '.......kk.......',
                '......kwwk......',
                '..kk..kcwk..kk..',
                '.kcwk.kcwk.kcbk.',
                '..kcckkcwkkcbk..',
                '...kcccwwccbk...',
                '.kkkccwwwwcbkkk.',
                'kwwwcwwbbwwcbbbk',
                'kccbcwwbbwwcbbdk',
                '.kkkbcwwwwdbkkk.',
                '...kbbcccbbdk...',
                '..kbbkkcbkkbdk..',
                '.kbbk.kcbk.kbdk.',
                '..kk..kbdk..kk..',
                '......kddk......',
                '.......kk.......'
            ]
        },
        // Gatilho Rápido: rajada tripla de projéteis incandescentes em alta cadência
        firerate: {
            palette: {
                'k': '#090d16', 'o': '#f97316', 'y': '#facc15', 'w': '#fef9c3'
            },
            rows: [
                '................',
                '.....kkkkkk.....',
                '...kkooyywwkk...',
                '..kooyyywwwwyk..',
                '...kkkooyyyykk..',
                '........kkkkkk..',
                '....kkkooyywwkk.',
                '..kkooyyywwwwyk.',
                '.kooyyyyyyyyyyk.',
                '..kkkooyyyyykk..',
                '.....kkkkkk.....',
                '..kkooyywwkk....',
                '.kooyyywwwwyk...',
                '..kkkooyyyykk...',
                '......kkkkk.....',
                '................'
            ]
        },
        // Calibre Pesado: cartucho grosso calibre com impacto lateral
        damage: {
            palette: {
                'k': '#090d16', 'o': '#ea580c', 'c': '#fb923c',
                'y': '#facc15', 'w': '#fef9c3', 'r': '#ef4444', 'd': '#92400e'
            },
            rows: [
                '......kkkk......',
                '.....koccck.....',
                '.....kocwck.....',
                '....kocwwcck....',
                '....koooocck....',
                '.kr.kyywwydk.rk.',
                'krrkkyywwydkkrrk',
                '.kk.kyywwydk.kk.',
                '....kyywwydk....',
                '.kr.kyywwydk.rk.',
                'krk.kyywwydk.krk',
                '.kk.kyywwydk.kk.',
                '....kddddddk....',
                '...kkyywwydkk...',
                '...kddddddddk...',
                '....kkkkkkkk....'
            ]
        },
        // Mira Letal: retícula tática de precisão com laser central
        crit: {
            palette: {
                'k': '#090d16', 'm': '#475569', 's': '#cbd5e1',
                'r': '#ef4444', 'y': '#facc15', 'w': '#ffffff'
            },
            rows: [
                '......kkkk......',
                '....kkrrrrkk....',
                '..kksskrrksskk..',
                '.ksmmkkrrkkmmmk.',
                '.ksmk..rr..kmsk.',
                'ksmk..krrk..kmsk',
                'krrk..kyyk..krrk',
                'krrrrrywwyrrrrrk',
                'krrrrrywwyrrrrrk',
                'krrk..kyyk..krrk',
                'ksmk..krrk..kmsk',
                '.ksmk..rr..kmsk.',
                '.ksmmkkrrkkmmmk.',
                '..kkmmkrrkmmkk..',
                '....kkrrrrkk....',
                '......kkkk......'
            ]
        },
        // Sobrevivência Bruta: coração blindado carmesim com placa metálica
        vampirism: {
            palette: {
                'k': '#090d16', 'd': '#881337', 'r': '#e11d48',
                'p': '#fb7185', 'w': '#ffe4e6', 'm': '#64748b', 's': '#cbd5e1'
            },
            rows: [
                '................',
                '..kkkk....kkkk..',
                '.krrrrk..krrrrk.',
                'krppwrrkkrrrrrrk',
                'krpwwrrrrrrrrddk',
                'krprrrrssrrrrddk',
                'krprrrrssrrrrddk',
                'krrrrssssssrrddk',
                '.krrrmsmmmmrrdk.',
                '.krrrrrmmrrrrdk.',
                '..krrrrmmrrrdk..',
                '...krrrrrrrrk...',
                '....krrrrrdk....',
                '.....krrrdk.....',
                '......kddk......',
                '.......kk.......'
            ]
        },
        // Ímã de Suprimentos: ferradura industrial com ondas magnéticas ciano
        magnet: {
            palette: {
                'k': '#090d16', 'r': '#dc2626', 'p': '#f87171', 'd': '#991b1b',
                's': '#e2e8f0', 'm': '#94a3b8', 'c': '#38bdf8', 'w': '#e0f2fe'
            },
            rows: [
                '....kcc..cck....',
                '...kcwwccwwck...',
                '..kck..kk..kck..',
                '..kk..kcck..kk..',
                '.kkkk..kk..kkkk.',
                'ksssmk....ksssmk',
                'ksssmk....ksssmk',
                'kkkkkk....kkkkkk',
                'kprrdk....kprrdk',
                'kprrdk....kprrdk',
                'kprrdk....kprrdk',
                'kprrrkkkkkkrrrdk',
                '.kprrrrrrrrrrdk.',
                '..krrrrrrrrddk..',
                '...kddddddddk...',
                '....kkkkkkkk....'
            ]
        },
        // Botas Táticas: coturno militar blindado com asa energética de dash
        boots: {
            palette: {
                'k': '#090d16', 'd': '#1e293b', 'b': '#475569',
                's': '#94a3b8', 'c': '#38bdf8', 'w': '#e0f2fe', 'y': '#facc15'
            },
            rows: [
                '................',
                '.....kkkkkkk....',
                '.kkk.kbbbbdk....',
                'kcwwkkbssbdk....',
                '.kccckbbbbdk....',
                '..kcckbssbdk....',
                '.kcwwkbbbbdk....',
                '..kcckbbbbdkk...',
                '...kkkbbbbbddk..',
                '....kbbbbbbbddk.',
                '....kbbbssbbbddk',
                '....kbbbbbbbbbdk',
                '....kddddddddddk',
                '....kydydydydydk',
                '....kkkkkkkkkkkk',
                '................'
            ]
        },
        // Bônus: Sobrevivente Lendário (coroa dourada com gemas)
        bonus_hp: {
            palette: {
                'k': '#090d16', 'y': '#facc15', 'd': '#b45309',
                'w': '#fef9c3', 'r': '#ef4444', 'c': '#38bdf8'
            },
            rows: [
                '................',
                '.......kk.......',
                '.kk...kwwk...kk.',
                'kwwk..kyyk..kwwk',
                'kyyk.kkyykk.kyyk',
                'kyykkkywyykkkyyk',
                'kyyyyyywyyyyyyyk',
                'kyycyyyrrryycyyk',
                'kyyyyyyrrryyyyyk',
                'kyyddddyyddddyyk',
                '.kyyyyyyyyyyyyk.',
                '.kddddddddddddk.',
                '.kyycyyrrryycyk.',
                '.kddddddddddddk.',
                '..kkkkkkkkkkkk..',
                '................'
            ]
        },
        // Bônus: Fúria Urbana (chama intensa pixel art)
        bonus_dmg: {
            palette: {
                'k': '#090d16', 'r': '#dc2626', 'o': '#f97316',
                'y': '#facc15', 'w': '#fef9c3'
            },
            rows: [
                '.......kk.......',
                '......krrk......',
                '.....krork......',
                '....kroork..kk..',
                '...krooork.krrk.',
                '..krooyorkkroork',
                '.krooyyyorkooyrk',
                '.kroyyywyoooyyrk',
                'kroyyywwwyoyyyrk',
                'kroyywwwwwyyyork',
                'krooywwwwwwyyork',
                '.kroyywwwwyyork.',
                '.krooyyyyyyyork.',
                '..krrooooooorrk.',
                '...kkrrrrrrrkk..',
                '.....kkkkkkk....'
            ]
        },
        // Bônus: Arsenal Completo (granada militar tática)
        bonus_ammo: {
            palette: {
                'k': '#090d16', 'g': '#15803d', 'l': '#4ade80',
                'd': '#14532d', 'y': '#facc15', 's': '#cbd5e1', 'r': '#ef4444'
            },
            rows: [
                '......kkkkkk....',
                '.....kssssssk...',
                '....ksskksssk...',
                '...kyyk..kssk...',
                '...ksskkkkssk...',
                '....kggggggk....',
                '...kgglgglggk...',
                '..kggkggggkggk..',
                '..krrrrrrrrrrk..',
                '..kggkggggkggk..',
                '..kgglggggldgk..',
                '..kggkggggkddk..',
                '...kggddddggk...',
                '...kddddddddk...',
                '....kkkkkkkk....',
                '................'
            ]
        }
    };

    const compiled = {};
    for (const id in defs) {
        compiled[id] = buildRects(defs[id].rows, defs[id].palette);
    }

    return {
        svg(id, className = 'w-12 h-12') {
            const body = compiled[id] || compiled.damage;
            return `<svg viewBox="0 0 16 16" aria-hidden="true" class="pixel-svg ${className}">${body}</svg>`;
        }
    };
})();
