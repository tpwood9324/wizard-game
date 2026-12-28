#!/usr/bin/env python3
"""Sculpts the Shadowthief's hand puppets and writes them to models/ and src/86_zzz_tpuppets_data.js.
Needs numpy, scikit-image and fast-simplification. Run it from anywhere; it takes about a minute.
Every animal faces +z with +y up. Each part is a soft blend of simple shapes, turned into triangles, then given fur, scales or feathers.
What a corner carries: its place, what it is made of (0 hide, 1 wet, 2 tooth, 3 eye) and how open to the light it is."""
import os, sys, zlib
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

A = np.array
rng = np.random.default_rng(7)

# ---- shapes: distance from every point of P to the surface. m: mirrored left and right
def ell(P, c, r, m=1):
    q = P.copy()
    if m: q[..., 0] = np.abs(q[..., 0])
    q = q - A(c); r = A(r, float)
    k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cone(P, a, b, ra, rb, flat=(1, 1, 1), m=1):
    q = P.copy()
    if m: q[..., 0] = np.abs(q[..., 0])
    f = A(flat, float); q = q * f; a = A(a, float) * f; b = A(b, float) * f
    ab = b - a; h = np.clip(((q - a) @ ab) / (ab @ ab), 0, 1)
    return (np.linalg.norm(q - a - h[..., None] * ab, axis=-1) - (ra + (rb - ra) * h)) / max(f)
def mix(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def cut(a, b, k): return -mix(-a, b, k)
def blend(k, *L):
    d = L[0]
    for q in L[1:]: d = mix(d, q, k)
    return d

# ---- smooth noise, for hide that is not like plastic
_G = rng.normal(size=(24, 24, 24)).astype(np.float32)
def noise(P, f):
    q = P * A(f, float) + 100; i = np.floor(q).astype(int); t = q - i; t = t * t * (3 - 2 * t); o = 0
    for x in (0, 1):
        for y in (0, 1):
            for z in (0, 1):
                w = (t[..., 0] if x else 1 - t[..., 0]) * (t[..., 1] if y else 1 - t[..., 1]) * (t[..., 2] if z else 1 - t[..., 2])
                o = o + w * _G[(i[..., 0] + x) % 24, (i[..., 1] + y) % 24, (i[..., 2] + z) % 24]
    return o
def cells(P, f, seed=1):
    """distance to the nearest edge between scales, 0 at the edge"""
    q = P * A(f, float); i = np.floor(q); b1 = np.full(P.shape[:-1], 9.); b2 = b1.copy()
    for x in (-1, 0, 1):
        for y in (-1, 0, 1):
            for z in (-1, 0, 1):
                c = i + A((x, y, z)); s = np.sin(c @ A([[127.1, 269.5, 113.5], [311.7, 183.3, 271.9], [74.7, 246.1, 124.6]]).astype(float) + seed) * 43758.5453
                d = np.linalg.norm(q - c - .5 - (s - np.floor(s) - .5) * .7, axis=-1)
                b2 = np.where(d < b1, b1, np.minimum(b2, d)); b1 = np.minimum(b1, d)
    return b2 - b1

def surface(f, lo, hi, step, tris, mat, smooth_shade=.09):
    lo, hi = A(lo, float), A(hi, float); n = np.ceil((hi - lo) / step).astype(int) + 1
    ax = [lo[i] + np.arange(n[i]) * step for i in range(3)]
    V = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    D = np.concatenate([f(V[i:i + 24]) for i in range(0, n[0], 24)])
    v, t, _, _ = marching_cubes(D, 0, spacing=(step,) * 3)
    v = (v + lo).astype(np.float32); t = t[:, ::-1].astype(np.int64)
    if len(t) > tris: v, t = fast_simplification.simplify(v, t.astype(np.int32), target_count=tris)
    v = v.astype(float); e = .004
    g = np.stack([f(v + A(d)) - f(v - A(d)) for d in ((e, 0, 0), (0, e, 0), (0, 0, e))], -1)
    N = g / np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9)
    tn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (tn * N[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    ao = sum(np.clip(f(v + N * h) / h, 0, 1) * w for h, w in ((.03, .35), (.08, .35), (.18, .3)))
    return dict(v=v, t=np.asarray(t), m=np.full(len(v), mat), a=np.clip(ao, 0, 1), n=N)

# a point or a curved tooth
def spike(a, b, r, bend=(0, 0, 0), sides=7, rings=5, mat=2, flat=1.):
    a, b, bend = A(a, float), A(b, float), A(bend, float); d = b - a; d /= np.linalg.norm(d)
    x = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (0, 1, 0)); x /= np.linalg.norm(x); y = np.cross(d, x); v, t, ao = [], [], []
    for i in range(rings):
        k = i / rings; c = a + (b - a) * k + bend * np.sin(np.pi * k) ; q = r * (1 - k) ** .75
        for j in range(sides): g = j / sides * 2 * np.pi; v.append(c + (x * np.cos(g) + y * np.sin(g) * flat) * q); ao.append(.35 + .65 * k)
    v.append(b); ao.append(1.)
    for i in range(rings - 1):
        for j in range(sides): p, q = i * sides + j, i * sides + (j + 1) % sides; t += [(p, q, p + sides), (q, q + sides, p + sides)]
    for j in range(sides): t.append(((rings - 1) * sides + j, (rings - 1) * sides + (j + 1) % sides, rings * sides))
    v = A(v); t = A(t); c = v.mean(0); tn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if ((v[t[:, 0]] - (a + (b - a) * .4)) * tn).sum() < 0: t = t[:, ::-1]
    return dict(v=v, t=t, m=np.full(len(v), mat), a=A(ao))

# locks of fur: each a thin curved blade. where(v, n) gives how likely one is, how long, and which way it lies
def fur(S, n, where):
    v, t = S['v'], S['t']; p = v[t].mean(1); nn = S['n'][t].mean(1); nn /= np.linalg.norm(nn, axis=1, keepdims=True)
    area = np.linalg.norm(np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]), axis=1)
    w, L, D = where(p, nn); pr = area * w; pick = rng.choice(len(t), n, p=pr / pr.sum()); V, T, AO = [], [], []
    for i in pick:
        b = rng.dirichlet((1, 1, 1)) @ v[t[i]]; l = L[i] * rng.uniform(.6, 1.35); d = D[i] + rng.normal(size=3) * .22; d -= nn[i] * (d @ nn[i]) * .7; d /= np.linalg.norm(d)
        s = np.cross(d, nn[i]); s /= max(np.linalg.norm(s), 1e-6); wd = l * rng.uniform(.13, .2); k = len(V); up = nn[i]
        for u, ww, lift in ((0, .75, -.05), (.4, 1, .16), (.75, .55, .22)):
            c = b + d * l * u + up * l * lift
            V += [c - s * wd * ww * .5, c + s * wd * ww * .5]; AO += [.25 + .5 * u] * 2
        V.append(b + d * l + up * l * .16); AO.append(1.); T += [(k, k + 1, k + 2), (k + 1, k + 3, k + 2), (k + 2, k + 3, k + 4), (k + 3, k + 5, k + 4), (k + 4, k + 5, k + 6)]
    return dict(v=A(V), t=A(T), m=np.zeros(len(V), int), a=A(AO))

def join(*L):
    V, T, M, O, k = [], [], [], [], 0
    for q in L: V.append(q['v']); T.append(np.asarray(q['t']) + k); M.append(q['m']); O.append(q['a']); k += len(q['v'])
    return dict(v=np.concatenate(V), t=np.concatenate(T), m=np.concatenate(M), a=np.concatenate(O))
def eye(c, r, lid, slope, tris=1100):
    """c: its middle, r: how big, lid: how far it is open, slope: how much lower the front corner is"""
    c, r = A(c, float), A(r, float)
    f = lambda P: np.maximum(ell(P, c, r, 0), np.abs(P[..., 1] - c[1] + (P[..., 2] - c[2]) * slope) + ((P[..., 2] - c[2]) / r[2]) ** 2 * lid * .8 - lid)
    q = surface(f, c - r * 1.3, c + r * 1.3, r.min() / 9, tris, 3)
    q['a'] = np.clip(np.abs(q['v'][:, 2] - c[2]) / r[2], 0, 1)
    return q
both = lambda f: [f(1), f(-1)]

# ============================================================ THE WOLF. The jaw swings on x = 0, y = -.13, z = .02
def wolf_head(P):
    skull = ell(P, (0, .07, -.12), (.28, .245, .34), 0)
    neck = cone(P, (0, -1.25, -1.0), (0, -.1, -.33), .5, .33, (1.12, 1, 1), 0)
    scruff = cone(P, (0, -.55, -1.02), (0, .1, -.42), .3, .2, (1, 1, 1), 0)
    cheek = ell(P, (.17, -.07, .0), (.13, .19, .22))
    muz = cone(P, (0, .0, .1), (0, -.035, .69), .205, .122, (1.05, .95, 1), 0)
    bridge = cone(P, (0, .1, .1), (0, .035, .72), .075, .062, (1, 1, 1), 0)
    lip = cone(P, (.1, -.095, .68), (.155, -.105, .16), .042, .058)
    d = blend(.12, skull, neck, scruff); d = blend(.07, d, cheek, muz); d = blend(.045, d, bridge, lip)
    d = mix(d, cone(P, (.045, .205, .2), (.19, .19, .06), .05, .05), .05)                      # angry brows
    d = mix(d, cone(P, (.135, .04, .3), (.2, .02, .1), .035, .045), .05)                       # under the eye
    ear = cone(P, (.165, .2, -.13), (.255, .62, -.25), .15, .008, (1, 1, 1.9)); d = mix(d, ear, .06)
    d = cut(d, -cone(P, (.175, .24, -.03), (.25, .55, -.17), .088, .006, (1, 1, 1.3)) * -1, .02)
    d = cut(d, ell(P, (.142, .115, .205), (.062, .036, .055)), .03)                            # sockets
    d = cut(d, ell(P, (0, -.2, .42), (.095, .13, .36), 0), .04)                                # roof of the mouth
    d = mix(d, ell(P, (0, .015, .775), (.07, .056, .06), 0), .02)
    d = cut(d, ell(P, (.034, .008, .83), (.018, .015, .03)), .012)
    z = P[..., 2]; on = np.clip(1 - np.abs(z - .42) / .24, 0, 1) * np.clip((P[..., 1] + .02) * 9, 0, 1)
    d = d + .011 * on * np.sin(z * 74 + np.abs(P[..., 0]) * 26)                                  # the snarl
    hide = np.clip((.3 - z) * 2.2, .12, 1) * np.where(P[..., 1] > .27, .25, 1)
    return d + hide * (.02 * noise(P, (9, 7, 3.2)) + .009 * noise(P, (24, 20, 7)))
def wolf_jaw(P):
    d = blend(.05, cone(P, (.15, -.165, .0), (.06, -.22, .6), .07, .052), ell(P, (0, -.225, .61), (.075, .05, .075), 0))
    d = mix(d, cone(P, (0, -.24, .0), (0, -.255, .52), .1, .045, (1, 1.5, 1), 0), .05)
    d = mix(d, cone(P, (0, -.3, -.14), (0, -.27, .15), .16, .09, (1, 1.2, 1), 0), .07)
    d = cut(d, cone(P, (0, -.15, .05), (0, -.17, .5), .075, .035, (1, 1, 1), 0), .03)
    return d + .008 * noise(P, (16, 14, 8))
def make_wolf():
    H = surface(wolf_head, (-.75, -1.5, -1.65), (.75, .72, .9), .0145, 11500, 0)
    H['m'][(H['v'][:, 2] > .725) & (H['v'][:, 1] > -.045)] = 1
    H['m'][(np.abs(H['v'][:, 0]) < .1) & (H['v'][:, 1] < -.07) & (H['v'][:, 2] > .08) & (H['n'][:, 1] < -.3)] = 1
    def lay(p, n):
        x, y, z = p.T; back = np.stack([np.sign(x) * .25, -.45 + 0 * x, -1 + 0 * x], 1); nk = np.clip((-.05 - z) * 3, 0, 1)
        ch = np.exp(-(((np.abs(x) - .24) / .1) ** 2 + ((y + .12) / .17) ** 2 + ((z + .08) / .16) ** 2)); er = (y > .24) * 1.
        L = .05 + .17 * nk * (1 - er * .75) + .15 * ch; back[:, 1] -= .8 * (y < -.4); back += er[:, None] * A((0, 1.4, .4))
        return np.where(z > .22, 0, .12 + nk * (1 - .8 * er) + 2.4 * ch + .12 * er), L, back
    F = fur(H, 1500, lay)
    T = []
    for s in (1, -1):
        T.append(spike((.074 * s, -.1, .655), (.088 * s, -.315, .665), .027, (0, 0, .022)))
        for i, z in enumerate((.56, .49, .42, .345, .27)): T.append(spike((.092 * s + .012 * s * i, -.115, z), ((.098 + .012 * i) * s, -.185 - .022 * (i in (2, 3)), z + .004), .02 + .003 * (i > 1), sides=6, rings=3, flat=1.5))
        for i in range(3): T.append(spike((.016 * s + .02 * s * i, -.093, .735 - .012 * i), (.017 * s + .02 * s * i, -.15 - .012 * i, .742 - .01 * i), .0125, sides=5, rings=3))
        T.append(eye((.143 * s, .112, .2), (.05, .045, .062), .019, .42))
    J = surface(wolf_jaw, (-.3, -.55, -.35), (.3, .0, .75), .0125, 3600, 0)
    J['m'][(np.abs(J['v'][:, 0]) < .1) & (J['n'][:, 1] > .25) & (J['v'][:, 1] > -.24)] = 1
    tongue = surface(lambda P: cone(P, (0, -.17, .08), (0, -.165 , .5), .062, .05, (1, 2.6, 1), 0) + .006 * np.exp(-(P[..., 0] / .012) ** 2), (-.12, -.25, -.05), (.12, -.08, .62), .011, 500, 1)
    U = [J, tongue]
    for s in (1, -1):
        U.append(spike((.055 * s, -.205, .615), (.067 * s, -.03, .64), .023, (0, 0, .02)))
        for i, z in enumerate((.52, .45, .375, .3, .225)): U.append(spike(((.066 + .012 * i) * s, -.175 + .004 * i, z), ((.07 + .012 * i) * s, -.105 + .006 * i, z), .018, sides=6, rings=3, flat=1.5))
        for i in range(2): U.append(spike((.013 * s + .018 * s * i, -.19, .672 - .01 * i), (.014 * s + .019 * s * i, -.143, .68 - .01 * i), .011, sides=5, rings=3))
    def jl(p, n): x, y, z = p.T; return np.where((z < .32) & (y < -.2), 1, 0.), .05 + .12 * np.clip((.25 - z) * 3, 0, 1), np.stack([x * .6, -.7 + 0 * x, -1 + 0 * x], 1)
    U.append(fur(J, 170, jl))
    return join(H, F, *T), join(*U)

# ============================================================ THE CROCODILE. The jaw swings on y = -.06, z = -.12
def croc_edge(z): return .012 * np.sin(z * 13 + .6) + .01 * np.sin(z * 29)
def croc_top(P):
    Q = P.copy(); z = P[..., 2]
    skull = ell(P, (0, .0, -.16), (.36, .16, .38), 0)
    sn = cone(P, (0, -.005, .05), (0, -.015, 1.2), .315, .185, (1, 1.95, 1), 0)
    tip = ell(P, (0, -.01, 1.24), (.215, .095, .16), 0)
    d = blend(.09, skull, sn, tip)
    d = mix(d, cone(P, (0, -.04, -.4), (0, -.1, -1.75), .32, .44, (1, 1.45, 1), 0), .12)
    d = mix(d, cone(P, (.045, .1, .15), (.035, .06, 1.05), .03, .02), .06)                      # ridges down the snout
    d = mix(d, ell(P, (.155, .155, -.06), (.085, .1, .14)), .035); d = mix(d, cone(P, (.15, .19, -.2), (.24, .1, -.42), .045, .05), .06)
    d = mix(d, ell(P, (.055, .075, 1.28), (.05, .04, .07)), .03); d = cut(d, ell(P, (.055, .115, 1.3), (.018, .02, .03)), .012)
    d = cut(d, ell(P, (.215, .165, -.045), (.04, .042, .062)), .015)
    d = mix(d, cone(P, (.165, -.055, 1.2), (.27, -.05, .1), .038, .052, (1, 1.2, 1)), .035)
    d = cut(d, cone(P, (0, -.12, -.05), (0, -.1, 1.15), .2, .125, (1, 1.8, 1), 0), .03)
    for i in range(9):                                                                           # plates along the back
        zz = -.52 - i * .145
        for x in (.075, .215): d = mix(d, ell(P, (x, .14 + .012 * i - (x > .1) * .05, zz), (.06, .085, .062)), .025)
    sc = cells(P, (9.5, 13, 8)); big = np.clip(.35 - sc, 0, .35)
    d = d + (.046 * big + .006 * noise(P, (12, 12, 12))) * np.clip((P[..., 1] + .09) * 14, .3, 1)
    return d + croc_edge(z) * np.exp(-((P[..., 1] + .06) / .05) ** 2) * (z > 0)
def croc_low(P):
    d = blend(.05, cone(P, (.285, -.12, -.1), (.115, -.115, 1.14), .07, .05), ell(P, (0, -.12, 1.17), (.16, .055, .12), 0))
    d = mix(d, cone(P, (0, -.16, -.1), (0, -.14, 1.05), .26, .11, (1, 3, 1), 0), .05)
    d = cut(d, cone(P, (0, -.055, .0), (0, -.06, 1.05), .185, .095, (1, 1.7, 1), 0), .025)
    return d + .016 * np.clip(.35 - cells(P, (10, 14, 8), 3), 0, .35)
def make_croc():
    H = surface(croc_top, (-.62, -.55, -2.1), (.62, .42, 1.5), .017, 15000, 0)
    H['m'][(np.abs(H['v'][:, 0]) < .2) & (H['n'][:, 1] < -.4) & (H['v'][:, 2] > -.05) & (H['v'][:, 2] < 1.2) & (H['v'][:, 1] < -.045)] = 1
    T = []
    for s in (1, -1):
        for i in range(15):
            z = 1.27 - i * .083; w = .178 + .1 * (i / 14) + .02 * np.sin(z * 13); big = 1.55 if i in (1, 4, 5, 9) else .85 + .3 * ((i * 7) % 3) / 2
            T.append(spike((w * s, -.07, z), ((w + .022) * s, -.07 - .095 * big, z + .008), .0215 * (.7 + .3 * big), (.008 * s, 0, 0), sides=6, rings=4))
        T.append(eye((.222 * s, .163, -.045), (.045, .05, .06), .026, .16))
    J = surface(croc_low, (-.5, -.45, -.5), (.5, .02, 1.4), .0165, 5200, 0)
    J['m'][(np.abs(J['v'][:, 0]) < .19) & (J['n'][:, 1] > .3) & (J['v'][:, 2] > 0)] = 1
    U = [J]
    for s in (1, -1):
        for i in range(14):
            z = 1.215 - i * .083; w = .132 + .14 * (i / 13); big = 1.6 if i in (0, 3) else .8 + .3 * ((i * 5) % 3) / 2
            U.append(spike((w * s, -.095, z), ((w + .014) * s, -.095 + .1 * big, z + .006), .02 * (.7 + .3 * big), (.006 * s, 0, 0), sides=6, rings=4))
    return join(H, *T), join(*U)

# ============================================================ THE BIRD: a raven, without its wings and tail, which are jointed in the game
def raven(P):
    d = blend(.07, ell(P, (0, -.005, -.02), (.125, .115, .27), 0), cone(P, (0, .01, .12), (0, .055, .3), .1, .078, (1, 1, 1), 0), ell(P, (0, .075, .34), (.074, .072, .092), 0))
    d = mix(d, cone(P, (0, -.01, -.2), (0, .01, -.42), .085, .03, (.8, 1.3, 1), 0), .06)
    d = mix(d, cone(P, (.03, .105, .4), (.062, .098, .345), .016, .02), .025)
    d = cut(d, ell(P, (.066, .083, .375), (.017, .014, .018)), .01)
    lay = P[..., 2] * 1.0 + np.abs(P[..., 0]) * .35
    return d + .006 * np.sin(lay * 62) * np.clip((.32 - P[..., 2]) * 5, 0, 1) + .004 * noise(P, (30, 24, 12))
def make_raven():
    B = surface(raven, (-.22, -.22, -.55), (.22, .24, .5), .0068, 5200, 0)
    up = surface(lambda P: np.maximum(cone(P, (0, .072, .4), (0, .05, .6), .034, .008, (1.15, .9, 1), 0), -(P[..., 1] - .058 + (P[..., 2] - .4) * .12)), (-.06, .0, .36), (.06, .13, .64), .005, 420, 1)
    lo = surface(lambda P: np.maximum(cone(P, (0, .048, .4), (0, .012, .565), .026, .007, (1.15, 1, 1), 0), (P[..., 1] - .045 + (P[..., 2] - .4) * .2)), (-.06, -.04, .36), (.06, .09, .6), .005, 300, 1)
    E = both(lambda s: eye((.066 * s, .083, .375), (.014, .016, .018), .0095, .2, 500))
    def h(p, n): x, y, z = p.T; th = np.exp(-(((y - .0) / .05) ** 2 + ((z - .27) / .08) ** 2)); return np.where(z > .36, 0, .5 + 3 * th), .045 + .05 * th + .03 * (z < -.1), np.stack([x * .8, -.5 * th, -1 + 0 * x], 1)
    return join(B, up, lo, *E, fur(B, 420, h))

def pack(name, S, w):
    v, t = S['v'], np.asarray(S['t']); lo, hi = v.min(0), v.max(0); assert len(v) < 65536, name
    order = np.full(len(v), -1); k = 0
    for i in t.ravel():
        if order[i] < 0: order[i] = k; k += 1
    inv = np.argsort(np.where(order < 0, 1 << 30, order))[:k]; v, m, a = v[inv], S['m'][inv], S['a'][inv]; t = order[t]
    q = np.round((v - lo) / (hi - lo) * 4095).astype(int)                                      # a quarter of a millimetre is plenty
    zz = lambda x: np.where(x < 0, -2 * x - 1, 2 * x).astype(np.uint16)
    cols = [zz(np.diff(q[:, i], prepend=0)) for i in range(3)] + [zz(np.diff(t.ravel(), prepend=0))]
    raw = b''.join((c & 255).astype(np.uint8).tobytes() + (c >> 8).astype(np.uint8).tobytes() for c in cols) + (m * 64 + np.round(a * 63)).astype(np.uint8).tobytes()
    z = zlib.compressobj(9, zlib.DEFLATED, -15); b = z.compress(raw) + z.flush()
    print(f'{name}: {len(v)} corners, {len(t)} triangles, {len(b) // 1024} KB')
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../models', name + '.bin'), 'wb').write(b)
    w.append("  %s: { nv: %d, nt: %d, lo: [%s], hi: [%s], z: '%s' }" % (name, len(v), len(t), ', '.join('%.4f' % x for x in lo), ', '.join('%.4f' % x for x in hi), 'models/%s.bin?%08x' % (name, zlib.crc32(b))))

if __name__ == '__main__':
    out = []
    wh, wj = make_wolf(); pack('wolf', wh, out); pack('wolfjaw', wj, out)
    ch, cj = make_croc(); pack('croc', ch, out); pack('crocjaw', cj, out)
    pack('raven', make_raven(), out)
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, '../../src/86_zzz_tpuppets_data.js'), 'w') as f:
        f.write("// The Shadowthief's hand puppets: made by tools/puppets/sculpt.py, not by hand. How they are unpacked and drawn is in 86_zzz_tshadows.js\nconst PUPPET_DATA = {\n" + ',\n'.join(out) + '\n};\n')
