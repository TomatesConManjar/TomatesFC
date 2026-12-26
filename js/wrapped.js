// ============================================================
// WRAPPED - Tomates Wrapped (Resumen anual estilo Stories)
// Calcula todas las métricas en vivo desde data.js
// ============================================================

(function() {
    let currentSlide = 0;
    let currentYear = 2026;
    let slidesData = [];
    let touchStartX = 0;

    function normalizeName(str) {
        return String(str || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();
    }

    function getPlayerMeta(nombre) {
        if (typeof jugadoresData === 'undefined') return { nombre, foto: null, numero: '' };
        const norm = normalizeName(nombre);
        const found = Object.values(jugadoresData).find(j => normalizeName(j.nombre) === norm);
        return found || { nombre, foto: null, numero: '' };
    }

    // Calcula todas las estadísticas del año desde partidosData y jugadoresData
    function computeWrappedStats(year) {
        if (typeof partidosData === 'undefined') return null;

        const matches = Object.entries(partidosData)
            .filter(([, p]) => p.temporada === year)
            .sort((a, b) => Number(a[0]) - Number(b[0]));

        if (matches.length === 0) return null;

        let victorias = 0, empates = 0, derrotas = 0;
        let gf = 0, gc = 0;
        let currentStreak = 0, bestWinStreak = 0;

        let biggestWin = null;
        let biggestMargin = -Infinity;
        let highestScoring = null;
        let maxTotalGoals = -1;

        const rivalCount = {};
        const venueStats = {};
        const hourStats = {};
        const playerTotals = {};
        const monthStats = {};
        const duoStats = {};
        let bestSingleGoals = null;
        let bestSingleAssists = null;
        const MONTHS_ES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

        matches.forEach(([id, p]) => {
            const [gLocal, gVisit] = String(p.resultado || '0-0').split('-').map(n => parseInt(n, 10) || 0);
            const isWin = gLocal > gVisit;
            gf += gLocal;
            gc += gVisit;

            if (isWin) {
                victorias++;
                currentStreak++;
                if (currentStreak > bestWinStreak) bestWinStreak = currentStreak;
            } else {
                currentStreak = 0;
                if (gLocal === gVisit) empates++;
                else derrotas++;
            }

            // Mes dorado
            const fechaNorm = normalizeName(p.fecha);
            const foundMonth = MONTHS_ES.find(m => fechaNorm.includes(m));
            if (foundMonth) {
                const mesLabel = foundMonth.charAt(0).toUpperCase() + foundMonth.slice(1);
                if (!monthStats[foundMonth]) {
                    monthStats[foundMonth] = { mes: mesLabel, pj: 0, v: 0, e: 0, d: 0, gf: 0 };
                }
                monthStats[foundMonth].pj++;
                monthStats[foundMonth].gf += gLocal;
                if (isWin) monthStats[foundMonth].v++;
                else if (gLocal === gVisit) monthStats[foundMonth].e++;
                else monthStats[foundMonth].d++;
            }

            const margin = gLocal - gVisit;
            if (margin > biggestMargin || (margin === biggestMargin && biggestWin && gLocal > biggestWin.gf)) {
                biggestMargin = margin;
                biggestWin = { id, ...p, gf: gLocal, gc: gVisit, margin };
            }

            const totalGoals = gLocal + gVisit;
            if (totalGoals > maxTotalGoals) {
                maxTotalGoals = totalGoals;
                highestScoring = { id, ...p, gf: gLocal, gc: gVisit, totalGoals };
            }

            // Rivales
            if (!rivalCount[p.rival]) {
                rivalCount[p.rival] = { rival: p.rival, pj: 0, v: 0, e: 0, d: 0 };
            }
            rivalCount[p.rival].pj++;
            if (gLocal > gVisit) rivalCount[p.rival].v++;
            else if (gLocal === gVisit) rivalCount[p.rival].e++;
            else rivalCount[p.rival].d++;

            // Canchas
            if (p.lugar) {
                if (!venueStats[p.lugar]) venueStats[p.lugar] = { lugar: p.lugar, pj: 0, v: 0 };
                venueStats[p.lugar].pj++;
                if (gLocal > gVisit) venueStats[p.lugar].v++;
            }

            // Horario cábala
            if (p.hora) {
                const horaKey = String(p.hora).trim();
                if (!hourStats[horaKey]) hourStats[horaKey] = { hora: horaKey, pj: 0, v: 0 };
                hourStats[horaKey].pj++;
                if (isWin) hourStats[horaKey].v++;
            }

            // Jugadores
            (p.jugadores || []).forEach(j => {
                const key = normalizeName(j.nombre);
                const meta = getPlayerMeta(j.nombre);
                const g = Number(j.goles || 0);
                const a = Number(j.asistencias || 0);

                if (!bestSingleGoals || g > bestSingleGoals.goles || (g === bestSingleGoals.goles && a < bestSingleGoals.asistencias)) {
                    bestSingleGoals = {
                        nombre: meta.nombre || j.nombre,
                        foto: meta.foto || null,
                        goles: g,
                        asistencias: a,
                        rival: p.rival,
                        fecha: p.fecha,
                        resultado: p.resultado
                    };
                }
                if (!bestSingleAssists || a > bestSingleAssists.asistencias || (a === bestSingleAssists.asistencias && g < bestSingleAssists.goles)) {
                    bestSingleAssists = {
                        nombre: meta.nombre || j.nombre,
                        foto: meta.foto || null,
                        goles: g,
                        asistencias: a,
                        rival: p.rival,
                        fecha: p.fecha,
                        resultado: p.resultado
                    };
                }

                if (!playerTotals[key]) {
                    playerTotals[key] = {
                        nombre: meta.nombre || j.nombre,
                        foto: meta.foto || null,
                        numero: meta.numero || '',
                        pj: 0,
                        victorias: 0,
                        goles: 0,
                        asistencias: 0
                    };
                }
                playerTotals[key].pj++;
                if (gLocal > gVisit) playerTotals[key].victorias++;
                playerTotals[key].goles += Number(j.goles || 0);
                playerTotals[key].asistencias += Number(j.asistencias || 0);
            });

            // Duplas que jugaron juntas este partido
            const matchPlayers = p.jugadores || [];
            for (let i = 0; i < matchPlayers.length; i++) {
                for (let k = i + 1; k < matchPlayers.length; k++) {
                    const keyA = normalizeName(matchPlayers[i].nombre);
                    const keyB = normalizeName(matchPlayers[k].nombre);
                    if (!keyA || !keyB || keyA === keyB) continue;
                    const pairKey = keyA < keyB ? `${keyA}::${keyB}` : `${keyB}::${keyA}`;
                    const first = keyA < keyB ? matchPlayers[i] : matchPlayers[k];
                    const second = keyA < keyB ? matchPlayers[k] : matchPlayers[i];

                    if (!duoStats[pairKey]) {
                        const meta1 = getPlayerMeta(first.nombre);
                        const meta2 = getPlayerMeta(second.nombre);
                        duoStats[pairKey] = {
                            p1: { nombre: meta1.nombre || first.nombre, foto: meta1.foto || null },
                            p2: { nombre: meta2.nombre || second.nombre, foto: meta2.foto || null },
                            pj: 0,
                            victorias: 0,
                            ga: 0
                        };
                    }
                    duoStats[pairKey].pj++;
                    if (isWin) duoStats[pairKey].victorias++;
                    duoStats[pairKey].ga += Number(first.goles || 0) + Number(first.asistencias || 0)
                        + Number(second.goles || 0) + Number(second.asistencias || 0);
                }
            }
        });

        const playersList = Object.values(playerTotals).map(pl => ({
            ...pl,
            contribuciones: pl.goles + pl.asistencias,
            gpp: pl.pj > 0 ? pl.goles / pl.pj : 0,
            app: pl.pj > 0 ? pl.asistencias / pl.pj : 0,
            winRate: pl.pj > 0 ? (pl.victorias / pl.pj) * 100 : 0
        }));

        const eligiblePool = playersList.filter(pl => pl.pj >= 3);
        const ratePool = eligiblePool.length >= 2 ? eligiblePool : playersList;

        const topScorers = [...playersList].sort((a, b) => b.goles - a.goles || a.contribuciones - b.contribuciones);
        const topAssisters = [...playersList].sort((a, b) => b.asistencias - a.asistencias || a.contribuciones - b.contribuciones);
        const topContributors = [...playersList].sort((a, b) => b.contribuciones - a.contribuciones || a.pj - b.pj);
        const mostMatches = [...playersList].sort((a, b) => b.pj - a.pj || a.contribuciones - b.contribuciones);
        const topGPP = [...ratePool].sort((a, b) => b.gpp - a.gpp || a.contribuciones - b.contribuciones);
        const topAPP = [...ratePool].sort((a, b) => b.app - a.app || a.contribuciones - b.contribuciones);
        const topWinRate = [...ratePool].sort((a, b) => b.winRate - a.winRate || a.contribuciones - b.contribuciones);

        const topRival = Object.values(rivalCount).sort((a, b) => b.pj - a.pj || b.v - a.v)[0] || null;
        const topVenue = Object.values(venueStats).sort((a, b) => b.pj - a.pj || b.v - a.v)[0] || null;
        const allHours = Object.values(hourStats);
        const hourPool = allHours.filter(h => h.pj >= 2);
        const luckyHour = [...(hourPool.length > 0 ? hourPool : allHours)]
            .sort((a, b) => (b.v / b.pj) - (a.v / a.pj) || b.v - a.v || b.pj - a.pj)[0] || null;
        const goldenMonth = Object.values(monthStats).sort((a, b) => b.v - a.v || (b.v / b.pj) - (a.v / a.pj) || b.gf - a.gf)[0] || null;
        const topMonths = Object.values(monthStats).sort((a, b) => b.v - a.v || (b.v / b.pj) - (a.v / a.pj) || b.gf - a.gf).slice(0, 3);
        const allDuos = Object.values(duoStats);
        const topDuo = [...allDuos].sort((a, b) => b.victorias - a.victorias || a.ga - b.ga || b.pj - a.pj)[0] || null;
        const duoRatePool = allDuos.filter(d => d.pj >= 5);
        const topDuoWinRate = [...(duoRatePool.length > 0 ? duoRatePool : allDuos)]
            .sort((a, b) => (b.victorias / b.pj) - (a.victorias / a.pj) || a.ga - b.ga || b.victorias - a.victorias)[0] || null;

        return {
            year,
            totalMatches: matches.length,
            victorias,
            empates,
            derrotas,
            winRate: Math.round((victorias / matches.length) * 100),
            gf,
            gc,
            diff: gf - gc,
            avgGoals: (gf / matches.length).toFixed(1),
            bestWinStreak,
            biggestWin,
            highestScoring,
            topScorers,
            topAssisters,
            topContributors,
            mostMatches,
            topGPP,
            topAPP,
            topWinRate,
            topRival,
            topVenue,
            luckyHour,
            bestSingleGoals,
            bestSingleAssists,
            goldenMonth,
            topMonths,
            topDuo,
            topDuoWinRate
        };
    }

    function buildSlides(stats) {
        const pichichi = stats.topScorers[0];
        const runnerScorers = stats.topScorers.slice(1, 3);
        const assister = stats.topAssisters[0];
        const mvpContrib = stats.topContributors[0];
        const ironman = stats.mostMatches[0];
        const runnerIronman = stats.mostMatches.slice(1, 3);
        const bestGPP = stats.topGPP[0];
        const bestAPP = stats.topAPP[0];
        const bestWinRate = stats.topWinRate[0];
        const runnerWinRate = stats.topWinRate.slice(1, 3);
        const goldenMonth = stats.goldenMonth;
        const runnerMonths = (stats.topMonths || []).slice(1, 3);
        const topDuo = stats.topDuo;
        const topDuoWinRate = stats.topDuoWinRate;
        const luckyHour = stats.luckyHour;
        const bestSingleGoals = stats.bestSingleGoals;
        const bestSingleAssists = stats.bestSingleAssists;
        const rivalEscudo = stats.topRival && typeof getEscudoRival === 'function'
            ? getEscudoRival(stats.topRival.rival)
            : 'images/escudo_default.png';

        return [
            // SLIDE 1: Portada
            {
                bg: 'wrapped-bg-crimson',
                html: `
                    <div class="flex flex-col items-center justify-center text-center h-full px-4">
                        <img src="images/logo_tomates.png" alt="Tomates FC" class="w-24 h-24 object-contain drop-shadow-2xl mb-5">
                        <span class="px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/40 mb-3">
                            Edición Especial
                        </span>
                        <h2 class="font-bebas text-5xl sm:text-6xl text-white tracking-wider leading-none mb-2">
                            TOMATES WRAPPED
                        </h2>
                        <div class="font-bebas text-6xl sm:text-7xl text-amber-400 tracking-widest leading-none mb-5">
                            ${stats.year}
                        </div>
                        <p class="text-red-100 text-sm sm:text-base max-w-sm mb-8">
                            Un año de cancha, goles y camaradería en Temuco. Así se vivió la temporada ${stats.year}.
                        </p>
                        <div class="grid grid-cols-3 gap-3 w-full max-w-sm">
                            <div class="wrapped-glass-box">
                                <div class="font-bebas text-3xl text-white">${stats.totalMatches}</div>
                                <div class="text-[11px] uppercase tracking-wider text-red-200 font-bold">Partidos</div>
                            </div>
                            <div class="wrapped-glass-box">
                                <div class="font-bebas text-3xl text-amber-300">${stats.gf}</div>
                                <div class="text-[11px] uppercase tracking-wider text-red-200 font-bold">Goles</div>
                            </div>
                            <div class="wrapped-glass-box">
                                <div class="font-bebas text-3xl text-emerald-300">${stats.winRate}%</div>
                                <div class="text-[11px] uppercase tracking-wider text-red-200 font-bold">Victorias</div>
                            </div>
                        </div>
                    </div>
                `
            },

            // SLIDE 2: Balance del Año
            {
                bg: 'wrapped-bg-dark',
                html: `
                    <div class="flex flex-col items-center justify-center text-center h-full px-4">
                        <span class="text-xs font-extrabold uppercase tracking-widest text-amber-400 mb-2">El Balance del Año</span>
                        <h3 class="font-bebas text-4xl sm:text-5xl text-white tracking-wide mb-6">
                            ${stats.victorias} VICTORIAS EN ${stats.totalMatches} PARTIDOS
                        </h3>
                        <div class="grid grid-cols-3 gap-3 w-full max-w-md mb-6">
                            <div class="wrapped-glass-box border-emerald-400/40">
                                <div class="font-bebas text-4xl text-emerald-400">${stats.victorias}</div>
                                <div class="text-xs font-bold text-gray-300 uppercase">Victorias</div>
                            </div>
                            <div class="wrapped-glass-box border-amber-400/40">
                                <div class="font-bebas text-4xl text-amber-300">${stats.empates}</div>
                                <div class="text-xs font-bold text-gray-300 uppercase">Empates</div>
                            </div>
                            <div class="wrapped-glass-box border-rose-400/40">
                                <div class="font-bebas text-4xl text-rose-400">${stats.derrotas}</div>
                                <div class="text-xs font-bold text-gray-300 uppercase">Derrotas</div>
                            </div>
                        </div>
                        <div class="w-full max-w-md space-y-3">
                            <div class="wrapped-glass-box flex items-center justify-between px-5 py-3.5">
                                <span class="text-sm text-gray-200 font-medium">Goles a favor / en contra</span>
                                <span class="font-bold text-white">${stats.gf} GF · ${stats.gc} GC (${stats.diff >= 0 ? '+' : ''}${stats.diff})</span>
                            </div>
                            <div class="wrapped-glass-box flex items-center justify-between px-5 py-3.5">
                                <span class="text-sm text-gray-200 font-medium">Promedio goleador</span>
                                <span class="font-bold text-amber-300">${stats.avgGoals} goles por partido</span>
                            </div>
                            <div class="wrapped-glass-box flex items-center justify-between px-5 py-3.5">
                                <span class="text-sm text-gray-200 font-medium">Mejor racha ganadora</span>
                                <span class="font-bold text-emerald-300">🔥 ${stats.bestWinStreak} ${stats.bestWinStreak === 1 ? 'victoria' : 'victorias al hilo'}</span>
                            </div>
                        </div>
                    </div>
                `
            },

            // SLIDE 3: Partidos Inolvidables
            {
                bg: 'wrapped-bg-gold',
                html: `
                    <div class="flex flex-col items-center justify-center text-center h-full px-4">
                        <span class="text-xs font-extrabold uppercase tracking-widest text-amber-300 mb-2">Noches Memorables</span>
                        <h3 class="font-bebas text-4xl sm:text-5xl text-white tracking-wide mb-6">
                            LOS PARTIDOS DEL AÑO
                        </h3>
                        ${stats.biggestWin ? `
                            <div class="wrapped-glass-box w-full max-w-md p-5 mb-4 text-left">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                                        Mayor Goleada (+${stats.biggestWin.margin})
                                    </span>
                                    <span class="text-xs text-gray-300">${stats.biggestWin.fecha}</span>
                                </div>
                                <div class="font-bebas text-3xl text-white tracking-wide">
                                    Tomates FC ${stats.biggestWin.resultado} ${stats.biggestWin.rival}
                                </div>
                                <p class="text-xs text-gray-300 mt-1"><i class="fas fa-map-marker-alt text-red-400 mr-1"></i> ${stats.biggestWin.lugar}</p>
                            </div>
                        ` : ''}
                        ${stats.highestScoring ? `
                            <div class="wrapped-glass-box w-full max-w-md p-5 text-left">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40">
                                        Lluvia de Goles (${stats.highestScoring.totalGoals} goles)
                                    </span>
                                    <span class="text-xs text-gray-300">${stats.highestScoring.fecha}</span>
                                </div>
                                <div class="font-bebas text-3xl text-white tracking-wide">
                                    Tomates FC ${stats.highestScoring.resultado} ${stats.highestScoring.rival}
                                </div>
                                <p class="text-xs text-gray-300 mt-1"><i class="fas fa-map-marker-alt text-amber-400 mr-1"></i> ${stats.highestScoring.lugar}</p>
                            </div>
                        ` : ''}
                    </div>
                `
            },

            // SLIDE 4: La Noche Mágica (Récord en 1 partido)
            {
                bg: 'wrapped-bg-crimson',
                html: `
                    <div class="flex flex-col items-center justify-center text-center h-full px-4">
                        <span class="text-xs font-extrabold uppercase tracking-widest text-amber-300 mb-2">Récord en 1 Partido</span>
                        <h3 class="font-bebas text-4xl sm:text-5xl text-white tracking-wide mb-5">
                            LA NOCHE MÁGICA ${stats.year}
                        </h3>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg">
                            ${bestSingleGoals ? `
                                <div class="wrapped-glass-box p-4 flex flex-col items-center border-amber-400/40">
                                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 mb-2.5">⚽ Más Goles en 1 Partido</span>
                                    <div class="w-16 h-16 rounded-full overflow-hidden border-2 border-amber-400 mb-2.5 bg-gray-800">
                                        ${bestSingleGoals.foto ? `<img src="${bestSingleGoals.foto}" alt="${bestSingleGoals.nombre}" class="w-full h-full object-cover">` : ''}
                                    </div>
                                    <div class="font-bold text-white text-base">${bestSingleGoals.nombre}</div>
                                    <div class="font-bebas text-3xl text-amber-300 mt-1">${bestSingleGoals.goles} Goles</div>
                                    <div class="text-[11px] text-red-100 mt-1">vs ${bestSingleGoals.rival} (${bestSingleGoals.resultado})</div>
                                    <div class="text-[10px] text-red-200/80">${bestSingleGoals.fecha}</div>
                                </div>
                            ` : ''}
                            ${bestSingleAssists ? `
                                <div class="wrapped-glass-box p-4 flex flex-col items-center border-blue-400/40">
                                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-blue-300 mb-2.5">🎯 Más Asist. en 1 Partido</span>
                                    <div class="w-16 h-16 rounded-full overflow-hidden border-2 border-blue-400 mb-2.5 bg-gray-800">
                                        ${bestSingleAssists.foto ? `<img src="${bestSingleAssists.foto}" alt="${bestSingleAssists.nombre}" class="w-full h-full object-cover">` : ''}
                                    </div>
                                    <div class="font-bold text-white text-base">${bestSingleAssists.nombre}</div>
                                    <div class="font-bebas text-3xl text-blue-300 mt-1">${bestSingleAssists.asistencias} Asist.</div>
                                    <div class="text-[11px] text-red-100 mt-1">vs ${bestSingleAssists.rival} (${bestSingleAssists.resultado})</div>
                                    <div class="text-[10px] text-red-200/80">${bestSingleAssists.fecha}</div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `
            },

            // SLIDE 5: El Pichichi
            {
                bg: 'wrapped-bg-crimson',
                html: `
                    <div class="flex flex-col items-center justify-center text-center h-full px-4">
                        <span class="text-xs font-extrabold uppercase tracking-widest text-amber-300 mb-2">El Pichichi ${stats.year}</span>
                        <h3 class="font-bebas text-4xl sm:text-5xl text-white tracking-wide mb-5">
                            MÁXIMO GOLEADOR
                        </h3>
                        ${pichichi ? `
                            <div class="w-28 h-28 rounded-full overflow-hidden border-4 border-amber-400 shadow-2xl mb-4 bg-gray-800">
                                ${pichichi.foto ? `<img src="${pichichi.foto}" alt="${pichichi.nombre}" class="w-full h-full object-cover">` : `<div class="w-full h-full flex items-center justify-center text-3xl text-white"><i class="fas fa-user"></i></div>`}
                            </div>
                            <div class="font-bebas text-4xl text-white tracking-wide">${pichichi.nombre}</div>
                            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 font-extrabold text-lg my-3 shadow-lg">
                                ⚽ ${pichichi.goles} Goles
                            </div>
                            <p class="text-xs text-red-100 mb-5">
                                ${(pichichi.goles / Math.max(1, pichichi.pj)).toFixed(2)} goles por partido en ${pichichi.pj} presencias
                            </p>
                            <div class="w-full max-w-sm space-y-2">
                                ${runnerScorers.map((r, i) => `
                                    <div class="wrapped-glass-box flex items-center justify-between px-4 py-2 text-xs">
                                        <span class="font-bold text-white">#${i + 2} ${r.nombre}</span>
                                        <span class="font-extrabold text-amber-300">${r.goles} goles</span>
                                    </div>
                                `).join('')}
                            </div>
                        ` : '<p class="text-white">Sin datos de goleadores</p>'}
                    </div>
                `
            },

            // SLIDE 5: El Arquitecto y Rey G+A
            {
                bg: 'wrapped-bg-dark',
                html: `
                    <div class="flex flex-col items-center justify-center text-center h-full px-4">
                        <span class="text-xs font-extrabold uppercase tracking-widest text-blue-300 mb-2">Magia y Participación</span>
                        <h3 class="font-bebas text-4xl sm:text-5xl text-white tracking-wide mb-6">
                            ASISTENCIAS & CONTRIBUCIONES
                        </h3>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg">
                            ${assister ? `
                                <div class="wrapped-glass-box p-5 flex flex-col items-center">
                                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-blue-300 mb-3">🎯 Máximo Asistidor</span>
                                    <div class="w-20 h-20 rounded-full overflow-hidden border-2 border-blue-400 mb-3 bg-gray-800">
                                        ${assister.foto ? `<img src="${assister.foto}" alt="${assister.nombre}" class="w-full h-full object-cover">` : ''}
                                    </div>
                                    <div class="font-bold text-white text-base">${assister.nombre}</div>
                                    <div class="font-bebas text-3xl text-blue-300 mt-1">${assister.asistencias} Asist.</div>
                                </div>
                            ` : ''}
                            ${mvpContrib ? `
                                <div class="wrapped-glass-box p-5 flex flex-col items-center border-amber-400/40">
                                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 mb-3">🔥 Más Goles + Asist.</span>
                                    <div class="w-20 h-20 rounded-full overflow-hidden border-2 border-amber-400 mb-3 bg-gray-800">
                                        ${mvpContrib.foto ? `<img src="${mvpContrib.foto}" alt="${mvpContrib.nombre}" class="w-full h-full object-cover">` : ''}
                                    </div>
                                    <div class="font-bold text-white text-base">${mvpContrib.nombre}</div>
                                    <div class="font-bebas text-3xl text-amber-300 mt-1">${mvpContrib.contribuciones} G+A</div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `
            },

            // SLIDE 6: Mejor G/P y A/P
            {
                bg: 'wrapped-bg-gold',
                html: `
                    <div class="flex flex-col items-center justify-center text-center h-full px-4">
                        <span class="text-xs font-extrabold uppercase tracking-widest text-amber-300 mb-2">Efectividad por Partido</span>
                        <h3 class="font-bebas text-4xl sm:text-5xl text-white tracking-wide mb-6">
                            MEJOR PROMEDIO G/P Y A/P
                        </h3>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg">
                            ${bestGPP ? `
                                <div class="wrapped-glass-box p-5 flex flex-col items-center border-emerald-400/40">
                                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300 mb-3">⚽ Mejor G/P</span>
                                    <div class="w-20 h-20 rounded-full overflow-hidden border-2 border-emerald-400 mb-3 bg-gray-800">
                                        ${bestGPP.foto ? `<img src="${bestGPP.foto}" alt="${bestGPP.nombre}" class="w-full h-full object-cover">` : ''}
                                    </div>
                                    <div class="font-bold text-white text-base">${bestGPP.nombre}</div>
                                    <div class="font-bebas text-3xl text-emerald-300 mt-1">${bestGPP.gpp.toFixed(2)} G/P</div>
                                    <div class="text-[11px] text-gray-300 mt-1">${bestGPP.goles} goles en ${bestGPP.pj} PJ</div>
                                </div>
                            ` : ''}
                            ${bestAPP ? `
                                <div class="wrapped-glass-box p-5 flex flex-col items-center border-blue-400/40">
                                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-blue-300 mb-3">🎯 Mejor A/P</span>
                                    <div class="w-20 h-20 rounded-full overflow-hidden border-2 border-blue-400 mb-3 bg-gray-800">
                                        ${bestAPP.foto ? `<img src="${bestAPP.foto}" alt="${bestAPP.nombre}" class="w-full h-full object-cover">` : ''}
                                    </div>
                                    <div class="font-bold text-white text-base">${bestAPP.nombre}</div>
                                    <div class="font-bebas text-3xl text-blue-300 mt-1">${bestAPP.app.toFixed(2)} A/P</div>
                                    <div class="text-[11px] text-gray-300 mt-1">${bestAPP.asistencias} asist. en ${bestAPP.pj} PJ</div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `
            },

            // SLIDE 7: Mayor % de Victorias
            {
                bg: 'wrapped-bg-dark',
                html: `
                    <div class="flex flex-col items-center justify-center text-center h-full px-4">
                        <span class="text-xs font-extrabold uppercase tracking-widest text-emerald-300 mb-2">Amuleto del Equipo</span>
                        <h3 class="font-bebas text-4xl sm:text-5xl text-white tracking-wide mb-5">
                            MAYOR % DE VICTORIAS
                        </h3>
                        ${bestWinRate ? `
                            <div class="w-28 h-28 rounded-full overflow-hidden border-4 border-emerald-400 shadow-2xl mb-4 bg-gray-800">
                                ${bestWinRate.foto ? `<img src="${bestWinRate.foto}" alt="${bestWinRate.nombre}" class="w-full h-full object-cover">` : `<div class="w-full h-full flex items-center justify-center text-3xl text-white"><i class="fas fa-user"></i></div>`}
                            </div>
                            <div class="font-bebas text-4xl text-white tracking-wide">${bestWinRate.nombre}</div>
                            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-400 text-slate-950 font-extrabold text-lg my-3 shadow-lg">
                                🏆 ${bestWinRate.winRate.toFixed(1)}% Victorias
                            </div>
                            <p class="text-xs text-gray-300 mb-5">
                                Ganó ${bestWinRate.victorias} de ${bestWinRate.pj} partidos jugados
                            </p>
                            <div class="w-full max-w-sm space-y-2">
                                ${runnerWinRate.map((r, i) => `
                                    <div class="wrapped-glass-box flex items-center justify-between px-4 py-2 text-xs">
                                        <span class="font-bold text-white">#${i + 2} ${r.nombre}</span>
                                        <span class="font-extrabold text-emerald-300">${r.winRate.toFixed(1)}% (${r.victorias}/${r.pj})</span>
                                    </div>
                                `).join('')}
                            </div>
                        ` : '<p class="text-white">Sin datos disponibles</p>'}
                    </div>
                `
            },

            // SLIDE 8: El Mes Dorado
            {
                bg: 'wrapped-bg-gold',
                html: `
                    <div class="flex flex-col items-center justify-center text-center h-full px-4">
                        <span class="text-xs font-extrabold uppercase tracking-widest text-amber-300 mb-2">El Mejor Momento</span>
                        <h3 class="font-bebas text-4xl sm:text-5xl text-white tracking-wide mb-5">
                            EL MES DORADO ${stats.year}
                        </h3>
                        ${goldenMonth ? `
                            <div class="w-20 h-20 rounded-full bg-amber-400/20 border-2 border-amber-400 flex items-center justify-center text-3xl text-amber-300 mb-4 shadow-xl">
                                <i class="fas fa-sun"></i>
                            </div>
                            <div class="font-bebas text-5xl text-white tracking-wide">${goldenMonth.mes}</div>
                            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 font-extrabold text-base my-3 shadow-lg">
                                🌟 ${goldenMonth.v} ${goldenMonth.v === 1 ? 'Victoria' : 'Victorias'} (${Math.round((goldenMonth.v / goldenMonth.pj) * 100)}% éxito)
                            </div>
                            <p class="text-xs text-gray-200 mb-5">
                                ${goldenMonth.v}V · ${goldenMonth.e}E · ${goldenMonth.d}D en ${goldenMonth.pj} partidos · ${goldenMonth.gf} goles anotados
                            </p>
                            <div class="w-full max-w-sm space-y-2">
                                ${runnerMonths.map((m, i) => `
                                    <div class="wrapped-glass-box flex items-center justify-between px-4 py-2 text-xs">
                                        <span class="font-bold text-white">#${i + 2} ${m.mes}</span>
                                        <span class="font-extrabold text-amber-300">${m.v}V en ${m.pj} PJ (${Math.round((m.v / m.pj) * 100)}%)</span>
                                    </div>
                                `).join('')}
                            </div>
                        ` : '<p class="text-white">Sin datos de meses</p>'}
                    </div>
                `
            },

            // SLIDE 9: Las Duplas del Año
            {
                bg: 'wrapped-bg-dark',
                html: `
                    <div class="flex flex-col items-center justify-center text-center h-full px-4">
                        <span class="text-xs font-extrabold uppercase tracking-widest text-emerald-300 mb-2">Sociedades en Cancha</span>
                        <h3 class="font-bebas text-4xl sm:text-5xl text-white tracking-wide mb-4">
                            LAS DUPLAS DEL AÑO
                        </h3>
                        <div class="w-full max-w-md space-y-3.5">
                            ${topDuo ? `
                                <div class="wrapped-glass-box p-3.5 border-amber-400/40">
                                    <span class="block text-[11px] font-extrabold uppercase tracking-wider text-amber-300 mb-2.5">🤝 Dupla con Más Victorias Juntos</span>
                                    <div class="flex items-center justify-center gap-3 mb-2">
                                        <div class="flex flex-col items-center w-28">
                                            <div class="w-14 h-14 rounded-full overflow-hidden border-2 border-amber-400 bg-gray-800 mb-1">
                                                ${topDuo.p1.foto ? `<img src="${topDuo.p1.foto}" alt="${topDuo.p1.nombre}" class="w-full h-full object-cover">` : ''}
                                            </div>
                                            <span class="text-xs font-bold text-white leading-tight">${topDuo.p1.nombre}</span>
                                        </div>
                                        <div class="text-amber-300 font-bebas text-2xl">+</div>
                                        <div class="flex flex-col items-center w-28">
                                            <div class="w-14 h-14 rounded-full overflow-hidden border-2 border-amber-400 bg-gray-800 mb-1">
                                                ${topDuo.p2.foto ? `<img src="${topDuo.p2.foto}" alt="${topDuo.p2.nombre}" class="w-full h-full object-cover">` : ''}
                                            </div>
                                            <span class="text-xs font-bold text-white leading-tight">${topDuo.p2.nombre}</span>
                                        </div>
                                    </div>
                                    <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-extrabold">
                                        🏆 ${topDuo.victorias} victorias juntos en ${topDuo.pj} partidos (${Math.round((topDuo.victorias / topDuo.pj) * 100)}%)
                                    </div>
                                </div>
                            ` : ''}
                            ${topDuoWinRate ? `
                                <div class="wrapped-glass-box p-3.5 border-emerald-400/40">
                                    <span class="block text-[11px] font-extrabold uppercase tracking-wider text-emerald-300 mb-2.5">📈 Dupla con Mejor % Juntos</span>
                                    <div class="flex items-center justify-center gap-3 mb-2">
                                        <div class="flex flex-col items-center w-28">
                                            <div class="w-14 h-14 rounded-full overflow-hidden border-2 border-emerald-400 bg-gray-800 mb-1">
                                                ${topDuoWinRate.p1.foto ? `<img src="${topDuoWinRate.p1.foto}" alt="${topDuoWinRate.p1.nombre}" class="w-full h-full object-cover">` : ''}
                                            </div>
                                            <span class="text-xs font-bold text-white leading-tight">${topDuoWinRate.p1.nombre}</span>
                                        </div>
                                        <div class="text-emerald-300 font-bebas text-2xl">+</div>
                                        <div class="flex flex-col items-center w-28">
                                            <div class="w-14 h-14 rounded-full overflow-hidden border-2 border-emerald-400 bg-gray-800 mb-1">
                                                ${topDuoWinRate.p2.foto ? `<img src="${topDuoWinRate.p2.foto}" alt="${topDuoWinRate.p2.nombre}" class="w-full h-full object-cover">` : ''}
                                            </div>
                                            <span class="text-xs font-bold text-white leading-tight">${topDuoWinRate.p2.nombre}</span>
                                        </div>
                                    </div>
                                    <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/40 text-xs font-extrabold">
                                        ⚡ ${((topDuoWinRate.victorias / topDuoWinRate.pj) * 100).toFixed(1)}% victorias (${topDuoWinRate.victorias}V en ${topDuoWinRate.pj} PJ)
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `
            },

            // SLIDE 11: Rival Clásico, Nuestra Casa y Horario Cábala
            {
                bg: 'wrapped-bg-crimson',
                html: `
                    <div class="flex flex-col items-center justify-center text-center h-full px-4">
                        <span class="text-xs font-extrabold uppercase tracking-widest text-amber-300 mb-2">Curiosidades ${stats.year}</span>
                        <h3 class="font-bebas text-4xl sm:text-5xl text-white tracking-wide mb-5">
                            RIVAL, CANCHA Y CÁBALA
                        </h3>
                        <div class="w-full max-w-md space-y-3 text-left">
                            ${stats.topRival ? `
                                <div class="wrapped-glass-box p-4 flex items-center gap-4">
                                    <img src="${rivalEscudo}" alt="${stats.topRival.rival}" class="w-14 h-14 object-contain shrink-0">
                                    <div>
                                        <span class="text-[11px] font-bold uppercase tracking-wider text-amber-300">Rival más enfrentado</span>
                                        <div class="font-bold text-lg text-white">${stats.topRival.rival}</div>
                                        <div class="text-xs text-red-100 mt-0.5">${stats.topRival.pj} partidos (${stats.topRival.v}V · ${stats.topRival.e}E · ${stats.topRival.d}D)</div>
                                    </div>
                                </div>
                            ` : ''}
                            ${stats.topVenue ? `
                                <div class="wrapped-glass-box p-4 flex items-center gap-4">
                                    <div class="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center text-2xl text-emerald-300 shrink-0">
                                        <i class="fas fa-map-marked-alt"></i>
                                    </div>
                                    <div>
                                        <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Nuestra casa en ${stats.year}</span>
                                        <div class="font-bold text-lg text-white">${stats.topVenue.lugar}</div>
                                        <div class="text-xs text-red-100 mt-0.5">${stats.topVenue.pj} partidos jugados ahí (${stats.topVenue.v} victorias)</div>
                                    </div>
                                </div>
                            ` : ''}
                            ${luckyHour ? `
                                <div class="wrapped-glass-box p-4 flex items-center gap-4">
                                    <div class="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center text-2xl text-amber-300 shrink-0">
                                        <i class="fas fa-clock"></i>
                                    </div>
                                    <div>
                                        <span class="text-[11px] font-bold uppercase tracking-wider text-amber-300">Horario cábala</span>
                                        <div class="font-bold text-lg text-white">${luckyHour.hora}</div>
                                        <div class="text-xs text-red-100 mt-0.5">${Math.round((luckyHour.v / luckyHour.pj) * 100)}% de victorias (${luckyHour.v}V en ${luckyHour.pj} partidos)</div>
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `
            },

            // SLIDE 11: Constancia (Top 3 más partidos)
            {
                bg: 'wrapped-bg-gold',
                html: `
                    <div class="flex flex-col items-center justify-center text-center h-full px-4">
                        <span class="text-xs font-extrabold uppercase tracking-widest text-amber-300 mb-2">Compromiso ${stats.year}</span>
                        <h3 class="font-bebas text-4xl sm:text-5xl text-white tracking-wide mb-5">
                            JUGADOR MÁS CONSTANTE
                        </h3>
                        ${ironman ? `
                            <div class="w-28 h-28 rounded-full overflow-hidden border-4 border-amber-400 shadow-2xl mb-4 bg-gray-800">
                                ${ironman.foto ? `<img src="${ironman.foto}" alt="${ironman.nombre}" class="w-full h-full object-cover">` : `<div class="w-full h-full flex items-center justify-center text-3xl text-white"><i class="fas fa-user"></i></div>`}
                            </div>
                            <div class="font-bebas text-4xl text-white tracking-wide">${ironman.nombre}</div>
                            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 font-extrabold text-lg my-3 shadow-lg">
                                🏟️ ${ironman.pj} Partidos
                            </div>
                            <p class="text-xs text-red-100 mb-5">
                                Disputó ${ironman.pj} de ${stats.totalMatches} partidos del año (${Math.round((ironman.pj / stats.totalMatches) * 100)}% de asistencia)
                            </p>
                            <div class="w-full max-w-sm space-y-2">
                                ${runnerIronman.map((r, i) => `
                                    <div class="wrapped-glass-box flex items-center justify-between px-4 py-2 text-xs">
                                        <span class="font-bold text-white">#${i + 2} ${r.nombre}</span>
                                        <span class="font-extrabold text-amber-300">${r.pj} partidos (${Math.round((r.pj / stats.totalMatches) * 100)}%)</span>
                                    </div>
                                `).join('')}
                            </div>
                        ` : '<p class="text-white">Sin datos disponibles</p>'}
                    </div>
                `
            },

            // SLIDE 12: Tarjeta Final Descargable
            {
                bg: 'wrapped-bg-dark',
                html: `
                    <div class="flex flex-col items-center justify-center h-full px-3">
                        <div id="wrapped-share-card" class="w-full max-w-md rounded-2xl p-6 text-white relative overflow-hidden border border-amber-400/35 shadow-2xl" style="background: linear-gradient(155deg, #1a0407 0%, #6b0f16 55%, #0f172a 100%);">
                            <div class="flex items-center justify-between mb-4">
                                <div class="flex items-center gap-2.5">
                                    <img src="images/logo_tomates.png" alt="Tomates FC" class="w-10 h-10 object-contain">
                                    <div>
                                        <div class="font-bebas text-2xl leading-none tracking-wider">TOMATES FC</div>
                                        <div class="text-[10px] uppercase tracking-widest text-amber-300 font-bold">Wrapped ${stats.year}</div>
                                    </div>
                                </div>
                                <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-white/10 border border-white/20">Temuco</span>
                            </div>

                            <div class="grid grid-cols-3 gap-2 text-center mb-4">
                                <div class="rounded-xl bg-black/30 p-2.5 border border-white/10">
                                    <div class="font-bebas text-2xl text-white">${stats.totalMatches}</div>
                                    <div class="text-[10px] text-gray-300 uppercase">Partidos</div>
                                </div>
                                <div class="rounded-xl bg-black/30 p-2.5 border border-white/10">
                                    <div class="font-bebas text-2xl text-emerald-300">${stats.victorias}-${stats.empates}-${stats.derrotas}</div>
                                    <div class="text-[10px] text-gray-300 uppercase">V-E-D</div>
                                </div>
                                <div class="rounded-xl bg-black/30 p-2.5 border border-white/10">
                                    <div class="font-bebas text-2xl text-amber-300">${stats.gf}</div>
                                    <div class="text-[10px] text-gray-300 uppercase">Goles</div>
                                </div>
                            </div>

                            <div class="space-y-2 text-xs">
                                ${pichichi ? `
                                    <div class="flex justify-between items-center rounded-lg bg-white/10 px-3 py-2">
                                        <span class="text-gray-200">⚽ Goleador</span>
                                        <span class="font-bold text-white">${pichichi.nombre} (${pichichi.goles})</span>
                                    </div>` : ''}
                                ${assister ? `
                                    <div class="flex justify-between items-center rounded-lg bg-white/10 px-3 py-2">
                                        <span class="text-gray-200">🎯 Asistidor</span>
                                        <span class="font-bold text-white">${assister.nombre} (${assister.asistencias})</span>
                                    </div>` : ''}
                                ${bestWinRate ? `
                                    <div class="flex justify-between items-center rounded-lg bg-white/10 px-3 py-2">
                                        <span class="text-gray-200">📈 Mayor % Victorias</span>
                                        <span class="font-bold text-amber-300">${bestWinRate.nombre} (${bestWinRate.winRate.toFixed(1)}%)</span>
                                    </div>` : ''}
                                ${stats.biggestWin ? `
                                    <div class="flex justify-between items-center rounded-lg bg-white/10 px-3 py-2">
                                        <span class="text-gray-200">🏆 Mayor Goleada</span>
                                        <span class="font-bold text-emerald-300">${stats.biggestWin.resultado} vs ${stats.biggestWin.rival}</span>
                                    </div>` : ''}
                            </div>
                        </div>

                        <button type="button" id="download-wrapped-btn" onclick="downloadWrappedCard()" class="mt-4 px-6 py-2.5 rounded-full font-bold text-sm bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-lg transition flex items-center gap-2">
                            <i class="fas fa-download"></i>
                            <span>Descargar Tarjeta ${stats.year}</span>
                        </button>
                    </div>
                `
            }
        ];
    }

    function ensureWrappedModal() {
        if (document.getElementById('wrapped-modal')) return;

        const el = document.createElement('div');
        el.innerHTML = `
            <div id="wrapped-modal" class="fixed inset-0 z-[130] hidden items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md">
                <div id="wrapped-story-frame" class="relative w-full max-w-lg h-[86vh] max-h-[700px] rounded-3xl overflow-hidden shadow-2xl border border-white/15 flex flex-col">
                    <!-- Barras de progreso estilo Stories -->
                    <div class="relative z-20 px-4 pt-4 pb-2">
                        <div id="wrapped-progress-bars" class="flex gap-1.5 mb-3"></div>
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-2">
                                <img src="images/logo_tomates.png" alt="Logo" class="w-6 h-6 object-contain">
                                <span class="text-xs font-extrabold uppercase tracking-wider text-white/90">Tomates Wrapped</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <select id="wrapped-year-select" onchange="switchWrappedYear(this.value)" class="text-xs font-bold bg-black/35 text-white border border-white/25 rounded-full px-2.5 py-1 focus:outline-none">
                                    <option value="2026">2026</option>
                                    <option value="2025">2025</option>
                                </select>
                                <button onclick="closeTomatesWrapped()" class="w-8 h-8 rounded-full bg-black/35 hover:bg-black/60 text-white flex items-center justify-center transition" aria-label="Cerrar Wrapped">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Contenido del Slide -->
                    <div id="wrapped-slide-body" class="relative z-10 flex-1 overflow-y-auto py-2"></div>

                    <!-- Controles Inferior -->
                    <div class="relative z-20 px-5 py-4 flex items-center justify-between">
                        <button type="button" id="wrapped-prev-btn" onclick="prevWrappedSlide()" class="px-4 py-2 rounded-full text-xs font-bold bg-black/35 hover:bg-black/55 text-white border border-white/20 transition disabled:opacity-30">
                            <i class="fas fa-chevron-left mr-1"></i> Anterior
                        </button>
                        <span id="wrapped-counter" class="text-xs font-bold text-white/75">1 / 7</span>
                        <button type="button" id="wrapped-next-btn" onclick="nextWrappedSlide()" class="px-4 py-2 rounded-full text-xs font-bold bg-white text-slate-950 hover:bg-amber-300 transition shadow-md">
                            Siguiente <i class="fas fa-chevron-right ml-1"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(el);

        const frame = document.getElementById('wrapped-story-frame');
        frame.addEventListener('touchstart', e => {
            touchStartX = e.changedTouches[0].clientX;
        }, { passive: true });
        frame.addEventListener('touchend', e => {
            const dx = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(dx) > 45) {
                if (dx < 0) window.nextWrappedSlide();
                else window.prevWrappedSlide();
            }
        }, { passive: true });
    }

    function renderSlide() {
        const frame = document.getElementById('wrapped-story-frame');
        const body = document.getElementById('wrapped-slide-body');
        const bars = document.getElementById('wrapped-progress-bars');
        const prevBtn = document.getElementById('wrapped-prev-btn');
        const nextBtn = document.getElementById('wrapped-next-btn');
        const counter = document.getElementById('wrapped-counter');

        if (!frame || !body || slidesData.length === 0) return;

        const slide = slidesData[currentSlide];
        frame.className = `relative w-full max-w-lg h-[86vh] max-h-[700px] rounded-3xl overflow-hidden shadow-2xl border border-white/15 flex flex-col transition-all duration-300 ${slide.bg}`;
        body.innerHTML = slide.html;

        bars.innerHTML = slidesData.map((_, idx) => `
            <button type="button" onclick="goToWrappedSlide(${idx})" class="h-1.5 flex-1 rounded-full transition-all ${idx <= currentSlide ? 'bg-amber-400' : 'bg-white/25'}" aria-label="Slide ${idx + 1}"></button>
        `).join('');

        prevBtn.disabled = currentSlide === 0;
        if (currentSlide === slidesData.length - 1) {
            nextBtn.innerHTML = 'Cerrar <i class="fas fa-check ml-1"></i>';
            nextBtn.onclick = window.closeTomatesWrapped;
        } else {
            nextBtn.innerHTML = 'Siguiente <i class="fas fa-chevron-right ml-1"></i>';
            nextBtn.onclick = window.nextWrappedSlide;
        }
        counter.textContent = `${currentSlide + 1} / ${slidesData.length}`;
    }

    window.openTomatesWrapped = function(year = 2026) {
        ensureWrappedModal();
        currentYear = Number(year) || 2026;
        const select = document.getElementById('wrapped-year-select');
        if (select) select.value = String(currentYear);

        const stats = computeWrappedStats(currentYear);
        if (!stats) return;

        slidesData = buildSlides(stats);
        currentSlide = 0;
        renderSlide();

        const modal = document.getElementById('wrapped-modal');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.classList.add('overflow-hidden');
    };

    window.switchWrappedYear = function(year) {
        window.openTomatesWrapped(Number(year));
    };

    window.closeTomatesWrapped = function() {
        const modal = document.getElementById('wrapped-modal');
        if (!modal) return;
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.classList.remove('overflow-hidden');
    };

    window.nextWrappedSlide = function() {
        if (currentSlide < slidesData.length - 1) {
            currentSlide++;
            renderSlide();
        }
    };

    window.prevWrappedSlide = function() {
        if (currentSlide > 0) {
            currentSlide--;
            renderSlide();
        }
    };

    window.goToWrappedSlide = function(idx) {
        if (idx >= 0 && idx < slidesData.length) {
            currentSlide = idx;
            renderSlide();
        }
    };

    window.downloadWrappedCard = async function() {
        const card = document.getElementById('wrapped-share-card');
        const btn = document.getElementById('download-wrapped-btn');
        if (!card || typeof html2canvas !== 'function') return;

        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Generando...</span>';
        try {
            const canvas = await html2canvas(card, { scale: 2, backgroundColor: null, useCORS: true });
            const link = document.createElement('a');
            link.download = `TomatesFC_Wrapped_${currentYear}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        } catch (err) {
            console.error('Error exportando Wrapped:', err);
        } finally {
            btn.disabled = false;
            btn.innerHTML = `<i class="fas fa-download"></i> <span>Descargar Tarjeta ${currentYear}</span>`;
        }
    };

    document.addEventListener('keydown', function(e) {
        const modal = document.getElementById('wrapped-modal');
        if (!modal || modal.classList.contains('hidden')) return;
        if (e.key === 'Escape') window.closeTomatesWrapped();
        else if (e.key === 'ArrowRight') window.nextWrappedSlide();
        else if (e.key === 'ArrowLeft') window.prevWrappedSlide();
    });
})();
