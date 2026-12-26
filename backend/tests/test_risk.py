from app.risk import NearMissEngine, Obj, drop_riders, level

def box(x, y): return (x - 20, y - 100, x + 20, y)

def play(pa, pb, frames=12):
    e = NearMissEngine()
    for n in range(frames):
        t = n / 10
        e.update(t, [Obj(1, "motorcycle", box(*pa(t))), Obj(2, "person", box(*pb(t)))])
    return list(e.incidents.values())

def test_crossing_conflict_detected():
    r = play(lambda t: (100 + 200 * t, 500), lambda t: (500, 300 + 100 * t))
    assert r and r[0]["score"] >= 50

def test_parallel_close_is_not_near_miss():
    assert not play(lambda t: (100 + 200 * t, 500), lambda t: (130 + 200 * t, 500))

def test_diverging_is_not_near_miss():
    assert not play(lambda t: (300 - 200 * t, 500), lambda t: (400 + 200 * t, 500))

def test_single_frames_are_ignored():
    assert not play(lambda t: (100 + 200 * t, 500), lambda t: (400, 500), frames=3)

def test_rider_is_not_a_pedestrian():
    bike, rider = Obj(1, "motorcycle", (0, 40, 60, 100)), Obj(2, "person", (10, 0, 50, 80))
    assert drop_riders([bike, rider]) == [bike]

def test_levels():
    assert [level(s) for s in (24, 25, 50, 75)] == ["Low", "Medium", "High", "Critical"]
