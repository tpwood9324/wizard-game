// The Marrowmender's giant body, as one solid shape. sculpt.py turns it into a mesh and textures
#include <math.h>
#include <string.h>
#include <stdlib.h>
typedef float F; typedef struct { F x, y, z; } V; typedef struct { V x, y, z, o; } M;
static inline V v(F a, F b, F c) { V r = {a, b, c}; return r; }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, F k) { return v(a.x * k, a.y * k, a.z * k); }
static inline F dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline F len(V a) { return sqrtf(dot(a, a)); }
static inline V nrm(V a) { F l = len(a); return mul(a, 1 / (l > 1e-9f ? l : 1)); }
static inline V cross(V a, V b) { return v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline F cl(F x, F a, F b) { return x < a ? a : x > b ? b : x; }
static inline F mx(F a, F b) { return a > b ? a : b; } static inline F mn(F a, F b) { return a < b ? a : b; }
static inline F ss(F a, F b, F x) { F t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
static inline F ga(F x, F w) { return expf(-x * x / (w * w)); }
static inline F smin(F a, F b, F k) { k *= 2.3f; F h = mx(k - fabsf(a - b), 0) / k; return mn(a, b) - h * h * h * k / 6; }
static inline F smax(F a, F b, F k) { return -smin(-a, -b, k); }
static inline V loc(const M *m, V p) { V q = sub(p, m->o); return v(dot(q, m->x), dot(q, m->y), dot(q, m->z)); }
static inline V wor(const M *m, V p) { return add(m->o, add(mul(m->x, p.x), add(mul(m->y, p.y), mul(m->z, p.z)))); }
static inline F cone(V p, V a, V b, F r1, F r2) { V ba = sub(b, a), pa = sub(p, a); F h = cl(dot(pa, ba) / dot(ba, ba), 0, 1); return len(sub(pa, mul(ba, h))) - (r1 + (r2 - r1) * h); }
static inline F ell(V p, V c, V r) { V q = sub(p, c); F k0 = len(v(q.x / r.x, q.y / r.y, q.z / r.z)), k1 = len(v(q.x / (r.x * r.x), q.y / (r.y * r.y), q.z / (r.z * r.z))); return k1 < 1e-6f ? -mn(r.x, mn(r.y, r.z)) : k0 * (k0 - 1) / k1; }
// noise
static inline F hs(int x, int y, int z) { unsigned h = x * 374761393u + y * 668265263u + z * 2147483647u * 3u + 1274126177u * (unsigned)z; h = (h ^ (h >> 13)) * 1274126177u; return ((h ^ (h >> 16)) & 0xffffff) / 8388607.5f - 1; }
static F ns(F x, F y, F z) { int i = floorf(x), j = floorf(y), k = floorf(z); F a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
#define L(p, q, t) ((p) + ((q) - (p)) * (t))
  return L(L(L(hs(i, j, k), hs(i + 1, j, k), a), L(hs(i, j + 1, k), hs(i + 1, j + 1, k), a), b), L(L(hs(i, j, k + 1), hs(i + 1, j, k + 1), a), L(hs(i, j + 1, k + 1), hs(i + 1, j + 1, k + 1), a), b), c); }
static F fb(F x, F y, F z, int n) { F s = 0, a = .5f; while (n--) { s += a * ns(x, y, z); x = x * 2.03f + 7.1f; y = y * 2.01f + 3.7f; z = z * 2.05f + 1.3f; a *= .5f; } return s; }

// ---- the skeleton. The same numbers go to the game through bones()
enum { BODY, CHEST, HEAD, A0, E0, H0, A1, E1, H1, L0, K0, F0, L1, K1, F1, FG };   // then 20 finger bones: hand, finger (thumb first), joint
#define NB 35
static M B[NB]; static int PAR[NB];
#define UP .44f
#define FO .47f
#define HS 1.38f
static M turn(M p, V o, F rx, F ry, F rz) {   // a child of p at o, turned by Euler XYZ like the game does
  F a = cosf(rx), b = sinf(rx), c = cosf(ry), d = sinf(ry), e = cosf(rz), f = sinf(rz);
  V X = v(c * e, a * f + b * e * d, b * f - a * e * d), Y = v(-c * f, a * e - b * f * d, b * e + a * f * d), Z = v(d, -b * c, a * c);
  M m; m.o = wor(&p, o); M r = p; r.o = v(0, 0, 0); m.x = wor(&r, X); m.y = wor(&r, Y); m.z = wor(&r, Z); return m; }
static const F FX[5] = {.034f, .0285f, .0095f, -.0095f, -.027f}, FY[5] = {-.03f, -.098f, -.104f, -.1f, -.09f}, FL[5][3] = {{.047f, .034f, .026f}, {.046f, .031f, .024f}, {.052f, .035f, .026f}, {.048f, .033f, .025f}, {.038f, .025f, .021f}}, FR[5] = {.0118f, .0098f, .0102f, .0095f, .0083f};
static F SGN[2] = {-1, 1};
static M TIP[2][5];
void setup(void) {
  M w = {{1, 0, 0}, {0, 1, 0}, {0, 0, 1}, {0, 0, 0}};
  for (int i = 0; i < NB; i++) PAR[i] = -1;
  B[BODY] = w; B[CHEST] = turn(w, v(0, 1, 0), 0, 0, 0); B[HEAD] = turn(B[CHEST], v(0, .7f, 0), 0, 0, 0);
  for (int s = 0; s < 2; s++) {
    F g = SGN[s]; int a = A0 + 3 * s, l = L0 + 3 * s;
    V d = nrm(v(g * .5f, -.62f, .55f)), Y = mul(d, -1), X = nrm(sub(v(1, 0, 0), mul(Y, Y.x))); M A = {X, Y, cross(X, Y), {g * .222f, 1.535f, -.004f}};
    B[a] = A; B[a + 1] = turn(A, v(0, -UP, 0), -.13f, 0, 0); B[a + 2] = turn(B[a + 1], v(0, -FO, 0), .06f, 0, 0);
    B[l] = turn(w, v(g * .098f, .868f, .002f), s ? -.5f : -.1f, 0, s ? .1f : -.03f); B[l + 1] = turn(B[l], v(0, -.44f, 0), s ? 1.3f : .12f, 0, 0); B[l + 2] = turn(B[l + 1], v(0, -.43f, 0), s ? .85f : 1.05f, 0, 0);
    for (int f = 0; f < 5; f++) {   // the palm faces back (-z), the thumb is on the inside
      int q = FG + s * 10 + f * 2; F in = -g, sp = f ? in * (FX[f] * 4.6f + .02f) : in * .62f;
      M K = turn(B[a + 2], v(in * FX[f] * HS, FY[f] * HS, f ? .002f : -.008f), f ? .16f : .3f, f ? 0 : in * -.7f, sp);
      B[q] = K; B[q + 1] = turn(K, v(0, -FL[f][0] * HS, 0), f ? .24f : .2f, 0, 0); TIP[s][f] = turn(B[q + 1], v(0, -FL[f][1] * HS, 0), .2f, 0, 0);
      PAR[q] = a + 2; PAR[q + 1] = q;
    }
    PAR[a] = CHEST; PAR[a + 1] = a; PAR[a + 2] = a + 1; PAR[l] = BODY; PAR[l + 1] = l; PAR[l + 2] = l + 1;
  }
  PAR[CHEST] = BODY; PAR[HEAD] = CHEST;
}
void bones(F *out, int *par) { for (int i = 0; i < NB; i++) { memcpy(out + i * 12, &B[i], 48); par[i] = PAR[i]; } }

// ---- trunk and neck: rounded cross-sections, with everything under the skin pushed out from them
static const F PR[][4] = { {.775f, .02f, .03f, .0f}, {.80f, .04f, .046f, .004f}, {.86f, .082f, .064f, .004f}, {.94f, .13f, .078f, .002f}, {1.01f, .163f, .082f, -.002f}, {1.06f, .172f, .078f, -.004f}, {1.095f, .152f, .074f, -.002f}, {1.14f, .13f, .072f, .002f}, {1.2f, .129f, .077f, .004f}, {1.28f, .151f, .09f, .004f}, {1.36f, .176f, .103f, .002f}, {1.44f, .196f, .111f, 0}, {1.51f, .206f, .108f, -.004f}, {1.565f, .196f, .093f, -.01f}, {1.605f, .15f, .078f, -.014f}, {1.64f, .098f, .064f, -.014f}, {1.685f, .067f, .057f, -.008f}, {1.74f, .057f, .054f, 0}, {1.8f, .055f, .054f, 0}, {1.86f, .05f, .05f, 0} };
#define NP ((int)(sizeof(PR) / sizeof(PR[0])))
static void prof(F y, F *rx, F *rz, F *zc) { int i = 0; y = cl(y, PR[0][0], PR[NP - 1][0] - 1e-4f); while (y > PR[i + 1][0]) i++; F h = PR[i + 1][0] - PR[i][0], t = (y - PR[i][0]) / h, o[3];
  for (int k = 0; k < 3; k++) { F a = PR[i][k + 1], b = PR[i + 1][k + 1], m0 = i ? (b - PR[i - 1][k + 1]) / (PR[i + 1][0] - PR[i - 1][0]) : (b - a) / h, m1 = i + 2 < NP ? (PR[i + 2][k + 1] - a) / (PR[i + 2][0] - PR[i][0]) : (b - a) / h, t2 = t * t, t3 = t2 * t; o[k] = (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * b + (t3 - t2) * h * m1; }
  *rx = o[0]; *rz = o[1]; *zc = o[2]; }
static V skinAt(F y, F u, F lift) { F rx, rz, zc; prof(y, &rx, &rz, &zc); F q = cl(u / rx, 0, .999f); return v(u, y, zc + (rz + lift) * powf(1 - powf(q, 2.3f), 1 / 2.3f)); }
static V ARCH[9], CREST[9], COLL[6], SCM[4]; static int ready = 0;
static void lines(void) {
  const F a[9][2] = {{.004f, 1.402f}, {.02f, 1.388f}, {.042f, 1.362f}, {.066f, 1.33f}, {.09f, 1.297f}, {.112f, 1.264f}, {.128f, 1.236f}, {.137f, 1.214f}, {.137f, 1.2f}};
  for (int i = 0; i < 9; i++) ARCH[i] = skinAt(a[i][1], a[i][0], -.002f);
  const F c[9][3] = {{.026f, .818f, .012f}, {.052f, .853f, .027f}, {.077f, .89f, .034f}, {.102f, .934f, .026f}, {.126f, .98f, .016f}, {.15f, 1.022f, .01f}, {.172f, 1.06f, .008f}, {.189f, 1.085f, .0f}, {.196f, 1.096f, 0}};
  for (int i = 0; i < 9; i++) CREST[i] = i < 7 ? skinAt(c[i][1], c[i][0], c[i][2]) : v(c[i][0], c[i][1], i == 7 ? .032f : .004f);
  const F k[6][3] = {{.017f, 1.586f, .066f}, {.05f, 1.592f, .069f}, {.09f, 1.599f, .062f}, {.13f, 1.606f, .045f}, {.17f, 1.609f, .022f}, {.205f, 1.604f, .0f}};
  for (int i = 0; i < 6; i++) COLL[i] = v(k[i][0], k[i][1], k[i][2]);
  SCM[0] = v(.062f, 1.79f, -.012f); SCM[1] = v(.05f, 1.72f, .02f); SCM[2] = v(.034f, 1.655f, .044f); SCM[3] = v(.013f, 1.597f, .06f); ready = 1; }
static F chain(V p, const V *c, int n, F r0, F r1) { F d = 9; for (int i = 0; i < n - 1; i++) { F a = (F)i / (n - 1), b = (F)(i + 1) / (n - 1); d = smin(d, cone(p, c[i], c[i + 1], r0 + (r1 - r0) * a, r0 + (r1 - r0) * b), .004f); } return d; }
static F trunk(V p) {
  F rx, rz, zc, ry, rw, z2; V q = v(fabsf(p.x), p.y, p.z); F y = q.y, u = q.x; prof(y, &rx, &rz, &zc); prof(y + .004f, &ry, &rw, &z2);
  F X = u / rx, Z = (q.z - zc) / rz, n = 2.15f + .35f * ss(1.62f, 1.5f, y), k = powf(powf(X, n) + powf(fabsf(Z), n) + 1e-9f, 1 / n), gx = powf(X / k, n - 1) / rx, gz = powf(fabsf(Z) / k, n - 1) / rz, g = sqrtf(gx * gx + gz * gz), sl = (ry - rx) / .004f, d = (k - 1) / g / sqrtf(1 + sl * sl * .6f);
  d = mx(d, mx(.775f - y, y - 1.85f));
  if (d > .05f) goto bones;
  F a = atan2f(u, q.z - zc), fr = ss(-.01f, .03f, q.z - zc), arch = mx(1.402f - 1.36f * u - .02f * ss(.1f, .15f, u), 1.214f), b = 0;   // a: 0 at the front, PI at the back
  // ribs: each starts at the breastbone, sweeps down round the side and climbs to the spine
  { F sweep = .062f * sinf(mn(a, 1.35f) / 1.35f * 1.5708f) - .13f * ss(1.2f, 3.1f, a), ph = (y + sweep) / .0335f, w = .5f + .5f * cosf(6.28318f * ph + .35f * ns(u * 18, y * 9, 3)), ridge = powf(w, .62f) - .55f;
    F on = (fr * ss(arch - .002f, arch + .018f, y) * (1 - ss(1.425f, 1.455f, y - .02f * ss(.1f, .19f, u))) + (1 - fr) * ss(1.2f, 1.25f, y) * (1 - ss(1.5f, 1.56f, y))) * ss(.004f, .035f, u);
    b += .0088f * ridge * on * (.75f + .25f * ss(.02f, .12f, u)); }
  if (fr > 0) {
    F f = fr;
    b += f * .0085f * ga(hypotf((u - .1f) / 1.25f, y - 1.503f), .058f);                                        // chest plates
    F fold = 1.447f + 1.5f * (u - .125f) * (u - .125f); b -= f * .0075f * ga(y - fold, .0065f) * ss(.012f, .05f, u) * (1 - ss(.17f, .195f, u));
    b -= f * (.0075f * ga(u, .0085f) + .005f * ga(u, .03f)) * ss(1.39f, 1.43f, y) * (1 - ss(1.57f, 1.6f, y));   // breastbone
    b += f * .003f * ga(u - .012f, .006f) * ss(1.4f, 1.44f, y) * (1 - ss(1.56f, 1.59f, y)) * (.5f + .5f * cosf(y / .034f * 6.283f));
    F e = arch - y; b -= f * .02f * ss(0, .03f, e) * (1 - ss(.08f, .24f, e)) * ga(u, .1f);                       // the belly falls in under the ribs
    F bel = ss(0, .05f, e) * ss(.86f, .96f, y);
    b -= f * .0038f * ga(u, .008f) * bel * ss(1.14f, 1.2f, y); b += f * .0035f * ga(u - .034f, .02f) * bel;
    b -= f * .006f * ga(u - .068f - .05f * ss(1.05f, 1.25f, y), .011f) * bel;                                      // edge of the belly muscle
    for (int i = 0; i < 3; i++) b -= f * .0008f * ga(y - 1.16f - i * .055f - .15f * u, .006f) * ga(u - .034f, .024f) * bel;
    F nv = hypotf(u / 1.25f, y - 1.112f); b -= f * .014f * ga(nv, .0068f); b += f * .0018f * ga(nv - .012f, .005f);  // navel
    b += f * .004f * ga(hypotf(u - .137f, y - 1.462f), .0062f);
    b -= f * .0025f * ss(1.0f, .86f, y) * ga(u, .006f);
    b -= f * .013f * ga(hypotf(u, y - 1.606f), .017f);                                                            // hollow of the throat
    b -= f * .009f * ga(hypotf((u - .085f) / 2.2f, y - 1.632f), .015f);                                            // hollows over the collarbones
    b += f * .005f * ga(hypotf(u / 1.1f, (y - 1.705f) / 1.5f), .013f); for (int i = 0; i < 5; i++) b += f * .0013f * ga(y - 1.635f - i * .013f, .004f) * ga(u, .016f);   // windpipe
  }
  { F k2 = 1 - ss(-.03f, .0f, q.z - zc); if (k2 > 0) {
    b += k2 * (.0065f * ga(u, .011f) * (.45f + .55f * cosf(y / .037f * 6.283f)) - .007f * ga(u - .03f, .013f) + .006f * ga(u - .055f, .022f) * (1 - ss(1.3f, 1.42f, y))) * ss(.92f, 1.0f, y);   // spine and the muscle beside it
    { F tx = u - .1f + .25f * (y - 1.45f), ty = y - 1.455f; b += k2 * .016f * ss(.075f, .035f, hypotf(tx / .75f, ty / 1.35f)) * (1 - .35f * ga(hypotf(tx / .7f, ty / 1.3f), .03f)); } } }                // shoulder blades
  d -= b;
bones:;
  F t = chain(q, ARCH, 8, .0055f, .0045f); d = smin(d, t, .012f);
  t = chain(q, COLL, 6, .0078f, .009f); d = smin(d, t, .016f);
  if (y > 1.5f) {
    d = smin(d, cone(q, v(.04f, 1.69f, -.022f), v(.17f, 1.615f, -.022f), .024f, .03f), .05f);   // neck down to shoulder
    d = smin(d, chain(q, SCM, 4, .0115f, .0068f), .009f);
    d = smin(d, cone(q, v(.052f, 1.76f, -.022f), v(.1f, 1.61f, .015f), .0085f, .007f), .012f);
    d = smin(d, cone(q, v(.03f, 1.78f, .035f), v(.02f, 1.64f, .046f), .0055f, .0045f), .009f);
  }
  return d; }
static F crest(V p) { V q = v(fabsf(p.x), p.y, p.z); F d = chain(q, CREST, 9, .0078f, .0125f); F w = smin(cone(q, v(.192f, 1.09f, .0f), v(.1f, 1.065f, -.03f), .012f, .035f), cone(q, v(.18f, 1.068f, .035f), v(.095f, 1.03f, .03f), .009f, .03f), .02f); d = smin(d, w, .006f); return smin(d, ell(q, v(.196f, 1.097f, .002f), v(.013f, .0115f, .019f)), .014f); }

// ---- limbs. z is the front of the arm (the back of the hand), y runs back up to the shoulder. in: +1 toward the body along x
static F upper(V q, F in) {
  F d = cone(q, v(0, -.02f, 0), v(0, -UP, 0), .043f, .036f);
  d = smin(d, ell(q, v(-in * .016f, -.028f, .0f), v(.056f, .125f, .058f)), .03f);                             // shoulder
  d = smin(d, ell(q, v(in * .006f, -.235f, .012f), v(.034f, .125f, .034f)), .02f);                            // biceps
  d = smin(d, ell(q, v(-in * .005f, -.23f, -.016f), v(.034f, .15f, .032f)), .02f);                            // triceps
  F t = fabsf(q.x + in * .031f); d += .0045f * ga(t, .008f) * ss(-.09f, -.16f, q.y) * (1 - ss(-.36f, -.3f, -(-q.y)) ) * 0;
  d += .004f * ga(q.z - .002f, .007f) * ss(-.13f, -.18f, q.y) * ss(-.42f, -.36f, q.y);                        // groove between them
  d = smin(d, ell(q, v(0, -UP + .004f, -.026f), v(.017f, .027f, .02f)), .016f);                               // point of the elbow
  for (int s = -1; s < 2; s += 2) d = smin(d, ell(q, v(s * .031f, -UP + .006f, -.004f), v(.015f, .022f, .017f)), .016f);
  d += .007f * ga(hypotf(q.x, q.y + UP - .012f), .019f) * ss(0, .02f, q.z);                                    // crook of the elbow
  return d; }
static F fore(V q, F in) {
  F d = cone(q, v(0, .0f, 0), v(0, -FO, 0), .034f, .0265f);
  d = smin(d, ell(q, v(-in * .013f, -.1f, .006f), v(.034f, .125f, .034f)), .022f);
  d = smin(d, ell(q, v(in * .015f, -.115f, -.004f), v(.03f, .13f, .03f)), .02f);
  d = smin(d, cone(q, v(-in * .018f, -.02f, -.02f), v(-in * .022f, -FO + .01f, -.002f), .009f, .0085f), .016f);   // the long bone
  for (int i = -1; i < 2; i++) d = smin(d, cone(q, v(i * .014f, -.2f, .024f), v(i * .0125f, -FO - .01f, .0225f), .0045f, .0048f), .009f);   // tendons
  d = smin(d, cone(q, v(in * .006f, -.25f, -.024f), v(in * .004f, -FO, -.0215f), .0045f, .0048f), .008f);
  d = smin(d, ell(q, v(-in * .025f, -FO + .012f, .012f), v(.012f, .016f, .013f)), .014f);                     // wrist bone
  return d; }
static F finger(V p, int s, int f, int *part) {
  int q = FG + s * 10 + f * 2; F r = FR[f] * HS, d = 9;
  const M *j[3] = {&B[q], &B[q + 1], &TIP[s][f]};
  for (int i = 0; i < 3; i++) {
    V a = loc(j[i], p); F L = FL[f][i] * HS, r0 = r * (1 - .13f * i), r1 = r * (.88f - .13f * i), e = cone(a, v(0, 0, 0), v(0, -L * (i < 2 ? 1 : .86f), 0), r0 * .86f, r1 * .8f);
    e = smin(e, ell(a, v(0, 0, .0008f), v(r0 * 1.06f, r0 * 1.15f, r0 * 1.1f)), .008f);                         // knuckle
    e = smin(e, ell(a, v(0, -L * .5f, -r0 * .32f), v(r0 * .78f, L * .36f, r0 * .72f)), .006f);                 // pad
    if (i < 2) { e += .0011f * ga(a.y - .003f, .0013f) * ss(0, r0, a.z) + .0011f * ga(a.y + .003f, .0013f) * ss(0, r0, a.z); }
    if (i == 2) { F n = ell(a, v(0, -L * .74f, r0 * .5f), v(r0 * .62f, L * .34f, r0 * .36f)); e = smin(e, n, .0016f); e += .0012f * ga(a.y + L * .42f, .0012f) * ss(0, r0 * .6f, a.z) * ga(a.x, r0 * .6f); }
    if (part && e < d) *part = i ? q + 1 : q;
    d = smin(d, e, .005f);
  }
  return d; }
static F hand(V p, int s, int *part) {
  const M *h = &B[H0 + 3 * s]; V q = loc(h, p); F in = -SGN[s], d;
  d = ell(q, v(in * .001f, -.062f * HS, -.001f), v(.036f * HS, .062f * HS, .0155f * HS));
  d = smin(d, cone(q, v(0, .015f, 0), v(0, -.03f, 0), .027f, .026f), .025f);
  d = smin(d, ell(q, v(in * .021f * HS, -.045f * HS, -.008f * HS), v(.014f * HS, .036f * HS, .0135f * HS)), .016f);     // ball of the thumb
  d = smin(d, ell(q, v(-in * .02f * HS, -.058f * HS, -.006f * HS), v(.012f * HS, .042f * HS, .0115f * HS)), .014f);
  for (int f = 1; f < 5; f++) { V k = v(in * FX[f] * HS, FY[f] * HS, .003f * HS);
    d = smin(d, cone(q, v(in * FX[f] * .42f * HS, -.012f, .0165f), v(k.x, k.y, k.z + .0065f * HS), .0036f, .0052f), .0075f);    // tendons over the back of the hand
    d += .0026f * ga(q.x - in * (FX[f] - .0092f) * HS, .005f) * ss(-.03f, -.06f, q.y) * ss(0, .012f, q.z); }
  d += .005f * ga(hypotf(q.x + in * .002f, (q.y + .06f * HS) * .7f), .018f) * ss(0, -.01f, q.z);
  F lin = q.x - in * (.012f + .02f * ss(-.02f, -.09f, q.y)); d += .0018f * ga(lin, .0016f) * ss(0, -.008f, q.z) * ss(-.02f, -.05f, q.y) * ss(-.12f, -.1f, q.y);
  int at = -1; F fd = 9; for (int f = 0; f < 5; f++) { int pt = 0; F e = finger(p, s, f, &pt); if (e < fd) { fd = e; at = pt; } }
  if (part) *part = fd < d ? at : H0 + 3 * s;
  return smin(d, fd, .0095f); }
static F thigh(V q, F in) {
  F d = cone(q, v(0, .0f, 0), v(0, -.44f, 0), .066f, .041f);
  d = smin(d, ell(q, v(-in * .012f, -.14f, .012f), v(.066f, .23f, .066f)), .04f);
  d = smin(d, ell(q, v(in * .02f, -.1f, -.012f), v(.05f, .17f, .058f)), .03f);
  d = smin(d, cone(q, v(-in * .03f, -.02f, .05f), v(in * .004f, -.39f, .038f), .017f, .011f), .022f);
  d = smin(d, cone(q, v(-in * .058f, -.06f, .008f), v(-in * .034f, -.4f, .002f), .014f, .01f), .022f);
  d = smin(d, cone(q, v(in * .02f, -.0f, .052f), v(in * .036f, -.4f, .0f), .011f, .009f), .016f);
  d = smin(d, ell(q, v(0, -.436f, .032f), v(.027f, .034f, .02f)), .014f);                                       // kneecap
  for (int s = -1; s < 2; s += 2) d = smin(d, ell(q, v(s * .027f, -.434f, 0), v(.02f, .032f, .029f)), .018f);
  return d; }
static F shin(V q, F in) {
  F d = cone(q, v(0, .0f, 0), v(0, -.43f, 0), .034f, .023f);
  d = smin(d, ell(q, v(in * .01f, -.125f, -.022f), v(.034f, .12f, .036f)), .026f); d = smin(d, ell(q, v(-in * .014f, -.14f, -.018f), v(.028f, .12f, .032f)), .02f);
  d = smin(d, cone(q, v(0, -.035f, .026f), v(in * .004f, -.42f, .014f), .011f, .009f), .013f);                  // shin bone
  d = smin(d, cone(q, v(0, -.25f, -.024f), v(0, -.43f, -.028f), .009f, .0085f), .012f);                          // heel tendon
  d = smin(d, ell(q, v(in * .022f, -.424f, .002f), v(.0125f, .017f, .014f)), .012f); d = smin(d, ell(q, v(-in * .022f, -.432f, -.003f), v(.012f, .018f, .013f)), .012f);
  return d; }
static F foot(V q, F in) {   // toes along +z
  F d = ell(q, v(0, -.03f, -.024f), v(.027f, .033f, .036f)); d = smin(d, cone(q, v(0, 0, 0), v(0, -.02f, .05f), .026f, .025f), .03f);
  d = smin(d, ell(q, v(0, -.034f, .075f), v(.037f, .018f, .06f)), .03f);
  static const F tx[5] = {.025f, .0085f, -.004f, -.0155f, -.026f}, tr[5] = {.0118f, .0085f, .008f, .0076f, .007f}, tl[5] = {.05f, .051f, .045f, .037f, .028f}, tz[5] = {.112f, .114f, .11f, .102f, .092f};
  for (int i = 0; i < 5; i++) { V a = v(in * tx[i], -.036f, tz[i]), b = v(in * tx[i] * 1.12f, -.044f, tz[i] + tl[i]); F e = cone(q, a, b, tr[i] * .9f, tr[i] * .82f); e = smin(e, ell(q, v(b.x, b.y, b.z), v(tr[i] * 1.05f, tr[i], tr[i] * 1.2f)), .005f); e = smin(e, ell(q, v((a.x + b.x) / 2, -.036f, (a.z + b.z) / 2), v(tr[i], tr[i], tr[i])), .005f); d = smin(d, e, .008f);
    d = smin(d, cone(q, v(in * tx[i] * .4f, .003f, .045f), v(a.x, a.y + .009f, a.z), .0035f, .004f), .009f); }
  return d; }

// ---- the mask: a smooth shell over the whole head, with rows of diamonds cut through it
static const F MP[][4] = { {.018f, .040f, .058f, .03f}, {.03f, .049f, .078f, .026f}, {.055f, .066f, .094f, .016f}, {.09f, .083f, .106f, .008f}, {.13f, .0945f, .114f, .002f}, {.17f, .1f, .119f, -.002f}, {.21f, .1015f, .12f, -.004f}, {.245f, .096f, .113f, -.004f}, {.275f, .081f, .094f, -.004f}, {.297f, .055f, .064f, -.004f}, {.307f, .028f, .033f, -.004f}, {.31f, .004f, .005f, -.004f} };
static F shell(V q) { int i = 0, N = 12; F y = cl(q.y, MP[0][0], MP[N - 1][0] - 1e-5f); while (y > MP[i + 1][0]) i++; F h = MP[i + 1][0] - MP[i][0], t = (y - MP[i][0]) / h, o[3];
  for (int k = 0; k < 3; k++) { F a = MP[i][k + 1], b = MP[i + 1][k + 1], m0 = i ? (b - MP[i - 1][k + 1]) / (MP[i + 1][0] - MP[i - 1][0]) : (b - a) / h, m1 = i + 2 < N ? (MP[i + 2][k + 1] - a) / (MP[i + 2][0] - MP[i][0]) : (b - a) / h * 1.5f, t2 = t * t, t3 = t2 * t; o[k] = (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * b + (t3 - t2) * h * m1; }
  F X = q.x / o[0], Z = (q.z - o[2]) / o[1], n = 2.18f, k = powf(powf(fabsf(X), n) + powf(fabsf(Z), n) + 1e-9f, 1 / n), gx = powf(fabsf(X) / k, n - 1) / o[0], gz = powf(fabsf(Z) / k, n - 1) / o[1], d = (k - 1) / sqrtf(gx * gx + gz * gz);
  // the top closes like a dome, so measure it as one there
  F dome = ell(q, v(0, .206f, -.004f), v(.1015f, .104f, .12f)); d = L(d, dome, ss(.165f, .27f, q.y));
  return smax(d, MP[0][0] - q.y, .012f); }
static F dia(V q) { static const int PAT[8] = {1, 2, 1, 2, 1, 2, 1, 2}; F u = fabsf(q.x) - .0405f, d = 9; for (int i = 0; i < 8; i++) { F y = .238f - i * .0205f, sz = i == 0 ? 1.06f : i == 7 ? .92f : 1, A = .0084f * sz, H = .0142f * sz; for (int j = 0; j < PAT[i]; j++) { F x = PAT[i] == 1 ? 0 : (j ? .0172f : -.0172f), a = fabsf(u - x), b = fabsf(q.y - y), e = (a * H + b * A - A * H) / sqrtf(A * A + H * H); d = mn(d, e); } } return d; }
static F mask(V p, F *hole) {
  V q = loc(&B[HEAD], p); F s = shell(q), d = s, D = q.z > .02f ? dia(q) : 9;
  if (q.z > .02f) { d -= .0028f * ga(q.x, .012f) * ss(.04f, .1f, q.y) * (1 - ss(.2f, .27f, q.y)) ; d += .0025f * ga(fabsf(q.x) - .0405f, .026f) * ss(.05f, .1f, q.y) * (1 - ss(.24f, .27f, q.y)); }
  d -= .0009f * ga(D - .0025f, .0022f);                                                 // a worn lip round each hole
  F cut = smax(D, -(s + .0165f), .002f); d = smax(d, -cut, .0022f);
  F in = shell(v(q.x * 1.16f, q.y + .012f, q.z * 1.14f)); d = smax(d, -mx(in, q.y - .06f), .004f);   // open underneath, where the neck goes in
  if (hole) *hole = D < .001f ? ss(-.004f, -.013f, s) : 0;
  return d; }

// ---- fine skin, added only to the textures
static F fine(V p, int part, V q, F *spot) {
  F s = 0, c = 0;
  if (part == 0) {   // the mask: chips, hairline cracks, pits
    F a = fb(q.x * 26, q.y * 26, q.z * 26, 5), w = fabsf(ns(q.x * 17 + a * 1.6f, q.y * 17, q.z * 17 + a)), cr = ga(w, .022f) * ss(.05f, .35f, fb(q.x * 11, q.y * 11, q.z * 11 + 9, 3) + .1f), ch = ss(.24f, .4f, fb(q.x * 60, q.y * 60, q.z * 60, 4));
    s = .0009f * a - .0014f * cr - .001f * ch; c = .75f * cr + .5f * ch - .28f * a;
  } else {
    F lx = part == 1 ? 1.f : 2.6f, ly = part == 1 ? 1.f : .32f;        // on the limbs everything runs lengthwise
    F a = fb(q.x * 34 * lx, q.y * 34 * ly, q.z * 34 * lx, 4), wr = fabsf(ns(q.x * 70 * lx + a * 2, q.y * (part == 1 ? 150 : 24), q.z * 70 * lx)), cross_ = fabsf(ns(q.x * 60 + a, q.y * 260 + a * 3, q.z * 60));
    F vein = part == 2 ? ga(ns(q.x * 24 + 1.5f * ns(q.x * 9, q.y * 14, q.z * 9), q.y * 7, q.z * 24), .07f) * ss(-.1f, .3f, ns(q.x * 6, q.y * 5, q.z * 6 + 4)) : 0;
    s = .00085f * a - .0002f * ga(wr, .2f) - .0001f * ga(cross_, .25f) + .0009f * vein;
    c = -.38f * a + .1f * ga(wr, .2f) + .05f * ga(cross_, .25f) - .3f * ss(.1f, .5f, fb(q.x * 55, q.y * 55, q.z * 55, 3));
  }
  *spot = c; return s; }

// part: 0 mask, 1 trunk, 2 arm, 3 hand, 4 leg. bone: the finger bone where it is a hand
static F sd(V p, int *part, int *bone, V *lq, F *hole) {
  F tr = 9, d = 9, best = 9; int pt = 1, bo = 0; V L = p;
#define TAKE(e, n, b, l) if ((e) < best) { best = e; pt = n; bo = b; L = l; }
  if (fabsf(p.x) < .36f && p.y > .7f && p.y < 1.93f && fabsf(p.z) < .26f) { tr = trunk(p); d = tr; TAKE(tr, 1, 0, p) }
  F leg[2] = {9, 9};
  for (int s = 0; s < 2; s++) {
    F in = -SGN[s];
    { const M *A = &B[A0 + 3 * s], *E = A + 1; V qa = loc(A, p);
      if (qa.y < .16f && fabsf(qa.x) < .3f && fabsf(qa.z) < .45f && qa.y > -1.5f) {
        F e = 9; V qe = loc(E, p); if (qa.y > -UP - .12f) { e = upper(qa, in); } int far = e > .1f || qa.y < -UP * .5f; F f = far && qe.y < .15f ? fore(qe, in) : 9; if (f < e) L = L; F both = smin(e, f, .022f);
        if (qe.y < -FO + .12f) { int b = 0; F h = hand(p, s, &b); V hq = loc(E + 1, p); F j = smin(both, h, .016f); if (h < best && h < both) { best = h; pt = 3; bo = b; L = hq; } both = j; }
        if (e < best) { best = e; pt = 2; bo = A0 + 3 * s; L = qa; } if (f < best) { best = f; pt = 2; bo = A0 + 3 * s + 1; L = qe; }
        d = smin(d, both, .045f);
      } }
    { const M *T = &B[L0 + 3 * s]; V qt = loc(T, p);
      if (p.y < 1.12f && fabsf(p.x) < .4f) { F e = thigh(qt, in); V qs = loc(T + 1, p), qf = loc(T + 2, p); F f = shin(qs, in), g = foot(qf, in);
        TAKE(e, 4, L0 + 3 * s, qt) TAKE(f, 4, L0 + 3 * s + 1, qs) TAKE(g, 4, L0 + 3 * s + 2, qf)
        leg[s] = smin(smin(e, f, .02f), g, .014f); } }
  }
  F l = smin(leg[0], leg[1], .006f); 
  if (l < 8) { d = smin(d, l, .014f); if (p.y > .75f && p.y < 1.16f) { F c = crest(p); d = smin(d, c, .0065f); if (c < best) { best = c; pt = 1; L = p; } } }
  if (p.y > 1.68f && fabsf(p.x) < .2f && fabsf(p.z) < .22f) { F m = mask(p, hole); if (m < d) { pt = 0; bo = HEAD; L = loc(&B[HEAD], p); d = m; } else if (hole) *hole = 0; } else if (hole) *hole = 0;
  if (part) *part = pt; if (bone) *bone = bo; if (lq) *lq = L;
  return d; }
static F sdf(V p) { return sd(p, 0, 0, 0, 0); }
void grid(F *out, int nx, int ny, int nz, F x0, F y0, F z0, F h, int j0, int j1) {   // blocks far from the surface are skipped
  if (!ready) { setup(); lines(); }
  const int S = 8; F far = h * S * .5f * 1.75f + .03f;
  for (int j = j0; j < j1; j += S) for (int k = 0; k < nz; k += S) for (int i = 0; i < nx; i += S) {
    F c = sdf(v(x0 + h * (i + S * .5f), y0 + h * (j + S * .5f), z0 + h * (k + S * .5f)));
    for (int a = j; a < j + S && a < j1; a++) for (int b = k; b < k + S && b < nz; b++) for (int e = i; e < i + S && e < nx; e++) out[((long)a * nz + b) * nx + e] = fabsf(c) > far ? c : sdf(v(x0 + h * e, y0 + h * a, z0 + h * b)); } }
static V grad(V p, F e) { return nrm(v(sdf(v(p.x + e, p.y, p.z)) - sdf(v(p.x - e, p.y, p.z)), sdf(v(p.x, p.y + e, p.z)) - sdf(v(p.x, p.y - e, p.z)), sdf(v(p.x, p.y, p.z + e)) - sdf(v(p.x, p.y, p.z - e)))); }
void snap(F *p, F *n, int N, int it) { for (int i = 0; i < N; i++) { V q = v(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); for (int k = 0; k < it; k++) { F d = sdf(q); q = sub(q, mul(grad(q, .0012f), cl(d, -.003f, .003f) * .8f)); } V g = grad(q, .0015f); p[i * 3] = q.x; p[i * 3 + 1] = q.y; p[i * 3 + 2] = q.z; n[i * 3] = g.x; n[i * 3 + 1] = g.y; n[i * 3 + 2] = g.z; } }
static F full(V p) { int pt, b; V q; F c; F d = sd(p, &pt, &b, &q, 0); return d - fine(p, pt, q, &c); }
// texels: position in, then normal with every detail, shade (0 dark crease .. 1 clean) and what it is (0 skin, .5 mask, 1 glowing depth of a hole)
void bake(const F *p, const F *n, int N, F *on, F *shade, F *kind) {
  for (int i = 0; i < N; i++) {
    V q = v(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]), g = v(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]), lq; int pt, bo; F hole = 0, c;
    for (int k = 0; k < 2; k++) q = sub(q, mul(g, cl(sdf(q), -.004f, .004f)));
    F e = .0009f; V f = nrm(v(full(v(q.x + e, q.y, q.z)) - full(v(q.x - e, q.y, q.z)), full(v(q.x, q.y + e, q.z)) - full(v(q.x, q.y - e, q.z)), full(v(q.x, q.y, q.z + e)) - full(v(q.x, q.y, q.z - e))));
    on[i * 3] = f.x; on[i * 3 + 1] = f.y; on[i * 3 + 2] = f.z;
    sd(q, &pt, &bo, &lq, &hole); fine(q, pt, lq, &c);
    // light that cannot get in: near (creases) and further out
    V t = nrm(cross(f, fabsf(f.y) < .9f ? v(0, 1, 0) : v(1, 0, 0))), b = cross(f, t); F oc = 0, w = 0; static const F R[4] = {.006f, .014f, .03f, .06f};
    for (int k = 0; k < 4; k++) for (int j = 0; j < 5; j++) { F a = j * 1.2566f + k * .6f; V dd = j == 4 && 0 ? f : nrm(add(f, add(mul(t, cosf(a) * .85f), mul(b, sinf(a) * .85f)))); F r = R[k], got = cl(sdf(add(q, mul(dd, r))) / (r * dot(dd, f)), 0, 1), ww = k < 2 ? 1.2f : .8f; oc += ww * got; w += ww; }
    oc /= w;
    F bump = cl(-sdf(add(q, mul(f, -.007f))) / .007f, 0, 1.4f), blot = fb(q.x * 9 + 3, q.y * 9, q.z * 9, 4);
    F k = powf(oc, 1.5f) * (.8f + .2f * bump) - .24f * c * 1.0f + (pt ? .3f : .16f) * blot + .06f;
    if (pt == 1) { F u = fabsf(q.x); if (q.z > 0) k -= .5f * ga(hypotf(u - .137f, q.y - 1.462f), .0058f); k -= .1f * ss(1.62f, 1.7f, q.y); }
    if (pt == 0) k = k * .92f + .12f; if (hole > 0) k *= 1 - .9f * hole;
    shade[i] = cl(k, 0, 1); kind[i] = hole > .3f ? .75f + .25f * hole : pt == 0 ? .5f : 0; } }
// up to four bones for each point
void weigh(const F *p, int N, F *W) {
  memset(W, 0, sizeof(F) * N * NB);
  for (int i = 0; i < N; i++) { V q = v(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]), lq; int pt, bo; sd(q, &pt, &bo, &lq, 0); F *w = W + i * NB;
    if (pt == 0) { w[HEAD] = 1; continue; }
    if (pt == 4) { int l = bo < L1 ? L0 : L1; V a = loc(&B[l], q), b = loc(&B[l + 1], q), c = loc(&B[l + 2], q); F h = ss(.09f, -.09f, a.y), k = ss(.05f, -.05f, b.y) * (a.y < -.3f), f = ss(.03f, -.03f, c.y - c.z * .3f) * (b.y < -.3f); w[BODY] = 1 - h; w[l] = h * (1 - k); w[l + 1] = h * k * (1 - f); w[l + 2] = h * k * f; continue; }
    int s = q.x > 0; const M *A = &B[A0 + 3 * s]; V a = loc(A, q); F ch = ss(.96f, 1.3f, q.y), hd = ss(1.6f, 1.77f, q.y) * .85f, arm = 0;
    if (pt >= 2) arm = ss(.07f, -.1f, a.y); else arm = ss(.05f, -.12f, a.y) * ss(.16f, .07f, hypotf(a.x, a.z)) * ss(1.36f, 1.46f, q.y);
    if (pt >= 2 && a.y < -.12f) arm = 1;
    w[BODY] = (1 - ch) * (1 - arm); w[CHEST] = ch * (1 - hd) * (1 - arm); w[HEAD] = ch * hd * (1 - arm);
    V e = loc(A + 1, q), h = loc(A + 2, q); F el = ss(.055f, -.055f, e.y) * (a.y < -.3f), wr = ss(.045f, -.03f, h.y) * (e.y < -.3f);
    w[A0 + 3 * s] = arm * (1 - el); w[A0 + 3 * s + 1] = arm * el * (1 - wr); F H = arm * el * wr; int hb = H0 + 3 * s;
    if (pt == 3 && bo >= FG) { int j0 = bo - (bo - FG) % 2, th = j0 == FG + s * 10; V f0 = loc(&B[j0], q), f1 = loc(&B[j0 + 1], q); F u = ss(th ? .016f : .012f, th ? -.02f : -.014f, f0.y), t = ss(.009f, -.009f, f1.y); w[hb] = H * (1 - u); w[j0] = H * u * (1 - t); w[j0 + 1] = H * u * t; } else w[hb] = H; } }
