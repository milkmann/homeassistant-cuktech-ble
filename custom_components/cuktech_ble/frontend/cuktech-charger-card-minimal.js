const CARD_TAG = "cuktech-charger-card-minimal";
const CARD_VERSION = "1.2.0b2";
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
  },
  ru: {
    code: "RU",
    bleLive: "ОНЛАЙН",
    offline: "ОФФЛАЙН",
    activeSuffix: "АКТИВ",
    onState: "ВКЛ",
    offState: "ВЫКЛ",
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
  },
  uk: {
    code: "UK",
    bleLive: "ОНЛАЙН",
    offline: "ОФФЛАЙН",
    activeSuffix: "АКТИВ",
    onState: "УВІМК",
    offState: "ВИМК",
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
  },
};

const PORTS = [
  {
    key: "c1",
    short: "C1",
    label: "USB-C1",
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

  .charger-stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 4px 0 16px;
  }

  .charger-shell {
    position: relative;
    width: 100%;
    max-width: 184px;
    padding: 6px;
    border-radius: 22px;
    background: linear-gradient(160deg, #2c2c2e 0%, #1c1c1e 60%, #141416 100%);
    transition: opacity 0.3s ease;
  }

  :host([data-theme="light"]) .charger-shell {
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.16);
  }

  .charger-stage.is-offline .charger-shell {
    opacity: 0.5;
  }

  .tft-screen {
    background: #09090b;
    border-radius: 16px;
    padding: 10px 8px 8px;
    min-height: 178px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .tft-page {
    display: none;
    flex-direction: column;
    justify-content: space-between;
    height: 148px;
    min-height: 148px;
    box-sizing: border-box;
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
    flex-shrink: 0;
  }

  .tft-total-wrap {
    display: flex;
    align-items: baseline;
    gap: 3px;
    cursor: pointer;
    border-radius: 6px;
    padding: 1px 3px;
    margin: -1px -3px;
    transition: background 0.15s ease;
  }

  .tft-total-wrap:hover {
    background: rgba(255, 255, 255, 0.06);
  }

  .tft-total-val {
    font-size: 26px;
    line-height: 0.95;
    font-weight: 700;
    letter-spacing: -0.03em;
    color: #ffffff;
    font-variant-numeric: tabular-nums;
  }

  .tft-total-unit {
    font-size: 11px;
    font-weight: 600;
    color: #8e8e93;
  }

  .tft-right-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 4px;
  }

  .tft-mode-btn {
    font-size: 8px;
    font-weight: 600;
    letter-spacing: 0.06em;
    color: #8e8e93;
    background: rgba(255, 255, 255, 0.06);
    border: none;
    border-radius: 4px;
    padding: 2px 5px;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s ease, color 0.15s ease;
  }

  .tft-mode-btn:hover {
    background: rgba(255, 255, 255, 0.14);
    color: #ffffff;
  }

  .tft-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 5px;
    flex: 1;
    align-content: stretch;
  }

  .tft-cell {
    position: relative;
    border-radius: 8px;
    overflow: hidden;
    background: rgba(255, 255, 255, 0.04);
    padding: 5px 6px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    justify-content: center;
    transition: background 0.15s ease, opacity 0.2s ease;
  }

  .tft-cell:hover {
    background: rgba(255, 255, 255, 0.08);
  }

  .tft-cell.is-off {
    opacity: 0.35;
  }

  .tft-cell.is-active {
    background: rgba(255, 255, 255, 0.08);
  }

  .tft-cell-bar {
    position: absolute;
    left: 0;
    bottom: 0;
    height: 2px;
    background: var(--p-accent, #ffffff);
    opacity: 0.85;
    transition: width 0.3s ease;
  }

  .tft-cell-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 9px;
    font-weight: 600;
    color: #8e8e93;
    margin-bottom: 1px;
    line-height: 1.15;
  }

  .tft-cell-port {
    color: var(--p-accent, #e4e4e7);
    font-weight: 700;
  }

  .tft-cell-w {
    font-size: 13px;
    font-weight: 700;
    color: #ffffff;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
    line-height: 1.15;
  }

  .tft-cell-sub {
    font-size: 8.5px;
    color: #8e8e93;
    font-variant-numeric: tabular-nums;
    margin-top: 1px;
    line-height: 1.15;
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
    font-size: 8.5px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: #8e8e93;
  }

  .tft-big-val {
    font-size: 36px;
    font-weight: 700;
    letter-spacing: -0.03em;
    color: #ffffff;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }

  .tft-big-sub {
    font-size: 10px;
    color: #8e8e93;
    font-variant-numeric: tabular-nums;
  }

  .tft-settings-list {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
    gap: 5px;
    margin-top: 2px;
  }

  .tft-set-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: rgba(255, 255, 255, 0.04);
    border-radius: 6px;
    padding: 5px 7px;
    font-size: 9.5px;
    color: #d4d4d8;
    cursor: pointer;
    border: none;
    font-family: inherit;
    text-align: left;
    flex: 1;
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
    font-size: 9px;
  }

  .tft-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 7px;
    padding: 0 2px;
    flex-shrink: 0;
  }

  .tft-dots {
    display: flex;
    gap: 4px;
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

  .tft-next-btn {
    background: none;
    border: none;
    color: #8e8e93;
    font-size: 10px;
    font-weight: 700;
    cursor: pointer;
    padding: 0 2px;
    letter-spacing: 0.05em;
  }

  .tft-next-btn:hover {
    color: #ffffff;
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

  .port-card.is-active .port-proto {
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
  }

  static getStubConfig() {
    return {
      title: "CUKTECH 10 ULTRA",
    };
  }

  setConfig(config) {
    this._config = {
      title: "CUKTECH 10 ULTRA",
      ...(config || {}),
    };
    if (this._config.language && I18N[this._config.language]) {
      this._lang = this._config.language;
    }
    this._lastSig = null;
    this._renderSkeleton();
    this._update();
  }

  set hass(hass) {
    this._hass = hass;
    this._update();
  }

  getCardSize() {
    return 6;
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
      return String(raw).trim().replace(/^sensor\./, "");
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
    const prefix = this._resolvePrefix();
    const deviceId = this._findDeviceId([
      this._entityId("sensor", `${portKey}_power`, prefix),
      this._entityId("sensor", `${portKey}_voltage`, prefix),
      this._entityId("sensor", `${portKey}_session_energy`, prefix),
      this._entityId("number", `${portKey}_power_off_timer`, prefix),
      this._portSwitchEntity(portKey, prefix),
      this._entityId("sensor", "total_power", prefix),
    ]);
    this._navigate(deviceId ? `/config/devices/device/${deviceId}` : "/config/devices");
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

  _cycleTftPage() {
    this._tftPage = (this._tftPage + 1) % 3;
    this._lastSig = null;
    this._update();
  }

  _renderSkeleton() {
    if (this._initialized) return;
    this._initialized = true;

    this.shadowRoot.innerHTML = `
      <style>${CARD_CSS}</style>
      <ha-card>
        <div class="header">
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
          <div class="charger-shell">
            <div class="tft-screen">
              <div class="tft-page is-active" id="tft-page-0">
                <div class="tft-top">
                  <div class="tft-total-wrap" id="tft-total-click">
                    <span class="tft-total-val" id="tft-total-val">0</span>
                    <span class="tft-total-unit">W</span>
                  </div>
                  <div class="tft-right-meta">
                    <button type="button" class="tft-mode-btn" id="tft-scene-btn">AI MODE</button>
                  </div>
                </div>
                <div class="tft-grid" id="tft-grid">
                  ${PORTS.map(
                    (p) => `
                    <div class="tft-cell" style="--p-accent:${p.accent}" data-port="${p.key}" id="tft-cell-${p.key}">
                      <div class="tft-cell-bar" id="tft-bar-${p.key}" style="width:0%"></div>
                      <div class="tft-cell-head">
                        <span class="tft-cell-port">${p.short}</span>
                        <span id="tft-proto-${p.key}">IDLE</span>
                      </div>
                      <div class="tft-cell-w" id="tft-w-${p.key}">0W</div>
                      <div class="tft-cell-sub" id="tft-va-${p.key}">0.0V · 0.0A</div>
                    </div>
                  `
                  ).join("")}
                </div>
              </div>

              <div class="tft-page" id="tft-page-1">
                <div class="tft-big-center" id="tft-big-click">
                  <span class="tft-big-label" id="tft-big-label">TOTAL OUTPUT</span>
                  <div class="tft-big-val"><span id="tft-big-w">0</span><span style="font-size:16px;color:#8e8e93;margin-left:2px;">W</span></div>
                  <span class="tft-big-sub" id="tft-big-sub">0.0 Wh</span>
                </div>
              </div>

              <div class="tft-page" id="tft-page-2">
                <div class="tft-top" style="margin-bottom:6px;">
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

              <div class="tft-footer">
                <div class="tft-dots">
                  <span class="tft-dot is-active" id="tft-dot-0"></span>
                  <span class="tft-dot" id="tft-dot-1"></span>
                  <span class="tft-dot" id="tft-dot-2"></span>
                </div>
                <button type="button" class="tft-next-btn" id="tft-next-btn">||</button>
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

    root.getElementById("lang-btn")?.addEventListener("click", () => this._cycleLang());
    root.getElementById("enable-all-btn")?.addEventListener("click", () => this._enableAllPorts());
    root.getElementById("tft-next-btn")?.addEventListener("click", () => this._cycleTftPage());

    root.getElementById("tft-total-click")?.addEventListener("click", () => {
      this._moreInfo(this._entityId("sensor", "total_power"));
    });

    root.getElementById("tft-big-click")?.addEventListener("click", () => {
      this._moreInfo(this._entityId("sensor", "total_power"));
    });

    root.getElementById("tft-scene-btn")?.addEventListener("click", () => {
      this._openByCandidates("select", SCENE_SUFFIXES);
    });

    root.getElementById("hw-scene-btn")?.addEventListener("click", () => {
      this._openByCandidates("select", SCENE_SUFFIXES);
    });

    root.getElementById("hw-idle-btn")?.addEventListener("click", () => {
      this._toggleByCandidates("switch", IDLE_SCREEN_SUFFIXES);
    });

    root.getElementById("hw-rot-btn")?.addEventListener("click", () => {
      this._toggleByCandidates("switch", LOCK_ROT_SUFFIXES);
    });

    root.querySelectorAll(".tft-cell").forEach((cell) => {
      cell.addEventListener("click", () => {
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
      prefix,
      total: totalSt?.state,
      energy: totalEnergySt?.state,
      scene: sceneSt?.state,
      idle: idleSt?.state,
      rot: rotSt?.state,
      portSig,
    });
    if (sig === this._lastSig) return;
    this._lastSig = sig;

    const titleEl = root.getElementById("brand-title");
    if (titleEl) titleEl.textContent = this._config.title || "CUKTECH 10 ULTRA";

    const langBtn = root.getElementById("lang-btn");
    if (langBtn) langBtn.textContent = this._t("code");

    const online = Boolean(totalSt && totalSt.state !== "unavailable" && totalSt.state !== "unknown");
    const totalW = this._num("total_power", 0, prefix);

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

    const sceneRaw = sceneSt?.state || "";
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

      const isActive = isSwOn && (hasProtocol || w > 0.3);
      if (isActive) activeCount++;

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
      if (tftVa) tftVa.textContent = `${v.toFixed(1)}V · ${a.toFixed(1)}A`;

      const card = root.getElementById(`port-card-${p.key}`);
      if (card) {
        card.classList.toggle("is-off", !isSwOn);
        card.classList.toggle("is-active", isActive);
        card.classList.toggle("is-expanded", this._expandedPort === p.key);
      }

      const pProto = root.getElementById(`port-proto-${p.key}`);
      if (pProto) {
        if (!isSwOn) {
          pProto.textContent = this._t("offState");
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

console.info(`%c CUKTECH-CHARGER-CARD-MINIMAL %c v${CARD_VERSION} `, "background:#27272a;color:#f5f5f7;font-weight:700", "background:#09090b;color:#8e8e93");