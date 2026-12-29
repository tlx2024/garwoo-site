// 一间小房间的光：白墙、桌面、一盏蘑菇灯。各光源单独渲染，后期再按时间合成。
#include <math.h>
#include <pthread.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float x, y, z; } V;
static inline V v(float x, float y, float z) { V r = {x, y, z}; return r; }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float k) { return v(a.x * k, a.y * k, a.z * k); }
static inline V had(V a, V b) { return v(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline float len(V a) { return sqrtf(dot(a, a)); }
static inline V norm(V a) { return mul(a, 1.f / len(a)); }
static inline float clampf(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
typedef struct { uint64_t s; } R;
static inline float rnd(R *r) { r->s ^= r->s << 13; r->s ^= r->s >> 7; r->s ^= r->s << 17; return (r->s >> 40) * (1.f / 16777216.f); }

static int G; // 0 首屏构图 1 滚动场景构图 2 结尾 3 三台手机 4 夜班 5 和 0、3 同一机位，桌上没有屏幕
static int W, H, SPP, MODE; // 0 环境 1 晨光A 2 晨光B 3 夕照 4 台灯
static V SUN; static float SUNR;
#define WALL -4.0f
// ---- 叶影：树枝画在两张遮片上，按离墙远近自然虚化
#define M 2048
static uint8_t *mask[2]; static const float MX[2] = {-19.f, -27.f}, MS = 34.f; // 覆盖 y:0..34 z:-6..28
static float h1(float n) { float s = sinf(n * 127.1f) * 43758.5453f; return s - floorf(s); }
static void leaf(uint8_t *m, float z, float y, float a, float L, float w) {
  float c = cosf(a), s = sinf(a); int R0 = (int)(L * M / MS) + 2, cx = (int)((z + 6) * M / MS), cy = (int)(y * M / MS);
  for (int j = -R0; j <= R0; j++) for (int i = -R0; i <= R0; i++) {
    int X = cx + i, Y = cy + j; if (X < 0 || Y < 0 || X >= M || Y >= M) continue;
    float dx = i * MS / M, dy = j * MS / M, u = (dx * c + dy * s) / L, t = -dx * s + dy * c;
    if (u > 0 && u < 1 && fabsf(t) < w * powf(sinf(3.14159f * powf(u, .8f)), .9f)) m[Y * M + X] = 1;
  }
}
static void branch(uint8_t *m, float z, float y, float a, float L, float sway, int seed) {
  int n = (int)(L / .42f);
  for (int i = 0; i < n; i++) {
    float u = (float)i / n; a += (h1(seed * 7.3f + i) - .5f) * .22f - .018f + sway * .012f;
    for (int k = 0; k < 10; k++) { float q = k / 10.f * .42f; leaf(m, z + cosf(a) * q, y + sinf(a) * q, a, .1f, .035f * (1.3f - u)); }
    z += cosf(a) * .42f; y += sinf(a) * .42f;
    if (i > 1) for (int sd = -1; sd <= 1; sd += 2) {
      float r = h1(seed * 3.1f + i * 5.7f + sd), l = (.95f + .75f * r) * (1.15f - .45f * u);
      if (r > .12f) leaf(m, z, y, a + sd * (.65f + .5f * h1(seed + i * 9.1f + sd)) + sway * .07f * (h1(i + seed * 2.f) - .2f), l, l * .23f);
    }
    if (i > 3 && i % 5 == 0 && L > 4) branch(m, z, y, a + (i % 2 ? .6f : -.65f), L * .42f, sway, seed * 13 + i);
  }
}
static void leaves(float sway) {
  for (int k = 0; k < 2; k++) { mask[k] = calloc(M * M, 1); }
  if (MODE == 3) { branch(mask[0], 27, 13.5f, 3.3f, 13, sway, 5); branch(mask[0], 20, 17, 3.7f, 9, sway, 9); branch(mask[1], 27, 11, 2.9f, 12, sway, 21); return; }
  branch(mask[0], 26, 17.5f, 3.42f, 15, sway, 3); branch(mask[0], 26, 13.2f, 3.05f, 11, sway, 11); branch(mask[0], 14, 24.f, 3.95f, 11, sway, 17);
  branch(mask[1], 28, 22, 3.45f, 16, sway * 1.6f, 23); branch(mask[1], 24, 26, 4.f, 14, sway * 1.6f, 31); branch(mask[1], 28, 17, 3.1f, 12, sway * 1.6f, 41);
}
static float gobo(V p, V d) { // 沿太阳方向穿过左侧的窗
  if (d.x > -.05f) return 0;
  float t = (-15.f - p.x) / d.x; if (t < 0) return 0;
  V q = add(p, mul(d, t));
  float y0 = MODE == 3 ? 5.f : 8.5f, y1 = MODE == 3 ? 18.f : 25.f, z0 = 0.5f, z1 = 24.f;
  if (q.y < y0 || q.y > y1 || q.z < z0 || q.z > z1) return 0;
  float pz = (q.z - z0) / (z1 - z0) * 4.f, py = (q.y - y0) / (y1 - y0) * 3.f, fz = pz - floorf(pz), fy = py - floorf(py);
  float bz = .32f * 4 / (z1 - z0), by = .28f * 3 / (y1 - y0);
  if (fz < bz || fz > 1 - bz || fy < by || fy > 1 - by) return 0;
  for (int k = 0; k < 2; k++) { float s = (MX[k] - p.x) / d.x; V l = add(p, mul(d, s)); int X = (int)((l.z + 6) * M / MS), Y = (int)(l.y * M / MS); if (X >= 0 && Y >= 0 && X < M && Y < M && mask[k][Y * M + X]) return 0; }
  return 1;
}
// ---- 物件：台灯、杯子、两本书
static float smin(float a, float b, float k) { float h = clampf(.5f + .5f * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); }
static float rbox(V p, V b, float r) { V q = v(fabsf(p.x) - b.x + r, fabsf(p.y) - b.y + r, fabsf(p.z) - b.z + r); V m = v(fmaxf(q.x, 0), fmaxf(q.y, 0), fmaxf(q.z, 0)); return len(m) + fminf(fmaxf(q.x, fmaxf(q.y, q.z)), 0) - r; }
static float cyl(V p, float r, float h, float e) { float a = sqrtf(p.x * p.x + p.z * p.z) - r + e, b = fabsf(p.y) - h + e; return fminf(fmaxf(a, b), 0) + sqrtf(fmaxf(a, 0) * fmaxf(a, 0) + fmaxf(b, 0) * fmaxf(b, 0)) - e; }
#define LX (G == 2 ? 4.3f : G == 1 || G == 4 ? 7.55f : 6.75f)
#define LY 3.15f
#define LZ -1.9f
#define LR 1.32f
static float dome(V p) { V q = sub(p, v(LX, LY, LZ)); q.y *= 1.12f; float s = len(q) - LR, cut = -.12f - q.y; float k = .12f, h = clampf(.5f - .5f * (cut - s) / k, 0, 1); return (cut + (s - cut) * h + k * h * (1 - h)) * .88f; }
static float stem(V p) { V q = sub(p, v(LX, 0, LZ)); float y = clampf(q.y, 0, LY), r = .26f + .62f * expf(-y * 2.6f) + .05f * y; float a = sqrtf(q.x * q.x + q.z * q.z) - r; return fmaxf(a * .72f, q.y - LY); }
#define MUGX (G == 4 ? -2.1f : G == 2 ? -2.25f : G == 1 ? -1.55f : 6.45f)
static float mug(V p) { V q = sub(p, v(MUGX, .52f, 1.5f)); float o = cyl(q, .5f, .52f, .1f), in = cyl(sub(q, v(0, .16f, 0)), .42f, .52f, .08f); float c = fmaxf(o, -in); V h = sub(q, v(MUGX < 0 ? -.52f : .52f, .0f, .12f)); float a = sqrtf(h.x * h.x + h.y * h.y) - .27f; float t = sqrtf(a * a + h.z * h.z) - .07f; return fminf(c, fmaxf(t, -(sqrtf(q.x*q.x+q.z*q.z) - .46f))); }
static float bookA(V p) { V q = sub(p, v(8.95f, .2f, .3f)); float c = cosf(.2f), s = sinf(.2f); return rbox(v(c * q.x + s * q.z, q.y, -s * q.x + c * q.z), v(1.25f, .2f, .9f), .05f); }
static float bookB(V p) { V q = sub(p, v(9.0f, .56f, .25f)); float c = cosf(-.12f), s = sinf(-.12f); return rbox(v(c * q.x + s * q.z, q.y, -s * q.x + c * q.z), v(1.1f, .16f, .8f), .05f); }
#define GX (G == 5 ? 3.1f : G == 3 ? -7.1f : G == 2 ? 0.f : G ? -4.55f : 3.75f)
#define GZ (G ? 1.6f : 0.f)
#define GY (G ? 0.f : 7.2f)
#define GS (G ? 1.f : .6f)
static float guide(V p) { p = v(GX + (p.x - GX) / GS, (p.y - GY) / GS, GZ + (p.z - GZ) / GS); V q = sub(p, v(GX, 1.12f, GZ)); V k = v(q.x / 1.02f, q.y / .92f, q.z / .74f); float a = (len(k) - 1) * .72f; V f = sub(p, v(GX - .36f, .3f, GZ)), g = sub(p, v(GX + .36f, .3f, GZ)); f.y *= .95f; g.y *= .95f; return GS * fminf(a, fminf(len(f), len(g)) - .31f); }
static float map(V p, int *id) {
  float d = dome(p), e; *id = 3; if ((e = stem(p)) < d) d = e, *id = 4; if ((e = mug(p)) < d) d = e, *id = 5; if ((e = bookA(p)) < d) d = e, *id = 6; if ((e = bookB(p)) < d) d = e, *id = 7; return d;
}
static V BB[4][2];
static void boxes(void) { float mx = MUGX; V b[4][2] = {{{LX - 1.5f, -.01f, -3.4f}, {LX + 1.5f, 4.5f, -.4f}}, {{mx - .95f, -.01f, .8f}, {mx + .95f, 1.1f, 2.2f}}, {{7.4f, -.01f, -1.1f}, {10.6f, .8f, 1.7f}}, {{GX - 1.1f, GY - .01f, GZ - .9f}, {GX + 1.1f, GY + 2.1f, GZ + .9f}}}; memcpy(BB, b, sizeof b); }
static int slab(V o, V d, V a, V b, float *t0, float *t1) {
  float lo = 0, hi = 1e9f; const float *O = &o.x, *D = &d.x, *A = &a.x, *B = &b.x;
  for (int i = 0; i < 3; i++) { float k = 1.f / (fabsf(D[i]) < 1e-7f ? 1e-7f : D[i]), p = (A[i] - O[i]) * k, q = (B[i] - O[i]) * k; if (p > q) { float t = p; p = q; q = t; } if (p > lo) lo = p; if (q < hi) hi = q; if (lo > hi) return 0; }
  *t0 = lo; *t1 = hi; return 1;
}
// 立在桌上的窗口：左、右、高、圆角
static const float SLAB[6][3][4] = {{{-5.6f, 5.6f, 7.2f, .13f}}, {{-.4f, 6.2f, 6.1f, .13f}}, {{0}}, {{-5.1f, -2.3f, 5.7f, .45f}, {-1.4f, 1.4f, 5.7f, .45f}, {2.3f, 5.1f, 5.7f, .45f}}, {{-1.f, 6.2f, 5.74f, .13f}}, {{0}}};
static const int SLABS[6] = {1, 1, 0, 3, 1, 0};
static __thread int CAM;
static int hit(V o, V d, float max, float *T, int *ID, V *N, int shadow) {
  float best = max; int id = 0; V n = {0, 0, 0}; float t0, t1;
  if (d.z < 0) { float t = (WALL - o.z) / d.z; if (t > 1e-3f && t < best && o.y + d.y * t > -.01f) best = t, id = 1, n = v(0, 0, 1); }
  if (d.y < 0) { float t = -o.y / d.y; if (t > 1e-3f && t < best) best = t, id = 2, n = v(0, 1, 0); }
  if (shadow && id) return 1;
  for (int k = 0; k < SLABS[G]; k++) {
    float l = SLAB[G][k][0], e = SLAB[G][k][1], h = SLAB[G][k][2], c = SLAB[G][k][3];
    if (!slab(o, d, v(l + .012f, .02f, -.05f), v(e - .012f, h - .012f, .05f), &t0, &t1) || t0 <= 1e-3f || t0 >= best) continue;
    V p = add(o, mul(d, t0)); float cx = fmaxf(fmaxf(l + c - p.x, p.x - e + c), 0), cy = fmaxf(fmaxf(c - p.y, p.y - h + c), 0);
    if (cx * cx + cy * cy > (c - .01f) * (c - .01f)) continue;
    best = t0; id = 8; n = fabsf(p.z) > .0499f ? v(0, 0, p.z > 0 ? 1 : -1) : p.x > e - .013f ? v(1, 0, 0) : p.x < l + .013f ? v(-1, 0, 0) : v(0, p.y > 1 ? 1 : -1, 0); if (shadow) return 1;
  }
  for (int k = 0; k < (CAM ? 3 : 4); k++) if (slab(o, d, BB[k][0], BB[k][1], &t0, &t1) && t0 < best) {
    float t = fmaxf(t0, 2e-3f), end = fminf(t1, best); int m;
    for (int i = 0; i < 90 && t < end; i++) { V p = add(o, mul(d, t)); float e = k == 3 ? (m = 9, guide(p)) : map(p, &m); if (e < 6e-4f) { best = t; id = m; const float h = 1e-3f; int z; if (k == 3) n = norm(v(guide(v(p.x + h, p.y, p.z)) - guide(v(p.x - h, p.y, p.z)), guide(v(p.x, p.y + h, p.z)) - guide(v(p.x, p.y - h, p.z)), guide(v(p.x, p.y, p.z + h)) - guide(v(p.x, p.y, p.z - h)))); else n = norm(v(map(v(p.x + h, p.y, p.z), &z) - map(v(p.x - h, p.y, p.z), &z), map(v(p.x, p.y + h, p.z), &z) - map(v(p.x, p.y - h, p.z), &z), map(v(p.x, p.y, p.z + h), &z) - map(v(p.x, p.y, p.z - h), &z))); if (shadow) return 1; break; } t += e * .95f; }
  }
  if (!id) return 0; *T = best; *ID = id; *N = n; return 1;
}
static float vn(float x, float y) { float i = floorf(x), j = floorf(y), a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); 
#define HH(p, q) h1((p) + (q) * 57.31f)
  return (HH(i, j) * (1 - a) + HH(i + 1, j) * a) * (1 - b) + (HH(i, j + 1) * (1 - a) + HH(i + 1, j + 1) * a) * b; }
static float plaster(float x, float y) { return vn(x * 1.3f, y * 1.1f) * .5f + vn(x * 5.1f, y * 4.3f + 9) * .16f + vn(x * 17.f, y * 15.f) * .035f; }
static V cosdir(V n, R *r) { float a = 6.28318f * rnd(r), z = 2 * rnd(r) - 1, k = sqrtf(1 - z * z); return norm(add(n, v(k * cosf(a) * .999f, k * sinf(a) * .999f, z * .999f))); }
static V sky(V d) { if (MODE != 0) return v(0, 0, 0); float l = clampf(-d.x * .5f + .5f, 0, 1), u = clampf(d.y * .5f + .5f, 0, 1); float k = .55f + .75f * l * l + .25f * u; return v(k, k, k); }
static V albedo(int id, V p) {
  switch (id) { case 1: return v(.86f, .85f, .885f); case 2: return v(.88f, .865f, .875f); case 3: return v(.93f, .92f, .91f); case 4: return v(.9f, .89f, .9f);
    case 5: return v(1.f, .70f, .20f); case 6: { V q = sub(p, v(8.95f, .2f, .3f)); float c = cosf(.2f), s = sinf(.2f), x = c * q.x + s * q.z, z = -s * q.x + c * q.z; return fabsf(q.y) < .15f && x < -1.2f ? v(.93f, .91f, .87f) : v(.08f, .2f, .78f); }
    case 7: { V q = sub(p, v(9.f, .56f, .25f)); float c = cosf(-.12f), s = sinf(-.12f), x = c * q.x + s * q.z, z = -s * q.x + c * q.z; return fabsf(q.y) < .115f && x < -1.05f ? v(.95f, .93f, .89f) : v(.95f, .82f, .55f); } }
  if (id == 9) return v(.05f, .22f, .85f);
  return v(.92f, .92f, .93f);
}
static V trace(V o, V d, R *r, int *pid) {
  V L = {0, 0, 0}, T = {1, 1, 1}; int spec = 1;
  for (int b = 0; b < 5; b++) {
    float t; int id; V n;
    CAM = b == 0; int got = hit(o, d, 1e9f, &t, &id, &n, 0); CAM = 0;
    if (b == 0) *pid = got ? id : 0;
    if (!got) { L = add(L, had(T, sky(d))); break; }
    V p = add(o, mul(d, t));
    if (id == 3 && MODE == 4) { if (spec) { float e = .42f + .58f * clampf(dot(n, mul(d, -1)), 0, 1); L = add(L, mul(T, 2.1f * e)); } break; }
    if (id == 1) { const float h = .012f; float c = plaster(p.x, p.y); n = norm(v(-(plaster(p.x + h, p.y) - c) / h * .045f, -(plaster(p.x, p.y + h) - c) / h * .045f, 1)); }
    if (dot(n, d) > 0) n = mul(n, -1);
    V o2 = add(p, mul(n, 2e-3f));
    // 桌面与陶瓷有一层很薄的反光
    float f0 = id == 1 ? 0 : id == 2 ? .035f : .04f, rough = id == 2 ? .2f : .1f; int sp = 0;
    if (f0 > 0 && b < 3) { float c = 1 - clampf(-dot(n, d), 0, 1), F = f0 + (1 - f0) * c * c * c * c * c * (id == 2 ? .55f : 1.f); if (rnd(r) < F) { V m = norm(add(n, mul(cosdir(n, r), rough))); d = sub(d, mul(m, 2 * dot(d, m))); if (dot(d, n) <= 0) break; o = o2; spec = 1; sp = 1; } }
    if (sp) continue;
    T = had(T, albedo(id, p)); spec = 0;
    if (MODE >= 1 && MODE <= 3) { float a = 6.28318f * rnd(r), k = SUNR * sqrtf(rnd(r)); V u = norm(cross(SUN, v(0, 1, 0))), w = cross(u, SUN), s = norm(add(SUN, add(mul(u, cosf(a) * k), mul(w, sinf(a) * k)))); float c = dot(n, s); if (c > 0 && gobo(p, s) > 0) { float q; int z; V m; if (!hit(o2, s, 1e9f, &q, &z, &m, 1)) L = add(L, mul(T, c * 1.6f)); } }
    if (MODE == 4) { V c = v(LX, LY + .3f, LZ), w = sub(c, p); float D2 = dot(w, w), R2 = LR * LR; if (p.y < LY && (p.x - LX) * (p.x - LX) + (p.z - LZ) * (p.z - LZ) < R2) spec = 1; else if (D2 > R2 * 1.02f) { float cm = sqrtf(1 - R2 / D2), ct = 1 - rnd(r) * (1 - cm), st = sqrtf(1 - ct * ct), ph = 6.28318f * rnd(r); w = norm(w); V u = norm(cross(w, fabsf(w.y) < .9f ? v(0, 1, 0) : v(1, 0, 0))), q = cross(u, w), s = norm(add(mul(w, ct), add(mul(u, cosf(ph) * st), mul(q, sinf(ph) * st)))); float c2 = dot(n, s), t2; int i2; V n2; if (c2 > 0 && hit(o2, s, 1e9f, &t2, &i2, &n2, 0) && i2 == 3) L = add(L, mul(T, c2 * 2 * (1 - cm) * 3.2f)); } }
    if (b >= 2) { float q = fmaxf(T.x, fmaxf(T.y, T.z)); if (rnd(r) > q) break; T = mul(T, 1 / q); }
    d = cosdir(n, r); o = o2;
  }
  return L;
}
static float *img, *var; static uint8_t *ids; static int row;
#define YT 13.5f
#define YB -2.3f
static pthread_mutex_t mu = PTHREAD_MUTEX_INITIALIZER;
static float lum(const float *c) { return .3f * c[0] + .5f * c[1] + .2f * c[2]; }
static void *work(void *_) {
  for (;;) { pthread_mutex_lock(&mu); int j = row++; pthread_mutex_unlock(&mu); if (j >= H) return 0;
    R r = {0x9E3779B97F4A7C15ull * (j + 1) + 77};
    for (int k = 0; k < 9; k++) rnd(&r);
    int g = (int)ceilf(sqrtf(SPP));
    for (int i = 0; i < W; i++) { V s = {0, 0, 0}; double l1 = 0, l2 = 0; int cnt[10] = {0};
      for (int k = 0; k < SPP; k++) { float x = -12.8f + (i + (k % g + rnd(&r)) / g) / W * 25.6f, y = YT - (j + (k / g + rnd(&r)) / g) / H * (YT - YB); V e = v(0, 5.6f, 34); int id = 0; V c = trace(e, norm(sub(v(x, y, 0), e)), &r, &id); cnt[id]++; float m = fmaxf(c.x, fmaxf(c.y, c.z)); if (m > 3.f) c = mul(c, 3.f / m); s = add(s, c); double q = .3 * c.x + .5 * c.y + .2 * c.z; l1 += q; l2 += q * q; }
      float *o = img + 3 * (j * W + i); o[0] = s.x / SPP; o[1] = s.y / SPP; o[2] = s.z / SPP; l1 /= SPP; l2 /= SPP; var[j * W + i] = fmaxf(0, l2 - l1 * l1) / SPP; int b = 0; for (int k = 1; k < 10; k++) if (cnt[k] > cnt[b]) b = k; ids[j * W + i] = cnt[b] == SPP ? b : 20 + b; } }
}
// 降噪：按每点自己的噪声大小决定磨平多少，真正的影子边界不动
static float *tmp, *tv; static int STEP;
static void *smooth(void *_) {
  static const float K[3] = {.375f, .25f, .0625f};
  for (;;) { pthread_mutex_lock(&mu); int j = row++; pthread_mutex_unlock(&mu); if (j >= H) return 0;
    for (int i = 0; i < W; i++) { int p = j * W + i; if (ids[p] >= 20) { memcpy(tmp + 3 * p, img + 3 * p, 12); tv[p] = var[p]; continue; }
      float sv = 0, sw0 = 0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { int X = i + x, Y = j + y; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; sv += var[Y * W + X]; sw0++; } sv /= sw0;
      float l = lum(img + 3 * p), sw = 0, s[3] = {0}, vv = 0;
      for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { int X = i + x * STEP, Y = j + y * STEP; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; int q = Y * W + X; if (ids[q] != ids[p]) continue; float d = lum(img + 3 * q) - l, w = K[abs(x)] * K[abs(y)] * expf(-d * d / (9.f * sv + 1e-7f)); sw += w; vv += w * w * var[q]; for (int c = 0; c < 3; c++) s[c] += w * img[3 * q + c]; }
      for (int c = 0; c < 3; c++) tmp[3 * p + c] = s[c] / sw; tv[p] = vv / (sw * sw); } }
}
static void run(void *(*f)(void *), int n) { row = 0; pthread_t t[8]; for (int i = 0; i < n; i++) pthread_create(t + i, 0, f, 0); for (int i = 0; i < n; i++) pthread_join(t[i], 0); }
int main(int c, char **a) { // room <构图> <光源> <宽> <每点采样> <输出> [线程]
  G = atoi(a[1]); MODE = atoi(a[2]); W = atoi(a[3]); H = (int)(W * (YT - YB) / 25.6f); SPP = atoi(a[4]); int n = c > 6 ? atoi(a[6]) : 3; boxes();
  SUN = MODE == 3 ? norm(v(-.80f, .30f, .62f)) : norm(v(-.66f, .50f, .56f)); SUNR = MODE == 3 ? .016f : .011f;
  leaves(MODE == 2 ? 1.f : 0.f); img = malloc(12 * W * H); tmp = malloc(12 * W * H); var = malloc(4 * W * H); tv = malloc(4 * W * H); ids = malloc(W * H);
  run(work, n);
  for (STEP = 1; STEP <= 16; STEP *= 2) { run(smooth, n); float *t = img; img = tmp; tmp = t; t = var; var = tv; tv = t; }
  FILE *f = fopen(a[5], "wb"); fwrite(&W, 4, 1, f); fwrite(&H, 4, 1, f); fwrite(img, 4, 3 * W * H, f); fclose(f); return 0;
}
