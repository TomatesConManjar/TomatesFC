// ============================================================
// VOTACION - Sistema de calificación post-partido (1 al 10)
// Conectado a Supabase (RPC seguras + anonimato real):
//  - Solo visible en Detalles del Partido (#match-details-section)
//  - Solo pueden votar los jugadores que jugaron ese partido
//  - Cada jugador califica a todos sus compañeros excepto a sí mismo
//  - Acceso con PIN individual + opción de cambiar PIN
// ============================================================

(function() {
    const SUPABASE_URL = 'https://pcacdifnylarmalfzkmo.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_iqln1-OG2NY3L6B_fkQc_Q_7R59R0HX';
    const STORAGE_AUTH_KEY = 'tomatesfc_voter_session_v2';

    // Caché en memoria de resúmenes por partido { [partidoId]: { ballotsCount, alreadyVoted, scoresByKey, loading, error } }
    const matchSummaryCache = {};

    // Normaliza nombres para evitar diferencias por tildes (ej. Santibáñez vs Santíbáñez)
    function normalizeName(name) {
        return String(name || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();
    }

    // --- Cliente ligero para RPC de Supabase ---
    async function callSupabaseRPC(fnName, params) {
        const headers = {
            'apikey': SUPABASE_KEY,
            'Content-Type': 'application/json'
        };
        if (SUPABASE_KEY.startsWith('eyJ')) {
            headers['Authorization'] = `Bearer ${SUPABASE_KEY}`;
        }

        const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
            method: 'POST',
            headers,
            body: JSON.stringify(params || {})
        });

        const text = await res.text();
        let data = null;
        try {
            data = text ? JSON.parse(text) : null;
        } catch (e) {
            data = null;
        }

        if (!res.ok) {
            const msg = (data && (data.message || data.error || data.hint)) || `Error HTTP ${res.status}`;
            throw new Error(msg);
        }
        return data;
    }

    // --- Sesión local del jugador autenticado ---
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

    // Verifica si el jugador participó en este partido
    function didPlayerPlayInMatch(partidoId, playerName) {
        const partido = typeof partidosData !== 'undefined' ? partidosData[partidoId] : null;
        if (!partido || !Array.isArray(partido.jugadores)) return false;
        const targetNorm = normalizeName(playerName);
        return partido.jugadores.some(j => normalizeName(j.nombre) === targetNorm);
    }

    // Lista de compañeros evaluables (excluye al votante actual)
    function getRateablePlayersForMatch(partidoId, voterName) {
        const partido = typeof partidosData !== 'undefined' ? partidosData[partidoId] : null;
        if (!partido || !Array.isArray(partido.jugadores)) return [];
        const voterNorm = normalizeName(voterName);
        return partido.jugadores.filter(j => normalizeName(j.nombre) !== voterNorm);
    }

    // --- Obtención y caché de datos desde Supabase ---
    async function fetchMatchSummary(partidoId) {
        const key = String(partidoId);
        const session = getSession();
        matchSummaryCache[key] = {
            ...(matchSummaryCache[key] || {}),
            loading: true,
            error: null
        };

        try {
            const partido = typeof partidosData !== 'undefined' ? partidosData[partidoId] : null;
            const totalParticipantes = (partido && Array.isArray(partido.jugadores)) ? partido.jugadores.length : 0;

            const res = await callSupabaseRPC('obtener_resumen_partido', {
                p_partido_id: Number(partidoId),
                p_voter_key: session ? session.playerKey : null,
                p_total_participantes: totalParticipantes
            });

            matchSummaryCache[key] = {
                ballotsCount: (res && typeof res.ballots_count === 'number') ? res.ballots_count : 0,
                alreadyVoted: Boolean(res && res.already_voted),
                isRevealed: Boolean(res && res.is_revealed),
                scoresByKey: (res && res.scores) ? res.scores : {},
                loading: false,
                error: null
            };
        } catch (err) {
            console.error('Error cargando resumen de votación:', err);
            matchSummaryCache[key] = {
                ...(matchSummaryCache[key] || { ballotsCount: 0, alreadyVoted: false, isRevealed: false, scoresByKey: {} }),
                loading: false,
                error: err.message
            };
        }

        refreshMatchUI(partidoId);
    }

    function refreshMatchUI(partidoId) {
        renderVotingBarOnly(partidoId);

        const summary = window.getMatchRatingsSummary(partidoId);
        document.querySelectorAll('.match-player-rating-slot[data-rating-player]').forEach(slot => {
            const playerName = slot.getAttribute('data-rating-player');
            slot.innerHTML = window.getMatchPlayerRatingBadgeHTML(partidoId, playerName);

            const card = slot.closest('[data-match-player-card]');
            if (card) {
                const isMvp = summary.mvpNames.includes(playerName);
                card.classList.remove(
                    'border-amber-400', 'dark:border-amber-500', 'ring-1', 'ring-amber-400/40',
                    'border-red-100', 'dark:border-gray-700', 'hover:border-red-300', 'dark:hover:border-red-500'
                );
                if (isMvp) {
                    card.classList.add('border-amber-400', 'dark:border-amber-500', 'ring-1', 'ring-amber-400/40');
                } else {
                    card.classList.add('border-red-100', 'dark:border-gray-700', 'hover:border-red-300', 'dark:hover:border-red-500');
                }
            }
        });
    }

    // --- Cálculo de promedios y MVP a partir del caché de Supabase ---
    window.getMatchRatingsSummary = function(partidoId) {
        const cached = matchSummaryCache[String(partidoId)] || {
            ballotsCount: 0,
            alreadyVoted: false,
            isRevealed: false,
            scoresByKey: {},
            loading: false,
            error: null
        };
        const partido = typeof partidosData !== 'undefined' ? partidosData[partidoId] : null;
        const players = (partido && partido.jugadores) ? partido.jugadores : [];
        const isRevealed = Boolean(cached.isRevealed);

        let topAvg = -1;
        let mvpNames = [];
        const byPlayer = {};

        players.forEach(j => {
            if (!isRevealed) {
                byPlayer[j.nombre] = { avg: null, count: 0 };
                return;
            }
            const pKey = normalizeName(j.nombre);
            const raw = cached.scoresByKey ? cached.scoresByKey[pKey] : null;
            const count = raw ? Number(raw.count || 0) : 0;
            const avg = (raw && raw.avg !== null && raw.avg !== undefined && count > 0)
                ? Number(raw.avg)
                : null;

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

        if (!isRevealed || topAvg < 0) mvpNames = [];

        return {
            ballotsCount: cached.ballotsCount || 0,
            alreadyVoted: Boolean(cached.alreadyVoted),
            isRevealed,
            loading: Boolean(cached.loading),
            error: cached.error || null,
            totalParticipants: players.length,
            byPlayer,
            mvpNames,
            topAvg: topAvg >= 0 ? topAvg : null
        };
    };

    // Colores con alto contraste tanto en Modo Claro como en Modo Oscuro
    function getScoreToneClasses(score) {
        if (score >= 9) return 'bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 border-amber-400 dark:border-amber-400/50';
        if (score >= 7) return 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-300 border-emerald-400 dark:border-emerald-400/50';
        if (score >= 5) return 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-900 dark:text-yellow-300 border-yellow-500 dark:border-yellow-400/50';
        return 'bg-rose-100 dark:bg-rose-500/20 text-rose-900 dark:text-rose-300 border-rose-400 dark:border-rose-400/50';
    }

    // Badge que se inserta en cada tarjeta de jugador dentro de Detalles del Partido
    window.getMatchPlayerRatingBadgeHTML = function(partidoId, playerName) {
        const summary = window.getMatchRatingsSummary(partidoId);
        const info = summary.byPlayer[playerName];

        if (summary.loading && !summary.isRevealed) {
            return `
                <div class="mt-3 pt-3 border-t border-slate-200 dark:border-gray-700/70 flex items-center justify-between text-xs text-slate-500 dark:text-gray-400">
                    <span>Calificación promedio</span>
                    <span class="italic">Cargando...</span>
                </div>
            `;
        }

        if (!summary.isRevealed) {
            const msg = summary.ballotsCount === 0
                ? 'Sin votos aún'
                : `🔒 Oculta (${summary.ballotsCount}/${summary.totalParticipants} votos)`;
            return `
                <div class="mt-3 pt-3 border-t border-slate-200 dark:border-gray-700/70 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-gray-400">
                    <span class="font-medium">Calificación</span>
                    <span class="italic font-semibold text-slate-600 dark:text-gray-300">${msg}</span>
                </div>
            `;
        }

        if (!info || info.avg === null) {
            return `
                <div class="mt-3 pt-3 border-t border-slate-200 dark:border-gray-700/70 flex items-center justify-between text-xs text-slate-600 dark:text-gray-400">
                    <span class="font-medium">Calificación promedio</span>
                    <span class="italic font-semibold text-slate-500 dark:text-gray-400">Sin votos aún</span>
                </div>
            `;
        }

        const isMvp = summary.mvpNames.includes(playerName);
        const tone = getScoreToneClasses(info.avg);

        return `
            <div class="mt-3 pt-3 border-t border-slate-200 dark:border-gray-700/70 flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5">
                    <span class="text-xs font-semibold text-slate-700 dark:text-gray-300">Nota:</span>
                    ${isMvp ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 dark:bg-amber-400/20 text-amber-900 dark:text-amber-300 border border-amber-400 dark:border-amber-400/50"><i class="fas fa-crown text-amber-600 dark:text-amber-400"></i> MVP</span>` : ''}
                </div>
                <div class="flex items-center gap-2">
                    <span class="text-[11px] font-medium text-slate-600 dark:text-gray-400">(${info.count} ${info.count === 1 ? 'voto' : 'votos'})</span>
                    <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-sm font-extrabold border ${tone}">
                        <i class="fas fa-star text-[11px]"></i> ${info.avg.toFixed(1)}
                    </span>
                </div>
            </div>
        `;
    };

    // --- Barra de votación dentro de Detalles del Partido ---
    window.renderMatchVotingBar = function(partidoId) {
        renderVotingBarOnly(partidoId);
        fetchMatchSummary(partidoId);
    };

    function renderVotingBarOnly(partidoId) {
        const bar = document.getElementById('match-voting-bar');
        if (!bar) return;

        const partido = partidosData[partidoId];
        if (!partido || !partido.jugadores || partido.jugadores.length === 0) {
            bar.innerHTML = '';
            return;
        }

        const session = getSession();
        const summary = window.getMatchRatingsSummary(partidoId);
        const playedInMatch = session ? didPlayerPlayInMatch(partidoId, session.nombre) : false;
        const alreadyVoted = session ? summary.alreadyVoted : false;
        const maxVotesPerVoter = Math.max(0, summary.totalParticipants - 1);

        const sessionPill = session
            ? `<div class="inline-flex flex-wrap items-center gap-2 text-xs px-3 py-1.5 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-800 dark:text-gray-200 border border-slate-300 dark:border-gray-600 font-medium">
                    <span class="w-2 h-2 rounded-full ${playedInMatch ? 'bg-emerald-600' : 'bg-amber-500'}"></span>
                    <span>Sesión: <strong class="text-slate-950 dark:text-white">${session.nombre}</strong></span>
                    <button onclick="openChangePinModal(${partidoId})" class="ml-1 text-slate-700 dark:text-gray-300 hover:text-red-800 dark:hover:text-amber-300 hover:underline font-semibold" title="Cambiar tu PIN personal">
                        <i class="fas fa-key text-[10px]"></i> Cambiar PIN
                    </button>
                    <span class="text-slate-400">•</span>
                    <button onclick="logoutVoter(${partidoId})" class="text-red-800 dark:text-red-400 hover:underline font-bold" title="Cerrar sesión">Salir</button>
               </div>`
            : `<span class="text-xs font-medium text-slate-700 dark:text-gray-300 flex items-center gap-1.5">
                    <i class="fas fa-user-secret text-red-800 dark:text-red-400"></i>
                    Solo los ${summary.totalParticipants} convocados pueden votar (${maxVotesPerVoter} votos c/u, sin autovoto).
               </span>`;

        const mvpBadge = summary.mvpNames.length > 0
            ? `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-400 dark:border-amber-400/50">
                    <i class="fas fa-crown text-amber-600 dark:text-amber-400"></i>
                    MVP: ${summary.mvpNames.join(' / ')} (${summary.topAvg.toFixed(1)})
               </span>`
            : '';

        const statusBadgeText = summary.loading
            ? 'Sincronizando...'
            : summary.ballotsCount === 0
                ? `0 / ${summary.totalParticipants} han votado`
                : summary.isRevealed
                    ? `Votación completa (${summary.ballotsCount} / ${summary.totalParticipants})`
                    : `${summary.ballotsCount === 1 ? '1 jugador ha votado' : `${summary.ballotsCount} jugadores han votado`} (${summary.ballotsCount}/${summary.totalParticipants} • notas ocultas hasta que voten todos)`;

        let actionHTML = '';
        if (!session) {
            actionHTML = `
                <button onclick="requestVoteForMatch(${partidoId})" class="w-full sm:w-auto px-6 py-2.5 rounded-full font-bold text-sm bg-red-800 hover:bg-red-900 text-white shadow-md transition flex items-center justify-center gap-2">
                    <i class="fas fa-lock"></i>
                    <span>Ingresar PIN y votar</span>
                </button>
            `;
        } else if (!playedInMatch) {
            actionHTML = `
                <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-300 border border-amber-400 dark:border-amber-700">
                    <i class="fas fa-ban"></i> No jugaste este partido (solo votan convocados)
                </span>
            `;
        } else if (summary.loading) {
            actionHTML = `
                <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 border border-slate-300 dark:border-gray-600">
                    <i class="fas fa-spinner fa-spin"></i> Verificando estado...
                </span>
            `;
        } else if (alreadyVoted) {
            actionHTML = `
                <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-300 border border-emerald-400 dark:border-emerald-700">
                    <i class="fas fa-check-circle"></i> Ya enviaste tus ${maxVotesPerVoter} votos
                </span>
            `;
        } else if (maxVotesPerVoter === 0) {
            actionHTML = `
                <span class="text-xs font-semibold text-slate-600 dark:text-gray-400 italic">No hay otros compañeros para calificar.</span>
            `;
        } else {
            actionHTML = `
                <button onclick="requestVoteForMatch(${partidoId})" class="w-full sm:w-auto px-6 py-2.5 rounded-full font-bold text-sm bg-red-800 hover:bg-red-900 text-white shadow-md transition flex items-center justify-center gap-2">
                    <i class="fas fa-star"></i>
                    <span>Calificar a tus ${maxVotesPerVoter} compañeros</span>
                </button>
            `;
        }

        const errorAlert = summary.error
            ? `<p class="text-xs font-semibold text-red-700 dark:text-red-400 mt-1"><i class="fas fa-exclamation-triangle mr-1"></i> Aún falta ejecutar el SQL en Supabase o revisar conexión (${summary.error}).</p>`
            : '';

        bar.innerHTML = `
            <div class="voting-panel rounded-2xl p-5 md:p-6 mb-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div class="space-y-2.5">
                    <div class="flex flex-wrap items-center gap-2.5">
                        <h4 class="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 tracking-normal">
                            <i class="fas fa-clipboard-check text-red-800 dark:text-red-400"></i>
                            Evaluación Anónima (1 al 10)
                        </h4>
                        <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-800 dark:text-gray-200 border border-slate-300 dark:border-gray-600">
                            ${statusBadgeText}
                        </span>
                        ${mvpBadge}
                    </div>
                    <div class="flex flex-wrap items-center gap-3">
                        ${sessionPill}
                    </div>
                    ${errorAlert}
                </div>

                <div class="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-start lg:justify-end">
                    ${actionHTML}
                </div>
            </div>
        `;
    }

    // --- Flujo de Autenticación + Votación ---
    let pendingMatchIdAfterLogin = null;
    let activeVotingMatchId = null;
    let activeChangePinMatchId = null;
    let currentDraftScores = {};

    window.requestVoteForMatch = function(partidoId) {
        const session = getSession();
        if (!session) {
            pendingMatchIdAfterLogin = partidoId;
            openVoterLoginModal(partidoId);
            return;
        }
        const summary = window.getMatchRatingsSummary(partidoId);
        if (!didPlayerPlayInMatch(partidoId, session.nombre) || summary.alreadyVoted) {
            renderVotingBarOnly(partidoId);
            return;
        }
        openVotingModal(partidoId);
    };

    window.logoutVoter = function(partidoId) {
        setSession(null);
        if (partidoId) {
            fetchMatchSummary(partidoId);
        }
    };

    // --- Creación perezosa de Modales ---
    function ensureModalsExist() {
        if (document.getElementById('voter-login-modal')) return;

        const modalWrapper = document.createElement('div');
        modalWrapper.innerHTML = `
            <!-- Modal Login Plantel -->
            <div id="voter-login-modal" class="fixed inset-0 z-[120] hidden items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                <div class="voting-modal-card w-full max-w-md rounded-2xl shadow-2xl overflow-hidden relative">
                    <div class="voting-modal-header p-5 flex items-center justify-between gap-3">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-xl bg-white/15 border border-white/25 text-white flex items-center justify-center shrink-0">
                                <i class="fas fa-shield-alt text-lg"></i>
                            </div>
                            <div>
                                <h3 class="text-lg font-extrabold text-white tracking-normal leading-tight">Acceso del Plantel</h3>
                                <p class="text-xs text-red-100">Solo jugadores que disputaron el partido</p>
                            </div>
                        </div>
                        <button onclick="closeVoterLoginModal()" class="text-white/80 hover:text-white p-1.5" aria-label="Cerrar">
                            <i class="fas fa-times text-lg"></i>
                        </button>
                    </div>

                    <div class="p-6">
                        <div class="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                            <i class="fas fa-user-secret mt-0.5 text-amber-700 dark:text-amber-400"></i>
                            <span>Tu PIN valida que eres tú y evita votos dobles. Las calificaciones son <strong>100% anónimas</strong>. Luego de entrar puedes cambiar tu PIN si quieres.</span>
                        </div>

                        <form id="voter-login-form" class="space-y-4">
                            <div>
                                <label class="block text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-gray-200 mb-1.5" for="voter-player-select">Tu nombre en este partido</label>
                                <select id="voter-player-select" required class="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-300 dark:border-gray-600 bg-slate-50 dark:bg-gray-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:border-red-800">
                                    <option value="">Selecciona tu nombre...</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-gray-200 mb-1.5" for="voter-pin-input">Tu PIN personal</label>
                                <input id="voter-pin-input" type="password" placeholder="Ingresa tu PIN..." required
                                    class="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-300 dark:border-gray-600 bg-slate-50 dark:bg-gray-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:border-red-800">
                            </div>
                            <p id="voter-login-error" class="hidden text-xs font-bold text-red-700 dark:text-red-400"></p>
                            <button id="voter-login-submit" type="submit" class="w-full py-3 rounded-xl font-bold text-sm bg-red-800 hover:bg-red-900 text-white shadow-md transition disabled:opacity-50">
                                Entrar y Evaluar Compañeros
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            <!-- Modal Cambiar PIN -->
            <div id="change-pin-modal" class="fixed inset-0 z-[125] hidden items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                <div class="voting-modal-card w-full max-w-md rounded-2xl shadow-2xl overflow-hidden relative">
                    <div class="voting-modal-header p-5 flex items-center justify-between gap-3">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-xl bg-white/15 border border-white/25 text-white flex items-center justify-center shrink-0">
                                <i class="fas fa-key text-lg"></i>
                            </div>
                            <div>
                                <h3 class="text-lg font-extrabold text-white tracking-normal leading-tight">Cambiar mi PIN</h3>
                                <p id="change-pin-player-label" class="text-xs text-red-100">Tu nueva clave queda encriptada</p>
                            </div>
                        </div>
                        <button onclick="closeChangePinModal()" class="text-white/80 hover:text-white p-1.5" aria-label="Cerrar">
                            <i class="fas fa-times text-lg"></i>
                        </button>
                    </div>

                    <div class="p-6">
                        <form id="change-pin-form" class="space-y-4">
                            <div>
                                <label class="block text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-gray-200 mb-1.5" for="current-pin-input">PIN actual</label>
                                <input id="current-pin-input" type="password" required placeholder="Tu PIN actual..."
                                    class="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-300 dark:border-gray-600 bg-slate-50 dark:bg-gray-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:border-red-800">
                            </div>
                            <div>
                                <label class="block text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-gray-200 mb-1.5" for="new-pin-input">Nuevo PIN (mín. 4 caracteres)</label>
                                <input id="new-pin-input" type="password" minlength="4" required placeholder="Ej: 4821 o una palabra..."
                                    class="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-300 dark:border-gray-600 bg-slate-50 dark:bg-gray-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:border-red-800">
                            </div>
                            <div>
                                <label class="block text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-gray-200 mb-1.5" for="confirm-pin-input">Confirmar nuevo PIN</label>
                                <input id="confirm-pin-input" type="password" minlength="4" required placeholder="Repite tu nuevo PIN..."
                                    class="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-300 dark:border-gray-600 bg-slate-50 dark:bg-gray-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:border-red-800">
                            </div>
                            <p id="change-pin-msg" class="hidden text-xs font-bold"></p>
                            <button id="change-pin-submit" type="submit" class="w-full py-3 rounded-xl font-bold text-sm bg-red-800 hover:bg-red-900 text-white shadow-md transition disabled:opacity-50">
                                Guardar Nuevo PIN
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            <!-- Modal Votación 1-10 -->
            <div id="voting-modal" class="fixed inset-0 z-[120] hidden items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
                <div class="voting-modal-card w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden">
                    <div class="voting-modal-header p-5 md:p-6 flex items-start justify-between gap-4">
                        <div>
                            <span class="inline-block text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-amber-300 border border-white/20 mb-1">Boleta Anónima</span>
                            <h3 id="voting-modal-title" class="text-xl md:text-2xl font-extrabold text-white tracking-normal">Evaluar Partido</h3>
                            <p id="voting-modal-subtitle" class="text-xs text-red-100 mt-0.5">Puntúa del 1 al 10 a tus compañeros (no puedes votarte a ti mismo).</p>
                        </div>
                        <button onclick="closeVotingModal()" class="text-white/80 hover:text-white p-1.5" aria-label="Cerrar votación">
                            <i class="fas fa-times text-lg"></i>
                        </button>
                    </div>

                    <div id="voting-modal-players" class="p-5 md:p-6 overflow-y-auto space-y-4 flex-1"></div>

                    <div class="p-4 md:p-5 border-t border-slate-200 dark:border-gray-700 bg-slate-100 dark:bg-gray-900/70 flex flex-col gap-2">
                        <p id="voting-submit-error" class="hidden text-xs font-bold text-red-700 dark:text-red-400 text-center sm:text-left"></p>
                        <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
                            <span id="voting-progress-text" class="text-xs font-bold text-slate-800 dark:text-gray-200">0 de 0 compañeros calificados</span>
                            <div class="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                                <button type="button" onclick="closeVotingModal()" class="px-4 py-2.5 rounded-full text-sm font-bold text-slate-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-600 hover:bg-slate-200 dark:hover:bg-gray-700 transition">
                                    Cancelar
                                </button>
                                <button type="button" id="submit-votes-btn" onclick="submitMatchBallot()" class="px-6 py-2.5 rounded-full text-sm font-bold bg-red-800 hover:bg-red-900 text-white shadow-md transition disabled:opacity-40 disabled:cursor-not-allowed" disabled>
                                    Enviar Voto Anónimo
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modalWrapper);

        // Submit Login
        document.getElementById('voter-login-form').addEventListener('submit', async function(e) {
            e.preventDefault();
            const select = document.getElementById('voter-player-select');
            const pinInput = document.getElementById('voter-pin-input');
            const errEl = document.getElementById('voter-login-error');
            const submitBtn = document.getElementById('voter-login-submit');

            const playerName = select.value;
            const pin = pinInput.value.trim();

            if (!playerName) {
                errEl.textContent = 'Selecciona tu nombre para continuar.';
                errEl.classList.remove('hidden');
                return;
            }
            if (pendingMatchIdAfterLogin !== null && !didPlayerPlayInMatch(pendingMatchIdAfterLogin, playerName)) {
                errEl.textContent = 'Solo los jugadores que participaron en este partido pueden votar.';
                errEl.classList.remove('hidden');
                return;
            }

            errEl.classList.add('hidden');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Verificando PIN...';

            try {
                const playerKey = normalizeName(playerName);
                const result = await callSupabaseRPC('verificar_pin_jugador', {
                    p_player_key: playerKey,
                    p_pin: pin
                });

                if (!result || !result.ok) {
                    errEl.textContent = (result && result.error) || 'PIN incorrecto.';
                    errEl.classList.remove('hidden');
                    return;
                }

                setSession({
                    nombre: result.nombre || playerName,
                    playerKey,
                    pin
                });
                closeVoterLoginModal();

                if (pendingMatchIdAfterLogin !== null) {
                    const targetMatchId = pendingMatchIdAfterLogin;
                    pendingMatchIdAfterLogin = null;
                    await fetchMatchSummary(targetMatchId);
                    const summary = window.getMatchRatingsSummary(targetMatchId);
                    if (!summary.alreadyVoted) {
                        openVotingModal(targetMatchId);
                    }
                }
            } catch (err) {
                errEl.textContent = `No se pudo validar en Supabase: ${err.message}`;
                errEl.classList.remove('hidden');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Entrar y Evaluar Compañeros';
            }
        });

        // Submit Cambio de PIN
        document.getElementById('change-pin-form').addEventListener('submit', async function(e) {
            e.preventDefault();
            const session = getSession();
            if (!session) return;

            const currentPin = document.getElementById('current-pin-input').value.trim();
            const newPin = document.getElementById('new-pin-input').value.trim();
            const confirmPin = document.getElementById('confirm-pin-input').value.trim();
            const msgEl = document.getElementById('change-pin-msg');
            const submitBtn = document.getElementById('change-pin-submit');

            if (newPin.length < 4) {
                msgEl.className = 'text-xs font-bold text-red-700 dark:text-red-400';
                msgEl.textContent = 'El nuevo PIN debe tener al menos 4 caracteres.';
                msgEl.classList.remove('hidden');
                return;
            }
            if (newPin !== confirmPin) {
                msgEl.className = 'text-xs font-bold text-red-700 dark:text-red-400';
                msgEl.textContent = 'Los nuevos PINs no coinciden.';
                msgEl.classList.remove('hidden');
                return;
            }

            msgEl.classList.add('hidden');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Guardando...';

            try {
                const res = await callSupabaseRPC('cambiar_pin_jugador', {
                    p_player_key: session.playerKey,
                    p_pin_actual: currentPin,
                    p_pin_nuevo: newPin
                });

                if (!res || !res.ok) {
                    msgEl.className = 'text-xs font-bold text-red-700 dark:text-red-400';
                    msgEl.textContent = (res && res.error) || 'No se pudo cambiar el PIN.';
                    msgEl.classList.remove('hidden');
                    return;
                }

                setSession({ ...session, pin: newPin });
                msgEl.className = 'text-xs font-bold text-emerald-700 dark:text-emerald-400';
                msgEl.textContent = '¡PIN actualizado correctamente!';
                msgEl.classList.remove('hidden');

                setTimeout(() => {
                    window.closeChangePinModal();
                    if (activeChangePinMatchId) renderVotingBarOnly(activeChangePinMatchId);
                }, 900);
            } catch (err) {
                msgEl.className = 'text-xs font-bold text-red-700 dark:text-red-400';
                msgEl.textContent = `Error: ${err.message}`;
                msgEl.classList.remove('hidden');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Guardar Nuevo PIN';
            }
        });
    }

    function openVoterLoginModal(partidoId) {
        ensureModalsExist();
        const select = document.getElementById('voter-player-select');
        const pinInput = document.getElementById('voter-pin-input');
        const errEl = document.getElementById('voter-login-error');
        if (errEl) errEl.classList.add('hidden');
        if (pinInput) pinInput.value = '';

        const partido = typeof partidosData !== 'undefined' ? partidosData[partidoId] : null;
        const matchPlayers = (partido && Array.isArray(partido.jugadores)) ? partido.jugadores : [];
        if (select) {
            select.innerHTML = '<option value="">Selecciona tu nombre...</option>' +
                matchPlayers.map(j => `<option value="${j.nombre}">${j.nombre}</option>`).join('');
        }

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

    window.openChangePinModal = function(partidoId) {
        ensureModalsExist();
        const session = getSession();
        if (!session) return;
        activeChangePinMatchId = partidoId || null;

        document.getElementById('change-pin-player-label').textContent = `Jugador: ${session.nombre}`;
        document.getElementById('current-pin-input').value = '';
        document.getElementById('new-pin-input').value = '';
        document.getElementById('confirm-pin-input').value = '';
        const msgEl = document.getElementById('change-pin-msg');
        if (msgEl) msgEl.classList.add('hidden');

        const modal = document.getElementById('change-pin-modal');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.classList.add('overflow-hidden');
    };

    window.closeChangePinModal = function() {
        const modal = document.getElementById('change-pin-modal');
        if (!modal) return;
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.classList.remove('overflow-hidden');
    };

    // --- Modal de Votación 1-10 (Excluye al votante actual) ---
    function openVotingModal(partidoId) {
        ensureModalsExist();
        const session = getSession();
        if (!session) return;

        activeVotingMatchId = partidoId;
        currentDraftScores = {};

        const errEl = document.getElementById('voting-submit-error');
        if (errEl) errEl.classList.add('hidden');

        const partido = partidosData[partidoId];
        if (!partido) return;

        const rateablePlayers = getRateablePlayersForMatch(partidoId, session.nombre);

        document.getElementById('voting-modal-title').textContent = `Tomates FC ${partido.resultado} ${partido.rival}`;
        document.getElementById('voting-modal-subtitle').textContent =
            `Votando como ${session.nombre} • Tienes ${rateablePlayers.length} ${rateablePlayers.length === 1 ? 'voto' : 'votos'} (no puedes votarte a ti mismo).`;

        const listEl = document.getElementById('voting-modal-players');
        listEl.innerHTML = '';

        rateablePlayers.forEach((j, idx) => {
            const row = document.createElement('div');
            row.className = 'p-4 rounded-xl border border-slate-300 dark:border-gray-700 bg-slate-50 dark:bg-gray-800/70';

            let buttonsHTML = '';
            for (let score = 1; score <= 10; score++) {
                buttonsHTML += `
                    <button type="button" data-player-idx="${idx}" data-score="${score}"
                        onclick="selectPlayerScore(${idx}, ${score})"
                        class="voting-score-btn w-8 h-8 sm:w-9 sm:h-9 rounded-lg font-extrabold text-xs sm:text-sm">
                        ${score}
                    </button>
                `;
            }

            row.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                        <p class="font-bold text-slate-900 dark:text-white text-base">${j.nombre}</p>
                        <p class="text-xs font-medium text-slate-600 dark:text-gray-300">⚽ ${j.goles} ${j.goles === 1 ? 'gol' : 'goles'} • 🎯 ${j.asistencias} asist.</p>
                    </div>
                    <span id="draft-score-label-${idx}" class="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-200 dark:bg-gray-700 text-slate-700 dark:text-gray-200 border border-slate-300 dark:border-gray-600">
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
        const session = getSession();
        if (!session) return;
        const rateablePlayers = getRateablePlayersForMatch(activeVotingMatchId, session.nombre);
        const jugador = rateablePlayers[idx];
        if (!jugador) return;

        currentDraftScores[normalizeName(jugador.nombre)] = score;

        document.querySelectorAll(`.voting-score-btn[data-player-idx="${idx}"]`).forEach(btn => {
            const btnScore = Number(btn.dataset.score);
            btn.classList.toggle('is-selected', btnScore === score);
        });

        const label = document.getElementById(`draft-score-label-${idx}`);
        if (label) {
            label.className = `text-xs font-extrabold px-2.5 py-1 rounded-full border ${getScoreToneClasses(score)}`;
            label.textContent = `Nota: ${score}/10`;
        }

        updateVotingProgress();
    };

    function updateVotingProgress() {
        const session = getSession();
        if (!session || !activeVotingMatchId) return;
        const rateablePlayers = getRateablePlayersForMatch(activeVotingMatchId, session.nombre);
        const total = rateablePlayers.length;
        const rated = Object.keys(currentDraftScores).length;

        const textEl = document.getElementById('voting-progress-text');
        const submitBtn = document.getElementById('submit-votes-btn');
        if (textEl) textEl.textContent = `${rated} de ${total} compañeros calificados`;
        if (submitBtn) submitBtn.disabled = total === 0 || rated < total;
    }

    window.closeVotingModal = function() {
        const modal = document.getElementById('voting-modal');
        if (!modal) return;
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.classList.remove('overflow-hidden');
    };

    window.submitMatchBallot = async function() {
        const session = getSession();
        if (!activeVotingMatchId || !session) return;

        const partido = partidosData[activeVotingMatchId];
        if (!partido || !Array.isArray(partido.jugadores)) return;

        const submitBtn = document.getElementById('submit-votes-btn');
        const errEl = document.getElementById('voting-submit-error');
        if (errEl) errEl.classList.add('hidden');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Enviando voto...';
        }

        try {
            const participantes = partido.jugadores.map(j => normalizeName(j.nombre));
            const res = await callSupabaseRPC('enviar_voto_partido', {
                p_partido_id: Number(activeVotingMatchId),
                p_voter_key: session.playerKey,
                p_pin: session.pin,
                p_participantes: participantes,
                p_notas: currentDraftScores
            });

            if (!res || !res.ok) {
                if (errEl) {
                    errEl.textContent = (res && res.error) || 'No se pudo registrar el voto.';
                    errEl.classList.remove('hidden');
                }
                return;
            }

            if (res.resumen) {
                matchSummaryCache[String(activeVotingMatchId)] = {
                    ballotsCount: res.resumen.ballots_count || 0,
                    alreadyVoted: Boolean(res.resumen.already_voted),
                    isRevealed: Boolean(res.resumen.is_revealed),
                    scoresByKey: res.resumen.scores || {},
                    loading: false,
                    error: null
                };
            }

            const matchIdDone = activeVotingMatchId;
            closeVotingModal();
            refreshMatchUI(matchIdDone);
        } catch (err) {
            if (errEl) {
                errEl.textContent = `Error al enviar: ${err.message}`;
                errEl.classList.remove('hidden');
            }
        } finally {
            if (submitBtn) {
                submitBtn.textContent = 'Enviar Voto Anónimo';
                updateVotingProgress();
            }
        }
    };

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            window.closeVoterLoginModal();
            window.closeChangePinModal();
            window.closeVotingModal();
        }
    });
})();
