"""High-level MIOT property read/write over an authenticated ``MiSession``."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from .session import MiSession

DEFAULT_READ_TUPLES: tuple[tuple[int, int], ...] = (
    (2, 1), (2, 2), (2, 3), (2, 4),   # port C1/C2/C3/A info (u32)
    (2, 5), (2, 6), (2, 7),           # scene_mode, screen_save_time, protocol_ctl (u8)
    (2, 8),                           # countdown_enable bitmask (u8)
    (2, 9), (2, 10), (2, 11), (2, 12),  # per-port countdown minutes C1/C2/C3/A (u16)
    (2, 0x0d),                        # device_language (u8)
    (2, 0x0f),                        # usb_a_always_on (bool)
    (2, 0x10),                        # port_ctl (u8)
    (2, 0x11), (2, 0x12),             # c1c2_protocol, c3a_protocol (u32)
    (2, 0x13), (2, 0x14),             # screenoff_while_idle, screen_dir_lock (bool)
    (2, 0x15),                        # protocol_ctl_extend (u32)
)


@dataclass(frozen=True)
class PropertyValue:
    siid: int
    piid: int
    status: int
    type_byte: int
    marker: int
    value: Any

    @property
    def key(self) -> tuple[int, int]:
        return (self.siid, self.piid)


class MiotProtocolError(Exception):
    pass


SPEC_VERSION_FLAG = 0x2000


def _encode_header(seq: int, opcode: int, body: bytes) -> bytes:
    """Build the 5-byte MIOT spec-v2 header: (total_len | 0x2000), seq, opcode."""
    total_len = 5 + len(body)
    return (total_len | SPEC_VERSION_FLAG).to_bytes(2, "little") + seq.to_bytes(
        2, "little"
    ) + bytes([opcode])


def encode_get_properties(seq: int, tuples: tuple[tuple[int, int], ...]) -> bytes:
    body = bytes([len(tuples)])
    for siid, piid in tuples:
        body += bytes([siid]) + piid.to_bytes(2, "little")
    return _encode_header(seq, 0x02, body) + body


def parse_response(pt: bytes) -> list[PropertyValue]:
    if len(pt) < 6 or (pt[1] & 0xF0) != 0x20 or pt[4] != 0x03:
        raise MiotProtocolError(f"bad response header: {pt[:6].hex()}")
    return _parse_property_entries(pt, count=pt[5], includes_status=True)


def parse_notification(pt: bytes) -> list[PropertyValue]:
    """Decode a spontaneous property update from the charger (opcode 0x04)."""
    if len(pt) < 6 or (pt[1] & 0xF0) != 0x20 or pt[4] != 0x04:
        raise MiotProtocolError(f"bad notification header: {pt[:6].hex()}")
    return _parse_property_entries(pt, count=pt[5], includes_status=False)


def _parse_property_entries(
    pt: bytes, *, count: int, includes_status: bool
) -> list[PropertyValue]:
    """Decode the typed property entries shared by responses and events."""
    i = 6
    out: list[PropertyValue] = []
    for _ in range(count):
        prefix_size = 7 if includes_status else 5
        if i + prefix_size > len(pt):
            raise MiotProtocolError(
                f"truncated property entry at offset {i}: {pt.hex()}"
            )
        siid = pt[i]
        piid = int.from_bytes(pt[i + 1 : i + 3], "little")
        if includes_status:
            status = int.from_bytes(pt[i + 3 : i + 5], "little")
            type_byte = pt[i + 5]
            marker = pt[i + 6]
            value_offset = i + 7
        else:
            status = 0
            type_byte = pt[i + 3]
            marker = pt[i + 4]
            value_offset = i + 5

        value_size = {0x01: 1, 0x02: 2, 0x04: 4}.get(type_byte)
        if value_size is None:
            raise MiotProtocolError(
                f"unknown type 0x{type_byte:02x} at offset {i} in {pt.hex()}"
            )
        if value_offset + value_size > len(pt):
            raise MiotProtocolError(
                f"truncated property value at offset {i}: {pt.hex()}"
            )
        raw = pt[value_offset : value_offset + value_size]
        value: Any
        if type_byte == 0x01 and marker == 0x00:
            value = bool(raw[0])
        else:
            value = int.from_bytes(raw, "little")
        out.append(PropertyValue(siid, piid, status, type_byte, marker, value))
        i = value_offset + value_size
    return out


async def get_properties(
    session: MiSession,
    tuples: tuple[tuple[int, int], ...] = DEFAULT_READ_TUPLES,
    *,
    seq: int | None = None,
    timeout: float | None = None,
) -> dict[tuple[int, int], PropertyValue]:
    if seq is None:
        seq = session.next_sequence()
    request = encode_get_properties(seq, tuples)
    response_pt = await session.send_request(request, timeout=timeout)
    return {item.key: item for item in parse_response(response_pt)}


ACTION_METHOD = 0x05
ACTION_RESPONSE_METHOD = 0x06


def encode_do_action(seq: int, siid: int, aiid: int) -> bytes:
    """Encode a no-argument MIOT spec-v2 action request."""
    body = bytes([0x01, siid]) + aiid.to_bytes(2, "little") + b"\x00"
    return _encode_header(seq, ACTION_METHOD, body) + body


def parse_action_response(pt: bytes) -> list[tuple[int, int, int]]:
    """Decode a MIOT spec-v2 action response. Returns [(siid, aiid, status), ...]."""
    if (
        len(pt) < 6
        or (pt[1] & 0xF0) != 0x20
        or pt[4] != ACTION_RESPONSE_METHOD
        or pt[0] != len(pt)
    ):
        raise MiotProtocolError(f"bad action-response header: {pt[:6].hex()}")
    count = pt[5]
    i = 6
    out: list[tuple[int, int, int]] = []
    for _ in range(count):
        if i + 5 > len(pt):
            raise MiotProtocolError(f"truncated action-response: {pt.hex()}")
        siid = pt[i]
        aiid = int.from_bytes(pt[i + 1 : i + 3], "little")
        status = int.from_bytes(pt[i + 3 : i + 5], "little")
        out.append((siid, aiid, status))
        i += 5
    if i != len(pt):
        raise MiotProtocolError(
            f"unexpected trailing action-response data: {pt.hex()}"
        )
    return out


async def do_action(
    session: MiSession,
    siid: int,
    aiid: int,
    *,
    seq: int | None = None,
    timeout: float | None = None,
) -> None:
    """Invoke one no-argument MIOT action. Raises on non-zero status."""
    if seq is None:
        seq = session.next_sequence()
    request = encode_do_action(seq, siid, aiid)
    response_pt = await session.send_request(request, timeout=timeout)
    results = parse_action_response(response_pt)
    if len(results) != 1:
        raise MiotProtocolError(
            f"do_action(siid={siid}, aiid={aiid}) expected exactly "
            f"one result, got {len(results)}"
        )
    r_siid, r_aiid, r_status = results[0]
    if (r_siid, r_aiid) != (siid, aiid):
        raise MiotProtocolError(
            f"do_action(siid={siid}, aiid={aiid}) got result for "
            f"siid={r_siid}, aiid={r_aiid}"
        )
    if r_status != 0:
        raise MiotProtocolError(
            f"do_action(siid={siid}, aiid={aiid}) failed "
            f"with status 0x{r_status:04x}"
        )


SET_REQUEST_OPCODE = b"\x0c\x20"
SET_RESPONSE_OPCODE = b"\x0b\x20"


def _encode_typed_value(
    value: int | bool, *, u16: bool = False, u32: bool = False
) -> bytes:
    if isinstance(value, bool):
        return bytes([0x01, 0x00, int(value)])
    if u32:
        return bytes([0x04, 0x50]) + (int(value) & 0xFFFFFFFF).to_bytes(4, "little")
    if u16:
        return bytes([0x02, 0x30]) + (int(value) & 0xFFFF).to_bytes(2, "little")
    return bytes([0x01, 0x10, int(value) & 0xFF])


def encode_set_property(
    seq: int,
    siid: int,
    piid: int,
    value: int | bool,
    *,
    u16: bool = False,
    u32: bool = False,
) -> bytes:
    return encode_set_properties(
        seq, ((siid, piid, value, u16, u32),)
    )


def encode_set_properties(
    seq: int,
    items: tuple[tuple[int, int, int | bool, bool, bool], ...],
) -> bytes:
    """Encode one or more MIOT spec-v2 property writes into a single packet."""
    body = bytes([len(items)])
    for siid, piid, value, u16, u32 in items:
        body += bytes([siid]) + piid.to_bytes(2, "little")
        body += _encode_typed_value(value, u16=u16, u32=u32)
    return _encode_header(seq, 0x00, body) + body


def parse_set_response(pt: bytes) -> list[tuple[int, int, int]]:
    """Decode a MIOT spec-v2 set-property response. Returns [(siid, piid, status), ...]."""
    if len(pt) < 6 or (pt[1] & 0xF0) != 0x20 or pt[4] != 0x01:
        raise MiotProtocolError(f"bad set-response header: {pt[:6].hex()}")
    count = pt[5]
    i = 6
    out: list[tuple[int, int, int]] = []
    for _ in range(count):
        if i + 5 > len(pt):
            raise MiotProtocolError(f"truncated set-response: {pt.hex()}")
        siid = pt[i]
        piid = int.from_bytes(pt[i + 1 : i + 3], "little")
        status = int.from_bytes(pt[i + 3 : i + 5], "little")
        out.append((siid, piid, status))
        i += 5
    if i != len(pt):
        raise MiotProtocolError(f"unexpected trailing set-response data: {pt.hex()}")
    return out


async def set_property(
    session: MiSession,
    siid: int,
    piid: int,
    value: int | bool,
    *,
    seq: int | None = None,
    u16: bool = False,
    u32: bool = False,
    timeout: float | None = None,
) -> None:
    """Write one property. Raises MiotProtocolError on non-zero status."""
    await set_properties(
        session,
        ((siid, piid, value, u16, u32),),
        seq=seq,
        timeout=timeout,
    )


async def set_properties(
    session: MiSession,
    items: tuple[tuple[int, int, int | bool, bool, bool], ...],
    *,
    seq: int | None = None,
    timeout: float | None = None,
) -> None:
    """Write one or more properties atomically. Raises on non-zero status."""
    if seq is None:
        seq = session.next_sequence()
    request = encode_set_properties(seq, items)
    response_pt = await session.send_request(request, timeout=timeout)
    results = parse_set_response(response_pt)
    if len(results) != len(items):
        raise MiotProtocolError(
            f"set_properties expected exactly {len(items)} result(s), "
            f"got {len(results)}"
        )
    for (siid, piid, *_), (r_siid, r_piid, r_status) in zip(items, results):
        if (r_siid, r_piid) != (siid, piid):
            raise MiotProtocolError(
                f"set_property(siid={siid}, piid=0x{piid:x}) got result for "
                f"siid={r_siid}, piid=0x{r_piid:x}"
            )
        if r_status != 0:
            raise MiotProtocolError(
                f"set_property(siid={siid}, piid=0x{piid:x}) failed "
                f"with status 0x{r_status:04x}"
            )
