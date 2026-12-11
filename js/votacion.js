// ============================================================
// VOTACION - Sistema de calificación post-partido (1 al 10)
// Prototipo local (localStorage) preparado para migrar a
// Firebase / Supabase sin cambiar la interfaz.
// ============================================================

(function() {
    const STORAGE_VOTES_KEY = 'tomatesfc_match_votes_v1';
    const STORAGE_USER_VOTED_KEY = 'tomatesfc_user_voted_matches_v1';
    const STORAGE_AUTH_KEY = 'tomatesfc_voter_session_v1';
    const TEAM_DEMO_PIN = 'tomates2026';

    // --- Utilidades de almacenamiento local (Prototipo) ---
    function getAllVotes() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_VOTES_KEY)) || {};
        } catch (e) {
            return {};
        }
    }

    function saveAllVotes(data) {
        localStorage.setItem(STORAGE_VOTES_KEY, JSON.stringify(data));
    }

    function getUserVotedMap() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_USER_VOTED_KEY)) || {};
        } catch (e) {
            return {};
        }
    }

    function saveUserVotedMap(data) {
        localStorage.setItem(STORAGE_USER_VOTED_KEY, JSON.stringify(data));
    }

    function getSession() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_AUTH_KEY));
        } catch (e) {
            return null;
        }
    }

    function setSession(session) {
        if (session) {
            localStorage.setItem(STORAGE_AUTH_KEY, JSON.stringify(session));
        } else {
            localStorage.removeItem(STORAGE_AUTH_KEY);
        }
    }

    function hasCurrentUserVoted(partidoId) {
        const session = getSession();
        if (!session) return false;
        const map = getUserVotedMap();
        const key = `${session.id}::${partidoId}`;
        return Boolean(map[key]);
    }

    function markCurrentUserVoted(partidoId) {
        const session = getSession();
        if (!session) return;
        const map = getUserVotedMap();
        map[`${session.id}::${partidoId}`] = true;
        saveUserVotedMap(map);
    }

    // --- Cálculo de promedios y MVP de un partido ---
    window.getMatchRatingsSummary = function(partidoId) {
        const allVotes = getAllVotes();
        const matchData = allVotes[String(partidoId)] || { ballotsCount: 0, scores: {} };
        const partido = typeof partidosData !== 'undefined' ? partidosData[partidoId] : null;
        const players = (partido && partido.jugadores) ? partido.jugadores : [];

        let topAvg = -1;
        let mvpNames = [];
        const byPlayer = {};

        players.forEach(j => {
            const list = (matchData.scores && matchData.scores[j.nombre]) ? matchData.scores[j.nombre] : [];
            const count = list.length;
            const avg = count > 0 ? Number((list.reduce((a, b) => a + b, 0) / count).toFixed(1)) : null;
            byPlayer[j.nombre] = { avg, count };

            if (avg !== null) {
                if (avg > topAvg) {
                    topAvg = avg;
                    mvpNames = [j.nombre];
                } else if (avg === topAvg) {
                    mvpNames.push(j.nombre);
                }
            }
        });

        // Solo hay MVP si existe al menos un voto
        if (topAvg < 0) mvpNames = [];

        return {
            ballotsCount: matchData.ballotsCount || 0,
            byPlayer,
            mvpNames,
            topAvg: topAvg >= 0 ? topAvg : null
        };
    };

    // Color visual de nota según puntuación
    function getScoreToneClasses(score) {
        if (score >= 9) return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/50';
        if (score >= 7) return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/50';
        if (score >= 5) return 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-400/50';
        return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-400/50';
    }

    // Badge que se inserta en cada tarjeta de jugador dentro del detalle de partido
    window.getMatchPlayerRatingBadgeHTML = function(partidoId, playerName) {
        const summary = window.getMatchRatingsSummary(partidoId);
        const info = summary.byPlayer[playerName];
        if (!info || info.avg === null) {
            return `
                <div class="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700/70 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>Calificación promedio</span>
                    <span class="italic">Sin votos aún</span>
                </div>
            `;
        }

        const isMvp = summary.mvpNames.includes(playerName);
        const tone = getScoreToneClasses(info.avg);

        return `
            <div class="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700/70 flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5">
                    <span class="text-xs font-medium text-gray-600 dark:text-gray-300">Nota:</span>
                    ${isMvp ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-400/20 text-amber-700 dark:text-amber-300 border border-amber-400/50"><i class="fas fa-crown text-amber-500"></i> MVP</span>` : ''}
                </div>
                <div class="flex items-center gap-2">
                    <span class="text-[11px] text-gray-500 dark:text-gray-400">(${info.count} ${info.count === 1 ? 'voto' : 'votos'})</span>
                    <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-sm font-extrabold border ${tone}">
                        <i class="fas fa-star text-[11px]"></i> ${info.avg.toFixed(1)}
                    </span>
                </div>
            </div>
        `;
    };

    // --- Banner contextual en la sección Partidos (sin botón flotante molesto) ---
    window.initVotingBanner = function() {
        const container = document.getElementById('latest-match-voting-banner');
        if (!container || typeof partidosData === 'undefined') return;

        const ids = Object.keys(partidosData).map(Number).sort((a, b) => b - a);
        const latestId = ids[0];
        if (!latestId) return;

        const latest = partidosData[latestId];
        const summary = window.getMatchRatingsSummary(latestId);
        const alreadyVoted = hasCurrentUserVoted(latestId);

        container.innerHTML = `
            <div class="voting-promo-card rounded-2xl p-4 md:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-xl bg-red-800/10 dark:bg-red-500/20 border border-red-800/20 dark:border-red-400/30 flex items-center justify-center shrink-0">
                        <i class="fas fa-star-half-alt text-red-800 dark:text-red-400 text-xl"></i>
                    </div>
                    <div>
                        <div class="flex flex-wrap items-center gap-2 mb-0.5">
                            <span class="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-red-800 text-white">Votación Post-Partido</span>
                            <span class="text-xs text-gray-500 dark:text-gray-400">${latest.fecha} • ${summary.ballotsCount} ${summary.ballotsCount === 1 ? 'evaluación' : 'evaluaciones'}</span>
                        </div>
                        <p class="font-bold text-gray-900 dark:text-white text-base">
                            Tomates FC ${latest.resultado} ${latest.rival}
                        </p>
                        <p class="text-xs text-gray-600 dark:text-gray-300">
                            ${summary.mvpNames.length > 0 ? `MVP parcial: <strong>${summary.mvpNames.join(', ')}</strong> (${summary.topAvg.toFixed(1)})` : 'Sé el primero en evaluar anónimamente del 1 al 10 a tus compañeros.'}
                        </p>
                    </div>
                </div>
                <button onclick="openLatestMatchVoting(${latestId})" class="w-full md:w-auto px-5 py-2.5 rounded-full font-bold text-sm transition flex items-center justify-center gap-2 ${alreadyVoted ? 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300' : 'bg-red-800 hover:bg-red-900 text-white shadow-md'}">
                    <i class="fas ${alreadyVoted ? 'fa-eye' : 'fa-poll'}"></i>
                    <span>${alreadyVoted ? 'Ver calificaciones' : 'Evaluar partido (1-10)'}</span>
                </button>
            </div>
        `;
    };

    window.openLatestMatchVoting = function(partidoId) {
        if (typeof showMatchDetails === 'function') {
            showMatchDetails(partidoId);
            if (!hasCurrentUserVoted(partidoId)) {
                setTimeout(() => window.requestVoteForMatch(partidoId), 120);
            }
        }
    };

    // --- Barra de votación dentro de Detalles del Partido ---
    window.renderMatchVotingBar = function(partidoId) {
        const bar = document.getElementById('match-voting-bar');
        if (!bar) return;

        const partido = partidosData[partidoId];
        if (!partido || !partido.jugadores || partido.jugadores.length === 0) {
            bar.innerHTML = '';
            return;
        }

        const session = getSession();
        const summary = window.getMatchRatingsSummary(partidoId);
        const alreadyVoted = hasCurrentUserVoted(partidoId);

        const sessionPill = session
            ? `<div class="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
                    <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>Sesión: <strong>${session.nombre}</strong></span>
                    <button onclick="logoutVoter(${partidoId})" class="ml-1 text-red-700 dark:text-red-400 hover:underline font-semibold" title="Cerrar sesión o cambiar de usuario en modo prueba">Salir</button>
               </div>`
            : `<span class="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                    <i class="fas fa-user-secret text-red-700 dark:text-red-400"></i>
                    Voto 100% anónimo (requiere acceso de plantel)
               </span>`;

        const mvpBadge = summary.mvpNames.length > 0
            ? `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/40">
                    <i class="fas fa-crown text-amber-500"></i>
                    MVP: ${summary.mvpNames.join(' / ')} (${summary.topAvg.toFixed(1)})
               </span>`
            : '';

        bar.innerHTML = `
            <div class="voting-panel rounded-2xl p-5 md:p-6 mb-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div class="space-y-2">
                    <div class="flex flex-wrap items-center gap-2.5">
                        <h4 class="text-lg font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                            <i class="fas fa-clipboard-check text-red-800 dark:text-red-400"></i>
                            Evaluación del Partido (1 al 10)
                        </h4>
                        <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
                            ${summary.ballotsCount} ${summary.ballotsCount === 1 ? 'voto recibido' : 'votos recibidos'}
                        </span>
                        ${mvpBadge}
                    </div>
                    <div class="flex flex-wrap items-center gap-3">
                        ${sessionPill}
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-start lg:justify-end">
                    ${alreadyVoted
                        ? `<span class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                                <i class="fas fa-check-circle"></i> Ya enviaste tu evaluación
                           </span>
                           <button onclick="resetDemoVotesForMatch(${partidoId})" class="px-3.5 py-2 rounded-full text-xs font-semibold border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition" title="Reiniciar votos locales de este partido para probar nuevamente">
                                <i class="fas fa-undo mr-1"></i> Reiniciar demo
                           </button>`
                        : `<button onclick="requestVoteForMatch(${partidoId})" class="w-full sm:w-auto px-6 py-2.5 rounded-full font-bold text-sm bg-red-800 hover:bg-red-900 text-white shadow-md transition flex items-center justify-center gap-2">
                                <i class="fas fa-star"></i>
                                <span>${session ? 'Calificar jugadores ahora' : 'Iniciar sesión y votar'}</span>
                           </button>`
                    }
                </div>
            </div>
        `;
    };

    // --- Flujo de Autenticación + Votación ---
    let pendingMatchIdAfterLogin = null;
    let currentDraftScores = {};

    window.requestVoteForMatch = function(partidoId) {
        const session = getSession();
        if (!session) {
            pendingMatchIdAfterLogin = partidoId;
            openVoterLoginModal();
            return;
        }
        if (hasCurrentUserVoted(partidoId)) {
            window.renderMatchVotingBar(partidoId);
            return;
        }
        openVotingModal(partidoId);
    };

    window.logoutVoter = function(partidoId) {
        setSession(null);
        if (partidoId) window.renderMatchVotingBar(partidoId);
        window.initVotingBanner();
    };

    window.resetDemoVotesForMatch = function(partidoId) {
        const allVotes = getAllVotes();
        delete allVotes[String(partidoId)];
        saveAllVotes(allVotes);

        const userMap = getUserVotedMap();
        Object.keys(userMap).forEach(k => {
            if (k.endsWith(`::${partidoId}`)) delete userMap[k];
        });
        saveUserVotedMap(userMap);

        if (typeof showMatchDetails === 'function') showMatchDetails(partidoId);
        window.initVotingBanner();
    };

    // --- Modal de Inicio de Sesión (solo para votar) ---
    function ensureModalsExist() {
        if (document.getElementById('voter-login-modal')) return;

        const playersOptions = typeof jugadoresData !== 'undefined'
            ? Object.entries(jugadoresData).map(([id, j]) => `<option value="${id}">${j.nombre}</option>`).join('')
            : '';

        const modalWrapper = document.createElement('div');
        modalWrapper.innerHTML = `
            <!-- Modal Login Plantel -->
            <div id="voter-login-modal" class="fixed inset-0 z-[120] hidden items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                <div class="voting-modal-card w-full max-w-md rounded-2xl p-6 md:p-7 shadow-2xl relative">
                    <button onclick="closeVoterLoginModal()" class="absolute top-4 right-4 text-gray-400 hover:text-gray-700 dark:hover:text-white p-1.5" aria-label="Cerrar">
                        <i class="fas fa-times text-lg"></i>
                    </button>
                    <div class="flex items-center gap-3 mb-4">
                        <div class="w-11 h-11 rounded-xl bg-red-800 text-white flex items-center justify-center shrink-0">
                            <i class="fas fa-shield-alt text-lg"></i>
                        </div>
                        <div>
                            <h3 class="text-xl font-extrabold text-gray-900 dark:text-white">Acceso del Plantel</h3>
                            <p class="text-xs text-gray-500 dark:text-gray-400">Solo necesario para votar anónimamente</p>
                        </div>
                    </div>

                    <div class="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                        <i class="fas fa-user-secret mt-0.5"></i>
                        <span><strong>Prototipo local:</strong> Tu identidad solo valida que votes 1 vez por partido. Las notas se guardan sin nombre. PIN de prueba: <code class="font-bold">${TEAM_DEMO_PIN}</code></span>
                    </div>

                    <form id="voter-login-form" class="space-y-4">
                        <div>
                            <label class="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5" for="voter-player-select">¿Quién eres?</label>
                            <select id="voter-player-select" required class="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-700">
                                <option value="">Selecciona tu nombre...</option>
                                ${playersOptions}
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5" for="voter-pin-input">Código del Equipo</label>
                            <input id="voter-pin-input" type="password" value="${TEAM_DEMO_PIN}" placeholder="Ingresa el código..." required
                                class="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-700">
                        </div>
                        <p id="voter-login-error" class="hidden text-xs font-semibold text-red-600 dark:text-red-400"></p>
                        <button type="submit" class="w-full py-3 rounded-xl font-bold text-sm bg-red-800 hover:bg-red-900 text-white shadow-md transition">
                            Entrar y Continuar a Votación
                        </button>
                    </form>
                </div>
            </div>

            <!-- Modal Votación 1-10 -->
            <div id="voting-modal" class="fixed inset-0 z-[120] hidden items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
                <div class="voting-modal-card w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden">
                    <div class="p-5 md:p-6 border-b border-gray-200 dark:border-gray-700 flex items-start justify-between gap-4">
                        <div>
                            <span class="text-[11px] font-extrabold uppercase tracking-wider text-red-800 dark:text-red-400">Boleta Anónima</span>
                            <h3 id="voting-modal-title" class="text-xl md:text-2xl font-extrabold text-gray-900 dark:text-white">Evaluar Partido</h3>
                            <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Puntúa del 1 (muy bajo) al 10 (figura del partido). Nadie verá qué nota pusiste.</p>
                        </div>
                        <button onclick="closeVotingModal()" class="text-gray-400 hover:text-gray-700 dark:hover:text-white p-1.5" aria-label="Cerrar votación">
                            <i class="fas fa-times text-lg"></i>
                        </button>
                    </div>

                    <div id="voting-modal-players" class="p-5 md:p-6 overflow-y-auto space-y-4 flex-1"></div>

                    <div class="p-4 md:p-5 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <span id="voting-progress-text" class="text-xs font-semibold text-gray-600 dark:text-gray-300">0 de 0 jugadores calificados</span>
                        <div class="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                            <button type="button" onclick="closeVotingModal()" class="px-4 py-2.5 rounded-full text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 transition">
                                Cancelar
                            </button>
                            <button type="button" id="submit-votes-btn" onclick="submitMatchBallot()" class="px-6 py-2.5 rounded-full text-sm font-bold bg-red-800 hover:bg-red-900 text-white shadow-md transition disabled:opacity-40 disabled:cursor-not-allowed" disabled>
                                Enviar Voto Anónimo
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modalWrapper);

        document.getElementById('voter-login-form').addEventListener('submit', function(e) {
            e.preventDefault();
            const select = document.getElementById('voter-player-select');
            const pinInput = document.getElementById('voter-pin-input');
            const errEl = document.getElementById('voter-login-error');

            const playerId = select.value;
            const pin = pinInput.value.trim();

            if (!playerId) {
                errEl.textContent = 'Selecciona tu jugador para continuar.';
                errEl.classList.remove('hidden');
                return;
            }
            if (pin !== TEAM_DEMO_PIN) {
                errEl.textContent = `Código incorrecto. Para este prototipo usa: ${TEAM_DEMO_PIN}`;
                errEl.classList.remove('hidden');
                return;
            }

            errEl.classList.add('hidden');
            const playerName = jugadoresData[playerId]?.nombre || playerId;
            setSession({ id: playerId, nombre: playerName });
            closeVoterLoginModal();

            if (pendingMatchIdAfterLogin !== null) {
                const targetMatchId = pendingMatchIdAfterLogin;
                pendingMatchIdAfterLogin = null;
                window.renderMatchVotingBar(targetMatchId);
                window.initVotingBanner();
                if (!hasCurrentUserVoted(targetMatchId)) {
                    openVotingModal(targetMatchId);
                }
            }
        });
    }

    function openVoterLoginModal() {
        ensureModalsExist();
        const modal = document.getElementById('voter-login-modal');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.classList.add('overflow-hidden');
    }

    window.closeVoterLoginModal = function() {
        const modal = document.getElementById('voter-login-modal');
        if (!modal) return;
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.classList.remove('overflow-hidden');
    };

    // --- Modal de Votación 1-10 ---
    let activeVotingMatchId = null;

    function openVotingModal(partidoId) {
        ensureModalsExist();
        activeVotingMatchId = partidoId;
        currentDraftScores = {};

        const partido = partidosData[partidoId];
        if (!partido) return;

        document.getElementById('voting-modal-title').textContent = `Tomates FC ${partido.resultado} ${partido.rival}`;
        const listEl = document.getElementById('voting-modal-players');
        listEl.innerHTML = '';

        partido.jugadores.forEach((j, idx) => {
            const row = document.createElement('div');
            row.className = 'p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/60';

            let buttonsHTML = '';
            for (let score = 1; score <= 10; score++) {
                buttonsHTML += `
                    <button type="button" data-player-idx="${idx}" data-score="${score}"
                        onclick="selectPlayerScore(${idx}, ${score})"
                        class="score-btn w-8 h-8 sm:w-9 sm:h-9 rounded-lg font-bold text-xs sm:text-sm border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/60 text-gray-700 dark:text-gray-200 hover:border-red-600 transition">
                        ${score}
                    </button>
                `;
            }

            row.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                        <p class="font-bold text-gray-900 dark:text-white text-base">${j.nombre}</p>
                        <p class="text-xs text-gray-500 dark:text-gray-400">⚽ ${j.goles} ${j.goles === 1 ? 'gol' : 'goles'} • 🎯 ${j.asistencias} ${j.asistencias === 1 ? 'asist.' : 'asist.'}</p>
                    </div>
                    <span id="draft-score-label-${idx}" class="text-xs font-bold px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300">
                        Sin nota
                    </span>
                </div>
                <div class="flex flex-wrap gap-1.5 justify-between sm:justify-start">
                    ${buttonsHTML}
                </div>
            `;
            listEl.appendChild(row);
        });

        updateVotingProgress();

        const modal = document.getElementById('voting-modal');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.classList.add('overflow-hidden');
    }

    window.selectPlayerScore = function(idx, score) {
        const partido = partidosData[activeVotingMatchId];
        const jugador = partido && partido.jugadores ? partido.jugadores[idx] : null;
        if (!jugador) return;

        currentDraftScores[jugador.nombre] = score;

        document.querySelectorAll(`.score-btn[data-player-idx="${idx}"]`).forEach(btn => {
            const btnScore = Number(btn.dataset.score);
            btn.classList.remove('bg-red-800', 'text-white', 'border-red-800', 'scale-105', 'shadow-md');
            btn.classList.add('bg-gray-50', 'dark:bg-gray-700/60', 'text-gray-700', 'dark:text-gray-200', 'border-gray-200', 'dark:border-gray-600');
            if (btnScore === score) {
                btn.classList.remove('bg-gray-50', 'dark:bg-gray-700/60', 'text-gray-700', 'dark:text-gray-200', 'border-gray-200', 'dark:border-gray-600');
                btn.classList.add('bg-red-800', 'text-white', 'border-red-800', 'scale-105', 'shadow-md');
            }
        });

        const label = document.getElementById(`draft-score-label-${idx}`);
        if (label) {
            label.className = `text-xs font-extrabold px-2.5 py-1 rounded-full border ${getScoreToneClasses(score)}`;
            label.textContent = `Nota: ${score}/10`;
        }

        updateVotingProgress();
    };

    function updateVotingProgress() {
        const partido = partidosData[activeVotingMatchId];
        if (!partido) return;
        const total = partido.jugadores.length;
        const rated = Object.keys(currentDraftScores).length;

        const textEl = document.getElementById('voting-progress-text');
        const submitBtn = document.getElementById('submit-votes-btn');
        if (textEl) textEl.textContent = `${rated} de ${total} jugadores calificados`;
        if (submitBtn) submitBtn.disabled = rated < total;
    }

    window.closeVotingModal = function() {
        const modal = document.getElementById('voting-modal');
        if (!modal) return;
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.classList.remove('overflow-hidden');
    };

    window.submitMatchBallot = function() {
        if (!activeVotingMatchId) return;
        const matchKey = String(activeVotingMatchId);
        const allVotes = getAllVotes();

        if (!allVotes[matchKey]) {
            allVotes[matchKey] = { ballotsCount: 0, scores: {} };
        }

        allVotes[matchKey].ballotsCount += 1;
        Object.entries(currentDraftScores).forEach(([playerName, score]) => {
            if (!allVotes[matchKey].scores[playerName]) {
                allVotes[matchKey].scores[playerName] = [];
            }
            allVotes[matchKey].scores[playerName].push(score);
        });

        saveAllVotes(allVotes);
        markCurrentUserVoted(activeVotingMatchId);

        const matchIdDone = activeVotingMatchId;
        closeVotingModal();

        if (typeof showMatchDetails === 'function') showMatchDetails(matchIdDone);
        window.initVotingBanner();
    };

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            window.closeVoterLoginModal();
            window.closeVotingModal();
        }
    });
})();
