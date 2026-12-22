#!/usr/bin/env python3
"""Download and validate 20-30 official multi-vendor IT hardware PDF datasheets.

Saves valid PDFs into data/datasheets/ and writes data/datasheets/manifest.json.
Every file is verified with PyMuPDF (valid PDF header, page_count > 0, text > 200 chars).
"""

from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

import pymupdf
import requests

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "data" / "datasheets"
OUT_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    ),
    "Accept": "application/pdf,application/octet-stream,*/*",
}

# Curated official public manufacturer PDF datasheet URLs across 8+ vendors & 5 IT categories
CANDIDATES = [
    # --- Switches & Networking ---
    {
        "filename": "cisco_catalyst_1300_series.pdf",
        "vendor": "Cisco",
        "category": "switch_network",
        "model_family": "Catalyst 1300 Series (PoE+)",
        "url": "https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-1300-series-switches/nb-06-cat1300-ser-data-sheet-cte-en.pdf",
    },
    {
        "filename": "cisco_catalyst_1200_series.pdf",
        "vendor": "Cisco",
        "category": "switch_network",
        "model_family": "Catalyst 1200 Series",
        "url": "https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-1200-series-switches/catalyst-1200-series-switches-data-sheet.pdf",
    },
    {
        "filename": "cisco_catalyst_9200_series.pdf",
        "vendor": "Cisco",
        "category": "switch_network",
        "model_family": "Catalyst 9200 Series",
        "url": "https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9200-series-switches/nb-06-cat9200-ser-data-cte-en.pdf",
    },
    {
        "filename": "cisco_catalyst_9300_series.pdf",
        "vendor": "Cisco",
        "category": "switch_network",
        "model_family": "Catalyst 9300 Series",
        "url": "https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9300-series-switches/nb-06-cat9300-ser-data-sheet-cte-en.pdf",
    },
    {
        "filename": "cisco_cbs350_series.pdf",
        "vendor": "Cisco",
        "category": "switch_network",
        "model_family": "Business 350 Series Managed Switches",
        "url": "https://www.cisco.com/c/en/us/products/collateral/switches/business-350-series-managed-switches/datasheet-c78-744156.pdf",
    },
    {
        "filename": "juniper_ex2300_series.pdf",
        "vendor": "Juniper",
        "category": "switch_network",
        "model_family": "EX2300 Ethernet Switch",
        "url": "https://www.juniper.net/assets/us/en/local/pdf/datasheets/1000595-en.pdf",
    },
    {
        "filename": "juniper_ex3400_series.pdf",
        "vendor": "Juniper",
        "category": "switch_network",
        "model_family": "EX3400 Ethernet Switch",
        "url": "https://www.juniper.net/assets/us/en/local/pdf/datasheets/1000591-en.pdf",
    },
    {
        "filename": "juniper_ex4100_series.pdf",
        "vendor": "Juniper",
        "category": "switch_network",
        "model_family": "EX4100 Ethernet Switch",
        "url": "https://www.juniper.net/content/dam/www/assets/datasheets/us/en/switches/ex4100-ethernet-switch-datasheet.pdf",
    },
    {
        "filename": "aruba_cx_6000_series.pdf",
        "vendor": "HPE Aruba",
        "category": "switch_network",
        "model_family": "Aruba CX 6000 Switch Series",
        "url": "https://www.arubanetworks.com/assets/ds/DS_CX6000.pdf",
    },
    {
        "filename": "aruba_cx_6100_series.pdf",
        "vendor": "HPE Aruba",
        "category": "switch_network",
        "model_family": "Aruba CX 6100 Switch Series",
        "url": "https://www.arubanetworks.com/assets/ds/DS_CX6100.pdf",
    },
    {
        "filename": "aruba_2930f_series.pdf",
        "vendor": "HPE Aruba",
        "category": "switch_network",
        "model_family": "Aruba 2930F Switch Series",
        "url": "https://www.arubanetworks.com/assets/ds/DS_2930FSwitchSeries.pdf",
    },
    {
        "filename": "aruba_instant_on_1930.pdf",
        "vendor": "HPE Aruba",
        "category": "switch_network",
        "model_family": "Aruba Instant On 1930 Switch",
        "url": "https://www.arubanetworks.com/assets/ds/DS_AIO_1930SwitchSeries.pdf",
    },
    {
        "filename": "tplink_tl_sg2428p.pdf",
        "vendor": "TP-Link",
        "category": "switch_network",
        "model_family": "Omada TL-SG2428P 24-Port PoE+",
        "url": "https://static.tp-link.com/upload/product-overview/2023/202305/20230519/TL-SG2428P%20V4.0_Datasheet.pdf",
    },
    {
        "filename": "tplink_tl_sg3428mp.pdf",
        "vendor": "TP-Link",
        "category": "switch_network",
        "model_family": "Omada TL-SG3428MP 24-Port PoE+",
        "url": "https://static.tp-link.com/upload/product-overview/2023/202305/20230519/TL-SG3428MP%20V4.0_Datasheet.pdf",
    },
    {
        "filename": "ruckus_icx_8200.pdf",
        "vendor": "Ruckus",
        "category": "switch_network",
        "model_family": "ICX 8200 Campus Switch",
        "url": "https://webresources.ruckuswireless.com/datasheets/icx8200/ds-ruckus-icx-8200.pdf",
    },
    # --- Firewalls & Security ---
    {
        "filename": "fortinet_fortigate_60f.pdf",
        "vendor": "Fortinet",
        "category": "firewall_security",
        "model_family": "FortiGate / FortiWiFi 60F Series",
        "url": "https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/fortigate-fortiwifi-60f-series.pdf",
    },
    {
        "filename": "fortinet_fortigate_100f.pdf",
        "vendor": "Fortinet",
        "category": "firewall_security",
        "model_family": "FortiGate 100F Series",
        "url": "https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/fortigate-100f-series.pdf",
    },
    {
        "filename": "fortinet_fortigate_200f.pdf",
        "vendor": "Fortinet",
        "category": "firewall_security",
        "model_family": "FortiGate 200F Series",
        "url": "https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/fortigate-200f-series.pdf",
    },
    {
        "filename": "paloalto_pa_400_series.pdf",
        "vendor": "Palo Alto Networks",
        "category": "firewall_security",
        "model_family": "PA-400 Series NGFW",
        "url": "https://www.paloaltonetworks.com/content/dam/pan/en_US/assets/pdf/datasheets/pa-400-series.pdf",
    },
    {
        "filename": "paloalto_pa_1400_series.pdf",
        "vendor": "Palo Alto Networks",
        "category": "firewall_security",
        "model_family": "PA-1400 Series NGFW",
        "url": "https://www.paloaltonetworks.com/content/dam/pan/en_US/assets/pdf/datasheets/pa-1400-series.pdf",
    },
    {
        "filename": "cisco_secure_firewall_1000.pdf",
        "vendor": "Cisco",
        "category": "firewall_security",
        "model_family": "Secure Firewall 1000 Series",
        "url": "https://www.cisco.com/c/en/us/products/collateral/security/firepower-1000-series/datasheet-c78-742469.pdf",
    },
    {
        "filename": "juniper_srx300_series.pdf",
        "vendor": "Juniper",
        "category": "firewall_security",
        "model_family": "SRX300 Services Gateway",
        "url": "https://www.juniper.net/assets/us/en/local/pdf/datasheets/1000550-en.pdf",
    },
    {
        "filename": "sophos_xgs_series.pdf",
        "vendor": "Sophos",
        "category": "firewall_security",
        "model_family": "XGS Series Firewall",
        "url": "https://www.sophos.com/en-us/medialibrary/PDFs/factsheets/sophos-xg-series-ds.pdf",
    },
    # --- Servers & Storage ---
    {
        "filename": "dell_poweredge_r650.pdf",
        "vendor": "Dell",
        "category": "server_storage",
        "model_family": "PowerEdge R650 Spec Sheet",
        "url": "https://i.dell.com/sites/csdocuments/Product_Docs_en/Documents/dell-poweredge-r650-spec-sheet.pdf",
    },
    {
        "filename": "dell_poweredge_r750.pdf",
        "vendor": "Dell",
        "category": "server_storage",
        "model_family": "PowerEdge R750 Spec Sheet",
        "url": "https://i.dell.com/sites/csdocuments/Product_Docs_en/Documents/dell-poweredge-r750-spec-sheet.pdf",
    },
    {
        "filename": "dell_poweredge_r660.pdf",
        "vendor": "Dell",
        "category": "server_storage",
        "model_family": "PowerEdge R660 Spec Sheet",
        "url": "https://www.delltechnologies.com/asset/en-us/products/servers/technical-support/poweredge-r660-spec-sheet.pdf",
    },
    {
        "filename": "lenovo_thinksystem_sr650.pdf",
        "vendor": "Lenovo",
        "category": "server_storage",
        "model_family": "ThinkSystem SR650",
        "url": "https://lenovopress.lenovo.com/ds0063-lenovo-thinksystem-sr650.pdf",
    },
    {
        "filename": "lenovo_thinksystem_sr630_v2.pdf",
        "vendor": "Lenovo",
        "category": "server_storage",
        "model_family": "ThinkSystem SR630 V2",
        "url": "https://lenovopress.lenovo.com/ds0132-lenovo-thinksystem-sr630-v2.pdf",
    },
    {
        "filename": "synology_rs1221_plus.pdf",
        "vendor": "Synology",
        "category": "server_storage",
        "model_family": "RackStation RS1221+ / RS1221RP+",
        "url": "https://global.download.synology.com/download/Document/Hardware/DataSheet/RackStation/21-year/RS1221+/enu/Synology_RS1221+_RS1221RP+_Data_Sheet_enu.pdf",
    },
    {
        "filename": "synology_rs2423_plus.pdf",
        "vendor": "Synology",
        "category": "server_storage",
        "model_family": "RackStation RS2423+ / RS2423RP+",
        "url": "https://global.download.synology.com/download/Document/Hardware/DataSheet/RackStation/23-year/RS2423+/enu/Synology_RS2423+_RS2423RP+_Data_Sheet_enu.pdf",
    },
    # --- IP Cameras / CCTV ---
    {
        "filename": "axis_p3265_lv.pdf",
        "vendor": "Axis",
        "category": "camera_cctv",
        "model_family": "AXIS P3265-LV Dome Camera",
        "url": "https://www.axis.com/dam/public/1f/3c/07/datasheet-axis-p3265-lv-en-US-365180.pdf",
    },
    {
        "filename": "axis_m3085_v.pdf",
        "vendor": "Axis",
        "category": "camera_cctv",
        "model_family": "AXIS M3085-V Dome Camera",
        "url": "https://www.axis.com/dam/public/48/7b/22/datasheet-axis-m3085-v-en-US-379396.pdf",
    },
    {
        "filename": "ubiquiti_unifi_g5_bullet.pdf",
        "vendor": "Ubiquiti",
        "category": "camera_cctv",
        "model_family": "UniFi Protect G5 Bullet",
        "url": "https://dl.ui.com/ds/uvc-g5-bullet_ds.pdf",
    },
    {
        "filename": "ubiquiti_unifi_usw_pro_24_poe.pdf",
        "vendor": "Ubiquiti",
        "category": "switch_network",
        "model_family": "UniFi Switch Pro 24 PoE",
        "url": "https://dl.ui.com/ds/usw-pro-24-poe_ds.pdf",
    },
    # --- UPS & Power ---
    {
        "filename": "apc_smartups_smt1500.pdf",
        "vendor": "APC (Schneider)",
        "category": "ups_power",
        "model_family": "Smart-UPS SMT1500I",
        "url": "https://download.schneider-electric.com/files?p_Doc_Ref=SPD_AHUG-9X5J68_EN&p_enDocType=Technical+data+sheet&p_File_Name=SMT1500I_datasheet.pdf",
    },
]


def validate_pdf(path: Path) -> tuple[bool, int, int, str]:
    try:
        raw = path.read_bytes()
        if not raw.startswith(b"%PDF"):
            return False, 0, 0, "Not a PDF header"
        doc = pymupdf.open(str(path))
        pages = doc.page_count
        if pages <= 0:
            doc.close()
            return False, 0, 0, "Zero pages"
        text_len = sum(len(doc[i].get_text("text")) for i in range(min(pages, 10)))
        doc.close()
        if text_len < 200:
            return False, pages, text_len, f"Low text ({text_len} chars)"
        return True, pages, text_len, "ok"
    except Exception as e:
        return False, 0, 0, str(e)


def main() -> None:
    manifest = []
    ok_count = 0
    for item in CANDIDATES:
        dest = OUT_DIR / item["filename"]
        try:
            r = requests.get(item["url"], headers=HEADERS, timeout=25, allow_redirects=True)
            if r.status_code != 200:
                print(f"SKIP [{r.status_code}] {item['filename']}")
                continue
            dest.write_bytes(r.content)
            valid, pages, text_len, msg = validate_pdf(dest)
            if not valid:
                print(f"INVALID ({msg}) {item['filename']} — removing")
                dest.unlink(missing_ok=True)
                continue
            sha = hashlib.sha256(r.content).hexdigest()
            manifest.append({
                "filename": item["filename"],
                "vendor": item["vendor"],
                "category": item["category"],
                "model_family": item["model_family"],
                "pages": pages,
                "bytes": len(r.content),
                "text_chars_first10": text_len,
                "sha256": sha,
                "source_url": r.url,
            })
            ok_count += 1
            print(f"OK   {item['filename']} | {item['vendor']} | {pages}p | {len(r.content)//1024} KB")
        except Exception as e:
            print(f"ERR  {item['filename']}: {e}")
            if dest.exists():
                dest.unlink(missing_ok=True)

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    vendors = sorted({m["vendor"] for m in manifest})
    total_mb = sum(m["bytes"] for m in manifest) / (1024 * 1024)
    print(f"\nDONE: {ok_count} valid PDFs across {len(vendors)} vendors ({total_mb:.2f} MB) -> {manifest_path}")
    print("Vendors:", ", ".join(vendors))


if __name__ == "__main__":
    main()
