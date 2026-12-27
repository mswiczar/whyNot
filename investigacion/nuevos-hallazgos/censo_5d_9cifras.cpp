#define ONLY_NEAR
#include "../hipercubos/reproduccion/buscar16.cpp"
#include <thread>
#include <mutex>
#include <atomic>

using Cube5 = array<int, 6>; // base, step1..step5

// Check strict fixed per-block letter movement along all 5 axes!
struct BlockVec {
    int cnt[3][22]; // 3 blocks (0=millions,1=thousands,2=units), 22 classical letters
};

static BlockVec block_vec_of(int n) {
    BlockVec bv{};
    int blks[3] = {n / 1000000, (n / 1000) % 1000, n % 1000};
    for (int j = 0; j < 3; j++) {
        int b = blks[j];
        int h = b / 100, r = b % 100;
        // letters: 0..8 = 1..9, 9..17 = 10..90, 18=100, 19=200, 20=300, 21=400
        if (h >= 4) { bv.cnt[j][21] += h / 4; h %= 4; }
        if (h > 0) bv.cnt[j][17 + h] += 1;
        if (r == 15) { bv.cnt[j][8] += 1; bv.cnt[j][5] += 1; }
        else if (r == 16) { bv.cnt[j][8] += 1; bv.cnt[j][6] += 1; }
        else {
            int t = r / 10, u = r % 10;
            if (t > 0) bv.cnt[j][8 + t] += 1;
            if (u > 0) bv.cnt[j][u - 1] += 1;
        }
    }
    return bv;
}

static bool is_strict_fixed_5d(int base, const array<int,5>& st) {
    BlockVec v[32];
    for (int m = 0; m < 32; m++) {
        int val = base;
        for (int b = 0; b < 5; b++) if ((m >> b) & 1) val += st[b];
        v[m] = block_vec_of(val);
    }
    for (int b = 0; b < 5; b++) {
        int bit = 1 << b;
        int ref_diff[3][22];
        bool has_ref = false;
        for (int m = 0; m < 32; m++) {
            if (m & bit) continue;
            int cur[3][22];
            bool nonzero = false;
            for (int j = 0; j < 3; j++)
                for (int c = 0; c < 22; c++) {
                    cur[j][c] = v[m + bit].cnt[j][c] - v[m].cnt[j][c];
                    if (cur[j][c] != 0) nonzero = true;
                }
            if (!nonzero) return false;
            if (!has_ref) {
                memcpy(ref_diff, cur, sizeof(cur));
                has_ref = true;
            } else if (memcmp(ref_diff, cur, sizeof(cur)) != 0) {
                return false;
            }
        }
    }
    return true;
}

struct Worker5D {
    U sig[1000], key;
    int residue;
    vector<I> freq = vector<I>(maxDiff);
    vector<unsigned char> present = vector<unsigned char>(maxDiff);
    vector<int> pos, good_diffs, adj;
    int corner[32], steps[5];
    I tag = 0;
    int threshold;
    set<Cube5> local_found;

    U signatureOf(I v) const { return sig[v/1000000] + sig[(v/1000)%1000] + sig[v%1000]; }
    int value(int x) const { return residue + 999 * x; }
    bool valid(int x) const {
        if (x < 0 || x >= int(maxDiff)) return false;
        if (present[x]) return true;
        const int n = value(x);
        return n >= 1 && n < int(limit) && signatureOf(n) == key;
    }

    void extend(int k, int first, int misses) {
        const int m = 1 << k;
        for (int j = first; j <= int(adj.size()) - (5 - k); j++) {
            const int d = adj[j];
            int lost = misses;
            bool ok = true;
            for (int i = 0; i < m; i++) {
                int v = corner[i] + d;
                if (!valid(v)) { ok = false; break; }
                if (!present[v] && ++lost > 32 - threshold) { ok = false; break; }
                for (int r = 0; r < m; r++) if (corner[r] == v) { ok = false; break; }
                if (!ok) break;
                corner[m + i] = v;
            }
            if (!ok) continue;
            steps[k] = d;
            if (k == 4) {
                Cube5 id{};
                id[0] = value(*min_element(corner, corner + 32));
                for (int b = 0; b < 5; b++) id[b + 1] = 999 * abs(steps[b]);
                sort(id.begin() + 1, id.end());
                local_found.insert(id);
            } else {
                extend(k + 1, j + 1, lost);
            }
        }
    }

    void inspect(const Rec* g, int n) {
        if (n < threshold) return;
        key = g[0].key;
        residue = g[0].n % 999;
        pos.clear();
        good_diffs.clear();
        tag += 32;
        const I need = tag + (threshold - 16); // >= 16 - (32 - threshold) parallel prime pairs!
        for (int j = 0; j < n; ++j) {
            const int x = g[j].n / 999;
            for (int y : pos) {
                int d = x - y;
                I& f = freq[d];
                if (f < tag) f = tag + 1;
                else if (f < need && ++f == need) good_diffs.push_back(d);
            }
            pos.push_back(x);
        }
        if (good_diffs.size() < 5) return;
        sort(good_diffs.begin(), good_diffs.end());
        for (int x : pos) present[x] = 1;
        // Can build hypercube from its MINIMUM corner x0 if x0 is prime!
        //Wait: what if the minimum corner x0 is composite?!
        //Since misses <= 32 - threshold <= 7 < 32, if we include BOTH +d and -d in adj (with |d1|<|d2|<... or simply allow signed steps!),
        //any prime vertex x generates all 32 corners! Even simpler: with threshold >= 25 (misses <= 7), at least 32 - 7 = 25 vertices are prime;
        //how many vertices can fail to have ALL 5 neighbors? Wait: allowing BOTH +d and -d in adj (sorted by |d|, picking one sign per |d|) takes the same time and is 100% exhaustive even if x0 is composite!
        for (int x : pos) {
            adj.clear();
            for (int d : good_diffs) {
                if (valid(x + d)) adj.push_back(d);
                if (valid(x - d)) adj.push_back(-d);
            }
            if (adj.size() < 5) continue;
            corner[0] = x;
            extend(0, 0, 0);
        }
        for (int x : pos) present[x] = 0;
    }
};

int main(int argc, char** argv) {
    int cutoff = (argc > 1) ? atoi(argv[1]) : 25;
    build(nullptr);

    // Build global prime lookup for exact scoring!
    vector<uint8_t> is_p(limit / 16 + 1, 0);
    for (int sum = 0; sum <= 2997; sum++)
        for (I p : groups[sum])
            if (p >= 3) is_p[p >> 4] |= (1u << ((p >> 1) & 7));
    auto check_p = [&](int n) -> bool {
        if (n == 2) return true;
        if (n < 3 || (n & 1) == 0 || n >= int(limit)) return false;
        return (is_p[n >> 4] >> ((n >> 1) & 7)) & 1u;
    };

    atomic<int> next_sum{0};
    mutex mtx;
    set<Cube5> all_cubes;
    unsigned nth = max(1u, thread::hardware_concurrency());
    vector<thread> pool;

    for (unsigned t = 0; t < nth; t++) {
        pool.emplace_back([&]() {
            Worker5D w;
            w.threshold = cutoff;
            for (int n = 0; n < 1000; n++) w.sig[n] = signature(n, false);
            vector<Rec> rows;
            while (true) {
                int sum = next_sum.fetch_add(1);
                if (sum > 2997) break;
                rows.clear();
                for (I n : groups[sum]) rows.push_back({w.signatureOf(n), n});
                sort(rows.begin(), rows.end(), [](const Rec& a, const Rec& b) {
                    return a.key == b.key ? a.n < b.n : a.key < b.key;
                });
                for (int i = 0, r = 0; i < int(rows.size()); i = r) {
                    r = i + 1;
                    while (r < int(rows.size()) && rows[r].key == rows[i].key) r++;
                    w.inspect(rows.data() + i, r - i);
                }
            }
            lock_guard<mutex> lk(mtx);
            all_cubes.insert(w.local_found.begin(), w.local_found.end());
        });
    }
    for (auto& th : pool) th.join();

    int max_any = 0, max_strict = 0;
    Cube5 best_any{}, best_strict{};
    int cnt_strict_ge25 = 0;
    for (const auto& c : all_cubes) {
        int pr = 0;
        for (int m = 0; m < 32; m++) {
            int val = c[0];
            for (int b = 0; b < 5; b++) if ((m >> b) & 1) val += c[b + 1];
            if (check_p(val)) pr++;
        }
        array<int,5> st = {c[1], c[2], c[3], c[4], c[5]};
        bool strict = is_strict_fixed_5d(c[0], st);
        if (pr >= cutoff) printf("CUBE22,%d,%d,%d,%d,%d,%d,%d,%d\n", pr, (int)strict, c[0], c[1], c[2], c[3], c[4], c[5]);
        if (pr > max_any) { max_any = pr; best_any = c; }
        if (strict) {
            if (pr >= cutoff) cnt_strict_ge25++;
            if (pr > max_strict) { max_strict = pr; best_strict = c; }
        }
    }
    printf("DONE in %.2f s! Total 5D fixed-letter-bag cubes (>= %d/32) < 10^9: %zu (strict fixed-move: %d)\n",
           elapsed(), cutoff, all_cubes.size(), cnt_strict_ge25);
    if (max_any > 0)
        printf("BEST FIXED-BAG (<10^9): %d/32 primes | base=%d steps=(%d,%d,%d,%d,%d)\n",
               max_any, best_any[0], best_any[1], best_any[2], best_any[3], best_any[4], best_any[5]);
    if (max_strict > 0)
        printf("BEST STRICT FIXED-MOVE (<10^9): %d/32 primes | base=%d steps=(%d,%d,%d,%d,%d)\n",
               max_strict, best_strict[0], best_strict[1], best_strict[2], best_strict[3], best_strict[4], best_strict[5]);
    return 0;
}
