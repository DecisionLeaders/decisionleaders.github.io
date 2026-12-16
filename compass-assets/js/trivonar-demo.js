/* ============================================================
   TRIVONAR demo — logic, fictional data and interaction carried
   over from the Codex project "Decision Leaders — Compass"
   (13-Decision-Leaders-Compass.html, supplied by Mohammed):
   three fictional projects, six months each, planned vs actual,
   gap in points, risk level, suggested action and its reason.
   Presentation and motion are Studio Edition's own: porcelain /
   navy / gold, GSAP scroll entrance, chart lines draw on first
   entry, values morph on change, hover/focus month readout,
   English first by default, with full Arabic and mirrored RTL chart.
   ============================================================ */
(function(){
  "use strict";
  var section = document.getElementById("trivonarDemo");
  if(!section) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* rows: [planned, actual, risk, issueAr, issueEn, actionAr, actionEn, reasonAr, reasonEn] */
  var scenarios = [
    [
      [8,8,0,'توقيت وصول معدات الحفر','Excavator delivery slots','ثبّت مواعيد التوريد مع المقاول.','Confirm equipment slots with the contractor.','الحفر يسير حسب الخطة، وحجز المعدات يحمي موعد الأساسات.','Excavation is on plan. Reserved equipment will protect the start of foundation work.'],
      [18,16,1,'بطء صبّ الأساسات','Slow foundation pours','خصّص مضخة إضافية لأيام الصبّ.','Assign an extra pump on pour days.','تأخّر العمل نقطتين بسبب انتظار المضخة المشتركة.','Waiting for a shared pump has cost two points of progress.'],
      [32,30,1,'تأخّر توريد حديد التسليح','Late steel deliveries','اطلب دفعات أسبوعية أصغر.','Request smaller weekly deliveries.','الفارق ما زال نقطتين، ووصول الحديد دفعة واحدة يعطّل تجهيز الطابق التالي.','The two-point gap persists. Waiting for the full shipment holds up the next floor.'],
      [46,41,1,'تأخّر اعتماد عيّنات الزجاج','Slow glass sample approvals','حدّد موعدًا لاعتماد عيّنات الواجهة.','Schedule a façade sample review.','اتسع التأخّر إلى خمس نقاط، والمورّد ينتظر اعتماد العيّنة لبدء التصنيع.','The gap has grown to five points. Production needs an approved sample.'],
      [60,50,2,'تجمّد تصنيع الواجهة','Façade production on hold','اجمع المصمّم والمورّد لحسم المواصفات.','Bring the designer and supplier together to settle specifications.','تضاعف الفارق إلى عشر نقاط، ولم يبدأ تصنيع الزجاج.','The gap has doubled to ten points and glass production has yet to start.'],
      [72,58,2,'تعطّل تركيب الواجهة الزجاجية','Glazing work is blocked','احسم اعتماد الزجاج خلال 48 ساعة.','Resolve the glass approval within 48 hours.','اتسع التأخّر من 10 إلى 14 نقطة. إغلاق الواجهة شرط لبدء التشطيبات الداخلية.','The gap grew from 10 to 14 points. Interior work depends on sealing the façade.']
    ],[
      [9,10,0,'تنسيق مسارات الخدمات','Utility route coordination','اعتمد المسارات قبل صبّ السقف.','Approve utility routes before casting the slab.','التقدّم بنقطة واحدة يتيح وقتًا لمراجعة نقاط العبور دون تأخير التنفيذ.','A one-point lead gives the team time to verify service openings before the pour.'],
      [20,20,0,'تعارض مواعيد الفحص','Overlapping inspections','وزّع أعمال الفحص على يومين.','Stagger inspections over two days.','العمل مطابق للخطة، لكن فريقًا واحدًا يفحص جناحين.','Progress is on plan, but one team must inspect both wings.'],
      [31,32,0,'جاهزية غرف التصوير','Imaging room readiness','أبقِ اختبار العزل في موعده.','Keep the shielding test on schedule.','تجهيز الغرف متقدّم بنقطة والاختبار مطلوب قبل تركيب الأجهزة.','Fit-out is one point ahead. Testing is required before equipment installation.'],
      [43,42,1,'تأخّر تأكيد موعد الشحن','Unconfirmed shipment date','اطلب تأكيدًا خطيًا لموعد الشحن.','Request written confirmation of shipment.','تراجع المشروع إلى نقطة دون الخطة، وموعد التركيب يعتمد على الشحن.','Progress is now a point behind. Installation depends on shipment timing.'],
      [54,52,1,'ازدحام برنامج التركيب','Installation backlog','احجز فريق تركيب احتياطيًا.','Reserve a backup installation team.','زاد التأخّر إلى نقطتين، وتزامن تركيب الأجهزة في جناحين.','The gap is now two points. Two wings need installations at the same time.'],
      [65,63,1,'احتمال تأخّر أجهزة التصوير','Imaging equipment may arrive late','قدّم تجهيز الغرف المتاحة هذا الأسبوع.','Prepare the available rooms this week.','التأخّر ثابت عند نقطتين. يمكن لفريق التركيب العمل هناك حتى وصول أجهزة التصوير.','The gap is holding at two points. The crew can work in those rooms while awaiting scanners.']
    ],[
      [10,11,0,'وصول حوامل الألواح','Delivery of panel mounts','أكّد تسليم الدفعة التالية.','Confirm the next delivery.','يتقدّم تجهيز الموقع بنقطة ويحتاج فريق التركيب إلى الحوامل فورًا.','Site preparation is one point ahead and installers will need the mounts shortly.'],
      [21,19,1,'تأخّر تثبيت الحوامل','Mount installation delay','أعد توزيع فريق التثبيت على الصفوف المتاحة.','Move installers to the available rows.','تأخر التنفيذ نقطتين لأن جزءًا من الموقع ما زال تحت التسوية.','Progress is two points behind because part of the site is still being graded.'],
      [34,34,0,'جدولة فحص التوصيلات','Wiring inspection schedule','ثبّت موعدًا للفحص بعد كل صف.','Schedule an inspection for each row.','عاد التنفيذ إلى الخطة. الفحص التدريجي يقلّل إعادة العمل لاحقًا.','Progress is back on plan. Inspecting each row reduces later rework.'],
      [47,49,0,'توافر معدّات الاختبار','Testing equipment availability','احجز معدّات الاختبار مبكرًا.','Book test equipment early.','التركيب متقدّم بنقطتين، وقد تصبح المعدّات مطلوبة قبل موعدها.','Installation is two points ahead. The team may need test equipment sooner.'],
      [62,65,0,'تنسيق موعد ربط الشبكة','Grid connection timing','أرسل جدول الإنجاز المحدّث لمشغّل الشبكة.','Send the revised schedule to the grid operator.','المحطة متقدّمة بثلاث نقاط وموعد الربط ما زال مبنيًا على الخطة الأصلية.','The plant is three points ahead. The grid connection still follows the original schedule.'],
      [78,82,0,'انتظار فحص الربط بالشبكة','Grid connection inspection pending','اطلب تقديم موعد فحص الربط.','Request an earlier grid inspection.','التنفيذ متقدّم بأربع نقاط. تقديم الفحص يقلّل وقت انتظار التشغيل.','Work is four points ahead. An earlier inspection shortens the wait for commissioning.']
    ]
  ];
  var projectNames = [['برج الأفق','Horizon Tower'],['مستشفى الواحة','Oasis Hospital'],['محطة شمسية','Solar Plant']];
  var months = [['يناير','January','Jan'],['فبراير','February','Feb'],['مارس','March','Mar'],['أبريل','April','Apr'],['مايو','May','May'],['يونيو','June','Jun']];
  var riskNames = [['مخاطر منخفضة','Low risk'],['مخاطر متوسطة','Medium risk'],['مخاطر عالية','High risk']];

  var panel = document.getElementById("triPanel");
  var report = document.getElementById("triReport");
  var chart = document.getElementById("triChart");
  var plot = document.getElementById("triPlot");
  var tip = document.getElementById("triTip");
  var slice = document.getElementById("triSlice");
  var planPath = document.getElementById("triPlan");
  var actualPath = document.getElementById("triActualLine");
  var fillPath = document.getElementById("triFill");
  var projectBtns = Array.prototype.slice.call(section.querySelectorAll("[data-tri-project]"));
  var monthBtns = Array.prototype.slice.call(section.querySelectorAll("[data-tri-month]"));
  var el = {
    name: document.getElementById("triProjectName"),
    asof: document.getElementById("triAsof"),
    planned: document.getElementById("triPlanned"),
    actual: document.getElementById("triActual"),
    gap: document.getElementById("triGap"),
    risk: document.getElementById("triRisk"),
    action: document.getElementById("triAction"),
    reason: document.getElementById("triReason"),
    spoken: document.getElementById("triSpoken"),
    monthsGroup: document.getElementById("triMonths")
  };

  var project = 0, period = 5;
  function arabic(){ return document.documentElement.lang !== "en"; }
  function tr(ar, en){ return arabic() ? ar : en; }
  function pct(v){ return Math.round(v) + (arabic() ? "٪" : "%"); }
  function signed(v){ v = Math.round(v); return v > 0 ? "+" + v : v < 0 ? "−" + Math.abs(v) : "0"; }
  function monthName(i){ return tr(months[i][0], months[i][1]); }
  function xFor(i){ return i * 100; } /* time axis is LTR in both languages: Jan left, Jun right, progress rises */

  /* markers: actual (gold) + planned (hollow) */
  var actualDots = [], planDots = [];
  months.forEach(function(){
    var p = document.createElement("i"); p.className = "tri-dot plan"; plot.appendChild(p); planDots.push(p);
    var a = document.createElement("i"); a.className = "tri-dot"; plot.appendChild(a); actualDots.push(a);
  });

  function targetPoints(){
    return scenarios[project].map(function(row, i){
      return { x: xFor(i), plan: 200 - 2 * row[0], actual: 200 - 2 * row[1],
               planV: row[0], actualV: row[1] };
    });
  }
  var currentPoints = targetPoints();
  function paint(points){
    var line = function(key){
      return "M" + points.map(function(pt){ return pt.x.toFixed(1) + " " + pt[key].toFixed(1); }).join("L");
    };
    var actual = line("actual");
    planPath.setAttribute("d", line("plan"));
    actualPath.setAttribute("d", actual);
    var first = points[0], last = points[points.length - 1];
    fillPath.setAttribute("d", actual + "L" + last.x.toFixed(1) + " 200H" + first.x.toFixed(1) + "Z");
    points.forEach(function(pt, i){
      var left = (pt.x / 5) + "%";
      actualDots[i].style.left = left;
      actualDots[i].style.bottom = pt.actualV + "%";
      planDots[i].style.left = left;
      planDots[i].style.bottom = pt.planV + "%";
    });
    currentPoints = points;
  }

  var chartAnim = 0;
  function morphChart(){
    var next = targetPoints();
    cancelAnimationFrame(chartAnim);
    if(reduced){ paint(next); return; }
    var from = currentPoints.map(function(pt){ return { x: pt.x, plan: pt.plan, actual: pt.actual, planV: pt.planV, actualV: pt.actualV }; });
    var begin = null, dur = 680;
    function step(now){
      if(begin === null) begin = now;
      var p = Math.min(1, (now - begin) / dur);
      var f = 1 - Math.pow(1 - p, 3);
      paint(from.map(function(pt, i){
        return {
          x: pt.x + (next[i].x - pt.x) * f,
          plan: pt.plan + (next[i].plan - pt.plan) * f,
          actual: pt.actual + (next[i].actual - pt.actual) * f,
          planV: pt.planV + (next[i].planV - pt.planV) * f,
          actualV: pt.actualV + (next[i].actualV - pt.actualV) * f
        };
      }));
      if(p < 1) chartAnim = requestAnimationFrame(step);
    }
    chartAnim = requestAnimationFrame(step);
  }

  var shown = { planned: 72, actual: 58, gap: -14 };
  var numAnim = 0;
  function paintNumbers(){
    el.planned.textContent = pct(shown.planned);
    el.actual.textContent = pct(shown.actual);
    el.gap.textContent = signed(shown.gap);
  }
  function animateNumbers(to){
    cancelAnimationFrame(numAnim);
    if(reduced){ shown = { planned: to.planned, actual: to.actual, gap: to.gap }; paintNumbers(); return; }
    var from = { planned: shown.planned, actual: shown.actual, gap: shown.gap };
    var begin = null, dur = 560;
    function step(now){
      if(begin === null) begin = now;
      var p = Math.min(1, (now - begin) / dur);
      var f = 1 - Math.pow(1 - p, 3);
      shown = {
        planned: from.planned + (to.planned - from.planned) * f,
        actual: from.actual + (to.actual - from.actual) * f,
        gap: from.gap + (to.gap - from.gap) * f
      };
      paintNumbers();
      if(p < 1) numAnim = requestAnimationFrame(step);
    }
    numAnim = requestAnimationFrame(step);
  }

  function render(opts){
    opts = opts || {};
    var rows = scenarios[project], r = rows[period], gap = r[1] - r[0];
    projectBtns.forEach(function(b, i){
      var sev = scenarios[i][period][2];
      b.setAttribute("aria-pressed", String(project === i));
      b.setAttribute("data-risk", String(sev));
      b.querySelector("[data-tri-risk-text]").textContent = tr(riskNames[sev][0], riskNames[sev][1]);
    });
    el.name.textContent = tr(projectNames[project][0], projectNames[project][1]);
    el.asof.textContent = tr("تقرير " + monthName(period), monthName(period) + " report");
    el.gap.setAttribute("data-delta", String(Math.sign(gap)));
    report.setAttribute("data-risk", String(r[2]));
    el.risk.textContent = tr(riskNames[r[2]][0], riskNames[r[2]][1]) + " · " + tr(r[3], r[4]);
    el.action.textContent = tr(r[5], r[6]);
    el.reason.textContent = tr(r[7], r[8]);
    section.querySelectorAll(".tri-gridlines span").forEach(function(s){
      s.setAttribute("data-label", pct(+s.getAttribute("data-pct")));
    });
    monthBtns.forEach(function(b, i){
      b.textContent = tr(months[i][0], months[i][2]);
      b.setAttribute("aria-label",
        monthName(i) + tr("، ", ", ") + tr("المخطط ", "Planned ") + pct(rows[i][0]) +
        tr("، الفعلي ", ", actual ") + pct(rows[i][1]));
      b.setAttribute("aria-pressed", String(period === i));
      actualDots[i].classList.toggle("selected", period === i);
    });
    el.monthsGroup.setAttribute("aria-label", tr("عرض تقرير الشهر", "View monthly report"));
    chart.setAttribute("aria-label", tr(
      "رسم الفعلي مقابل المخطط ل" + projectNames[project][0] + " من يناير إلى يونيو",
      "Actual versus planned chart for " + projectNames[project][1] + ", January to June"));
    slice.style.left = (xFor(period) / 5) + "%";
    animateNumbers({ planned: r[0], actual: r[1], gap: gap });
    if(opts.chart) morphChart();
    el.spoken.textContent = [el.name.textContent, monthBtns[period].getAttribute("aria-label"),
      el.risk.textContent, el.action.textContent, el.reason.textContent].join(". ");
  }

  /* hover / focus readout */
  function showTip(i){
    var row = scenarios[project][i];
    tip.innerHTML = "<b>" + monthName(i) + "</b>" +
      tr("المخطط ", "Planned ") + "<span class=\"latn\">" + pct(row[0]) + "</span>" +
      tr(" · الفعلي ", " · Actual ") + "<span class=\"latn\">" + pct(row[1]) + "</span>" +
      tr(" · الفرق ", " · Gap ") + "<span class=\"latn\">" + signed(row[1] - row[0]) + "</span>";
    var chartRect = chart.getBoundingClientRect();
    var plotRect = plot.getBoundingClientRect();
    var x = plotRect.left - chartRect.left + (xFor(i) / 500) * plotRect.width;
    var y = plotRect.top - chartRect.top + (1 - row[1] / 100) * plotRect.height;
    var halfTip = tip.offsetWidth / 2 + 8;
    x = Math.max(halfTip, Math.min(chartRect.width - halfTip, x));
    tip.style.left = x + "px";
    tip.style.top = Math.max(64, y) + "px";
    tip.classList.add("show");
    monthBtns.forEach(function(b, k){ b.classList.toggle("target", k === i); });
    actualDots.forEach(function(d, k){ d.classList.toggle("target", k === i); });
  }
  function hideTip(){
    tip.classList.remove("show");
    monthBtns.forEach(function(b){ b.classList.remove("target"); });
    actualDots.forEach(function(d){ d.classList.remove("target"); });
  }
  function nearestMonth(clientX){
    var rect = plot.getBoundingClientRect();
    var ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Math.round(ratio * (months.length - 1));
  }
  chart.addEventListener("pointermove", function(e){
    if(e.pointerType !== "touch") showTip(nearestMonth(e.clientX));
  }, { passive: true });
  chart.addEventListener("pointerleave", hideTip);
  chart.addEventListener("click", function(e){
    var i = nearestMonth(e.clientX);
    period = i; render();
    showTip(i);
  });

  projectBtns.forEach(function(b, i){
    b.addEventListener("click", function(){
      var changed = project !== i;
      project = i; hideTip(); render({ chart: changed });
    });
  });
  monthBtns.forEach(function(b, i){
    b.addEventListener("click", function(){
      period = i; render();
      showTip(i);
    });
    b.addEventListener("pointerenter", function(e){ if(e.pointerType !== "touch") showTip(i); });
    b.addEventListener("focus", function(){ showTip(i); });
    b.addEventListener("blur", hideTip);
  });
  section.addEventListener("pointerleave", hideTip);
  window.addEventListener("resize", hideTip, { passive: true });
  document.addEventListener("dl:language", function(){ hideTip(); render({ chart: true }); });

  paint(currentPoints);
  render();

  /* scroll choreography, same system as the rest of the site:
     content is fully readable by default; motion is layered on top */
  if(window.gsap && window.ScrollTrigger && !reduced){
    gsap.registerPlugin(ScrollTrigger);
    var rtl = function(){ return document.documentElement.dir === "rtl"; };
    gsap.fromTo("[data-tri-ghost]",
      { xPercent: function(){ return rtl() ? 6 : -6; } },
      { xPercent: function(){ return rtl() ? -10 : 10; }, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 0.7 } });
    gsap.fromTo("[data-tri-glow]", { y: -70 }, { y: 90, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 0.7 } });
    gsap.fromTo(panel,
      { y: 96, scale: 0.972, clipPath: "inset(42px 22px round 44px)" },
      { y: 0, scale: 1, clipPath: "inset(-80px -80px round 40px)", ease: "none", immediateRender: false,
        scrollTrigger: { trigger: panel, start: "top 102%", end: "top 38%", scrub: 0.7 } });
    gsap.fromTo(".tri-controls",
      { x: function(){ return rtl() ? 56 : -56; }, opacity: 0.35 },
      { x: 0, opacity: 1, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: panel, start: "top 96%", end: "top 34%", scrub: 0.65 } });
    gsap.fromTo(report,
      { x: function(){ return rtl() ? -56 : 56; }, opacity: 0.35 },
      { x: 0, opacity: 1, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: panel, start: "top 96%", end: "top 34%", scrub: 0.65 } });
    /* chart lines draw themselves the first time the report arrives */
    ScrollTrigger.create({
      trigger: chart, start: "top 88%", once: true,
      onEnter: function(){
        var from = "inset(0% 100% 0% 0%)";
        if(plot.animate){
          var draw = plot.animate(
            [{ clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)" }],
            { duration: 1500, easing: "cubic-bezier(.65,0,.35,1)", fill: "backwards" });
          /* the chart must never stay clipped, whatever the timeline does */
          setTimeout(function(){ try{ draw.cancel(); }catch(e){} plot.style.clipPath = ""; }, 1750);
        }
        actualDots.concat(planDots).forEach(function(dot, i){
          if(dot.animate) dot.animate(
            [{ scale: "0" }, { scale: "1" }],
            { duration: 520, delay: 320 + i * 50, easing: "cubic-bezier(.22,1.4,.36,1)", fill: "backwards" });
        });
      }
    });
    gsap.fromTo(".tri-advice > div", { y: 34, opacity: 0.3 }, {
      y: 0, opacity: 1, stagger: 0.14, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: ".tri-advice", start: "top 102%", end: "top 62%", scrub: 0.6 } });
  }
})();
