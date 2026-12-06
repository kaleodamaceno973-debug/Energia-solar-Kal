"""Separa a foto real da Margherita em camadas: massa crua, molho, peças de queijo, folhas de manjericão."""
import json, os
import numpy as np, cv2

SRC = os.path.join(os.path.dirname(__file__), 'pizza-base.jpg')
OUT = os.path.join(os.path.dirname(__file__), '../public/img/montagem/')
PREV = os.path.join(os.path.dirname(__file__), 'preview/')
os.makedirs(OUT, exist_ok=True); os.makedirs(PREV, exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith(('.webp', '.json')): os.remove(OUT + f)

full = cv2.imread(SRC)
# ---- acha o círculo da pizza (sem prato/toalha) ----
hsv0 = cv2.cvtColor(full, cv2.COLOR_BGR2HSV)
h0, s0, v0 = [hsv0[..., i].astype(int) for i in range(3)]
food = ((h0 >= 3) & (h0 <= 30) & (s0 > 70) & (v0 > 60)) | ((h0 >= 30) & (h0 <= 95) & (s0 > 60))
food = cv2.morphologyEx(food.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
food = cv2.morphologyEx(food, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
cnts, _ = cv2.findContours(food, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
cnt = max(cnts, key=cv2.contourArea)
(cx, cy), _ = cv2.minEnclosingCircle(cnt)
rad = np.sqrt(cv2.contourArea(cnt) / np.pi)          # raio "médio" (pizza não é círculo perfeito)
rad *= 1.015
print('pizza circle', round(cx), round(cy), round(rad), full.shape)
x0, y0 = int(cx - rad), int(cy - rad)
img = full[max(y0, 0):int(cy + rad), max(x0, 0):int(cx + rad)]
img = cv2.copyMakeBorder(img, max(-y0, 0), 0, max(-x0, 0), 0, cv2.BORDER_REPLICATE)
S = 900
img = cv2.resize(img, (S, S), interpolation=cv2.INTER_AREA)
c = S / 2
yy, xx = np.mgrid[0:S, 0:S]
rr = np.hypot(xx - c + 0.5, yy - c + 0.5) / c
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
H, Sa, V = [hsv[..., i].astype(int) for i in range(3)]
k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
def feather(m, px=3): return cv2.GaussianBlur(m.astype(np.float32), (0, 0), px).clip(0, 1)

# silhueta real da pizza (borda irregular, sem prato)
food = (((H >= 3) & (H <= 30) & (Sa > 60) & (V > 50)) | ((H <= 3) | (H >= 168)) & (Sa > 90) | (Sa < 90) & (V > 150) & (rr < .8) | (H >= 30) & (H <= 95) & (Sa > 60))
sil = cv2.morphologyEx((food & (rr < 1.02)).astype(np.uint8), cv2.MORPH_CLOSE, k(25))
sil = cv2.morphologyEx(sil, cv2.MORPH_OPEN, k(15))
n, lab, st, _ = cv2.connectedComponentsWithStats(sil)
sil = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
sil = cv2.erode(sil, k(5))
sil = cv2.morphologyEx(sil, cv2.MORPH_CLOSE, k(51))
cnts, _ = cv2.findContours(sil, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
sil = cv2.drawContours(np.zeros_like(sil), [max(cnts, key=cv2.contourArea)], -1, 1, -1)
sil = (cv2.GaussianBlur((sil & (rr < 0.985)).astype(np.float32), (0, 0), 7) > 0.5).astype(np.uint8)
disc_a = feather(sil, 1.5)

basil = (H >= 30) & (H <= 95) & (Sa > 50) & (V > 30)
cheese = (Sa < 120) & (V > 150) & ~(((H <= 6) | (H >= 170)) & (Sa > 90)) & ~basil
red = ((H <= 14) | (H >= 168)) & (Sa > 100) & (V > 70)
prof = []
for i in range(40, 100):
    ring = (rr >= i / 100) & (rr < (i + 1) / 100)
    prof.append((i / 100, float(((red | cheese | basil) & ring).sum() / max(ring.sum(), 1))))
R_IN = next((r for r, f in prof if r > .6 and f < 0.3), 0.76)
print('inner radius', R_IN)
inner = rr <= R_IN + 0.02

basil_m = cv2.morphologyEx((basil & (rr < R_IN + 0.08)).astype(np.uint8), cv2.MORPH_OPEN, k(5))
basil_m = cv2.morphologyEx(basil_m, cv2.MORPH_CLOSE, k(9))
cheese_m = cv2.morphologyEx((cheese & inner).astype(np.uint8), cv2.MORPH_OPEN, k(7))
cheese_m = cv2.morphologyEx(cheese_m, cv2.MORPH_CLOSE, k(13))
cheese_m = (cheese_m & ~cv2.dilate(basil_m, k(3)).astype(bool)).astype(np.uint8)

def rgba(bgr, a): return np.dstack([bgr, (a * 255).astype(np.uint8)])
def save(name, im): cv2.imwrite(OUT + name + '.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 86])

pieces = []
def export_pieces(mask, kind, min_area, grow):
    n, lab, stats, cent = cv2.connectedComponentsWithStats(mask, 8)
    for i in range(1, n):
        x, y, w, h, area = stats[i]
        if area < min_area: continue
        m = cv2.dilate((lab == i).astype(np.uint8), k(grow))
        a = feather(m, 1.4)
        pad = 6
        a0, b0 = max(x - pad, 0), max(y - pad, 0)
        a1, b1 = min(x + w + pad, S), min(y + h + pad, S)
        name = f'{kind}-{sum(p["k"] == kind for p in pieces) + 1:02d}'
        save(name, rgba(img[b0:b1, a0:a1], a[b0:b1, a0:a1]))
        pieces.append({'k': kind, 'f': name, 'x': round(a0 / S * 100, 3), 'y': round(b0 / S * 100, 3), 'w': round((a1 - a0) / S * 100, 3), 'h': round((b1 - b0) / S * 100, 3)})

# separa os pedaços de queijo grudados (watershed)
dist = cv2.distanceTransform(cheese_m, cv2.DIST_L2, 5)
seeds = ((dist > 0.55 * cv2.dilate(dist, k(41))) & (dist > 9)).astype(np.uint8)
ns, markers = cv2.connectedComponents(seeds)
markers = markers + 1
markers[(cheese_m == 1) & (seeds == 0)] = 0
markers = cv2.watershed(img, markers.astype(np.int32))
split = np.zeros_like(cheese_m)
pieces_mask = []
for i in range(2, ns + 1):
    m = ((markers == i) & (cheese_m == 1)).astype(np.uint8)
    if m.sum() > 220: pieces_mask.append(m)
print('cheese seeds', ns - 1)
def export_list(masks, kind, grow):
    for m in masks:
        x, y, w, h = cv2.boundingRect(m)
        a = feather(cv2.dilate(m, k(grow)), 1.4)
        pad = 7
        a0, b0 = max(x - pad, 0), max(y - pad, 0)
        a1, b1 = min(x + w + pad, S), min(y + h + pad, S)
        name = f'{kind}-{sum(p["k"] == kind for p in pieces) + 1:02d}'
        save(name, rgba(img[b0:b1, a0:a1], a[b0:b1, a0:a1]))
        pieces.append({'k': kind, 'f': name, 'x': round(a0 / S * 100, 3), 'y': round(b0 / S * 100, 3), 'w': round((a1 - a0) / S * 100, 3), 'h': round((b1 - b0) / S * 100, 3)})
export_list(pieces_mask, 'queijo', 5)
export_pieces(basil_m, 'manjericao', 150, 3)

# ---------- molho: preenche buracos copiando textura real de molho ----------
hole = cv2.dilate(((cheese_m | basil_m) > 0).astype(np.uint8), k(11)).astype(bool) & inner
src_ok = red & ~hole & (rr < R_IN - 0.03)
sauce = img.copy()
todo = hole.copy()
rng = np.random.default_rng(5)
for _ in range(400):
    if not todo.any(): break
    dx, dy = rng.integers(-160, 160, 2)
    shifted = np.roll(np.roll(img, dy, 0), dx, 1)
    ok = np.roll(np.roll(src_ok, dy, 0), dx, 1) & todo
    sauce[ok] = shifted[ok]; todo &= ~ok
sauce[todo] = cv2.inpaint(sauce, todo.astype(np.uint8), 7, cv2.INPAINT_TELEA)[todo]
seam = cv2.dilate(hole.astype(np.uint8), k(5)).astype(bool)
blur = cv2.GaussianBlur(sauce, (0, 0), 1.6)
sauce[seam] = ((sauce[seam].astype(int) + blur[seam]) // 2).astype(np.uint8)
# molho mais vivo: puxa para o vermelho do tomate
sh = cv2.cvtColor(sauce, cv2.COLOR_BGR2HSV).astype(np.float32)
sh[..., 0] = np.where(sh[..., 0] > 90, sh[..., 0], sh[..., 0] * 0.7)
sh[..., 1] = np.clip(sh[..., 1] * 1.18, 0, 255)
sh[..., 2] = np.clip(sh[..., 2] * 1.22 + 8, 0, 255)
sauce = cv2.cvtColor(sh.astype(np.uint8), cv2.COLOR_HSV2BGR)
save('molho', rgba(sauce, feather(rr <= R_IN - 0.005, 5) * disc_a))

# ---------- massa crua ----------
char = ((V < 120) & sil.astype(bool)).astype(np.uint8)
raw = cv2.inpaint(img, cv2.dilate(char, k(9)), 9, cv2.INPAINT_TELEA)
labi = cv2.cvtColor(raw, cv2.COLOR_BGR2LAB).astype(np.float32)
L = 214 + (labi[..., 0] - labi[..., 0][sil > 0].mean()) * 0.45
A = 131 + (labi[..., 1] - 128) * 0.12
B = 146 + (labi[..., 2] - 128) * 0.18
raw_dough = cv2.cvtColor(np.dstack([L.clip(0, 255), A.clip(0, 255), B.clip(0, 255)]).astype(np.uint8), cv2.COLOR_LAB2BGR)
noise = cv2.GaussianBlur(rng.normal(0, 1, (S, S)).astype(np.float32), (0, 0), 4) + 0.5 * cv2.GaussianBlur(rng.normal(0, 1, (S, S)).astype(np.float32), (0, 0), 14)
base = np.array([178, 214, 236], np.float32)
center = np.clip(base + noise[..., None] * 7 - rr[..., None] * 8, 0, 255).astype(np.uint8)
wc = feather(rr <= R_IN - 0.02, 12)[..., None]
dough = (center * wc + raw_dough * (1 - wc)).astype(np.uint8)
rim = (1 - 0.12 * np.clip((rr - 0.92) / 0.08, 0, 1))[..., None]
save('massa', rgba((dough * rim).astype(np.uint8), disc_a))
save('assada', rgba(img, disc_a))

json.dump({'innerRadius': R_IN, 'pieces': pieces}, open(os.path.join(os.path.dirname(__file__), '../src/montagem.json'), 'w'), indent=1)
print('pieces', sum(p['k'] == 'queijo' for p in pieces), 'queijo /', sum(p['k'] == 'manjericao' for p in pieces), 'manjericão')

def over(dst, s, x, y):
    h, w = s.shape[:2]; a = s[..., 3:4] / 255.0
    dst[y:y + h, x:x + w] = (s[..., :3] * a + dst[y:y + h, x:x + w] * (1 - a)).astype(np.uint8)
ld = lambda f: cv2.imread(OUT + f + '.webp', cv2.IMREAD_UNCHANGED)
bg = lambda: np.full((S, S, 3), 30, np.uint8)
p1 = bg(); over(p1, ld('massa'), 0, 0)
p2 = p1.copy(); over(p2, ld('molho'), 0, 0)
p3 = p2.copy()
for p in pieces: over(p3, ld(p['f']), int(p['x'] / 100 * S + .5), int(p['y'] / 100 * S + .5))
p4 = bg(); over(p4, ld('assada'), 0, 0)
cv2.imwrite(PREV + 'sheet.jpg', np.hstack([cv2.resize(p, (450, 450)) for p in (p1, p2, p3, p4)]), [cv2.IMWRITE_JPEG_QUALITY, 80])
