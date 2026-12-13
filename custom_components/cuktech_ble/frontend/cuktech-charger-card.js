const CARD_TAG = "cuktech-charger-card";
const EDITOR_TAG = "cuktech-charger-card-editor";
const CARD_VERSION = "1.2.2";
const LANG_ORDER = ["en", "ru", "uk"];
const LANG_STORAGE_KEY = "cuktech_card_lang";

const I18N = {
  en: {
    code: "EN",
    bleLive: "ONLINE",
    offline: "OFFLINE",
    activeSuffix: "ACTIVE",
    activeState: "ACTIVE",
    onState: "ON",
    offState: "OFF",
    mergedTag: "C3+A",
    disabled: "Disabled",
    allOnBtn: "ALL ON",
    controlsSuffix: "Controls",
    haDetails: "HA Details",
    autoOffLabel: "Auto-off below (W)",
    limitLabel: "Charge limit (Wh)",
    timerLabel: "Power-off timer (min)",
    protocolsLabel: "Protocols",
    offBtn: "Off",
    once: "Once",
    always: "Always",
    unitW: "W",
    unitWh: "Wh",
    unitKwh: "kWh",
    minUnit: "m",
    lastPrefix: "Last",
    totalOutput: "TOTAL OUTPUT",
    hwSettings: "CHARGER",
    screenIdle: "Idle screen off",
    lockOrient: "Lock rotation",
    sceneLabel: "Scene mode",
    langTooltip: "Switch card language (EN / RU / UK)",
    ledTooltip: "Switch charger screen (Ports / Total / Settings)",
    cfgShowHeader: "Show header",
    cfgShowActive: "Show active status",
    cfgShowKwh: "Show total energy (Wh / kWh)",
    cfgShowLang: "Show language button",
    cfgShowCharger: "Show charger body",
    cfgShowShell: "Show charger shell",
    cfgShowPortBay: "Show port bay",
    cfgShowPorts: "Show ports grid",
    cfgOrientation: "Orientation",
    cfgOrientVertical: "Vertical",
    cfgOrientHorizontal: "Horizontal",
    cfgPortsLayout: "Ports layout",
    cfgLayoutGrid: "Grid (2×2)",
    cfgLayoutList: "List (1×4)",
    cfgPrefix: "Prefix",
    cfgTitle: "Title",
    cfgTheme: "Theme",
    cfgLanguage: "Language",
    cfgAuto: "Auto",
    cfgThemeDark: "Dark",
    cfgThemeLight: "Light",
  },
  ru: {
    code: "RU",
    bleLive: "ОНЛАЙН",
    offline: "ОФФЛАЙН",
    activeSuffix: "АКТИВ",
    activeState: "ЗАРЯД",
    onState: "ВКЛ",
    offState: "ВЫКЛ",
    mergedTag: "C3+A",
    disabled: "Отключён",
    allOnBtn: "ВКЛ. ВСЕ",
    controlsSuffix: "Настройки",
    haDetails: "В HA",
    autoOffLabel: "Авто-откл. ниже (Вт)",
    limitLabel: "Лимит заряда (Вт·ч)",
    timerLabel: "Таймер откл. (мин)",
    protocolsLabel: "Протоколы",
    offBtn: "Выкл",
    once: "1 раз",
    always: "Всегда",
    unitW: "Вт",
    unitWh: "Вт·ч",
    unitKwh: "кВт·ч",
    minUnit: "м",
    lastPrefix: "Посл.",
    totalOutput: "ОБЩАЯ МОЩНОСТЬ",
    hwSettings: "НАСТРОЙКИ",
    screenIdle: "Гасить экран",
    lockOrient: "Блок. поворот",
    sceneLabel: "Режим работы",
    langTooltip: "Сменить язык карточки (EN / RU / UK)",
    ledTooltip: "Переключить экран зарядки (Порты / Мощность / Настройки)",
    cfgShowHeader: "Отображать шапку",
    cfgShowActive: "Отображать статус Актив",
    cfgShowKwh: "Отображать общую энергию",
    cfgShowLang: "Отображать язык",
    cfgShowCharger: "Отображать корпус",
    cfgShowShell: "Отображать оболочку блока",
    cfgShowPortBay: "Отображать разъёмы портов",
    cfgShowPorts: "Отображать карточки портов",
    cfgOrientation: "Ориентация блока",
    cfgOrientVertical: "Вертикальная",
    cfgOrientHorizontal: "Горизонтальная",
    cfgPortsLayout: "Раскладка портов",
    cfgLayoutGrid: "Сетка (2×2)",
    cfgLayoutList: "Список (1×4)",
    cfgPrefix: "Префикс сущностей",
    cfgTitle: "Заголовок",
    cfgTheme: "Тема",
    cfgLanguage: "Язык",
    cfgAuto: "Авто",
    cfgThemeDark: "Тёмная",
    cfgThemeLight: "Светлая",
  },
  uk: {
    code: "UK",
    bleLive: "ОНЛАЙН",
    offline: "ОФФЛАЙН",
    activeSuffix: "АКТИВ",
    activeState: "ЗАРЯД",
    onState: "УВІМК",
    offState: "ВИМК",
    mergedTag: "C3+A",
    disabled: "Вимкнено",
    allOnBtn: "УВІМК. ВСІ",
    controlsSuffix: "Налаштування",
    haDetails: "В HA",
    autoOffLabel: "Авто-вимк. нижче (Вт)",
    limitLabel: "Ліміт заряду (Вт·год)",
    timerLabel: "Таймер вимк. (хв)",
    protocolsLabel: "Протоколи",
    offBtn: "Вимк",
    once: "1 раз",
    always: "Завжди",
    unitW: "Вт",
    unitWh: "Вт·год",
    unitKwh: "кВт·год",
    minUnit: "хв",
    lastPrefix: "Ост.",
    totalOutput: "ЗАГАЛЬНА ПОТУЖНІСТЬ",
    hwSettings: "НАЛАШТУВАННЯ",
    screenIdle: "Гасити екран",
    lockOrient: "Блок. поворот",
    sceneLabel: "Режим роботи",
    langTooltip: "Змінити мову картки (EN / RU / UK)",
    ledTooltip: "Перемкнути екран зарядки (Порти / Потужність / Налаштування)",
    cfgShowHeader: "Відображати шапку",
    cfgShowActive: "Відображати статус Актив",
    cfgShowKwh: "Відображати загальну енергію",
    cfgShowLang: "Відображати мову",
    cfgShowCharger: "Відображати корпус",
    cfgShowShell: "Відображати оболонку блоку",
    cfgShowPortBay: "Відображати роз'єми портів",
    cfgShowPorts: "Відображати картки портів",
    cfgOrientation: "Орієнтація блоку",
    cfgOrientVertical: "Вертикальна",
    cfgOrientHorizontal: "Горизонтальна",
    cfgPortsLayout: "Розкладка портів",
    cfgLayoutGrid: "Сітка (2×2)",
    cfgLayoutList: "Список (1×4)",
    cfgPrefix: "Префікс сутностей",
    cfgTitle: "Заголовок",
    cfgTheme: "Тема",
    cfgLanguage: "Мова",
    cfgAuto: "Авто",
    cfgThemeDark: "Темна",
    cfgThemeLight: "Світла",
  },
};

const PORTS = [
  {
    key: "c1",
    short: "C1",
    label: "USB-C1",
    maxW: 120,
    autoOffPresets: [5, 10, 15],
    color: "#f97316",
    rgb: "249, 115, 22",
    type: "usbc",
    protocols: [
      { label: "PD", suffix: "c1_pd_protocol" },
      { label: "PPS", suffix: "c1_pps_protocol" },
      { label: "UFCS", suffix: "c1_ufcs_protocol" },
    ],
  },
  {
    key: "c2",
    short: "C2",
    label: "USB-C2",
    maxW: 120,
    autoOffPresets: [5, 10, 15],
    color: "#38bdf8",
    rgb: "56, 189, 248",
    type: "usbc",
    protocols: [
      { label: "PD", suffix: "c2_pd_protocol" },
      { label: "PPS", suffix: "c2_pps_protocol" },
      { label: "UFCS", suffix: "c2_ufcs_protocol" },
    ],
  },
  {
    key: "c3",
    short: "C3",
    label: "USB-C3",
    maxW: 33,
    autoOffPresets: [3, 5, 10],
    color: "#0ea5e9",
    rgb: "14, 165, 233",
    type: "usbc",
    protocols: [
      { label: "SCP", suffix: "c3_scp_protocol" },
      { label: "UFCS", suffix: "c3_ufcs_protocol" },
    ],
  },
  {
    key: "usb_a",
    short: "A",
    label: "USB-A",
    maxW: 33,
    autoOffPresets: [3, 5, 10],
    color: "#facc15",
    rgb: "250, 204, 21",
    type: "usba",
    protocols: [
      { label: "SCP", suffix: "usb_a_scp_protocol" },
      { label: "UFCS", suffix: "usb_a_ufcs_protocol" },
      { label: "TRICKLE", suffix: "usb_a_trickle_charging" },
    ],
  },
];

const PROTOCOL_LABELS = {
  idle: "IDLE",
  "5v": "5V",
  pd: "PD",
  pd_fixed: "PD FIXED",
  pd_pps: "PD PPS",
  qc: "QC",
  afc: "AFC",
  fcp: "FCP",
  scp: "SCP",
  ufcs: "UFCS",
  usb_a: "USB-A",
  usb_a_qc: "USB-A QC",
  unknown: "UNKNOWN",
};

const SCENE_LABELS = {
  ai_mode: "AI MODE",
  all_ports_on: "ALL ON",
  c1_priority: "C1 PRIORITY",
  dual_c_fast: "DUAL C FAST",
  single_c1_max: "C1 MAX",
  low_power: "LOW POWER",
};

const INACTIVE_PROTOCOLS = new Set(["", "idle", "unknown", "none", "off", "null", "unavailable"]);
const IDLE_SCREEN_SUFFIXES = ["screen_off_when_idle", "screen_idle_off", "idle_screen_off", "screen_off", "auto_screen_off"];
const LOCK_ROT_SUFFIXES = ["lock_screen_orientation", "lock_screen_rotation", "screen_rotation_lock", "lock_rotation", "screen_rotation"];
const SCENE_SUFFIXES = ["scene_mode", "work_mode", "charging_mode", "mode"];
const MERGED_OUTPUT_SUFFIXES = ["c3_usb_a_merged_output", "c3_a1_merged_output", "merged_output"];

const CARD_CSS = `
  :host {
    display: block;
    --ct-bg: #0c1017;
    --ct-panel: #131922;
    --ct-panel-hover: #18202c;
    --ct-border: rgba(255, 255, 255, 0.08);
    --ct-text: #f1f5f9;
    --ct-muted: #8b98ab;
    --ct-cyan: #00d4ff;
  }

  @keyframes ct-breathe {
    0%, 100% {
      opacity: 0.78;
      transform: scaleY(0.98);
    }
    50% {
      opacity: 1;
      transform: scaleY(1.03);
    }
  }

  @keyframes ct-cell-pulse {
    0%, 100% {
      box-shadow: 0 0 10px rgba(var(--p-rgb), 0.18);
    }
    50% {
      box-shadow: 0 0 16px rgba(var(--p-rgb), 0.34);
    }
  }

  ha-card {
    display: block;
    background: radial-gradient(120% 80% at 50% 0%, rgba(0, 212, 255, 0.08) 0%, rgba(12, 16, 23, 0) 55%),
      linear-gradient(180deg, #10151f 0%, #0a0e14 100%);
    border: 1px solid var(--ct-border);
    border-radius: 22px;
    padding: 16px;
    color: var(--ct-text);
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.06);
    font-family: var(--ha-font-family-body, system-ui, -apple-system, sans-serif);
    overflow: hidden;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 14px;
  }

  .brand {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    flex-shrink: 0;
  }

  .brand-row {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .brand-logo {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-weight: 800;
    font-size: 13px;
    letter-spacing: 0.12em;
    color: #fff;
  }

  .brand-sub {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--ct-muted);
    text-transform: uppercase;
    white-space: nowrap;
  }

  .header-pills {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 9px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.08);
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.05em;
    color: #cbd5e1;
    font-variant-numeric: tabular-nums;
    font-family: inherit;
    line-height: 1.25;
  }

  .chip-click {
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
  }

  .chip-click:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.22);
    color: #fff;
  }

  .chip-click:active {
    transform: scale(0.95);
  }

  .enable-all-btn {
    display: none;
    cursor: pointer;
    color: #4ade80;
    border-color: rgba(74, 222, 128, 0.35);
    background: rgba(74, 222, 128, 0.1);
    transition: background 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
  }

  .enable-all-btn.is-visible {
    display: inline-flex;
  }

  .enable-all-btn:hover {
    background: rgba(74, 222, 128, 0.2);
    border-color: rgba(74, 222, 128, 0.6);
    color: #bbf7d0;
  }

  .lang-btn {
    cursor: pointer;
    color: var(--ct-cyan);
    border-color: rgba(0, 212, 255, 0.3);
    background: rgba(0, 212, 255, 0.08);
    transition: background 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
  }

  .lang-btn:hover {
    background: rgba(0, 212, 255, 0.18);
    border-color: rgba(0, 212, 255, 0.55);
  }

  .lang-btn:active {
    transform: scale(0.94);
  }

  .chip.bt-on .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--ct-cyan);
    box-shadow: 0 0 8px var(--ct-cyan);
  }

  .chip.bt-off {
    color: #f87171;
    border-color: rgba(248, 113, 113, 0.25);
    background: rgba(248, 113, 113, 0.08);
  }

  .chip.bt-off .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #f87171;
  }

  .charger-stage {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 8px 0 14px;
  }

  .charger-ambient {
    position: absolute;
    top: 12px;
    width: 220px;
    height: 220px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(0, 212, 255, 0.14) 0%, rgba(0, 212, 255, 0) 70%);
    filter: blur(18px);
    pointer-events: none;
    transition: opacity 0.35s ease, background 0.4s ease;
  }

  .charger-stage.is-high-load .charger-ambient {
    background: radial-gradient(circle, rgba(249, 115, 22, 0.18) 0%, rgba(249, 115, 22, 0) 70%);
  }

  .charger-stage.is-offline .charger-ambient {
    opacity: 0.15;
  }

  .charger-shell {
    position: relative;
    width: 100%;
    max-width: 196px;
    padding: 8px 8px 10px;
    border-radius: 26px;
    background: linear-gradient(145deg, #b8c0ca 0%, #6f7782 28%, #474e58 72%, #2c313a 100%);
    box-shadow:
      0 22px 36px rgba(0, 0, 0, 0.62),
      0 2px 6px rgba(0, 0, 0, 0.4),
      inset 0 1.5px 2px rgba(255, 255, 255, 0.65),
      inset 0 -2px 4px rgba(0, 0, 0, 0.55);
    transition: filter 0.35s ease, opacity 0.35s ease;
  }

  .charger-stage.is-offline .charger-shell {
    filter: grayscale(0.8);
    opacity: 0.72;
  }

  .charger-shell::before {
    content: "";
    position: absolute;
    inset: 3px;
    border-radius: 23px;
    border: 1px solid rgba(0, 212, 255, 0.22);
    pointer-events: none;
  }

  .charger-bezel {
    position: relative;
    border-radius: 20px;
    padding: 11px 8px 15px;
    background: linear-gradient(165deg, #161920 0%, #07080b 55%, #0e1117 100%);
    box-shadow:
      inset 0 0 0 1.5px rgba(255, 255, 255, 0.08),
      inset 0 8px 18px rgba(255, 255, 255, 0.04),
      0 2px 6px rgba(0, 0, 0, 0.7);
    overflow: hidden;
  }

  .charger-bezel::after {
    content: "";
    position: absolute;
    top: -40%;
    left: -30%;
    width: 140%;
    height: 65%;
    background: linear-gradient(165deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0) 65%);
    transform: rotate(-10deg);
    pointer-events: none;
  }

  .tft-screen {
    position: relative;
    z-index: 1;
    background: #040609;
    border-radius: 11px;
    padding: 9px 7px 7px;
    border: 1px solid rgba(255, 255, 255, 0.07);
    box-shadow: inset 0 0 14px rgba(0, 0, 0, 0.9);
    min-height: 168px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .tft-page {
    display: none;
    flex-direction: column;
    flex: 1;
  }

  .tft-page.is-active {
    display: flex;
  }

  .tft-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 8px;
    padding: 0 2px;
  }

  .tft-total-wrap {
    display: flex;
    align-items: baseline;
    gap: 4px;
    cursor: pointer;
    border-radius: 6px;
    padding: 1px 3px;
    margin: -1px -3px;
    transition: background 0.15s ease;
  }

  .tft-total-wrap:hover {
    background: rgba(255, 255, 255, 0.07);
  }

  .tft-total-val {
    font-size: 27px;
    line-height: 0.95;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: #ffffff;
    font-variant-numeric: tabular-nums;
    text-shadow: 0 0 18px rgba(255, 255, 255, 0.12);
  }

  .tft-total-unit {
    font-size: 11.5px;
    font-weight: 700;
    color: #94a3b8;
  }

  .tft-right-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 3px;
    padding-top: 2px;
  }

  .bt-icon {
    width: 14px;
    height: 14px;
    color: var(--ct-cyan);
    filter: drop-shadow(0 0 5px rgba(0, 212, 255, 0.65));
    transition: color 0.25s ease, filter 0.25s ease;
  }

  .charger-stage.is-offline .bt-icon {
    color: #ef4444;
    filter: none;
  }

  .tft-model-tag {
    font-size: 8px;
    font-weight: 700;
    letter-spacing: 0.07em;
    color: #94a3b8;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 5px;
    padding: 1.5px 5px;
    cursor: pointer;
    font-family: inherit;
    line-height: 1.25;
    transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  }

  .tft-model-tag:hover {
    background: rgba(0, 212, 255, 0.16);
    border-color: rgba(0, 212, 255, 0.45);
    color: #fff;
  }

  .tft-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 5px;
  }

  .tft-grid.is-merged-c3-a .tft-cell[data-port="usb_a"] {
    display: none;
  }

  .tft-grid.is-merged-c3-a .tft-cell[data-port="c3"] {
    grid-column: 1 / -1;
  }

  .tft-cell {
    position: relative;
    border-radius: 7px;
    overflow: hidden;
    background: rgba(255, 255, 255, 0.045);
    border: 1px solid rgba(255, 255, 255, 0.08);
    cursor: pointer;
    transition: transform 0.12s ease, filter 0.22s ease, opacity 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
  }

  .tft-cell:hover {
    border-color: rgba(var(--p-rgb), 0.7);
  }

  .tft-cell:active {
    transform: scale(0.96);
  }

  .tft-cell.is-active {
    background: rgba(var(--p-rgb), 0.14);
    border-color: rgba(var(--p-rgb), 0.78);
    animation: ct-cell-pulse 2.4s ease-in-out infinite;
  }

  .tft-cell.is-off {
    filter: grayscale(1);
    opacity: 0.34;
    background: rgba(255, 255, 255, 0.02);
    border-color: rgba(255, 255, 255, 0.05);
    box-shadow: none;
    animation: none;
  }

  .tft-cell-head {
    background: var(--p-color);
    color: #090d14;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-align: center;
    padding: 1.5px 4px;
    line-height: 1.25;
  }

  .tft-cell.is-off .tft-cell-head {
    background: #3b4252;
    color: #94a3b8;
  }

  .tft-cell-body {
    padding: 3.5px 4px 4px;
    display: flex;
    flex-direction: column;
    gap: 2.5px;
  }

  .tft-cell-power-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 2px;
  }

  .tft-cell-w {
    font-size: 13px;
    font-weight: 800;
    line-height: 1.05;
    color: #ffffff;
    font-variant-numeric: tabular-nums;
  }

  .tft-cell.is-off .tft-cell-w {
    font-size: 11px;
    color: #94a3b8;
    letter-spacing: 0.04em;
  }

  .tft-cell-u {
    font-size: 9px;
    font-weight: 700;
    color: #94a3b8;
  }

  .tft-bar-track {
    width: 100%;
    height: 3px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.1);
    overflow: hidden;
  }

  .tft-bar-fill {
    height: 100%;
    width: 0%;
    border-radius: 999px;
    background: var(--p-color);
    transition: width 0.35s ease;
  }

  .tft-cell-va {
    display: flex;
    justify-content: space-between;
    font-size: 8.3px;
    font-weight: 600;
    color: #cbd5e1;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
  }

  /* TFT Page 1: Total Output Starburst */
  .tft-p1 {
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 6px;
    background: radial-gradient(circle at 50% 45%, rgba(0, 212, 255, 0.15) 0%, rgba(4, 6, 9, 0) 70%);
    border-radius: 8px;
    padding: 6px 4px;
    cursor: pointer;
  }

  .tft-p1-big {
    font-size: 32px;
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.03em;
    color: #fff;
    font-variant-numeric: tabular-nums;
    text-shadow: 0 0 22px rgba(0, 212, 255, 0.35);
  }

  .tft-p1-unit {
    font-size: 12px;
    font-weight: 700;
    color: #94a3b8;
    margin-top: -2px;
  }

  .tft-p1-sub {
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.1em;
    color: var(--ct-cyan);
    margin-top: 2px;
  }

  .tft-p1-foot {
    font-size: 9.5px;
    font-weight: 700;
    color: #94a3b8;
    font-variant-numeric: tabular-nums;
  }

  /* TFT Page 2: Charger Hardware Quick Settings */
  .tft-p2 {
    justify-content: space-between;
    gap: 5px;
  }

  .tft-p2-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.08em;
    color: var(--ct-cyan);
    padding: 0 2px 2px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  .tft-hw-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 6px 7px;
    border-radius: 7px;
    border: 1px solid rgba(255, 255, 255, 0.09);
    background: rgba(255, 255, 255, 0.04);
    color: #cbd5e1;
    font-size: 9.5px;
    font-weight: 700;
    font-family: inherit;
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease;
  }

  .tft-hw-btn:hover {
    background: rgba(0, 212, 255, 0.12);
    border-color: rgba(0, 212, 255, 0.35);
    color: #fff;
  }

  .tft-hw-state {
    font-size: 8.5px;
    font-weight: 800;
    padding: 1.5px 5px;
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.08);
    color: #94a3b8;
  }

  .tft-hw-btn.is-on .tft-hw-state {
    background: rgba(0, 212, 255, 0.2);
    color: var(--ct-cyan);
  }

  /* Page indicator dots inside TFT */
  .tft-dots {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    margin-top: 6px;
  }

  .tft-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    border: none;
    padding: 0;
    cursor: pointer;
    transition: background 0.2s ease, transform 0.2s ease;
  }

  .tft-dot.is-active {
    background: var(--ct-cyan);
    transform: scale(1.25);
    box-shadow: 0 0 6px var(--ct-cyan);
  }

  /* Interactive Dual-Bar LED Button */
  .led-pill-wrap {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: center;
    margin-top: 18px;
    margin-bottom: 5px;
  }

  .led-pill {
    width: 21px;
    height: 50px;
    border-radius: 11px;
    background: linear-gradient(180deg, #06070a 0%, #151922 100%);
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.85), 0 1px 0 rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 0;
    cursor: pointer;
    transition: transform 0.12s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  }

  .led-pill:hover {
    border-color: rgba(0, 212, 255, 0.5);
    box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.85), 0 0 12px rgba(0, 212, 255, 0.25);
  }

  .led-pill:active {
    transform: scale(0.93);
  }

  .led-bar {
    width: 3px;
    height: 22px;
    border-radius: 3px;
    background: linear-gradient(180deg, #7ef2ff 0%, #00c4ff 55%, #0077ff 100%);
    box-shadow: 0 0 8px rgba(0, 212, 255, 0.9), 0 0 16px rgba(0, 180, 255, 0.45);
    transition: opacity 0.3s ease, filter 0.3s ease, background 0.4s ease, box-shadow 0.4s ease;
  }

  .charger-stage.is-charging .led-bar {
    animation: ct-breathe 2.4s ease-in-out infinite;
  }

  .charger-stage.is-high-load .led-bar {
    background: linear-gradient(180deg, #fed7aa 0%, #f97316 60%, #ea580c 100%);
    box-shadow: 0 0 8px rgba(249, 115, 22, 0.95), 0 0 16px rgba(249, 115, 22, 0.5);
  }

  .charger-stage.is-offline .led-bar {
    opacity: 0.18;
    filter: grayscale(1);
    box-shadow: none;
    animation: none;
  }

  .port-bay {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    margin-top: 8px;
    padding: 6px 8px;
    border-radius: 14px;
    background: #141820;
    border: 1px solid rgba(255, 255, 255, 0.06);
    box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.65);
  }

  .port-slot {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    cursor: pointer;
    padding: 2px 3px;
    border-radius: 6px;
    transition: opacity 0.2s ease, transform 0.12s ease;
  }

  .port-slot:active {
    transform: scale(0.92);
  }

  .port-slot.is-off {
    opacity: 0.28;
    filter: grayscale(1);
  }

  .slot-shape-c {
    width: 15px;
    height: 6.5px;
    border-radius: 4px;
    background: #06080c;
    border: 1px solid rgba(255, 255, 255, 0.22);
    box-shadow: inset 0 1px 2px #000;
  }

  .slot-shape-a {
    width: 20px;
    height: 7.5px;
    border-radius: 2px;
    background: #06080c;
    border: 1px solid rgba(255, 255, 255, 0.22);
    box-shadow: inset 0 1px 2px #000;
    position: relative;
  }

  .slot-shape-a::after {
    content: "";
    position: absolute;
    left: 3px;
    right: 3px;
    top: 2px;
    height: 2px;
    background: rgba(250, 204, 21, 0.55);
  }

  .port-slot.is-off .slot-shape-a::after {
    background: #475569;
  }

  .slot-dot {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: #64748b;
    transition: background 0.2s ease, box-shadow 0.2s ease;
  }

  .port-slot.is-active .slot-dot {
    background: var(--p-color);
    box-shadow: 0 0 6px var(--p-color);
  }

  .port-slot.is-idle .slot-dot {
    background: #94a3b8;
  }

  .slot-lbl {
    font-size: 8.5px;
    font-weight: 700;
    color: var(--ct-muted);
    letter-spacing: 0.04em;
  }

  /* Lower 2x2 Port Cards */
  .ports-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .port-card {
    position: relative;
    border-radius: 16px;
    padding: 11px 12px 10px;
    background: var(--ct-panel);
    border: 1px solid var(--ct-border);
    cursor: pointer;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 7px;
    transition:
      transform 0.14s ease,
      background 0.2s ease,
      border-color 0.22s ease,
      box-shadow 0.22s ease,
      filter 0.25s ease,
      opacity 0.25s ease;
  }

  .port-card:hover {
    background: var(--ct-panel-hover);
    border-color: rgba(255, 255, 255, 0.16);
  }

  .port-card:active {
    transform: scale(0.985);
  }

  .port-card.is-active {
    background: linear-gradient(155deg, rgba(var(--p-rgb), 0.13) 0%, rgba(19, 25, 34, 0.96) 68%);
    border-color: rgba(var(--p-rgb), 0.55);
    box-shadow: 0 8px 20px rgba(var(--p-rgb), 0.12);
  }

  .port-card.is-merged {
    border-color: rgba(var(--p-rgb), 0.45);
  }

  .port-card.is-off {
    background: #0d1118;
    border-color: rgba(255, 255, 255, 0.04);
    filter: grayscale(0.95);
    opacity: 0.48;
    box-shadow: none;
  }

  .port-card.is-selected {
    outline: 1.5px solid var(--ct-cyan);
    outline-offset: 1px;
  }

  .pc-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .pc-name-wrap {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  .pc-accent {
    width: 4px;
    height: 14px;
    border-radius: 4px;
    background: var(--p-color);
    flex-shrink: 0;
  }

  .port-card.is-off .pc-accent {
    background: #475569;
  }

  .pc-name {
    font-size: 13px;
    font-weight: 800;
    color: #f8fafc;
    letter-spacing: 0.02em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .pc-actions {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;
  }

  .state-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 8px;
    border-radius: 999px;
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    font-family: inherit;
    cursor: pointer;
    transition: transform 0.1s ease, filter 0.15s ease, background 0.15s ease;
  }

  .state-pill:hover {
    filter: brightness(1.18);
  }

  .state-pill:active {
    transform: scale(0.92);
  }

  .state-pill.is-active {
    background: rgba(var(--p-rgb), 0.22);
    color: var(--p-color);
    border: 1px solid rgba(var(--p-rgb), 0.5);
  }

  .state-pill.is-on {
    background: rgba(148, 163, 184, 0.16);
    color: #e2e8f0;
    border: 1px solid rgba(148, 163, 184, 0.3);
  }

  .state-pill.is-off {
    background: rgba(255, 255, 255, 0.06);
    color: #94a3b8;
    border: 1px solid rgba(255, 255, 255, 0.12);
  }

  .gear-btn {
    width: 24px;
    height: 24px;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    background: rgba(255, 255, 255, 0.04);
    color: var(--ct-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  }

  .gear-btn:hover {
    background: rgba(0, 212, 255, 0.14);
    border-color: rgba(0, 212, 255, 0.4);
    color: #fff;
  }

  .pc-mid {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px;
  }

  .pc-power {
    font-size: 22px;
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.02em;
    color: #fff;
    font-variant-numeric: tabular-nums;
  }

  .pc-power-unit {
    font-size: 12px;
    font-weight: 700;
    color: var(--ct-muted);
    margin-left: 2px;
  }

  .pc-proto {
    padding: 2px 7px;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.04em;
    background: rgba(255, 255, 255, 0.06);
    color: #cbd5e1;
    white-space: nowrap;
  }

  .port-card.is-active .pc-proto {
    background: rgba(var(--p-rgb), 0.16);
    color: #f8fafc;
  }

  .pc-bot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    font-size: 11px;
    font-weight: 600;
    color: var(--ct-muted);
    font-variant-numeric: tabular-nums;
  }

  .pc-link {
    border-radius: 5px;
    padding: 1px 3px;
    margin: -1px -3px;
    transition: background 0.15s ease, color 0.15s ease;
  }

  .pc-link:hover {
    background: rgba(255, 255, 255, 0.08);
    color: #e2e8f0;
  }

  .pc-sess.is-last {
    opacity: 0.75;
  }

  .pc-meta-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: -2px;
  }

  .mini-tag {
    padding: 1px 6px;
    border-radius: 5px;
    background: rgba(0, 212, 255, 0.1);
    border: 1px solid rgba(0, 212, 255, 0.25);
    color: #7dd3fc;
    font-size: 9.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .pc-bar-track {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2.5px;
    background: rgba(255, 255, 255, 0.04);
  }

  .pc-bar-fill {
    height: 100%;
    width: 0%;
    background: linear-gradient(90deg, rgba(var(--p-rgb), 0.55) 0%, var(--p-color) 100%);
    transition: width 0.35s ease;
  }

  /* Inline Port Settings Drawer */
  .drawer {
    margin-top: 12px;
    padding: 13px;
    border-radius: 16px;
    background: rgba(18, 24, 34, 0.96);
    border: 1px solid rgba(0, 212, 255, 0.28);
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45);
    display: none;
    flex-direction: column;
    gap: 10px;
  }

  .drawer.is-open {
    display: flex;
  }

  .drawer-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .drawer-title {
    font-size: 13px;
    font-weight: 800;
    color: #fff;
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .drawer-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .btn-sm {
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: rgba(255, 255, 255, 0.05);
    color: #e2e8f0;
    border-radius: 8px;
    padding: 4px 9px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s ease, border-color 0.15s ease;
  }

  .btn-sm:hover {
    background: rgba(0, 212, 255, 0.16);
    border-color: rgba(0, 212, 255, 0.45);
    color: #fff;
  }

  .btn-sm.is-active {
    background: rgba(0, 212, 255, 0.22);
    border-color: var(--ct-cyan);
    color: #fff;
  }

  .drawer-rows {
    display: grid;
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .ctrl-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    padding: 8px 10px;
    border-radius: 11px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.06);
  }

  .ctrl-label {
    font-size: 11.5px;
    font-weight: 700;
    color: #cbd5e1;
  }

  .ctrl-right {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-wrap: wrap;
  }

  .ctrl-input {
    width: 64px;
    padding: 4px 6px;
    border-radius: 7px;
    border: 1px solid rgba(255, 255, 255, 0.15);
    background: #090d14;
    color: #fff;
    font-size: 12px;
    font-weight: 700;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .ctrl-input:focus {
    outline: none;
    border-color: var(--ct-cyan);
  }

  /* Horizontal Charger Mode */
  .charger-stage.is-horizontal {
    padding: 4px 0 12px;
  }

  .charger-stage.is-horizontal .charger-ambient {
    width: 300px;
    height: 160px;
    top: 6px;
  }

  .charger-stage.is-horizontal .charger-shell {
    max-width: 100%;
    display: flex;
    flex-direction: row;
    align-items: stretch;
    gap: 8px;
    padding: 8px;
  }

  .charger-stage.is-horizontal .charger-bezel {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: row;
    align-items: stretch;
    gap: 10px;
    padding: 9px 10px;
  }

  .charger-stage.is-horizontal .tft-screen {
    flex: 1;
    min-width: 0;
    min-height: 152px;
  }

  .charger-stage.is-horizontal .led-pill-wrap {
    margin: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .charger-stage.is-horizontal .led-pill {
    width: 44px;
    height: 22px;
    flex-direction: column;
    gap: 4px;
  }

  .charger-stage.is-horizontal .led-bar {
    width: 22px;
    height: 3px;
  }

  .charger-stage.is-horizontal .port-bay {
    flex-direction: column;
    justify-content: space-around;
    margin-top: 0;
    padding: 6px 7px;
    flex-shrink: 0;
    gap: 5px;
  }

  @media (max-width: 420px) {
    .charger-stage.is-horizontal .charger-bezel {
      gap: 6px;
      padding: 8px;
    }
    .charger-stage.is-horizontal .led-pill {
      width: 34px;
      height: 20px;
    }
    .charger-stage.is-horizontal .led-bar {
      width: 18px;
    }
  }

  /* Frameless Charger Mode (show_shell: false) */
  .charger-stage.is-frameless {
    padding: 2px 0 12px;
  }

  .charger-stage.is-frameless .charger-ambient,
  .charger-stage.is-frameless .led-pill-wrap,
  .charger-stage.is-frameless .charger-shell::before,
  .charger-stage.is-frameless .charger-bezel::after {
    display: none;
  }

  .charger-stage.is-frameless .charger-shell,
  .charger-stage.is-frameless .charger-bezel,
  :host([data-theme="light"]) .charger-stage.is-frameless .charger-shell {
    max-width: 100%;
    width: 100%;
    background: transparent;
    border: none;
    box-shadow: none;
    padding: 0;
    border-radius: 0;
  }

  .charger-stage.is-frameless .tft-screen {
    width: 100%;
    min-height: 156px;
  }

  .charger-stage.is-frameless.is-horizontal .port-bay {
    margin-top: 0;
  }

  .charger-stage.is-frameless:not(.is-horizontal) .port-bay {
    margin-top: 8px;
  }

  /* List Ports Layout */
  .ports-grid.is-list {
    grid-template-columns: 1fr;
    gap: 7px;
  }

  .ports-grid.is-list .port-card {
    padding: 9px 12px 10px;
    gap: 5px;
  }

  .ports-grid.is-list .pc-power {
    font-size: 19px;
  }

  @media (max-width: 480px) {
    ha-card {
      padding: 12px;
    }
    .brand-sub {
      font-size: 9.5px;
      letter-spacing: 0.05em;
    }
    .ports-grid {
      gap: 8px;
    }
    .port-card {
      padding: 9px 9px 8px;
    }
    .pc-top {
      gap: 4px;
    }
    .pc-name-wrap {
      gap: 4px;
    }
    .pc-name {
      font-size: 11.5px;
    }
    .pc-actions {
      gap: 4px;
    }
    .state-pill {
      padding: 2.5px 6px;
      font-size: 8.5px;
      gap: 3px;
    }
    .gear-btn {
      width: 22px;
      height: 22px;
    }
    .pc-power {
      font-size: 19px;
    }
  }

  /* Automatic / Explicit Light Theme */
  :host([data-theme="light"]) {
    --ct-bg: #f8fafc;
    --ct-panel: #f1f5f9;
    --ct-panel-hover: #e2e8f0;
    --ct-border: rgba(15, 23, 42, 0.09);
    --ct-text: #0f172a;
    --ct-muted: #64748b;
    --ct-cyan: #0284c7;
  }

  :host([data-theme="light"]) ha-card {
    background: radial-gradient(120% 80% at 50% 0%, rgba(2, 132, 199, 0.08) 0%, rgba(255, 255, 255, 0) 55%),
      linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
    border-color: rgba(15, 23, 42, 0.09);
    box-shadow: 0 14px 30px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9);
  }

  :host([data-theme="light"]) .brand-logo,
  :host([data-theme="light"]) .pc-name,
  :host([data-theme="light"]) .pc-power,
  :host([data-theme="light"]) .drawer-title {
    color: #0f172a;
  }

  :host([data-theme="light"]) .chip {
    background: rgba(15, 23, 42, 0.045);
    border-color: rgba(15, 23, 42, 0.1);
    color: #334155;
  }

  :host([data-theme="light"]) .chip-click:hover {
    background: rgba(15, 23, 42, 0.09);
    border-color: rgba(15, 23, 42, 0.22);
    color: #0f172a;
  }

  :host([data-theme="light"]) .lang-btn {
    color: #0284c7;
    background: rgba(2, 132, 199, 0.08);
    border-color: rgba(2, 132, 199, 0.28);
  }

  :host([data-theme="light"]) .lang-btn:hover {
    background: rgba(2, 132, 199, 0.16);
  }

  :host([data-theme="light"]) .enable-all-btn {
    color: #15803d;
    background: rgba(22, 163, 74, 0.1);
    border-color: rgba(22, 163, 74, 0.35);
  }

  :host([data-theme="light"]) .enable-all-btn:hover {
    background: rgba(22, 163, 74, 0.18);
    color: #166534;
  }

  :host([data-theme="light"]) .chip.bt-off {
    color: #dc2626;
    background: rgba(239, 68, 68, 0.08);
    border-color: rgba(239, 68, 68, 0.25);
  }

  :host([data-theme="light"]) .charger-shell {
    box-shadow:
      0 20px 32px rgba(15, 23, 42, 0.22),
      0 4px 10px rgba(15, 23, 42, 0.12),
      inset 0 1.5px 2px rgba(255, 255, 255, 0.78),
      inset 0 -2px 4px rgba(0, 0, 0, 0.45);
  }

  :host([data-theme="light"]) .port-card {
    background: #f8fafc;
    border-color: rgba(15, 23, 42, 0.08);
  }

  :host([data-theme="light"]) .port-card:hover {
    background: #f1f5f9;
    border-color: rgba(15, 23, 42, 0.16);
  }

  :host([data-theme="light"]) .port-card.is-active {
    background: linear-gradient(155deg, rgba(var(--p-rgb), 0.12) 0%, #ffffff 72%);
    border-color: rgba(var(--p-rgb), 0.55);
    box-shadow: 0 8px 20px rgba(var(--p-rgb), 0.12);
  }

  :host([data-theme="light"]) .port-card.is-off {
    background: #e2e8f0;
    border-color: rgba(15, 23, 42, 0.06);
    opacity: 0.58;
  }

  :host([data-theme="light"]) .state-pill.is-on {
    background: rgba(100, 116, 139, 0.12);
    color: #334155;
    border-color: rgba(100, 116, 139, 0.28);
  }

  :host([data-theme="light"]) .state-pill.is-off {
    background: rgba(15, 23, 42, 0.06);
    color: #475569;
    border-color: rgba(15, 23, 42, 0.12);
  }

  :host([data-theme="light"]) .gear-btn {
    background: rgba(15, 23, 42, 0.04);
    border-color: rgba(15, 23, 42, 0.1);
    color: #64748b;
  }

  :host([data-theme="light"]) .gear-btn:hover {
    background: rgba(2, 132, 199, 0.12);
    border-color: rgba(2, 132, 199, 0.35);
    color: #0284c7;
  }

  :host([data-theme="light"]) .pc-proto {
    background: rgba(15, 23, 42, 0.06);
    color: #334155;
  }

  :host([data-theme="light"]) .port-card.is-active .pc-proto {
    background: rgba(var(--p-rgb), 0.16);
    color: #0f172a;
  }

  :host([data-theme="light"]) .pc-link:hover {
    background: rgba(15, 23, 42, 0.07);
    color: #0f172a;
  }

  :host([data-theme="light"]) .pc-bar-track {
    background: rgba(15, 23, 42, 0.06);
  }

  :host([data-theme="light"]) .mini-tag {
    background: rgba(2, 132, 199, 0.1);
    border-color: rgba(2, 132, 199, 0.25);
    color: #0369a1;
  }

  :host([data-theme="light"]) .drawer {
    background: #ffffff;
    border-color: rgba(2, 132, 199, 0.35);
    box-shadow: 0 12px 26px rgba(15, 23, 42, 0.12);
  }

  :host([data-theme="light"]) .ctrl-row {
    background: #f8fafc;
    border-color: rgba(15, 23, 42, 0.07);
  }

  :host([data-theme="light"]) .ctrl-label {
    color: #334155;
  }

  :host([data-theme="light"]) .ctrl-input {
    background: #ffffff;
    border-color: rgba(15, 23, 42, 0.18);
    color: #0f172a;
  }

  :host([data-theme="light"]) .btn-sm {
    background: #ffffff;
    border-color: rgba(15, 23, 42, 0.14);
    color: #334155;
  }

  :host([data-theme="light"]) .btn-sm:hover {
    background: rgba(2, 132, 199, 0.1);
    border-color: rgba(2, 132, 199, 0.45);
    color: #0284c7;
  }

  :host([data-theme="light"]) .btn-sm.is-active {
    background: rgba(2, 132, 199, 0.16);
    border-color: #0284c7;
    color: #0369a1;
  }

  .is-hidden {
    display: none !important;
  }
`;

const EDITOR_CSS = `
  .editor-wrap {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 6px 2px;
    color: var(--primary-text-color, #f1f5f9);
    font-family: var(--ha-font-family-body, system-ui, -apple-system, sans-serif);
  }

  .checks-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 10px;
    background: var(--secondary-background-color, rgba(255, 255, 255, 0.04));
  }

  .check-row {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
  }

  .check-row input[type="checkbox"] {
    width: 16px;
    height: 16px;
    accent-color: var(--primary-color, #03a9f4);
    cursor: pointer;
    margin: 0;
  }

  .fields-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 10px;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 12px;
    color: var(--secondary-text-color, #8b98ab);
  }

  .field input,
  .field select {
    padding: 7px 9px;
    border-radius: 8px;
    border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.14));
    background: var(--card-background-color, #131922);
    color: var(--primary-text-color, #f1f5f9);
    font-size: 13px;
    font-family: inherit;
  }
`;

class CuktechChargerCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._rendered = false;
  }

  set hass(hass) {
    this._hass = hass;
  }

  setConfig(config) {
    this._config = {
      show_header: true,
      show_active: true,
      show_kwh: true,
      show_lang: true,
      show_charger: true,
      show_shell: true,
      show_port_bay: true,
      show_ports: true,
      orientation: "vertical",
      ports_layout: "grid",
      theme: "auto",
      ...(config || {}),
    };
    if (!this._rendered) {
      this._render();
    } else {
      this._syncValues();
    }
  }

  _t(key) {
    const lang = LANG_ORDER.includes(this._config.language) ? this._config.language : "ru";
    const dict = I18N[lang] || I18N.ru;
    return dict[key] || I18N.en[key] || key;
  }

  _render() {
    this._rendered = true;
    this.shadowRoot.innerHTML = `
      <style>${EDITOR_CSS}</style>
      <div class="editor-wrap">
        <div class="checks-group">
          <label class="check-row">
            <input type="checkbox" id="ed-show-header" />
            <span id="ed-lbl-header">${this._t("cfgShowHeader")}</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="ed-show-active" />
            <span id="ed-lbl-active">${this._t("cfgShowActive")}</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="ed-show-kwh" />
            <span id="ed-lbl-kwh">${this._t("cfgShowKwh")}</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="ed-show-lang" />
            <span id="ed-lbl-lang">${this._t("cfgShowLang")}</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="ed-show-charger" />
            <span id="ed-lbl-charger">${this._t("cfgShowCharger")}</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="ed-show-shell" />
            <span id="ed-lbl-shell">${this._t("cfgShowShell")}</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="ed-show-port-bay" />
            <span id="ed-lbl-port-bay">${this._t("cfgShowPortBay")}</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="ed-show-ports" />
            <span id="ed-lbl-ports">${this._t("cfgShowPorts")}</span>
          </label>
        </div>

        <div class="fields-grid">
          <label class="field">
            <span id="ed-lbl-orientation">${this._t("cfgOrientation")}</span>
            <select id="ed-orientation">
              <option value="vertical">${this._t("cfgOrientVertical")}</option>
              <option value="horizontal">${this._t("cfgOrientHorizontal")}</option>
            </select>
          </label>
          <label class="field">
            <span id="ed-lbl-ports-layout">${this._t("cfgPortsLayout")}</span>
            <select id="ed-ports-layout">
              <option value="grid">${this._t("cfgLayoutGrid")}</option>
              <option value="list">${this._t("cfgLayoutList")}</option>
            </select>
          </label>
          <label class="field">
            <span id="ed-lbl-prefix">${this._t("cfgPrefix")}</span>
            <input type="text" id="ed-prefix" placeholder="auto" />
          </label>
          <label class="field">
            <span id="ed-lbl-title">${this._t("cfgTitle")}</span>
            <input type="text" id="ed-title" placeholder="10 ULTRA · 120W GaN" />
          </label>
          <label class="field">
            <span id="ed-lbl-theme">${this._t("cfgTheme")}</span>
            <select id="ed-theme">
              <option value="auto">${this._t("cfgAuto")}</option>
              <option value="dark">${this._t("cfgThemeDark")}</option>
              <option value="light">${this._t("cfgThemeLight")}</option>
            </select>
          </label>
          <label class="field">
            <span id="ed-lbl-language">${this._t("cfgLanguage")}</span>
            <select id="ed-language">
              <option value="">${this._t("cfgAuto")}</option>
              <option value="ru">ru</option>
              <option value="en">en</option>
              <option value="uk">uk</option>
            </select>
          </label>
        </div>
      </div>
    `;

    const emitUpdate = (mutator) => {
      const next = { ...this._config };
      mutator(next);
      this._config = next;
      this._syncValues();
      this.dispatchEvent(
        new CustomEvent("config-changed", {
          bubbles: true,
          composed: true,
          detail: { config: next },
        })
      );
    };

    this.shadowRoot.getElementById("ed-show-header")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.show_header = Boolean(e.target.checked);
      });
    });

    this.shadowRoot.getElementById("ed-show-active")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.show_active = Boolean(e.target.checked);
      });
    });

    this.shadowRoot.getElementById("ed-show-kwh")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.show_kwh = Boolean(e.target.checked);
      });
    });

    this.shadowRoot.getElementById("ed-show-lang")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.show_lang = Boolean(e.target.checked);
      });
    });

    this.shadowRoot.getElementById("ed-show-charger")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.show_charger = Boolean(e.target.checked);
      });
    });

    this.shadowRoot.getElementById("ed-show-shell")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.show_shell = Boolean(e.target.checked);
      });
    });

    this.shadowRoot.getElementById("ed-show-port-bay")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.show_port_bay = Boolean(e.target.checked);
      });
    });

    this.shadowRoot.getElementById("ed-show-ports")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.show_ports = Boolean(e.target.checked);
      });
    });

    this.shadowRoot.getElementById("ed-orientation")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.orientation = e.target.value;
      });
    });

    this.shadowRoot.getElementById("ed-ports-layout")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.ports_layout = e.target.value;
      });
    });

    this.shadowRoot.getElementById("ed-prefix")?.addEventListener("input", (e) => {
      const val = e.target.value.trim();
      emitUpdate((cfg) => {
        if (val) cfg.prefix = val;
        else delete cfg.prefix;
      });
    });

    this.shadowRoot.getElementById("ed-title")?.addEventListener("input", (e) => {
      const val = e.target.value;
      emitUpdate((cfg) => {
        if (val) cfg.title = val;
        else delete cfg.title;
      });
    });

    this.shadowRoot.getElementById("ed-theme")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.theme = e.target.value;
      });
    });

    this.shadowRoot.getElementById("ed-language")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        if (e.target.value) cfg.language = e.target.value;
        else delete cfg.language;
      });
    });

    this._syncValues();
  }

  _syncValues() {
    const root = this.shadowRoot;
    const hEl = root.getElementById("ed-show-header");
    const aEl = root.getElementById("ed-show-active");
    const kEl = root.getElementById("ed-show-kwh");
    const lEl = root.getElementById("ed-show-lang");
    const cEl = root.getElementById("ed-show-charger");
    const sEl = root.getElementById("ed-show-shell");
    const pbEl = root.getElementById("ed-show-port-bay");
    const pEl = root.getElementById("ed-show-ports");
    if (hEl) hEl.checked = this._config.show_header !== false;
    if (aEl) aEl.checked = this._config.show_active !== false;
    if (kEl) kEl.checked = this._config.show_kwh !== false;
    if (lEl) lEl.checked = this._config.show_lang !== false;
    if (cEl) cEl.checked = this._config.show_charger !== false;
    if (sEl) sEl.checked = this._config.show_shell !== false;
    if (pbEl) pbEl.checked = this._config.show_port_bay !== false;
    if (pEl) pEl.checked = this._config.show_ports !== false;

    const textMap = {
      "ed-lbl-header": "cfgShowHeader",
      "ed-lbl-active": "cfgShowActive",
      "ed-lbl-kwh": "cfgShowKwh",
      "ed-lbl-lang": "cfgShowLang",
      "ed-lbl-charger": "cfgShowCharger",
      "ed-lbl-shell": "cfgShowShell",
      "ed-lbl-port-bay": "cfgShowPortBay",
      "ed-lbl-ports": "cfgShowPorts",
      "ed-lbl-orientation": "cfgOrientation",
      "ed-lbl-ports-layout": "cfgPortsLayout",
      "ed-lbl-prefix": "cfgPrefix",
      "ed-lbl-title": "cfgTitle",
      "ed-lbl-theme": "cfgTheme",
      "ed-lbl-language": "cfgLanguage",
    };
    for (const [id, key] of Object.entries(textMap)) {
      const el = root.getElementById(id);
      if (el) el.textContent = this._t(key);
    }

    const orientEl = root.getElementById("ed-orientation");
    if (orientEl) {
      if (orientEl.options[0]) orientEl.options[0].textContent = this._t("cfgOrientVertical");
      if (orientEl.options[1]) orientEl.options[1].textContent = this._t("cfgOrientHorizontal");
      orientEl.value = this._config.orientation === "horizontal" ? "horizontal" : "vertical";
    }

    const layoutEl = root.getElementById("ed-ports-layout");
    if (layoutEl) {
      if (layoutEl.options[0]) layoutEl.options[0].textContent = this._t("cfgLayoutGrid");
      if (layoutEl.options[1]) layoutEl.options[1].textContent = this._t("cfgLayoutList");
      layoutEl.value = this._config.ports_layout === "list" ? "list" : "grid";
    }

    const preEl = root.getElementById("ed-prefix");
    const titEl = root.getElementById("ed-title");
    const thmEl = root.getElementById("ed-theme");
    const lngEl = root.getElementById("ed-language");
    if (preEl && root.activeElement !== preEl) preEl.value = this._config.prefix || this._config.device_prefix || "";
    if (titEl && root.activeElement !== titEl) titEl.value = this._config.title || "";
    if (thmEl) {
      if (thmEl.options[0]) thmEl.options[0].textContent = this._t("cfgAuto");
      if (thmEl.options[1]) thmEl.options[1].textContent = this._t("cfgThemeDark");
      if (thmEl.options[2]) thmEl.options[2].textContent = this._t("cfgThemeLight");
      thmEl.value = this._config.theme || "auto";
    }
    if (lngEl) {
      if (lngEl.options[0]) lngEl.options[0].textContent = this._t("cfgAuto");
      lngEl.value = this._config.language || "";
    }
  }
}

if (!customElements.get(EDITOR_TAG)) {
  customElements.define(EDITOR_TAG, CuktechChargerCardEditor);
}

class CuktechChargerCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._selectedPort = null;
    this._drawerBaseW = null;
    this._tftPage = 0;
    this._lastSig = null;
    this._built = false;
    this._lang = this._loadLang();
  }

  _loadLang() {
    try {
      const saved = window.localStorage?.getItem(LANG_STORAGE_KEY);
      if (saved && I18N[saved]) return saved;
    } catch (_) {
      // ignore storage errors
    }
    return "en";
  }

  _cycleLang() {
    const idx = LANG_ORDER.indexOf(this._lang);
    const next = LANG_ORDER[(idx + 1) % LANG_ORDER.length];
    this._lang = next;
    try {
      window.localStorage?.setItem(LANG_STORAGE_KEY, next);
    } catch (_) {
      // ignore storage errors
    }
    this._lastSig = null;
    this._render();
  }

  _setTftPage(page) {
    this._tftPage = ((page % 3) + 3) % 3;
    this._lastSig = null;
    this._render();
  }

  _t() {
    return I18N[this._lang] || I18N.en;
  }

  _isDarkMode() {
    const mode = String(this._config?.theme || "auto").toLowerCase();
    if (mode === "light") return false;
    if (mode === "dark") return true;
    return this._hass?.themes?.darkMode !== false;
  }

  static getConfigElement() {
    return document.createElement(EDITOR_TAG);
  }

  static getStubConfig() {
    return {
      title: "CUKTECH 10 ULTRA",
      show_header: true,
      show_active: true,
      show_kwh: true,
      show_lang: true,
      show_charger: true,
      show_shell: true,
      show_port_bay: true,
      show_ports: true,
      orientation: "vertical",
      ports_layout: "grid",
    };
  }

  setConfig(config) {
    this._config = {
      show_header: true,
      show_active: true,
      show_kwh: true,
      show_lang: true,
      show_charger: true,
      show_shell: true,
      show_port_bay: true,
      show_ports: true,
      orientation: "vertical",
      ports_layout: "grid",
      ...(config || {}),
    };
    if (this._config.language && I18N[this._config.language]) {
      this._lang = this._config.language;
    } else {
      this._lang = this._loadLang();
    }
    this._lastSig = null;
    if (this._hass) {
      this._render();
    } else if (this._built) {
      this._applyVisibility();
    }
  }

  getCardSize() {
    let size = 1;
    if (this._config.show_header !== false) size += 1;
    if (this._config.show_charger !== false) {
      size += this._config.orientation === "horizontal" || this._config.show_shell === false ? 2 : 3;
    }
    if (this._config.show_ports !== false) {
      size += this._config.ports_layout === "list" ? 3 : 2;
    }
    return size;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
      rows: "auto",
    };
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  _resolvePrefix() {
    const rawPrefix = this._config.prefix || this._config.device_prefix;
    if (rawPrefix) {
      return String(rawPrefix).trim().replace(/^(sensor|binary_sensor|switch)\./, "");
    }
    if (!this._hass || !this._hass.states) {
      return null;
    }
    for (const entityId of Object.keys(this._hass.states)) {
      if (entityId.startsWith("sensor.") && entityId.endsWith("_total_power")) {
        const candidate = entityId.slice("sensor.".length, -"_total_power".length);
        if (this._hass.states[`switch.${candidate}_port_c1_power`]) {
          return candidate;
        }
      }
    }
    return null;
  }

  _st(entityId) {
    return this._hass?.states?.[entityId] ?? null;
  }

  _findEntity(domain, prefix, suffixes) {
    if (!this._hass?.states) return null;
    for (const sfx of suffixes) {
      const st = this._st(`${domain}.${prefix}_${sfx}`);
      if (st) return st;
    }
    return null;
  }

  _num(entityId, fallback = 0) {
    const obj = this._st(entityId);
    if (!obj || obj.state === "unavailable" || obj.state === "unknown") {
      return null;
    }
    const val = Number(obj.state);
    return Number.isFinite(val) ? val : fallback;
  }

  _isUnavailable(obj) {
    return !obj || obj.state === "unavailable" || obj.state === "unknown";
  }

  _collectSnapshot(prefix) {
    const totalPowerObj = this._st(`sensor.${prefix}_total_power`);
    const sceneObj = this._findEntity("select", prefix, SCENE_SUFFIXES);
    const screenIdleObj = this._findEntity("switch", prefix, IDLE_SCREEN_SUFFIXES);
    const lockOrientObj = this._findEntity("switch", prefix, LOCK_ROT_SUFFIXES);
    const mergedObj = this._findEntity("binary_sensor", prefix, MERGED_OUTPUT_SUFFIXES);
    const isMerged = mergedObj?.state === "on";
    const t = this._t();

    let anyAvailable = !this._isUnavailable(totalPowerObj);
    let activeCount = 0;
    let anyOff = false;

    const ports = PORTS.map((meta) => {
      const p = meta.key;
      const swObj = this._st(`switch.${prefix}_port_${p}_power`);
      const pwrObj = this._st(`sensor.${prefix}_${p}_power`);
      const protoObj = this._st(`sensor.${prefix}_${p}_protocol`);
      const inUseObj = this._st(`binary_sensor.${prefix}_${p}_in_use`);
      const limitModeObj = this._st(`select.${prefix}_${p}_charge_limit_mode`);

      if (!this._isUnavailable(swObj) || !this._isUnavailable(pwrObj)) {
        anyAvailable = true;
      }

      const swUnavailable = this._isUnavailable(swObj);
      const isSwOn = swObj ? swObj.state === "on" : true;
      if (!isSwOn) anyOff = true;

      const power = this._num(`sensor.${prefix}_${p}_power`, 0) ?? 0;
      const voltage = this._num(`sensor.${prefix}_${p}_voltage`, 0) ?? 0;
      const current = this._num(`sensor.${prefix}_${p}_current`, 0) ?? 0;
      const pdoCap = this._num(`sensor.${prefix}_${p}_pdo_cap`, null);
      const sessionWh = this._num(`sensor.${prefix}_${p}_session_energy`, 0) ?? 0;
      const autoOffW = this._num(`number.${prefix}_${p}_auto_off_below_power`, 0) ?? 0;
      const limitWh = this._num(`number.${prefix}_${p}_charge_limit`, 0) ?? 0;
      const timerMin = this._num(`number.${prefix}_${p}_power_off_timer`, 0) ?? 0;
      const limitMode = limitModeObj?.state || "once";

      const rawProto = String(protoObj?.state ?? "").trim().toLowerCase();
      const hasProtocol = !INACTIVE_PROTOCOLS.has(rawProto);
      const isMergedPort = isMerged && (p === "c3" || p === "usb_a");
      const isActive = isSwOn && (hasProtocol || inUseObj?.state === "on" || power > 0.05 || isMergedPort);
      if (isActive && !(isMerged && p === "usb_a")) {
        activeCount += 1;
      }

      const baseProto = hasProtocol
        ? (PROTOCOL_LABELS[rawProto] || rawProto.toUpperCase())
        : (isActive ? "ACTIVE" : "IDLE");
      const capSuffix = pdoCap !== null && pdoCap > 0 ? ` · ${Math.round(pdoCap)}${t.unitW}` : "";
      let protocol;
      if (!isSwOn) {
        protocol = t.offState;
      } else if (isMerged && p === "c3") {
        protocol = hasProtocol ? `${t.mergedTag} · ${baseProto}${capSuffix}` : t.mergedTag;
      } else if (isMerged && p === "usb_a") {
        protocol = t.mergedTag;
      } else {
        protocol = isActive ? `${baseProto}${capSuffix}` : "IDLE";
      }

      const protoSwitches = meta.protocols.map((ps) => {
        const entityId = `switch.${prefix}_${ps.suffix}`;
        const obj = this._st(entityId);
        return {
          label: ps.label,
          entityId,
          on: obj?.state === "on",
          available: !this._isUnavailable(obj),
        };
      });

      return {
        meta,
        entityPrefix: `${prefix}_${p}`,
        switchEntity: `switch.${prefix}_port_${p}_power`,
        powerEntity: `sensor.${prefix}_${p}_power`,
        voltageEntity: `sensor.${prefix}_${p}_voltage`,
        sessionEntity: `sensor.${prefix}_${p}_session_energy`,
        autoOffEntity: `number.${prefix}_${p}_auto_off_below_power`,
        limitEntity: `number.${prefix}_${p}_charge_limit`,
        limitModeEntity: `select.${prefix}_${p}_charge_limit_mode`,
        timerEntity: `number.${prefix}_${p}_power_off_timer`,
        isSwOn,
        swUnavailable,
        isActive,
        isMergedPort,
        power,
        voltage,
        current,
        pdoCap,
        sessionWh,
        autoOffW,
        limitWh,
        limitMode,
        timerMin,
        protocol,
        protoSwitches,
      };
    });

    const totalW = this._num(`sensor.${prefix}_total_power`, 0) ?? 0;
    const totalKwh = this._num(`sensor.${prefix}_total_energy`, 0) ?? 0;
    const rawScene = sceneObj?.state || "";
    const sceneLabel = SCENE_LABELS[rawScene] || (rawScene && rawScene !== "unavailable" ? rawScene.toUpperCase() : "USB-C");

    return {
      prefix,
      totalPowerEntity: `sensor.${prefix}_total_power`,
      totalEnergyEntity: `sensor.${prefix}_total_energy`,
      sceneEntity: sceneObj?.entity_id || `select.${prefix}_scene_mode`,
      screenIdleEntity: screenIdleObj?.entity_id || `switch.${prefix}_screen_off_when_idle`,
      screenIdleOn: screenIdleObj?.state === "on",
      lockOrientEntity: lockOrientObj?.entity_id || `switch.${prefix}_lock_screen_orientation`,
      lockOrientOn: lockOrientObj?.state === "on",
      online: anyAvailable,
      anyOff,
      totalW,
      totalKwh,
      activeCount,
      isMerged,
      sceneLabel,
      ports,
    };
  }

  _toggleSwitch(entityId) {
    if (!this._hass || !entityId) return;
    this._hass.callService("switch", "toggle", { entity_id: entityId });
  }

  _enableAllPorts() {
    if (!this._hass || !this._snap) return;
    const offIds = this._snap.ports.filter((p) => !p.isSwOn).map((p) => p.switchEntity);
    if (!offIds.length) return;
    this._hass.callService("switch", "turn_on", { entity_id: offIds });
  }

  _openMoreInfo(entityId) {
    if (!entityId) return;
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        bubbles: true,
        composed: true,
        detail: { entityId },
      })
    );
  }

  _navigate(path) {
    if (!path) return;
    window.history.pushState(null, "", path);
    window.dispatchEvent(new Event("location-changed"));
  }

  _findDeviceId(entityIds) {
    if (!this._hass?.entities) return null;
    for (const eid of entityIds) {
      if (!eid) continue;
      const entry = this._hass.entities[eid];
      if (entry?.device_id) return entry.device_id;
    }
    return null;
  }

  _openDevicePage(portKey) {
    const snap = this._lastSnapPort(portKey);
    if (!snap) return;
    const deviceId = this._findDeviceId([
      snap.powerEntity,
      snap.voltageEntity,
      snap.sessionEntity,
      snap.timerEntity,
      snap.switchEntity,
      this._snap?.totalPowerEntity,
    ]);
    if (deviceId) {
      this._navigate(`/config/devices/device/${deviceId}`);
    } else {
      this._openMoreInfo(snap.powerEntity);
    }
  }

  _formatTotalEnergy(kwh, t) {
    if (kwh < 1) {
      return `${(kwh * 1000).toFixed(1)} ${t.unitWh}`;
    }
    return `${kwh.toFixed(2)} ${t.unitKwh}`;
  }

  _formatSessionEnergy(wh, t) {
    if (wh >= 1000) {
      return `${(wh / 1000).toFixed(2)} ${t.unitKwh}`;
    }
    return `${wh.toFixed(2)} ${t.unitWh}`;
  }

  _setNumber(entityId, value) {
    if (!this._hass || !entityId) return;
    const num = Number(value);
    if (!Number.isFinite(num)) return;
    this._hass.callService("number", "set_value", {
      entity_id: entityId,
      value: num,
    });
  }

  _setSelect(entityId, option) {
    if (!this._hass || !entityId) return;
    this._hass.callService("select", "select_option", {
      entity_id: entityId,
      option,
    });
  }

  _ensureDom() {
    if (this._built) return;
    this._built = true;

    const style = document.createElement("style");
    style.textContent = CARD_CSS;

    const card = document.createElement("ha-card");
    card.innerHTML = `
      <div class="header">
        <div class="brand">
          <div class="brand-row">
            <span class="brand-logo">
              CUKTECH
              <svg width="11" height="14" viewBox="0 0 24 28" fill="none" aria-hidden="true">
                <path d="M14.5 1L3 16h7.5L9 27l12-15.5h-7.5L14.5 1Z" fill="#00D4FF"/>
              </svg>
            </span>
          </div>
          <div class="brand-sub" data-el="title">10 ULTRA · 120W GaN</div>
        </div>
        <div class="header-pills">
          <button type="button" class="chip enable-all-btn" data-el="enable-all-btn">ALL ON</button>
          <span class="chip bt-on" data-el="status-chip"><span class="dot"></span><span data-el="status-txt">ONLINE</span></span>
          <span class="chip" data-el="active-chip">0/4 ACTIVE</span>
          <button type="button" class="chip chip-click" data-el="kwh-chip" title="Total energy history">0.000 kWh</button>
          <button type="button" class="chip lang-btn" data-el="lang-btn">EN</button>
        </div>
      </div>

      <div class="charger-stage" data-el="stage">
        <div class="charger-ambient"></div>
        <div class="charger-shell">
          <div class="charger-bezel">
            <div class="tft-screen">
              <!-- Page 0: 2x2 Port Grid -->
              <div class="tft-page is-active" data-page="0">
                <div class="tft-top">
                  <div class="tft-total-wrap" data-el="tft-total-wrap" title="Total power graph">
                    <span class="tft-total-val" data-el="tft-total">0.0</span>
                    <span class="tft-total-unit">W</span>
                  </div>
                  <div class="tft-right-meta">
                    <svg class="bt-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M17.71 7.71L12 2h-1v7.59L6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 11 14.41V22h1l5.71-5.71-4.3-4.29 4.3-4.29zM13 5.83l1.88 1.88L13 9.59V5.83zm1.88 10.46L13 18.17v-3.76l1.88 1.88z"/>
                    </svg>
                    <button type="button" class="tft-model-tag" data-el="scene-tag" title="Change scene mode">AI MODE</button>
                  </div>
                </div>
                <div class="tft-grid" data-el="tft-grid"></div>
              </div>

              <!-- Page 1: Total Output Starburst -->
              <div class="tft-page tft-p1" data-page="1" data-el="tft-p1" title="Total power graph">
                <svg width="22" height="26" viewBox="0 0 24 28" fill="none" aria-hidden="true">
                  <path d="M14.5 1L3 16h7.5L9 27l12-15.5h-7.5L14.5 1Z" fill="#00D4FF"/>
                </svg>
                <div class="tft-p1-big" data-el="p1-total">0.0</div>
                <div class="tft-p1-unit">W</div>
                <div class="tft-p1-sub" data-el="p1-label">TOTAL OUTPUT</div>
                <div class="tft-p1-foot" data-el="p1-foot">0/4 ACTIVE · 0.000 kWh</div>
              </div>

              <!-- Page 2: Charger Hardware Quick Settings -->
              <div class="tft-page tft-p2" data-page="2">
                <div class="tft-p2-head">
                  <span data-el="p2-head">CHARGER</span>
                  <span>2.1.2</span>
                </div>
                <button type="button" class="tft-hw-btn" data-el="hw-screen-idle">
                  <span data-el="lbl-hw-idle">Idle screen off</span>
                  <span class="tft-hw-state" data-el="val-hw-idle">ON</span>
                </button>
                <button type="button" class="tft-hw-btn" data-el="hw-lock-rot">
                  <span data-el="lbl-hw-rot">Lock rotation</span>
                  <span class="tft-hw-state" data-el="val-hw-rot">OFF</span>
                </button>
                <button type="button" class="tft-hw-btn is-on" data-el="hw-scene">
                  <span data-el="lbl-hw-scene">Scene mode</span>
                  <span class="tft-hw-state" data-el="val-hw-scene">AI MODE</span>
                </button>
              </div>

              <div class="tft-dots" data-el="tft-dots">
                <button type="button" class="tft-dot is-active" data-dot="0" aria-label="Ports view"></button>
                <button type="button" class="tft-dot" data-dot="1" aria-label="Total output view"></button>
                <button type="button" class="tft-dot" data-dot="2" aria-label="Charger settings view"></button>
              </div>
            </div>

            <div class="led-pill-wrap">
              <button type="button" class="led-pill" data-el="led-pill" title="Switch charger screen">
                <span class="led-bar"></span>
                <span class="led-bar"></span>
              </button>
            </div>
          </div>

          <div class="port-bay" data-el="port-bay"></div>
        </div>
      </div>

      <div class="ports-grid" data-el="ports-grid"></div>

      <div class="drawer" data-el="drawer">
        <div class="drawer-head">
          <div class="drawer-title">
            <span class="pc-accent" data-el="drw-accent"></span>
            <span data-el="drw-title">USB-C1 Controls</span>
          </div>
          <div class="drawer-actions">
            <button type="button" class="btn-sm" data-el="drw-more">HA Details</button>
            <button type="button" class="btn-sm" data-el="drw-close">✕</button>
          </div>
        </div>
        <div class="drawer-rows">
          <div class="ctrl-row">
            <span class="ctrl-label" data-el="lbl-protos">Protocols</span>
            <div class="ctrl-right" data-el="drw-protos"></div>
          </div>
          <div class="ctrl-row">
            <span class="ctrl-label" data-el="lbl-autooff">Auto-off below (W)</span>
            <div class="ctrl-right">
              <input class="ctrl-input" type="number" min="0" max="120" step="0.5" data-el="in-autooff" />
              <button type="button" class="btn-sm" data-quick-autooff="0" data-el="btn-ao-off">Off</button>
              <button type="button" class="btn-sm" data-quick-autooff="5" data-ao-slot="0">5W</button>
              <button type="button" class="btn-sm" data-quick-autooff="10" data-ao-slot="1">10W</button>
              <button type="button" class="btn-sm" data-quick-autooff="15" data-ao-slot="2">15W</button>
            </div>
          </div>
          <div class="ctrl-row">
            <span class="ctrl-label" data-el="lbl-limit">Charge limit (Wh)</span>
            <div class="ctrl-right">
              <input class="ctrl-input" type="number" min="0" max="1000" step="1" data-el="in-limit" />
              <button type="button" class="btn-sm" data-mode="once" data-el="btn-once">Once</button>
              <button type="button" class="btn-sm" data-mode="always" data-el="btn-always">Always</button>
            </div>
          </div>
          <div class="ctrl-row">
            <span class="ctrl-label" data-el="lbl-timer">Power-off timer (min)</span>
            <div class="ctrl-right">
              <input class="ctrl-input" type="number" min="0" max="1439" step="5" data-el="in-timer" />
              <button type="button" class="btn-sm" data-quick-timer="0" data-el="btn-tm-off">Off</button>
              <button type="button" class="btn-sm" data-quick-timer="30">30m</button>
              <button type="button" class="btn-sm" data-quick-timer="60">60m</button>
              <button type="button" class="btn-sm" data-quick-timer="120">120m</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.shadowRoot.append(style, card);
    this._els = {
      header: card.querySelector(".header"),
      title: card.querySelector('[data-el="title"]'),
      enableAllBtn: card.querySelector('[data-el="enable-all-btn"]'),
      statusChip: card.querySelector('[data-el="status-chip"]'),
      statusTxt: card.querySelector('[data-el="status-txt"]'),
      activeChip: card.querySelector('[data-el="active-chip"]'),
      kwhChip: card.querySelector('[data-el="kwh-chip"]'),
      langBtn: card.querySelector('[data-el="lang-btn"]'),
      stage: card.querySelector('[data-el="stage"]'),
      tftTotalWrap: card.querySelector('[data-el="tft-total-wrap"]'),
      tftTotal: card.querySelector('[data-el="tft-total"]'),
      sceneTag: card.querySelector('[data-el="scene-tag"]'),
      tftGrid: card.querySelector('[data-el="tft-grid"]'),
      tftP1: card.querySelector('[data-el="tft-p1"]'),
      p1Total: card.querySelector('[data-el="p1-total"]'),
      p1Label: card.querySelector('[data-el="p1-label"]'),
      p1Foot: card.querySelector('[data-el="p1-foot"]'),
      p2Head: card.querySelector('[data-el="p2-head"]'),
      hwScreenIdle: card.querySelector('[data-el="hw-screen-idle"]'),
      lblHwIdle: card.querySelector('[data-el="lbl-hw-idle"]'),
      valHwIdle: card.querySelector('[data-el="val-hw-idle"]'),
      hwLockRot: card.querySelector('[data-el="hw-lock-rot"]'),
      lblHwRot: card.querySelector('[data-el="lbl-hw-rot"]'),
      valHwRot: card.querySelector('[data-el="val-hw-rot"]'),
      hwScene: card.querySelector('[data-el="hw-scene"]'),
      lblHwScene: card.querySelector('[data-el="lbl-hw-scene"]'),
      valHwScene: card.querySelector('[data-el="val-hw-scene"]'),
      pages: Array.from(card.querySelectorAll(".tft-page")),
      dots: Array.from(card.querySelectorAll(".tft-dot")),
      ledPill: card.querySelector('[data-el="led-pill"]'),
      portBay: card.querySelector('[data-el="port-bay"]'),
      portsGrid: card.querySelector('[data-el="ports-grid"]'),
      drawer: card.querySelector('[data-el="drawer"]'),
      drwAccent: card.querySelector('[data-el="drw-accent"]'),
      drwTitle: card.querySelector('[data-el="drw-title"]'),
      drwMore: card.querySelector('[data-el="drw-more"]'),
      drwClose: card.querySelector('[data-el="drw-close"]'),
      lblProtos: card.querySelector('[data-el="lbl-protos"]'),
      drwProtos: card.querySelector('[data-el="drw-protos"]'),
      lblAutoOff: card.querySelector('[data-el="lbl-autooff"]'),
      lblLimit: card.querySelector('[data-el="lbl-limit"]'),
      lblTimer: card.querySelector('[data-el="lbl-timer"]'),
      inAutoOff: card.querySelector('[data-el="in-autooff"]'),
      inLimit: card.querySelector('[data-el="in-limit"]'),
      inTimer: card.querySelector('[data-el="in-timer"]'),
      btnAoOff: card.querySelector('[data-el="btn-ao-off"]'),
      aoSlots: Array.from(card.querySelectorAll("[data-ao-slot]")),
      btnTmOff: card.querySelector('[data-el="btn-tm-off"]'),
      btnOnce: card.querySelector('[data-el="btn-once"]'),
      btnAlways: card.querySelector('[data-el="btn-always"]'),
    };

    this._els.langBtn.addEventListener("click", () => this._cycleLang());
    this._els.enableAllBtn.addEventListener("click", () => this._enableAllPorts());
    this._els.kwhChip.addEventListener("click", () => {
      if (this._snap?.totalEnergyEntity) this._openMoreInfo(this._snap.totalEnergyEntity);
    });
    this._els.tftTotalWrap.addEventListener("click", () => {
      if (this._snap?.totalPowerEntity) this._openMoreInfo(this._snap.totalPowerEntity);
    });
    this._els.tftP1.addEventListener("click", () => {
      if (this._snap?.totalPowerEntity) this._openMoreInfo(this._snap.totalPowerEntity);
    });
    this._els.sceneTag.addEventListener("click", () => {
      if (this._snap?.sceneEntity) this._openMoreInfo(this._snap.sceneEntity);
    });
    this._els.hwScreenIdle.addEventListener("click", () => {
      if (this._snap?.screenIdleEntity) this._toggleSwitch(this._snap.screenIdleEntity);
    });
    this._els.hwLockRot.addEventListener("click", () => {
      if (this._snap?.lockOrientEntity) this._toggleSwitch(this._snap.lockOrientEntity);
    });
    this._els.hwScene.addEventListener("click", () => {
      if (this._snap?.sceneEntity) this._openMoreInfo(this._snap.sceneEntity);
    });
    this._els.ledPill.addEventListener("click", () => this._setTftPage(this._tftPage + 1));
    this._els.dots.forEach((dot) => {
      dot.addEventListener("click", () => this._setTftPage(Number(dot.dataset.dot || 0)));
    });

    this._portEls = {};

    for (const meta of PORTS) {
      const styleVars = `--p-color:${meta.color};--p-rgb:${meta.rgb};`;

      // TFT screen cell (tap = toggle port power)
      const cell = document.createElement("div");
      cell.className = "tft-cell";
      cell.dataset.port = meta.key;
      cell.style.cssText = styleVars;
      cell.title = `Toggle ${meta.label} power`;
      cell.innerHTML = `
        <div class="tft-cell-head">${meta.short}</div>
        <div class="tft-cell-body">
          <div class="tft-cell-power-row">
            <span class="tft-cell-w">0.0</span>
            <span class="tft-cell-u">W</span>
          </div>
          <div class="tft-bar-track"><div class="tft-bar-fill"></div></div>
          <div class="tft-cell-va">
            <span class="tft-v">0.0V</span>
            <span class="tft-a">0.0A</span>
          </div>
        </div>
      `;
      cell.addEventListener("click", () => {
        const snap = this._lastSnapPort(meta.key);
        if (snap) this._toggleSwitch(snap.switchEntity);
      });
      this._els.tftGrid.appendChild(cell);

      // Bottom casing port slot (tap = toggle port power)
      const slot = document.createElement("div");
      slot.className = "port-slot";
      slot.style.cssText = styleVars;
      slot.title = `Toggle ${meta.label} power`;
      slot.innerHTML = `
        <div class="${meta.type === "usba" ? "slot-shape-a" : "slot-shape-c"}"></div>
        <span class="slot-dot"></span>
        <span class="slot-lbl">${meta.short}</span>
      `;
      slot.addEventListener("click", () => {
        const snap = this._lastSnapPort(meta.key);
        if (snap) this._toggleSwitch(snap.switchEntity);
      });
      this._els.portBay.appendChild(slot);

      // Lower port card (smart click zones)
      const pCard = document.createElement("div");
      pCard.className = "port-card";
      pCard.style.cssText = styleVars;
      pCard.innerHTML = `
        <div class="pc-top">
          <div class="pc-name-wrap">
            <span class="pc-accent"></span>
            <span class="pc-name">${meta.label}</span>
          </div>
          <div class="pc-actions">
            <button type="button" class="state-pill is-on" data-r="pill" title="Toggle ${meta.label} power">
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
                <path d="M12 2v10M18.36 6.64a9 9 0 1 1-12.73 0"/>
              </svg>
              <span data-r="pill-txt">ON</span>
            </button>
            <button type="button" class="gear-btn" title="Port settings" aria-label="${meta.label} settings">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 15.5A3.5 3.5 0 0 1 8.5 12 3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97s-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1s.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66Z"/>
              </svg>
            </button>
          </div>
        </div>
        <div class="pc-mid">
          <div><span class="pc-power" data-r="power">0.0</span><span class="pc-power-unit">W</span></div>
          <span class="pc-proto" data-r="proto">IDLE</span>
        </div>
        <div class="pc-bot">
          <span class="pc-link" data-r="va" title="Voltage history">0.0 V · 0.0 A</span>
          <span class="pc-link pc-sess" data-r="sess" title="Session energy history">0.00 Wh</span>
        </div>
        <div class="pc-meta-badges" data-r="badges"></div>
        <div class="pc-bar-track"><div class="pc-bar-fill" data-r="pbar"></div></div>
      `;

      const pillBtn = pCard.querySelector('[data-r="pill"]');
      pillBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
      pillBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const snap = this._lastSnapPort(meta.key);
        if (snap) this._toggleSwitch(snap.switchEntity);
      });

      const gear = pCard.querySelector(".gear-btn");
      gear.addEventListener("pointerdown", (e) => e.stopPropagation());
      gear.addEventListener("click", (e) => {
        e.stopPropagation();
        this._selectPort(meta.key);
      });

      const vaSpan = pCard.querySelector('[data-r="va"]');
      vaSpan.addEventListener("pointerdown", (e) => e.stopPropagation());
      vaSpan.addEventListener("click", (e) => {
        e.stopPropagation();
        const snap = this._lastSnapPort(meta.key);
        if (snap) this._openMoreInfo(snap.voltageEntity);
      });

      const sessSpan = pCard.querySelector('[data-r="sess"]');
      sessSpan.addEventListener("pointerdown", (e) => e.stopPropagation());
      sessSpan.addEventListener("click", (e) => {
        e.stopPropagation();
        const snap = this._lastSnapPort(meta.key);
        if (snap) this._openMoreInfo(snap.sessionEntity);
      });

      let pressTimer = null;
      let longTriggered = false;

      pCard.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        longTriggered = false;
        pressTimer = setTimeout(() => {
          longTriggered = true;
          this._selectPort(meta.key);
        }, 480);
      });

      const cancelPress = () => {
        if (pressTimer) {
          clearTimeout(pressTimer);
          pressTimer = null;
        }
      };

      pCard.addEventListener("pointerup", cancelPress);
      pCard.addEventListener("pointercancel", cancelPress);
      pCard.addEventListener("pointerleave", cancelPress);
      pCard.addEventListener("click", () => {
        if (longTriggered) {
          longTriggered = false;
          return;
        }
        const snap = this._lastSnapPort(meta.key);
        if (snap) this._openMoreInfo(snap.powerEntity);
      });

      this._els.portsGrid.appendChild(pCard);

      this._portEls[meta.key] = {
        cell,
        cellHead: cell.querySelector(".tft-cell-head"),
        cellW: cell.querySelector(".tft-cell-w"),
        cellU: cell.querySelector(".tft-cell-u"),
        cellBar: cell.querySelector(".tft-bar-fill"),
        cellV: cell.querySelector(".tft-v"),
        cellA: cell.querySelector(".tft-a"),
        slot,
        pCard,
        pill: pillBtn,
        pillTxt: pCard.querySelector('[data-r="pill-txt"]'),
        power: pCard.querySelector('[data-r="power"]'),
        powerUnit: pCard.querySelector(".pc-power-unit"),
        proto: pCard.querySelector('[data-r="proto"]'),
        va: vaSpan,
        sess: sessSpan,
        badges: pCard.querySelector('[data-r="badges"]'),
        pbar: pCard.querySelector('[data-r="pbar"]'),
      };
    }

    this._els.drwClose.addEventListener("click", () => {
      this._selectPort(null);
    });

    this._els.drwMore.addEventListener("click", () => {
      if (this._selectedPort) this._openDevicePage(this._selectedPort);
    });

    this._els.inAutoOff.addEventListener("change", (e) => {
      const snap = this._lastSnapPort(this._selectedPort);
      if (snap) this._setNumber(snap.autoOffEntity, e.target.value);
    });

    this._els.inLimit.addEventListener("change", (e) => {
      const snap = this._lastSnapPort(this._selectedPort);
      if (snap) this._setNumber(snap.limitEntity, e.target.value);
    });

    this._els.inTimer.addEventListener("change", (e) => {
      const snap = this._lastSnapPort(this._selectedPort);
      if (snap) this._setNumber(snap.timerEntity, e.target.value);
    });

    this._els.btnOnce.addEventListener("click", () => {
      const snap = this._lastSnapPort(this._selectedPort);
      if (snap) this._setSelect(snap.limitModeEntity, "once");
    });

    this._els.btnAlways.addEventListener("click", () => {
      const snap = this._lastSnapPort(this._selectedPort);
      if (snap) this._setSelect(snap.limitModeEntity, "always");
    });

    card.querySelectorAll("[data-quick-autooff]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const snap = this._lastSnapPort(this._selectedPort);
        if (snap) this._setNumber(snap.autoOffEntity, btn.dataset.quickAutooff);
      });
    });

    card.querySelectorAll("[data-quick-timer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const snap = this._lastSnapPort(this._selectedPort);
        if (snap) this._setNumber(snap.timerEntity, btn.dataset.quickTimer);
      });
    });
  }

  _lastSnapPort(key) {
    if (!key || !this._snap) return null;
    return this._snap.ports.find((p) => p.meta.key === key) || null;
  }

  _selectPort(key) {
    const next = key && this._selectedPort !== key ? key : null;
    this._selectedPort = next;
    if (next) {
      const snap = this._lastSnapPort(next);
      this._drawerBaseW = snap && snap.isSwOn && snap.power >= 10 ? snap.power : null;
    } else {
      this._drawerBaseW = null;
    }
    this._lastSig = null;
    this._render();
  }

  _computeAutoOffPresets(selected) {
    const baseW = this._drawerBaseW;
    if (baseW && baseW >= 10) {
      const pcts = [5, 10, 15];
      const used = new Set();
      return pcts.map((pct) => {
        const raw = (baseW * pct) / 100;
        let val = raw < 10 ? Math.round(raw * 2) / 2 : Math.round(raw);
        if (val < 0.5) val = 0.5;
        while (used.has(val)) val = Number((val + 0.5).toFixed(1));
        used.add(val);
        return { val, pct, dynamic: true };
      });
    }
    return selected.meta.autoOffPresets.map((val) => ({ val, pct: null, dynamic: false }));
  }

  _applyVisibility() {
    if (!this._built || !this._els) return;
    const cfg = this._config || {};
    this._els.header?.classList.toggle("is-hidden", cfg.show_header === false);
    this._els.activeChip?.classList.toggle("is-hidden", cfg.show_active === false);
    this._els.kwhChip?.classList.toggle("is-hidden", cfg.show_kwh === false);
    this._els.langBtn?.classList.toggle("is-hidden", cfg.show_lang === false);
    this._els.stage?.classList.toggle("is-hidden", cfg.show_charger === false);
    this._els.stage?.classList.toggle("is-horizontal", cfg.orientation === "horizontal");
    this._els.stage?.classList.toggle("is-frameless", cfg.show_shell === false);
    this._els.portBay?.classList.toggle("is-hidden", cfg.show_port_bay === false);
    this._els.portsGrid?.classList.toggle("is-hidden", cfg.show_ports === false);
    this._els.portsGrid?.classList.toggle("is-list", cfg.ports_layout === "list");
    if (cfg.show_ports === false) {
      this._selectedPort = null;
      this._els.drawer?.classList.remove("is-open");
      this._els.drawer?.classList.add("is-hidden");
    } else {
      this._els.drawer?.classList.remove("is-hidden");
    }
  }

  _render() {
    this._ensureDom();
    this._applyVisibility();
    const isDark = this._isDarkMode();
    this.setAttribute("data-theme", isDark ? "dark" : "light");

    const prefix = this._resolvePrefix();
    const t = this._t();

    if (!prefix) {
      this._els.title.textContent = "AD1204U entity prefix not found";
      this._els.stage.classList.add("is-offline");
      return;
    }

    const snap = this._collectSnapshot(prefix);
    this._snap = snap;

    const sig = JSON.stringify({
      dark: isDark,
      lang: this._lang,
      tftPage: this._tftPage,
      selected: this._selectedPort,
      title: this._config.title || "",
      online: snap.online,
      anyOff: snap.anyOff,
      totalW: snap.totalW,
      totalKwh: snap.totalKwh,
      activeCount: snap.activeCount,
      isMerged: snap.isMerged,
      sceneLabel: snap.sceneLabel,
      screenIdleOn: snap.screenIdleOn,
      lockOrientOn: snap.lockOrientOn,
      ports: snap.ports.map((p) => [
        p.isSwOn,
        p.swUnavailable,
        p.isActive,
        p.power,
        p.voltage,
        p.current,
        p.sessionWh,
        p.autoOffW,
        p.limitWh,
        p.limitMode,
        p.timerMin,
        p.pdoCap,
        p.protocol,
        p.protoSwitches.map((ps) => ps.on),
      ]),
    });

    if (sig === this._lastSig) return;
    this._lastSig = sig;

    const subtitle = this._config.title ? String(this._config.title) : "10 ULTRA · 120W GaN";
    this._els.title.textContent = subtitle;
    this._els.stage.classList.toggle("is-offline", !snap.online);
    this._els.stage.classList.toggle("is-charging", snap.online && snap.activeCount > 0);
    this._els.stage.classList.toggle("is-high-load", snap.online && snap.totalW >= 60);

    const totalEnergyText = this._formatTotalEnergy(snap.totalKwh, t);
    this._els.enableAllBtn.textContent = t.allOnBtn;
    this._els.enableAllBtn.classList.toggle("is-visible", snap.online && snap.anyOff);
    this._els.statusChip.className = `chip ${snap.online ? "bt-on" : "bt-off"}`;
    this._els.statusTxt.textContent = snap.online ? t.bleLive : t.offline;
    this._els.activeChip.textContent = `${snap.activeCount}/4 ${t.activeSuffix}`;
    this._els.kwhChip.textContent = totalEnergyText;
    this._els.langBtn.textContent = t.code;
    this._els.langBtn.title = t.langTooltip;
    this._els.ledPill.title = t.ledTooltip;

    // TFT pages & dots
    this._els.tftGrid.classList.toggle("is-merged-c3-a", snap.isMerged);
    this._els.pages.forEach((pg, idx) => pg.classList.toggle("is-active", idx === this._tftPage));
    this._els.dots.forEach((dot, idx) => dot.classList.toggle("is-active", idx === this._tftPage));

    this._els.tftTotal.textContent = snap.totalW.toFixed(1);
    this._els.sceneTag.textContent = snap.sceneLabel;
    this._els.p1Total.textContent = snap.totalW.toFixed(1);
    this._els.p1Label.textContent = t.totalOutput;
    this._els.p1Foot.textContent = `${snap.activeCount}/4 ${t.activeSuffix} · ${totalEnergyText}`;

    this._els.p2Head.textContent = t.hwSettings;
    this._els.lblHwIdle.textContent = t.screenIdle;
    this._els.valHwIdle.textContent = snap.screenIdleOn ? t.onState : t.offState;
    this._els.hwScreenIdle.classList.toggle("is-on", snap.screenIdleOn);
    this._els.lblHwRot.textContent = t.lockOrient;
    this._els.valHwRot.textContent = snap.lockOrientOn ? t.onState : t.offState;
    this._els.hwLockRot.classList.toggle("is-on", snap.lockOrientOn);
    this._els.lblHwScene.textContent = t.sceneLabel;
    this._els.valHwScene.textContent = snap.sceneLabel;

    this._els.lblProtos.textContent = t.protocolsLabel;
    this._els.lblAutoOff.textContent = t.autoOffLabel;
    this._els.lblLimit.textContent = t.limitLabel;
    this._els.lblTimer.textContent = t.timerLabel;
    this._els.btnAoOff.textContent = t.offBtn;
    this._els.btnTmOff.textContent = t.offBtn;
    this._els.btnOnce.textContent = t.once;
    this._els.btnAlways.textContent = t.always;
    this._els.drwMore.textContent = t.haDetails;

    for (const p of snap.ports) {
      const refs = this._portEls[p.meta.key];
      const isOff = !p.isSwOn;
      const pct = isOff ? 0 : Math.min(100, Math.max(0, (p.power / p.meta.maxW) * 100));

      refs.cell.classList.toggle("is-off", isOff);
      refs.cell.classList.toggle("is-active", p.isActive && !isOff);
      refs.cellHead.textContent = p.meta.key === "c3" && snap.isMerged ? t.mergedTag : p.meta.short;
      if (isOff) {
        refs.cellW.textContent = t.offState;
        refs.cellU.textContent = "";
        refs.cellBar.style.width = "0%";
        refs.cellV.textContent = "--";
        refs.cellA.textContent = "--";
      } else {
        refs.cellW.textContent = p.power.toFixed(1);
        refs.cellU.textContent = "W";
        refs.cellBar.style.width = `${pct.toFixed(1)}%`;
        refs.cellV.textContent = `${p.voltage.toFixed(1)}V`;
        refs.cellA.textContent = `${p.current.toFixed(1)}A`;
      }

      refs.slot.classList.toggle("is-off", isOff);
      refs.slot.classList.toggle("is-active", p.isActive && !isOff);
      refs.slot.classList.toggle("is-idle", !isOff && !p.isActive);

      refs.pCard.classList.toggle("is-off", isOff);
      refs.pCard.classList.toggle("is-active", p.isActive && !isOff);
      refs.pCard.classList.toggle("is-merged", p.isMergedPort && !isOff);
      refs.pCard.classList.toggle("is-selected", this._selectedPort === p.meta.key);
      refs.pbar.style.width = `${pct.toFixed(1)}%`;

      if (isOff) {
        refs.pill.className = "state-pill is-off";
        refs.pillTxt.textContent = t.offState;
        refs.power.textContent = t.offState;
        refs.powerUnit.textContent = "";
      } else if (p.isActive) {
        refs.pill.className = "state-pill is-active";
        refs.pillTxt.textContent = t.activeState;
        refs.power.textContent = p.power.toFixed(1);
        refs.powerUnit.textContent = t.unitW;
      } else {
        refs.pill.className = "state-pill is-on";
        refs.pillTxt.textContent = t.onState;
        refs.power.textContent = p.power.toFixed(1);
        refs.powerUnit.textContent = t.unitW;
      }

      refs.proto.textContent = p.protocol;
      refs.va.textContent = isOff
        ? t.disabled
        : `${p.voltage.toFixed(1)} V · ${p.current.toFixed(1)} A`;
      const sessText = this._formatSessionEnergy(p.sessionWh, t);
      if (p.isActive) {
        refs.sess.textContent = sessText;
        refs.sess.classList.remove("is-last");
      } else if (p.sessionWh > 0) {
        refs.sess.textContent = `${t.lastPrefix}: ${sessText}`;
        refs.sess.classList.add("is-last");
      } else {
        refs.sess.textContent = `0.00 ${t.unitWh}`;
        refs.sess.classList.remove("is-last");
      }

      const badges = [];
      if (p.autoOffW > 0) badges.push(`<span class="mini-tag">&lt;${p.autoOffW}${t.unitW}</span>`);
      if (p.limitWh > 0) badges.push(`<span class="mini-tag">${p.limitWh}${t.unitWh}</span>`);
      if (p.timerMin > 0) badges.push(`<span class="mini-tag">${p.timerMin}${t.minUnit}</span>`);
      refs.badges.innerHTML = badges.join("");
    }

    const selected = this._lastSnapPort(this._selectedPort);
    this._els.drawer.classList.toggle("is-open", Boolean(selected));
    if (selected) {
      this._els.drwAccent.style.background = selected.meta.color;
      this._els.drwTitle.textContent = `${selected.meta.label} · ${t.controlsSuffix}`;

      this._els.drwProtos.innerHTML = "";
      for (const ps of selected.protoSwitches) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn-sm${ps.on ? " is-active" : ""}`;
        btn.textContent = ps.label;
        btn.disabled = !ps.available;
        btn.addEventListener("click", () => this._toggleSwitch(ps.entityId));
        this._els.drwProtos.appendChild(btn);
      }

      if (this.shadowRoot.activeElement !== this._els.inAutoOff) {
        this._els.inAutoOff.value = String(selected.autoOffW);
      }
      if (this.shadowRoot.activeElement !== this._els.inLimit) {
        this._els.inLimit.value = String(selected.limitWh);
      }
      if (this.shadowRoot.activeElement !== this._els.inTimer) {
        this._els.inTimer.value = String(selected.timerMin);
      }

      const presets = this._computeAutoOffPresets(selected);
      const isDynamic = Boolean(presets[0]?.dynamic);
      this._els.lblAutoOff.textContent = isDynamic
        ? `${t.autoOffLabel} · 5/10/15%`
        : t.autoOffLabel;

      this._els.btnAoOff.classList.toggle("is-active", selected.autoOffW === 0);
      presets.forEach((p, idx) => {
        const btn = this._els.aoSlots[idx];
        if (!btn) return;
        btn.dataset.quickAutooff = String(p.val);
        btn.textContent = `${p.val}${t.unitW}`;
        btn.title = isDynamic ? `${p.pct}% (${this._drawerBaseW.toFixed(1)}${t.unitW})` : `${p.val}${t.unitW}`;
        btn.classList.toggle("is-active", selected.autoOffW === p.val);
      });

      this._els.btnOnce.classList.toggle("is-active", selected.limitMode === "once");
      this._els.btnAlways.classList.toggle("is-active", selected.limitMode === "always");
    }
  }
}

if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, CuktechChargerCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === CARD_TAG)) {
  window.customCards.push({
    type: CARD_TAG,
    name: "CUKTECH 10 Ultra Card",
    description: "Interactive visual card for the CUKTECH 10 GaN Charger Ultra (AD1204U).",
    preview: true,
  });
}

console.info(`%c CUKTECH-CHARGER-CARD %c v${CARD_VERSION} `, "background:#00d4ff;color:#081018;font-weight:700", "background:#131922;color:#f1f5f9");
