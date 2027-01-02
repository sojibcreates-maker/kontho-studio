# Generate Bangla demos for a curated set of Cartesia voices -> public/demos/ct-<id>.mp3 + cartesia.json
import json, subprocess, os, sys
V = [
 ("9c35520a-73f9-4c9e-b6c6-69027a3819bd","পৌলমী","female","চটপটে, বিনয়ী","bn"),
 ("59ba7dee-8f9a-432f-a6c0-ffb33666b654","পূজা","female","নরম, ঘরোয়া","bn"),
 ("d23ab7c3-2d90-4e26-aab9-a06766086ef7","সোহিনী","female","উজ্জ্বল, প্রাণবন্ত","bn"),
 ("bac0a799-d4e1-4655-8430-2a116dc09d8a","ঐন্দ্রিলা","female","চনমনে, স্পষ্ট","bn"),
 ("6726f351-819a-4a2d-9749-097a261d314a","বর্ষা","female","আকর্ষণীয়, ঝরঝরে","or"),
 ("a81fccdc-5595-4dfc-ae76-4de6a515b8a2","মীরা","female","বন্ধুসুলভ","hi"),
 ("72656902-fb4b-4c31-af52-c3b68e2cae26","ঈশা","female","কোমল, আশ্বস্ত","hi"),
 ("6b02ffe5-e3cb-48c0-a023-c72f85953375","স্নেহা","female","স্নিগ্ধ, মমতাময়ী","hi"),
 ("cd983593-81f5-4b9d-abad-21791ee86363","অরিন্দম","male","গোছানো, স্থির","bn"),
 ("314be1d2-3d14-468d-be40-08a1af7df49d","কিয়ান","male","শান্ত, চিন্তাশীল","bn"),
 ("ddf9ec71-3337-4a8a-a318-9a42f72433e2","রূপম","male","নিখুঁত, স্পষ্ট","bn"),
 ("29fae03b-356a-4c74-9441-c5341d5557d4","দেবাশীষ","male","সোজাসাপ্টা","or"),
 ("7e8cb11d-37af-476b-ab8f-25da99b18644","অনুজ","male","গল্প বলায় অভিব্যক্তিময়","hi"),
 ("9b953e7b-86a8-42f0-b625-1434fb15392b","নীরজ","male","গভীর, গল্পকার","hi"),
 ("910fb75e-1d20-4840-ac63-ac6b26a71bdc","দেব","male","উষ্ণ, আন্তরিক","hi"),
 ("20e68f5c-08e5-42d0-8e9b-6e716fd1ae66","বিবেক","male","ভারী, গম্ভীর","hi"),
]
os.makedirs("public/demos", exist_ok=True)
meta = []
for vid, name, g, trait, lang in V:
    out = f"public/demos/ct-{vid}.mp3"
    meta.append({"id": vid, "name": name, "g": g, "trait": trait})
    if os.path.exists(out): continue
    text = f"আসসালামু আলাইকুম, আমি {name}। আমার কণ্ঠ {trait}। আপনার লেখা গল্প, খবর কিংবা বিজ্ঞাপন, সবকিছু আমি যত্ন করে পড়ে শোনাব।"
    ok = False
    for model in ["sonic-3.6", "sonic-3.5", "sonic-3"]:
        body = {"model_id": model, "transcript": text, "voice": {"mode": "id", "id": vid}, "language": "bn",
                "output_format": {"container": "raw", "encoding": "pcm_s16le", "sample_rate": 24000}, "generation_config": {"speed": 1, "volume": 1}}
        json.dump(body, open("/tmp/ctb.json", "w"), ensure_ascii=False)
        r = subprocess.run(["curl", "-s", "-o", "/tmp/ct.pcm", "-w", "%{http_code}", "-X", "POST", "https://api.cartesia.ai/tts/bytes",
                            "-H", "cartesia-version: 2026-08-14", "-H", "content-type: application/json", "--data-binary", "@/tmp/ctb.json"], capture_output=True, text=True)
        if r.stdout == "200" and os.path.getsize("/tmp/ct.pcm") > 20000:
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "/tmp/ct.pcm", "-af",
                            "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5",
                            "-ar", "24000", "-b:a", "64k", out], check=True)
            print("OK", name, model); ok = True; break
        print(name, model, r.stdout, open("/tmp/ct.pcm", "rb").read(200))
    if not ok: print("FAIL", name)
json.dump([m for m in meta if os.path.exists(f"public/demos/ct-{m['id']}.mp3")], open("public/demos/cartesia.json", "w"), ensure_ascii=False)
