import json
from pathlib import Path
import tomllib

from cuktech_ble.constants import AD1204_LOCAL_NAME, FE95_UUID


def test_home_assistant_manifest_is_connectable_sensor_only_shape() -> None:
    manifest = json.loads(
        Path("custom_components/cuktech_ble/manifest.json").read_text()
    )

    assert manifest["domain"] == "cuktech_ble"
    assert manifest["config_flow"] is True
    assert manifest["iot_class"] == "local_push"
    assert manifest["bluetooth"] == [
        {
            "local_name": AD1204_LOCAL_NAME,
            "service_uuid": FE95_UUID,
            "connectable": True,
        }
    ]


def test_release_metadata_stays_in_sync() -> None:
    manifest = json.loads(
        Path("custom_components/cuktech_ble/manifest.json").read_text()
    )
    hacs = json.loads(Path("hacs.json").read_text())
    pyproject = tomllib.loads(Path("pyproject.toml").read_text())

    assert manifest["version"] == pyproject["project"]["version"]
    assert hacs["homeassistant"] == "2025.3.0"


def test_home_assistant_skeleton_registers_expected_platforms() -> None:
    init_py = Path("custom_components/cuktech_ble/__init__.py").read_text()

    assert "Platform.SENSOR" in init_py
    assert "Platform.BINARY_SENSOR" in init_py
    assert "Platform.BUTTON" in init_py
    assert "Platform.SWITCH" in init_py
    assert "Platform.SELECT" in init_py
    assert "Platform.NUMBER" in init_py
    assert "Platform.EVENT" in init_py


def test_verified_switches_are_exposed() -> None:
    switch_py = Path("custom_components/cuktech_ble/switch.py").read_text()

    assert "AD1204UPortPowerSwitch" in switch_py
    assert "AD1204UProtocolSwitch" in switch_py
    assert "port_c1_power" in switch_py
    assert "c1_pd_protocol" in switch_py


def test_bundled_lovelace_cards_exist_and_registered() -> None:
    init_py = Path("custom_components/cuktech_ble/__init__.py").read_text()
    frontend_dir = Path("custom_components/cuktech_ble/frontend")

    for filename in (
        "cuktech-charger-card.js",
        "cuktech-charger-card-calm.js",
        "cuktech-charger-card-minimal.js",
    ):
        assert filename in init_py
        assert (frontend_dir / filename).is_file()
