#!/usr/bin/env python3
import http.server
import json
import os
import re
import socketserver
import unicodedata
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser

PORT = int(os.environ.get("PORT", "3000"))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
GAROPABA_LAT = -28.0235
GAROPABA_LON = -48.6135
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"


def load_env():
    env_path = os.path.join(BASE_DIR, ".env")
    if not os.path.exists(env_path):
        return
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if k and k not in os.environ:
                os.environ[k] = v


load_env()
GOOGLE_KEY = os.environ.get("GOOGLE_PLACES_API_KEY", "")
SERPER_KEY = os.environ.get("SERPER_API_KEY", "")


def normalize_text(s):
    s = (s or "").lower()
    s = "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
    s = re.sub(r"[^a-z0-9\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def dedupe_key(name):
    n = normalize_text(name)
    n = re.sub(r"\b(garopaba|sc|ltda|me|epp|restaurante|pizzaria|barbearia|farmacia|loja)\b", "", n)
    n = re.sub(r"\s+", " ", n).strip()
    return n or normalize_text(name)


def http_get_json(url, headers=None):
    req = urllib.request.Request(url, headers=headers or {"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=10) as resp:
        return json.loads(resp.read().decode("utf-8"))


def map_google_category(types):
    s = set(types or [])
    if "pharmacy" in s or "drugstore" in s:
        return "farmacias"
    if s & {"hospital", "doctor", "dentist", "health"}:
        return "saude"
    if s & {"cafe", "bakery", "meal_takeaway"}:
        return "lanchonetes"
    if s & {"bar", "night_club"}:
        return "bares"
    if s & {"restaurant", "food"}:
        return "restaurantes"
    if "lodging" in s:
        return "hoteis"
    if s & {"supermarket", "grocery_or_supermarket"}:
        return "supermercados"
    if "gas_station" in s:
        return "postos"
    if s & {"tourist_attraction", "park", "natural_feature"}:
        return "praias"
    return "servicos"


def fetch_google_places(query):
    if not GOOGLE_KEY:
        return []
    params = urllib.parse.urlencode({
        "query": f"{query} em Garopaba SC",
        "location": f"{GAROPABA_LAT},{GAROPABA_LON}",
        "radius": "14000",
        "language": "pt-BR",
        "key": GOOGLE_KEY,
    })
    url = f"https://maps.googleapis.com/maps/api/place/textsearch/json?{params}"
    data = http_get_json(url)
    results = []
    for p in data.get("results", []):
        addr = p.get("formatted_address", "Garopaba - SC")
        m = re.search(r"-\s*([^,-]+),\s*Garopaba", addr, re.I)
        neighborhood = m.group(1).strip() if m else "Garopaba"
        types = p.get("types", [])
        results.append({
            "id": f"gp-{p.get('place_id')}",
            "name": p.get("name"),
            "category": map_google_category(types),
            "neighborhood": neighborhood,
            "address": addr,
            "phone": "",
            "rating": p.get("rating"),
            "reviews": p.get("user_ratings_total", 0),
            "price": "$" * p["price_level"] if p.get("price_level") else "",
            "description": f"{p.get('name')} em {neighborhood}, Garopaba. Resultado ao vivo via Google.",
            "tags": ["Google", "Tempo real"] + [t.replace("_", " ") for t in types[:2]],
            "mapUrl": f"https://www.google.com/maps/place/?q=place_id:{p.get('place_id')}",
            "website": "",
            "is24h": False,
            "isLiveResult": True,
            "source": "google",
            "hours": None,
        })
    return results


def is_web_result_relevant(title, snippet, query, link=""):
    combined = normalize_text(f"{title} {snippet} {link}")
    if not any(loc in combined for loc in ("garopaba", "ferrugem", "silveira", "ibiraquera", "gamboa", "siriu", "campo duna", "palhocinha")):
        return False
    stop = {"de", "da", "do", "das", "dos", "em", "na", "no", "para", "com", "loja", "lojas", "garopaba", "sc"}
    q_words = [w for w in normalize_text(query).split() if len(w) >= 3 and w not in stop]
    if not q_words:
        return True
    for w in q_words:
        if w in combined:
            continue
        if len(w) >= 5 and w.endswith("s") and w[:-1] in combined:
            continue
        if len(w) >= 6 and w.endswith("es") and w[:-2] in combined:
            continue
        return False
    return True


def fetch_serper_google(query):
    if not SERPER_KEY:
        return []
    payload = json.dumps({"q": f"{query} em Garopaba SC", "gl": "br", "hl": "pt-br"}).encode("utf-8")
    req = urllib.request.Request(
        "https://google.serper.dev/places",
        data=payload,
        headers={"Content-Type": "application/json", "X-API-KEY": SERPER_KEY, "User-Agent": UA},
    )
    out = []
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        for idx, p in enumerate(data.get("places", [])):
            title = p.get("title")
            if not title:
                continue
            out.append({
                "id": f"serp-{idx}-{abs(hash(title)) % 100000}",
                "name": title,
                "category": "servicos",
                "neighborhood": "Garopaba",
                "address": p.get("address") or "Garopaba - SC",
                "phone": p.get("phoneNumber") or "",
                "rating": p.get("rating"),
                "reviews": p.get("ratingCount") or 0,
                "price": "",
                "description": p.get("category") or f"{title} em Garopaba. Resultado ao vivo via Google.",
                "tags": ["Google", "Tempo real", p.get("category") or "Garopaba"],
                "mapUrl": f"https://www.google.com/maps/search/?api=1&query={urllib.parse.quote(title + ' Garopaba SC')}",
                "website": p.get("website") or "",
                "is24h": False,
                "isLiveResult": True,
                "source": "google",
                "hours": None,
            })
    except Exception:
        pass
    return out


def _make_web_item(idx, title, link, snippet, search_q):
    clean_name = re.split(r"\s+[|\-–—]\s+", title)[0].strip() or title
    domain = urllib.parse.urlparse(link).netloc.replace("www.", "")
    return {
        "id": f"web-{idx}-{abs(hash(link)) % 100000}",
        "name": clean_name,
        "category": "servicos",
        "neighborhood": "Garopaba",
        "address": f"Resultado web ({domain}) • Garopaba - SC",
        "phone": "",
        "rating": None,
        "reviews": 0,
        "price": "",
        "description": snippet or f"Resultado encontrado na web para {search_q}.",
        "tags": ["Web ao vivo", domain],
        "mapUrl": f"https://www.google.com/maps/search/?api=1&query={urllib.parse.quote(clean_name + ' Garopaba SC')}",
        "website": link,
        "is24h": False,
        "isLiveResult": True,
        "source": "web",
        "hours": None,
    }


def _strip_tags(html_str):
    import html as html_mod
    txt = re.sub(r"<[^>]+>", " ", html_str or "")
    return re.sub(r"\s+", " ", html_mod.unescape(txt)).strip()


def fetch_bing_rss_web(query):
    import xml.etree.ElementTree as ET

    search_q = f"{query} em Garopaba SC"
    headers = {"User-Agent": UA, "Accept-Language": "pt-BR,pt;q=0.9"}
    out = []

    # 1) Tenta Bing RSS
    try:
        url = "https://www.bing.com/search?" + urllib.parse.urlencode({"q": search_q, "format": "rss", "mkt": "pt-BR"})
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=8) as resp:
            xml_bytes = resp.read()
        root = ET.fromstring(xml_bytes)
        for idx, item in enumerate(root.findall(".//item")[:15]):
            title = (item.findtext("title") or "").strip()
            link = (item.findtext("link") or "").strip()
            snippet = _strip_tags(item.findtext("description") or "")
            if title and link.startswith("http") and is_web_result_relevant(title, snippet, query, link):
                out.append(_make_web_item(idx, title, link, snippet, search_q))
        if out:
            return out
    except Exception:
        pass

    # 2) Fallback: Bing HTML
    try:
        url = "https://www.bing.com/search?" + urllib.parse.urlencode({"q": search_q, "mkt": "pt-BR", "setlang": "pt-BR"})
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=8) as resp:
            page = resp.read().decode("utf-8", errors="ignore")
        blocks = re.findall(r'<li class="b_algo"[^>]*>(.*?)</li>', page, re.S | re.I)
        for idx, blk in enumerate(blocks[:15]):
            m = re.search(r'<h2[^>]*>.*?<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>', blk, re.S | re.I)
            if not m:
                continue
            link, title = m.group(1).strip(), _strip_tags(m.group(2))
            sm = re.search(r'<p[^>]*>(.*?)</p>', blk, re.S | re.I)
            snippet = _strip_tags(sm.group(1)) if sm else ""
            if title and link.startswith("http") and is_web_result_relevant(title, snippet, query, link):
                out.append(_make_web_item(idx, title, link, snippet, search_q))
        if out:
            return out
    except Exception:
        pass

    # 3) Fallback: DuckDuckGo Lite
    try:
        data = urllib.parse.urlencode({"q": search_q, "kl": "br-pt"}).encode("utf-8")
        req = urllib.request.Request("https://lite.duckduckgo.com/lite/", data=data, headers=headers)
        with urllib.request.urlopen(req, timeout=8) as resp:
            page = resp.read().decode("utf-8", errors="ignore")
        links = re.findall(r'<a[^>]+class=[\'"]result-link[\'"][^>]+href=[\'"]([^\'"]+)[\'"][^>]*>(.*?)</a>', page, re.S | re.I)
        snippets = re.findall(r'<td[^>]+class=[\'"]result-snippet[\'"][^>]*>(.*?)</td>', page, re.S | re.I)
        for idx, (link, raw_title) in enumerate(links[:15]):
            title = _strip_tags(raw_title)
            snippet = _strip_tags(snippets[idx]) if idx < len(snippets) else ""
            if title and link.startswith("http") and is_web_result_relevant(title, snippet, query, link):
                out.append(_make_web_item(idx, title, link, snippet, search_q))
    except Exception:
        pass

    return out


def fetch_nominatim(query):
    params = urllib.parse.urlencode({
        "format": "jsonv2",
        "addressdetails": "1",
        "limit": "20",
        "countrycodes": "br",
        "viewbox": "-48.75,-27.92,-48.54,-28.16",
        "q": f"{query}, Garopaba, SC",
    })
    url = f"https://nominatim.openstreetmap.org/search?{params}"
    items = http_get_json(url, {"User-Agent": "ProcuraGaropaba/1.0"})
    out = []
    for item in items:
        name = item.get("name")
        if not name or not item.get("lat") or not item.get("lon"):
            continue
        lat, lon = float(item["lat"]), float(item["lon"])
        if not (-28.16 <= lat <= -27.92 and -48.75 <= lon <= -48.54):
            continue
        addr = item.get("address", {})
        suburb = addr.get("suburb") or addr.get("neighbourhood") or addr.get("city_district") or "Garopaba"
        road = ", ".join(x for x in [addr.get("road"), addr.get("house_number")] if x)
        out.append({
            "id": f"nom-{item.get('place_id')}",
            "name": name,
            "category": "servicos",
            "neighborhood": suburb,
            "address": f"{road} - {suburb}, Garopaba - SC" if road else f"{suburb}, Garopaba - SC",
            "phone": "",
            "rating": None,
            "reviews": 0,
            "price": "",
            "description": f"{(item.get('type') or 'Local').replace('_', ' ')} em {suburb}, Garopaba. Resultado ao vivo.",
            "tags": ["Tempo real", (item.get("type") or "Garopaba").replace("_", " ")],
            "mapUrl": f"https://www.google.com/maps/search/?api=1&query={urllib.parse.quote(name + ' Garopaba SC')}",
            "website": "",
            "is24h": False,
            "isLiveResult": True,
            "source": "nominatim",
            "hours": None,
        })
    return out


def fetch_overpass(query):
    safe = re.sub(r'["\\]', "", query).strip()
    if len(safe) < 2:
        return []
    around = f"(around:14000,{GAROPABA_LAT},{GAROPABA_LON})"
    ql = f'[out:json][timeout:10];(nwr["name"~"{safe}",i]{around};nwr["cuisine"~"{safe}",i]["name"]{around};nwr["shop"~"{safe}",i]["name"]{around};);out center 35;'
    body = urllib.parse.urlencode({"data": ql}).encode("utf-8")
    req = urllib.request.Request(
        "https://overpass-api.de/api/interpreter",
        data=body,
        headers={"Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"},
    )
    with urllib.request.urlopen(req, timeout=12) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    out = []
    for el in data.get("elements", []):
        tags = el.get("tags", {})
        name = tags.get("name")
        if not name:
            continue
        suburb = tags.get("addr:suburb") or tags.get("addr:neighbourhood") or "Garopaba"
        street = ", ".join(x for x in [tags.get("addr:street"), tags.get("addr:housenumber")] if x)
        out.append({
            "id": f"osm-{el.get('type')}-{el.get('id')}",
            "name": name,
            "category": "servicos",
            "neighborhood": suburb,
            "address": f"{street} - {suburb}, Garopaba - SC" if street else f"{suburb}, Garopaba - SC",
            "phone": tags.get("phone") or tags.get("contact:phone") or "",
            "rating": None,
            "reviews": 0,
            "price": "",
            "description": f"{(tags.get('shop') or tags.get('amenity') or tags.get('cuisine') or 'Local').replace('_', ' ')} em {suburb}, Garopaba.",
            "tags": ["Tempo real"],
            "mapUrl": f"https://www.google.com/maps/search/?api=1&query={urllib.parse.quote(name + ' Garopaba SC')}",
            "website": tags.get("website") or "",
            "is24h": tags.get("opening_hours") == "24/7",
            "isLiveResult": True,
            "source": "overpass",
            "hours": None,
        })
    return out


def deduplicate(lists):
    seen = set()
    merged = []
    for lst in lists:
        for item in lst:
            k1 = normalize_text(item.get("name"))
            k2 = dedupe_key(item.get("name"))
            if k1 in seen or (len(k2) >= 4 and k2 in seen):
                continue
            seen.add(k1)
            if len(k2) >= 4:
                seen.add(k2)
            merged.append(item)
    return merged


class ProcuraHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/health":
            self.send_json({"ok": True, "googleEnabled": bool(GOOGLE_KEY or SERPER_KEY), "webSearchEnabled": True})
            return
        if parsed.path == "/api/search":
            qs = urllib.parse.parse_qs(parsed.query)
            q = (qs.get("q", [""])[0] or "").strip()
            if len(q) < 2:
                self.send_json({"results": [], "googleEnabled": bool(GOOGLE_KEY or SERPER_KEY)})
                return
            with ThreadPoolExecutor(max_workers=5) as pool:
                f_google = pool.submit(fetch_google_places, q)
                f_serper = pool.submit(fetch_serper_google, q)
                f_web = pool.submit(fetch_bing_rss_web, q)
                f_overpass = pool.submit(fetch_overpass, q)
                f_nom = pool.submit(fetch_nominatim, q)
                lists = []
                for f in (f_google, f_serper, f_overpass, f_nom, f_web):
                    try:
                        lists.append(f.result(timeout=12))
                    except Exception:
                        lists.append([])
            results = deduplicate(lists)
            self.send_json({
                "query": q,
                "googleEnabled": bool(GOOGLE_KEY or SERPER_KEY),
                "webSearchEnabled": True,
                "count": len(results),
                "results": results,
            })
            return
        super().do_GET()

    def send_json(self, payload):
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)


if __name__ == "__main__":
    with socketserver.ThreadingTCPServer(("", PORT), ProcuraHandler) as httpd:
        print(f"PROCURA GAROPABA rodando em http://localhost:{PORT}")
        print(f"Google Places API: {'ATIVA' if GOOGLE_KEY else 'Não configurada (usando Web Search + OpenStreetMap ao vivo)'}")
        httpd.serve_forever()
