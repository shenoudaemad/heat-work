"""Checks for the heat-work model. Run: python3 verify.py"""

import model as M

FAILED = []


def check(name, ok, detail=""):
    print(("PASS  " if ok else "FAIL  ") + name + (("  " + detail) if detail else ""))
    if not ok:
        FAILED.append(name)


def test_wet_bulb():
    ok = True
    for t in (15.0, 25.0, 35.0, 45.0):
        for rh in (10.0, 40.0, 70.0, 100.0):
            if M.wet_bulb(t, rh) > t + 0.5:
                ok = False
    check("the wet bulb never runs above the dry bulb", ok)
    saturated = M.wet_bulb(30.0, 100.0)
    check("at full humidity the wet bulb meets the dry bulb", abs(saturated - 30.0) < 0.6,
          f"{saturated:.2f} C")
    check("drier air gives a lower wet bulb", M.wet_bulb(35.0, 20.0) < M.wet_bulb(35.0, 60.0))


def test_clear_sky():
    check("no sun at night", M.clear_sky(-5.0) == 0.0)
    noon = M.clear_sky(80.0)
    low = M.clear_sky(10.0)
    check("the sun puts down real irradiance at noon", 550.0 < noon < 1150.0, f"{noon:.0f} W/m2")
    check("a low sun is weaker than a high one", low < noon, f"{low:.0f} vs {noon:.0f}")


def test_globe():
    hot = M.globe_temperature(35.0, 30.0, 800.0)
    night = M.globe_temperature(25.0, 60.0, 0.0)
    check("a globe in the sun reads hotter than the air", hot > 35.0, f"{hot:.1f} C")
    check("a globe at night stays near the air", abs(night - 25.0) < 6.0, f"{night:.1f} C")


def test_wbgt_shape():
    a = M.wbgt("cairo", 6, 15.0)
    b = M.wbgt("cairo", 6, 15.0)
    check("the same hour gives the same WBGT", a == b, f"{a:.2f} C")
    check("midday in July is worse than dawn", M.wbgt("cairo", 6, 15.0) > M.wbgt("cairo", 6, 6.0))
    check("Aswan in July is worse than Cairo", M.wbgt("aswan", 6, 15.0) > M.wbgt("cairo", 6, 15.0))


def test_rest_rule():
    job = "moderate"
    limit = M.JOBS[job]["limit"]
    check("no rest below the limit", M.rest_fraction(limit - 0.1, job) == 0.0)
    check("rest grows with the heat",
          M.rest_fraction(limit + 0.3, job) < M.rest_fraction(limit + 0.7, job) < M.rest_fraction(limit + 1.1, job))
    check("past the top of the table the whole hour is rest", M.rest_fraction(limit + 2.0, job) == 1.0)
    ok = all(0.0 <= M.rest_fraction(limit + i * 0.1, job) <= 1.0 for i in range(0, 40))
    check("the rest share always stays between 0 and 1", ok)


def test_day_plan():
    rows = M.day_plan("cairo", 6, "moderate")
    check("the plan covers 6:00 to 18:00", len(rows) == 13, f"{len(rows)} hours")
    ok = all(abs(r["work"] + r["rest"] - 1.0) < 1e-12 for r in rows)
    check("every hour is either work or rest", ok)
    s = M.summary("cairo", 6, "moderate")
    check("safe work hours stay inside the day", 0.0 <= s["work_hours"] <= 13.0,
          f"{s['work_hours']:.1f} h")


def test_job_order():
    light = M.summary("cairo", 6, "light")["work_hours"]
    moderate = M.summary("cairo", 6, "moderate")["work_hours"]
    heavy = M.summary("cairo", 6, "heavy")["work_hours"]
    check("heavier work means fewer safe hours", heavy <= moderate <= light,
          f"{heavy:.1f} <= {moderate:.1f} <= {light:.1f}")


def test_seasons():
    july = M.summary("cairo", 6, "moderate")["work_hours"]
    january = M.summary("cairo", 0, "moderate")["work_hours"]
    check("January gives more safe hours than July", january > july, f"{january:.1f} vs {july:.1f}")
    year = M.yearly("cairo", "moderate")
    check("the year has twelve months", len(year) == 12)
    check("July is the worst month in Cairo", min(range(12), key=lambda m: year[m]) in (5, 6, 7),
          f"worst month index {min(range(12), key=lambda m: year[m])}")


if __name__ == "__main__":
    test_wet_bulb()
    test_clear_sky()
    test_globe()
    test_wbgt_shape()
    test_rest_rule()
    test_day_plan()
    test_job_order()
    test_seasons()
    print()
    if FAILED:
        print(f"{len(FAILED)} check(s) failed")
        raise SystemExit(1)
    print("all checks passed")
