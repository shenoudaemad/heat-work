# heat-work · الشغل في الشمس

**الحرارة مش رقم واحد: الرطوبة بتمنع العرق يبرّد، والشمس بتحمّل الجسم حرارة إشعاعية، والشغل الشاق بيولّد حرارة من جوه. الأداة بتحسب WBGT لليوم كله ساعة بساعة، وتقولك الساعات اللي ينفع تشتغل فيها فعلًا وإيه الراحة اللي لازم تاخدها.**

**Heat is not one number: humidity stops sweat from cooling you, direct sun adds a radiant load, and hard work makes its own heat. This walks a working day hour by hour in WBGT and says how many hours are really workable and what rest the rest of the day needs.**

جرّبها في ٣٠ ثانية: <https://shenoudaemad.github.io/heat-work/>

Try it in 30 seconds: <https://shenoudaemad.github.io/heat-work/?lang=en>

---

## المشكلة · The problem

يوم يوليو في القاهرة: ٣٥ درجة في الظل. لكن اللي بيحدد إذا كان حد يقدر يشتغل في الشمس مش الحرارة لوحدها — الرطوبة بتقلل تبريد العرق، والشمس المباشرة بتحمّل الجسم حرارة إشعاعية، والشغل الشاق بيولّد حرارة داخلية. المقياس اللي بيجمع التلاتة هو WBGT، والحدود المنشورة (ISO 7243 و ACGIH) بتدي دورة شغل وراحة لكل نوع شغل. النتيجة على أرض الواقع: شغل متوسط في القاهرة في يوليو بيسيب **٦٫١ ساعة شغل آمنة من ١٣**، ومن ١٢ الضهر لـ٦ المغرب مفيش دقيقة آمنة من غير راحة كاملة.

A July day in Cairo: 35 °C in the shade. What decides whether someone can work in the sun is not the temperature alone — humidity cuts sweat cooling, direct sun adds a radiant load, and hard work makes its own heat. WBGT is the measure that combines the three, and the published limits (ISO 7243, ACGIH) give a work/rest cycle for each kind of work. On the ground: moderate work in Cairo in July leaves **6.1 safe working hours out of 13**, and from noon to 6 pm there is no safe minute without full rest.

## الموديل · The model

- جو اليوم: حرارة عظمى وصغرى للشهر، ومنحنى يومي، ورطوبة مشتقة من نقطة ندى ثابتة (الرطوبة بتقل لما الحرارة تطلع).
- الشمس: موضع الشمس بمعادلات NOAA، وإشعاع سماوي صافي بمعادلة جوية بسيطة.
- WBGT = ٠٫٧ × البصلة الرطبة + ٠٫٢ × حرارة الكرة + ٠٫١ × حرارة الهوا. البصلة الرطبة بصيغة Stull، وحرارة الكرة بصيغة Hunter-Minyard.
- حد الشغل المتواصل للعامل المتأقلم: ٣٠° للشغل الخفيف، ٢٦° للمتوسط، ٢٣° للشاق، وكل ٢٥٪ راحة بتشتري ٠٫٥° زيادة.
- ساعات الشغل الآمنة = مجموع (١ − نسبة الراحة) على اليوم من ٦ لـ٦.

- The day: the month's maximum and minimum, a daily curve, and humidity derived from a fixed dew point.
- The sun: NOAA solar position and a simple clear-sky irradiance model.
- WBGT = 0.7 × wet bulb + 0.2 × globe + 0.1 × dry bulb, with the Stull wet-bulb formula and the Hunter-Minyard globe formula.
- Continuous-work limits for an acclimatised worker: 30 °C light, 26 °C moderate, 23 °C heavy, and each 25% of rest buys 0.5 °C.
- Safe hours = the sum of (1 − rest share) over the 6 am to 6 pm day.

## أرقام محسوبة · Computed numbers

| الحالة · Case | ساعات آمنة · Safe hours | أخطر ساعة · Worst hour | WBGT |
| --- | --- | --- | --- |
| القاهرة، يوليو، شغل خفيف · Cairo, light | ١٣٫٠ من ١٣ | ٣ م | ٢٨٫٦ |
| القاهرة، يوليو، شغل متوسط · Cairo, moderate | ٦٫١ | ٣ م | ٢٨٫٦ |
| القاهرة، يوليو، شغل شاق · Cairo, heavy | ٤٫٠ | ٣ م | ٢٨٫٦ |
| أسوان، يوليو، شغل شاق · Aswan, heavy | ٣٫٣ | ٣ م | ٢٩٫٥ |
| الإسكندرية، يوليو، شغل شاق · Alexandria, heavy | ٢٫٩ | ٢ م | ٢٨٫١ |
| القاهرة، يناير، شغل متوسط · Cairo, January | ١٣٫٠ | ٣ م | ١٤٫١ |

الإسكندرية أبرد من القاهرة بدرجات، وأخطر للشغل الشاق: الرطوبة هناك بتقلل تبريد العرق أكتر من اللي الحرارة بتوفره. ده مش إحساس، ده الفرق بين ٢٫٩ ساعة و٤ ساعات.

Alexandria is several degrees cooler than Cairo and worse for heavy work: its humidity cuts sweat cooling by more than the lower temperature buys. That is not a feeling; it is the difference between 2.9 hours and 4.

## جرّبها · Run it

افتح اللينك فوق، أو نزّل الريبو وافتح `index.html` — مفيش مكتبات ولا مفاتيح.

```bash
git clone https://github.com/shenoudaemad/heat-work
cd heat-work
python3 model.py      # يوليو في القاهرة وأسوان، تلات أنواع شغل
python3 verify.py     # فحوصات الموديل
```

## الفحوصات · What is verified

`verify.py` بيعدّي ٢٢ فحص: إن البصلة الرطبة عمرها ما بتعدي الجافة وبتساويها عند رطوبة ١٠٠٪، الإشعاع السماوي (صفر بالليل، ذروة وقت الضهر)، إن حرارة الكرة في الشمس أعلى من الهوا وبالليل قريبة منه، ترتيب المدن والأشهر، إن نسبة الراحة بتزيد مع الحرارة وبتبقى ١٠٠٪ عند الحد + درجة، إن كل ساعة إما شغل أو راحة، إن الشغل الأشد بيسيب ساعات أقل، وإن يوليو أسوأ شهر في القاهرة.

`verify.py` runs 22 checks: the wet bulb never passing the dry bulb and meeting it at 100% humidity, clear-sky irradiance (zero at night, peaking at noon), the globe reading hotter than the air in sun and near it at night, the ordering of cities and months, the rest share rising with heat and reaching 100% one degree above the limit, every hour being work or rest, harder work leaving fewer hours, and July being Cairo's worst month.

## الحدود الصادقة · Honest limits

- جو نموذجي للشهر من جداول مناخية عامة، مش نشرة جوية ليوم معيّن.
- WBGT بصيغ تقريبية معروفة، أقل دقة من جهاز WBGT حقيقي.
- حدود الشغل من جداول ISO 7243 / ACGIH للعامل المتأقلم، ومفيش تفصيل للملابس ولا للرياح ولا للظل ولا للرش.
- مفيش ظروف صحية فردية ولا عمر ولا وزن ولا تأقلم جزئي.
- اليوم من ٦ لـ٦ بس، ومفيش شغل ليلي ولا ورديات متداخلة.
- الهدف مقارنة أشهر ومدن وأنواع شغل، مش قرار طبي ولا حساب تعويض.

- A typical month from general climate tables, not a forecast for one day.
- WBGT from well-known approximations, less precise than a real WBGT meter.
- Limits from ISO 7243 / ACGIH tables for an acclimatised worker, with no clothing, wind, shade or spray detail.
- No individual health conditions, age, weight or partial acclimatisation.
- The day is 6 am to 6 pm only, with no night work and no overlapping shifts.
- The point is comparing months, cities and kinds of work, not a medical decision or a compensation calculation.

## الرخصة · Licence

MIT.
