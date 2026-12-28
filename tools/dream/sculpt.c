// The shapes of the Dreamcaller's twins, as distances: Lull (dream) and Dread (nightmare). sculpt.py turns them into meshes.
// Every limb starts at z 0, where it comes out of a tear, and reaches along +z. +y is its back. Metres
#include <math.h>
#include <stdlib.h>
typedef struct { float x, y, z; } V;
typedef struct { float d; int m; float md; } R;                     // distance, colour, and the bare distance of whatever gave the colour
static inline V v(float x, float y, float z) { V a = {x, y, z}; return a; }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V mul(V a, float k) { return v(a.x * k, a.y * k, a.z * k); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline float len(V a) { return sqrtf(dot(a, a)); }
static inline V nrm(V a) { return mul(a, 1.f / (len(a) + 1e-9f)); }
static inline float cl(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline float mx(float a, float b) { return a > b ? a : b; }
static inline float mn(float a, float b) { return a < b ? a : b; }
static inline float ss(float a, float b, float x) { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
static inline float smin(float a, float b, float k) { float h = mx(k - fabsf(a - b), 0) / k; return mn(a, b) - h * h * k * .25f; }
static inline float cone(V p, V a, V b, float ra, float rb) { V ab = sub(b, a), ap = sub(p, a); float t = cl(dot(ap, ab) / dot(ab, ab), 0, 1); return len(sub(ap, mul(ab, t))) - (ra + (rb - ra) * t); }
static inline float ell(V p, V c, V r) { V q = sub(p, c); float k0 = len(v(q.x / r.x, q.y / r.y, q.z / r.z)), k1 = len(v(q.x / (r.x * r.x), q.y / (r.y * r.y), q.z / (r.z * r.z))); return k0 * (k0 - 1) / (k1 + 1e-6f); }
// a flattened feather or blade from a to b, w wide in the middle, t thick, lying across n
static inline float leaf(V p, V a, V b, V n, float w, float t) {
  V ab = sub(b, a); float L = len(ab); V z = mul(ab, 1 / L), x = nrm(v(z.y * n.z - z.z * n.y, z.z * n.x - z.x * n.z, z.x * n.y - z.y * n.x)), y = v(x.y * z.z - x.z * z.y, x.z * z.x - x.x * z.z, x.x * z.y - x.y * z.x), q = sub(p, a);
  float u = cl(dot(q, z) / L, 0, 1), W = w * (.16f + 1.55f * sqrtf(u) * (1 - u * .98f)), X = dot(q, x), Y = dot(q, y), Z = dot(q, z) - u * L; W = mx(W, .012f);
  float H = t * (1.1f - u) + .008f, k = sqrtf(X * X / (W * W) + Y * Y / (H * H)); return mx((k - 1) * mn(W, H) * (k > 1 ? mx(1, W / H * .35f) : 1), 0) * .8f + (k <= 1 ? (k - 1) * H : 0) + fabsf(Z);
}
static void join(R *o, float d, int m, float k) { if (d < o->md) { o->md = d; o->m = m; } o->d = k > 0 ? smin(o->d, d, k) : mn(o->d, d); }
static float hash(float n) { float s = sinf(n * 127.1f) * 43758.5453f; return s - floorf(s); }
enum { PEARL, LILAC, PLUME, LASH, HORN, INK, HIDE, BONE, TOOTH, EYE, GUM, CRACK, SEAM };

// ---- hands. O: the wrist
#define NF 5
static const float FX[2][NF] = {{-.36f, -.13f, .11f, .33f, .40f}, {-.34f, -.12f, .12f, .34f, .36f}}, FA[2][NF] = {{-.24f, -.07f, .07f, .22f, .95f}, {-.34f, -.10f, .10f, .34f, 1.05f}};
static const float FL[2][NF][3] = {{{.50f,.36f,.28f},{.58f,.42f,.32f},{.56f,.40f,.30f},{.46f,.32f,.26f},{.36f,.30f,.24f}}, {{.66f,.56f,.62f},{.74f,.62f,.70f},{.72f,.60f,.68f},{.60f,.50f,.58f},{.48f,.42f,.52f}}};
static const float REST[3] = {-.05f, .22f, .26f};
void joints(int k, int f, float *o) {   // three joints and the tip of a finger, in the hand's own space, then the bends so far
  float a = FA[k][f], x = FX[k][f], y = 0, z = f == 4 ? .22f : .62f + (f == 1 || f == 2 ? .05f : 0), b = 0; if (f == 4) y = -.05f;
  for (int j = 0; j < 3; j++) { b += REST[j]; o[j * 4] = x; o[j * 4 + 1] = y; o[j * 4 + 2] = z; o[j * 4 + 3] = b; float l = FL[k][f][j]; x += sinf(a) * cosf(b) * l; z += cosf(a) * cosf(b) * l; y -= sinf(b) * l; }
  o[12] = x; o[13] = y; o[14] = z; o[15] = a;
}
static void hand(R *o, V p, int k) {
  float J[16];
  if (p.z < -.9f || p.z > 3.2f) return;
  R h = {9, k ? HIDE : PEARL, 9};
  if (!k) { join(&h, ell(p, v(0, .0f, .34f), v(.46f, .19f, .46f)), PEARL, .1f); join(&h, ell(p, v(.24f, -.09f, .22f), v(.19f, .14f, .26f)), PEARL, .1f); }
  else { for (int f = 0; f < 4; f++) join(&h, cone(p, v(FX[1][f] * .35f, .03f, .0f), v(FX[1][f], .02f, .62f), .12f, .115f), HIDE, .09f); join(&h, cone(p, v(.05f, -.02f, .0f), v(.34f, -.05f, .24f), .13f, .11f), HIDE, .1f); }
  for (int f = 0; f < NF; f++) {
    joints(k, f, J); V a = v(J[0], J[1], J[2]), b = v(J[4], J[5], J[6]), c = v(J[8], J[9], J[10]), t = v(J[12], J[13], J[14]); float s = f == 4 ? 1.1f : f == 3 ? .92f : 1;
    if (!k) { join(&h, cone(p, a, b, .125f * s, .1f * s), PEARL, .09f); join(&h, cone(p, b, c, .1f * s, .082f * s), PEARL, .03f); join(&h, cone(p, c, t, .08f * s, .034f), LILAC, .03f); }
    else { join(&h, cone(p, a, b, .066f, .056f), HIDE, .1f); join(&h, cone(p, b, c, .056f, .05f), HIDE, .02f); join(&h, len(sub(p, a)) - .115f, HIDE, .07f); join(&h, len(sub(p, b)) - .098f, HIDE, .05f); join(&h, len(sub(p, c)) - .085f, HIDE, .04f);
      V m = add(mul(c, .62f), mul(t, .38f)), e = add(t, v(0, -.05f, 0)); join(&h, cone(p, c, m, .05f, .062f), HIDE, .02f); join(&h, cone(p, m, e, .058f, .006f), BONE, .012f); 
      join(&h, cone(p, add(b, v(0, .05f, 0)), add(b, v(0, .2f, -.12f)), .035f, .004f), BONE, .02f); }
  }
  join(o, h.d, h.m, .12f);
}
// ---- arms: 7 to the wrist
#define WRIST 7.f
static R arm(V p, int k) {
  R o = {9, k ? HIDE : PEARL, 9}; float z = p.z;
  if (!k) {
    join(&o, cone(p, v(0, 0, -.1f), v(0, .04f, 3.3f), .47f, .30f), PEARL, .1f); join(&o, cone(p, v(0, .04f, 3.3f), v(0, 0, WRIST), .30f, .19f), PEARL, .1f);
    join(&o, ell(p, v(0, .12f, 1.7f), v(.40f, .36f, 1.2f)), PEARL, .2f); join(&o, ell(p, v(.05f, -.06f, 4.3f), v(.33f, .29f, 1.15f)), PEARL, .2f); join(&o, ell(p, v(0, .14f, 3.4f), v(.24f, .2f, .3f)), PEARL, .12f);
    // plumes along the back of the arm, longest at the elbow, laid back like a wing
    for (int r = 0; r < 3; r++) for (int i = 0; i < 9; i++) { float t = i / 8.f, zz = .7f + t * 5.5f + r * .22f, l = (.62f + .75f * expf(-powf((zz - 3.4f) / 1.1f, 2))) * (r == 1 ? 1.1f : .9f), a = (r - 1) * .75f + (hash(i * 3 + r) - .5f) * .2f; if (fabsf(z - zz + l * .4f) > l + .3f) continue;
      float R0 = zz < 3.3f ? .44f - .12f * zz / 3.3f : .32f - .11f * (zz - 3.3f) / 3.7f; V n = v(sinf(a), cosf(a), 0), b = add(mul(n, R0 * .72f), v(0, 0, zz)), e = add(b, add(mul(n, l * .52f), v(0, 0, -l * .95f))); join(&o, leaf(p, b, e, n, .17f, .035f), i % 2 ? PLUME : LILAC, .035f); }
  } else {
    static const float K[5] = {-.1f, 1.9f, 3.7f, 5.4f, 7.f};
    for (int i = 0; i < 4; i++) { float a = K[i], b = K[i + 1], l = b - a; V A = v(0, 0, a), B = v(0, 0, b);
      join(&o, cone(p, add(A, v(-.09f, 0, 0)), add(B, v(-.07f, 0, 0)), .16f, .11f), HIDE, .08f); join(&o, cone(p, add(A, v(.09f, .03f, 0)), add(B, v(.06f, .03f, 0)), .15f, .10f), HIDE, .08f);
      join(&o, ell(p, v(0, -.06f, a + l * .36f), v(.24f - i * .02f, .2f - i * .02f, l * .4f)), HIDE, .12f);
      // knuckles, each with its spurs
      if (i) { join(&o, ell(p, A, v(.30f - i * .02f, .28f - i * .02f, .27f)), HIDE, .12f); for (int s = -1; s < 2; s++) { V n = v(s * .75f, 1 - .35f * abs(s), 0), q = add(A, mul(n, .16f)); join(&o, cone(p, q, add(q, add(mul(n, s ? .32f : .52f), v(0, 0, -.34f))), .085f, .006f), BONE, .03f); } } }
    for (int i = 0; i < 15; i++) { float zz = .5f + i * .43f, a = (hash(i + 5) - .5f) * 2.2f; V n = v(sinf(a), cosf(a), 0), q = add(mul(n, .13f), v(0, 0, zz)); if (fabsf(z - zz) > .7f) continue; join(&o, cone(p, q, add(q, add(mul(n, .17f + .1f * hash(i)), v(0, 0, -.17f))), .05f, .004f), BONE, .02f); }
    if (o.d < .2f && o.m == HIDE) { float q = sinf(p.x * 9 + p.z * 5.1f) * sinf(p.y * 11 - p.z * 3.7f) * sinf(p.z * 7.3f + p.x * 6); o.d += fabsf(q) * .022f; if (fabsf(q) < .035f && hash(floorf(z * 1.7f)) > .45f) o.m = CRACK; }
  }
  hand(&o, sub(p, v(0, 0, WRIST)), k);
  return o;
}
// ---- heads: 3.6 of neck, then the head. piece 1 is the lower jaw
#define SKULL 3.6f
static R head(V p, int k, int piece) {
  R o = {9, k ? HIDE : PEARL, 9}; float ax = fabsf(p.x); V q = v(ax, p.y, p.z - SKULL);
  if (!k) {
    if (piece) { join(&o, cone(q, v(.12f, -.27f, .15f), v(.03f, -.30f, 1.36f), .12f, .065f), PEARL, .12f); join(&o, ell(q, v(0, -.33f, 1.0f), v(.17f, .08f, .5f)), PEARL, .1f); float t = ell(q, v(0, -.235f, 1.0f), v(.11f, .035f, .46f)); join(&o, t, GUM, .02f); return o; }
    join(&o, cone(p, v(0, 0, -.1f), v(0, .05f, 2.2f), .46f, .30f), PEARL, .1f); join(&o, cone(p, v(0, .05f, 2.2f), v(0, .02f, SKULL), .30f, .36f), PEARL, .1f);
    join(&o, ell(q, v(0, .07f, .18f), v(.44f, .43f, .56f)), PEARL, .18f); join(&o, cone(q, v(0, .03f, .45f), v(0, -.13f, 1.40f), .29f, .115f), PEARL, .24f); join(&o, ell(q, v(0, -.125f, 1.42f), v(.125f, .105f, .17f)), PEARL, .1f); join(&o, ell(q, v(.035f, -.075f, 1.545f), v(.07f, .045f, .055f)), LASH, .05f); join(&o, cone(q, v(0, -.10f, 1.575f), v(0, -.17f, 1.55f), .022f, .014f), LASH, .03f);
    join(&o, ell(q, v(.24f, -.08f, .3f), v(.2f, .2f, .34f)), PEARL, .14f);
    
    // closed eyes: a round lid, and lashes lying along its lower edge
    join(&o, ell(q, v(.31f, .13f, .5f), v(.13f, .17f, .22f)), PEARL, .05f);
    for (int i = 0; i < 11; i++) { float t = i / 10.f, a = -2.75f + t * 2.35f; V c = v(.405f - .05f * fabsf(t - .5f), .13f + sinf(a) * .125f, .5f - cosf(a) * .19f), e = add(c, v(.075f, -.10f, .06f * (t - .5f))); if (i) { float t0 = (i - 1) / 10.f, b = -2.75f + t0 * 2.35f; join(&o, cone(q, v(.405f - .05f * fabsf(t0 - .5f), .13f + sinf(b) * .125f, .5f - cosf(b) * .19f), c, .017f, .017f), LASH, 0); } if (i % 2) join(&o, cone(q, c, e, .014f, .003f), LASH, .01f); }
    // a moth's feelers in place of horns, combed on both sides
    { V last = v(.17f, .42f, .22f); for (int i = 1; i <= 8; i++) { float t = i / 8.f; V c = v(.17f + .62f * sinf(t * 1.7f), .42f + 1.05f * t - .35f * t * t, .22f - .95f * t * t + .15f * t); join(&o, cone(q, last, c, .05f * (1.15f - t), .05f * (1.05f - t) + .008f), HORN, .02f); V dv = nrm(sub(c, last)); if (i > 1) for (int s = -1; s < 2; s += 2) { float l = .4f * sinf(t * 2.7f) + .07f; V sd = nrm(v(s * dv.y, -s * dv.x, -.55f)); join(&o, leaf(q, c, add(c, mul(sd, l)), v(.25f, .3f, 1), .055f, .016f), LILAC, .012f); } last = c; } }
    // soft ears, and a ruff all round the throat
    join(&o, leaf(q, v(.33f, .22f, .02f), v(.98f, .30f, -.42f), v(.1f, 1, .3f), .22f, .05f), PLUME, .05f);
    for (int r = 0; r < 3; r++) for (int i = 0; i < 9; i++) { float a = (i + .5f * (r & 1)) / 9.f * 3.4f - .12f, zz = -.12f - r * .42f, l = .72f - r * .08f; V n = v(sinf(a), cosf(a), 0), b = add(mul(n, .26f), v(0, .05f, zz)), e = add(b, add(mul(n, l * .55f), v(0, 0, -l * .8f))); join(&o, leaf(q, b, e, n, .17f, .035f), (i + r) % 2 ? PLUME : LILAC, .03f); }
    return o;
  }
  // Dread. The mouth runs back past the eyes
  float grin = .10f + .20f * ss(.9f, -.05f, q.z);
  if (piece) {
    join(&o, cone(q, v(.36f, -.05f, -.02f), v(.24f, -.30f, .75f), .12f, .11f), HIDE, .1f); join(&o, cone(q, v(.24f, -.30f, .75f), v(.04f, -.34f, 1.38f), .11f, .10f), HIDE, .1f); join(&o, ell(q, v(0, -.36f, .72f), v(.26f, .06f, .6f)), HIDE, .08f); join(&o, ell(q, v(0, -.29f, .72f), v(.2f, .035f, .56f)), GUM, .02f);
    join(&o, cone(q, v(0, -.4f, 1.3f), v(0, -.62f, 1.5f), .08f, .008f), BONE, .05f);
    for (int i = 0; i < 9; i++) { float t = i / 8.f, zz = .06f + t * 1.32f, x = .365f - .33f * powf(t, 2.4f), y = -.05f - .22f * ss(0, .5f, t), l = .22f + .12f * hash(i + 2) + (i == 7 ? .14f : 0); join(&o, cone(q, v(x, y - .05f, zz), v(x * .97f, y + l, zz + .05f), .05f, .004f), TOOTH, .012f); }
    return o;
  }
  join(&o, cone(p, v(-.08f, 0, -.1f), v(-.05f, 0, SKULL), .22f, .16f), HIDE, .1f); join(&o, cone(p, v(.08f, .03f, -.1f), v(.05f, .03f, SKULL), .22f, .16f), HIDE, .1f);
  for (int i = 0; i < 9; i++) { float zz = .15f + i * .42f; join(&o, ell(p, v(0, .04f, zz), v(.25f, .24f, .13f)), HIDE, .1f); join(&o, cone(p, v(0, .22f, zz), v(0, .62f - .1f * hash(i), zz - .32f), .07f, .005f), BONE, .03f); }
  join(&o, ell(q, v(0, .16f, .12f), v(.40f, .33f, .58f)), HIDE, .16f); join(&o, cone(q, v(.06f, .15f, .4f), v(.03f, .02f, 1.38f), .27f, .115f), HIDE, .18f); join(&o, cone(q, v(.32f, .10f, .02f), v(.17f, .07f, .95f), .12f, .085f), HIDE, .1f);
  join(&o, cone(q, v(.13f, .35f, .62f), v(.35f, .36f, .22f), .075f, .09f), HIDE, .06f);
  // cut the roof of the mouth
  { float m = ell(q, v(0, -.16f, .6f), v(.36f + .03f, grin + .08f, .98f)); if (-m > o.d) { o.d = -m; o.m = GUM; } }
  for (int i = 0; i < 10; i++) { float t = i / 9.f, zz = .02f + t * 1.42f, x = .375f - .335f * powf(t, 2.6f), y = .10f - .06f * t, l = .24f + .13f * hash(i + 11) + (i == 8 ? .17f : i == 5 ? .08f : 0); join(&o, cone(q, v(x, y + .03f, zz), v(x * .96f, y - l, zz + .03f), .052f, .004f), TOOTH, .012f); }
  // three eyes a side, and one that is only on the left
  join(&o, ell(q, v(.265f, .275f, .55f), v(.075f, .05f, .105f)), EYE, 0); join(&o, ell(q, v(.335f, .22f, .32f), v(.055f, .04f, .07f)), EYE, 0); join(&o, ell(q, v(.18f, .235f, .80f), v(.045f, .032f, .06f)), EYE, 0); join(&o, len(sub(p, v(-.12f, .47f, SKULL + .36f))) - .045f, EYE, 0);
  // horns, bent at every joint
  { V a = v(.2f, .38f, .05f); for (int i = 0; i < 5; i++) { float t = i / 5.f; V b = add(a, v(.17f * (i % 2 ? -.35f : 1.2f), .27f - .03f * i, -.25f - .05f * i)); join(&o, cone(q, a, b, .1f * (1 - t) + .012f, .1f * (.78f - t) + .006f), BONE, .02f); if (i == 1 || i == 3) join(&o, cone(q, b, add(b, v(.24f, .12f, .1f)), .045f, .005f), BONE, .02f); a = b; } }
  if (o.d < .2f && o.m == HIDE) { float w = sinf(p.x * 9 + p.z * 5.1f) * sinf(p.y * 11 - p.z * 3.7f) * sinf(p.z * 7.3f + p.x * 6); o.d += fabsf(w) * .02f; if (fabsf(w) < .03f && p.z < SKULL) o.m = CRACK; }
  return o;
}
// ---- tails: 8 long
static R tail(V p, int k) {
  R o = {9, k ? HIDE : PEARL, 9}; float z = p.z;
  if (!k) {
    join(&o, cone(p, v(0, 0, -.1f), v(0, 0, 6.6f), .40f, .17f), PEARL, .1f);
    for (int i = 0; i < 46; i++) { float t = i / 45.f, zz = 1.1f + t * 5.5f, a = i * 2.39996f, l = .5f + 1.35f * ss(.35f, 1, t); if (z < zz - .3f || z > zz + l * 1.05f + .2f) continue; V n = v(sinf(a), cosf(a), 0), b = add(mul(n, .30f - .18f * t), v(0, 0, zz)), e = add(b, add(mul(n, l * (.16f + .22f * sinf(t * 3))), v(0, 0, l * .97f))); join(&o, leaf(p, b, e, n, .14f + .1f * t, .035f), i % 3 ? PLUME : LILAC, .03f); }
    return o;
  }
  for (int i = 0; i < 17; i++) { float t = i / 17.f, zz = i * .42f, r = .36f * (1 - .62f * t); if (fabsf(z - zz) > 1.1f) continue; join(&o, ell(p, v(0, 0, zz), v(r, r * .9f, .25f)), HIDE, .09f); join(&o, cone(p, v(0, r * .6f, zz), v(0, r * 1.5f + .22f, zz - .30f), .09f * (1.1f - t), .005f), BONE, .03f); for (int s = -1; s < 2; s += 2) join(&o, cone(p, v(s * r * .7f, 0, zz), v(s * (r + .22f), -.03f, zz - .22f), .06f * (1.1f - t), .005f), BONE, .03f); }
  join(&o, ell(p, v(0, 0, 6.95f), v(.2f, .16f, .3f)), HIDE, .1f); join(&o, leaf(p, v(0, 0, 6.75f), v(0, 0, 8.6f), v(0, 1, 0), .24f, .1f), BONE, .03f);
  for (int s = -1; s < 2; s += 2) join(&o, cone(p, v(s * .12f, 0, 7.05f), v(s * .46f, 0, 6.5f), .06f, .005f), BONE, .03f);
  return o;
}
// ---- the body they share. Feet at y 0, looking along +z. x > 0 is Dread's half
static void leg(R *o, V p, int k) {
  int m = k ? HIDE : PEARL; V h = v(.55f, 2.75f, -.35f), n = v(.78f, 1.75f, .45f), a = v(.80f, .78f, -.42f), f = v(.84f, .17f, .12f);
  join(o, cone(p, h, n, k ? .42f : .52f, k ? .24f : .3f), m, .25f); join(o, cone(p, n, a, k ? .2f : .28f, k ? .13f : .19f), m, .1f); join(o, cone(p, a, f, k ? .15f : .2f, .17f), m, .1f); join(o, ell(p, v(.82f, 1.35f, .02f), v(.22f, .42f, .26f)), m, .14f);
  for (int i = -1; i < 2; i++) { V t = v(.84f + i * .24f, .1f, .72f - .1f * i * i); join(o, cone(p, f, t, .16f, k ? .09f : .12f), m, .08f); if (k) join(o, cone(p, t, add(t, v(i * .06f, -.05f, .36f)), .085f, .006f), BONE, .02f); else join(o, ell(p, add(t, v(0, 0, .08f)), v(.13f, .11f, .2f)), LASH, .02f); }
  if (!k) for (int i = 0; i < 9; i++) { float A = i * .7f; V n = v(sinf(A), 0, cosf(A)), b = add(v(.81f, .72f, -.3f), mul(n, .12f)); join(o, leaf(p, b, add(b, add(mul(n, .30f), v(.02f, -.5f, .12f))), n, .15f, .035f), i % 2 ? PLUME : LILAC, .03f); }
  if (k) { join(o, cone(p, n, add(n, v(.08f, .22f, .42f)), .1f, .006f), BONE, .04f); join(o, cone(p, a, add(a, v(.05f, .15f, -.45f)), .09f, .006f), BONE, .04f); }
  else for (int i = 0; i < 6; i++) { V b = v(.74f + .14f * (i % 3 - 1), 2.45f - .22f * i, -.52f + .1f * i); join(o, leaf(p, b, add(b, v(.1f * (i % 3 - 1), -.62f, -.38f)), v(0, .3f, -1), .17f, .04f), i % 2 ? PLUME : LILAC, .03f); }
}
static R body(V p) {
  float wob = .05f * sinf(p.y * 5.5f) + .035f * sinf(p.y * 13 + p.z * 4); int k = p.x + wob > 0; R o = {9, PEARL, 9}; V q = v(fabsf(p.x), p.y, p.z);
  R b[2] = {{9, PEARL, 9}, {9, HIDE, 9}};
  for (int i = 0; i < 2; i++) { R *w = b + i; int m = i ? HIDE : PEARL;
    join(w, ell(q, v(0, 2.8f, -.34f), v(.70f, .5f, .5f)), m, .1f); join(w, ell(q, v(0, 3.5f, -.26f), v(i ? .46f : .56f, .85f, .44f)), m, .4f); join(w, ell(q, v(0, 4.5f, .05f), v(1.08f, .95f, .82f)), m, .5f); join(w, ell(q, v(0, 5.0f, -.35f), v(1.0f, .62f, .7f)), m, .5f); join(w, cone(q, v(.5f, 4.95f, .05f), v(1.18f, 5.0f, .18f), .5f, .4f), m, .4f); join(w, ell(q, v(.44f, 4.62f, .58f), v(.5f, .36f, .26f)), m, .35f); join(w, cone(q, v(.40f, 5.0f, .1f), v(.46f, 5.5f, .55f), .44f, .30f), m, .35f);
    if (i) { for (int r = 0; r < 6; r++) { float y = 4.55f - r * .27f, W = .95f - r * .07f; for (int s = 0; s < 6; s++) { float a = .15f + s * .42f, c = a + .42f; V A = v(sinf(a) * W, y + .16f * cosf(a) - .12f, .05f + cosf(a) * (.78f - r * .04f)), B = v(sinf(c) * W, y + .16f * cosf(c) - .12f, .05f + cosf(c) * (.78f - r * .04f)); join(w, cone(q, A, B, .06f, .06f), BONE, .05f); } }
      for (int r = 0; r < 9; r++) { float t = r / 8.f, y = 2.7f + t * 2.6f, z = -.62f - .35f * sinf(t * 3.1f); join(w, cone(q, v(.03f, y, z + .1f), v(.12f, y + .1f, z - .55f - .2f * hash(r)), .12f, .008f), BONE, .05f); } }
    else for (int r = 0; r < 5; r++) for (int s = 0; s < 7; s++) { float y = 5.25f - r * .5f, a = .1f + (s + .5f * (r & 1)) * .42f, W = r > 2 ? .62f : 1.05f; V n = v(sinf(a), .1f, -cosf(a)), A = v(sinf(a) * W, y, -.1f - cosf(a) * (.62f + (r > 2 ? -.05f : .05f))), B = add(A, add(mul(n, .30f), v(0, -.72f, 0))); join(w, leaf(q, A, B, n, .2f, .045f), (s + r) % 2 ? PLUME : LILAC, .03f); }
    leg(w, q, i);
    if (i && w->d < .25f && w->m == HIDE) { float f = sinf(p.x * 8 + p.z * 4.6f) * sinf(p.y * 7 - p.z * 3.7f) * sinf(p.z * 6.3f + p.x * 5); w->d += fabsf(f) * .045f; if (fabsf(f) < .012f && hash(floorf(p.y * 1.3f) + 3) > .4f) w->m = CRACK; } }
  // where they meet, one runs into the other, along a burning seam
  float t = ss(-.05f, .05f, p.x + wob); o.d = b[0].d * (1 - t) + b[1].d * t; o.m = b[k].m; o.md = o.d; float s = fabsf(p.x + wob); if (s < .028f && p.y > 2.3f) o.m = SEAM; 
  return o;
}
static R shape(int id, int piece, V p) { return id == 6 ? body(p) : id < 2 ? arm(p, id) : id < 4 ? head(p, id - 2, piece) : tail(p, id - 4); }
void grid(float *g, int nx, int ny, int nz, float x0, float y0, float z0, float c, int a, int b, int id, int piece) { for (int k = a; k < b; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) g[((long)k * ny + j) * nx + i] = shape(id, piece, v(x0 + i * c, y0 + j * c, z0 + k * c)).d; }
static V grad(int id, int pc, V p, float e) { return nrm(v(shape(id, pc, v(p.x + e, p.y, p.z)).d - shape(id, pc, v(p.x - e, p.y, p.z)).d, shape(id, pc, v(p.x, p.y + e, p.z)).d - shape(id, pc, v(p.x, p.y - e, p.z)).d, shape(id, pc, v(p.x, p.y, p.z + e)).d - shape(id, pc, v(p.x, p.y, p.z - e)).d)); }
// for each point: its slope, how deep in a crevice it lies, and its colour
void look(const float *p, int n, float *nn, float *ao, int *m, int id, int piece) {
  for (int i = 0; i < n; i++) { V a = v(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]), g = grad(id, piece, a, .008f); nn[i * 3] = g.x; nn[i * 3 + 1] = g.y; nn[i * 3 + 2] = g.z; m[i] = shape(id, piece, a).m;
    float s = 0, w = 0; for (int k = 1; k < 6; k++) { float h = .035f * k * k; float d = shape(id, piece, add(a, mul(g, h))).d; s += cl(d / h, 0, 1) / k; w += 1.f / k; } ao[i] = s / w; }
}
