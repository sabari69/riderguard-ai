"""Explainable near-miss scoring. Distances are image-plane (uncalibrated):
measured between ground-contact points, in units of the smaller box height."""
from collections import defaultdict, deque
from dataclasses import dataclass
from itertools import combinations
from math import hypot

VULNERABLE = {"person", "motorcycle", "bicycle"}

@dataclass
class Config:
    horizon_s: float = 3.0     # ignore conflicts further ahead than this
    conflict_dist: float = 1.0 # predicted miss distance that counts
    ref_speed: float = 4.0     # closing speed (box heights/s) scoring 1.0
    w_ttc: float = 0.45
    w_prox: float = 0.35
    w_speed: float = 0.20
    non_vulnerable: float = 0.85
    min_score: int = 0
    min_frames: int = 3        # consecutive frames, to suppress jitter

@dataclass
class Obj:
    id: int
    cls: str
    box: tuple  # x1, y1, x2, y2

def level(s):
    return "Critical" if s >= 75 else "High" if s >= 50 else "Medium" if s >= 25 else "Low"

def drop_riders(objs):
    """A rider is detected as 'person' too; don't treat rider+bike as a conflict."""
    bikes = [o.box for o in objs if o.cls in ("motorcycle", "bicycle")]
    def riding(p):
        x1, y1, x2, y2 = p
        area = max((x2 - x1) * (y2 - y1), 1)
        return any(max(0, min(x2, b[2]) - max(x1, b[0])) *
                   max(0, min(y2, b[3]) - max(y1, b[1])) / area > 0.3 for b in bikes)
    return [o for o in objs if not (o.cls == "person" and riding(o.box))]

class NearMissEngine:
    def __init__(self, cfg=None):
        self.cfg = cfg or Config()
        self.hist = defaultdict(lambda: deque(maxlen=15))
        self.streak = {}
        self.incidents = {}

    def _state(self, i):
        h = self.hist[i]
        t1, x1, y1 = h[-1]
        old = next((s for s in h if t1 - s[0] <= 0.5), h[-1])
        dt = t1 - old[0]
        if dt < 0.1:
            return None
        return x1, y1, (x1 - old[1]) / dt, (y1 - old[2]) / dt

    def score(self, a, b):
        c = self.cfg
        sa, sb = self._state(a.id), self._state(b.id)
        if not sa or not sb:
            return None
        px, py, vx, vy = (q - p for p, q in zip(sa, sb))
        v2 = vx * vx + vy * vy
        if v2 == 0:
            return None
        ttc = -(px * vx + py * vy) / v2  # time of closest approach
        if not 0 < ttc <= c.horizon_s:
            return None
        unit = max(min(a.box[3] - a.box[1], b.box[3] - b.box[1]), 1)
        miss = hypot(px + vx * ttc, py + vy * ttc) / unit
        if miss >= c.conflict_dist:
            return None
        speed = hypot(vx, vy) / unit
        parts = {"ttc": c.w_ttc * (1 - ttc / c.horizon_s),
                 "proximity": c.w_prox * (1 - miss / c.conflict_dist),
                 "speed": c.w_speed * min(speed / c.ref_speed, 1)}
        mult = 1 if {a.cls, b.cls} & VULNERABLE else c.non_vulnerable
        parts = {k: round(100 * v * mult, 1) for k, v in parts.items()}
        return {"score": round(sum(parts.values())), "components": parts,
                "ttc_s": round(ttc, 2), "miss_units": round(miss, 2)}

    def update(self, t, objs):
        objs = drop_riders(objs)
        for o in objs:
            self.hist[o.id].append((t, (o.box[0] + o.box[2]) / 2, o.box[3]))
        streak = {}
        for a, b in combinations(objs, 2):
            r = self.score(a, b)
            if not r or r["score"] < self.cfg.min_score:
                continue
            key = tuple(sorted((a.id, b.id)))
            streak[key] = self.streak.get(key, 0) + 1
            if streak[key] < self.cfg.min_frames:
                continue
            if key not in self.incidents or r["score"] > self.incidents[key]["score"]:
                self.incidents[key] = {**r, "level": level(r["score"]), "time_s": round(t, 2),
                    "ids": list(key), "classes": [a.cls, b.cls],
                    "reason": f"{a.cls} #{a.id} and {b.cls} #{b.id} on converging paths, "
                              f"closest approach in {r['ttc_s']} s"}
        self.streak = streak
