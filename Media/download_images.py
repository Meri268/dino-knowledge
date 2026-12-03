#!/usr/bin/env python3
"""
Dino image downloader
---------------------
Downloads one free-licensed image for every dinosaur / topic in dinosaurs.json
from Wikipedia / Wikimedia Commons, saves it to Media/images/, updates the
"image" path in dinosaurs.json, and writes image-credits.json + CREDITS.md
(Wikimedia images need credit to the author + license on your website).

How to run (Mac Terminal):
    cd ~/Desktop/"Website Project"/Media
    python3 download_images.py

Uses only built-in Python + the curl command that comes with macOS.
"""
import json, os, re, subprocess, sys, time, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "dinosaurs.json")
IMG_DIR = os.path.join(HERE, "images")
API = "https://en.wikipedia.org/w/api.php"
UA = "DinoKnowledgeStudentProject/1.0 (Langara school assignment)"
SIZE = 1280  # image width in px — big enough for hero images, small enough for the web


def curl(url, out_path=None):
    """Fetch a URL with curl. Retries with growing waits if Wikipedia says 'slow down'."""
    for attempt in range(6):
        cmd = ["curl", "-sSL", "--max-time", "60", "-A", UA, "-w", "\n%{http_code}", url]
        if out_path:
            cmd[-1:-1] = ["-o", out_path]
        res = subprocess.run(cmd, capture_output=True, text=not out_path)
        text = res.stdout if not out_path else res.stdout.decode()
        body, _, code = text.rpartition("\n")
        if code == "200" and (out_path or body.strip()):
            return body
        wait = 5 * (attempt + 1)  # 5s, 10s, 15s ...
        print(f"       (server busy, HTTP {code or 'error'} — waiting {wait}s and retrying)")
        time.sleep(wait)
    raise RuntimeError(f"gave up after retries (last HTTP {code})")


def get_json(params):
    url = API + "?" + urllib.parse.urlencode({**params, "format": "json", "formatversion": 2})
    return json.loads(curl(url))


def download(url, path):
    curl(url, out_path=path)


def strip_html(s):
    return re.sub(r"<[^>]+>", "", s or "").strip()


def lead_image(title):
    """Return (image_url, file_name) of the main picture on a Wikipedia article."""
    d = get_json({"action": "query", "prop": "pageimages", "titles": title,
                  "piprop": "thumbnail|name", "pithumbsize": SIZE, "redirects": 1})
    page = d["query"]["pages"][0]
    if "thumbnail" not in page:
        return None, None
    return page["thumbnail"]["source"], page.get("pageimage")


def credit(file_name):
    d = get_json({"action": "query", "prop": "imageinfo", "titles": "File:" + file_name,
                  "iiprop": "extmetadata|url"})
    info = d["query"]["pages"][0].get("imageinfo", [{}])[0]
    meta = info.get("extmetadata", {})
    val = lambda k: strip_html(meta.get(k, {}).get("value", ""))
    return {
        "file": file_name,
        "author": val("Artist") or "Unknown",
        "license": val("LicenseShortName") or "See source",
        "licenseUrl": val("LicenseUrl"),
        "source": info.get("descriptionurl", "https://commons.wikimedia.org/wiki/File:" + file_name),
    }


def main():
    with open(DATA, encoding="utf-8") as f:
        data = json.load(f)
    os.makedirs(IMG_DIR, exist_ok=True)

    items = data["dinosaurs"] + data["notDinosaurs"] + [t for t in data["topics"] if t.get("wikiTitle")]
    credits_path = os.path.join(HERE, "image-credits.json")
    credits = []
    if os.path.exists(credits_path):
        with open(credits_path, encoding="utf-8") as f:
            credits = json.load(f)
    done_ids = {c["id"] for c in credits if os.path.exists(os.path.join(HERE, c["image"]))}
    credits = [c for c in credits if c["id"] in done_ids]
    failed = []

    for item in items:
        name = item.get("name") or item.get("title")
        if item["id"] in done_ids:
            print(f"  SKIP {name:<22} (already downloaded)")
            continue
        try:
            url, file_name = lead_image(item["wikiTitle"])
            if not url:
                raise RuntimeError("no image on that article")
            ext = os.path.splitext(urllib.parse.urlparse(url).path)[1].lower() or ".jpg"
            rel = f"images/{item['id']}{ext}"
            download(url, os.path.join(HERE, rel))
            item["image"] = rel
            c = credit(file_name)
            c.update({"id": item["id"], "name": name, "image": rel})
            item["imageCredit"] = f'{c["author"]} — {c["license"]} (Wikimedia Commons)'
            credits.append(c)
            print(f"  OK   {name:<22} -> {rel}  [{c['license']}]")
        except Exception as e:
            failed.append(name)
            print(f"  FAIL {name:<22} ({e})")
        time.sleep(3)  # be polite to Wikipedia's servers (too fast = blocked)

    with open(DATA, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    with open(credits_path, "w", encoding="utf-8") as f:
        json.dump(credits, f, indent=2, ensure_ascii=False)
    with open(os.path.join(HERE, "CREDITS.md"), "w", encoding="utf-8") as f:
        f.write("# Image credits\n\nAll images from Wikimedia Commons.\n\n")
        for c in credits:
            f.write(f'- **{c["name"]}** — {c["author"]}, {c["license"]}. [Source]({c["source"]})\n')

    print(f"\nDone: {len(credits)} images saved to Media/images/, {len(failed)} failed.")
    if failed:
        print("Failed:", ", ".join(failed), "— you can add those images by hand.")


if __name__ == "__main__":
    sys.exit(main())
