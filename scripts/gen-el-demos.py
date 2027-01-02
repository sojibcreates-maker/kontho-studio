# Generate Bangla demos for ElevenLabs premade voices -> public/demos/el-<id>.mp3 + elevenlabs.json
import json, subprocess, os
def get(url):
    return json.loads(subprocess.run(["curl", "-s", url], capture_output=True, text=True).stdout)
PREMADE = json.load(open("public/demos/el-premade.json"))
vs = [{"voice_id": v["id"], "name": v["en"], "labels": {"gender": v["g"], "age": v.get("age", ""), "descriptive": v.get("d", "")}} for v in PREMADE]
FN = ["তানিয়া", "নুসরাত", "ফারিয়া", "লাবণ্য", "মৌ", "শ্রাবন্তী", "অদিতি", "রুমানা"]
MN = ["তানভীর", "সাইফ", "ফাহিম", "রাকিব", "জুবায়ের", "শুভ", "মাহমুদ", "আদনান"]
TR = {"young": "তরুণ", "middle_aged": "মধ্যবয়সী", "middle aged": "মধ্যবয়সী", "old": "প্রবীণ"}
F = [v for v in vs if (v.get("labels") or {}).get("gender") == "female"][:8]
M = [v for v in vs if (v.get("labels") or {}).get("gender") == "male"][:8]
meta = []
for arr, names, g in ((F, FN, "female"), (M, MN, "male")):
    for v, name in zip(arr, names):
        l = v.get("labels") or {}
        trait = ", ".join(x for x in [TR.get(l.get("age", ""), ""), {"warm": "উষ্ণ", "calm": "শান্ত", "confident": "আত্মবিশ্বাসী", "deep": "গভীর", "casual": "ঘরোয়া", "professional": "পেশাদার", "husky": "খসখসে", "crisp": "স্পষ্ট", "upbeat": "চনমনে", "soft": "কোমল", "expressive": "অভিব্যক্তিময়", "friendly": "বন্ধুসুলভ", "classy": "মার্জিত", "sassy": "চটপটে", "mature": "পরিণত", "playful": "প্রাণবন্ত"}.get(l.get("descriptive", ""), "")] if x) or "স্পষ্ট"
        vid = v["voice_id"]; out = f"public/demos/el-{vid}.mp3"
        if not os.path.exists(out):
            text = f"আসসালামু আলাইকুম, আমি {name}। আপনার লেখা গল্প, খবর কিংবা বিজ্ঞাপন, সবকিছু আমি যত্ন করে পড়ে শোনাব।"
            ok = False
            for model in ["eleven_v3", "eleven_multilingual_v2"]:
                body = {"text": text, "model_id": model, **({"language_code": "bn"} if model == "eleven_v3" else {})}
                json.dump(body, open("/tmp/elb.json", "w"), ensure_ascii=False)
                r = subprocess.run(["curl", "-s", "-o", "/tmp/el.pcm", "-w", "%{http_code}", "-X", "POST", f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=pcm_24000",
                                    "-H", "content-type: application/json", "--data-binary", "@/tmp/elb.json"], capture_output=True, text=True)
                if r.stdout == "200" and os.path.getsize("/tmp/el.pcm") > 20000:
                    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "/tmp/el.pcm", "-af",
                                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5",
                                    "-ar", "24000", "-b:a", "64k", out], check=True)
                    print("OK", name, v["name"], model); ok = True; break
                print(name, model, r.stdout, open("/tmp/el.pcm", "rb").read(220))
                if r.stdout in ("401", "402", "429"): break
        if os.path.exists(out): meta.append({"id": vid, "name": name, "g": g, "trait": trait})
json.dump(meta, open("public/demos/elevenlabs.json", "w"), ensure_ascii=False)
print("have", len(meta))
