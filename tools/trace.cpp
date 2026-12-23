// Offline diffuse transport for the fixed time of day. Build with bake.mjs.
#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <thread>
#include <vector>
using namespace std;
struct V {
  float x = 0, y = 0, z = 0;
  float operator[](int i) const { return i == 0 ? x : i == 1 ? y : z; }
  V operator+(V b) const { return {x + b.x, y + b.y, z + b.z}; }
  V operator-(V b) const { return {x - b.x, y - b.y, z - b.z}; }
  V operator*(V b) const { return {x * b.x, y * b.y, z * b.z}; }
  V operator*(float t) const { return {x * t, y * t, z * t}; }
};
float dot(V a, V b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}
V cross(V a, V b) {
  return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x};
}
V norm(V a) {
  return a * (1 / sqrtf(max(.00000001f, dot(a, a))));
}
V lo(V a, V b) {
  return {min(a.x, b.x), min(a.y, b.y), min(a.z, b.z)};
}
V hi(V a, V b) {
  return {max(a.x, b.x), max(a.y, b.y), max(a.z, b.z)};
}
float largest(V a) {
  return max(a.x, max(a.y, a.z));
}
float smallest(V a) {
  return min(a.x, min(a.y, a.z));
}
struct Tri {
  V a, b, c, albedo, emit;
  V center() const { return (a + b + c) * .33333333f; }
};
struct Node {
  V low{1e6, 1e6, 1e6}, high{-1e6, -1e6, -1e6};
  int offset = 0, count = 0, left = 0, right = 0, axis = 0;
  void expand(V p) {
    low = lo(low, p);
    high = hi(high, p);
  }
  bool hit(V o, V inv, float limit) const {
    V v = (low - o) * inv, w = (high - o) * inv;
    return min(limit, smallest(hi(v, w))) >= max(0.f, largest(lo(v, w)));
  }
};
vector<Tri> mesh;
vector<Node> nodes;
V sky[6][64][64];
int split(int from, int to) {
  Node b, centers;
  const int i = nodes.size();
  nodes.push_back(b);
  for (int j = from; j < to; j++) {
    const Tri &t = mesh[j];
    b.expand(t.a);
    b.expand(t.b);
    b.expand(t.c);
    centers.expand(t.center());
  }
  if (to - from <= 6) {
    b.offset = from;
    b.count = to - from;
  } else {
    V d = centers.high - centers.low;
    int a = largest(d) == d.x ? 0 : (d.y > d.z ? 1 : 2);
    int mid = (from + to) / 2;
    nth_element(mesh.begin() + from, mesh.begin() + mid, mesh.begin() + to,
                [a](const Tri &p, const Tri &q) { return p.center()[a] < q.center()[a]; });
    b.axis = a;
    b.left = split(from, mid);
    b.right = split(mid, to);
  }
  nodes[i] = b;
  return i;
}
int intersect(V o, V d, float &limit) {
  V inv{1.f / d.x, 1.f / d.y, 1.f / d.z};
  int stack[64] = {0}, n = 1, best = -1;
  while (n) {
    const Node &node = nodes[stack[--n]];
    if (!node.hit(o, inv, limit))
      continue;
    if (!node.count) {
      bool reverse = d[node.axis] < 0;
      stack[n++] = reverse ? node.left : node.right;
      stack[n++] = reverse ? node.right : node.left;
      continue;
    }
    for (int i = node.offset; i < node.offset + node.count; i++) {
      const Tri &t = mesh[i];
      const V p = cross(d, t.c);
      float det = dot(t.b, p);
      if (fabsf(det) < 1e-9f)
        continue;
      const V dist = o - t.a;
      const float scale = 1.f / det, u = dot(dist, p) * scale;
      if (u < 0 || u > 1)
        continue;
      const V q = cross(dist, t.b);
      const float v = dot(d, q) * scale;
      if (v < 0 || u + v > 1)
        continue;
      const float l = dot(t.c, q) * scale;
      if (l > .001f && l < limit) {
        best = i;
        limit = l;
      }
    }
  }
  return best;
}
V background(V d) {
  float k = max(fabsf(d.x), max(fabsf(d.y), fabsf(d.z))), u, v;
  int side;
  // WebGL cube faces as read back from Three's negative-FOV CubeCamera.
  if (k == fabsf(d.x)) {
    side = d.x > 0 ? 0 : 1;
    u = d.x > 0 ? -d.z : d.z;
    v = -d.y;
  } else if (k == fabsf(d.y)) {
    side = d.y > 0 ? 2 : 3;
    u = d.x;
    v = d.y > 0 ? d.z : -d.z;
  } else {
    side = d.z > 0 ? 4 : 5;
    u = d.z > 0 ? d.x : -d.x;
    v = -d.y;
  }
  return sky[side][clamp(int(32 + 32 * v / k), 0, 63)][clamp(int(32 + 32 * u / k), 0, 63)];
}
struct Stream {
  unsigned seed;
  float next() {
    seed ^= seed << 13;
    seed ^= seed >> 17;
    seed ^= seed << 5;
    return (seed >> 8) * 5.96046448e-8f;
  }
  V direction() {
    float a = next() * 6.2831853f, b = next() * 2 - 1, r = sqrtf(max(0.f, 1 - b * b));
    return {r * cosf(a), b, r * sinf(a)};
  }
};
V radiance(V o, V d, Stream &s) {
  V result{}, beta{1, 1, 1};
  for (int bounce = 0; bounce <= 3; bounce++) {
    float distance = 150;
    int id = intersect(o, d, distance);
    if (id < 0)
      return result + beta * background(d);
    const Tri &t = mesh[id];
    result = result + beta * t.emit;
    if (bounce == 3 || largest(t.emit) > 1)
      break;
    beta = beta * t.albedo;
    if (largest(beta) < .009f)
      break;
    V normal = norm(cross(t.b, t.c));
    if (dot(normal, d) > 0)
      normal = normal * (-1);
    o = o + d * distance + normal * .002f;
    d = norm(normal + s.direction());
  }
  return result;
}
const int W = 76, H = 13, D = 66, N = W * H * D;
using SH = array<V, 4>;
vector<SH> coefficients(N);
const int stride[3] = {1, W, W *H};
SH probe(int i, int rays) {
  const int x = i % W, y = i / W % H, z = i / (W * H);
  const V position{x * .5f - 18.75f, y * .5f + .24f, z * .5f - 11.25f};
  Stream rnd{(i + 3251u) * 0x742a5793u};
  SH l{};
  float off = rnd.next();
  if (fabsf(position.x) < 10.75f && position.z < 3.5f && position.y < 3.8f)
    rays *= 2;
  for (int k = 0; k < rays; k++) {
    const float v = 1.f - 2.f * (k + .5f) / rays, t = sqrtf(1.f - v * v),
                theta = 2.3999632f * k + off * 6.2831853f;
    const V dir{t * cosf(theta), v, t * sinf(theta)};
    const V rgb = radiance(position + rnd.direction() * .054f, dir, rnd);
    l[0] = l[0] + rgb;
    for (int j = 0; j < 3; j++)
      l[j + 1] = l[j + 1] + rgb * (2 * dir[j]);
  }
  for (auto &v : l)
    v = v * (1.f / rays);
  return l;
}
int main(int argc, char **argv) {
  if (argc < 4)
    return 1;
  ifstream input(argv[1], ios::binary);
  if (!input.read((char *)sky, sizeof sky))
    return 2;
  Tri t;
  while (input.read((char *)&t, sizeof(t))) {
    t.albedo = lo(t.albedo, V{.9, .9, .9});
    mesh.push_back(t);
  }
  if (!mesh.size())
    return 3;
  split(0, mesh.size());
  for (auto &t : mesh) {
    t.b = t.b - t.a;
    t.c = t.c - t.a;
  }
  int samples = max(16, atoi(argv[3]));
  fprintf(stderr, "%lu triangles, %d probes, %d–%d paths per probe\n", mesh.size(), N, samples,
          samples * 2);
  atomic<int> row{0};
  vector<thread> pool;
  const int workers = clamp(int(thread::hardware_concurrency()) - 2, 1, 7);
  for (int j = 0; j < workers; j++)
    pool.emplace_back([&] {
      for (;;) {
        int k = row.fetch_add(1);
        if (k >= H * D)
          return;
        for (int x = 0; x < W; x++)
          coefficients[k * W + x] = probe(k * W + x, samples);
        if (k % (H * 11) == 0)
          fprintf(stderr, "Row %d / %d\n", k / H, D);
      }
    });
  for (auto &worker : pool)
    worker.join();
  for (int axis = 0; axis < 3; axis++) {
    auto copy = coefficients;
    for (int i = 0; i < N; i++) {
      const int j = stride[axis], k = i / j % (axis == 0 ? W : axis == 1 ? H : D);
      if (k == 0 || k == (axis == 0 ? W : axis == 1 ? H : D) - 1)
        continue;
      for (int band = 0; band < 4; band++)
        coefficients[i][band] = copy[i][band] * .62f + (copy[i - j][band] + copy[i + j][band]) * .19f;
    }
  }
  ofstream out(argv[2], ios::binary);
  for (int channel = 0; channel < 3; channel++)
    for (auto &a : coefficients) {
      const float base = max(0.f, a[0][channel]);
      out.put(char(clamp(int(sqrtf(base) * 112 + .5f), 0, 255)));
      for (int b = 1; b < 4; b++)
        out.put(char(clamp(int(128.5f + 63.f * a[b][channel] / (base + .001f)), 0, 255)));
    }
  for (int z = 10; z < D; z += 6) {
    auto c = coefficients[z * W * H + 3 * W + W / 2][0];
    fprintf(stderr, "z %6.2f   L0   %.3f %.3f %.3f\n", z * .5 - 11.25, c.x, c.y, c.z);
  }
  return out.good() ? 0 : 4;
}
