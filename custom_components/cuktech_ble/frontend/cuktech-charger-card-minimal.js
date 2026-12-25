const CARD_TAG = "cuktech-charger-card-minimal";
const EDITOR_TAG = "cuktech-charger-card-minimal-editor";
const CARD_VERSION = "1.3.3";
const LANG_ORDER = ["en", "ru", "uk"];
const LANG_STORAGE_KEY = "cuktech_card_minimal_lang";

const I18N = {
  en: {
    code: "EN",
    bleLive: "ONLINE",
    offline: "OFFLINE",
    activeSuffix: "ACTIVE",
    onState: "ON",
    offState: "OFF",
    mergedTag: "C3+A",
    allOnBtn: "ALL ON",
    autoOffLabel: "Auto-off (W)",
    timerLabel: "Timer (min)",
    protocolsLabel: "Protocols",
    offBtn: "Off",
    alwaysBtn: "Always",
    totalOutput: "TOTAL OUTPUT",
    hwSettings: "SETTINGS",
    screenIdle: "Idle screen off",
    lockOrient: "Lock rotation",
    sceneLabel: "Scene mode",
    sessionUnit: "Wh",
    powerUnit: "W",
    minUnit: "m",
    notFound: "Entity prefix not found",
    cfgShowHeader: "Show header",
    cfgShowPorts: "Show ports list",
    cfgShowShell: "Show device shell",
    cfgShowActive: "Show active status",
    cfgShowLang: "Show language button",
  },
  ru: {
    code: "RU",
    bleLive: "ОНЛАЙН",
    offline: "ОФФЛАЙН",
    activeSuffix: "АКТИВ",
    onState: "ВКЛ",
    offState: "ВЫКЛ",
    mergedTag: "C3+A",
    allOnBtn: "ВКЛ. ВСЕ",
    autoOffLabel: "Авто-откл. (Вт)",
    timerLabel: "Таймер (мин)",
    protocolsLabel: "Протоколы",
    offBtn: "Выкл",
    alwaysBtn: "Всегда",
    totalOutput: "ОБЩАЯ МОЩНОСТЬ",
    hwSettings: "НАСТРОЙКИ",
    screenIdle: "Гасить экран",
    lockOrient: "Блок. поворот",
    sceneLabel: "Режим работы",
    sessionUnit: "Вт·ч",
    powerUnit: "Вт",
    minUnit: "м",
    notFound: "Сущности не найдены",
    cfgShowHeader: "Отображать шапку",
    cfgShowPorts: "Отображать список портов",
    cfgShowShell: "Отображать корпус",
    cfgShowActive: "Отображать статус Актив",
    cfgShowLang: "Отображать язык",
  },
  uk: {
    code: "UK",
    bleLive: "ОНЛАЙН",
    offline: "ОФФЛАЙН",
    activeSuffix: "АКТИВ",
    onState: "УВІМК",
    offState: "ВИМК",
    mergedTag: "C3+A",
    allOnBtn: "УВІМК. ВСІ",
    autoOffLabel: "Авто-вимк. (Вт)",
    timerLabel: "Таймер (хв)",
    protocolsLabel: "Протоколи",
    offBtn: "Вимк",
    alwaysBtn: "Завжди",
    totalOutput: "ЗАГАЛЬНА ПОТУЖНІСТЬ",
    hwSettings: "НАЛАШТУВАННЯ",
    screenIdle: "Гасити екран",
    lockOrient: "Блок. поворот",
    sceneLabel: "Режим роботи",
    sessionUnit: "Вт·год",
    powerUnit: "Вт",
    minUnit: "хв",
    notFound: "Сутності не знайдено",
    cfgShowHeader: "Відображати шапку",
    cfgShowPorts: "Відображати список портів",
    cfgShowShell: "Відображати корпус",
    cfgShowActive: "Відображати статус Актив",
    cfgShowLang: "Відображати мову",
  },
};

const PORTS = [
  {
    key: "c1",
    short: "C1",
    label: "USB-C1",
    area: "c1",
    maxW: 120,
    accent: "#e88b4a",
    autoOffPresets: [5, 10, 15],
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
    area: "c2",
    maxW: 120,
    accent: "#64a8d8",
    autoOffPresets: [5, 10, 15],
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
    area: "c3",
    maxW: 33,
    accent: "#64a8d8",
    autoOffPresets: [3, 5, 10],
    protocols: [
      { label: "SCP", suffix: "c3_scp_protocol" },
      { label: "UFCS", suffix: "c3_ufcs_protocol" },
    ],
  },
  {
    key: "usb_a",
    short: "A",
    label: "USB-A",
    area: "a1",
    maxW: 33,
    accent: "#d4b84a",
    autoOffPresets: [3, 5, 10],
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
  pd_fixed: "PD",
  pd_pps: "PPS",
  qc: "QC",
  afc: "AFC",
  fcp: "FCP",
  scp: "SCP",
  ufcs: "UFCS",
  usb_a: "USB-A",
  usb_a_qc: "QC",
  unknown: "IDLE",
  none: "IDLE",
};

const INACTIVE_PROTOCOLS = new Set(["", "idle", "unknown", "none", "off", "null", "unavailable", "pdo"]);

const SCENE_LABELS = {
  ai_mode: "AI MODE",
  all_ports_on: "ALL ON",
  c1_priority: "C1 PRIORITY",
  dual_c_fast: "DUAL C FAST",
  single_c1_max: "C1 MAX",
  low_power: "LOW POWER",
};

const IDLE_SCREEN_SUFFIXES = ["screen_off_when_idle", "screen_idle_off", "idle_screen_off", "screen_off", "auto_screen_off"];
const LOCK_ROT_SUFFIXES = ["lock_screen_orientation", "lock_screen_rotation", "screen_rotation_lock", "lock_rotation", "screen_rotation"];
const SCENE_SUFFIXES = ["scene_mode", "work_mode", "charging_mode", "mode"];
const MERGED_OUTPUT_SUFFIXES = ["c3_usb_a_merged_output", "c3_a1_merged_output", "merged_output"];

const CARD_CSS = `
  :host {
    display: block;
    --ct-surface: rgba(255, 255, 255, 0.045);
    --ct-surface-hover: rgba(255, 255, 255, 0.08);
    --ct-surface-active: rgba(255, 255, 255, 0.12);
    --ct-text: #f5f5f7;
    --ct-text-strong: #ffffff;
    --ct-text-soft: #d4d4d8;
    --ct-muted: #8e8e93;
    --ct-dim: #52525b;
    --ct-divider: rgba(255, 255, 255, 0.06);
    --ct-chip-bg: rgba(255, 255, 255, 0.06);
    --ct-chip-hover: rgba(255, 255, 255, 0.12);
    --ct-chip-sel-bg: #ffffff;
    --ct-chip-sel-fg: #09090b;
    --ct-dot-on: #ffffff;
  }

  :host([data-theme="light"]) {
    --ct-surface: rgba(15, 23, 42, 0.045);
    --ct-surface-hover: rgba(15, 23, 42, 0.08);
    --ct-surface-active: rgba(15, 23, 42, 0.12);
    --ct-text: #18181b;
    --ct-text-strong: #09090b;
    --ct-text-soft: #3f3f46;
    --ct-muted: #71717a;
    --ct-dim: #a1a1aa;
    --ct-divider: rgba(15, 23, 42, 0.08);
    --ct-chip-bg: rgba(15, 23, 42, 0.06);
    --ct-chip-hover: rgba(15, 23, 42, 0.12);
    --ct-chip-sel-bg: #18181b;
    --ct-chip-sel-fg: #ffffff;
    --ct-dot-on: #16a34a;
  }

  ha-card {
    display: block;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 8px 4px;
    color: var(--ct-text);
    font-family: var(--ha-font-family-body, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  .is-hidden {
    display: none !important;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 14px;
    padding: 0 2px;
  }

  .brand {
    display: flex;
    align-items: baseline;
    gap: 8px;
    min-width: 0;
  }

  .brand-title {
    font-weight: 700;
    font-size: 13px;
    letter-spacing: 0.1em;
    color: var(--ct-text);
  }

  .brand-sub {
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.04em;
    color: var(--ct-muted);
    white-space: nowrap;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 9px;
    border-radius: 999px;
    background: var(--ct-surface);
    border: none;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.06em;
    color: var(--ct-muted);
    font-variant-numeric: tabular-nums;
    font-family: inherit;
    line-height: 1.2;
  }

  .pill-btn {
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;
  }

  .pill-btn:hover {
    background: var(--ct-surface-hover);
    color: var(--ct-text);
  }

  .pill-btn:active {
    transform: scale(0.96);
  }

  .pill.is-online {
    color: var(--ct-text-soft);
  }

  .pill.is-online .dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--ct-dot-on);
  }

  .pill.is-offline {
    color: var(--ct-dim);
  }

  .pill.is-offline .dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--ct-dim);
  }

  .enable-all-btn {
    display: none;
    color: var(--ct-text);
    background: var(--ct-surface-active);
  }

  .enable-all-btn.is-visible {
    display: inline-flex;
  }

  /* Горизонтальный корпус устройства с дисплеем 3x2 и кнопкой "=" справа */
  .charger-stage {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 100%;
    padding: 4px 0 16px;
  }

  .charger-shell {
    position: relative;
    width: 100%;
    max-width: 440px;
    aspect-ratio: 2.5 / 1;
    min-height: 158px;
    padding: 8px 0 8px 8px;
    border-radius: 20px 8px 8px 20px;
    background: linear-gradient(155deg, #2a2a2e 0%, #1e1e21 50%, #161618 100%);
    box-shadow: inset 1px 1px 0 rgba(255, 255, 255, 0.06), 0 10px 24px rgba(0, 0, 0, 0.3);
    box-sizing: border-box;
    overflow: hidden;
    display: flex;
    align-items: stretch;
    transition: opacity 0.3s ease;
  }

  :host([data-theme="light"]) .charger-shell {
    box-shadow: inset 1px 1px 0 rgba(255, 255, 255, 0.12), 0 10px 24px rgba(15, 23, 42, 0.16);
  }

  .charger-stage.is-offline .charger-shell {
    opacity: 0.5;
  }

  .panel-face {
    flex: 1;
    background: #09090b;
    border-radius: 14px 0 0 14px;
    display: flex;
    align-items: stretch;
    padding: 6px 0 6px 6px;
    box-sizing: border-box;
    overflow: hidden;
  }

  .tft-section {
    flex: 0 0 61%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    box-sizing: border-box;
    padding: 2px 4px 2px 2px;
    border-right: 1px solid rgba(255, 255, 255, 0.02);
    touch-action: pan-y;
  }

  .tft-page {
    display: none;
    flex: 1;
    min-height: 0;
    box-sizing: border-box;
  }

  .tft-page.is-active {
    display: flex;
  }

  .tft-grid-3x2 {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 1fr);
    grid-template-areas:
      "summary summary a1"
      "c1      c2      c3";
    gap: 5px;
    height: 100%;
    min-height: 0;
  }

  /* Объединение ячеек C3 и A1 в корпусе (правый столбец: строки 1 и 2) */
  .tft-grid-3x2.is-merged-c3-a1 #tft-cell-usb_a {
    display: none;
  }

  .tft-grid-3x2.is-merged-c3-a1 #tft-cell-c3 {
    grid-area: 1 / 3 / 3 / 4 !important;
    border: 1.5px solid #48484e;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.05);
    justify-content: space-between;
    padding: 9px 8px;
  }

  .tft-grid-3x2.is-merged-c3-a1 #tft-cell-c3 .tft-cell-w {
    font-size: 17px;
  }

  .tft-grid-3x2.is-merged-c3-a1 #tft-cell-c3 .tft-cell-sub {
    font-size: 9.5px;
  }

  .tft-summary-box {
    grid-area: summary;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 5px 8px 5px 10px;
    background: none !important;
    border: none !important;
    box-shadow: none !important;
    min-width: 0;
  }

  .tft-total-wrap {
    display: flex;
    align-items: baseline;
    justify-content: center;
    gap: 2px;
    margin: 0 auto;
    cursor: pointer;
    border-radius: 5px;
    padding: 2px 4px;
    transition: background 0.15s ease;
  }

  .tft-total-wrap:hover {
    background: rgba(255, 255, 255, 0.06);
  }

  .tft-total-val {
    font-size: 30px;
    line-height: 0.95;
    font-weight: 700;
    letter-spacing: -0.03em;
    color: #ffffff;
    font-variant-numeric: tabular-nums;
  }

  .tft-total-unit {
    font-size: 12px;
    font-weight: 600;
    color: #8e8e93;
  }

  .tft-mode-btn {
    flex-shrink: 0;
    align-self: flex-start;
    margin-top: 0;
    font-size: 7.5px;
    font-weight: 600;
    letter-spacing: 0.05em;
    color: #8e8e93;
    background: rgba(255, 255, 255, 0.06);
    border: none;
    border-radius: 4px;
    padding: 3px 6px;
    cursor: pointer;
    font-family: inherit;
    white-space: nowrap;
    max-width: 74px;
    overflow: hidden;
    text-overflow: ellipsis;
    transition: background 0.15s ease, color 0.15s ease;
  }

  .tft-mode-btn:hover {
    background: rgba(255, 255, 255, 0.14);
    color: #ffffff;
  }

  .tft-cell {
    position: relative;
    border-radius: 7px;
    overflow: hidden;
    background: rgba(255, 255, 255, 0.045);
    padding: 7px 8px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-width: 0;
    min-height: 0;
    box-sizing: border-box;
    transition: background 0.15s ease, opacity 0.2s ease;
  }

  .tft-cell:hover {
    background: rgba(255, 255, 255, 0.085);
  }

  .tft-cell.is-off {
    opacity: 0.35;
  }

  .tft-cell.is-active {
    background: rgba(255, 255, 255, 0.085);
  }

  .tft-cell-bar {
    position: absolute;
    left: 0;
    bottom: 0;
    height: 2.5px;
    background: var(--p-accent, #ffffff);
    opacity: 0.9;
    transition: width 0.3s ease;
  }

  .tft-cell-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 3px;
    font-size: 9.5px;
    font-weight: 600;
    color: #8e8e93;
    line-height: 1.15;
  }

  .tft-cell-port {
    color: var(--p-accent, #e4e4e7);
    font-weight: 700;
    white-space: nowrap;
  }

  .tft-cell-w {
    font-size: 14px;
    font-weight: 700;
    color: #ffffff;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
    line-height: 1.15;
  }

  .tft-cell-sub {
    font-size: 9px;
    letter-spacing: -0.02em;
    color: #a1a1aa;
    font-variant-numeric: tabular-nums;
    line-height: 1.15;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tft-big-center {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 4px;
    cursor: pointer;
  }

  .tft-big-label {
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.09em;
    color: #8e8e93;
  }

  .tft-big-val {
    font-size: 32px;
    font-weight: 700;
    letter-spacing: -0.03em;
    color: #ffffff;
    font-variant-numeric: tabular-nums;
    line-height: 1.05;
  }

  .tft-big-sub {
    font-size: 11.5px;
    font-weight: 500;
    color: #a1a1aa;
    font-variant-numeric: tabular-nums;
  }

  .tft-page-2-layout {
    flex-direction: column;
    justify-content: space-between;
  }

  .tft-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    margin-bottom: 4px;
    padding-left: 10px;
    flex-shrink: 0;
  }

  .tft-settings-list {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
    gap: 4px;
    min-height: 0;
  }

  .tft-set-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    background: rgba(255, 255, 255, 0.045);
    border-radius: 6px;
    padding: 4px 8px;
    font-size: 10.5px;
    color: #e4e4e7;
    cursor: pointer;
    border: none;
    font-family: inherit;
    text-align: left;
    flex: 1;
    min-height: 0;
    transition: background 0.15s ease;
  }

  .tft-set-row:hover {
    background: rgba(255, 255, 255, 0.09);
  }

  .tft-set-row.is-disabled {
    opacity: 0.45;
  }

  .tft-set-val {
    font-weight: 700;
    color: #ffffff;
    font-size: 9.5px;
    white-space: nowrap;
  }

  .tft-dots {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 4px;
    margin-top: 4px;
    flex-shrink: 0;
  }

  .tft-dot {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    transition: background 0.2s ease, width 0.2s ease;
  }

  .tft-dot.is-active {
    width: 10px;
    border-radius: 2px;
    background: #ffffff;
  }

  .controls-section {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    padding: 8px 12px;
    min-height: 84px;
  }

  .tft-next-btn {
    background: transparent;
    border: none;
    outline: none;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
    width: 96px;
    height: 76px;
    min-width: 96px;
    min-height: 76px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    cursor: pointer;
    padding: 10px;
    box-sizing: border-box;
    border-radius: 12px;
    transition: transform 0.1s ease;
  }

  .tft-next-btn:hover,
  .tft-next-btn:focus,
  .tft-next-btn:focus-visible {
    background: transparent;
    outline: none;
  }

  .tft-next-btn:active {
    background: transparent;
    transform: scale(0.95);
  }

  .eq-bar {
    display: block;
    box-sizing: border-box;
    width: 56px;
    height: 4px;
    min-height: 4px;
    max-height: 4px;
    flex: 0 0 4px;
    border-radius: 2px;
    background: #ffffff;
    transform: none;
    pointer-events: none;
    transition: transform 0.1s ease;
  }

  .tft-next-btn:hover .eq-bar,
  .tft-next-btn:focus .eq-bar,
  .tft-next-btn:focus-visible .eq-bar {
    background: #ffffff;
  }

  /* Режим без корпуса (show_shell: false) — фиксированный размер экрана и всех страниц */
  .charger-stage.is-frameless .charger-shell {
    max-width: 196px;
    width: 196px;
    height: 222px;
    min-height: 222px;
    max-height: 222px;
    aspect-ratio: auto;
    padding: 0;
    border-radius: 16px;
    background: #09090b;
    box-shadow: none;
    overflow: hidden;
  }

  .charger-stage.is-frameless .panel-face {
    width: 100%;
    height: 100%;
    padding: 10px 8px 8px;
    border-radius: 16px;
    flex-direction: column;
    justify-content: space-between;
  }

  .charger-stage.is-frameless .tft-section {
    flex: 0 0 162px;
    width: 100%;
    height: 162px;
    min-height: 162px;
    max-height: 162px;
    padding: 0;
    border-right: none;
    overflow: hidden;
  }

  .charger-stage.is-frameless .tft-page {
    width: 100%;
    height: 100%;
    min-height: 0;
  }

  .charger-stage.is-frameless .tft-grid-3x2 {
    width: 100%;
    height: 100%;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: auto 1fr 1fr;
    grid-template-areas:
      "summary summary"
      "c1      c2"
      "c3      a1";
    gap: 5px;
  }

  /* Объединение ячеек C3 и A1 в режиме без корпуса (нижний ряд: столбцы 1 и 2) */
  .charger-stage.is-frameless .tft-grid-3x2.is-merged-c3-a1 #tft-cell-c3 {
    grid-area: 3 / 1 / 4 / 3 !important;
    border: 1.5px solid #48484e;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.05);
    padding: 5px 8px;
  }

  .charger-stage.is-frameless .tft-grid-3x2.is-merged-c3-a1 #tft-cell-c3 .tft-cell-w {
    font-size: 14px;
  }

  .charger-stage.is-frameless .tft-grid-3x2.is-merged-c3-a1 #tft-cell-c3 .tft-cell-sub {
    font-size: 9px;
  }

  .charger-stage.is-frameless .tft-summary-box {
    padding: 2px 4px 4px;
    background: none;
  }

  .charger-stage.is-frameless .tft-total-wrap {
    margin: 0;
    padding: 1px 3px;
  }

  .charger-stage.is-frameless .tft-total-val {
    font-size: 24px;
  }

  .charger-stage.is-frameless .tft-cell {
    padding: 5px 6px;
    border-radius: 8px;
  }

  .charger-stage.is-frameless .tft-cell-w {
    font-size: 13px;
  }

  .charger-stage.is-frameless .tft-cell-sub {
    font-size: 8.5px;
  }

  .charger-stage.is-frameless .tft-dots {
    display: flex;
    margin-top: 4px;
  }

  .charger-stage.is-frameless .controls-section {
    flex: 0 0 38px;
    width: 100%;
    height: 38px;
    min-height: 38px;
    max-height: 38px;
    padding: 2px 4px 0;
    justify-content: center;
    align-items: center;
  }

  .charger-stage.is-frameless .tft-next-btn {
    width: 64px;
    height: 28px;
    min-width: 64px;
    min-height: 28px;
    padding: 4px;
    gap: 5px;
    transform: none;
    background: transparent;
  }

  .charger-stage.is-frameless .tft-next-btn:hover,
  .charger-stage.is-frameless .tft-next-btn:focus,
  .charger-stage.is-frameless .tft-next-btn:focus-visible,
  .charger-stage.is-frameless .tft-next-btn:active {
    background: transparent;
    outline: none;
  }

  .charger-stage.is-frameless .tft-next-btn:active {
    transform: scale(0.95);
  }

  .charger-stage.is-frameless .eq-bar {
    width: 34px;
    height: 2px;
    min-height: 2px;
    max-height: 2px;
    flex: 0 0 2px;
    border-radius: 1px;
  }

  .ports-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .port-card {
    background: var(--ct-surface);
    border-radius: 14px;
    padding: 9px 12px;
    transition: background 0.15s ease, opacity 0.2s ease;
  }

  .port-card.is-off {
    opacity: 0.45;
  }

  .port-card.is-active {
    background: var(--ct-surface-hover);
  }

  .port-card.is-merged {
    border: 1px solid rgba(142, 142, 147, 0.22);
  }

  .port-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .port-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    cursor: pointer;
    flex: 1;
  }

  .port-badge {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: var(--ct-chip-bg);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
    color: var(--p-accent, var(--ct-muted));
    flex-shrink: 0;
  }

  .port-meta-inline {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  .port-name {
    font-size: 13px;
    font-weight: 600;
    color: var(--ct-text);
    white-space: nowrap;
  }

  .port-proto {
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: var(--ct-muted);
    background: var(--ct-chip-bg);
    padding: 1px 6px;
    border-radius: 4px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .port-card.is-active .port-proto,
  .port-card.is-merged .port-proto {
    color: var(--ct-text-strong);
    background: var(--ct-surface-active);
  }

  .port-right {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .port-session {
    font-size: 12px;
    font-weight: 600;
    color: var(--ct-text-soft);
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    text-align: right;
  }

  .port-session span {
    font-size: 10px;
    font-weight: 500;
    color: var(--ct-muted);
    margin-left: 2px;
  }

  .power-toggle {
    padding: 5px 10px;
    border-radius: 8px;
    border: none;
    background: var(--ct-chip-bg);
    color: var(--ct-muted);
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    cursor: pointer;
    font-family: inherit;
    min-width: 46px;
    transition: background 0.15s ease, color 0.15s ease;
  }

  .power-toggle:hover {
    background: var(--ct-chip-hover);
    color: var(--ct-text-strong);
  }

  .power-toggle.is-on {
    background: var(--ct-surface-active);
    color: var(--ct-text-strong);
  }

  .port-drawer {
    display: none;
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid var(--ct-divider);
    flex-direction: column;
    gap: 8px;
  }

  .port-card.is-expanded .port-drawer {
    display: flex;
  }

  .telemetry-strip {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .metric-chip {
    padding: 3px 8px;
    border-radius: 6px;
    border: none;
    background: var(--ct-chip-bg);
    color: var(--ct-text-soft);
    font-size: 10.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s ease, color 0.15s ease;
  }

  .metric-chip:hover {
    background: var(--ct-chip-hover);
    color: var(--ct-text-strong);
  }

  .drawer-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 11px;
    color: var(--ct-muted);
  }

  .drawer-chips {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .mini-chip {
    padding: 3px 7px;
    border-radius: 6px;
    border: none;
    background: var(--ct-surface);
    color: var(--ct-muted);
    font-size: 10px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s ease, color 0.15s ease;
  }

  .mini-chip:hover {
    background: var(--ct-chip-hover);
    color: var(--ct-text-strong);
  }

  .mini-chip.is-selected {
    background: var(--ct-chip-sel-bg);
    color: var(--ct-chip-sel-fg);
  }
`;

const EDITOR_CSS = `
  .editor-wrap {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 6px 2px;
    color: var(--primary-text-color, #f5f5f7);
    font-family: var(--ha-font-family-body, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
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
    color: var(--secondary-text-color, #9ca3af);
  }

  .field input,
  .field select {
    padding: 7px 9px;
    border-radius: 8px;
    border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.14));
    background: var(--card-background-color, #18181b);
    color: var(--primary-text-color, #f5f5f7);
    font-size: 13px;
    font-family: inherit;
  }
`;

class CuktechChargerCardMinimalEditor extends HTMLElement {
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
      title: "CUKTECH 10 ULTRA",
      show_header: true,
      show_active: true,
      show_lang: true,
      show_ports: true,
      show_shell: true,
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
            <input type="checkbox" id="ed-show-lang" />
            <span id="ed-lbl-lang">${this._t("cfgShowLang")}</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="ed-show-ports" />
            <span id="ed-lbl-ports">${this._t("cfgShowPorts")}</span>
          </label>
          <label class="check-row">
            <input type="checkbox" id="ed-show-shell" />
            <span id="ed-lbl-shell">${this._t("cfgShowShell")}</span>
          </label>
        </div>

        <div class="fields-grid">
          <label class="field">
            <span>Prefix</span>
            <input type="text" id="ed-prefix" placeholder="auto" />
          </label>
          <label class="field">
            <span>Title</span>
            <input type="text" id="ed-title" placeholder="CUKTECH 10 ULTRA" />
          </label>
          <label class="field">
            <span>Theme</span>
            <select id="ed-theme">
              <option value="auto">auto</option>
              <option value="dark">dark</option>
              <option value="light">light</option>
            </select>
          </label>
          <label class="field">
            <span>Language</span>
            <select id="ed-language">
              <option value="">auto</option>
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

    this.shadowRoot.getElementById("ed-show-lang")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.show_lang = Boolean(e.target.checked);
      });
    });

    this.shadowRoot.getElementById("ed-show-ports")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.show_ports = Boolean(e.target.checked);
      });
    });

    this.shadowRoot.getElementById("ed-show-shell")?.addEventListener("change", (e) => {
      emitUpdate((cfg) => {
        cfg.show_shell = Boolean(e.target.checked);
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
      emitUpdate((cfg) => {
        cfg.title = e.target.value;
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
    const lEl = root.getElementById("ed-show-lang");
    const pEl = root.getElementById("ed-show-ports");
    const sEl = root.getElementById("ed-show-shell");
    if (hEl) hEl.checked = this._config.show_header !== false;
    if (aEl) aEl.checked = this._config.show_active !== false;
    if (lEl) lEl.checked = this._config.show_lang !== false;
    if (pEl) pEl.checked = this._config.show_ports !== false;
    if (sEl) sEl.checked = this._config.show_shell !== false;

    const lblH = root.getElementById("ed-lbl-header");
    const lblA = root.getElementById("ed-lbl-active");
    const lblL = root.getElementById("ed-lbl-lang");
    const lblP = root.getElementById("ed-lbl-ports");
    const lblS = root.getElementById("ed-lbl-shell");
    if (lblH) lblH.textContent = this._t("cfgShowHeader");
    if (lblA) lblA.textContent = this._t("cfgShowActive");
    if (lblL) lblL.textContent = this._t("cfgShowLang");
    if (lblP) lblP.textContent = this._t("cfgShowPorts");
    if (lblS) lblS.textContent = this._t("cfgShowShell");

    const preEl = root.getElementById("ed-prefix");
    const titEl = root.getElementById("ed-title");
    const thmEl = root.getElementById("ed-theme");
    const lngEl = root.getElementById("ed-language");
    if (preEl && root.activeElement !== preEl) preEl.value = this._config.prefix || this._config.device_prefix || "";
    if (titEl && root.activeElement !== titEl) titEl.value = this._config.title || "";
    if (thmEl) thmEl.value = this._config.theme || "auto";
    if (lngEl) lngEl.value = this._config.language || "";
  }
}

class CuktechChargerCardMinimal extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._expandedPort = null;
    this._tftPage = 0;
    this._lastSig = null;
    this._lang = this._loadLang();
    this._swipeStartX = null;
    this._swipeStartY = null;
    this._suppressClick = false;
    this._onLocationChanged = this._handleLocationPopupCleanup.bind(this);
  }

  connectedCallback() {
    window.addEventListener("location-changed", this._onLocationChanged);
    window.addEventListener("popstate", this._onLocationChanged);
  }

  disconnectedCallback() {
    window.removeEventListener("location-changed", this._onLocationChanged);
    window.removeEventListener("popstate", this._onLocationChanged);
  }

  _handleLocationPopupCleanup() {
    if (!this._navigatingToDevice) return;
    setTimeout(() => {
      this._fireBrowserMod("close_popup");
    }, 60);
  }

  static getConfigElement() {
    return document.createElement(EDITOR_TAG);
  }

  static getStubConfig() {
    return {
      title: "CUKTECH 10 ULTRA",
      show_header: true,
      show_active: true,
      show_lang: true,
      show_ports: true,
      show_shell: true,
    };
  }

  setConfig(config) {
    this._config = {
      title: "CUKTECH 10 ULTRA",
      show_header: true,
      show_active: true,
      show_lang: true,
      show_ports: true,
      show_shell: true,
      ...(config || {}),
    };
    if (this._config.language && I18N[this._config.language]) {
      this._lang = this._config.language;
    }
    this._lastSig = null;
    this._renderSkeleton();
    this._applyVisibility();
    this._update();
  }

  set hass(hass) {
    this._hass = hass;
    this._update();
  }

  getCardSize() {
    let size = 1;
    if (this._config.show_header !== false) size += 1;
    if (this._config.show_shell !== false) size += 2;
    if (this._config.show_ports !== false) size += 4;
    return size;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
      rows: "auto",
    };
  }

  _isDarkMode() {
    const mode = String(this._config?.theme || "auto").toLowerCase();
    if (mode === "light") return false;
    if (mode === "dark") return true;
    return this._hass?.themes?.darkMode !== false;
  }

  _loadLang() {
    try {
      const saved = window.localStorage?.getItem(LANG_STORAGE_KEY);
      if (saved && LANG_ORDER.includes(saved)) return saved;
    } catch (_) {
      // ignore storage errors
    }
    return "en";
  }

  _cycleLang() {
    const idx = LANG_ORDER.indexOf(this._lang);
    this._lang = LANG_ORDER[(idx + 1) % LANG_ORDER.length];
    try {
      window.localStorage?.setItem(LANG_STORAGE_KEY, this._lang);
    } catch (_) {
      // ignore storage errors
    }
    this._lastSig = null;
    this._update();
  }

  _t(key) {
    const dict = I18N[this._lang] || I18N.en;
    return dict[key] || I18N.en[key] || key;
  }

  _resolvePrefix() {
    const raw = this._config.prefix || this._config.device_prefix;
    if (raw) {
      return String(raw).trim().replace(/^(sensor|binary_sensor|switch)\./, "");
    }
    if (!this._hass?.states) return null;
    for (const entityId of Object.keys(this._hass.states)) {
      if (entityId.startsWith("sensor.") && entityId.endsWith("_total_power")) {
        const candidate = entityId.slice("sensor.".length, -"_total_power".length);
        if (
          this._hass.states[`switch.${candidate}_port_c1_power`] ||
          this._hass.states[`switch.${candidate}_c1_port`]
        ) {
          return candidate;
        }
      }
    }
    return null;
  }

  _entityId(domain, suffix, prefix = this._resolvePrefix()) {
    return prefix ? `${domain}.${prefix}_${suffix}` : "";
  }

  _state(domain, suffix, prefix = this._resolvePrefix()) {
    if (!this._hass?.states || !prefix) return null;
    return this._hass.states[`${domain}.${prefix}_${suffix}`] || null;
  }

  _findEntity(domain, suffixes, prefix = this._resolvePrefix()) {
    if (!this._hass?.states || !prefix) return null;
    for (const sfx of suffixes) {
      const st = this._state(domain, sfx, prefix);
      if (st) return st;
    }
    return null;
  }

  _portSwitchEntity(portKey, prefix) {
    const candidates =
      portKey === "usb_a"
        ? ["port_usb_a_power", "usb_a_port"]
        : [`port_${portKey}_power`, `${portKey}_port`];
    const found = this._findEntity("switch", candidates, prefix);
    return found?.entity_id || this._entityId("switch", candidates[0], prefix);
  }

  _autoOffEntity(portKey, prefix) {
    const candidates = [`${portKey}_auto_off_below_power`, `${portKey}_auto_off_power`];
    const found = this._findEntity("number", candidates, prefix);
    return found?.entity_id || this._entityId("number", candidates[0], prefix);
  }

  _numState(domain, suffix, fallback = 0, prefix = this._resolvePrefix()) {
    const st = this._state(domain, suffix, prefix);
    if (!st || st.state === "unavailable" || st.state === "unknown") return fallback;
    const v = parseFloat(st.state);
    return Number.isFinite(v) ? v : fallback;
  }

  _num(suffix, fallback = 0, prefix = this._resolvePrefix()) {
    return this._numState("sensor", suffix, fallback, prefix);
  }

  _portCap(port, prefix) {
    const cap = this._num(`${port.key}_pdo_cap`, NaN, prefix);
    return Number.isFinite(cap) && cap > 0 ? cap : null;
  }

  _sessionWh(portKey, prefix) {
    for (const suffix of [`${portKey}_session_energy`, `${portKey}_energy`]) {
      const st = this._state("sensor", suffix, prefix);
      if (st && st.state !== "unavailable" && st.state !== "unknown") {
        const v = parseFloat(st.state);
        if (Number.isFinite(v)) return v;
      }
    }
    return 0;
  }

  _isEntityOn(entityId, defaultVal = true) {
    if (!this._hass?.states || !entityId) return defaultVal;
    const st = this._hass.states[entityId];
    if (!st || st.state === "unavailable" || st.state === "unknown") return defaultVal;
    return st.state === "on";
  }

  _isOn(domain, suffix, defaultVal = true, prefix = this._resolvePrefix()) {
    return this._isEntityOn(this._entityId(domain, suffix, prefix), defaultVal);
  }

  _moreInfo(entityId) {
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

  _fireBrowserMod(command, extra = {}) {
    this.dispatchEvent(
      new CustomEvent("browser_mod", {
        bubbles: true,
        composed: true,
        detail: { browser_mod_command: command, ...extra },
      })
    );
    this.dispatchEvent(
      new CustomEvent("ll-custom", {
        bubbles: true,
        composed: true,
        detail: { browser_mod: { service: `browser_mod.${command}`, data: extra } },
      })
    );
  }

  async _closeBrowserModPopups() {
    this._fireBrowserMod("close_popup");

    if (this._hass?.services?.browser_mod?.close_popup) {
      try {
        await this._hass.callService("browser_mod", "close_popup", {});
      } catch (_) {
        // ignore service errors
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 80));
    this._fireBrowserMod("close_popup");

    window.dispatchEvent(
      new CustomEvent("hass-more-info", {
        bubbles: true,
        composed: true,
        detail: { entityId: null },
      })
    );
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

  async _openDevicePage(portKey) {
    const prefix = this._resolvePrefix();
    const deviceId = this._findDeviceId([
      this._entityId("sensor", `${portKey}_power`, prefix),
      this._entityId("sensor", `${portKey}_voltage`, prefix),
      this._entityId("sensor", `${portKey}_session_energy`, prefix),
      this._entityId("number", `${portKey}_power_off_timer`, prefix),
      this._portSwitchEntity(portKey, prefix),
      this._entityId("sensor", "total_power", prefix),
    ]);
    const target = deviceId ? `/config/devices/device/${deviceId}` : "/config/devices";

    this._navigatingToDevice = true;
    await this._closeBrowserModPopups();
    await new Promise((resolve) => setTimeout(resolve, 120));

    this._navigate(target);

    setTimeout(() => {
      this._fireBrowserMod("close_popup");
    }, 200);

    setTimeout(() => {
      this._navigatingToDevice = false;
    }, 1200);
  }

  _callService(domain, service, data) {
    if (!this._hass) return;
    this._hass.callService(domain, service, data);
  }

  _toggleByCandidates(domain, suffixes) {
    const st = this._findEntity(domain, suffixes);
    if (!st) return;
    const svcDomain = st.entity_id.split(".")[0];
    this._callService(svcDomain, "toggle", { entity_id: st.entity_id });
  }

  _openByCandidates(domain, suffixes) {
    const st = this._findEntity(domain, suffixes);
    if (!st) return;
    this._moreInfo(st.entity_id);
  }

  _togglePort(portKey) {
    const prefix = this._resolvePrefix();
    const entityId = this._portSwitchEntity(portKey, prefix);
    if (entityId) this._callService("switch", "toggle", { entity_id: entityId });
  }

  _enableAllPorts() {
    const prefix = this._resolvePrefix();
    if (!prefix) return;
    const btn = this._state("button", "enable_all_ports", prefix);
    if (btn) {
      this._callService("button", "press", { entity_id: btn.entity_id });
      return;
    }
    const offIds = PORTS.map((p) => this._portSwitchEntity(p.key, prefix)).filter(
      (eid) => eid && !this._isEntityOn(eid, true)
    );
    if (offIds.length) {
      this._callService("switch", "turn_on", { entity_id: offIds });
    }
  }

  _setTftPage(pageIdx) {
    const next = ((pageIdx % 3) + 3) % 3;
    if (next === this._tftPage) return;
    this._tftPage = next;
    this._lastSig = null;
    this._update();
  }

  _cycleTftPage() {
    this._setTftPage(this._tftPage + 1);
  }

  _applyVisibility() {
    if (!this._initialized) return;
    const root = this.shadowRoot;
    const showHeader = this._config.show_header !== false;
    const showActive = this._config.show_active !== false;
    const showLang = this._config.show_lang !== false;
    const showPorts = this._config.show_ports !== false;
    const showShell = this._config.show_shell !== false;

    root.getElementById("card-header")?.classList.toggle("is-hidden", !showHeader);
    root.getElementById("brand-sub")?.classList.toggle("is-hidden", !showActive);
    root.getElementById("lang-btn")?.classList.toggle("is-hidden", !showLang);
    root.getElementById("ports-list")?.classList.toggle("is-hidden", !showPorts);

    const stage = root.getElementById("charger-stage");
    if (stage) {
      stage.classList.toggle("is-frameless", !showShell);
    }

    const nextBtn = root.getElementById("tft-next-btn");
    if (nextBtn && !nextBtn.querySelector(".eq-bar")) {
      nextBtn.innerHTML = `<span class="eq-bar"></span><span class="eq-bar"></span>`;
    }
  }

  _renderSkeleton() {
    if (this._initialized) return;
    this._initialized = true;

    this.shadowRoot.innerHTML = `
      <style>${CARD_CSS}</style>
      <ha-card>
        <div class="header" id="card-header">
          <div class="brand">
            <span class="brand-title" id="brand-title">CUKTECH 10 ULTRA</span>
            <span class="brand-sub" id="brand-sub">0 ACTIVE</span>
          </div>
          <div class="header-actions">
            <button type="button" class="pill pill-btn enable-all-btn" id="enable-all-btn">ALL ON</button>
            <div class="pill is-online" id="ble-pill">
              <span class="dot"></span>
              <span id="ble-text">ONLINE</span>
            </div>
            <button type="button" class="pill pill-btn" id="lang-btn">EN</button>
          </div>
        </div>

        <div class="charger-stage" id="charger-stage">
          <div class="charger-shell" id="charger-shell">
            <div class="panel-face">
              <div class="tft-section" id="tft-section">
                <div class="tft-page is-active" id="tft-page-0">
                  <div class="tft-grid-3x2" id="tft-grid">
                    <div class="tft-summary-box">
                      <div class="tft-total-wrap" id="tft-total-click">
                        <span class="tft-total-val" id="tft-total-val">0</span>
                        <span class="tft-total-unit">W</span>
                      </div>
                      <button type="button" class="tft-mode-btn" id="tft-scene-btn">AI MODE</button>
                    </div>
                    ${PORTS.map(
                      (p) => `
                      <div class="tft-cell" style="grid-area:${p.area};--p-accent:${p.accent}" data-port="${p.key}" id="tft-cell-${p.key}">
                        <div class="tft-cell-bar" id="tft-bar-${p.key}" style="width:0%"></div>
                        <div class="tft-cell-head">
                          <span class="tft-cell-port" id="tft-port-lbl-${p.key}">${p.short}</span>
                          <span id="tft-proto-${p.key}">IDLE</span>
                        </div>
                        <div class="tft-cell-w" id="tft-w-${p.key}">0W</div>
                        <div class="tft-cell-sub" id="tft-va-${p.key}">0.0V·0.0A</div>
                      </div>
                    `
                    ).join("")}
                  </div>
                </div>

                <div class="tft-page" id="tft-page-1">
                  <div class="tft-big-center" id="tft-big-click">
                    <span class="tft-big-label" id="tft-big-label">TOTAL OUTPUT</span>
                    <div class="tft-big-val"><span id="tft-big-w">0</span><span style="font-size:15px;color:#8e8e93;margin-left:3px;">W</span></div>
                    <span class="tft-big-sub" id="tft-big-sub">0.0 Wh</span>
                  </div>
                </div>

                <div class="tft-page tft-page-2-layout" id="tft-page-2">
                  <div class="tft-top">
                    <span class="tft-big-label" id="tft-hw-title">SETTINGS</span>
                  </div>
                  <div class="tft-settings-list">
                    <button type="button" class="tft-set-row" id="hw-idle-btn">
                      <span id="hw-idle-lbl">Idle screen off</span>
                      <span class="tft-set-val" id="hw-idle-val">—</span>
                    </button>
                    <button type="button" class="tft-set-row" id="hw-rot-btn">
                      <span id="hw-rot-lbl">Lock rotation</span>
                      <span class="tft-set-val" id="hw-rot-val">—</span>
                    </button>
                    <button type="button" class="tft-set-row" id="hw-scene-btn">
                      <span id="hw-scene-lbl">Scene mode</span>
                      <span class="tft-set-val" id="hw-scene-val">—</span>
                    </button>
                  </div>
                </div>

                <div class="tft-dots">
                  <span class="tft-dot is-active" id="tft-dot-0"></span>
                  <span class="tft-dot" id="tft-dot-1"></span>
                  <span class="tft-dot" id="tft-dot-2"></span>
                </div>
              </div>

              <div class="controls-section">
                <button type="button" class="tft-next-btn" id="tft-next-btn" aria-label="Switch screen">
                  <span class="eq-bar"></span>
                  <span class="eq-bar"></span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="ports-list" id="ports-list">
          ${PORTS.map(
            (p) => `
            <div class="port-card" style="--p-accent:${p.accent}" id="port-card-${p.key}">
              <div class="port-main">
                <div class="port-left" data-expand="${p.key}">
                  <div class="port-badge">${p.short}</div>
                  <div class="port-meta-inline">
                    <span class="port-name">${p.label}</span>
                    <span class="port-proto" id="port-proto-${p.key}">IDLE</span>
                  </div>
                </div>
                <div class="port-right">
                  <div class="port-session" data-history="${p.key}" id="port-session-${p.key}">0.0<span>Wh</span></div>
                  <button type="button" class="power-toggle" data-toggle="${p.key}" id="port-toggle-${p.key}">ON</button>
                </div>
              </div>

              <div class="port-drawer">
                <div class="telemetry-strip">
                  <button type="button" class="metric-chip" data-sensor="${p.key}_power" id="m-w-${p.key}">0.0 W</button>
                  <button type="button" class="metric-chip" data-sensor="${p.key}_voltage" id="m-v-${p.key}">0.0 V</button>
                  <button type="button" class="metric-chip" data-sensor="${p.key}_current" id="m-a-${p.key}">0.0 A</button>
                </div>
                <div class="drawer-row">
                  <span class="lbl-auto-off">Auto-off (W)</span>
                  <div class="drawer-chips">
                    <button type="button" class="mini-chip" data-autooff="${p.key}:0">Off</button>
                    ${p.autoOffPresets
                      .map((w) => `<button type="button" class="mini-chip" data-autooff="${p.key}:${w}">${w}W</button>`)
                      .join("")}
                    <button type="button" class="mini-chip" data-limit-mode="${p.key}" id="limit-mode-${p.key}">Always</button>
                  </div>
                </div>
                <div class="drawer-row">
                  <span class="lbl-timer">Timer (min)</span>
                  <div class="drawer-chips">
                    <button type="button" class="mini-chip" data-timer="${p.key}:0">Off</button>
                    <button type="button" class="mini-chip" data-timer="${p.key}:30">30m</button>
                    <button type="button" class="mini-chip" data-timer="${p.key}:60">60m</button>
                    <button type="button" class="mini-chip" data-timer="${p.key}:120">120m</button>
                  </div>
                </div>
                <div class="drawer-row">
                  <span class="lbl-protocols">Protocols</span>
                  <div class="drawer-chips">
                    ${p.protocols
                      .map(
                        (pr) =>
                          `<button type="button" class="mini-chip" data-proto-sw="${pr.suffix}" id="proto-sw-${pr.suffix}">${pr.label}</button>`
                      )
                      .join("")}
                    <button type="button" class="mini-chip" data-port-link="${p.key}">↗</button>
                  </div>
                </div>
              </div>
            </div>
          `
          ).join("")}
        </div>
      </ha-card>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    const root = this.shadowRoot;
    const section = root.getElementById("tft-section");

    section?.addEventListener("pointerdown", (e) => {
      this._swipeStartX = e.clientX;
      this._swipeStartY = e.clientY;
      this._suppressClick = false;
    });

    section?.addEventListener("pointerup", (e) => {
      if (this._swipeStartX === null || this._swipeStartY === null) return;
      const dx = e.clientX - this._swipeStartX;
      const dy = e.clientY - this._swipeStartY;
      this._swipeStartX = null;
      this._swipeStartY = null;

      if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        this._suppressClick = true;
        if (dx < 0) {
          this._setTftPage(this._tftPage + 1);
        } else {
          this._setTftPage(this._tftPage - 1);
        }
        setTimeout(() => {
          this._suppressClick = false;
        }, 50);
      }
    });

    root.getElementById("lang-btn")?.addEventListener("click", () => this._cycleLang());
    root.getElementById("enable-all-btn")?.addEventListener("click", () => this._enableAllPorts());
    root.getElementById("tft-next-btn")?.addEventListener("click", () => this._cycleTftPage());

    root.getElementById("tft-total-click")?.addEventListener("click", () => {
      if (this._suppressClick) return;
      this._moreInfo(this._entityId("sensor", "total_power"));
    });

    root.getElementById("tft-big-click")?.addEventListener("click", () => {
      if (this._suppressClick) return;
      this._moreInfo(this._entityId("sensor", "total_power"));
    });

    root.getElementById("tft-scene-btn")?.addEventListener("click", (e) => {
      if (this._suppressClick) return;
      e.stopPropagation();
      this._openByCandidates("select", SCENE_SUFFIXES);
    });

    root.getElementById("hw-scene-btn")?.addEventListener("click", () => {
      if (this._suppressClick) return;
      this._openByCandidates("select", SCENE_SUFFIXES);
    });

    root.getElementById("hw-idle-btn")?.addEventListener("click", () => {
      if (this._suppressClick) return;
      this._toggleByCandidates("switch", IDLE_SCREEN_SUFFIXES);
    });

    root.getElementById("hw-rot-btn")?.addEventListener("click", () => {
      if (this._suppressClick) return;
      this._toggleByCandidates("switch", LOCK_ROT_SUFFIXES);
    });

    root.querySelectorAll(".tft-cell").forEach((cell) => {
      cell.addEventListener("click", () => {
        if (this._suppressClick) return;
        const port = cell.getAttribute("data-port");
        if (port) this._togglePort(port);
      });
    });

    root.querySelectorAll("[data-toggle]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const port = btn.getAttribute("data-toggle");
        if (port) this._togglePort(port);
      });
    });

    root.querySelectorAll("[data-expand]").forEach((el) => {
      el.addEventListener("click", () => {
        const port = el.getAttribute("data-expand");
        this._expandedPort = this._expandedPort === port ? null : port;
        this._lastSig = null;
        this._update();
      });
    });

    root.querySelectorAll("[data-sensor]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const suffix = btn.getAttribute("data-sensor");
        if (suffix) this._moreInfo(this._entityId("sensor", suffix));
      });
    });

    root.querySelectorAll("[data-port-link]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const port = btn.getAttribute("data-port-link");
        if (port) this._openDevicePage(port);
      });
    });

    root.querySelectorAll("[data-history]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const port = el.getAttribute("data-history");
        if (!port) return;
        const sessionSt = this._state("sensor", `${port}_session_energy`);
        this._moreInfo(sessionSt ? sessionSt.entity_id : this._entityId("sensor", `${port}_energy`));
      });
    });

    root.querySelectorAll("[data-autooff]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const [port, val] = btn.getAttribute("data-autooff").split(":");
        const prefix = this._resolvePrefix();
        const entityId = this._autoOffEntity(port, prefix);
        if (entityId) {
          this._callService("number", "set_value", {
            entity_id: entityId,
            value: Number(val),
          });
        }
      });
    });

    root.querySelectorAll("[data-limit-mode]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const port = btn.getAttribute("data-limit-mode");
        const st = this._state("select", `${port}_charge_limit_mode`);
        const nextOpt = st?.state === "always" ? "once" : "always";
        this._callService("select", "select_option", {
          entity_id: this._entityId("select", `${port}_charge_limit_mode`),
          option: nextOpt,
        });
      });
    });

    root.querySelectorAll("[data-timer]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const [port, val] = btn.getAttribute("data-timer").split(":");
        this._callService("number", "set_value", {
          entity_id: this._entityId("number", `${port}_power_off_timer`),
          value: Number(val),
        });
      });
    });

    root.querySelectorAll("[data-proto-sw]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const suffix = btn.getAttribute("data-proto-sw");
        this._callService("switch", "toggle", {
          entity_id: this._entityId("switch", suffix),
        });
      });
    });
  }

  _update() {
    if (!this._initialized) return;
    const isDark = this._isDarkMode();
    this.setAttribute("data-theme", isDark ? "dark" : "light");

    if (!this._hass) return;
    const root = this.shadowRoot;
    const prefix = this._resolvePrefix();

    if (!prefix) {
      const subEl = root.getElementById("brand-sub");
      if (subEl) subEl.textContent = this._t("notFound");
      root.getElementById("charger-stage")?.classList.add("is-offline");
      return;
    }

    const totalSt = this._state("sensor", "total_power", prefix);
    const totalEnergySt = this._state("sensor", "total_energy", prefix);
    const sceneSt = this._findEntity("select", SCENE_SUFFIXES, prefix);
    const idleSt = this._findEntity("switch", IDLE_SCREEN_SUFFIXES, prefix);
    const rotSt = this._findEntity("switch", LOCK_ROT_SUFFIXES, prefix);
    const mergedSt = this._findEntity("binary_sensor", MERGED_OUTPUT_SUFFIXES, prefix);

    const portSig = PORTS.map((p) => {
      const swId = this._portSwitchEntity(p.key, prefix);
      const aoId = this._autoOffEntity(p.key, prefix);
      return [
        this._hass.states[swId]?.state,
        this._state("sensor", `${p.key}_power`, prefix)?.state,
        this._state("sensor", `${p.key}_voltage`, prefix)?.state,
        this._state("sensor", `${p.key}_current`, prefix)?.state,
        this._state("sensor", `${p.key}_protocol`, prefix)?.state,
        this._state("sensor", `${p.key}_pdo_cap`, prefix)?.state,
        this._state("sensor", `${p.key}_session_energy`, prefix)?.state,
        this._hass.states[aoId]?.state,
        this._state("select", `${p.key}_charge_limit_mode`, prefix)?.state,
        this._state("number", `${p.key}_power_off_timer`, prefix)?.state,
        p.protocols.map((pr) => this._state("switch", pr.suffix, prefix)?.state),
      ];
    });

    const sig = JSON.stringify({
      dark: isDark,
      lang: this._lang,
      tftPage: this._tftPage,
      expanded: this._expandedPort,
      title: this._config.title || "",
      showHeader: this._config.show_header !== false,
      showActive: this._config.show_active !== false,
      showLang: this._config.show_lang !== false,
      showPorts: this._config.show_ports !== false,
      showShell: this._config.show_shell !== false,
      prefix,
      total: totalSt?.state,
      energy: totalEnergySt?.state,
      scene: sceneSt?.state,
      idle: idleSt?.state,
      rot: rotSt?.state,
      merged: mergedSt?.state,
      portSig,
    });
    if (sig === this._lastSig) return;
    this._lastSig = sig;

    this._applyVisibility();

    const titleEl = root.getElementById("brand-title");
    if (titleEl) titleEl.textContent = this._config.title || "CUKTECH 10 ULTRA";

    const langBtn = root.getElementById("lang-btn");
    if (langBtn) langBtn.textContent = this._t("code");

    const online = Boolean(totalSt && totalSt.state !== "unavailable" && totalSt.state !== "unknown");
    const totalW = this._num("total_power", 0, prefix);
    const isMerged = mergedSt?.state === "on";

    const tftGrid = root.getElementById("tft-grid");
    if (tftGrid) {
      tftGrid.classList.toggle("is-merged-c3-a1", isMerged);
    }

    const blePill = root.getElementById("ble-pill");
    const bleText = root.getElementById("ble-text");
    const stage = root.getElementById("charger-stage");

    if (blePill && bleText) {
      blePill.className = `pill ${online ? "is-online" : "is-offline"}`;
      bleText.textContent = online ? this._t("bleLive") : this._t("offline");
    }
    if (stage) {
      stage.classList.toggle("is-offline", !online);
    }

    for (let i = 0; i < 3; i++) {
      root.getElementById(`tft-page-${i}`)?.classList.toggle("is-active", this._tftPage === i);
      root.getElementById(`tft-dot-${i}`)?.classList.toggle("is-active", this._tftPage === i);
    }

    const totalValEl = root.getElementById("tft-total-val");
    if (totalValEl) totalValEl.textContent = totalW >= 100 ? Math.round(totalW) : totalW.toFixed(1).replace(/\.0$/, "");

    const bigWEl = root.getElementById("tft-big-w");
    if (bigWEl) bigWEl.textContent = totalW.toFixed(1).replace(/\.0$/, "");

    const bigLblEl = root.getElementById("tft-big-label");
    if (bigLblEl) bigLblEl.textContent = this._t("totalOutput");

    const totalEnergyWh = this._num("total_energy", 0, prefix) * 1000;
    const bigSubEl = root.getElementById("tft-big-sub");
    if (bigSubEl) {
      const formattedTotalWh = totalEnergyWh >= 100 ? totalEnergyWh.toFixed(0) : totalEnergyWh.toFixed(1);
      bigSubEl.textContent = `${formattedTotalWh} ${this._t("sessionUnit")}`;
    }

    const sceneRaw = String(sceneSt?.state || "").trim().toLowerCase();
    const sceneText =
      SCENE_LABELS[sceneRaw] ||
      (sceneRaw && sceneRaw !== "unavailable" && sceneRaw !== "unknown" ? sceneRaw.toUpperCase() : "AI MODE");
    const tftSceneBtn = root.getElementById("tft-scene-btn");
    if (tftSceneBtn) tftSceneBtn.textContent = sceneText;

    const hwTitle = root.getElementById("tft-hw-title");
    if (hwTitle) hwTitle.textContent = this._t("hwSettings");
    const hwIdleLbl = root.getElementById("hw-idle-lbl");
    if (hwIdleLbl) hwIdleLbl.textContent = this._t("screenIdle");
    const hwRotLbl = root.getElementById("hw-rot-lbl");
    if (hwRotLbl) hwRotLbl.textContent = this._t("lockOrient");
    const hwSceneLbl = root.getElementById("hw-scene-lbl");
    if (hwSceneLbl) hwSceneLbl.textContent = this._t("sceneLabel");

    const hwIdleBtn = root.getElementById("hw-idle-btn");
    const hwIdleVal = root.getElementById("hw-idle-val");
    if (hwIdleBtn && hwIdleVal) {
      hwIdleBtn.classList.toggle("is-disabled", !idleSt);
      hwIdleVal.textContent = idleSt
        ? idleSt.state === "on"
          ? this._t("onState")
          : this._t("offState")
        : "—";
    }

    const hwRotBtn = root.getElementById("hw-rot-btn");
    const hwRotVal = root.getElementById("hw-rot-val");
    if (hwRotBtn && hwRotVal) {
      hwRotBtn.classList.toggle("is-disabled", !rotSt);
      hwRotVal.textContent = rotSt
        ? rotSt.state === "on"
          ? this._t("onState")
          : this._t("offState")
        : "—";
    }

    const hwSceneBtn = root.getElementById("hw-scene-btn");
    const hwSceneVal = root.getElementById("hw-scene-val");
    if (hwSceneBtn && hwSceneVal) {
      hwSceneBtn.classList.toggle("is-disabled", !sceneSt);
      hwSceneVal.textContent = sceneSt ? sceneText : "—";
    }

    let activeCount = 0;
    let anyPortOff = false;

    PORTS.forEach((p) => {
      const swEntity = this._portSwitchEntity(p.key, prefix);
      const isSwOn = this._isEntityOn(swEntity, true);
      if (!isSwOn) anyPortOff = true;

      const capW = this._portCap(p, prefix);
      const capFormatted = capW !== null ? (Number.isInteger(capW) ? capW : capW.toFixed(1)) : null;
      const barDenom = capW !== null ? capW : p.maxW;
      const w = this._num(`${p.key}_power`, 0, prefix);
      const v = this._num(`${p.key}_voltage`, 0, prefix);
      const a = this._num(`${p.key}_current`, 0, prefix);
      const sessionWh = this._sessionWh(p.key, prefix);

      const protoSt = this._state("sensor", `${p.key}_protocol`, prefix);
      const protoRaw = String(protoSt?.state ?? "").trim().toLowerCase();
      const hasProtocol = !INACTIVE_PROTOCOLS.has(protoRaw);
      const protoLabel = hasProtocol
        ? PROTOCOL_LABELS[protoRaw] || protoSt.state.trim().toUpperCase()
        : "IDLE";

      const isMergedPort = isMerged && (p.key === "c3" || p.key === "usb_a");
      const isActive = isSwOn && (hasProtocol || w > 0.3 || isMergedPort);
      if (isActive && !(isMerged && p.key === "usb_a")) {
        activeCount++;
      }

      const tftPortLbl = root.getElementById(`tft-port-lbl-${p.key}`);
      if (tftPortLbl) {
        tftPortLbl.textContent = p.key === "c3" && isMerged ? this._t("mergedTag") : p.short;
      }

      const tftCell = root.getElementById(`tft-cell-${p.key}`);
      if (tftCell) {
        tftCell.classList.toggle("is-off", !isSwOn);
        tftCell.classList.toggle("is-active", isActive);
      }
      const tftBar = root.getElementById(`tft-bar-${p.key}`);
      if (tftBar) {
        const pct = Math.min(100, Math.round((w / barDenom) * 100));
        tftBar.style.width = `${isActive ? Math.max(w > 0.3 ? 12 : 6, pct) : 0}%`;
      }
      const tftProto = root.getElementById(`tft-proto-${p.key}`);
      if (tftProto) tftProto.textContent = !isSwOn ? this._t("offState") : hasProtocol ? protoLabel : "IDLE";

      const tftW = root.getElementById(`tft-w-${p.key}`);
      if (tftW) tftW.textContent = `${w >= 10 ? Math.round(w) : w.toFixed(1).replace(/\.0$/, "")}W`;

      const tftVa = root.getElementById(`tft-va-${p.key}`);
      if (tftVa) tftVa.textContent = `${v.toFixed(1)}V·${a.toFixed(1)}A`;

      const card = root.getElementById(`port-card-${p.key}`);
      if (card) {
        card.classList.toggle("is-off", !isSwOn);
        card.classList.toggle("is-active", isActive);
        card.classList.toggle("is-merged", isMergedPort);
        card.classList.toggle("is-expanded", this._expandedPort === p.key);
      }

      const pProto = root.getElementById(`port-proto-${p.key}`);
      if (pProto) {
        if (!isSwOn) {
          pProto.textContent = this._t("offState");
        } else if (isMerged && p.key === "c3") {
          const baseProto = hasProtocol ? protoLabel : this._t("mergedTag");
          pProto.textContent = baseProto === this._t("mergedTag")
            ? this._t("mergedTag")
            : `${this._t("mergedTag")} · ${baseProto}`;
        } else if (isMerged && p.key === "usb_a") {
          pProto.textContent = this._t("mergedTag");
        } else if (isActive) {
          const baseProto = hasProtocol ? protoLabel : "ACTIVE";
          pProto.textContent = capFormatted !== null
            ? `${baseProto} ${capFormatted}${this._t("powerUnit")}`
            : baseProto;
        } else {
          pProto.textContent = "IDLE";
        }
      }

      const pSession = root.getElementById(`port-session-${p.key}`);
      if (pSession) {
        const formattedWh = sessionWh >= 100 ? sessionWh.toFixed(0) : sessionWh.toFixed(1);
        pSession.innerHTML = `${formattedWh}<span>${this._t("sessionUnit")}</span>`;
      }

      const pToggle = root.getElementById(`port-toggle-${p.key}`);
      if (pToggle) {
        pToggle.classList.toggle("is-on", isSwOn);
        pToggle.textContent = isSwOn ? this._t("onState") : this._t("offState");
      }

      const mW = root.getElementById(`m-w-${p.key}`);
      if (mW) mW.textContent = `${w.toFixed(1)} ${this._t("powerUnit")}`;
      const mV = root.getElementById(`m-v-${p.key}`);
      if (mV) mV.textContent = `${v.toFixed(1)} V`;
      const mA = root.getElementById(`m-a-${p.key}`);
      if (mA) mA.textContent = `${a.toFixed(1)} A`;

      p.protocols.forEach((pr) => {
        const swEl = root.getElementById(`proto-sw-${pr.suffix}`);
        if (swEl) {
          swEl.classList.toggle("is-selected", this._isOn("switch", pr.suffix, true, prefix));
        }
      });

      const autoOffEntity = this._autoOffEntity(p.key, prefix);
      const autoOffRaw = this._hass.states[autoOffEntity]?.state;
      const autoOffVal = autoOffRaw !== undefined && autoOffRaw !== "unavailable" && autoOffRaw !== "unknown"
        ? parseFloat(autoOffRaw)
        : 0;
      card?.querySelectorAll("[data-autooff]").forEach((chip) => {
        const targetVal = Number(chip.getAttribute("data-autooff").split(":")[1]);
        if (targetVal === 0) chip.textContent = this._t("offBtn");
        chip.classList.toggle("is-selected", Number.isFinite(autoOffVal) && Math.round(autoOffVal) === targetVal);
      });

      const limitModeEl = root.getElementById(`limit-mode-${p.key}`);
      if (limitModeEl) {
        const limitModeSt = this._state("select", `${p.key}_charge_limit_mode`, prefix);
        limitModeEl.textContent = this._t("alwaysBtn");
        limitModeEl.classList.toggle("is-selected", limitModeSt?.state === "always");
      }

      const timerVal = this._numState("number", `${p.key}_power_off_timer`, 0, prefix);
      card?.querySelectorAll("[data-timer]").forEach((chip) => {
        const targetVal = Number(chip.getAttribute("data-timer").split(":")[1]);
        if (targetVal === 0) {
          chip.textContent = this._t("offBtn");
        } else {
          chip.textContent = `${targetVal}${this._t("minUnit")}`;
        }
        chip.classList.toggle("is-selected", Math.round(timerVal) === targetVal);
      });
    });

    const subEl = root.getElementById("brand-sub");
    if (subEl) subEl.textContent = `${activeCount} ${this._t("activeSuffix")}`;

    const allOnBtn = root.getElementById("enable-all-btn");
    if (allOnBtn) {
      allOnBtn.textContent = this._t("allOnBtn");
      allOnBtn.classList.toggle("is-visible", anyPortOff && online);
    }

    root.querySelectorAll(".lbl-auto-off").forEach((el) => (el.textContent = this._t("autoOffLabel")));
    root.querySelectorAll(".lbl-timer").forEach((el) => (el.textContent = this._t("timerLabel")));
    root.querySelectorAll(".lbl-protocols").forEach((el) => (el.textContent = this._t("protocolsLabel")));
  }
}

if (!customElements.get(EDITOR_TAG)) {
  customElements.define(EDITOR_TAG, CuktechChargerCardMinimalEditor);
}

if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, CuktechChargerCardMinimal);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === CARD_TAG)) {
  window.customCards.push({
    type: CARD_TAG,
    name: "CUKTECH Charger Card Minimal",
    description: "Minimalist monochrome CUKTECH BLE charger card.",
    preview: true,
  });
}
