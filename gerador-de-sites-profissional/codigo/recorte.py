"""Recorte de fundo azul #0000FF e parte de baixo arredondada (para nada cair cortado reto).
Para fundo verde, trocar o canal: d = g - max(b, r) e limitar g em vez de b."""
import cv2, numpy as np

def key(I):
    """I: BGR float32. Devolve cor sem azul e transparencia 0..1."""
    b, g, r = cv2.split(I); m = np.maximum(g, r); d = b - m
    a = np.clip(1 - (d - 8) / 197, 0, 1); a = np.clip((a - .12) / .76, 0, 1)
    o = I.copy(); o[..., 0] = np.minimum(b, m + 2)
    k = np.clip(a, .25, 1)[..., None]
    c = np.clip((I - (1 - a[..., None]) * np.array([255, 0, 0], np.float32)) / k, 0, 255)
    c[..., 0] = np.minimum(c[..., 0], np.maximum(c[..., 1], c[..., 2]) + 2)
    return np.where(a[..., None] > .02, c, o), a

def cuerpo(c, a, prof=150):
    """Cria a barriga de baixo: espelha a textura, arredonda e escurece. prof = profundidade em px."""
    H, W = a.shape; Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    n, l, s, _ = cv2.connectedComponentsWithStats((a > .5).astype(np.uint8)); m = (l == 1 + s[1:, 4].argmax()).astype(np.uint8)
    xs = np.where(m.any(0))[0]; xa, xb = xs.min(), xs.max(); x = np.arange(W)
    bot = (H - 1 - np.argmax(m[::-1], 0)).astype(np.float32); bot = np.interp(x, xs, bot[xs])
    bs = cv2.GaussianBlur(bot[None].astype(np.float32), (0, 0), 34)[0]
    u = np.clip((x - (xa + xb) / 2) / ((xb - xa) / 2), -1, 1)
    hy = np.sqrt(np.clip(1 - np.abs(u) ** 2.3, 0, 1)) * prof
    dd = Y - bs[None]; ex = ((dd > -60) & (Y < (bs + hy)[None]) & (X > xa) & (X < xb)).astype(np.float32)
    q = np.clip(dd / np.maximum(hy, 1)[None], 0, 1)
    my = bs[None] - 26 - np.abs(dd) * 1.05; mx = (xa + xb) / 2 + (X - (xa + xb) / 2) * (.90 - .12 * q)
    ref = cv2.remap(c.astype(np.float32), mx.astype(np.float32), my.astype(np.float32), 1, borderMode=cv2.BORDER_REFLECT)
    ref *= ((1 - .5 * q ** 1.5) * (1 - .16 * np.abs(u[None]) ** 3))[..., None]
    k = a[..., None]; return c * k + ref * (1 - k), np.maximum(a, cv2.GaussianBlur(ex, (0, 0), 1.6))

def salvar(nome, c, a, escala=.7, q=84):
    """Corta no tamanho da peca e salva WebP com transparencia (multiplica antes de reduzir)."""
    ys, xs = np.where(a > .03); s = np.s_[max(0, ys.min() - 3):ys.max() + 4, max(0, xs.min() - 3):xs.max() + 4]
    im = np.dstack([c, a * 255])[s].astype(np.float32); im[..., :3] *= im[..., 3:] / 255
    im = cv2.resize(im, None, fx=escala, fy=escala, interpolation=cv2.INTER_AREA); im[..., :3] /= np.maximum(im[..., 3:], 1) / 255
    cv2.imwrite(nome, np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
