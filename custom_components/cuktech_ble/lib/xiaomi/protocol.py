"""Constants for the Xiaomi Mi BLE standard-auth handshake."""

from __future__ import annotations

UPNP_UUID = "00000010-0000-1000-8000-00805f9b34fb"
AVDTP_UUID = "00000019-0000-1000-8000-00805f9b34fb"

CMD_GET_INFO = bytes.fromhex("a2 00 00 00")
CMD_SET_KEY = bytes.fromhex("15 00 00 00")
CMD_LOGIN = bytes.fromhex("24 00 00 00")
CMD_AUTH = bytes.fromhex("13 00 00 00")

CMD_SEND_DATA = bytes.fromhex("00 00 00 03 04 00")
CMD_SEND_DID = bytes.fromhex("00 00 00 00 02 00")
CMD_SEND_KEY = bytes.fromhex("00 00 00 0b 01 00")
CMD_SEND_INFO = bytes.fromhex("00 00 00 0a 02 00")

RCV_RDY = bytes.fromhex("00 00 01 01")
RCV_OK = bytes.fromhex("00 00 01 00")
RCV_TOUT = bytes.fromhex("00 00 01 05 01 00")
RCV_ERR = bytes.fromhex("00 00 01 05 03 00")

GREETING_TRIGGER = bytes.fromhex("a4")
OFFICIAL_ACK = bytes.fromhex("00 00 03 00")

RCV_RESP_KEY = bytes.fromhex("00 00 00 0d 01 00")
RCV_RESP_INFO = bytes.fromhex("00 00 00 0c 02 00")
RCV_WR_DID = bytes.fromhex("00 00 00 00 02 00")
RCV_RESP_DATA = bytes.fromhex("00 00 00 03 04 00")

CFM_REGISTER_OK = bytes.fromhex("11 00 00 00")
CFM_REGISTER_ERR = bytes.fromhex("12 00 00 00")
CFM_LOGIN_OK = bytes.fromhex("21 00 00 00")
CFM_LOGIN_ERR = bytes.fromhex("23 00 00 00")

AUTH_ERRORS = {
    bytes.fromhex("e0 00 00 00"),
    bytes.fromhex("e1 00 00 00"),
    bytes.fromhex("e2 00 00 00"),
    bytes.fromhex("e3 00 00 00"),
}

PARCEL_CHUNK_SIZE = 18
