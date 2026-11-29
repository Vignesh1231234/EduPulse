"""
Generate the README hero animation (GIF) from the captured screenshots.
Run: python assets/make_animation.py
"""
from PIL import Image, ImageDraw, ImageFont
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.path.join(BASE, "screenshots")
OUT = os.path.join(BASE, "assets", "edupulse-demo.gif")

VIEWS = [
    ("01-dashboard.png", "COMMAND CENTER"),
    ("02-attendance.png", "ATTENDANCE TRACKER"),
    ("03-marks.png", "MARKS & PERFORMANCE"),
    ("04-assignments.png", "ASSIGNMENT TRACKER"),
    ("05-projects.png", "PROJECT BOARD"),
]

TARGET_W = 720
HOLD_FRAMES = 8           # ~0.8s hold
FADE_FRAMES = 5           # ~0.5s crossfade
FPS = 8

W, H = TARGET_W, 430  # crop to a clean 720x430 window per view

def load_view(filename):
    img = Image.open(os.path.join(SHOTS, filename)).convert("RGB")
    # Scale to target width
    ratio = TARGET_W / img.width
    new_h = int(img.height * ratio)
    img = img.resize((TARGET_W, new_h), Image.LANCZOS)
    # Crop from top to H (ui content is top-heavy)
    if new_h > H:
        img = img.crop((0, 0, TARGET_W, H))
    else:
        canvas = Image.new("RGB", (TARGET_W, H), (9, 12, 24))
        canvas.paste(img, (0, 0))
        img = canvas
    return img

def label_frame(base, text):
    """Overlay a subtle label pill in the bottom-left."""
    frame = base.copy()
    d = ImageDraw.Draw(frame)
    font = None
    for fp in [
        "C:/Windows/Fonts/seguisb.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/arial.ttf",
    ]:
        if os.path.exists(fp):
            font = ImageFont.truetype(fp, 24)
            break
    if font is None:
        font = ImageFont.load_default()
    tw = d.textlength(text, font=font)
    pad_x, pad_y = 18, 10
    box = (24, H - 60, int(24 + tw + pad_x * 2), H - 20)
    d.rounded_rectangle(box, radius=12, fill=(15, 18, 38), outline=(124, 92, 246), width=2)
    d.text((24 + pad_x, H - 53), text, font=font, fill=(220, 214, 255))
    return frame

def blend(a, b, t):
    return Image.blend(a, b, t)

def main():
    frames = []
    processed = [(load_view(f), label_text) for f, label_text in VIEWS]

    # Title card
    title = Image.new("RGB", (W, H), (9, 12, 24))
    d = ImageDraw.Draw(title)
    for y in range(H):
        t = y / H
        d.line((0, y, W, y), fill=(int(9 + 30 * t), int(12 + 10 * t), int(24 + 60 * t)))
    try:
        f1 = ImageFont.truetype("C:/Windows/Fonts/seguisb.ttf", 62)
        f2 = ImageFont.truetype("C:/Windows/Fonts/seguisb.ttf", 26)
    except Exception:
        f1 = f2 = ImageFont.load_default()
    d.text((W // 2, H // 2 - 55), "EduPulse", font=f1, fill=(196, 181, 253), anchor="mm")
    d.text((W // 2, H // 2 + 20), "YOUR ACADEMIC COMMAND CENTER", font=f2, fill=(148, 163, 184), anchor="mm")
    for _ in range(HOLD_FRAMES):
        frames.append(title.copy())

    # Crossfade title -> first view
    for i in range(FADE_FRAMES):
        frames.append(blend(title, label_frame(processed[0][0], processed[0][1]), i / (FADE_FRAMES - 1)))

    # Views with holds and crossfades
    for idx, (img, label) in enumerate(processed):
        lab = label_frame(img, label)
        for _ in range(HOLD_FRAMES):
            frames.append(lab.copy())
        if idx + 1 < len(processed):
            nxt = label_frame(processed[idx + 1][0], processed[idx + 1][1])
            for i in range(FADE_FRAMES):
                frames.append(blend(lab, nxt, i / (FADE_FRAMES - 1)))

    # Save optimized GIF
    # Quantize each frame to a shared adaptive palette for a much smaller GIF
    quantized = []
    for fr in frames:
        q = fr.convert("P", palette=Image.ADAPTIVE, colors=128)
        quantized.append(q)

    quantized[0].save(
        OUT,
        save_all=True,
        append_images=quantized[1:],
        duration=int(1000 / FPS),
        loop=0,
        optimize=True,
        disposal=2,
    )
    print(f"Saved {OUT} ({len(frames)} frames, {os.path.getsize(OUT):,} bytes)")

if __name__ == "__main__":
    main()
