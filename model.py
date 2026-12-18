"""heat-work: how much of an outdoor working day in Egypt is actually safe?

Heat is not just a temperature. The body cares about how fast it can lose heat:
humid air slows sweat, direct sun adds a radiant load, and heavy work makes more
heat than light work. The standard measure is the wet-bulb globe temperature
(WBGT), and the standard limits are published as a work/rest cycle.

This model builds a typical day for a city and a month, hour by hour, and answers
the question a site engineer actually has: how many productive hours are there,
and what rest does the rest of the day need?

Standard library only. model.js is the same model in JavaScript for the page.
"""

import math

RAD = math.pi / 180.0

CITIES = {
    "cairo": {"ar": "القاهرة", "en": "Cairo", "lat": 30.0444, "lon": 31.2357, "tz": 2.0,
              "tmax": [19, 21, 24, 29, 33, 35, 35, 35, 33, 30, 25, 20],
              "tmin": [9, 10, 12, 15, 18, 20, 22, 22, 20, 18, 14, 10],
              "rh": [62, 58, 52, 45, 40, 42, 48, 50, 52, 55, 60, 63]},
    "alexandria": {"ar": "الإسكندرية", "en": "Alexandria", "lat": 31.2001, "lon": 29.9187, "tz": 2.0,
                   "tmax": [18, 19, 21, 25, 28, 30, 31, 31, 30, 28, 24, 20],
                   "tmin": [9, 9, 11, 14, 17, 21, 23, 23, 21, 18, 14, 11],
                   "rh": [70, 68, 65, 62, 62, 66, 70, 71, 68, 66, 68, 70]},
    "aswan": {"ar": "أسوان", "en": "Aswan", "lat": 24.0889, "lon": 32.8998, "tz": 2.0,
              "tmax": [23, 26, 31, 36, 40, 42, 42, 42, 40, 36, 29, 24],
              "tmin": [9, 11, 15, 20, 24, 26, 27, 27, 25, 22, 16, 11],
              "rh": [40, 35, 28, 22, 18, 16, 18, 20, 24, 28, 34, 40]},
}

MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
MONTH_START = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]

# Metabolic rate classes, ISO 8996 style, and the WBGT action limit for
# continuous work by an acclimatised worker, ISO 7243 style, degrees C.
JOBS = {
    "light": {"ar": "شغل خفيف", "en": "light work", "m": 200.0, "limit": 30.0},
    "moderate": {"ar": "شغل متوسط", "en": "moderate work", "m": 300.0, "limit": 26.0},
    "heavy": {"ar": "شغل شاق", "en": "heavy work", "m": 440.0, "limit": 23.0},
}

# Each 25% of rest buys this much more WBGT before the limit is passed.
REST_GAIN = 0.5


def solar_position(lat, lon, tz, day, hour):
    gamma = 2 * math.pi / 365 * (day - 1 + (hour - 12) / 24)
    eqtime = 229.18 * (0.000075 + 0.001868 * math.cos(gamma) - 0.032077 * math.sin(gamma)
                       - 0.014615 * math.cos(2 * gamma) - 0.040849 * math.sin(2 * gamma))
    decl = (0.006918 - 0.399912 * math.cos(gamma) + 0.070257 * math.sin(gamma)
            - 0.006758 * math.cos(2 * gamma) + 0.000907 * math.sin(2 * gamma)
            - 0.002697 * math.cos(3 * gamma) + 0.001480 * math.sin(3 * gamma))
    offset = eqtime + 4 * lon - 60 * tz
    tst = hour * 60 + offset
    ha = (tst / 4 - 180) * RAD
    cos_zen = (math.sin(lat * RAD) * math.sin(decl)
               + math.cos(lat * RAD) * math.cos(decl) * math.cos(ha))
    cos_zen = max(-1.0, min(1.0, cos_zen))
    zen = math.acos(cos_zen)
    alt = 90 - zen * 180 / math.pi
    return alt


def clear_sky(alt):
    """Global horizontal irradiance, W/m2, on a clear day."""
    if alt <= 0:
        return 0.0
    sin_alt = math.sin(alt * RAD)
    am = 1.0 / max(0.05, sin_alt)
    direct = 1353.0 * (0.7 ** (am ** 0.678))
    diffuse = 0.3 * (1353.0 * sin_alt - direct) + 60.0
    return max(0.0, direct * sin_alt + diffuse)


def air_temperature(city, month, hour):
    c = CITIES[city]
    tmax, tmin = c["tmax"][month], c["tmin"][month]
    # minimum near 05:00, maximum near 15:00
    phase = (hour - 5.0) / 24.0 * 2 * math.pi
    shape = 0.5 - 0.5 * math.cos(phase)
    return tmin + (tmax - tmin) * shape


def humidity(city, month, hour):
    """Relative humidity that falls as the day heats up, from a fixed dew point."""
    c = CITIES[city]
    rh_mean = c["rh"][month]
    t_mean = (c["tmax"][month] + c["tmin"][month]) / 2.0
    # dew point from the mean state (Magnus), held fixed through the day
    a, b = 17.62, 243.12
    gamma = math.log(max(1.0, rh_mean) / 100.0) + a * t_mean / (b + t_mean)
    td = b * gamma / (a - gamma)
    t = air_temperature(city, month, hour)
    rh = 100.0 * math.exp(a * td / (b + td) - a * t / (b + t))
    return max(5.0, min(100.0, rh))


def wet_bulb(t, rh):
    """Stull (2011) wet-bulb temperature from T in C and RH in percent."""
    return (t * math.atan(0.151977 * math.sqrt(rh + 8.313659))
            + math.atan(t + rh) - math.atan(rh - 1.676331)
            + 0.00391838 * rh ** 1.5 * math.atan(0.023101 * rh)
            - 4.686035)


def globe_temperature(t, rh, solar):
    """Hunter-Minyard globe temperature, degrees C."""
    return 0.01498 * solar + 1.184 * t - 0.0789 * rh - 2.739


def wbgt(city, month, hour, day_of_month=15):
    day = MONTH_START[month] + day_of_month
    c = CITIES[city]
    alt = solar_position(c["lat"], c["lon"], c["tz"], day, hour)
    solar = clear_sky(alt)
    t = air_temperature(city, month, hour)
    rh = humidity(city, month, hour)
    return 0.7 * wet_bulb(t, rh) + 0.2 * globe_temperature(t, rh, solar) + 0.1 * t


def rest_fraction(wbgt_value, job):
    """Share of each hour that has to be rest at this WBGT, 0 to 1."""
    limit = JOBS[job]["limit"]
    if wbgt_value <= limit:
        return 0.0
    need = (wbgt_value - limit) / (2.0 * REST_GAIN)   # four quarter steps to full rest
    return max(0.0, min(1.0, need))


def day_plan(city, month, job, start=6.0, end=18.0):
    rows = []
    hour = start
    while hour <= end + 1e-9:
        w = wbgt(city, month, hour)
        rest = rest_fraction(w, job)
        rows.append({"hour": hour, "wbgt": w, "rest": rest, "work": 1.0 - rest})
        hour += 1.0
    return rows


def summary(city, month, job):
    rows = day_plan(city, month, job)
    work_hours = sum(r["work"] for r in rows)
    worst = max(rows, key=lambda r: r["wbgt"])
    unsafe = [r["hour"] for r in rows if r["rest"] >= 0.999]
    return {
        "rows": rows,
        "work_hours": work_hours,
        "worst": worst,
        "unsafe_hours": unsafe,
        "limit": JOBS[job]["limit"],
    }


def yearly(city, job):
    out = []
    for m in range(12):
        out.append(summary(city, m, job)["work_hours"])
    return out


if __name__ == "__main__":
    for city in ("cairo", "aswan"):
        for job in ("light", "moderate", "heavy"):
            s = summary(city, 6, job)
            print(f"{city:<8} {job:<9} July: {s['work_hours']:.1f} safe work hours, "
                  f"worst {s['worst']['hour']:.0f}:00 at {s['worst']['wbgt']:.1f} C WBGT, "
                  f"unsafe {len(s['unsafe_hours'])} h")
