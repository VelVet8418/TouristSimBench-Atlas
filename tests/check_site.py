"""Offline smoke checks for a static installation, Python 3.10+ standard library."""
import base64
from html.parser import HTMLParser
from pathlib import Path
import re
import unittest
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
            for field in ("for", "aria-controls", "aria-labelledby"):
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
        for doc in ("README.md", "RIGHTS.md", "docs/methods.md", "benchmark/README.md"):
            path = BASE / doc
            for href in re.findall(r"\]\(([^)]+)\)", path.read_text("utf-8")):
                if not href.startswith(("https://", "#")):
                    self.assert_local(href, path.parent)
        self.assert_local("assets/share/hakodate.jpg")

    def test_credits_and_images(self):
        photos = sorted((BASE / "assets/photos").glob("*.webp"))
        self.assertEqual(len(photos), 8)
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
