"""AD1204U per-port telemetry decode."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

PORTS: tuple[str, ...] = ("c1", "c2", "c3", "a")

PORT_PROPERTY_PIID: dict[str, int] = {"c1": 1, "c2": 2, "c3": 3, "a": 4}
PIID_TO_PORT: dict[int, str] = {v: k for k, v in PORT_PROPERTY_PIID.items()}
C3_MERGED_STATUS = 0x11

PROTOCOL_NAMES: dict[int, str] = {
    0x01: "pd",
    0x03: "pd",
    0x05: "pd",
    0x06: "pd",
    0x08: "pd_pps",
    0x0a: "pd_fixed",
    0x0b: "pd",
    0x30: "pd",
    0x60: "usb_a",
    0x70: "usb_a_qc",
    0x80: "pd",
}


@dataclass(frozen=True)
class PortInfo:
    """Decoded state of one charger port."""

    port: str
    raw_uint32_le: int
    in_use: bool
    protocol_code: int
    protocol_name: str
    voltage_v: float
    current_a: float
    power_w: float
    status_byte: int = 0

    def to_dict(self) -> dict[str, Any]:
        return {
            "port": self.port,
            "raw_uint32_le": self.raw_uint32_le,
            "in_use": self.in_use,
            "protocol_code": self.protocol_code,
            "protocol_name": self.protocol_name,
            "voltage_v": self.voltage_v,
            "current_a": self.current_a,
            "power_w": self.power_w,
            "status_byte": self.status_byte,
        }


def decode_port_info(port: str, value: int) -> PortInfo:
    if port not in PORT_PROPERTY_PIID:
        raise ValueError(f"unknown port {port!r}")
    if value < 0 or value > 0xFFFFFFFF:
        raise ValueError("value out of uint32 range")
    b0 = value & 0xFF
    b1 = (value >> 8) & 0xFF
    b2 = (value >> 16) & 0xFF
    b3 = (value >> 24) & 0xFF
    voltage = b3 / 10.0
    current = b2 / 10.0
    in_use = bool(b0)
    if in_use:
        protocol_name = PROTOCOL_NAMES.get(b1, f"unknown_{b1:#04x}")
    else:
        protocol_name = "idle"
    return PortInfo(
        port=port,
        raw_uint32_le=value,
        in_use=in_use,
        protocol_code=b1,
        protocol_name=protocol_name,
        voltage_v=voltage,
        current_a=current,
        power_w=round(voltage * current, 2),
        status_byte=b0,
    )


PDO_KIND_BY_HIGH_BYTE: dict[int, str] = {
    0x07: "pd_fixed",
    0x08: "pd_pps",
}

# Official Mi Home negotiated protocol codes carried in the high byte of each
# 16-bit half of piid 0x11 (C1/C2) and piid 0x12 (C3/A).
NEGOTIATED_PROTOCOL_BY_CODE: dict[int, str] = {
    1: "5v",
    2: "5v",
    3: "qc",
    4: "afc",
    5: "fcp",
    6: "scp",
    7: "pd_fixed",
    8: "pd_pps",
    9: "pd_pps",
    10: "ufcs",
}


def decode_negotiated_protocols(
    value: int, *, high_port: str, low_port: str
) -> dict[str, str | None]:
    """Extract authoritative negotiated protocol names from piid 0x11 / 0x12."""
    low_half = value & 0xFFFF
    high_half = (value >> 16) & 0xFFFF

    def _proto(half: int) -> str | None:
        code = (half >> 8) & 0xFF
        if code == 0:
            return None
        return NEGOTIATED_PROTOCOL_BY_CODE.get(code)

    return {
        low_port: _proto(low_half),
        high_port: _proto(high_half),
    }


def decode_pdo_caps(value: int, *, high_port: str, low_port: str) -> dict[str, int | None]:
    """Extract negotiated watt caps for the two ports sharing this u32 word."""
    low_half = value & 0xFFFF
    high_half = (value >> 16) & 0xFFFF

    def _cap(half: int) -> int | None:
        byte = half & 0xFF
        return byte or None

    return {
        low_port: _cap(low_half),
        high_port: _cap(high_half),
    }


def decode_pdo_kind(value: int, *, high_port: str, low_port: str) -> dict[str, str | None]:
    """Extract PDO kind (`pd_fixed`/`pd_pps`/None) for the two paired ports."""
    low_half = value & 0xFFFF
    high_half = (value >> 16) & 0xFFFF

    def _kind(half: int) -> str | None:
        if (half & 0xFF) == 0:
            return None
        return PDO_KIND_BY_HIGH_BYTE.get((half >> 8) & 0xFF)

    return {
        low_port: _kind(low_half),
        high_port: _kind(high_half),
    }
