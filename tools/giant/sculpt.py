# Builds the Marrowmender's giant body: the shape in sculpt.c becomes a mesh, a skeleton and one picture with the fine detail.
# Writes models/giant.bin, models/giant-1.webp to giant-4.webp and src/65_giant_data.js.   Needs: pip install numpy scikit-image fast_simplification xatlas pillow, and gcc.   Run: python3 tools/giant/sculpt.py
import ctypes, io, os, subprocess, sys, tempfile, time, zlib
import numpy as np, fast_simplification, xatlas
from concurrent.futures import ThreadPoolExecutor
from scipy.sparse import coo_matrix
from scipy.ndimage import distance_transform_edt
from skimage.measure import marching_cubes
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); TMP = tempfile.mkdtemp(); t0 = time.time()
CELL, TRIS, SIZE = float(os.environ.get('CELL', .003)), int(os.environ.get('TRIS', 46000)), int(os.environ.get('SIZE', 2048))
say = lambda *a: print('%5.0fs' % (time.time() - t0), *a, flush=True)
subprocess.check_call(['gcc', '-O3', '-march=native', '-ffast-math', '-shared', '-fPIC', '-o', TMP + '/s.so', HERE + '/sculpt.c', '-lm'])
L = ctypes.CDLL(TMP + '/s.so'); f, I = ctypes.c_float, ctypes.c_int; P = np.ctypeslib.ndpointer(np.float32, flags='C')
L.grid.argtypes = [P] + [I] * 3 + [f] * 4 + [I] * 2; L.snap.argtypes = [P, P, I, I]; L.bake.argtypes = [P, P, I, P, P, P]; L.weigh.argtypes = [P, I, P]; L.bones.argtypes = [P, np.ctypeslib.ndpointer(np.int32, flags='C')]
NB = 35
lo, hi = np.array([-.97, -.27, -.45]), np.array([.97, 2.06, 1.12]); n = [int((b - a) / CELL) // 8 * 8 + 8 for a, b in zip(lo, hi)]
g = np.zeros((n[1], n[2], n[0]), np.float32); L.grid(g, *n, *lo, CELL, 0, 8)
with ThreadPoolExecutor(os.cpu_count()) as ex: list(ex.map(lambda j: L.grid(g, *n, *lo, CELL, j, min(j + 16, n[1])), range(0, n[1], 16)))
v, t, _, _ = marching_cubes(g, 0); del g
v = np.ascontiguousarray(np.stack([v[:, 2], v[:, 0], v[:, 1]], 1) * CELL + lo, np.float32); say('surface', len(t))
def biggest(v, t):   # drop loose crumbs
    from scipy.sparse.csgraph import connected_components
    m = coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), shape=(len(v),) * 2); k, lab = connected_components(m, False); c = np.bincount(lab); keep = c[lab] > 3000 ; say('pieces', k, sorted(c)[-4:])
    t = t[keep[t[:, 0]]]; u, inv = np.unique(t, return_inverse=True); return v[u], inv.reshape(-1, 3)
v, t = biggest(v, t); nn = np.zeros_like(v); v = np.ascontiguousarray(v); L.snap(v, nn, len(v), 2)
q = v[t]; flip = np.einsum('ij,ij->i', np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), nn[t[:, 0]]).sum() < 0
if flip: t = t[:, ::-1]
v, t = fast_simplification.simplify(np.ascontiguousarray(v), np.ascontiguousarray(t.astype(np.int32)), target_count=TRIS, agg=2)
v = np.ascontiguousarray(v, np.float32); nn = np.zeros_like(v); L.snap(v, nn, len(v), 1); assert (v > lo + CELL).all() and (v < hi - CELL).all(), 'he sticks out of the box'; say('simplified', len(v), len(t))
W = np.zeros((len(v), NB), np.float32); L.weigh(v, len(v), W)
e = np.r_[t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]; A = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(len(v),) * 2).tocsr(); A.data[:] = 1; D = 1 / np.asarray(A.sum(1)).ravel()
rigid = W[:, 2] > .999
for _ in range(4): Q = .5 * W + .5 * (A @ W) * D[:, None]; Q[rigid] = W[rigid]; W = Q
at = xatlas.Atlas(); at.add_mesh(v, t.astype(np.uint32), nn); co = xatlas.ChartOptions(); co.max_cost = 14; co.normal_deviation_weight = 1.2; po = xatlas.PackOptions(); po.resolution = SIZE; po.padding = 5; po.bilinear = True; at.generate(co, po); vm, t, uv = at[0]
say('atlas', at.chart_count, at.width, at.height, 'used %.2f' % at.utilization); v, nn, W = v[vm], nn[vm], W[vm]; t = t.astype(np.int32)
uv = uv * [at.width / max(at.width, at.height), at.height / max(at.width, at.height)]
# reorder by first use, so the numbers that follow stay small. Big neighbours first: walk triangles in a line across the texture
cen = uv[t].mean(1); order = np.lexsort((cen[:, 0], (cen[:, 1] * 80).astype(int))); t = t[order]
adj = {}
for i, tr in enumerate(t):
    for a in range(3): adj.setdefault((tr[a], tr[(a + 1) % 3]), i)
done = np.zeros(len(t), bool); seq = []
for s in range(len(t)):
    if done[s]: continue
    st = [s]
    while st:
        i = st.pop()
        if done[i]: continue
        done[i] = True; seq.append(i)
        for a in range(3):
            j = adj.get((t[i][(a + 1) % 3], t[i][a]))
            if j is not None and not done[j]: st.append(j)
t = t[seq]; _, first = np.unique(t.ravel(), return_index=True); old = t.ravel()[np.sort(first)]; new = np.empty(len(v), np.int32); new[old] = np.arange(len(old)); t = new[t]; v, nn, W, uv = v[old], nn[old], W[old], uv[old]
np.savez(TMP + '/m.npz', v=v, n=nn, t=t, uv=uv, W=W)
# ---- the picture
S = SIZE; pos = np.zeros((S, S, 3), np.float32); nor = np.zeros((S, S, 3), np.float32); tid = np.full((S, S), -1, np.int32)
px = np.stack([uv[:, 0] * S - .5, uv[:, 1] * S - .5], 1)
for i, tr in enumerate(t):
    a, b, c = px[tr]; x0, y0 = np.maximum(np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1, S - 1)
    X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if abs(d) < 1e-9: continue
    u = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / d; w = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / d; k = (u >= -.001) & (w >= -.001) & (u + w <= 1.001); X, Y, u, w = X[k], Y[k], u[k][:, None], w[k][:, None]
    pos[Y, X] = v[tr[0]] * (1 - u - w) + v[tr[1]] * u + v[tr[2]] * w; nor[Y, X] = nn[tr[0]] * (1 - u - w) + nn[tr[1]] * u + nn[tr[2]] * w; tid[Y, X] = i
m = tid >= 0; say('texels', m.sum()); p, q = np.ascontiguousarray(pos[m]), nor[m]; q = np.ascontiguousarray(q / np.linalg.norm(q, axis=1, keepdims=True), np.float32); N = len(p); on, sh, kd = np.zeros_like(p), np.zeros(N, np.float32), np.zeros(N, np.float32)
def part(k): a, b = k; x, y, z = np.zeros((b - a, 3), np.float32), np.zeros(b - a, np.float32), np.zeros(b - a, np.float32); L.bake(p[a:b], q[a:b], b - a, x, y, z); on[a:b], sh[a:b], kd[a:b] = x, y, z
cut = np.linspace(0, N, 60).astype(int)
with ThreadPoolExecutor(os.cpu_count()) as ex: list(ex.map(part, zip(cut[:-1], cut[1:])))
say('baked')
# from the body's own space into the space of the texture, triangle by triangle, exactly as Three.js will undo it
T = t[tid[m]]; e1, e2 = v[T[:, 1]] - v[T[:, 0]], v[T[:, 2]] - v[T[:, 0]]; u1, u2 = uv[T[:, 1]] - uv[T[:, 0]], uv[T[:, 2]] - uv[T[:, 0]]; dt = (u1[:, :1] * u2[:, 1:] - u1[:, 1:] * u2[:, :1]); dt[np.abs(dt) < 1e-14] = 1e-14
fn = np.cross(e1, e2); 
tx = (e1 * u2[:, 1:] - e2 * u1[:, 1:]) / dt; ty = (e2 * u1[:, :1] - e1 * u2[:, :1]) / dt
def flat(a): a = a - q * np.einsum('ij,ij->i', a, q)[:, None]; return a / np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-9)
tx, ty = flat(tx), flat(ty); g11 = np.einsum('ij,ij->i', tx, ty); a, b = np.einsum('ij,ij->i', on, tx), np.einsum('ij,ij->i', on, ty); den = np.maximum(1 - g11 ** 2, .05); nx, ny = (a - b * g11) / den, (b - a * g11) / den; nz = np.maximum(np.einsum('ij,ij->i', on, q), .15)
ln = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2); nx, ny = nx / ln, ny / ln
planes = []
near = distance_transform_edt(~m, return_distances=False, return_indices=True)
for val, mid in ((nx * .5 + .5, .5), (ny * .5 + .5, .5), (sh, .5), (kd, 0)):
    o = np.zeros((S, S), np.float32); o[m] = val; o = o[near[0], near[1]]; planes.append((np.clip(o, 0, 1) * 255 + .5).astype(np.uint8))
def webp(a, q): b = io.BytesIO(); Image.fromarray(a).convert('RGB').save(b, 'WEBP', quality=q, method=6); return b.getvalue()
half = np.array(Image.fromarray(planes[3]).resize((S // 2, S // 2), Image.BOX)); sheet = [webp(planes[0], 50), webp(planes[1], 50), webp(np.array(Image.fromarray(planes[2]).resize((S * 3 // 4,) * 2, Image.LANCZOS)), 40), webp(half, 40)]; say('pictures', [len(x) for x in sheet])
# ---- numbers
nv = len(v); q16 = lambda a, lo, hi, m=65535: np.clip(np.round((a - lo) / (hi - lo) * m), 0, m).astype(np.int64)
delta = lambda a: (lambda d: np.where(d < 0, -2 * d - 1, 2 * d))((np.diff(a, axis=0, prepend=np.zeros((1, a.shape[1]), np.int64)) + 32768) % 65536 - 32768)   # steps wrap round, so that each fits in 16 bits
def split(a): a = a.T.ravel(); return np.r_[(a & 255), (a >> 8)].astype(np.uint8).tobytes()
O = nn / np.abs(nn).sum(1, keepdims=True); ox, oy = O[:, 0].copy(), O[:, 1].copy(); k = O[:, 2] < 0; sx, sy = np.where(ox >= 0, 1, -1), np.where(oy >= 0, 1, -1); ox[k], oy[k] = ((1 - np.abs(O[:, 1])) * sx)[k], ((1 - np.abs(O[:, 0])) * sy)[k]
idx = np.argsort(-W, axis=1)[:, :4]; ww = np.take_along_axis(W, idx, 1); ww /= ww.sum(1, keepdims=True); wq = np.round(ww * 255).astype(int); wq[:, 0] += 255 - wq.sum(1); idx = np.where(wq > 0, idx, 0)
high = 0; code = np.empty(t.size, np.int64)
for i, x in enumerate(t.ravel()): code[i] = high - x; high = max(high, x + 1)
B, par = np.zeros((NB, 12), np.float32), np.zeros(NB, np.int32); L.bones(B, par)
raw = B.astype('<f4').tobytes() + par.astype('<i4').tobytes() + split(delta(q16(v, lo, hi))) + split(delta(q16(uv, 0, 1))) + split(delta(q16(np.stack([ox, oy], 1), -1, 1, 1023))) + idx.astype(np.uint8).T.tobytes() + wq.astype(np.uint8).T.tobytes() + split(code[:, None])
c = zlib.compressobj(9, zlib.DEFLATED, -15); z = c.compress(raw) + c.flush(); say('numbers', len(raw), len(z))
# saves a file for the game and gives back its name, with a number that changes when the file does
def save(name, data):
    open(HERE + '/../../models/' + name, 'wb').write(data)
    return 'models/%s?%08x' % (name, zlib.crc32(data))
out = os.environ.get('OUT', HERE + '/../../src/65_giant_data.js')
open(out, 'w').write("// The Marrowmender's giant body: made by tools/giant/sculpt.py, not by hand. Shape and skeleton, then four pictures: two for the slope of the skin, one for shade, one for what is mask and what glows\n" + 'const GIANT_DATA = { nv: %d, nt: %d, lo: [%s], hi: [%s], shape: \'%s\', art: [%s] };\n' % (nv, len(t), ', '.join(map(str, lo)), ', '.join(map(str, hi)), save('giant.bin', z), ', '.join("'" + save('giant-%d.webp' % (i + 1), x) + "'" for i, x in enumerate(sheet))))
say('written', os.path.getsize(out)); print(TMP)
Image.fromarray(planes[2]).resize((900, 900)).save('/tmp/shade.png'); np.save('/tmp/planes.npy', np.stack(planes)); import shutil; shutil.copy(TMP + '/m.npz', '/tmp/m.npz')
