# CUKTECH BLE for Home Assistant

Native, local-push Bluetooth (BLE) Home Assistant integration for the **CUKTECH 10 GaN Charger Ultra (`AD1204U`)** (`njcuk.fitting.ad1204`).

No external BLE server, no Docker sidecar, and no MQTT broker required — everything runs natively inside Home Assistant over standard Bluetooth or an ESPHome Bluetooth Proxy.

[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=milkmann&repository=homeassistant-cuktech-ble&category=integration)
[![Add integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=cuktech_ble)

## Features

- **100% Native Local BLE:** Direct encrypted MiBLE / MIoT-Spec-v2 communication via Home Assistant's built-in Bluetooth stack or ESPHome Bluetooth Proxy.
- **Per-Port Live Telemetry (`C1`, `C2`, `C3`, `USB-A`):**
  - Power (`W`), Voltage (`V`), Current (`A`), active protocol (`PD`, `PD Fixed`, `PD PPS`, `USB-A`, `QC`), `In use` binary sensor, negotiated PDO cap (`W`), and total charger power (`W`).
- **Full Port & Protocol Control:**
  - Individual output power switches for `C1`, `C2`, `C3`, and `USB-A`.
  - Per-port fast-charging protocol toggles (`PD`, `PPS`, `UFCS` on `C1`/`C2`; `UFCS`, `SCP` on `C3`/`USB-A`).
  - Charging scene mode (`AI Mode`, `Hybrid`, `Single`, `Dual`), USB-A trickle charging, screen timeout (`1 / 5 / 10 / 30 min`, `Always-On`), screen auto-off while idle, screen orientation lock, and display language (`English` / `Chinese`).
- **Hardware Power-Off Timers:**
  - Native per-port countdown timers (`0–1439` minutes, `0 = disabled`) written atomically to the charger.
- **Energy Metering & Energy Dashboard Ready:**
  - Per-port and total cumulative energy sensors (`kWh`, `total_increasing`), persisted across Home Assistant restarts.
  - Per-port session energy sensors (`Wh`) with attributes (`is_charging`, `peak_power_w`, `limit_wh`, `limit_mode`, `remaining_wh`, `limit_triggered`).
- **Wh Charge Limit Auto-Shutoff:**
  - Set a per-port energy cap (`0–1000 Wh`) with `Once` or `Always` mode — when reached, the integration automatically shuts off that port.
- **Charging Lifecycle Events:**
  - Per-port `event` entities emitting `charge_end` (with debounce against brief PD renegotiation dips) and `limit_reached` for clean Home Assistant automations.

## Installation

Requires **Home Assistant 2025.3** or newer.

1. Click **Open in HACS** above (or add `https://github.com/milkmann/homeassistant-cuktech-ble` as a custom **Integration** repository in HACS).
2. Install **CUKTECH BLE** and restart Home Assistant.
3. Click **Add integration** (or go to **Settings → Devices & services → Add integration → CUKTECH BLE**).
4. Provide the 24-character (12-byte) BLE token either by:
   - Scanning the **Mi Cloud QR code** right inside the setup flow (one-time token fetch; runtime stays 100% local), or
   - Entering the token manually (e.g. from [Xiaomi-cloud-tokens-extractor](https://github.com/PiotrMachowski/Xiaomi-cloud-tokens-extractor)).

> **Note:** The charger accepts only **one active BLE client at a time**. Close the Mi Home app on your phone while Home Assistant is connected.

## Attribution

Based on [zuyan9/ha-cuk-ble](https://github.com/zuyan9/ha-cuk-ble), with additional protocol mappings and feature inspiration from the CUKTECH Home Assistant community ([neyako/ha-cuktech](https://github.com/neyako/ha-cuktech) and [kairui1108/cuktech-ble-ha](https://github.com/kairui1108/cuktech-ble-ha)).

Unofficial community project; not affiliated with CUKTECH or Xiaomi.
