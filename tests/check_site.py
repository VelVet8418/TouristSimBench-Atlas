"""Offline smoke checks for a static installation, Python 3.10+ standard library."""
import base64
from html.parser import HTMLParser
from pathlib import Path
import re
import unittest
import xml.etree.ElementTree as ET
from urllib.parse import unquote, urlparse

BASE = Path(__file__).resolve().parents[1]


class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []
        self.feed((BASE / "index.html").read_text("utf-8"))

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))


class Site(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tags = Document().tags
        cls.js = (BASE / "assets/ui/atlas.js").read_text("utf-8")
        cls.css = (BASE / "assets/ui/atlas.css").read_text("utf-8")
        cls.ride = (BASE / "assets/ui/tram.js").read_text("utf-8")
        cls.js += "\n" + cls.ride
        cls.css += "\n" + (BASE / "assets/ui/tram.css").read_text("utf-8")
        cls.camera = (BASE / "assets/ui/camera.js").read_text("utf-8")
        cls.js += "\n" + cls.camera
        cls.css += "\n" + (BASE / "assets/ui/camera.css").read_text("utf-8")
        cls.readme = (BASE / "README.md").read_text("utf-8")
        cls.rights = (BASE / "RIGHTS.md").read_text("utf-8")

    def assert_local(self, value, relative_to=BASE):
        u = urlparse(value)
        self.assertFalse(u.scheme or u.netloc or u.path.startswith("/"), value)
        path = (relative_to / unquote(u.path)).resolve()
        self.assertTrue(path.is_relative_to(BASE), path)
        self.assertTrue(path.is_file(), path)
        self.assertGreater(path.stat().st_size, 0)

    def test_navigation(self):
        ids = [a["id"] for _, a in self.tags if "id" in a]
        self.assertEqual(len(ids), len(set(ids)))
        for tag, a in self.tags:
            if a.get("href", "").startswith("#"):
                self.assertIn(a["href"][1:], ids)
            for field in ("for", "aria-controls", "aria-labelledby", "aria-describedby"):
                for key in a.get(field, "").split():
                    self.assertIn(key, ids)
            if tag == "a" and a.get("target") == "_blank":
                self.assertIn("noopener", a.get("rel", "").split())
        self.assertEqual(sum(a.get("role") == "tabpanel" for _, a in self.tags), 3)
        self.assertEqual(sum(a.get("role") == "tab" for _, a in self.tags), 3)

    def test_static_resources(self):
        for tag, a in self.tags:
            self.assertNotIn(tag, ("iframe", "object", "embed", "form"))
            for field in ("src", "srcset"):
                if field in a:
                    self.assert_local(a[field])
            if tag == "link" and a.get("rel") in ("icon", "stylesheet", "apple-touch-icon"):
                self.assert_local(a["href"])
        for link in re.findall(r"url\(([^)]+)\)", self.css):
            self.assert_local(link.strip(" '\""), BASE / "assets/ui")
        for doc in ("README.md", "RIGHTS.md", "CONTRIBUTING.md", "docs/methods.md", "benchmark/README.md"):
            path = BASE / doc
            for href in re.findall(r"\]\(([^)]+)\)", path.read_text("utf-8")):
                if not href.startswith(("https://", "#")):
                    self.assert_local(href, path.parent)
        self.assert_local("assets/share/hakodate.jpg")

    def test_credits_and_images(self):
        photos = sorted((BASE / "assets/photos").glob("*.webp"))
        self.assertEqual(len(photos), 10)
        for p in photos:
            self.assertIn(p.stem, self.js)
            self.assertIn(p.name, self.rights)
            self.assertEqual(p.read_bytes()[8:12], b"WEBP")
        self.assertEqual(len(list((BASE / "assets/type").glob("*-OFL.txt"))), 3)
        self.assertEqual(len(list((BASE / "assets/type").glob("*.woff"))), 3)
        embedded = (BASE / "assets/art/offline.js").read_text("utf-8")
        data = embedded.split("base64,", 1)[1].split('"', 1)[0]
        self.assertEqual(base64.b64decode(data, validate=True)[8:12], b"WEBP")

    def test_postcard(self):
        self.assert_local("assets/art/quay.webp")
        self.assertIn("assets/art/quay.webp", self.js)
        field, = [a for tag, a in self.tags if a.get("id") == "inscription"]
        self.assertEqual(field["autocomplete"], "off")
        self.assertEqual(field["spellcheck"], "false")
        self.assertNotIn("name", field)
        for feature in ("localStorage", "sessionStorage", "sendBeacon", "fetch("):
            self.assertNotIn(feature, self.js)
        for start in ("market", "slope"):
            for finish in ("summit", "harbor"):
                self.assertIn(f"'{start}-{finish}'", self.js)

    def test_ticket_invitations(self):
        field, = [a for tag, a in self.tags if a.get("id") == "invite-link"]
        self.assertIn("readonly", field)
        self.assertNotIn("name", field)
        self.assertEqual(field["autocomplete"], "off")
        panel, = [a for tag, a in self.tags if a.get("id") == "lit"]
        self.assertEqual((panel["width"], panel["height"]), ("1440", "1720"))
        pairs = re.findall(r"\['([0-9]{2})',\['(market|slope)','(summit|harbor)'\]\]", self.js)
        self.assertEqual(len(pairs), 4)
        self.assertEqual(len({c for c, _, _ in pairs}), 4)
        self.assertEqual(len({(a, b) for _, a, b in pairs}), 4)
        self.assertIn("navigator.clipboard.writeText(inviteLink.value)", self.js)
        self.assertNotIn("clipboard.read", self.js)
        self.assertEqual(self.js.count("inviteLink.value="), 2)
        url = next(row.strip() for row in self.js.splitlines()
                   if row.strip().startswith("inviteLink.value='https://"))
        self.assertEqual(url, "inviteLink.value='https://velvet8418.github.io/TouristSimBench-Atlas/'+(lang()?'?lang=en':'')+'#ticket-'+code")
        for forbidden in ("navigator.share", "XMLHttpRequest", "WebSocket", "document.cookie"):
            self.assertNotIn(forbidden, self.js)
        draw = self.js.split("function proofTickets(")[1].split("function illuminateTickets(")[0]
        for forbidden in ("bank[", "photos/", "inscription", "postcard.", "clipboard"):
            self.assertNotIn(forbidden, draw)

    def test_carriage(self):
        scripts = [a["src"] for tag, a in self.tags if tag == "script" and "src" in a]
        self.assertIn("assets/ui/tram.js?v=5", scripts)
        self.assertLess(scripts.index("assets/ui/tram.js?v=5"), scripts.index("assets/ui/atlas.js?v=6"))
        self.assertIn("assets/ui/tram.css?v=5", [a.get("href") for tag, a in self.tags if tag == "link"])
        tram, = [a for tag, a in self.tags if tag == "dialog" and a.get("id") == "tram"]
        self.assertEqual(tram["aria-labelledby"], "tram-label")
        self.assertEqual([a["data-scene"] for _, a in self.tags if "data-scene" in a],
                         ["board", "seats", "pane", "album"])
        self.assertEqual(sum(a.get("data-action") == "tram" for _, a in self.tags), 2)
        self.assertIn("location.hash==='#last-tram'", self.ride)
        for lang in ("", "?lang=en"):
            self.assertIn("TouristSimBench-Atlas/" + lang + "#last-tram", (BASE / "README.md").read_text("utf-8"))
        for art in ("redcar", "riders", "from-tram"):
            self.assert_local(f"assets/art/{art}.webp")
            self.assertIn(art + ".webp", self.css)
        for ref in ("https://commons.wikimedia.org/wiki/File:Hakodate30_39inside01.JPG",
                    "https://commons.wikimedia.org/wiki/File:Hakodate_city_car_39_in_Komaba-syako_mae.jpg",
                    "https://creativecommons.org/publicdomain/zero/1.0/"):
            self.assertIn(ref, self.ride)
            self.assertIn(ref, self.rights)
            self.assertIn(ref, [a.get("href") for tag, a in self.tags if tag == "a"])
        for item in ("221.20", "Kuroc622", "2010.09.27", "2019.06.15"):
            self.assertIn(item, self.ride)
            self.assertIn(item.replace(".", "-") if item.count(".") == 2 else item, self.rights)
        for b in [a for tag, a in self.tags if a.get("data-action") == "audio"]:
            self.assertEqual(b["aria-pressed"], "false")
        for feature in ("indexedDB", "navigator.clipboard", "toDataURL", "toBlob", "URLSearchParams",
                        "window.open", "location.assign", "EventSource", "RTCPeerConnection"):
            self.assertNotIn(feature, self.ride)
        self.assertIn("erase();clearGrip();cancelSwap()", self.ride)

    def test_camera(self):
        scripts = [a["src"] for tag, a in self.tags if tag == "script" and "src" in a]
        self.assertLess(scripts.index("assets/ui/camera.js?v=6"), scripts.index("assets/ui/atlas.js?v=6"))
        self.assertIn("assets/ui/camera.css?v=6", [a.get("href") for tag, a in self.tags if tag == "link"])
        finder, = [a for tag, a in self.tags if tag == "dialog" and a.get("id") == "finder"]
        self.assertEqual(finder["aria-labelledby"], "focus-name")
        self.assertIn("location.hash==='#two-frames'", self.camera)
        for lang in ("", "?lang=en"):
            self.assertIn("TouristSimBench-Atlas/" + lang + "#two-frames", self.readme)
        controls = [a for tag, a in self.tags if tag == "button" and a.get("data-action") == "finder"]
        self.assertTrue(controls and all(b.get("aria-haspopup") == "dialog" for b in controls))
        cards = self.camera.split("const cards=[", 1)[1].split("\n  ]", 1)[0]
        rows = re.findall(r"\['([a-z0-9-]+)',(\.[0-9]+),(\.[0-9]+),\[", cards)
        self.assertEqual(len(rows), 10)
        self.assertEqual({p.stem for p in (BASE / "assets/photos").glob("*.webp")}, {r[0] for r in rows})
        for name, x, y in rows:
            self.assertTrue(0 < float(x) < 1 and 0 < float(y) < 1)
            self.assertIn(name + ".webp", self.rights)
        for snippet in ("getUserMedia", "mediaDevices", "navigator.", "sessionStorage", "localStorage",
                        "indexedDB", "cookie", "canvas", "toBlob", "toDataURL", "window.open",
                        "URLSearchParams", "fetch(", "sendBeacon", "XMLHttpRequest", "WebSocket"):
            self.assertNotIn(snippet, self.camera)
        self.assertIn("together.clear()", self.camera)
        self.assertIn("saved=second=null", self.camera)
        self.assertIn("hideFrames()", self.camera)

    def test_original_drawings(self):
        allowed = {"svg", "defs", "title", "use", "g", "path", "circle", "rect", "ellipse", "clipPath",
                   "mask", "linearGradient", "radialGradient", "stop", "pattern"}
        for f in ("camera.svg", "postbox.svg", "jetty.svg"):
            self.assert_local("assets/art/" + f)
            self.assertIn(f, self.rights)
            tree = ET.parse(BASE / "assets/art" / f)
            ids = [e.attrib["id"] for e in tree.iter() if "id" in e.attrib]
            self.assertEqual(len(ids), len(set(ids)))
            for e in tree.iter():
                self.assertIn(e.tag.rsplit("}", 1)[-1], allowed)
                for name, value in e.attrib.items():
                    self.assertFalse(name.lower().startswith("on"))
                    if name.endswith("href"):
                        self.assertTrue(value.startswith("#"))
                        self.assertIn(value[1:], ids)
                    for ref in re.findall(r"url\(([^)]+)\)", value):
                        self.assertTrue(ref.startswith("#"))
                        self.assertIn(ref[1:], ids)

    def test_community(self):
        base = "https://github.com/VelVet8418/TouristSimBench-Atlas/discussions"
        for suffix in ("", "/1", "/2"):
            link, = [a for tag, a in self.tags if tag == "a" and a.get("href") == base + suffix]
            self.assertEqual(link["target"], "_blank")
            self.assertIn("noreferrer", link["rel"])
        for suffix in ("/1", "/2"):
            self.assertIn(base + suffix, self.readme)
            self.assertIn(base + suffix, (BASE / "CONTRIBUTING.md").read_text("utf-8"))
        for lang in ("", "?lang=en"):
            self.assertIn("TouristSimBench-Atlas/" + lang + "#post-office", self.readme)
        turn, = [a for tag, a in self.tags if tag == "button" and a.get("id") == "turn-note"]
        self.assertEqual(turn["aria-controls"], "sealed-note")
        self.assertEqual(self.js.split("const portNotes=[", 1)[1].split("\n]", 1)[0].count("\n  [["), 4)
        self.assertIn("CONTRIBUTING.md", self.readme)

    def test_seats_match_example(self):
        for name, values in (("evening", [1, 1, 0, 1, 0, 0]), ("morning", [1, 1, 1, 0, 0, 0])):
            match = re.search(r"const " + name + r"\s*=\s*\[([01, ]+)\]", self.ride)
            self.assertIsNotNone(match)
            self.assertEqual(list(map(int, match.group(1).split(","))), values)

    def test_fictional_destinations(self):
        places = [a["data-place"] for _, a in self.tags if "data-place" in a]
        self.assertEqual(places, ["market", "slope", "summit", "harbor"])
        for place in places:
            self.assert_local("assets/art/" + place + ".webp")
            for number in (1, 2):
                self.assert_local(f"assets/photos/{place}-{number}.webp")
        for element, maximum in (("swap", 6), ("feasible", 384), ("develop", 100), ("align", 100)):
            attrs, = [a for tag, a in self.tags if tag == "input" and a.get("id") == element]
            self.assertEqual(attrs["type"], "range")
            self.assertEqual((int(attrs["min"]), int(attrs["max"])), (0, maximum))


if __name__ == "__main__":
    unittest.main(verbosity=2)
