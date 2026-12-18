/* heat-work page: state, controls, the day curve and the year bars. */
(function () {
  'use strict';

  var M = window.HW;
  var $ = function (id) { return document.getElementById(id); };

  var lang = 'ar';
  var state = { city: 'cairo', month: 6, job: 'moderate' };

  var I18N = {
    ar: {
      title: 'الشغل في الشمس',
      lede: 'الحرارة مش رقم واحد. الرطوبة بتمنع العرق يبرّد، والشمس بتحمّل الجسم حرارة إشعاعية، والشغل الشاق بيولّد حرارة من جوه. المقياس الصح هو WBGT، والحدود منشورة كدورة شغل وراحة. الأداة بتحسب اليوم ساعة بساعة وبتقولك كام ساعة شغل مقدّرة في النموذج.',
      hours: 'ساعات شغل مقدّرة في النموذج',
      ofday: 'من ١٣ ساعة نهار',
      worst: 'أعلى WBGT في اليوم',
      rest: 'راحة من الساعة',
      curve: 'اليوم ساعة بساعة',
      curvecap: 'الخط الأحمر هو حد الشغل المتواصل لنوع الشغل ده. اللي فوقه محتاج راحة، واللي فوقه بدرجة كاملة راحة ١٠٠٪.',
      year: 'السنة كلها',
      yearcap: 'نفس الشغل في نفس المدينة، شهر بشهر. الفرق بين يناير ويوليو هو الفرق بين شغل عادي ويوم مقصوص.',
      inputs: 'الشغل',
      table: 'الجدول',
      limits: 'الحدود الصادقة',
      limitsList: [
        'جو نموذجي لشهر: حرارة عظمى وصغرى ورطوبة متوسطة من جداول مناخية عامة، مش نشرة جوية ليوم معيّن.',
        'WBGT محسوب بصيغ تقريبية معروفة: البصلة الرطبة (Stull) وحرارة الكرة (Hunter-Minyard) — أقل دقة من جهاز WBGT حقيقي.',
        'حدود الشغل المتواصل من جداول ISO 7243/ACGIH للعامل المتأقلم: خفيف ٣٠°، متوسط ٢٦°، شاق ٢٣°. أما إن كل ٢٥٪ راحة بتشتري ٠٫٥° فده تبسيط في الموديل، مش جدول منشور مطابق.',
        'مفيش تفصيل للملابس ولا للرياح ولا للظل ولا للتبريد بالرش، ومفيش ظروف صحية فردية.',
        'اليوم من ٦ الصبح لـ٦ المغرب بس، ومفيش شغل ليلي ولا ورديات متداخلة.',
        'الهدف مقارنة أشهر ومدن وأنواع شغل، مش قرار طبي ولا حساب تعويض.'
      ],
      warn: 'تنبيه: ده تقدير نموذجي من شهر مناخي عام وعامل متأقلم وقاعدة راحة مبسّطة — مش قرار سلامة في موقع حقيقي. القرار الميداني محتاج قياس WBGT في المكان نفسه وتقييم الشغل والملابس والظروف الشخصية.',
      foot: 'مشروع مفتوح المصدر · الكود على GitHub · رخصة MIT',
      lang: 'English',
      months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
      month: 'الشهر',
      jobs: { light: 'شغل خفيف', moderate: 'شغل متوسط', heavy: 'شغل شاق' },
      cols: ['الساعة', 'WBGT', 'الراحة', 'دقايق شغل'],
      h: 'س',
      min: 'دقيقة',
      c: '°م',
      say: function (s) {
        var unsafe = s.unsafeHours;
        var range = '';
        if (unsafe.length) {
          range = ' من ' + unsafe[0] + ':00 لـ' + (unsafe[unsafe.length - 1] + 1) + ':00 النموذج مابيديش ولا دقيقة شغل من غير راحة كاملة.';
        }
        return 'اليوم كله <b><bdi dir="ltr">13</bdi></b> ساعة نهار، منها <b><bdi dir="ltr">' + s.workHours.toFixed(1) + '</bdi></b> شغل فعلي. أخطر ساعة <b><bdi dir="ltr">' + s.worst.hour + ':00</bdi></b> بـ WBGT <b><bdi dir="ltr">' + s.worst.wbgt.toFixed(1) + '°</bdi></b>، يعني راحة <b><bdi dir="ltr">' + Math.round(s.worst.rest * 100) + '%</bdi></b> من الساعة.' + range;
      }
    },
    en: {
      title: 'work in the sun',
      lede: 'Heat is not one number. Humidity stops sweat from cooling you, direct sun adds a radiant load, and hard work makes its own heat. The measure is WBGT, and the limits are published as a work/rest cycle. This walks the day hour by hour and counts the working hours this model gives.',
      hours: 'modeled working hours in this example',
      ofday: 'out of a 13-hour day',
      worst: 'highest WBGT of the day',
      rest: 'rest out of the hour',
      curve: 'the day, hour by hour',
      curvecap: 'The red line is the continuous-work limit for this kind of work. Above it you need rest; a full degree above it is all rest.',
      year: 'the whole year',
      yearcap: 'The same work in the same city, month by month. The gap between January and July is the gap between a normal day and a cut-down one.',
      inputs: 'the work',
      table: 'the table',
      limits: 'Honest limits',
      limitsList: [
        'A typical month: daily maximum and minimum and a mean humidity from general climate tables, not a forecast for one day.',
        'WBGT is computed from well-known approximations: wet bulb (Stull) and globe temperature (Hunter-Minyard), which is less precise than a real WBGT meter.',
        'Continuous-work limits follow ISO 7243 / ACGIH tables for an acclimatised worker: 30 C light, 26 C moderate, 23 C heavy. The rule that each 25% of rest buys 0.5 C is a simplification in this model, not a matching published table.',
        'No clothing detail, no wind, no shade, no spray cooling, and no individual health conditions.',
        'The day runs 6:00 to 18:00 only, with no night work and no overlapping shifts.',
        'The point is comparing months, cities and kinds of work, not a medical decision or a compensation calculation.'
      ],
      warn: 'Warning: this is a modelled estimate from a typical climate month, an acclimatised worker and a simplified rest rule. It is not a site safety decision. A field decision needs WBGT measured on site, plus an assessment of the work, the clothing and the individual.',
      foot: 'Open source · code on GitHub · MIT licence',
      lang: 'العربية',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      month: 'month',
      jobs: { light: 'light work', moderate: 'moderate work', heavy: 'heavy work' },
      cols: ['hour', 'WBGT', 'rest', 'work min'],
      h: 'h',
      min: 'min',
      c: 'C',
      say: function (s) {
        var unsafe = s.unsafeHours;
        var range = '';
        if (unsafe.length) {
          range = ' From ' + unsafe[0] + ':00 to ' + (unsafe[unsafe.length - 1] + 1) + ':00 the model gives no working minute without full rest.';
        }
        return 'The day is <b><bdi dir="ltr">13</bdi></b> hours long and only <b><bdi dir="ltr">' + s.workHours.toFixed(1) + '</bdi></b> of them are real work. The worst hour is <b><bdi dir="ltr">' + s.worst.hour + ':00</bdi></b> at WBGT <b><bdi dir="ltr">' + s.worst.wbgt.toFixed(1) + '</bdi></b>, which needs <b><bdi dir="ltr">' + Math.round(s.worst.rest * 100) + '%</bdi></b> of the hour as rest.' + range;
      }
    }
  };

  var PRESETS = [
    { ar: 'يوليو — شغل متوسط', en: 'July, moderate', p: { city: 'cairo', month: 6, job: 'moderate' } },
    { ar: 'يوليو — شغل شاق', en: 'July, heavy', p: { city: 'cairo', month: 6, job: 'heavy' } },
    { ar: 'أسوان — شغل شاق', en: 'Aswan, heavy', p: { city: 'aswan', month: 6, job: 'heavy' } },
    { ar: 'الإسكندرية — شغل شاق', en: 'Alexandria, heavy', p: { city: 'alexandria', month: 6, job: 'heavy' } },
    { ar: 'يناير — شغل متوسط', en: 'January, moderate', p: { city: 'cairo', month: 0, job: 'moderate' } }
  ];

  function setup(cv, hCss) {
    var dpr = window.devicePixelRatio || 1;
    var w = cv.clientWidth || 520;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(hCss * dpr);
    cv.style.height = hCss + 'px';
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, hCss);
    return { ctx: ctx, w: w, h: hCss };
  }

  function drawCurve(s) {
    var box = setup($('curve'), 290);
    var ctx = box.ctx, W = box.w, H = box.h;
    var padL = 42, padR = 14, padT = 16, padB = 32;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var ymin = 12, ymax = 34;
    var px = function (h) { return padL + (h - 6) / 12 * plotW; };
    var py = function (v) { return padT + plotH - (v - ymin) / (ymax - ymin) * plotH; };

    ctx.fillStyle = '#0f1620';
    ctx.fillRect(padL, padT, plotW, plotH);

    // too hot band
    ctx.fillStyle = 'rgba(226,112,95,0.10)';
    ctx.fillRect(padL, py(ymax), plotW, py(s.limit) - py(ymax));

    ctx.strokeStyle = '#1e2836';
    ctx.fillStyle = '#8fa1b6';
    ctx.font = '10px system-ui, sans-serif';
    [12, 18, 24, 30, 34].forEach(function (v) {
      ctx.beginPath(); ctx.moveTo(padL, py(v)); ctx.lineTo(W - padR, py(v)); ctx.stroke();
      ctx.textAlign = 'end';
      ctx.fillText(v + '', padL - 6, py(v) + 3);
    });

    // the limit
    ctx.strokeStyle = '#e2705f';
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(padL, py(s.limit)); ctx.lineTo(W - padR, py(s.limit)); ctx.stroke();
    ctx.setLineDash([]);

    // the day
    ctx.beginPath();
    s.rows.forEach(function (r, i) {
      if (i === 0) ctx.moveTo(px(r.hour), py(r.wbgt));
      else ctx.lineTo(px(r.hour), py(r.wbgt));
    });
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.fillStyle = '#e9eef6';
    ctx.beginPath();
    ctx.arc(px(s.worst.hour), py(s.worst.wbgt), 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#8fa1b6';
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    [6, 9, 12, 15, 18].forEach(function (h) {
      ctx.fillText(h + ':00', px(h), H - 12);
    });
  }

  function drawYear() {
    var box = setup($('year'), 290);
    var ctx = box.ctx, W = box.w, H = box.h;
    var padL = 30, padR = 12, padT = 16, padB = 32;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var vals = M.yearly(state.city, state.job);
    var slot = plotW / 12;
    var barW = Math.min(18, slot * 0.55);
    var maxV = 13;

    ctx.fillStyle = '#0f1620';
    ctx.fillRect(padL, padT, plotW, plotH);

    ctx.strokeStyle = '#1e2836';
    ctx.fillStyle = '#8fa1b6';
    ctx.font = '10px system-ui, sans-serif';
    for (var i = 0; i <= 4; i++) {
      var v = maxV * i / 4;
      ctx.beginPath(); ctx.moveTo(padL, padT + plotH - (v / maxV) * plotH);
      ctx.lineTo(W - padR, padT + plotH - (v / maxV) * plotH); ctx.stroke();
      ctx.textAlign = 'end';
      ctx.fillText(v.toFixed(0), padL - 6, padT + plotH - (v / maxV) * plotH + 3);
    }

    vals.forEach(function (v, k) {
      var h = (v / maxV) * plotH;
      var x = padL + slot * k + slot / 2 - barW / 2;
      ctx.fillStyle = k === state.month ? '#e2705f' : '#63c08a';
      ctx.fillRect(x, padT + plotH - h, barW, h);
      ctx.fillStyle = '#8fa1b6';
      ctx.font = '10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(I18N[lang].months[k].slice(0, 3), padL + slot * k + slot / 2, H - 12);
    });
  }

  function buildPresets() {
    var host = $('presets');
    host.innerHTML = '';
    PRESETS.forEach(function (pr, idx) {
      var b = document.createElement('button');
      b.textContent = pr[lang];
      b.setAttribute('data-idx', idx);
      b.addEventListener('click', function () {
        Object.keys(pr.p).forEach(function (k) { state[k] = pr.p[k]; });
        syncInputs();
        markPreset(idx);
        render();
      });
      host.appendChild(b);
    });
    markPreset(0);
  }

  function markPreset(idx) {
    Array.prototype.forEach.call($('presets').children, function (b) {
      b.classList.toggle('on', String(idx) !== 'null' && b.getAttribute('data-idx') === String(idx));
    });
  }

  function buildCities() {
    var host = $('cities');
    host.innerHTML = '';
    Object.keys(M.CITIES).forEach(function (key) {
      var b = document.createElement('button');
      b.textContent = M.CITIES[key][lang];
      b.setAttribute('data-key', key);
      b.addEventListener('click', function () {
        state.city = key;
        Array.prototype.forEach.call(host.children, function (x) {
          x.classList.toggle('on', x.getAttribute('data-key') === key);
        });
        markPreset(null);
        render();
      });
      host.appendChild(b);
    });
    Array.prototype.forEach.call(host.children, function (x) {
      x.classList.toggle('on', x.getAttribute('data-key') === state.city);
    });
  }

  function buildControls() {
    var host = $('controls');
    host.innerHTML = '';
    var wrap = document.createElement('div');
    wrap.className = 'ctl';
    wrap.innerHTML = '<label for="c-month"><span id="l-month"></span><b id="v-month"></b></label>' +
      '<input type="range" id="c-month" min="0" max="11" step="1">';
    host.appendChild(wrap);
    var input = wrap.querySelector('input');
    input.value = state.month;
    input.addEventListener('input', function () {
      state.month = parseInt(input.value, 10);
      markPreset(null);
      render();
    });

    var jobs = document.createElement('div');
    jobs.className = 'cities';
    Object.keys(M.JOBS).forEach(function (key) {
      var b = document.createElement('button');
      b.textContent = I18N[lang].jobs[key];
      b.setAttribute('data-key', key);
      b.addEventListener('click', function () {
        state.job = key;
        Array.prototype.forEach.call(jobs.children, function (x) {
          x.classList.toggle('on', x.getAttribute('data-key') === key);
        });
        markPreset(null);
        render();
      });
      jobs.appendChild(b);
    });
    host.appendChild(jobs);
    Array.prototype.forEach.call(jobs.children, function (x) {
      x.classList.toggle('on', x.getAttribute('data-key') === state.job);
    });
  }

  function syncInputs() {
    var el = $('c-month');
    if (el && String(el.value) !== String(state.month)) el.value = state.month;
    Array.prototype.forEach.call($('controls').querySelectorAll('.cities button'), function (x) {
      x.classList.toggle('on', x.getAttribute('data-key') === state.job);
    });
    Array.prototype.forEach.call($('cities').children, function (x) {
      x.classList.toggle('on', x.getAttribute('data-key') === state.city);
    });
  }

  function render() {
    var T = I18N[lang];
    var s = M.summary(state.city, state.month, state.job);

    $('v-hours').textContent = s.workHours.toFixed(1);
    $('v-worst').textContent = s.worst.hour + ':00';
    $('t-rest').textContent = 'WBGT ' + s.worst.wbgt.toFixed(1) + '\u00B0 \u00B7 ' + T.rest + ' ' + Math.round(s.worst.rest * 100) + '%';
    $('verdict').innerHTML = T.say(s);
    $('v-month').textContent = T.months[state.month];
    $('l-month').textContent = T.month;

    drawCurve(s);
    drawYear();

    var head = $('thead');
    head.innerHTML = '';
    T.cols.forEach(function (c) {
      var th = document.createElement('th');
      th.textContent = c;
      head.appendChild(th);
    });

    var tb = $('tbody');
    tb.innerHTML = '';
    s.rows.forEach(function (r) {
      var tr = document.createElement('tr');
      if (r.rest >= 0.999) tr.className = 'hot';
      [r.hour + ':00', r.wbgt.toFixed(1), Math.round(r.rest * 100) + '%', Math.round(r.work * 60)].forEach(function (v, i) {
        var td = document.createElement('td');
        if (i > 0) td.className = 'n';
        td.textContent = v;
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
  }

  function applyLang() {
    var T = I18N[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('lang').textContent = T.lang;
    $('t-title').textContent = T.title;
    $('t-lede').textContent = T.lede;
    $('t-warn').textContent = T.warn;
    $('t-hours').textContent = T.hours;
    $('t-ofday').textContent = T.ofday;
    $('t-worst').textContent = T.worst;
    $('t-curve').textContent = T.curve;
    $('t-curvecap').textContent = T.curvecap;
    $('t-year').textContent = T.year;
    $('t-yearcap').textContent = T.yearcap;
    $('t-inputs').textContent = T.inputs;
    $('t-table').textContent = T.table;
    $('t-limits').textContent = T.limits;
    var ul = $('limits-list');
    ul.innerHTML = '';
    T.limitsList.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    });
    $('t-foot').innerHTML = T.foot.replace('GitHub', '<a href="https://github.com/shenoudaemad/heat-work">GitHub</a>');
    buildPresets();
    buildCities();
    buildControls();
    render();
  }

  $('lang').addEventListener('click', function () {
    lang = lang === 'ar' ? 'en' : 'ar';
    applyLang();
  });

  var q = (location.search.match(/[?&]lang=(ar|en)/) || [])[1];
  if (q) lang = q;

  applyLang();
})();
