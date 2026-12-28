# Builds the Dreamcaller's twins: the shapes in sculpt.c become meshes with bones, colours and shading at every point.
# Writes models/twins.bin and src/65_twins_data.js.   Needs: pip install numpy scipy scikit-image fast_simplification, and gcc.   Run: python3 tools/dream/sculpt.py
import ctypes, json, os, subprocess, tempfile, time, zlib
from concurrent.futures import ThreadPoolExecutor
import numpy as np, fast_simplification
from skimage.measure import marching_cubes
HERE = os.path.dirname(os.path.abspath(__file__)); TMP = tempfile.mkdtemp(); t0 = time.time()
subprocess.check_call(['gcc', '-O3', '-march=native', '-ffast-math', '-shared', '-fPIC', '-o', TMP + '/s.so', HERE + '/sculpt.c', '-lm'])
C = ctypes.CDLL(TMP + '/s.so'); f, I = ctypes.c_float, ctypes.c_int; F = np.ctypeslib.ndpointer(np.float32, flags='C'); N = np.ctypeslib.ndpointer(np.int32, flags='C')
C.grid.argtypes = [F] + [I] * 3 + [f] * 4 + [I] * 4; C.look.argtypes = [F, I, F, F, N, I, I]; C.joints.argtypes = [I, I, F]
SCALE = float(os.environ.get('TRIS', 1))
#        name, id, box, cell, [triangles of each piece]
PARTS = [('lullArm', 0, (-1.5, -1.1, -.2, 1.5, 1.5, 9.1), .022, [8200]), ('dreadArm', 1, (-1.8, -1.6, -.4, 1.9, 1.1, 9.9), .022, [8200]),
         ('lullHead', 2, (-1.4, -1.1, -.2, 1.4, 1.6, 5.5), .018, [8600, 700]), ('dreadHead', 3, (-1.3, -1.0, -.5, 1.3, 2.1, 5.5), .017, [7600, 1500]),
         ('lullTail', 4, (-1.4, -1.4, -.2, 1.4, 1.4, 9.0), .024, [6400]), ('dreadTail', 5, (-.8, -.7, -.5, .8, 1.0, 8.8), .018, [6000]), ('body', 6, (-1.9, -.2, -2.2, 1.9, 6.1, 1.6), .024, [15000])]
# red, green, blue, glow, as seen on a screen
COL = np.array([[238, 230, 250, 0], [176, 146, 226, 14], [214, 198, 246, 6], [58, 36, 92, 0], [150, 120, 205, 26], [10, 7, 14, 0], [30, 22, 36, 0], [122, 104, 100, 0], [226, 214, 186, 0], [255, 40, 30, 255], [110, 18, 34, 10], [200, 24, 40, 96], [255, 150, 235, 235]], np.float32)
def mesh(id, piece, box, cell, tris):
    lo, hi = np.array(box[:3]), np.array(box[3:]); n = [int(x) for x in np.ceil((hi - lo) / cell)]; g = np.empty((n[2], n[1], n[0]), np.float32)
    with ThreadPoolExecutor(os.cpu_count()) as ex: list(ex.map(lambda k: C.grid(g, *n, *lo, cell, k, min(k + 8, n[2]), id, piece), range(0, n[2], 8)))
    v, t, _, _ = marching_cubes(g, 0); v = np.ascontiguousarray(v[:, ::-1] * cell + lo, np.float32)
    big = len(t); v, t = fast_simplification.simplify(v, np.ascontiguousarray(t.astype(np.int32)), target_count=int(tris * SCALE), agg=3); v = np.ascontiguousarray(v, np.float32); t = t.astype(np.int32)
    u, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3); v = np.ascontiguousarray(v[u])
    nn, ao, m = np.zeros_like(v), np.zeros(len(v), np.float32), np.zeros(len(v), np.int32); C.look(v, len(v), nn, ao, m, id, piece)
    q = v[t]; k = np.einsum('ij,ij->i', np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), nn[t].sum(1)); 
    if k.sum() < 0: t = t[:, ::-1]
    print('%4.0fs' % (time.time() - t0), id, piece, big, '->', len(t), len(v), flush=True); return v, t, nn, ao, m
def mat(x=(1, 0, 0), y=(0, 1, 0), z=(0, 0, 1), p=(0, 0, 0)): return list(map(float, [*x, *y, *z, *p]))
def chain(L, n): return [mat(p=(0, 0, L * i / (n - 1))) for i in range(n)], [-1] * n
def along(z, L, n, W): s = np.clip(z / L * (n - 1), 0, n - 1 - 1e-4); i = s.astype(int); k = s - i; r = np.arange(len(z)); W[r, i] = 1 - k; W[r, i + 1] = k
def near(v, a, b): ab = b - a; t = np.clip(((v - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(v - a - t[:, None] * ab, axis=1)
out = {}; raw = []
for name, id, box, cell, tris in PARTS:
    P = [mesh(id, i, box, cell, x) for i, x in enumerate(tris)]; v = np.concatenate([p[0] for p in P]); off = np.cumsum([0] + [len(p[0]) for p in P]); t = np.concatenate([p[1] + o for p, o in zip(P, off)]); nn, ao, m = (np.concatenate([p[i] for p in P]) for i in (2, 3, 4)); jaw = np.arange(len(v)) >= off[1] if len(P) > 1 else None
    if id < 2:       # nine bones to the wrist, then three for each finger
        B, par = chain(7., 9); W = np.zeros((len(v), 9 + 15)); along(v[:, 2], 7., 9, W); D = np.full((len(v), 6), 9.); J = []
        for k in range(5):
            o = np.zeros(16, np.float32); C.joints(id, k, o); a = float(o[15]); q = o.reshape(4, 4)[:, :3] + [0, 0, 7]; J.append((q, a)); D[:, k + 1] = np.min([near(v, q[i], q[i + 1]) for i in range(3)], 0)
            for i in range(3): b = float(o[i * 4 + 3]); z = (np.sin(a) * np.cos(b), -np.sin(b), np.cos(a) * np.cos(b)); x = (np.cos(a), 0, -np.sin(a)); B.append(mat(x, np.cross(z, x), z, q[i])); par.append(8 if i == 0 else len(B) - 2)
        D[:, 0] = np.minimum(near(v, np.array([-.2, 0, 7.]), np.array([-.2, 0, 7.5])), near(v, np.array([.2, 0, 7.]), np.array([.2, 0, 7.5]))) - .06; who = D.argmin(1)
        for k in range(5):
            s = np.where(who == k + 1)[0]; q, a = J[k]; w = np.zeros((len(s), 4)); w[:, 0] = 1
            for i in range(3): d = (q[i + 1] - q[i]) / np.linalg.norm(q[i + 1] - q[i]); r = .09 if i else .14; x = np.clip(((v[s] - q[i]) @ d) / r * .5 + .5, 0, 1); x = x * x * (3 - 2 * x); w[:, i + 1] = w[:, i] * x; w[:, i] *= 1 - x
            W[s] = 0; W[s, 8] = w[:, 0]; W[s, 9 + k * 3:12 + k * 3] = w[:, 1:]
    elif id < 4: B, par = chain(3.6, 7); B.append(mat(p=(0, -.08 if id == 2 else -.02, 3.72 if id == 2 else 3.6))); par.append(6); W = np.zeros((len(v), 8)); along(v[:, 2], 3.6, 7, W); W[jaw] = 0; W[jaw, 7] = 1
    elif id < 6: B, par = chain(8., 14); W = np.zeros((len(v), 14)); along(v[:, 2], 8., 14, W)
    else:            # hips, chest, then thigh, shin and foot on each side
        B = [mat(p=(0, 2.8, -.3)), mat(p=(0, 3.7, -.25))]; par = [-1, 0]
        for s in (-1, 1): B += [mat(p=(s * .55, 2.75, -.35)), mat(p=(s * .78, 1.75, .45)), mat(p=(s * .80, .78, -.42))]; n0 = len(B); par += [0, n0 - 3, n0 - 2]
        W = np.zeros((len(v), 8)); up = np.clip((v[:, 1] - 3.2) / .9, 0, 1); W[:, 0] = 1 - up; W[:, 1] = up
        for k, s in enumerate((-1, 1)):
            h, n, a, o = [np.array([s * x, y, z]) for x, y, z in ((.55, 2.75, -.35), (.78, 1.75, .45), (.80, .78, -.42), (.84, .1, .6))]; side = (v[:, 0] * s > .02) & (v[:, 1] < 3.0); d = np.stack([near(v, h, n), near(v, n, a), near(v, a, o)], 1); w = 1 / (d + .05) ** 5; w /= w.sum(1, keepdims=True); L = np.clip((2.85 - v[:, 1]) / .55, 0, 1) * np.clip((v[:, 0] * s - .02) / .2, 0, 1); L = np.where(side, L, 0); W *= (1 - L)[:, None]; W[:, 2 + k * 3:5 + k * 3] += w * L[:, None]
    c = COL[m].copy(); shade = .30 + .70 * np.clip(ao * 1.12, 0, 1); lull = np.isin(m, [0, 1, 2]); c[lull, :3] = c[lull, :3] * shade[lull, None] + np.array([96, 70, 150]) * (1 - shade[lull, None]) * .7; c[~lull, :3] *= np.where(c[~lull, 3:] > 60, 1, shade[~lull, None]); c = np.clip(np.round(c), 0, 255).astype(np.uint8)
    # points in the order they are used, so that the steps between them stay small
    _, first = np.unique(t.ravel(), return_index=True); old = t.ravel()[np.sort(first)]; new = np.empty(len(v), np.int32); new[old] = np.arange(len(old)); t = new[t]; v, nn, W, c = v[old], nn[old], W[old], c[old]
    lo, hi = v.min(0), v.max(0); n = len(v); q = np.round((v - lo) / (hi - lo) * 65535).astype(np.int64); d = (np.diff(q, axis=0, prepend=np.zeros((1, 3), np.int64)) + 32768) % 65536 - 32768; z = np.where(d < 0, -2 * d - 1, 2 * d).T.ravel()
    ix = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, ix, 1); w /= w.sum(1, keepdims=True); w = np.round(w * 255).astype(int); w[:, 0] += 255 - w.sum(1); ix = np.where(w > 0, ix, 0)
    high = 0; code = np.empty(t.size, np.int64)
    for i, x in enumerate(t.ravel()): code[i] = high - x; high = max(high, x + 1)
    two = lambda a: np.r_[a & 255, a >> 8].astype(np.uint8).tobytes()
    raw.append(two(z) + np.round(nn * 127).astype(np.int8).T.tobytes() + c.T.tobytes() + ix.astype(np.uint8).T.tobytes() + w.astype(np.uint8).T.tobytes() + two(code))
    out[name] = dict(n=n, t=len(t), lo=[round(float(x), 4) for x in lo], hi=[round(float(x), 4) for x in hi], par=par, bones=[[round(x, 4) for x in b] for b in B])
co = zlib.compressobj(9, zlib.DEFLATED, -15); z = co.compress(b''.join(raw)) + co.flush()
open(HERE + '/../../models/twins.bin', 'wb').write(z)
dst = os.environ.get('OUT', HERE + '/../../src/65_twins_data.js')
open(dst, 'w').write("// The Dreamcaller's twins, Lull and Dread: made by tools/dream/sculpt.py, not by hand. Each part's size, bones and box, then every part's points one after another\nconst TWINS_DATA = { parts: " + json.dumps(out, separators=(',', ':')) + ", shape: 'models/twins.bin?%08x" % zlib.crc32(z) + "' };\n")
print('written', os.path.getsize(dst))
