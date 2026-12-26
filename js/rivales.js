// ============================================================
// RIVALES - Estadísticas, tarjetas y detalles por rival
// ============================================================

// Retorna la URL del escudo según el nombre del rival
function getEscudoRival(rival) {
    const escudos = {
        'Vaqueros':       'images/escudo_default.png',
        'Real Justicia':  'images/escudo_real_justicia.png',
        'Equipo Maradona':'images/escudo_default.png',
        'Manchester ICI': 'images/escudo_manchester_ici.png',
        'Resistencia IC': 'images/escudo_resistencia.png',
        'Medicina FC': 'images/escudo_Medicina_FC.png',
        'Interdiktos': 'images/escudo_interdiktos.png',
        'Real Madrici': 'images/escudo_real_madrici.png',
        'Rupu FC': 'images/escudo_Rupu_FC.png',
        'Real Nutrid': 'images/escudo_Real_Nutrid.png',
        'Pirula': 'images/escudo_pirula.png',
        'default':        'images/escudo_default.png'
    };
    return escudos[rival] || escudos['default'];
}

// Calcula y ordena estadísticas agrupadas por rival
function getRivalesStats() {
    const rivalesStats = {};
    Object.values(partidosData).forEach(partido => {
        const rival = partido.rival;
        if (!rivalesStats[rival]) {
            rivalesStats[rival] = { partidos: 0, victorias: 0, empates: 0, derrotas: 0, golesFavor: 0, golesContra: 0, matches: [] };
        }
        const [gf, gc] = partido.resultado.split('-').map(Number);
        rivalesStats[rival].partidos++;
        rivalesStats[rival].golesFavor += gf;
        rivalesStats[rival].golesContra += gc;
        rivalesStats[rival].matches.push(partido);
        if (gf > gc) rivalesStats[rival].victorias++;
        else if (gf === gc) rivalesStats[rival].empates++;
        else rivalesStats[rival].derrotas++;
    });
    return Object.entries(rivalesStats)
        .sort(([, a], [, b]) => b.partidos - a.partidos)
        .map(([rival, stats]) => ({
            rival, ...stats,
            porcentajeVictorias: Math.round((stats.victorias / stats.partidos) * 100)
        }));
}

// Renderiza las tarjetas de resumen por rival
window.renderRivales = function() {
    const rivales = getRivalesStats();
    const container = document.getElementById('rivales-container');
    if (!container) return;
    container.innerHTML = '';
    rivales.forEach(rivalData => {
        const escudoRival = getEscudoRival(rivalData.rival);

        // Barra de efectividad
        const winrate = rivalData.porcentajeVictorias;
        const winrateGradient = winrate >= 60 
            ? 'from-emerald-500 to-green-600' 
            : (winrate >= 40 ? 'from-amber-500 to-yellow-600' : 'from-red-500 to-rose-600');

        container.innerHTML += `
            <div class="rival-card group" onclick="showRivalDetails('${rivalData.rival}')">
                <div class="flex items-center justify-center mb-4 w-full">
                    <span class="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">${rivalData.partidos} ${rivalData.partidos === 1 ? 'partido' : 'partidos'}</span>
                </div>

                <div class="rival-crest-wrapper mb-3">
                    <img src="${escudoRival}" alt="Escudo ${rivalData.rival}" class="rival-crest-img">
                </div>

                <h3 class="rival-name text-center">${rivalData.rival}</h3>

                <!-- Récord en píldoras (W-D-L) -->
                <div class="flex items-center justify-center gap-2 my-3">
                    <span class="rival-record-pill record-w" title="Victorias">${rivalData.victorias}V</span>
                    <span class="rival-record-pill record-d" title="Empates">${rivalData.empates}E</span>
                    <span class="rival-record-pill record-l" title="Derrotas">${rivalData.derrotas}D</span>
                </div>

                <!-- Barra de efectividad -->
                <div class="rival-winrate-box w-full">
                    <div class="flex justify-between items-center text-xs font-bold mb-1.5">
                        <span class="text-gray-600 dark:text-gray-400 font-semibold">Efectividad</span>
                        <span class="font-extrabold text-red-800 dark:text-red-400">${winrate}%</span>
                    </div>
                    <div class="w-full h-2.5 bg-gray-200 dark:bg-gray-700/80 rounded-full overflow-hidden p-0.5 border border-gray-300/40 dark:border-gray-600/30">
                        <div class="h-full rounded-full bg-gradient-to-r ${winrateGradient} transition-all duration-700" style="width: ${Math.max(winrate, 5)}%"></div>
                    </div>
                    <div class="flex justify-between items-center text-[11px] text-gray-600 dark:text-gray-400 mt-2 font-medium">
                        <span>Goles: <strong class="text-gray-800 dark:text-gray-200">${rivalData.golesFavor} GF</strong></span>
                        <span>Contra: <strong class="text-gray-800 dark:text-gray-200">${rivalData.golesContra} GC</strong></span>
                    </div>
                </div>

                <button class="rival-action-btn mt-5 w-full">
                    <span>Ver Historial</span>
                    <i class="fas fa-arrow-right ml-1 transition-transform duration-300 group-hover:translate-x-1.5"></i>
                </button>
            </div>
        `;
    });
};

// Muestra el detalle de partidos y jugadores contra un rival
window.showRivalDetails = function(rivalName) {
    const rivalData = getRivalesStats().find(r => r.rival === rivalName);
    if (!rivalData) return;

    const rivalDetails = document.getElementById('rival-details');
    if (rivalDetails && rivalDetails.classList.contains('hidden')) {
        window.savedScrollPosition = window.scrollY;
    }

    window.cambiarSeccion('rivales', { pushState: false, scrollTop: false });
    document.getElementById('rivales-container').classList.add('hidden');
    if (rivalDetails) rivalDetails.classList.remove('hidden');

    const escudoRival = getEscudoRival(rivalName);
    
    // 3. Banner Versus Cinematográfico
    document.getElementById('rival-header').innerHTML = `
        <div class="rival-versus-banner relative overflow-hidden rounded-3xl p-6 md:p-8 shadow-2xl text-white">
            <div class="versus-bg-glow"></div>
            <div class="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
                <!-- Local: Tomates FC -->
                <div class="flex flex-col items-center flex-1 text-center">
                    <div class="versus-shield-box">
                        <img src="images/logo_tomates.png" alt="Tomates FC" class="h-20 w-20 md:h-24 md:w-24 object-contain drop-shadow-xl">
                    </div>
                    <h3 class="font-black text-2xl md:text-3xl tracking-wide uppercase mt-2 text-white">Tomates FC</h3>
                </div>

                <!-- Centro: Marcador H2H & VS -->
                <div class="flex flex-col items-center justify-center text-center px-4">
                    <span class="versus-vs-badge">VS</span>
                    <div class="versus-score-row mt-3">
                        <div class="versus-stat-col">
                            <span class="text-green-400 font-black text-3xl md:text-5xl font-bebas">${rivalData.victorias}</span>
                            <span class="text-[10px] uppercase font-bold tracking-widest text-gray-300">Victorias</span>
                        </div>
                        <span class="versus-stat-dash text-gray-400 text-2xl font-light">-</span>
                        <div class="versus-stat-col">
                            <span class="text-amber-300 font-black text-3xl md:text-5xl font-bebas">${rivalData.empates}</span>
                            <span class="text-[10px] uppercase font-bold tracking-widest text-gray-300">Empates</span>
                        </div>
                        <span class="versus-stat-dash text-gray-400 text-2xl font-light">-</span>
                        <div class="versus-stat-col">
                            <span class="text-red-400 font-black text-3xl md:text-5xl font-bebas">${rivalData.derrotas}</span>
                            <span class="text-[10px] uppercase font-bold tracking-widest text-gray-300">Derrotas</span>
                        </div>
                    </div>
                    <div class="versus-summary-pill mt-4">
                        <span>${rivalData.partidos} ${rivalData.partidos === 1 ? 'partido' : 'partidos'}</span>
                        <span>•</span>
                        <span>${rivalData.golesFavor} GF / ${rivalData.golesContra} GC (${(rivalData.golesFavor - rivalData.golesContra) >= 0 ? '+' : ''}${rivalData.golesFavor - rivalData.golesContra})</span>
                        <span>•</span>
                        <span class="text-yellow-400">${rivalData.porcentajeVictorias}% Éxito</span>
                    </div>
                </div>

                <!-- Visitante: Rival -->
                <div class="flex flex-col items-center flex-1 text-center">
                    <div class="versus-shield-box">
                        <img src="${escudoRival}" alt="${rivalName}" class="h-20 w-20 md:h-24 md:w-24 object-contain drop-shadow-xl">
                    </div>
                    <h3 class="font-black text-2xl md:text-3xl tracking-wide uppercase mt-2 text-white">${rivalName}</h3>
                </div>
            </div>
        </div>
    `;

    const matchesContainer = document.getElementById('rival-matches-container');
    matchesContainer.innerHTML = '';

    // Calcular totales acumulados de los 9 jugadores contra este rival
    const normName = str => String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const totalsMap = {};
    if (typeof jugadoresData !== 'undefined') {
        Object.values(jugadoresData).forEach(j => {
            totalsMap[normName(j.nombre)] = {
                nombre: j.nombre,
                numero: j.numero,
                partidos: 0,
                goles: 0,
                asistencias: 0
            };
        });
    }
    rivalData.matches.forEach(partido => {
        (partido.jugadores || []).forEach(j => {
            const key = normName(j.nombre);
            if (!totalsMap[key]) {
                totalsMap[key] = { nombre: j.nombre, numero: null, partidos: 0, goles: 0, asistencias: 0 };
            }
            totalsMap[key].partidos += 1;
            totalsMap[key].goles += Number(j.goles || 0);
            totalsMap[key].asistencias += Number(j.asistencias || 0);
        });
    });

    const playersTotalsList = Object.values(totalsMap).sort((a, b) => {
        if ((a.partidos > 0) !== (b.partidos > 0)) return b.partidos - a.partidos;
        const contribDiff = (b.goles + b.asistencias) - (a.goles + a.asistencias);
        if (contribDiff !== 0) return contribDiff;
        if (b.goles !== a.goles) return b.goles - a.goles;
        return b.partidos - a.partidos;
    });

    const totalsContainer = document.getElementById('rival-players-totals');
    if (totalsContainer) {
        totalsContainer.innerHTML = `
            <div class="bg-white dark:bg-gray-900/90 rounded-2xl p-5 md:p-6 shadow-lg border border-slate-200 dark:border-gray-700/80">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-200 dark:border-gray-700/80">
                    <div>
                        <h4 class="font-outfit text-lg md:text-xl font-extrabold text-slate-900 dark:text-white tracking-normal flex items-center gap-2">
                            <i class="fas fa-users text-red-800 dark:text-red-400"></i>
                            Totales del Plantel vs ${rivalName}
                        </h4>
                        <p class="text-xs text-slate-600 dark:text-gray-400">Rendimiento acumulado de los ${playersTotalsList.length} jugadores contra este rival</p>
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    ${playersTotalsList.map(p => {
                        const inactive = p.partidos === 0;
                        return `
                            <div class="flex items-center justify-between gap-3 p-3.5 rounded-xl border ${inactive ? 'bg-slate-50/70 dark:bg-gray-800/30 border-slate-200/80 dark:border-gray-800 opacity-65' : 'bg-slate-50 dark:bg-gray-800/75 border-slate-200 dark:border-gray-700'}">
                                <div class="min-w-0">
                                    <p class="font-bold text-sm text-slate-900 dark:text-white truncate">${p.nombre}</p>
                                    <p class="text-[11px] font-semibold text-slate-500 dark:text-gray-400">${p.numero ? `#${p.numero} • ` : ''}${p.partidos} ${p.partidos === 1 ? 'partido' : 'partidos'}</p>
                                </div>
                                <div class="flex items-center gap-2 shrink-0 text-xs font-extrabold">
                                    <span class="px-2 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/60" title="Goles">⚽ ${p.goles}</span>
                                    <span class="px-2 py-1 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-900 dark:text-blue-300 border border-blue-300 dark:border-blue-700/60" title="Asistencias">🎯 ${p.asistencias}</span>
                                    <span class="px-2 py-1 rounded-lg bg-slate-200 dark:bg-gray-700 text-slate-800 dark:text-gray-200 border border-slate-300 dark:border-gray-600" title="Partidos Jugados">${p.partidos} PJ</span>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    rivalData.matches.forEach(partido => {
        const [gf, gc] = partido.resultado.split('-');
        let resultadoClass = 'derrota', resultadoText = 'Derrota';
        if (parseInt(gf) > parseInt(gc)) { resultadoClass = 'victoria'; resultadoText = 'Victoria'; }
        else if (parseInt(gf) === parseInt(gc)) { resultadoClass = 'empate'; resultadoText = 'Empate'; }

        const jugadoresHTML = (partido.jugadores && partido.jugadores.length > 0)
            ? `<div class="rival-players-container">
                ${partido.jugadores.map(j => `
                    <div class="rival-player-card">
                        <div class="rival-player-name">${j.nombre}</div>
                        <div class="flex items-center justify-center gap-3 text-xs font-semibold mt-1">
                            <span class="text-green-600 dark:text-green-400 font-bold">⚽ ${j.goles}G</span>
                            <span class="text-blue-600 dark:text-blue-400 font-bold">🎯 ${j.asistencias}A</span>
                        </div>
                    </div>
                `).join('')}
               </div>`
            : '<p class="text-gray-500 text-sm italic mt-2">No hay datos de jugadores disponibles.</p>';

        matchesContainer.innerHTML += `
            <div class="rival-match-card result-border-${resultadoClass}">
                <div class="rival-match-header">
                    <div class="flex flex-wrap items-center gap-2 text-sm text-gray-700 dark:text-gray-300 font-medium">
                        <i class="fas fa-calendar-alt text-red-700 dark:text-red-400"></i>
                        <span>${partido.fecha}${partido.temporada ? ` <span class="ml-1 px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-700/50">${partido.temporada}</span>` : ''} • ${partido.lugar} • ${partido.hora}</span>
                    </div>
                </div>
                <div class="rival-match-result ${resultadoClass}">${partido.resultado} (${resultadoText})</div>
                ${jugadoresHTML}
            </div>
        `;
    });

    window.scrollTo({ top: 0, behavior: 'instant' });
    window.history.pushState({ section: 'rival-details', rival: rivalName }, '', `#rivales/${rivalName}`);
};

// Vuelve a la lista de tarjetas de rivales
window.backToRivales = function() {
    const rivalDetails = document.getElementById('rival-details');
    if (rivalDetails) rivalDetails.classList.add('hidden');
    window.mostrarSecciones(['inicio', 'historia', 'equipo', 'partidos', 'rivales']);
    const rivalesContainer = document.getElementById('rivales-container');
    if (rivalesContainer) rivalesContainer.classList.remove('hidden');
    renderRivales();
    renderMatches('todos');
    window.history.pushState({ section: 'rivales' }, '', '#rivales');
    
    if (typeof window.restoreScrollOrSection === 'function') {
        window.restoreScrollOrSection('rivales');
    } else {
        window.scrollTo({ top: window.savedScrollPosition || 0, behavior: 'instant' });
    }
};
