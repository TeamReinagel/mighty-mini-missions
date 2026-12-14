#!/usr/bin/env python3
"""Cut a Suno clay sprite off its cream studio backdrop: GrabCut seeded from the border, so cream
parts of the sprite (Pip's fur, the bone, a snowy roof) stay, and the soft floor shadow goes.

usage: python3 chalk-trail/tools/cut.py SRC.jpg DEST.png [max_px]
(play/cutout.py's flood fill is fine for sprites that differ from the backdrop; these don't.)
"""
import sys
import cv2
import numpy as np

src, dest = sys.argv[1], sys.argv[2]
max_px = int(sys.argv[3]) if len(sys.argv) > 3 else 512

img = cv2.imread(src)
h, w = img.shape[:2]
mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
m = int(min(h, w) * 0.04)
mask[:m, :] = mask[-m:, :] = cv2.GC_BGD
mask[:, :m] = mask[:, -m:] = cv2.GC_BGD

# Probably-foreground: pixels away from the backdrop. The backdrop is a soft gradient, so it is
# fitted as a smooth surface from the border. A floor shadow is the backdrop colour, only darker,
# so darker-but-same-colour pixels stay "probably background".
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
edge = mask == cv2.GC_BGD
X = np.stack([np.ones_like(xx), xx / w, yy / h, (xx / w) ** 2, (yy / h) ** 2, xx * yy / (w * h)], -1)
fit = np.zeros_like(lab)
for c in range(3):
    coef, *_ = np.linalg.lstsq(X[edge], lab[..., c][edge], rcond=None)
    fit[..., c] = X @ coef
d = lab - fit
chroma = np.linalg.norm(d[..., 1:], axis=2)
light = d[..., 0]
shadow = (light < 0) & (light > -45) & (chroma < 7)
fg_hint = ((chroma > 9) | (light > 7) | (light < -45) | ((np.abs(light) > 7) & (chroma > 5))) & ~shadow
# Sharp edges belong to the sprite too (a pale bone on a pale floor still has an outline).
edges = cv2.Canny(cv2.GaussianBlur(img, (3, 3), 0), 30, 90)
edges = cv2.dilate(edges, np.ones((3, 3), np.uint8))
fg_hint |= (edges > 0) & ~shadow
fg_hint = cv2.morphologyEx(fg_hint.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)).astype(bool)
filled = fg_hint.astype(np.uint8) * 255
ff = filled.copy()
cv2.floodFill(ff, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 255)
fg_hint = (filled | cv2.bitwise_not(ff)) > 0
mask[fg_hint & (mask != cv2.GC_BGD)] = cv2.GC_PR_FGD

bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(img, mask, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
alpha = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

# Keep the largest piece plus any piece of real size (a lollipop stick, chalk dust), drop specks.
n, labels, stats, _ = cv2.connectedComponentsWithStats(alpha, 8)
if n > 1:
    big = stats[1:, cv2.CC_STAT_AREA].max()
    keep = np.zeros_like(alpha)
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] >= big * 0.02:
            keep[labels == i] = 255
    alpha = keep
alpha = cv2.morphologyEx(alpha, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
# Fill holes inside the sprite.
flood = alpha.copy()
cv2.floodFill(flood, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 255)
alpha = alpha | cv2.bitwise_not(flood)
alpha = cv2.GaussianBlur(alpha, (3, 3), 0)

rgba = cv2.cvtColor(img, cv2.COLOR_BGR2BGRA)
rgba[..., 3] = alpha
ys, xs = np.where(alpha > 8)
pad = 4
y0, y1 = max(0, ys.min() - pad), min(h, ys.max() + pad)
x0, x1 = max(0, xs.min() - pad), min(w, xs.max() + pad)
rgba = rgba[y0:y1, x0:x1]
scale = max_px / max(rgba.shape[:2])
if scale < 1:
    rgba = cv2.resize(rgba, (int(rgba.shape[1] * scale), int(rgba.shape[0] * scale)), interpolation=cv2.INTER_AREA)
cv2.imwrite(dest, rgba)
print(dest, rgba.shape[1], "x", rgba.shape[0])
