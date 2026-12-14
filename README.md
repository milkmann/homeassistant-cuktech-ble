# CUKTECH BLE for Home Assistant

**English** | [Українська](README.uk.md) | [Русский](README.ru.md)

[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=milkmann&repository=homeassistant-cuktech-ble&category=integration)
[![Add integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=cuktech_ble)

A native, local-push Bluetooth (BLE) Home Assistant integration for the **CUKTECH 10 GaN Charger Ultra (`AD1204U` / `njcuk.fitting.ad1204`)**.

Everything runs directly inside Home Assistant over standard Bluetooth or an [ESPHome Bluetooth Proxy](https://esphome.io/components/bluetooth_proxy/) — **no external BLE server, no Docker sidecar, and no MQTT broker required**.

---

## Why this integration?

- **100% Native & Zero Extra Infrastructure:** Install via HACS, scan a QR code once to fetch the BLE token, and run completely locally.
- **Built-in Visual Lovelace Cards (3 Styles):** Ready-to-use `cuktech-charger-card` (10 Ultra), `cuktech-charger-card-calm` (muted), and `cuktech-charger-card-minimal` (compact) with a full **visual GUI editor**, vertical/horizontal layouts, frameless mode, live TFT screen pages, `PDO cap` and `C3+A` merged output display, Auto Light/Dark theme, and EN/RU/UK switching — automatically registered with zero manual resource setup.
- **Full Hardware Control:** Toggle individual port outputs (`C1`, `C2`, `C3`, `USB-A`), toggle fast-charging protocols per port (`PD`, `PPS`, `UFCS`, `SCP`) and global protocol gates, configure hardware power-off countdown timers, scene modes, screen settings, and display language.
- **Smart BLE Reliability:** Fast ~6s reconnect on BLE advertisement after power loss, optional automatic **port power state restoration** (`restore_ports_on_reconnect`), and **preferred Bluetooth adapter / ESPHome proxy** selection with automatic fallback.
- **Built-in Energy Metering:** Cumulative `kWh` sensors ready for the Home Assistant **Energy Dashboard**, plus per-port session `Wh` tracking with peak power and state persistence across restarts.
- **Wh Charge Limit Auto-Shutoff:** Automatically turns off a port once the current charging session delivers a chosen energy cap (`0–1000 Wh`), in `Once` or `Always` mode.
- **Charging Lifecycle Events:** Native `event` entities (`charge_end` and `limit_reached`) with debounce against brief PD renegotiation dips for clean automations.

---

## Built-in Lovelace Cards

The integration automatically registers **three** Lovelace card styles in Home Assistant — no separate HACS frontend install or manual resource URL is needed:

| Card Type | Style | Best For |
|---|---|---|
| `custom:cuktech-charger-card` | **10 Ultra** | Full visual charger body, glowing LED bar, 2×2 or 1×4 port grid |
| `custom:cuktech-charger-card-calm` | **Calm** | Muted low-contrast palette, vertical or horizontal layout, 2×2 or 1×4 port grid |
| `custom:cuktech-charger-card-minimal` | **Minimal** | Compact horizontal TFT screen + clean 1-line port rows |

All three cards include a **Visual GUI Card Editor** (no YAML required), Auto/Light/Dark themes, EN/RU/UK switching, `PDO cap` power capability badges, and automatic **`C3+A` merged output** display.

![CUKTECH 10 Ultra Card — Dark & Light Themes](docs/images/card-themes.png)

![CUKTECH Card Variants — Calm Horizontal & Minimal](docs/images/card-variants.png)

![CUKTECH 10 Ultra Card — Port Controls & TFT Screens](docs/images/card-features.png)

Add a card from the Dashboard **Add Card** picker (search for `CUKTECH`) or via **Manual** YAML:

```yaml
type: custom:cuktech-charger-card
```

Optional configuration keys (also configurable in the visual editor):

```yaml
type: custom:cuktech-charger-card   # or custom:cuktech-charger-card-calm / -minimal
title: CUKTECH 10 ULTRA             # Optional subtitle in card header
theme: auto                         # auto (follows HA theme) | light | dark
language: en                        # en | ru | uk (can also be toggled on the card)
orientation: vertical               # vertical | horizontal (main & calm)
ports_layout: grid                  # grid (2x2) | list (1x4) (main & calm)
show_shell: true                    # false for frameless TFT view
prefix: your_entity_prefix          # Optional, if you have multiple chargers
```

---

## Entities Overview

One parent device (`CUKTECH 10 GaN Charger Ultra`) and four linked port sub-devices (`C1`, `C2`, `C3`, `USB-A`) are created automatically:

| Scope | Platform | Entities |
|---|---|---|
| **Charger (Parent)** | `sensor` | Total power (`W`), Total energy (`kWh`, Energy Dashboard) |
| **Charger (Parent)** | `switch` | Port `C1`/`C2`/`C3`/`USB-A` power, USB-A trickle charging, Screen off when idle, Lock screen orientation, Global protocol gates (`SCP`, `MiPPS`, `UFCS`) |
| **Charger (Parent)** | `binary_sensor` | `C3 & USB-A` merged output |
| **Charger (Parent)** | `button` | Reset charger settings |
| **Charger (Parent)** | `select` | Scene mode (`AI Mode`, `Hybrid`, `Single`, `Dual`), Screen on time (`1/5/10/30 min`, `Always-On`), Device language (`English`, `Chinese`) |
| **Per Port (`C1`–`USB-A`)** | `sensor` | Power (`W`), Voltage (`V`), Current (`A`), Energy (`kWh`), Session energy (`Wh` + attributes), Protocol, PDO cap (`W`, diagnostic) |
| **Per Port (`C1`–`USB-A`)** | `binary_sensor` | In use (active load) |
| **Per Port (`C1`–`USB-A`)** | `switch` | Protocol toggles (`C1`/`C2`: `PD`, `PPS`, `UFCS`; `C3`/`USB-A`: `UFCS`, `SCP`) |
| **Per Port (`C1`–`USB-A`)** | `number` | Hardware power-off timer (`0–1439 min`, `0 = off`), Charge limit (`0–1000 Wh`, `0 = off`) |
| **Per Port (`C1`–`USB-A`)** | `select` | Charge limit mode (`Once` / `Always`) |
| **Per Port (`C1`–`USB-A`)** | `event` | Charge event (`charge_end`, `limit_reached`) |

---

## Installation & Setup

**Requirements:** Home Assistant **2025.3** or newer, Bluetooth adapter or ESPHome Bluetooth Proxy with active connections enabled, and the charger paired once in the Mi Home app.

### 1. Install via HACS (Recommended)

**Option A — One-click button:**
1. Click the **Open in HACS** badge at the top of this page and confirm adding the repository.
2. Click **Download**, then **restart Home Assistant**.

**Option B — Add Custom Repository manually in HACS:**
1. Open **HACS** in your Home Assistant sidebar.
2. Click the **three-dots menu (`⋮`)** in the top-right corner and select **Custom repositories**.
3. Paste this repository URL into the **Repository** field:
   ```text
   https://github.com/milkmann/homeassistant-cuktech-ble
   ```
4. Select **Type: `Integration`** and click **Add**.
5. Close the dialog, search for **`CUKTECH BLE`** in HACS, open it, and click **Download**.
6. **Restart Home Assistant** (**Settings → System → Restart**).

<details>
<summary>Option C — Manual installation (without HACS)</summary>

1. Download this repository as a ZIP archive (**Code → Download ZIP**).
2. Extract and copy the `custom_components/cuktech_ble` folder into your Home Assistant `/config/custom_components/` directory (so you have `/config/custom_components/cuktech_ble/manifest.json`).
3. **Restart Home Assistant**.

</details>

> **Migrating from `zuyan9/ha-cuk-ble`?** Remove the old custom repository from HACS first, then add `https://github.com/milkmann/homeassistant-cuktech-ble`, install, and restart Home Assistant. Because the domain (`cuktech_ble`) and existing entity IDs match, your charger config and automations stay intact and the new entities appear automatically.

### 2. Add the Charger to Home Assistant
1. Click **Add integration** above — or go to **Settings → Devices & services → Add integration** and search for **`CUKTECH BLE`**.
2. Select your discovered `njcuk.fitting.ad1204` charger.
3. Choose how to provide the 24-character (12-byte) BLE token:
   - **Fetch from Xiaomi cloud (QR login)** *(recommended)*: pick your Mi Home region (usually `cn`, `de`, or `sg`), scan the QR code in the Mi Home app, and the token is fetched once. Runtime stays 100% local.
   - **Enter token manually**: paste the 24-hex-character token obtained with [Xiaomi-cloud-tokens-extractor](https://github.com/PiotrMachowski/Xiaomi-cloud-tokens-extractor).

---

## Configuration Options

Go to **Settings → Devices & services → CUKTECH BLE → Configure**:

- **Full-state refresh interval (default `30s`):** Fallback reconciliation poll when BLE push notifications are quiet.
- **Minimum telemetry publish interval (default `3s`, `0` = instant):** Throttles frequent BLE power/voltage/current push updates (coarser writes to the Home Assistant database while always flushing the latest value at the end of the window). Port switches, plug/unplug, protocol, and settings changes still publish immediately.
- **Idle release (default `300s`, `0` = stay connected):** Releases the BLE link after inactivity so the Mi Home app can connect if needed. Set to `0` if you want continuous 24/7 live telemetry and Wh limit monitoring.
- **Connection timeout (default `15s`):** Timeout for BLE connect and MIoT handshake.
- **Preferred Bluetooth adapter / ESPHome proxy:** Prefer a specific local adapter or ESPHome proxy (useful when a local adapter has a 5-connection limit), waiting up to the configured timeout before falling back to any available path.
- **Wait time for preferred adapter / proxy (default `0s`):** How long to wait for the preferred proxy to become the top-scoring path before falling back (`0` = do not wait).
- **Restore port power states on reconnect:** Automatically restores each port's on/off state after a power outage or BLE disconnect (the charger itself resets all ports to ON after power loss).
- **BlueZ start-notify hint (Linux):** Optional workaround for certain Linux BlueZ adapters.

---

## Troubleshooting

- **Charger goes `unavailable` or won't connect:** The AD1204U only allows **one BLE client at a time**. Force-close the Mi Home app on your phone while Home Assistant is connected. If needed, unplug the charger for 10 seconds and plug it back in.
- **Using ESPHome Bluetooth Proxy:** Make sure `bluetooth_proxy: active: true` is enabled on your ESPHome proxy.
- **Device not found during QR login:** Try a different Xiaomi server region (`cn` is most common for CUKTECH devices).

---

## Attribution

Based on [zuyan9/ha-cuk-ble](https://github.com/zuyan9/ha-cuk-ble), with additional protocol mappings and feature inspiration from the CUKTECH Home Assistant community ([neyako/ha-cuktech](https://github.com/neyako/ha-cuktech) and [kairui1108/cuktech-ble-ha](https://github.com/kairui1108/cuktech-ble-ha)).

Unofficial community project; not affiliated with CUKTECH or Xiaomi.
