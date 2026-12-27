// Buscador Meet-in-the-Middle en C++17 para Hipercubos 4D (16/16) y 5D (k/32) con Movimientos Fijos de Letras
//
// Compilación:
//   c++ -O3 -std=c++17 -pthread investigacion/rango-12-a-18-cifras/buscador_mitm_5d.cpp -o buscador_mitm_5d
//
// Modos de uso:
//   ./buscador_mitm_5d --verificar-semillas
//       Ejecuta la expansión exacta del núcleo estacionario en 6 bloques (< 10^18) sobre las semillas
//       4D estrictas representativas (14/16, 15/16 y 16/16) sin requerir archivos externos y reproduce
//       en menos de 1 segundo los tres récords estrictos 5/5 (26/32 en 6 bloques, 25/32 en 4 bloques
//       y 25/32 en 5 bloques).
//   ./buscador_mitm_5d --bolsas <ruta_bags_bin>
//       Ejecuta la factorización ortogonal H x L con sumadores Carry-Save (csa4, csa8, csa16) en caché L1
//       sobre un archivo binario de bolsas primas precribadas (< 10^12) para cosechar todas las semillas
//       4D estrictas (>= 14/16) y expandirlas hasta 8 bloques (< 3 * 10^23, cota determinista de
//       Sorenson y Webster 2015 para las 12 primeras bases primas 2..37).

#include <algorithm>
#include <array>
#include <atomic>
#include <chrono>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <map>
#include <mutex>
#include <set>
#include <string>
#include <thread>
#include <vector>

using namespace std;
using u64 = uint64_t;
using i64 = int64_t;
using u128 = __uint128_t;
using i128 = __int128_t;

static const u128 P1000[9] = {
    1ULL, 1000ULL, 1000000ULL, 1000000000ULL, 1000000000000ULL,
    1000000000000000ULL, 1000000000000000000ULL,
    (u128)1000000000000000000ULL * 1000ULL,
    (u128)1000000000000000000ULL * 1000000ULL
};
static const u128 LIMIT23 = (u128)300000ULL * 1000000000000000000ULL; // 3.0 * 10^23 < 2^78

static string fmt_u128(u128 x) {
    if (x == 0) return "0";
    string s;
    while (x > 0) { s.push_back(char('0' + (int)(x % 10))); x /= 10; }
    reverse(s.begin(), s.end());
    return s;
}
static int num_digits(u128 x) { int d = 0; while (x > 0) { d++; x /= 10; } return max(1, d); }
static int num_blocks_used(u128 x) { int b = 0; while (x > 0) { b++; x /= 1000; } return max(1, b); }

static inline u64 mulmod64(u64 a, u64 b, u64 m) { return (u64)((u128)a * b % m); }
static u64 powmod64(u64 a, u64 d, u64 n) {
    u64 r = 1; a %= n;
    while (d) { if (d & 1) r = mulmod64(r, a, n); a = mulmod64(a, a, n); d >>= 1; }
    return r;
}
static bool is_prime_u64(u64 n) {
    if (n < 2) return false;
    static const u64 sp[] = {2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97};
    for (u64 p : sp) { if (n == p) return true; if (n % p == 0) return false; }
    u64 d = n - 1; int s = __builtin_ctzll(d); d >>= s;
    static const u64 bases[] = {2, 325, 9375, 28178, 450775, 9780504, 1795265022};
    for (u64 a : bases) {
        if (a % n == 0) continue;
        u64 x = powmod64(a, d, n);
        if (x == 1 || x == n - 1) continue;
        bool comp = true;
        for (int r = 1; r < s; r++) { x = mulmod64(x, x, n); if (x == n - 1) { comp = false; break; } }
        if (comp) return false;
    }
    return true;
}

// Multiplicación modular exacta sin desbordamiento para a, b < m < 3 * 10^23 < 2^78
static inline u128 mulmod128(u128 a, u128 b, u128 m) {
    u64 b_lo = (u64)b & ((1ULL << 39) - 1);
    u64 b_hi = (u64)(b >> 39);
    u128 hi = ((a * b_hi) % m) << 39;
    u128 lo = (a * b_lo) % m;
    return (hi + lo) % m;
}
static u128 powmod128(u128 a, u128 d, u128 n) {
    u128 r = 1; a %= n;
    while (d > 0) { if (d & 1) r = mulmod128(r, a, n); a = mulmod128(a, a, n); d >>= 1; }
    return r;
}
// Prueba determinista de Sorenson y Webster (2015) con las 12 primeras bases primas para n < 3,1866 * 10^23
static bool is_prime_u128(u128 n) {
    if (n <= ~0ULL) return is_prime_u64((u64)n);
    static const u64 sp[] = {2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113};
    for (u64 p : sp) { if (n % p == 0) return false; }
    u128 d = n - 1; int s = 0;
    while ((d & 1) == 0) { d >>= 1; s++; }
    static const u64 bases12[] = {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37};
    for (u64 a : bases12) {
        u128 x = powmod128(a, d, n);
        if (x == 1 || x == n - 1) continue;
        bool comp = true;
        for (int r = 1; r < s; r++) { x = mulmod128(x, x, n); if (x == n - 1) { comp = false; break; } }
        if (comp) return false;
    }
    return true;
}

static u128 block_sig[1000];
static array<int8_t, 22> block_cnt[1000];
static map<array<int8_t, 4>, int> hvec_to_val;
static map<array<int8_t, 18>, int> lvec_to_val;

static void init_gematria() {
    for (int b = 0; b < 1000; b++) {
        array<int8_t, 22> c{};
        int h = b / 100, r = b % 100;
        if (h >= 4) { c[21] += h / 4; h %= 4; }
        if (h > 0) c[17 + h] += 1;
        if (r == 15) { c[8] += 1; c[5] += 1; }
        else if (r == 16) { c[8] += 1; c[6] += 1; }
        else {
            int t = r / 10, u = r % 10;
            if (t > 0) c[8 + t] += 1;
            if (u > 0) c[u - 1] += 1;
        }
        block_cnt[b] = c;
        u128 s = 0;
        for (int i = 0; i < 21; i++) s |= (u128(c[i]) << (3 * i));
        s |= (u128(c[21]) << 63);
        block_sig[b] = s;
    }
    for (int h = 0; h < 10; h++) {
        array<int8_t, 4> hv{};
        for (int i = 0; i < 4; i++) hv[i] = block_cnt[h * 100][18 + i];
        hvec_to_val[hv] = h * 100;
    }
    for (int r = 0; r < 100; r++) {
        array<int8_t, 18> lv{};
        for (int i = 0; i < 18; i++) lv[i] = block_cnt[r][i];
        lvec_to_val[lv] = r;
    }
}

struct BlockVec8 { int8_t cnt[8][22]; };
static BlockVec8 bvec8(u128 n) {
    BlockVec8 bv{};
    for (int j = 0; j < 8; j++) {
        int b = (int)(n % 1000); n /= 1000;
        for (int c = 0; c < 22; c++) bv.cnt[j][c] = block_cnt[b][c];
    }
    return bv;
}

using Cube4 = array<u64, 5>;

static int verify_strict_4d_score(u64 base, array<u64, 4> steps, int& out_stat_cnt) {
    sort(steps.begin(), steps.end());
    for (u64 s : steps) if (s == 0) return -1;
    set<u64> seen;
    BlockVec8 v[16];
    array<int, 22> ref_bag{};
    int pr = 0;
    for (int m = 0; m < 16; m++) {
        u64 val = base;
        for (int b = 0; b < 4; b++) if ((m >> b) & 1) val += steps[b];
        if (val == 0 || val >= 1000000000000ULL) return -1;
        if (!seen.insert(val).second) return -1;
        if (is_prime_u64(val)) pr++;
        v[m] = bvec8(val);
        array<int, 22> bag{};
        for (int j = 0; j < 8; j++)
            for (int c = 0; c < 22; c++) bag[c] += v[m].cnt[j][c];
        if (m == 0) ref_bag = bag;
        else if (bag != ref_bag) return -1;
    }
    for (int b = 0; b < 4; b++) {
        int bit = 1 << b;
        int8_t ref[8][22]{};
        bool has = false;
        for (int m = 0; m < 16; m++) {
            if (m & bit) continue;
            int8_t cur[8][22]{};
            bool nz = false;
            for (int j = 0; j < 8; j++)
                for (int c = 0; c < 22; c++) {
                    cur[j][c] = (int8_t)(v[m + bit].cnt[j][c] - v[m].cnt[j][c]);
                    if (cur[j][c]) nz = true;
                }
            if (!nz) return -1;
            if (!has) { memcpy(ref, cur, sizeof(cur)); has = true; }
            else if (memcmp(ref, cur, sizeof(cur)) != 0) return -1;
        }
    }
    out_stat_cnt = 0;
    for (int j = 0; j < 4; j++)
        for (int c = 0; c < 22; c++) {
            int8_t mn = v[0].cnt[j][c];
            for (int m = 1; m < 16; m++) mn = min(mn, v[m].cnt[j][c]);
            out_stat_cnt += mn;
        }
    return pr;
}

static int verify_strict_5d_u128(u128 base, array<u128, 5> steps, bool& is_unif, int& max_blks) {
    sort(steps.begin(), steps.end());
    for (u128 s : steps) if (s == 0) return -1;
    set<u128> seen;
    BlockVec8 v[32];
    array<int, 22> ref_bag{};
    int pr = 0;
    int d0 = num_digits(base);
    is_unif = true; max_blks = 1;
    for (int m = 0; m < 32; m++) {
        u128 val = base;
        for (int b = 0; b < 5; b++) if ((m >> b) & 1) val += steps[b];
        if (val == 0 || val >= LIMIT23) return -1;
        if (!seen.insert(val).second) return -1;
        if (num_digits(val) != d0) is_unif = false;
        max_blks = max(max_blks, num_blocks_used(val));
        if (is_prime_u128(val)) pr++;
        v[m] = bvec8(val);
        array<int, 22> bag{};
        for (int j = 0; j < 8; j++)
            for (int c = 0; c < 22; c++) bag[c] += v[m].cnt[j][c];
        if (m == 0) ref_bag = bag;
        else if (bag != ref_bag) return -1;
    }
    for (int b = 0; b < 5; b++) {
        int bit = 1 << b;
        int8_t ref[8][22]{};
        bool has = false;
        for (int m = 0; m < 32; m++) {
            if (m & bit) continue;
            int8_t cur[8][22]{};
            bool nz = false;
            for (int j = 0; j < 8; j++)
                for (int c = 0; c < 22; c++) {
                    cur[j][c] = (int8_t)(v[m + bit].cnt[j][c] - v[m].cnt[j][c]);
                    if (cur[j][c]) nz = true;
                }
            if (!nz) return -1;
            if (!has) { memcpy(ref, cur, sizeof(cur)); has = true; }
            else if (memcmp(ref, cur, sizeof(cur)) != 0) return -1;
        }
    }
    return pr;
}

// Sumadores Carry-Save (CSA) de 4, 8 y 16 entradas en paralelo sobre palabras de 64 bits
static inline void fa(u64 a, u64 b, u64 c, u64& s, u64& cy) { u64 x = a ^ b; s = x ^ c; cy = (a & b) | (c & x); }
static inline void ha(u64 a, u64 b, u64& s, u64& cy) { s = a ^ b; cy = a & b; }
static inline void csa4(u64 m0, u64 m1, u64 m2, u64 m3, u64& b0, u64& b1, u64& b2) {
    u64 s0, c0, c1; fa(m0, m1, m2, s0, c0); ha(s0, m3, b0, c1); ha(c0, c1, b1, b2);
}
static inline void csa8(const u64 m[8], u64& b0, u64& b1, u64& b2, u64& b3) {
    u64 s0, c0, s1, c1, s2, c2, cy1, w2_s, w2_c, cy2;
    fa(m[0], m[1], m[2], s0, c0); fa(m[3], m[4], m[5], s1, c1); ha(m[6], m[7], s2, c2);
    fa(s0, s1, s2, b0, cy1); fa(c0, c1, c2, w2_s, w2_c); ha(w2_s, cy1, b1, cy2); ha(w2_c, cy2, b2, b3);
}
static inline void csa16(const u64 m[16], u64& b0, u64& b1, u64& b2, u64& b3, u64& b4) {
    u64 s1_0,c1_0,s1_1,c1_1,s1_2,c1_2,s1_3,c1_3,s1_4,c1_4,s2_0,c2_0,s2_1,c2_1,cy1;
    fa(m[0],m[1],m[2],s1_0,c1_0); fa(m[3],m[4],m[5],s1_1,c1_1); fa(m[6],m[7],m[8],s1_2,c1_2);
    fa(m[9],m[10],m[11],s1_3,c1_3); fa(m[12],m[13],m[14],s1_4,c1_4);
    fa(s1_0,s1_1,s1_2,s2_0,c2_0); fa(s1_3,s1_4,m[15],s2_1,c2_1); ha(s2_0,s2_1,b0,cy1);
    u64 w2_s0,w2_c0,w2_s1,w2_c1,w2_s2,w2_c2,w2_c3,w4_s0,w4_c0,cy4;
    fa(c1_0,c1_1,c1_2,w2_s0,w2_c0); fa(c1_3,c1_4,c2_0,w2_s1,w2_c1); ha(c2_1,cy1,w2_s2,w2_c2);
    fa(w2_s0,w2_s1,w2_s2,b1,w2_c3); fa(w2_c0,w2_c1,w2_c2,w4_s0,w4_c0); ha(w4_s0,w2_c3,b2,cy4); ha(w4_c0,cy4,b3,b4);
}

struct Sub2D { uint16_t v[4]; u64 base, d1, d2; };
struct Sub3D { uint16_t v[8]; u64 base, d1, d2, d3; };
struct Sub4D { uint16_t v[16]; u64 base, d1, d2, d3, d4; };

struct ChannelGeom {
    vector<u64> vals;
    vector<Sub2D> c2;
    vector<Sub3D> c3;
    vector<Sub4D> c4;
    vector<vector<uint32_t>> sq_at_v0;
};

static ChannelGeom build_channel_geom4(const vector<u64>& sorted_vals) {
    ChannelGeom cg;
    cg.vals = sorted_vals;
    int n = (int)sorted_vals.size();
    cg.sq_at_v0.resize(n);
    if (n < 2) return cg;

    vector<BlockVec8> bv(n);
    for (int i = 0; i < n; i++) bv[i] = bvec8(sorted_vals[i]);

    struct RawEdge {
        u64 d, dv_hash;
        uint16_t u, v;
        bool operator<(const RawEdge& o) const {
            if (d != o.d) return d < o.d;
            if (dv_hash != o.dv_hash) return dv_hash < o.dv_hash;
            return u < o.u;
        }
    };
    vector<RawEdge> raw;
    raw.reserve((size_t)n * (n - 1) / 2);
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            u64 h = 14695981039346656037ULL;
            for (int b = 0; b < 4; b++)
                for (int c = 0; c < 22; c++) {
                    uint8_t byte = (uint8_t)(int8_t)(bv[j].cnt[b][c] - bv[i].cnt[b][c]);
                    h ^= byte; h *= 1099511628211ULL;
                }
            raw.push_back({sorted_vals[j] - sorted_vals[i], h, (uint16_t)i, (uint16_t)j});
        }
    }
    sort(raw.begin(), raw.end());

    struct Move { u64 d; uint16_t deg; vector<int16_t> to; };
    vector<Move> moves;
    vector<vector<int>> adj2(n);
    for (size_t i = 0, r = 0; i < raw.size(); i = r) {
        r = i + 1;
        while (r < raw.size() && raw[r].d == raw[i].d && raw[r].dv_hash == raw[i].dv_hash) r++;
        if (r - i < 2) continue;
        int m_id = (int)moves.size();
        Move mv{raw[i].d, (uint16_t)(r - i), vector<int16_t>(n, -1)};
        for (size_t k = i; k < r; k++) { mv.to[raw[k].u] = (int16_t)raw[k].v; adj2[raw[k].u].push_back(m_id); }
        moves.push_back(std::move(mv));
    }
    vector<RawEdge>().swap(raw);

    for (int i0 = 0; i0 < n; i0++) {
        const auto& out = adj2[i0];
        int deg = (int)out.size();
        for (int a_idx = 0; a_idx < deg; a_idx++) {
            const auto& ma = moves[out[a_idx]];
            int16_t i1 = ma.to[i0];
            for (int b_idx = a_idx + 1; b_idx < deg; b_idx++) {
                const auto& mb = moves[out[b_idx]];
                if (mb.d == ma.d) continue;
                int16_t i2 = mb.to[i0], i3 = ma.to[i2];
                if (i3 < 0 || mb.to[i1] != i3) continue;
                uint32_t sq_id = (uint32_t)cg.c2.size();
                cg.c2.push_back({{(uint16_t)i0, (uint16_t)i1, (uint16_t)i2, (uint16_t)i3}, sorted_vals[i0], ma.d, mb.d});
                cg.sq_at_v0[i0].push_back(sq_id);
                if (ma.deg < 4 || mb.deg < 4) continue;
                for (int c_idx = b_idx + 1; c_idx < deg; c_idx++) {
                    const auto& mc = moves[out[c_idx]];
                    if (mc.deg < 4 || mc.d == mb.d || mc.d == ma.d + mb.d) continue;
                    int16_t i4 = mc.to[i0], i5 = mc.to[i1], i6 = mc.to[i2], i7 = mc.to[i3];
                    if (i5 < 0 || i6 < 0 || i7 < 0) continue;
                    if (ma.to[i4] != i5 || mb.to[i4] != i6 || ma.to[i6] != i7 || mb.to[i5] != i7) continue;
                    cg.c3.push_back({{(uint16_t)i0,(uint16_t)i1,(uint16_t)i2,(uint16_t)i3,
                                      (uint16_t)i4,(uint16_t)i5,(uint16_t)i6,(uint16_t)i7},
                                     sorted_vals[i0], ma.d, mb.d, mc.d});
                    if (ma.deg < 8 || mb.deg < 8 || mc.deg < 8) continue;
                    for (int e_idx = c_idx + 1; e_idx < deg; e_idx++) {
                        const auto& me = moves[out[e_idx]];
                        if (me.deg < 8 || me.d == mc.d || me.d == ma.d + mc.d || me.d == mb.d + mc.d || me.d == ma.d + mb.d + mc.d) continue;
                        int16_t j0=me.to[i0],j1=me.to[i1],j2=me.to[i2],j3=me.to[i3],j4=me.to[i4],j5=me.to[i5],j6=me.to[i6],j7=me.to[i7];
                        if (j1<0||j2<0||j3<0||j4<0||j5<0||j6<0||j7<0) continue;
                        if (ma.to[j0]!=j1||mb.to[j0]!=j2||ma.to[j2]!=j3||mc.to[j0]!=j4||mc.to[j1]!=j5||mc.to[j2]!=j6||mc.to[j3]!=j7) continue;
                        uint16_t vs[16]={(uint16_t)i0,(uint16_t)i1,(uint16_t)i2,(uint16_t)i3,(uint16_t)i4,(uint16_t)i5,(uint16_t)i6,(uint16_t)i7,
                                         (uint16_t)j0,(uint16_t)j1,(uint16_t)j2,(uint16_t)j3,(uint16_t)j4,(uint16_t)j5,(uint16_t)j6,(uint16_t)j7};
                        bool uniq = true;
                        for (int p = 0; p < 16 && uniq; p++) for (int q = 0; q < p; q++) if (vs[p] == vs[q]) { uniq = false; break; }
                        if (!uniq) continue;
                        Sub4D s4{}; memcpy(s4.v, vs, sizeof(vs));
                        s4.base = sorted_vals[i0]; s4.d1 = ma.d; s4.d2 = mb.d; s4.d3 = mc.d; s4.d4 = me.d;
                        cg.c4.push_back(s4);
                    }
                }
            }
        }
    }
    return cg;
}

static void full_HL_of(u64 n0, bool pure_11d, vector<u64>& out_H, vector<u64>& out_L) {
    int blocks_H = pure_11d ? 3 : 4;
    u128 key = 0;
    { u64 tmp = n0; for (int j = 0; j < 4; j++) { key += block_sig[tmp % 1000]; tmp /= 1000; } }
    u64 p1000[4] = {1, 1000ULL, 1000000ULL, 1000000000ULL};

    array<int, 4> remH{};
    for (int i = 0; i < 3; i++) remH[i] = (int)((key >> (54 + 3 * i)) & 7);
    remH[3] = (int)((key >> 63) & 31);
    out_H.clear();
    auto dfsH = [&](auto& self, int blk, array<int,4> rem, u64 cur) -> void {
        if (blk == blocks_H) { if (!rem[0]&&!rem[1]&&!rem[2]&&!rem[3]) out_H.push_back(cur); return; }
        int left = blocks_H - blk;
        if (rem[0] + rem[1] + rem[2] > left || rem[3] > 2 * left) return;
        for (int d = 0; d < 10; d++) {
            int tk=(d%4==1), tr=(d%4==2), ts=(d%4==3), tt=d/4;
            if (tk<=rem[0] && tr<=rem[1] && ts<=rem[2] && tt<=rem[3])
                self(self, blk+1, {rem[0]-tk,rem[1]-tr,rem[2]-ts,rem[3]-tt}, cur + (u64)(d*100)*p1000[blk]);
        }
    };
    dfsH(dfsH, 0, remH, 0);
    sort(out_H.begin(), out_H.end());

    array<int, 18> remL{};
    int totL = 0;
    for (int i = 0; i < 18; i++) { remL[i] = (int)((key >> (3 * i)) & 7); totL += remL[i]; }
    vector<int> cand;
    for (int r = 0; r < 100; r++) {
        bool ok = true;
        for (int i = 0; i < 18; i++) if (block_cnt[r][i] > remL[i]) { ok = false; break; }
        if (ok) cand.push_back(r);
    }
    out_L.clear();
    auto dfsL = [&](auto& self, int blk, array<int,18> rem, int rem_tot, u64 cur) -> void {
        if (blk == 4) { if (rem_tot == 0) out_L.push_back(cur); return; }
        if (rem_tot > 2 * (4 - blk)) return;
        for (int r : cand) {
            if (blk == 0 && (r % 2 == 0 || r % 5 == 0)) continue;
            bool ok = true; int used = 0;
            for (int i = 0; i < 18; i++) { int c = block_cnt[r][i]; if (c > rem[i]) { ok = false; break; } used += c; }
            if (!ok) continue;
            array<int,18> nr = rem;
            for (int i = 0; i < 18; i++) nr[i] -= block_cnt[r][i];
            self(self, blk + 1, nr, rem_tot - used, cur + (u64)r * p1000[blk]);
        }
    };
    dfsL(dfsL, 0, remL, totL, 0);
    sort(out_L.begin(), out_L.end());
}

struct BestRecords {
    atomic<int> strict_4b{24};
    atomic<int> strict_5b{24};
    atomic<int> strict_6b{24};
    atomic<int> strict_8b{24};
    mutex mtx;

    void consider(u128 base, array<u128, 5> steps, const char* tag, double el) {
        sort(steps.begin(), steps.end());
        bool unif = false; int blks = 0;
        int sc = verify_strict_5d_u128(base, steps, unif, blks);
        if (sc < 25) return;

        bool hit = false;
        if (blks <= 4 && sc > strict_4b.load()) hit = true;
        if (blks <= 5 && sc > strict_5b.load()) hit = true;
        if (blks <= 6 && sc > strict_6b.load()) hit = true;
        if (sc > strict_8b.load()) hit = true;
        if (!hit) return;

        lock_guard<mutex> lk(mtx);
        bool prn = false;
        if (blks <= 4 && sc > strict_4b.load()) { strict_4b.store(sc); prn = true; }
        if (blks <= 5 && sc > strict_5b.load()) { strict_5b.store(sc); prn = true; }
        if (blks <= 6 && sc > strict_6b.load()) { strict_6b.store(sc); prn = true; }
        if (sc > strict_8b.load()) { strict_8b.store(sc); prn = true; }

        if (prn) {
            u128 vmax = base + steps[0] + steps[1] + steps[2] + steps[3] + steps[4];
            printf("STRICT_5D_RECORD [%s] score=%d/32 fixed=5/5 blocks=%d digits=%d..%d base=%s max=%s steps=[%s,%s,%s,%s,%s] (%.2fs)\n",
                   tag, sc, blks, num_digits(base), num_digits(vmax),
                   fmt_u128(base).c_str(), fmt_u128(vmax).c_str(),
                   fmt_u128(steps[0]).c_str(), fmt_u128(steps[1]).c_str(), fmt_u128(steps[2]).c_str(),
                   fmt_u128(steps[3]).c_str(), fmt_u128(steps[4]).c_str(), el);
            fflush(stdout);
        }
    }
};

struct SeedInfo {
    int p0, stat_cnt;
    Cube4 c;
    bool operator<(const SeedInfo& o) const {
        if (p0 != o.p0) return p0 > o.p0;
        if (stat_cnt != o.stat_cnt) return stat_cnt > o.stat_cnt;
        return c < o.c;
    }
};

static void expand_strict_blocks(const SeedInfo& item, int max_blocks, BestRecords& rec, atomic<u64>& total_strict_d5, double el) {
    const Cube4& sd = item.c;
    int p0 = item.p0;
    u128 lim_val = (max_blocks >= 8) ? LIMIT23 : P1000[max_blocks];
    u128 v[16];
    BlockVec8 bv[16];
    for (int m = 0; m < 16; m++) {
        u64 val = sd[0];
        for (int b = 0; b < 4; b++) if ((m >> b) & 1) val += sd[b + 1];
        v[m] = val;
        bv[m] = bvec8(val);
    }

    int8_t stat[8][22]{};
    for (int j = 0; j < max_blocks; j++)
        for (int c = 0; c < 22; c++) {
            int8_t mn = bv[0].cnt[j][c];
            for (int m = 1; m < 16; m++) mn = min(mn, bv[m].cnt[j][c]);
            stat[j][c] = mn;
        }

    array<int, 4> poolH{};
    for (int j = 0; j < max_blocks; j++)
        for (int i = 0; i < 4; i++) poolH[i] += stat[j][18 + i];

    int8_t baseH[16][8][4]{};
    u128 vh0 = 0;
    for (int m = 0; m < 16; m++)
        for (int j = 0; j < max_blocks; j++) {
            array<int8_t, 4> orig{};
            for (int i = 0; i < 4; i++) {
                orig[i] = bv[m].cnt[j][18 + i];
                baseH[m][j][i] = (int8_t)(orig[i] - stat[j][18 + i]);
            }
            if (m == 0) vh0 += (u128)hvec_to_val[orig] * P1000[j];
        }

    vector<i128> valid_dh;
    auto dfsH = [&](auto& self, int blk, array<int, 4> rem, u128 cur_h0) -> void {
        if (blk == max_blocks) {
            if (rem[0] || rem[1] || rem[2] || rem[3]) return;
            valid_dh.push_back((i128)cur_h0 - (i128)vh0);
            return;
        }
        int left = max_blocks - blk;
        if (rem[0] + rem[1] + rem[2] > left || rem[3] > 2 * left) return;
        for (int a3 = 0; a3 <= min(2, rem[3]); a3++) {
            for (int qrs = 0; qrs < 4; qrs++) {
                int a0 = (qrs == 1), a1 = (qrs == 2), a2 = (qrs == 3);
                if (a0 > rem[0] || a1 > rem[1] || a2 > rem[2]) continue;
                bool ok = true; int val_m0 = 0;
                for (int m = 0; m < 16; m++) {
                    array<int8_t, 4> tv = {
                        (int8_t)(baseH[m][blk][0] + a0), (int8_t)(baseH[m][blk][1] + a1),
                        (int8_t)(baseH[m][blk][2] + a2), (int8_t)(baseH[m][blk][3] + a3)
                    };
                    auto it = hvec_to_val.find(tv);
                    if (it == hvec_to_val.end() || (blk == 7 && it->second > 200)) { ok = false; break; }
                    if (m == 0) val_m0 = it->second;
                }
                if (!ok) continue;
                self(self, blk + 1, {rem[0]-a0, rem[1]-a1, rem[2]-a2, rem[3]-a3}, cur_h0 + (u128)val_m0 * P1000[blk]);
            }
        }
    };
    dfsH(dfsH, 0, poolH, 0);

    array<int, 18> poolL{};
    int tot_poolL = 0;
    for (int j = 0; j < max_blocks; j++)
        for (int i = 0; i < 18; i++) { poolL[i] += stat[j][i]; tot_poolL += stat[j][i]; }

    int8_t baseL[16][8][18]{};
    u128 vl0 = 0;
    for (int m = 0; m < 16; m++)
        for (int j = 0; j < max_blocks; j++) {
            array<int8_t, 18> orig{};
            for (int i = 0; i < 18; i++) {
                orig[i] = bv[m].cnt[j][i];
                baseL[m][j][i] = (int8_t)(orig[i] - stat[j][i]);
            }
            if (m == 0) vl0 += (u128)lvec_to_val[orig] * P1000[j];
        }

    struct AddL { array<int8_t, 18> add; int used; int val_m0; };
    vector<AddL> choicesL[8];
    {
        vector<array<int8_t, 18>> cand_adds;
        array<int8_t, 18> z{};
        cand_adds.push_back(z);
        for (int i = 0; i < 18; i++) if (poolL[i] >= 1) { auto a = z; a[i] = 1; cand_adds.push_back(a); }
        for (int i = 0; i < 18; i++) if (poolL[i] >= 1)
            for (int k = i; k < 18; k++) {
                if (i == k && poolL[i] < 2) continue;
                if (i != k && poolL[k] < 1) continue;
                auto a = z; a[i]++; a[k]++;
                cand_adds.push_back(a);
            }
        for (int blk = 0; blk < max_blocks; blk++) {
            for (const auto& ad : cand_adds) {
                bool ok = true; int vm0 = 0;
                for (int m = 0; m < 16; m++) {
                    array<int8_t, 18> tv{};
                    for (int i = 0; i < 18; i++) tv[i] = (int8_t)(baseL[m][blk][i] + ad[i]);
                    auto it = lvec_to_val.find(tv);
                    if (it == lvec_to_val.end()) { ok = false; break; }
                    int val = it->second;
                    if (blk == 0 && (val % 2 == 0 || val % 5 == 0)) { ok = false; break; }
                    if (m == 0) vm0 = val;
                }
                if (ok) {
                    int u = 0; for (int i = 0; i < 18; i++) u += ad[i];
                    choicesL[blk].push_back({ad, u, vm0});
                }
            }
        }
    }

    vector<i128> valid_dl;
    auto dfsL = [&](auto& self, int blk, array<int, 18> rem, int rem_tot, u128 cur_l0) -> void {
        if (blk == max_blocks) {
            if (rem_tot == 0) valid_dl.push_back((i128)cur_l0 - (i128)vl0);
            return;
        }
        if (rem_tot > 2 * (max_blocks - blk)) return;
        for (const auto& ch : choicesL[blk]) {
            if (ch.used > rem_tot) continue;
            bool ok = true;
            for (int i = 0; i < 18; i++) if (ch.add[i] > rem[i]) { ok = false; break; }
            if (!ok) continue;
            array<int, 18> nr = rem;
            for (int i = 0; i < 18; i++) nr[i] -= ch.add[i];
            self(self, blk + 1, nr, rem_tot - ch.used, cur_l0 + (u128)ch.val_m0 * P1000[blk]);
        }
    };
    dfsL(dfsL, 0, poolL, tot_poolL, 0);
    if (valid_dh.empty() || valid_dl.empty()) return;

    static constexpr int NP = 14;
    static constexpr int Q[NP] = {7, 11, 13, 17, 19, 23, 29, 31, 41, 43, 47, 53, 59, 61};
    uint16_t kill_tbl[NP][128]{};
    for (int qi = 0; qi < NP; qi++) {
        int q = Q[qi];
        int vr[16];
        for (int m = 0; m < 16; m++) vr[m] = (int)(v[m] % (u128)q);
        for (int r = 0; r < 2 * q; r++) {
            int rem = r % q;
            uint16_t mask = 0;
            for (int m = 0; m < 16; m++) if ((vr[m] + rem) % q == 0) mask |= (uint16_t)(1u << m);
            kill_tbl[qi][r] = mask;
        }
    }

    struct ModRow { uint8_t r[NP]; i128 d; };
    vector<ModRow> h_rows(valid_dh.size()), l_rows(valid_dl.size());
    for (size_t i = 0; i < valid_dh.size(); i++) {
        h_rows[i].d = valid_dh[i];
        for (int qi = 0; qi < NP; qi++) {
            int q = Q[qi]; int r = (int)(valid_dh[i] % (i128)q); if (r < 0) r += q;
            h_rows[i].r[qi] = (uint8_t)r;
        }
    }
    for (size_t j = 0; j < valid_dl.size(); j++) {
        l_rows[j].d = valid_dl[j];
        for (int qi = 0; qi < NP; qi++) {
            int q = Q[qi]; int r = (int)(valid_dl[j] % (i128)q); if (r < 0) r += q;
            l_rows[j].r[qi] = (uint8_t)r;
        }
    }

    u64 local_tested = 0;
    for (const auto& hr : h_rows) {
        for (const auto& lr : l_rows) {
            i128 d5 = hr.d + lr.d;
            if (d5 == 0) continue;
            i128 y0 = (i128)v[0] + d5, y15 = (i128)v[15] + d5;
            if (y0 <= 0 || (u128)y15 >= lim_val) continue;
            local_tested++;

            uint16_t dead = kill_tbl[0][hr.r[0] + lr.r[0]]
                          | kill_tbl[1][hr.r[1] + lr.r[1]]
                          | kill_tbl[2][hr.r[2] + lr.r[2]]
                          | kill_tbl[3][hr.r[3] + lr.r[3]]
                          | kill_tbl[4][hr.r[4] + lr.r[4]]
                          | kill_tbl[5][hr.r[5] + lr.r[5]]
                          | kill_tbl[6][hr.r[6] + lr.r[6]]
                          | kill_tbl[7][hr.r[7] + lr.r[7]]
                          | kill_tbl[8][hr.r[8] + lr.r[8]]
                          | kill_tbl[9][hr.r[9] + lr.r[9]]
                          | kill_tbl[10][hr.r[10] + lr.r[10]]
                          | kill_tbl[11][hr.r[11] + lr.r[11]]
                          | kill_tbl[12][hr.r[12] + lr.r[12]]
                          | kill_tbl[13][hr.r[13] + lr.r[13]];

            int max_poss = p0 + 16 - __builtin_popcount(dead);
            u128 top_v = max((u128)y15, v[15]);
            int bar = rec.strict_8b.load(memory_order_relaxed);
            if (top_v < P1000[4]) bar = min(bar, rec.strict_4b.load(memory_order_relaxed));
            else if (top_v < P1000[5]) bar = min(bar, rec.strict_5b.load(memory_order_relaxed));
            else if (top_v < P1000[6]) bar = min(bar, rec.strict_6b.load(memory_order_relaxed));
            if (max_poss <= bar) continue;

            bool disj = true;
            for (int m = 0; m < 16 && disj; m++) {
                u128 ym = (u128)((i128)v[m] + d5);
                for (int k = 0; k < 16; k++) if (ym == v[k]) { disj = false; break; }
            }
            if (!disj) continue;

            int misses = __builtin_popcount(dead);
            int max_miss = p0 + 15 - bar;
            for (int m = 0; m < 16; m++) {
                if ((dead >> m) & 1) continue;
                u128 ym = (u128)((i128)v[m] + d5);
                if (!is_prime_u128(ym)) {
                    if (++misses > max_miss) break;
                }
            }
            if (misses <= max_miss) {
                u128 nb = (d5 > 0) ? v[0] : (u128)((i128)v[0] + d5);
                u128 ad5 = (d5 > 0) ? (u128)d5 : (u128)(-d5);
                rec.consider(nb, {sd[1], sd[2], sd[3], sd[4], ad5}, p0 == 16 ? "SEED_16" : (p0 == 15 ? "SEED_15" : "SEED_14"), el);
            }
        }
    }
    total_strict_d5.fetch_add(local_tested, memory_order_relaxed);
}

int main(int argc, char** argv) {
    init_gematria();
    auto t0 = chrono::steady_clock::now();
    auto elapsed = [&]() { return chrono::duration<double>(chrono::steady_clock::now() - t0).count(); };

    if (argc >= 2 && string(argv[1]) == "--verificar-semillas") {
        // Semillas 4D estrictas (4/4 ejes fijos) de las que emergen los tres récords estrictos 5D
        const Cube4 demo_seeds[] = {
            {11023959677ULL, 40049959950ULL, 100199899800ULL, 399999600000ULL, 399999999600ULL}, // 14/16 -> 25/32 en 4 bloques
            {227706489533ULL, 29999970ULL, 1999998000ULL, 59999940000ULL, 199999800000ULL},      // 14/16 -> 25/32 en 5 bloques
            {21619742597ULL, 79999920ULL, 299999700ULL, 299999700000ULL, 399600000000ULL}        // 15/16 -> 26/32 en 6 bloques
        };
        BestRecords rec;
        atomic<u64> tot{0};
        for (const auto& c : demo_seeds) {
            int stc = 0;
            int sc = verify_strict_4d_score(c[0], {c[1], c[2], c[3], c[4]}, stc);
            expand_strict_blocks({sc, stc, c}, 6, rec, tot, elapsed());
        }
        fprintf(stderr, "[%.2fs] Reproducción rápida completada (%llu desplazamientos estrictos evaluados): 4b=%d/32, 5b=%d/32, 6b=%d/32\n",
                elapsed(), (unsigned long long)tot.load(), rec.strict_4b.load(), rec.strict_5b.load(), rec.strict_6b.load());
        return 0;
    }

    if (argc < 3 || string(argv[1]) != "--bolsas") {
        fprintf(stderr, "Uso:\n  %s --verificar-semillas\n  %s --bolsas <ruta_bags_bin>\n", argv[0], argv[0]);
        return 1;
    }

    unsigned nth = max(1u, thread::hardware_concurrency());
    FILE* fp = fopen(argv[2], "rb");
    if (!fp) { fprintf(stderr, "No se pudo abrir %s\n", argv[2]); return 1; }
    uint64_t num_bags = 0;
    if (fread(&num_bags, sizeof(uint64_t), 1, fp) != 1) return 1;
    vector<vector<u64>> bags(num_bags);
    for (size_t i = 0; i < num_bags; i++) {
        uint32_t sz = 0;
        if (fread(&sz, sizeof(uint32_t), 1, fp) != 1) break;
        bags[i].resize(sz);
        if (sz && fread(bags[i].data(), sizeof(u64), sz, fp) != sz) break;
    }
    fclose(fp);

    map<Cube4, pair<int, int>> seed_map;
    mutex seed_mtx;
    auto register_seed = [&](u64 base, array<u64, 4> st) {
        sort(st.begin(), st.end());
        int stc = 0;
        int sc = verify_strict_4d_score(base, st, stc);
        if (sc >= 14) {
            Cube4 c4 = {base, st[0], st[1], st[2], st[3]};
            lock_guard<mutex> lk(seed_mtx);
            seed_map[c4] = {sc, stc};
        }
    };

    map<pair<u128, bool>, int> h_id_map;
    map<u128, int> l_id_map;
    vector<pair<u64, bool>> h_reps;
    vector<u64> l_reps;
    vector<int> bag_hid(num_bags, -1), bag_lid(num_bags, -1);
    u128 mask_L = (u128(1) << 54) - 1;
    for (size_t i = 0; i < num_bags; i++) {
        if (bags[i].size() < 14) continue;
        u64 n0 = bags[i][0];
        bool pure11 = (i >= 6000);
        u128 k = 0;
        { u64 tmp = n0; for (int j = 0; j < 4; j++) { k += block_sig[tmp % 1000]; tmp /= 1000; } }
        u128 kl = k & mask_L, kh = k - kl;
        auto [ith, insh] = h_id_map.emplace(make_pair(kh, pure11), (int)h_reps.size());
        if (insh) h_reps.push_back({n0, pure11});
        bag_hid[i] = ith->second;
        auto [itl, insl] = l_id_map.emplace(kl, (int)l_reps.size());
        if (insl) l_reps.push_back(n0);
        bag_lid[i] = itl->second;
    }

    vector<ChannelGeom> H_geoms(h_reps.size()), L_geoms(l_reps.size());
    {
        atomic<size_t> nxt{0};
        vector<thread> pool;
        for (unsigned t = 0; t < nth; t++) {
            pool.emplace_back([&]() {
                vector<u64> tmpH, tmpL;
                while (true) {
                    size_t i = nxt.fetch_add(1);
                    if (i >= h_reps.size() + l_reps.size()) break;
                    if (i < h_reps.size()) {
                        full_HL_of(h_reps[i].first, h_reps[i].second, tmpH, tmpL);
                        H_geoms[i] = build_channel_geom4(tmpH);
                    } else {
                        size_t li = i - h_reps.size();
                        full_HL_of(l_reps[li], true, tmpH, tmpL);
                        L_geoms[li] = build_channel_geom4(tmpL);
                    }
                }
            });
        }
        for (auto& th : pool) th.join();
    }

    {
        atomic<size_t> next_bi{0};
        vector<thread> pool;
        for (unsigned t = 0; t < nth; t++) {
            pool.emplace_back([&]() {
                vector<u64> bits_L, bits_H;
                vector<uint16_t> cols8, cols7, cols6, cols_ge2;
                vector<uint8_t> col_sc;
                while (true) {
                    size_t bi = next_bi.fetch_add(1);
                    if (bi >= num_bags) break;
                    if (bag_hid[bi] < 0) continue;
                    const auto& HG = H_geoms[bag_hid[bi]];
                    const auto& LG = L_geoms[bag_lid[bi]];
                    int nH = (int)HG.vals.size(), nL = (int)LG.vals.size();
                    int wL = (nL + 63) / 64, wH = (nH + 63) / 64;
                    bits_L.assign((size_t)nH * wL, 0ULL);
                    bits_H.assign((size_t)nL * wH, 0ULL);
                    for (u64 p : bags[bi]) {
                        u64 x = p, hp = 0, lp = 0, pw = 1;
                        for (int j = 0; j < 4; j++) {
                            u64 b = x % 1000; x /= 1000;
                            hp += (b / 100) * 100ULL * pw;
                            lp += (b % 100) * pw;
                            pw *= 1000ULL;
                        }
                        int ih = (int)(lower_bound(HG.vals.begin(), HG.vals.end(), hp) - HG.vals.begin());
                        int il = (int)(lower_bound(LG.vals.begin(), LG.vals.end(), lp) - LG.vals.begin());
                        if (ih < nH && HG.vals[ih] == hp && il < nL && LG.vals[il] == lp) {
                            bits_L[(size_t)ih * wL + (il >> 6)] |= (1ULL << (il & 63));
                            bits_H[(size_t)il * wH + (ih >> 6)] |= (1ULL << (ih & 63));
                        }
                    }
                    for (const auto& s4 : HG.c4) {
                        for (int w = 0; w < wL; w++) {
                            u64 m[16]; for (int k = 0; k < 16; k++) m[k] = bits_L[(size_t)s4.v[k] * wL + w];
                            u64 b0,b1,b2,b3,b4; csa16(m, b0,b1,b2,b3,b4);
                            u64 cand = b4 | (b3 & b2 & b1);
                            while (cand) { int bit = __builtin_ctzll(cand); cand &= cand - 1; int il = (w<<6)+bit; if (il < nL) register_seed(s4.base + LG.vals[il], {s4.d1,s4.d2,s4.d3,s4.d4}); }
                        }
                    }
                    for (const auto& s4 : LG.c4) {
                        for (int w = 0; w < wH; w++) {
                            u64 m[16]; for (int k = 0; k < 16; k++) m[k] = bits_H[(size_t)s4.v[k] * wH + w];
                            u64 b0,b1,b2,b3,b4; csa16(m, b0,b1,b2,b3,b4);
                            u64 cand = b4 | (b3 & b2 & b1);
                            while (cand) { int bit = __builtin_ctzll(cand); cand &= cand - 1; int ih = (w<<6)+bit; if (ih < nH) register_seed(HG.vals[ih] + s4.base, {s4.d1,s4.d2,s4.d3,s4.d4}); }
                        }
                    }
                    for (const auto& s3 : HG.c3) {
                        cols8.clear(); cols7.clear(); cols6.clear();
                        for (int w = 0; w < wL; w++) {
                            u64 m[8]; for (int k = 0; k < 8; k++) m[k] = bits_L[(size_t)s3.v[k] * wL + w];
                            u64 b0,b1,b2,b3; csa8(m, b0,b1,b2,b3);
                            u64 m8 = b3, m7 = (~b3) & (b2 & b1 & b0), m6 = (~b3) & (b2 & b1 & (~b0));
                            while (m8) { int bit = __builtin_ctzll(m8); m8 &= m8-1; int il = (w<<6)+bit; if (il < nL) cols8.push_back((uint16_t)il); }
                            while (m7) { int bit = __builtin_ctzll(m7); m7 &= m7-1; int il = (w<<6)+bit; if (il < nL) cols7.push_back((uint16_t)il); }
                            while (m6) { int bit = __builtin_ctzll(m6); m6 &= m6-1; int il = (w<<6)+bit; if (il < nL) cols6.push_back((uint16_t)il); }
                        }
                        for (size_t a = 0; a < cols8.size(); a++) {
                            for (size_t b = a + 1; b < cols8.size(); b++) register_seed(s3.base + min(LG.vals[cols8[a]], LG.vals[cols8[b]]), {s3.d1,s3.d2,s3.d3, max(LG.vals[cols8[a]], LG.vals[cols8[b]]) - min(LG.vals[cols8[a]], LG.vals[cols8[b]])});
                            for (uint16_t c7 : cols7) register_seed(s3.base + min(LG.vals[cols8[a]], LG.vals[c7]), {s3.d1,s3.d2,s3.d3, max(LG.vals[cols8[a]], LG.vals[c7]) - min(LG.vals[cols8[a]], LG.vals[c7])});
                            for (uint16_t c6 : cols6) register_seed(s3.base + min(LG.vals[cols8[a]], LG.vals[c6]), {s3.d1,s3.d2,s3.d3, max(LG.vals[cols8[a]], LG.vals[c6]) - min(LG.vals[cols8[a]], LG.vals[c6])});
                        }
                        for (size_t a = 0; a < cols7.size(); a++)
                            for (size_t b = a + 1; b < cols7.size(); b++) register_seed(s3.base + min(LG.vals[cols7[a]], LG.vals[cols7[b]]), {s3.d1,s3.d2,s3.d3, max(LG.vals[cols7[a]], LG.vals[cols7[b]]) - min(LG.vals[cols7[a]], LG.vals[cols7[b]])});
                    }
                    col_sc.assign(nL, 0);
                    for (const auto& sqH : HG.c2) {
                        cols_ge2.clear(); int cnt4 = 0, cnt3 = 0;
                        for (int w = 0; w < wL; w++) {
                            u64 b0,b1,b2; csa4(bits_L[(size_t)sqH.v[0]*wL+w], bits_L[(size_t)sqH.v[1]*wL+w], bits_L[(size_t)sqH.v[2]*wL+w], bits_L[(size_t)sqH.v[3]*wL+w], b0,b1,b2);
                            u64 mge2 = b2 | b1;
                            while (mge2) { int bit = __builtin_ctzll(mge2); mge2 &= mge2-1; int il = (w<<6)+bit; if (il < nL) { uint8_t sc = (uint8_t)(((b0>>bit)&1)+2*((b1>>bit)&1)+4*((b2>>bit)&1)); col_sc[il] = sc; if (sc==4) cnt4++; else if (sc==3) cnt3++; cols_ge2.push_back((uint16_t)il); } }
                        }
                        if (cnt4 >= 2 && (cnt4 + cnt3) >= 3 && cols_ge2.size() >= 4) {
                            for (uint16_t v0 : cols_ge2) {
                                int s0 = col_sc[v0]; if (s0 + 12 < 14) continue;
                                for (uint32_t sq_id : LG.sq_at_v0[v0]) {
                                    const auto& sqL = LG.c2[sq_id];
                                    int s1 = col_sc[sqL.v[1]], s2 = col_sc[sqL.v[2]], s3 = col_sc[sqL.v[3]];
                                    if (s1 && s2 && s3 && s0 + s1 + s2 + s3 >= 14) register_seed(sqH.base + sqL.base, {sqH.d1,sqH.d2,sqL.d1,sqL.d2});
                                }
                            }
                        }
                        for (uint16_t il : cols_ge2) col_sc[il] = 0;
                    }
                }
            });
        }
        for (auto& th : pool) th.join();
    }

    vector<SeedInfo> seeds;
    for (const auto& kv : seed_map) seeds.push_back({kv.second.first, kv.second.second, kv.first});
    sort(seeds.begin(), seeds.end());
    if (seeds.size() > 14000) seeds.resize(14000);

    BestRecords rec;
    atomic<size_t> next_sd{0};
    atomic<u64> total_strict_d5{0};
    vector<thread> pool;
    for (unsigned th = 0; th < nth; th++) {
        pool.emplace_back([&]() {
            while (true) {
                size_t i = next_sd.fetch_add(1);
                if (i >= seeds.size()) break;
                expand_strict_blocks(seeds[i], 8, rec, total_strict_d5, elapsed());
            }
        });
    }
    for (auto& t : pool) t.join();
    fprintf(stderr, "[%.2fs] Búsqueda finalizada (%llu desplazamientos estrictos): 4b=%d/32, 5b=%d/32, 6b=%d/32, 8b=%d/32\n",
            elapsed(), (unsigned long long)total_strict_d5.load(),
            rec.strict_4b.load(), rec.strict_5b.load(), rec.strict_6b.load(), rec.strict_8b.load());
    return 0;
}
