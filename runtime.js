(function initWolfyPokemonRuntime() {
    const RT = window.WolfyRuntime;
    const PK = window.WolfyPokemonData;
    const Plugins = window.WolfyPlugins;
    if (!RT || !RT.api || !PK || !Plugins) return;

    const api = RT.api;
    const PLUGIN_ID = "pokemon";
    const SENDER_ID = `pk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

    let pkState = PK.createDefaultState();
    let activeTab = "team";
    let selectedSlot = 0;
    let speciesList = [];
    let dockUi = null;

    if (!document.getElementById("pk-dock-styles")) {
        const style = document.createElement("style");
        style.id = "pk-dock-styles";
        style.textContent = `
            .pk-dock-tabs { display:flex; gap:4px; margin-bottom:4px; }
            .pk-dock-tabs .win98-btn { flex:1; height:22px; font-size:11px; }
            .pk-dock-tabs .win98-btn.is-active { font-weight:bold; outline:1px dotted var(--text-main, #000); outline-offset:-3px; }
            .pk-dock-pane { display:none; flex-direction:column; gap:6px; }
            .pk-dock-pane.is-active { display:flex; }
            .pk-dock-slots { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:4px; }
            .pk-dock-slot {
                position:relative; height:58px; padding:3px; display:flex; flex-direction:column;
                align-items:center; justify-content:center; cursor:pointer; min-width:0;
                background:var(--inset-bg, #fff); color:var(--text-main, #000);
                border:1px solid var(--border-shadow, #808080); box-sizing:border-box;
            }
            .pk-dock-slot.is-selected { outline:2px solid var(--accent-color, #0078d7); outline-offset:-2px; }
            .pk-dock-slot img { width:34px; height:34px; object-fit:contain; image-rendering:pixelated; pointer-events:none; }
            .pk-dock-slot-lbl { font-size:9px; font-weight:bold; max-width:100%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
            .pk-dock-slot-num { position:absolute; top:1px; left:3px; font-size:8px; opacity:0.65; }
            .pk-dock-search-wrap { position:relative; }
            .pk-dock-results {
                max-height:138px; overflow-y:auto; display:flex; flex-direction:column; gap:2px;
                background:var(--inset-bg, #fff); border:1px solid var(--border-shadow, #808080); padding:2px;
            }
            .pk-dock-results:empty { display:none; }
            .pk-dock-res-item {
                display:flex; align-items:center; gap:6px; padding:2px 4px; cursor:pointer;
                font-size:11px; background:transparent; border:0; color:var(--text-main, #000); text-align:left;
            }
            .pk-dock-res-item:hover { background:var(--menu-hover-bg, #000080); color:var(--menu-hover-text, #fff); }
            .pk-dock-res-item img { width:24px; height:24px; image-rendering:pixelated; }
            .pk-dock-row { display:flex; gap:4px; align-items:center; }
            .pk-dock-row .win98-btn { flex:1; height:22px; font-size:10px; padding:0 5px; }
            .pk-dock-lbl { font-size:10px; font-weight:bold; white-space:nowrap; }
            .pk-dock-badges-grid { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:4px; }
            .pk-dock-badges-grid.is-five { grid-template-columns:repeat(5, minmax(0, 1fr)); }
            .pk-dock-badges-grid.is-many { grid-template-columns:repeat(6, minmax(0, 1fr)); }
            .pk-dock-badge-btn {
                height:48px; padding:3px; display:flex; flex-direction:column; align-items:center; justify-content:center;
                gap:2px; min-width:0;
                background:var(--inset-bg, #fff); color:var(--text-main, #000);
                border:1px solid var(--border-shadow, #808080); cursor:pointer; box-sizing:border-box;
            }
            .pk-dock-badge-btn .ico {
                width:26px; height:26px; display:flex; align-items:center; justify-content:center; flex-shrink:0;
            }
            .pk-dock-badge-btn .ico svg,
            .pk-dock-badge-btn .ico img.pk-badge-img {
                width:100%; height:100%; object-fit:contain; object-position:center; display:block; pointer-events:none;
            }
            .pk-dock-badge-btn.is-locked .ico { filter:brightness(0); opacity:0.28; }
            .pk-dock-badge-btn .lbl { font-size:8px; max-width:100%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        `;
        document.head.appendChild(style);
    }

    function pushStateToPokemonIframes() {
        if (!api.dom?.widgetsLayer) return;
        api.dom.widgetsLayer.querySelectorAll(".profile-widget").forEach(el => {
            const item = api.getWidgetByUid(el.dataset.uid);
            if (!item || (item.type !== "pk_team" && item.type !== "pk_badges")) return;
            api.sendToWidgetIframe(el, { type: "pkState", state: pkState });
        });
    }

    async function persistPokemonState() {
        pushStateToPokemonIframes();
        refreshDockDynamicParts();
        await Plugins.saveData(PLUGIN_ID, pkState, SENDER_ID);
    }

    function toggleBadge(storageGameId, badgeId) {
        const g = PK.getGameById(storageGameId);
        const list = new Set(pkState.badges[g.id] || []);
        if (list.has(badgeId)) list.delete(badgeId);
        else list.add(badgeId);
        pkState.badges[g.id] = Array.from(list);
        void persistPokemonState();
    }

    function placePokemonInSlot(species, slotIndex) {
        const idx = Math.max(0, Math.min(5, slotIndex));
        pkState.team[idx] = {
            id: species.id,
            name: species.name,
            nickname: "",
            shiny: false
        };
        const nextEmpty = pkState.team.findIndex(s => !s);
        if (nextEmpty >= 0) selectedSlot = nextEmpty;
        void persistPokemonState();
    }

    function refreshDockDynamicParts() {
        if (!dockUi) return;

        dockUi.tabTeamBtn.classList.toggle("is-active", activeTab === "team");
        dockUi.tabBadgesBtn.classList.toggle("is-active", activeTab === "badges");
        dockUi.paneTeam.classList.toggle("is-active", activeTab === "team");
        dockUi.paneBadges.classList.toggle("is-active", activeTab === "badges");

        dockUi.slotsGrid.innerHTML = "";
        for (let i = 0; i < 6; i++) {
            const mon = pkState.team[i];
            const cell = document.createElement("div");
            cell.className = `pk-dock-slot${selectedSlot === i ? " is-selected" : ""}`;
            cell.title = mon ? `Slot ${i + 1}: ${mon.nickname || PK.formatPokemonName(mon.name)}` : `Slot ${i + 1} vacío`;

            const num = document.createElement("span");
            num.className = "pk-dock-slot-num";
            num.textContent = String(i + 1);
            cell.appendChild(num);

            if (mon) {
                const img = document.createElement("img");
                img.src = PK.getFallbackSpriteUrl(mon.id, mon.shiny);
                img.alt = mon.name;
                const lbl = document.createElement("span");
                lbl.className = "pk-dock-slot-lbl";
                lbl.textContent = (mon.shiny ? "★ " : "") + (mon.nickname || PK.formatPokemonName(mon.name));
                cell.appendChild(img);
                cell.appendChild(lbl);
            } else {
                const lbl = document.createElement("span");
                lbl.className = "pk-dock-slot-lbl";
                lbl.style.opacity = "0.55";
                lbl.textContent = "Vacío";
                cell.appendChild(lbl);
            }

            cell.addEventListener("click", () => {
                selectedSlot = i;
                refreshDockDynamicParts();
            });
            dockUi.slotsGrid.appendChild(cell);
        }

        const currentMon = pkState.team[selectedSlot];
        dockUi.btnShiny.disabled = !currentMon;
        dockUi.btnShiny.classList.toggle("is-active", !!currentMon?.shiny);
        dockUi.btnClearSlot.disabled = !currentMon;

        if (document.activeElement !== dockUi.nickInput) {
            dockUi.nickInput.value = currentMon?.nickname || "";
        }
        dockUi.nickInput.disabled = !currentMon;
        dockUi.nickInput.placeholder = currentMon
            ? `Apodo para ${PK.formatPokemonName(currentMon.name)}...`
            : "Selecciona un Pokémon para apodo...";

        dockUi.spriteSelect.value = pkState.spriteStyle;
        dockUi.teamFrameSelect.value = pkState.teamFrameStyle;
        dockUi.teamColorSelect.value = pkState.teamColorMode;
        dockUi.teamColorSelect.disabled = pkState.teamFrameStyle === "window";
        dockUi.btnTeamNames.classList.toggle("is-active", pkState.showTeamNames);
        dockUi.btnTeamNames.textContent = pkState.showTeamNames ? "Nombres: Visibles" : "Nombres: Ocultos";

        dockUi.gameSelect.value = pkState.gameId;
        dockUi.badgesFrameSelect.value = pkState.badgesFrameStyle;
        dockUi.badgesColorSelect.value = pkState.badgesColorMode;
        dockUi.badgesColorSelect.disabled = pkState.badgesFrameStyle === "window";
        dockUi.btnBadgeNames.classList.toggle("is-active", pkState.showBadgeNames);
        dockUi.btnBadgeNames.textContent = pkState.showBadgeNames ? "Nombres: Visibles" : "Nombres: Ocultos";

        const game = PK.getGameById(pkState.gameId);
        dockUi.badgesGrid.classList.toggle("is-five", game.badges.length === 5);
        dockUi.badgesGrid.classList.toggle("is-many", game.badges.length > 10);
        dockUi.badgesGrid.innerHTML = "";

        for (const badge of game.badges) {
            const earned = PK.isBadgeEarned(pkState, game, badge);
            const storageKey = PK.getBadgeStorageId(game, badge);

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `pk-dock-badge-btn ${earned ? "is-earned" : "is-locked"}`;
            btn.title = `${badge.name} (${earned ? "Obtenida" : "Bloqueada"})`;

            const ico = document.createElement("span");
            ico.className = "ico";
            PK.mountBadgeVisual(ico, badge);

            const lbl = document.createElement("span");
            lbl.className = "lbl";
            lbl.textContent = badge.name;

            btn.appendChild(ico);
            btn.appendChild(lbl);
            btn.addEventListener("click", () => toggleBadge(storageKey, badge.id));
            dockUi.badgesGrid.appendChild(btn);
        }
    }

    function renderSearchResults(queryText) {
        if (!dockUi) return;
        const q = String(queryText || "").trim().toLowerCase();
        dockUi.resultsList.innerHTML = "";
        if (!q) return;

        if (speciesList.length === 0) {
            dockUi.resultsList.innerHTML = `<div style="padding:4px;font-size:10px;opacity:0.75;">Cargando Pokédex...</div>`;
            return;
        }

        const matches = speciesList
            .filter(p => p.name.includes(q) || p.display.toLowerCase().includes(q) || String(p.id) === q)
            .slice(0, 12);

        if (matches.length === 0) {
            dockUi.resultsList.innerHTML = `<div style="padding:4px;font-size:10px;opacity:0.75;">Sin resultados</div>`;
            return;
        }

        for (const mon of matches) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "pk-dock-res-item";
            btn.innerHTML = `<img src="${PK.getFallbackSpriteUrl(mon.id, false)}" alt="" loading="lazy"/><span>#${mon.id} ${mon.display}</span>`;
            btn.addEventListener("click", () => {
                placePokemonInSlot(mon, selectedSlot);
                dockUi.searchInput.value = "";
                dockUi.resultsList.innerHTML = "";
            });
            dockUi.resultsList.appendChild(btn);
        }
    }

    RT.dock.registerPanel("pokemon_control", {
        title: "Pokémon — Control",
        order: 20,
        shouldShow: (ctx) => ctx.state.profile.widgets.some(w => w.type === "pk_team" || w.type === "pk_badges"),
        render: ({ bodyEl }) => {
            if (bodyEl.dataset.pkInit === "1") {
                refreshDockDynamicParts();
                return;
            }
            bodyEl.dataset.pkInit = "1";
            bodyEl.innerHTML = `
                <div class="pk-dock-tabs">
                    <button type="button" class="win98-btn" id="pk-tab-team">Equipo (6)</button>
                    <button type="button" class="win98-btn" id="pk-tab-badges">Medallas</button>
                </div>

                <div class="pk-dock-pane" id="pk-pane-team">
                    <div class="pk-dock-slots" id="pk-dock-slots"></div>
                    <div class="pk-dock-search-wrap">
                        <input type="text" class="profile-res-input" id="pk-search-input" placeholder="Buscar Pokémon (ej: mudkip o 258)..." autocomplete="off" />
                        <div class="pk-dock-results" id="pk-search-results"></div>
                    </div>
                    <div class="pk-dock-row">
                        <input type="text" class="profile-res-input" id="pk-nick-input" placeholder="Apodo opcional..." autocomplete="off" style="flex:1;" />
                    </div>
                    <div class="pk-dock-row">
                        <button type="button" class="win98-btn" id="pk-btn-shiny">★ Shiny</button>
                        <button type="button" class="win98-btn" id="pk-btn-clear-slot">Vaciar slot</button>
                        <button type="button" class="win98-btn" id="pk-btn-clear-all">Limpiar</button>
                    </div>
                    <div class="pk-dock-row">
                        <span class="pk-dock-lbl">Sprites:</span>
                        <select class="profile-res-select" id="pk-sprite-style" style="flex:1;">
                            <option value="pixel">Pixel clásico</option>
                            <option value="animated">Animado (Gen 5)</option>
                            <option value="artwork">Artwork oficial</option>
                        </select>
                    </div>
                    <div class="pk-dock-row">
                        <span class="pk-dock-lbl">Marco:</span>
                        <select class="profile-res-select" id="pk-team-frame-style" style="flex:1;">
                            <option value="window">Ventana (SO / Skin)</option>
                            <option value="game">Sin bordes (Juego)</option>
                            <option value="clean">Flotante (Transparente)</option>
                        </select>
                    </div>
                    <div class="pk-dock-row">
                        <span class="pk-dock-lbl">Colores:</span>
                        <select class="profile-res-select" id="pk-team-color-mode" style="flex:1;">
                            <option value="skin">Adaptar a Skin activa</option>
                            <option value="classic">Clásico (Juego)</option>
                        </select>
                    </div>
                    <div class="pk-dock-row">
                        <button type="button" class="win98-btn" id="pk-btn-team-names">Nombres: Visibles</button>
                    </div>
                </div>

                <div class="pk-dock-pane" id="pk-pane-badges">
                    <select class="profile-res-select" id="pk-game-select"></select>
                    <div class="pk-dock-badges-grid" id="pk-dock-badges-grid"></div>
                    <div class="pk-dock-row">
                        <span class="pk-dock-lbl">Marco:</span>
                        <select class="profile-res-select" id="pk-badges-frame-style" style="flex:1;">
                            <option value="window">Ventana (SO / Skin)</option>
                            <option value="bar">Sin bordes (Barra)</option>
                            <option value="clean">Flotante (Transparente)</option>
                        </select>
                    </div>
                    <div class="pk-dock-row">
                        <span class="pk-dock-lbl">Colores:</span>
                        <select class="profile-res-select" id="pk-badges-color-mode" style="flex:1;">
                            <option value="skin">Adaptar a Skin activa</option>
                            <option value="classic">Clásico (Juego)</option>
                        </select>
                    </div>
                    <div class="pk-dock-row">
                        <button type="button" class="win98-btn" id="pk-btn-badge-names">Nombres: Visibles</button>
                        <button type="button" class="win98-btn" id="pk-btn-reset-badges">Reiniciar</button>
                    </div>
                </div>
            `;

            dockUi = {
                tabTeamBtn: bodyEl.querySelector("#pk-tab-team"),
                tabBadgesBtn: bodyEl.querySelector("#pk-tab-badges"),
                paneTeam: bodyEl.querySelector("#pk-pane-team"),
                paneBadges: bodyEl.querySelector("#pk-pane-badges"),
                slotsGrid: bodyEl.querySelector("#pk-dock-slots"),
                searchInput: bodyEl.querySelector("#pk-search-input"),
                resultsList: bodyEl.querySelector("#pk-search-results"),
                nickInput: bodyEl.querySelector("#pk-nick-input"),
                btnShiny: bodyEl.querySelector("#pk-btn-shiny"),
                btnClearSlot: bodyEl.querySelector("#pk-btn-clear-slot"),
                btnClearAll: bodyEl.querySelector("#pk-btn-clear-all"),
                spriteSelect: bodyEl.querySelector("#pk-sprite-style"),
                teamFrameSelect: bodyEl.querySelector("#pk-team-frame-style"),
                teamColorSelect: bodyEl.querySelector("#pk-team-color-mode"),
                btnTeamNames: bodyEl.querySelector("#pk-btn-team-names"),
                gameSelect: bodyEl.querySelector("#pk-game-select"),
                badgesGrid: bodyEl.querySelector("#pk-dock-badges-grid"),
                badgesFrameSelect: bodyEl.querySelector("#pk-badges-frame-style"),
                badgesColorSelect: bodyEl.querySelector("#pk-badges-color-mode"),
                btnBadgeNames: bodyEl.querySelector("#pk-btn-badge-names"),
                btnResetBadges: bodyEl.querySelector("#pk-btn-reset-badges")
            };

            dockUi.gameSelect.innerHTML = PK.GAMES
                .map(g => `<option value="${g.id}">${g.name}</option>`)
                .join("");

            dockUi.tabTeamBtn.addEventListener("click", () => {
                activeTab = "team";
                refreshDockDynamicParts();
            });

            dockUi.tabBadgesBtn.addEventListener("click", () => {
                activeTab = "badges";
                refreshDockDynamicParts();
            });

            dockUi.searchInput.addEventListener("input", () => {
                renderSearchResults(dockUi.searchInput.value);
            });

            const commitNickname = () => {
                const mon = pkState.team[selectedSlot];
                if (!mon) return;
                const nextNick = dockUi.nickInput.value.trim();
                if (mon.nickname !== nextNick) {
                    mon.nickname = nextNick;
                    void persistPokemonState();
                }
            };

            dockUi.nickInput.addEventListener("change", commitNickname);
            dockUi.nickInput.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    commitNickname();
                    dockUi.nickInput.blur();
                }
            });

            dockUi.btnShiny.addEventListener("click", () => {
                const mon = pkState.team[selectedSlot];
                if (!mon) return;
                mon.shiny = !mon.shiny;
                void persistPokemonState();
            });

            dockUi.btnClearSlot.addEventListener("click", () => {
                pkState.team[selectedSlot] = null;
                void persistPokemonState();
            });

            dockUi.btnClearAll.addEventListener("click", () => {
                pkState.team = [null, null, null, null, null, null];
                selectedSlot = 0;
                void persistPokemonState();
            });

            dockUi.spriteSelect.addEventListener("change", () => {
                pkState.spriteStyle = dockUi.spriteSelect.value;
                void persistPokemonState();
            });

            dockUi.teamFrameSelect.addEventListener("change", () => {
                pkState.teamFrameStyle = dockUi.teamFrameSelect.value;
                void persistPokemonState();
            });

            dockUi.teamColorSelect.addEventListener("change", () => {
                pkState.teamColorMode = dockUi.teamColorSelect.value;
                void persistPokemonState();
            });

            dockUi.btnTeamNames.addEventListener("click", () => {
                pkState.showTeamNames = !pkState.showTeamNames;
                void persistPokemonState();
            });

            dockUi.gameSelect.addEventListener("change", () => {
                pkState.gameId = dockUi.gameSelect.value;
                void persistPokemonState();
            });

            dockUi.badgesFrameSelect.addEventListener("change", () => {
                pkState.badgesFrameStyle = dockUi.badgesFrameSelect.value;
                void persistPokemonState();
            });

            dockUi.badgesColorSelect.addEventListener("change", () => {
                pkState.badgesColorMode = dockUi.badgesColorSelect.value;
                void persistPokemonState();
            });

            dockUi.btnBadgeNames.addEventListener("click", () => {
                pkState.showBadgeNames = !pkState.showBadgeNames;
                void persistPokemonState();
            });

            dockUi.btnResetBadges.addEventListener("click", () => {
                const game = PK.getGameById(pkState.gameId);
                const keysToReset = new Set(game.badges.map(b => PK.getBadgeStorageId(game, b)));
                for (const key of keysToReset) {
                    pkState.badges[key] = [];
                }
                void persistPokemonState();
            });

            refreshDockDynamicParts();
        }
    });

    // Menú contextual de Medallas
    RT.widgets.registerContextMenu("pk_badges", ({ uid, item, menuEl, appendStandardFooter, positionMenu }) => {
        menuEl.style.width = "330px";
        menuEl.innerHTML = `
            <div class="profile-ctx-title">Medallas Pokémon — Opciones</div>
            <div class="profile-ctx-group">
                <label class="profile-ctx-field">
                    <span>Juego / Región activa (Global):</span>
                    <select class="profile-res-select" id="ctx-pk-game"></select>
                </label>
                <label class="profile-ctx-field">
                    <span>Fijar solo en este widget (opcional):</span>
                    <select class="profile-res-select" id="ctx-pk-widget-game"></select>
                </label>
                <div class="profile-ctx-row">
                    <strong>Estilo:</strong>
                    <div class="profile-ctx-btn-group">
                        <button type="button" class="win98-btn" data-bframe="window">Ventana</button>
                        <button type="button" class="win98-btn" data-bframe="bar">Sin bordes</button>
                        <button type="button" class="win98-btn" data-bframe="clean">Flotante</button>
                    </div>
                </div>
                <div class="profile-ctx-row">
                    <strong>Colores:</strong>
                    <div class="profile-ctx-btn-group">
                        <button type="button" class="win98-btn" data-bcolor="skin">Skin activa</button>
                        <button type="button" class="win98-btn" data-bcolor="classic">Clásico</button>
                    </div>
                </div>
                <div class="profile-ctx-row">
                    <strong>Recuadro texto:</strong>
                    <div class="profile-ctx-btn-group">
                        <button type="button" class="win98-btn" data-bnames="true">Mostrar</button>
                        <button type="button" class="win98-btn" data-bnames="false">Ocultar</button>
                    </div>
                </div>
            </div>
        `;

        const sel = menuEl.querySelector("#ctx-pk-game");
        sel.innerHTML = PK.GAMES.map(g => `<option value="${g.id}" ${g.id === pkState.gameId ? "selected" : ""}>${g.name}</option>`).join("");
        sel.addEventListener("change", () => {
            pkState.gameId = sel.value;
            void persistPokemonState();
        });

        const curWidgetGameId = item?.pluginData?.gameId || "";
        const widgetSel = menuEl.querySelector("#ctx-pk-widget-game");
        widgetSel.innerHTML = [
            `<option value="" ${!curWidgetGameId ? "selected" : ""}>Seguir panel derecho (Global)</option>`,
            ...PK.GAMES.map(g => `<option value="${g.id}" ${g.id === curWidgetGameId ? "selected" : ""}>${g.name}</option>`)
        ].join("");
        widgetSel.addEventListener("change", () => {
            const live = api.getWidgetByUid(uid);
            if (!live) return;
            const nextId = widgetSel.value || null;
            live.pluginData = { ...(live.pluginData || {}), gameId: nextId };
            const widgetEl = api.dom?.widgetsLayer?.querySelector(`[data-uid="${uid}"]`);
            if (widgetEl) api.sendToWidgetIframe(widgetEl, { type: "setPluginData", data: live.pluginData });
            void api.saveProfile();
        });

        const refreshMenu = () => {
            menuEl.querySelectorAll("[data-bframe]").forEach(b => b.classList.toggle("is-active", b.dataset.bframe === pkState.badgesFrameStyle));
            menuEl.querySelectorAll("[data-bcolor]").forEach(b => b.classList.toggle("is-active", b.dataset.bcolor === pkState.badgesColorMode));
            menuEl.querySelectorAll("[data-bnames]").forEach(b => b.classList.toggle("is-active", (b.dataset.bnames === "true") === pkState.showBadgeNames));
        };

        menuEl.querySelectorAll("[data-bframe]").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                pkState.badgesFrameStyle = btn.dataset.bframe;
                refreshMenu();
                void persistPokemonState();
            });
        });

        menuEl.querySelectorAll("[data-bcolor]").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                pkState.badgesColorMode = btn.dataset.bcolor;
                refreshMenu();
                void persistPokemonState();
            });
        });

        menuEl.querySelectorAll("[data-bnames]").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                pkState.showBadgeNames = btn.dataset.bnames === "true";
                refreshMenu();
                void persistPokemonState();
            });
        });

        refreshMenu();
        appendStandardFooter();
        positionMenu();
    });

    // Menú contextual de Equipo
    RT.widgets.registerContextMenu("pk_team", ({ menuEl, appendStandardFooter, positionMenu }) => {
        menuEl.style.width = "320px";
        menuEl.innerHTML = `
            <div class="profile-ctx-title">Equipo Pokémon — Opciones</div>
            <div class="profile-ctx-group">
                <div class="profile-ctx-row">
                    <strong>Sprites:</strong>
                    <div class="profile-ctx-btn-group">
                        <button type="button" class="win98-btn" data-style="pixel">Pixel</button>
                        <button type="button" class="win98-btn" data-style="animated">Animado</button>
                        <button type="button" class="win98-btn" data-style="artwork">Artwork</button>
                    </div>
                </div>
                <div class="profile-ctx-row">
                    <strong>Estilo:</strong>
                    <div class="profile-ctx-btn-group">
                        <button type="button" class="win98-btn" data-tframe="window">Ventana</button>
                        <button type="button" class="win98-btn" data-tframe="game">Sin bordes</button>
                        <button type="button" class="win98-btn" data-tframe="clean">Flotante</button>
                    </div>
                </div>
                <div class="profile-ctx-row">
                    <strong>Colores:</strong>
                    <div class="profile-ctx-btn-group">
                        <button type="button" class="win98-btn" data-tcolor="skin">Skin activa</button>
                        <button type="button" class="win98-btn" data-tcolor="classic">Clásico</button>
                    </div>
                </div>
                <div class="profile-ctx-row">
                    <strong>Recuadro texto:</strong>
                    <div class="profile-ctx-btn-group">
                        <button type="button" class="win98-btn" data-tnames="true">Mostrar</button>
                        <button type="button" class="win98-btn" data-tnames="false">Ocultar</button>
                    </div>
                </div>
            </div>
        `;

        const refreshMenu = () => {
            menuEl.querySelectorAll("[data-style]").forEach(b => b.classList.toggle("is-active", b.dataset.style === pkState.spriteStyle));
            menuEl.querySelectorAll("[data-tframe]").forEach(b => b.classList.toggle("is-active", b.dataset.tframe === pkState.teamFrameStyle));
            menuEl.querySelectorAll("[data-tcolor]").forEach(b => b.classList.toggle("is-active", b.dataset.tcolor === pkState.teamColorMode));
            menuEl.querySelectorAll("[data-tnames]").forEach(b => b.classList.toggle("is-active", (b.dataset.tnames === "true") === pkState.showTeamNames));
        };

        menuEl.querySelectorAll("[data-style]").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                pkState.spriteStyle = btn.dataset.style;
                refreshMenu();
                void persistPokemonState();
            });
        });

        menuEl.querySelectorAll("[data-tframe]").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                pkState.teamFrameStyle = btn.dataset.tframe;
                refreshMenu();
                void persistPokemonState();
            });
        });

        menuEl.querySelectorAll("[data-tcolor]").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                pkState.teamColorMode = btn.dataset.tcolor;
                refreshMenu();
                void persistPokemonState();
            });
        });

        menuEl.querySelectorAll("[data-tnames]").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                pkState.showTeamNames = btn.dataset.tnames === "true";
                refreshMenu();
                void persistPokemonState();
            });
        });

        refreshMenu();
        appendStandardFooter();
        positionMenu();
    });

    api.onWidgetMessage("ready", ({ item, el }) => {
        if (item.type === "pk_team" || item.type === "pk_badges") {
            api.sendToWidgetIframe(el, { type: "pkState", state: pkState });
        }
    });

    api.onWidgetMessage("pkToggleBadge", ({ msg }) => {
        if (msg.gameId && msg.badgeId) {
            toggleBadge(msg.gameId, msg.badgeId);
        }
    });

    api.onSseEvent("pluginData", (ev) => {
        if (!ev || ev.pluginId !== PLUGIN_ID || !ev.data) return;
        if (ev.senderId && ev.senderId === SENDER_ID) return;
        pkState = PK.normalizeState(ev.data);
        pushStateToPokemonIframes();
        refreshDockDynamicParts();
    });

    void Plugins.loadData(PLUGIN_ID).then((saved) => {
        if (saved) {
            pkState = PK.normalizeState(saved);
            pushStateToPokemonIframes();
            refreshDockDynamicParts();
        }
    });

    void PK.loadSpeciesIndex().then((list) => {
        speciesList = list;
        if (dockUi && dockUi.searchInput.value.trim()) {
            renderSearchResults(dockUi.searchInput.value);
        }
    });
})();