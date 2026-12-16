// 해루스킨 화면: 메뉴 · 설정 · 전투 표 · 전투 기록
// 숫자는 combat-rows.js가 만들고 여기서는 그리기만 한다.
// 테마 · 그래프 모양 · 투명도 · 글자 크기는 <html>의 data 속성과 CSS 변수로 정한다 (css/style.css)
(() => {
    /* ---------------- 상수 ---------------- */

    const DEFAULT_SETTINGS = { lang: 1, tab: 'BM', size: 2, thema: 1, graph: 1, opacity: 3, number: 1, pets: 1, name: 1 };
    const TABS = ['DPS', 'HPS', 'BM'];
    const PANELS = [...TABS, 'history', 'edit'];
    /** 켜기(1) · 끄기(0) 설정 */
    const TOGGLE_SETTINGS = ['lang', 'number', 'pets', 'name'];
    /** 라벨이 언어와 상관없는 설정 (lang.js에서 값이 바로 글자) */
    const PLAIN_LABEL_SETTINGS = ['size', 'opacity', 'lang'];

    const THEME = { PASTEL: '2', MINT_CHOCO: '4', EMPEROR: '5', RAINBOW: '7' };
    const GRAPH = { GRADIENT: '2' };
    const NO_BAR_COLOR = '#353535';
    const RAINBOW = 'red, orange , yellow, green, cyan, blue, violet';

    const UI_ICON_DIR = 'images/ui/';
    const FADE_MS = 150;
    const TOAST_MS = 3000;
    const SCREENSHOT_MESSAGE = '스크린샷은 Advanced Combat Tracker > ScreenShot 폴더에서 확인할 수 있습니다.';

    /** 열 너비 묶음 (css의 cell_N) */
    const RATE_COLUMNS = new Set(['PDPS', 'Last10', 'Last30', 'Last60', 'Last180', 'DPS', 'HPS']);
    const AMOUNT_COLUMNS = new Set(['Damage', 'DTaken', 'HTaken', 'Healed', 'EffHeal', 'DShield', 'OverHeal', 'Absorb', 'Replenish']);
    /** 글자를 그대로 보여 주는 열 */
    const TEXT_COLUMNS = new Set(['Time', 'PTime', 'PARRY', 'BLOCK']);
    /** 횟수 · 양: 100만이 넘으면 k로 줄인다 */
    const COUNT_COLUMNS = new Set([...AMOUNT_COLUMNS, 'Swing', 'Hit', 'DHit', 'CHit', 'CDHit', 'Miss', 'Avoid', 'Heal', 'CHeal', 'Dispel', 'Death']);

    /* ---------------- DOM ---------------- */

    const byId = (id) => document.getElementById(id);
    const dom = {
        root: document.documentElement,
        data: byId('data'),
        nav: document.querySelector('.nav'),
        menuIcon: document.querySelector('#menu img'),
        historyIcon: document.querySelector('#history img'),
        header: byId('Header'),
        body: byId('Body'),
        menuTable: byId('menuTable'),
        editBody: byId('editBody'),
        historyBody: byId('historyBody'),
        toast: byId('toast'),
    };

    /* ---------------- 상태 ---------------- */

    const state = {
        /** 지금 보고 있는 CombatData (전투 기록을 누르면 그 전투) */
        combat: null,
        dps: null,
        hps: null,
        /** 열 설정: lang.elements와 같은 모양. localStorage 'list'에 저장한다 */
        columns: {},
        langFlag: 'kr',
        /** 보이는 화면: DPS · HPS · BM · history · edit */
        view: 'BM',
        menuOpen: true,
        wasActive: false,
        encounters: [],
        zoneCount: 1,
        toastTimer: 0,
    };

    /** 탭마다 표 (줄은 이름으로 다시 쓴다) */
    const tables = {};
    for (const tab of TABS) tables[tab] = { header: byId(tab + 'Header'), body: byId(tab + 'Body'), columnKey: null, rows: new Map() };

    /** 전투 기록 줄 → 그 전투 */
    const historyEntries = new WeakMap();

    /* ---------------- 설정 ---------------- */

    const getSetting = (key) => localStorage.getItem(key);
    const setSetting = (key, value) => localStorage.setItem(key, value);
    const isOn = (key) => getSetting(key) == 1;
    const savedTab = () => getSetting('tab');

    function loadSettings() {
        if (!getSetting('list')) setSetting('list', JSON.stringify(lang.elements));
        state.columns = JSON.parse(getSetting('list'));
        // 없어진 테마(6 벚꽃엔딩)를 쓰던 사용자는 기본 테마(소울 크리스탈)로 전환
        if (getSetting('thema') && !lang.thema[getSetting('thema')]) setSetting('thema', DEFAULT_SETTINGS.thema);
        for (const key of Object.keys(DEFAULT_SETTINGS)) {
            if (!getSetting(key)) setSetting(key, DEFAULT_SETTINGS[key]);
        }
    }

    /** lang.js에 정의된 값 순서대로 다음 값 (마지막 다음은 처음) */
    function nextValue(key) {
        const values = Object.keys(lang[key]);
        return values[values.indexOf(getSetting(key)) + 1] || values[0];
    }

    function settingLabel(key) {
        const value = lang[key][getSetting(key)];
        return PLAIN_LABEL_SETTINGS.includes(key) ? value : value[state.langFlag];
    }

    /* ---------------- 모양 (테마 · 그래프 · 투명도 · 크기) ---------------- */

    function backgroundColor(theme, opacity) {
        const alpha = opacity * 0.25 - 0.25;
        if (theme == THEME.EMPEROR) return 'rgba(26,26,26,0)';
        if (theme == THEME.PASTEL) return 'rgba(255,255,255,0.1)';
        if (theme == THEME.RAINBOW) return 'rgba(0,0,0,0.1)';
        if (theme == THEME.MINT_CHOCO) return `rgba(54,30,17,${alpha})`;
        return `rgba(26,26,26,${alpha})`;
    }

    function applyAppearance() {
        const theme = getSetting('thema');
        const opacity = parseInt(getSetting('opacity'));
        dom.root.dataset.theme = theme;
        dom.root.dataset.graph = getSetting('graph');
        dom.root.style.fontSize = lang.size[getSetting('size')];
        // 줄 높이 · 구분선을 화면 픽셀에 맞춘다 (글자 크기를 바꾼 다음에 잰다)
        dom.root.style.setProperty('--row-h', HaeruCore.snapRem(2.2) + 'px');
        dom.root.style.setProperty('--divider-h', HaeruCore.snapPx(1) + 'px');
        dom.root.style.setProperty('--bg', backgroundColor(theme, opacity));
        dom.root.style.setProperty('--accent', lang.thema[theme].color);
        dom.root.style.setProperty('--bar-opacity', opacity * 0.2);
        dom.root.style.setProperty('--bar-bg-opacity', opacity * 0.25 - 0.25);
    }

    /* ---------------- 파스텔 (직업 색에서 계산) ---------------- */

    // 파스텔 밝기 · 채도. 따로 색표를 두지 않고 직업 색(shared/jobs.js)에서 만든다: 직업 색이 바뀌거나 새 직업이 생겨도 따라간다.
    // 밝기는 모든 직업을 같게 맞춘다 (흰 글자가 어느 직업에서나 같은 만큼 읽힌다)
    const PASTEL_LIGHTNESS = 0.76;
    const PASTEL_CHROMA_SCALE = 0.65;
    const PASTEL_CHROMA_MAX = 0.11;
    const pastelCache = new Map();

    /** #rrggbb → 파스텔 #rrggbb. OKLCH(사람 눈에 밝기가 고른 색 공간)에서 색상은 두고 밝기를 맞추고 채도를 낮춘다 */
    function pastelOf(hex) {
        if (pastelCache.has(hex)) return pastelCache.get(hex);
        const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
        const gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
        const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
        const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
        const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
        const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
        const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
        const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
        const C = Math.min(Math.hypot(A, B) * PASTEL_CHROMA_SCALE, PASTEL_CHROMA_MAX);
        const H = Math.atan2(B, A);
        const L = PASTEL_LIGHTNESS;
        const a = C * Math.cos(H);
        const bb = C * Math.sin(H);
        const l2 = Math.pow(L + 0.3963377774 * a + 0.2158037573 * bb, 3);
        const m2 = Math.pow(L - 0.1055613458 * a - 0.0638541728 * bb, 3);
        const s2 = Math.pow(L - 0.0894841775 * a - 1.2914855480 * bb, 3);
        const rgb = [
            4.0767416621 * l2 - 3.3077115913 * m2 + 0.2309699292 * s2,
            -1.2684380046 * l2 + 2.6097574011 * m2 - 0.3413193965 * s2,
            -0.0041960863 * l2 - 0.7034186147 * m2 + 1.7076147010 * s2,
        ];
        const out = '#' + rgb.map((v) => Math.round(Math.min(1, Math.max(0, gam(v))) * 255).toString(16).padStart(2, '0')).join('');
        pastelCache.set(hex, out);
        return out;
    }

    /** 막대 색: 소울 크리스탈은 직업 색, 파스텔은 직업 색을 옅게, 역할은 역할 색 (HaeruBoard와 같은 색, shared/jobs.js) */
    function barColor(job, mine) {
        const jobColor = HaeruCore.color(HaeruCore.baseJob(job));
        switch (getSetting('thema')) {
            case '1': return jobColor || NO_BAR_COLOR;
            case THEME.PASTEL: return jobColor ? pastelOf(jobColor) : NO_BAR_COLOR;
            case '3': return HaeruCore.roleColor(HaeruCore.baseJob(job)) || NO_BAR_COLOR;
            case THEME.MINT_CHOCO: return mine ? '#0db9ab' : '#361e11';
            case THEME.RAINBOW: return mine ? `linear-gradient(to right, ${RAINBOW})` : '#EAEAEA';
            default: return 'transparent';
        }
    }

    function barBackground(job, mine) {
        if (getSetting('graph') != GRAPH.GRADIENT) return barColor(job, mine);
        if (mine && getSetting('thema') == THEME.RAINBOW) return `linear-gradient(to right, ${RAINBOW}, transparent)`;
        return `linear-gradient(to right, ${barColor(job, mine)} 60%, rgba(24,24,24,0))`;
    }

    /* ---------------- 언어 ---------------- */

    function applyLanguage() {
        const english = getSetting('lang') == 0;
        state.langFlag = english ? 'en' : 'kr';
        const iconSuffix = english ? '_en' : '';
        for (const cell of dom.menuTable.querySelectorAll('td[id]')) {
            const key = cell.id;
            cell.querySelector('img').src = `${UI_ICON_DIR}${key}${iconSuffix}.svg`;
            if (!TABS.includes(key) && key !== 'edit') cell.querySelector('div').textContent = settingLabel(key);
        }
        const version = dom.data.querySelector('div');
        if (version) version.textContent = lang.data[state.langFlag];
        renderEditTable();
        markActiveTab();
    }

    /* ---------------- 화면 전환 ---------------- */

    function fadeIn(element) {
        element.style.display = '';
        element.animate([{ opacity: 0 }, { opacity: 1 }], FADE_MS);
    }

    function hide(element) {
        element.style.display = 'none';
    }

    /** 누른 버튼 아이콘을 한 번 튕긴다 */
    function pulse(id) {
        const icon = document.querySelector(`#${id} img`);
        icon.classList.add('pulse', 'animated');
        icon.addEventListener('animationend', () => icon.classList.remove('pulse', 'animated'), { once: true });
    }

    /** 메뉴 · 보이는 화면에 따라 아이콘과 상단 막대 높이를 맞춘다 (높이는 CSS의 .menu-open) */
    function applyChrome() {
        dom.root.classList.toggle('menu-open', state.menuOpen);
        dom.menuIcon.src = `${UI_ICON_DIR}${state.menuOpen || state.view === 'edit' ? 'close' : 'menu'}.svg`;
        dom.historyIcon.src = `${UI_ICON_DIR}${state.view === 'history' ? 'close' : 'history'}.svg`;
    }

    /** 메뉴 첫 줄(DPS · HPS · BM · 편집)에서 지금 화면에 ★ */
    function markActiveTab() {
        for (const cell of dom.menuTable.rows[0].cells) cell.querySelector('div').textContent = cell.id === state.view ? '★' : '';
    }

    function openMenu() {
        pulse('menu');
        state.menuOpen = true;
        hide(dom.header);
        hide(dom.body);
        dom.menuTable.style.display = '';
        dom.menuTable.classList.add('animated', 'slideInDown');
        applyChrome();
    }

    function closeMenu() {
        pulse('menu');
        state.menuOpen = false;
        dom.menuTable.style.display = 'none';
        dom.menuTable.classList.remove('animated', 'slideInDown');
        fadeIn(dom.header);
        fadeIn(dom.body);
        applyChrome();
    }

    /** 화면 하나만 보이게 한다: DPS · HPS · BM (마지막 탭으로 저장) · history · edit */
    function showView(name) {
        state.view = name;
        if (TABS.includes(name)) setSetting('tab', name);
        if (name === 'edit') renderEditTable();
        closeMenu();
        for (const panel of PANELS) {
            const header = byId(panel + 'Header');
            const body = byId(panel + 'Body');
            if (panel === name) {
                fadeIn(header);
                fadeIn(body);
            } else {
                hide(header);
                hide(body);
            }
        }
        markActiveTab();
        renderCombat();
    }

    function showToast(message) {
        clearTimeout(state.toastTimer);
        dom.toast.textContent = message;
        dom.toast.classList.add('reveal');
        state.toastTimer = setTimeout(() => dom.toast.classList.remove('reveal'), TOAST_MS);
    }

    /* ---------------- 버튼 ---------------- */

    function onNavClick(id) {
        switch (id) {
            case 'screenshot':
                pulse(id);
                HaeruCore.screenshot();
                showToast(SCREENSHOT_MESSAGE);
                break;
            case 'end':
                pulse(id);
                HaeruCore.endEncounter();
                break;
            case 'history':
                showView(state.view === 'history' ? savedTab() : 'history');
                pulse(id);
                break;
            case 'menu':
                if (state.menuOpen) {
                    closeMenu();
                    renderCombat();
                } else if (state.view === 'edit') {
                    showView(savedTab());
                } else {
                    openMenu();
                }
                break;
        }
    }

    function onMenuClick(id) {
        if (TABS.includes(id) || id === 'edit') {
            showView(id);
            return;
        }
        pulse(id);
        setSetting(id, TOGGLE_SETTINGS.includes(id) ? (isOn(id) ? 0 : 1) : nextValue(id));
        if (id === 'lang') applyLanguage();
        else byId(id).querySelector('div').textContent = settingLabel(id);
        if (id === 'size' || id === 'opacity' || id === 'thema' || id === 'graph') applyAppearance();
        renderCombat();
    }

    /* ---------------- 전투 표 ---------------- */

    const visibleColumns = (tab) => Object.keys(state.columns).filter((column) => state.columns[column][tab] == true);

    function columnClass(column) {
        if (column === 'Job') return 'cell_0';
        if (column === 'Name') return 'cell_1';
        if (RATE_COLUMNS.has(column)) return 'cell_2';
        if (AMOUNT_COLUMNS.has(column)) return 'cell_3';
        if (column === 'MaxHit' || column === 'MaxHeal') return 'cell_4';
        return 'cell_5';
    }

    /** 숫자 → 사용자 지역 표기 (소수점은 ACT 값에서 알아낸다: HaeruCore.localNumber) */
    function addComma(value) {
        if (value == 'NaN' || value == undefined || value == Infinity || value == '--') return 0;
        return HaeruCore.localNumber(value);
    }

    const isMine = (row) => row.Name === 'YOU' || row.petOwner === 'YOU';

    /** 이름 열: 이름 보이기면 실명(내 줄은 내 캐릭터 이름), 숨기기면 나 · 내 소환수 · 리밋 브레이크만 */
    function displayName(row, showNames) {
        if (row.Name === 'YOU') return showNames && myName !== '-' ? myName : 'YOU';
        if (showNames) return row.Name;
        if (row.petOwner === 'YOU') return row.Name.split('(')[0] + '(YOU)';
        if (row.Job === HaeruCore.LIMIT_BREAK) return 'Limit Break';
        return '';
    }

    function cellHtml(column, row, display) {
        const value = row[column];
        if (column === 'Job') return value !== undefined ? `<img src="${HaeruCore.iconSrc(value)}" class="pngIcon"/>` : '';
        if (column === 'Name') return displayName(row, display.showNames);
        if (TEXT_COLUMNS.has(column)) return value;
        if (RATE_COLUMNS.has(column)) {
            const digits = 2 * display.decimals;
            return value > 10000 ? addComma(HaeruCore.fixed(value / 1000, digits)) + 'k' : addComma(HaeruCore.fixed(value, digits));
        }
        if (COUNT_COLUMNS.has(column)) return value > 1000000 ? addComma(HaeruCore.fixed(value / 1000, 0)) + 'k' : addComma(value);
        if (column === 'MaxHit') return `${addComma(row.MaxHitVal)}<font class="ex"> / ${row.MaxHitStr}</font>`;
        if (column === 'MaxHeal') return `${addComma(row.MaxHealVal)}<font class="ex"> / ${row.MaxHealStr}</font>`;
        return `${addComma(HaeruCore.fixed(value, display.decimals))}<font class="ex">%</font>`;
    }

    function renderHeader(table, columns, columnKey) {
        if (table.columnKey === columnKey) return;
        table.columnKey = columnKey;
        const header = document.createElement('table');
        header.className = 'tableHeader';
        const tr = header.insertRow();
        for (const column of columns) {
            const td = tr.insertCell();
            td.innerHTML = state.columns[column].title;
            td.className = columnClass(column);
        }
        table.header.replaceChildren(header);
    }

    /** 원래 표의 줄 id (CSS의 #YOU 굵게에 쓴다) */
    const rowId = (name) => name.replace(/ /g, '').replace('(', '').replace(')', '').replace(/'/g, '_');

    function appendElement(parent, tag, className) {
        const element = document.createElement(tag);
        element.className = className;
        parent.appendChild(element);
        return element;
    }

    /**
     * 막대를 줄의 left%에서 width%만큼 보이게 한다.
     * width · left 대신 transform으로 늘이고 옮긴다: 움직이는 동안 레이아웃을 다시 계산하지 않는다 (css의 .bar · .pet 등은 줄 전체 너비)
     */
    function setBar(bar, left, width) {
        bar.style.transform = `translateX(${left}%) scaleX(${width / 100})`;
    }

    /** 너비가 0에서 시작하는 막대 */
    function appendBar(parent, className) {
        const bar = appendElement(parent, 'div', className);
        setBar(bar, 0, 0);
        return bar;
    }

    /** 한 사람의 줄: 막대 위 조각(초과 치유 · 보호막 · 소환수), 숫자 표, 막대, 바탕, 구분선 */
    function createRow(tab, data) {
        const element = document.createElement('div');
        element.id = rowId(data.Name);
        element.className = 'row';
        if (data.Job === HaeruCore.PET && data.petOwner === 'YOU') element.classList.add('myPet');

        const overHeal = tab === 'HPS' ? appendBar(element, 'oh') : null;
        const shield = tab === 'HPS' ? appendBar(element, 'ds') : null;
        const pet = appendBar(element, 'pet');
        const table = appendElement(element, 'table', 'tableBody');
        const bar = appendBar(element, 'bar');
        appendElement(element, 'div', 'barBg');
        appendElement(element, 'li', 'divider');

        return { element, cells: table.insertRow(), columnKey: null, html: [], bar, overHeal, shield, pet, background: '' };
    }

    function renderCells(row, columns, columnKey, data, display) {
        if (row.columnKey !== columnKey) {
            row.columnKey = columnKey;
            row.html = [];
            row.cells.replaceChildren();
            for (const column of columns) row.cells.insertCell().className = `${columnClass(column)} ${column}`;
        }
        columns.forEach((column, index) => {
            const html = String(cellHtml(column, data, display));
            if (row.html[index] === html) return;
            row.html[index] = html;
            row.cells.cells[index].innerHTML = html;
        });
    }

    /** 막대 너비(%) */
    const percent = (value, max) => (max > 0 ? Math.trunc((value / max) * 100) : 0);

    /**
     * 막대 위 조각을 막대 오른쪽 끝부터 왼쪽으로 붙인다 (HaeruBoard 전투 현황과 같은 방향 · 순서).
     * pieces: [조각, 너비(%)] 오른쪽에 붙을 것부터. 막대 밖으로는 나가지 않는다
     */
    function placePieces(barWidth, pieces) {
        let right = barWidth;
        for (const [piece, width] of pieces) {
            const clamped = Math.max(0, Math.min(width, right));
            right -= clamped;
            setBar(piece, right, clamped);
        }
    }

    /** merged: 표에 보이는 값 (소환수 합산을 켜면 소환수까지), own: 자기 값 */
    function renderBars(row, tab, combatant, max, petsMerged) {
        const { merged, Haeru: own } = combatant;
        const healing = tab === 'HPS';
        let petWidth = 0;
        if (petsMerged) {
            // 막대와 같은 기준(HPS는 치유량, DPS는 피해량)으로 소환수가 한 만큼
            const petAmount = healing ? merged.Healed - own.Healed : merged.Damage - own.Damage;
            petWidth = Math.min(100, percent(petAmount, max));
        }
        const barWidth = percent(healing ? merged.Healed : merged.Damage, max);
        setBar(row.bar, 0, barWidth);
        // 오른쪽 끝부터: 초과 치유 → 보호막 → 소환수 몫
        const pieces = healing ? [[row.overHeal, percent(merged.OverHeal, max)], [row.shield, percent(merged.DShield, max)]] : [];
        pieces.push([row.pet, petWidth]);
        placePieces(barWidth, pieces);

        const background = barBackground(merged.Class, isMine(merged));
        if (row.background !== background) {
            row.background = background;
            row.bar.style.background = background;
        }
    }

    /** 탭 하나를 그린다. 줄은 사람마다 한 번 만들고, 그 뒤로는 바뀐 글자와 막대 너비만 고친다 */
    function renderTable(tab, summary) {
        const table = tables[tab];
        const petsMerged = isOn('pets');
        const shown = Object.values(summary.Combatant).filter((c) => !(petsMerged && c.merged.Job === HaeruCore.PET));
        const columns = visibleColumns(tab);
        const columnKey = columns.join(',');
        const display = { showNames: isOn('name'), decimals: Number(getSetting('number')) };

        renderHeader(table, columns, columnKey);

        const seen = new Set();
        const created = [];
        shown.forEach((combatant, index) => {
            const name = combatant.merged.Name;
            let row = table.rows.get(name);
            if (!row) {
                row = createRow(tab, combatant.merged);
                table.rows.set(name, row);
                created.push(row);
            }
            seen.add(name);
            const current = table.body.children[index];
            if (current !== row.element) table.body.insertBefore(row.element, current || null);
            renderCells(row, columns, columnKey, combatant.merged, display);
        });
        for (const [name, row] of table.rows) {
            if (seen.has(name)) continue;
            row.element.remove();
            table.rows.delete(name);
        }
        // 새 줄은 길이 0에서 늘어나도록 한 번 배치한 뒤 길이를 준다 (CSS transition)
        if (created.length > 0) void table.body.offsetWidth;
        for (const combatant of shown) renderBars(table.rows.get(combatant.merged.Name), tab, combatant, summary.maxDamage, petsMerged);

        return {
            party: shown.length,
            myRank: shown.findIndex((c) => c.merged.Name === 'YOU') + 1,
        };
    }

    function renderSummary(summary, myRank, party) {
        const encounter = state.combat.Encounter;
        dom.data.innerHTML = `<font>${encounter.duration}</font> ${encounter.title}　<font>RD</font> ${addComma(summary.RDPS)}　<font>RH</font> ${addComma(summary.RHPS)}　<font>(${myRank}/${party})</font>`;
    }

    /** 지금 데이터로 계산해서 저장된 탭을 그린다 (기록 · 편집 화면에서도 뒤의 탭은 새로 그린다) */
    function renderCombat() {
        if (!state.combat) return;
        state.dps = new LastHaeruData(state.combat, 'DPS');
        state.hps = new LastHaeruData(state.combat, 'HPS');
        const tab = savedTab();
        const summary = tab === 'HPS' ? state.hps : state.dps;
        // 내가 없는 전투(남의 전투만 잡힌 경우)는 표를 그대로 두고 위 줄만 고친다
        const { myRank, party } = summary.Combatant.YOU ? renderTable(tab, summary) : { myRank: 0, party: 0 };
        renderSummary(summary, myRank, party);
    }

    /* ---------------- 열 편집 ---------------- */

    function renderEditTable() {
        dom.editBody.innerHTML = Object.keys(state.columns).map((key) => {
            const column = state.columns[key];
            const check = (tab) => `<td class="cell_2" data-tab="${tab}"><img src="${UI_ICON_DIR}check_${column[tab]}.svg"></td>`;
            return `<div data-column="${key}"><table class="tableBody edit"><tr>` +
                `<td class="cell_1"><div class="title">${column.title}</div><div class="ex">${lang.elements[key].ex[state.langFlag]}</div></td>` +
                TABS.map(check).join('') +
                '</tr></table><div class="editbg"></div><div class="divider"></div></div>';
        }).join('');
    }

    /** 체크를 누르면 켜기 ↔ 끄기 ('block'은 그 탭에서 못 쓰는 열이라 그대로) */
    function onEditClick(event) {
        const cell = event.target.closest('td[data-tab]');
        if (!cell) return;
        const column = state.columns[cell.closest('[data-column]').dataset.column];
        const tab = cell.dataset.tab;
        if (typeof column[tab] !== 'boolean') return;
        column[tab] = !column[tab];
        cell.querySelector('img').src = `${UI_ICON_DIR}check_${column[tab]}.svg`;
        setSetting('list', JSON.stringify(state.columns));
    }

    /* ---------------- 전투 기록 ---------------- */

    /** 전투가 끝나면 기록에 넣는다. 같은 전투가 두 번 오면 한 번만 */
    function saveEncounter() {
        const summary = state.dps;
        if (!summary || summary.title === 'Encounter') return;
        const previous = state.encounters[0];
        if (previous && previous.combatKey === summary.combatKey) return;

        const zone = state.combat.Encounter.CurrentZoneName;
        const sameZone = previous && previous.data.Encounter.CurrentZoneName === zone;
        state.zoneCount = sameZone ? state.zoneCount + 1 : 1;
        const entry = { data: state.combat, combatKey: summary.combatKey };
        state.encounters.unshift(entry);
        addHistoryRow(entry, summary, state.zoneCount);
    }

    function addHistoryRow(entry, summary, count) {
        const encounter = entry.data.Encounter;
        const element = document.createElement('div');
        element.className = 'historyRow';
        element.innerHTML = '<table class="tableBody"><tr>' +
            '<td class="cell_0 viewIcon"></td>' +
            `<td class="cell_1">${summary.title}<span class="ex"> / ${summary.zone}</span></td>` +
            `<td class="cell_5">${encounter.duration}</td>` +
            `<td class="cell_2">${addComma(HaeruCore.num(encounter.ENCDPS))}</td>` +
            `<td class="cell_2">${addComma(HaeruCore.num(encounter.ENCHPS))}</td>` +
            `<td class="cell_5">${addComma(count)}</td>` +
            '</tr></table><div class="barBg"></div><li class="divider"></li>';
        historyEntries.set(element, entry);
        dom.historyBody.prepend(element);
        markViewing(element);
    }

    /** 보고 있는 기록 줄에 눈 아이콘 */
    function markViewing(element) {
        for (const icon of dom.historyBody.querySelectorAll('.viewIcon')) icon.innerHTML = '';
        element.querySelector('.viewIcon').innerHTML = `<img src="./${UI_ICON_DIR}eye.svg" style="width:1.5rem"/>`;
    }

    function onHistoryClick(event) {
        const element = event.target.closest('.historyRow');
        if (!element) return;
        state.combat = historyEntries.get(element).data;
        markViewing(element);
        showView(savedTab());
        pulse('history');
    }

    /* ---------------- 시작 ---------------- */

    /** OverlayPlugin CombatData. 전투 중에는 계속 그리고, 끝나는 순간 한 번 더 그린 뒤 기록에 넣는다 */
    function onCombatData(data) {
        const active = data.isActive == 'true';
        if (active || state.wasActive) {
            state.combat = data;
            renderCombat();
        }
        if (!active && state.wasActive) saveEncounter();
        state.wasActive = active;
    }

    function bindEvents() {
        dom.nav.addEventListener('click', (event) => {
            const cell = event.target.closest('td[id]');
            if (cell) onNavClick(cell.id);
        });
        dom.menuTable.addEventListener('click', (event) => {
            const cell = event.target.closest('td[id]');
            if (cell) onMenuClick(cell.id);
        });
        dom.editBody.addEventListener('click', onEditClick);
        dom.historyBody.addEventListener('click', onHistoryClick);
    }

    loadSettings();
    applyAppearance();
    HaeruCore.onPixelRatioChange(applyAppearance);
    applyLanguage();
    bindEvents();
    showView(savedTab());
    HaeruCore.start(onCombatData);
})();
