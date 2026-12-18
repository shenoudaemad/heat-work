/* heat-work: the same model as model.py, in the browser. */
(function (root) {
  'use strict';

  var RAD = Math.PI / 180;

  var CITIES = {
    cairo: { ar: 'القاهرة', en: 'Cairo', lat: 30.0444, lon: 31.2357, tz: 2.0,
             tmax: [19, 21, 24, 29, 33, 35, 35, 35, 33, 30, 25, 20],
             tmin: [9, 10, 12, 15, 18, 20, 22, 22, 20, 18, 14, 10],
             rh: [62, 58, 52, 45, 40, 42, 48, 50, 52, 55, 60, 63] },
    alexandria: { ar: 'الإسكندرية', en: 'Alexandria', lat: 31.2001, lon: 29.9187, tz: 2.0,
                  tmax: [18, 19, 21, 25, 28, 30, 31, 31, 30, 28, 24, 20],
                  tmin: [9, 9, 11, 14, 17, 21, 23, 23, 21, 18, 14, 11],
                  rh: [70, 68, 65, 62, 62, 66, 70, 71, 68, 66, 68, 70] },
    aswan: { ar: 'أسوان', en: 'Aswan', lat: 24.0889, lon: 32.8998, tz: 2.0,
             tmax: [23, 26, 31, 36, 40, 42, 42, 42, 40, 36, 29, 24],
             tmin: [9, 11, 15, 20, 24, 26, 27, 27, 25, 22, 16, 11],
             rh: [40, 35, 28, 22, 18, 16, 18, 20, 24, 28, 34, 40] }
  };

  var MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var MONTH_START = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

  var JOBS = {
    light: { ar: 'شغل خفيف', en: 'light work', m: 200.0, limit: 30.0 },
    moderate: { ar: 'شغل متوسط', en: 'moderate work', m: 300.0, limit: 26.0 },
    heavy: { ar: 'شغل شاق', en: 'heavy work', m: 440.0, limit: 23.0 }
  };

  var REST_GAIN = 0.5;

  function solarPosition(lat, lon, tz, day, hour) {
    var gamma = 2 * Math.PI / 365 * (day - 1 + (hour - 12) / 24);
    var eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma)
      - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
    var decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma)
      - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma)
      - 0.002697 * Math.cos(3 * gamma) + 0.001480 * Math.sin(3 * gamma);
    var offset = eqtime + 4 * lon - 60 * tz;
    var tst = hour * 60 + offset;
    var ha = (tst / 4 - 180) * RAD;
    var cosZen = Math.sin(lat * RAD) * Math.sin(decl) + Math.cos(lat * RAD) * Math.cos(decl) * Math.cos(ha);
    cosZen = Math.max(-1, Math.min(1, cosZen));
    return 90 - Math.acos(cosZen) * 180 / Math.PI;
  }

  function clearSky(alt) {
    if (alt <= 0) return 0;
    var sinAlt = Math.sin(alt * RAD);
    var am = 1 / Math.max(0.05, sinAlt);
    var direct = 1353 * Math.pow(0.7, Math.pow(am, 0.678));
    var diffuse = 0.3 * (1353 * sinAlt - direct) + 60;
    return Math.max(0, direct * sinAlt + diffuse);
  }

  function airTemperature(city, month, hour) {
    var c = CITIES[city];
    var tmax = c.tmax[month], tmin = c.tmin[month];
    var phase = (hour - 5) / 24 * 2 * Math.PI;
    var shape = 0.5 - 0.5 * Math.cos(phase);
    return tmin + (tmax - tmin) * shape;
  }

  function humidity(city, month, hour) {
    var c = CITIES[city];
    var rhMean = c.rh[month];
    var tMean = (c.tmax[month] + c.tmin[month]) / 2;
    var a = 17.62, b = 243.12;
    var gamma = Math.log(Math.max(1, rhMean) / 100) + a * tMean / (b + tMean);
    var td = b * gamma / (a - gamma);
    var t = airTemperature(city, month, hour);
    var rh = 100 * Math.exp(a * td / (b + td) - a * t / (b + t));
    return Math.max(5, Math.min(100, rh));
  }

  function wetBulb(t, rh) {
    return t * Math.atan(0.151977 * Math.sqrt(rh + 8.313659))
      + Math.atan(t + rh) - Math.atan(rh - 1.676331)
      + 0.00391838 * Math.pow(rh, 1.5) * Math.atan(0.023101 * rh)
      - 4.686035;
  }

  function globeTemperature(t, rh, solar) {
    return 0.01498 * solar + 1.184 * t - 0.0789 * rh - 2.739;
  }

  function wbgt(city, month, hour, dayOfMonth) {
    var dom = dayOfMonth || 15;
    var day = MONTH_START[month] + dom;
    var c = CITIES[city];
    var alt = solarPosition(c.lat, c.lon, c.tz, day, hour);
    var solar = clearSky(alt);
    var t = airTemperature(city, month, hour);
    var rh = humidity(city, month, hour);
    return 0.7 * wetBulb(t, rh) + 0.2 * globeTemperature(t, rh, solar) + 0.1 * t;
  }

  function restFraction(value, job) {
    var limit = JOBS[job].limit;
    if (value <= limit) return 0;
    var need = (value - limit) / (2 * REST_GAIN);
    return Math.max(0, Math.min(1, need));
  }

  function dayPlan(city, month, job, start, end) {
    start = start === undefined ? 6 : start;
    end = end === undefined ? 18 : end;
    var rows = [], hour;
    for (hour = start; hour <= end + 1e-9; hour += 1) {
      var w = wbgt(city, month, hour);
      var rest = restFraction(w, job);
      rows.push({ hour: hour, wbgt: w, rest: rest, work: 1 - rest });
    }
    return rows;
  }

  function summary(city, month, job) {
    var rows = dayPlan(city, month, job);
    var work = 0, worst = rows[0], unsafe = [], i;
    for (i = 0; i < rows.length; i++) {
      work += rows[i].work;
      if (rows[i].wbgt > worst.wbgt) worst = rows[i];
      if (rows[i].rest >= 0.999) unsafe.push(rows[i].hour);
    }
    return { rows: rows, workHours: work, worst: worst, unsafeHours: unsafe, limit: JOBS[job].limit };
  }

  function yearly(city, job) {
    var out = [], m;
    for (m = 0; m < 12; m++) out.push(summary(city, m, job).workHours);
    return out;
  }

  var api = {
    CITIES: CITIES, JOBS: JOBS, MONTH_DAYS: MONTH_DAYS, MONTH_START: MONTH_START, REST_GAIN: REST_GAIN,
    solarPosition: solarPosition, clearSky: clearSky, airTemperature: airTemperature,
    humidity: humidity, wetBulb: wetBulb, globeTemperature: globeTemperature, wbgt: wbgt,
    restFraction: restFraction, dayPlan: dayPlan, summary: summary, yearly: yearly
  };
  root.HW = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
