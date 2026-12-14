(function () {
  'use strict';

  /* ================= 常量与基础表 ================= */
  var GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var GAN_WX = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water'];
  var ZHI_WX = ['water', 'earth', 'wood', 'wood', 'earth', 'fire', 'fire', 'earth', 'metal', 'metal', 'earth', 'water'];
  var WX_CN = { wood: '木', fire: '火', earth: '土', metal: '金', water: '水' };
  var WX_COLOR = { wood: '#16a34a', fire: '#dc2626', earth: '#E6A823', metal: '#DAA520', water: '#2563eb' };
  var WX_ORDER = ['wood', 'fire', 'earth', 'metal', 'water'];
  var PHASE_NAMES = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'];
  var PHASE_SCORES = [0, 1, 2, 3, 4, 2, 1, 0, -1, -3, -2, -1];
  /* 甲乙丙丁戊己庚辛壬癸 的长生起点地支索引（阳顺阴逆） */
  var CHANGSHENG_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
  var SHEN_SHI_COLOR = {
    正财: '#10b981', 偏财: '#059669', 正官: '#3b82f6', 七杀: '#2563eb',
    正印: '#8b5cf6', 偏印: '#7c3aed', 比肩: '#6b7280', 劫财: '#f59e0b',
    食神: '#fbbf24', 伤官: '#f97316'
  };
  var REL_LABEL = { he: '合', xing: '刑', chong: '冲', hai: '害', none: '无' };
  var REL_WEIGHT = { he: 40, xing: 30, chong: 20, hai: 10, none: 0 };
  var REL_CLASS = { he: 'rel-he', xing: 'rel-xing', chong: 'rel-chong', hai: 'rel-hai' };
  /* 地支关系表（与原系统保持一致，按有序键查） */
  var REL_MAP = {
    '子-丑': 'he', '寅-亥': 'he', '卯-戌': 'he', '辰-酉': 'he', '巳-申': 'he', '午-未': 'he',
    '申-子': 'he', '子-辰': 'he', '亥-卯': 'he', '亥-未': 'he', '寅-午': 'he', '午-戌': 'he', '巳-酉': 'he', '巳-丑': 'he',
    '子-午': 'chong', '寅-申': 'chong', '卯-酉': 'chong', '辰-戌': 'chong', '巳-亥': 'chong',
    '子-未': 'hai', '丑-午': 'hai', '卯-辰': 'hai', '酉-戌': 'hai', '申-亥': 'hai',
    '子-卯': 'xing', '申-巳': 'xing', '丑-戌': 'xing', '戌-未': 'xing'
  };
  var MAJOR_CITIES = [
    { name: '北京', province: '北京', longitude: 116.4074, latitude: 39.9042 },
    { name: '上海', province: '上海', longitude: 121.4737, latitude: 31.2304 },
    { name: '广州', province: '广东', longitude: 113.2644, latitude: 23.1291 },
    { name: '深圳', province: '广东', longitude: 114.0579, latitude: 22.5431 },
    { name: '成都', province: '四川', longitude: 104.0665, latitude: 30.5728 },
    { name: '杭州', province: '浙江', longitude: 120.1551, latitude: 30.2741 },
    { name: '武汉', province: '湖北', longitude: 114.3054, latitude: 30.5931 },
    { name: '西安', province: '陕西', longitude: 108.9402, latitude: 34.3416 },
    { name: '南京', province: '江苏', longitude: 118.7969, latitude: 32.0603 },
    { name: '重庆', province: '重庆', longitude: 106.5516, latitude: 29.5630 },
    { name: '天津', province: '天津', longitude: 117.2009, latitude: 39.0842 },
    { name: '苏州', province: '江苏', longitude: 120.5853, latitude: 31.2989 },
    { name: '长沙', province: '湖南', longitude: 112.9388, latitude: 28.2282 },
    { name: '郑州', province: '河南', longitude: 113.6253, latitude: 34.7466 },
    { name: '青岛', province: '山东', longitude: 120.3826, latitude: 36.0671 },
    { name: '大连', province: '辽宁', longitude: 121.6186, latitude: 38.9140 },
    { name: '厦门', province: '福建', longitude: 118.0894, latitude: 24.4798 },
    { name: '哈尔滨', province: '黑龙江', longitude: 126.5350, latitude: 45.8038 },
    { name: '乌鲁木齐', province: '新疆', longitude: 87.6168, latitude: 43.8256 },
    { name: '拉萨', province: '西藏', longitude: 91.1172, latitude: 29.6469 }
  ];
  var JIEQI_START = [
    [12, 7], [1, 6], [2, 4], [3, 6], [4, 5], [5, 6],
    [6, 6], [7, 7], [8, 8], [9, 8], [10, 8], [11, 7]
  ];

  /* ================= 工具 ================= */
  function $(id) { return document.getElementById(id); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function dayOfYear(y, m, d) {
    return Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000) + 1;
  }
  function equationOfTime(y, m, d) {
    var n = dayOfYear(y, m, d);
    var B = (360 / 365) * (n - 81) * Math.PI / 180;
    return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }

  /* ================= 命理计算 ================= */
  function lifePhaseIdx(stemIdx, zhiIdx) {
    var start = CHANGSHENG_START[stemIdx];
    return stemIdx % 2 === 0
      ? ((zhiIdx - start) % 12 + 12) % 12
      : ((start - zhiIdx) % 12 + 12) % 12;
  }
  function lifePhaseScore(stemIdx, zhiIdx) {
    return PHASE_SCORES[lifePhaseIdx(stemIdx, zhiIdx)];
  }
  function elemOfGan(idx) { return Math.floor(idx / 2); }
  function shenShiName(dayIdx, targetIdx) {
    var d = elemOfGan(dayIdx), t = elemOfGan(targetIdx);
    var same = (dayIdx % 2) === (targetIdx % 2);
    if (d === t) return same ? '比肩' : '劫财';
    if ((d + 1) % 5 === t) return same ? '食神' : '伤官';
    if ((t + 1) % 5 === d) return same ? '偏印' : '正印';
    if ((d + 2) % 5 === t) return same ? '偏财' : '正财';
    if ((t + 2) % 5 === d) return same ? '七杀' : '正官';
    return '比肩';
  }
  function getRelation(zhi1, zhi2) {
    var k1 = zhi1 + '-' + zhi2, k2 = zhi2 + '-' + zhi1;
    if (REL_MAP[k1]) return REL_MAP[k1];
    if (REL_MAP[k2]) return REL_MAP[k2];
    return 'none';
  }

  function computeChart(input) {
    if (typeof Lunar === 'undefined' || typeof Solar === 'undefined') {
      throw new Error('历法组件未加载');
    }
    /* 1. 农历转公历 */
    var sy = input.year, sm = input.month, sd = input.day;
    if (input.calendarType === 'lunar') {
      var lm = input.isLeapMonth ? -Math.abs(input.month) : input.month;
      var lunarObj;
      try { lunarObj = Lunar.fromYmd(input.year, lm, input.day); }
      catch (e) { throw new Error('农历日期无效，请检查年份、月份与日期'); }
      var solarObj = lunarObj.getSolar();
      sy = solarObj.getYear(); sm = solarObj.getMonth(); sd = solarObj.getDay();
    }
    /* 2. 四柱（直接使用输入的钟表时间，不做真太阳时修正） */
    var solar = Solar.fromYmdHms(sy, sm, sd, input.hour, input.minute, 0);
    var ec = solar.getLunar().getEightChar();
    var texts = [ec.getYear(), ec.getMonth(), ec.getDay(), ec.getTime()];
    var pillars = texts.map(function (t) {
      var gi = GAN.indexOf(t.charAt(0)), zi = ZHI.indexOf(t.charAt(1));
      return {
        gan: GAN[gi], zhi: ZHI[zi], ganIdx: gi, zhiIdx: zi,
        ganWx: GAN_WX[gi], zhiWx: ZHI_WX[zi]
      };
    });
    var dayGanIdx = pillars[2].ganIdx;

    /* 4. 起运（沿用原系统：取月支起始节气，顺排找下一个周期，封顶10岁） */
    var yearGanIdx = pillars[0].ganIdx;
    var isForward = (yearGanIdx % 2 === 0) === (input.gender === 0);
    var branchJq = JIEQI_START[pillars[1].zhiIdx];
    var birthUtc = Date.UTC(sy, sm - 1, sd, input.hour, input.minute);
    var candYear = sy;
    var candUtc = Date.UTC(candYear, branchJq[0] - 1, branchJq[1], 0, 0);
    if (isForward) {
      if (candUtc <= birthUtc) candUtc = Date.UTC(sy + 1, branchJq[0] - 1, branchJq[1], 0, 0);
    } else {
      if (candUtc >= birthUtc) candUtc = Date.UTC(sy - 1, branchJq[0] - 1, branchJq[1], 0, 0);
    }
    var qiDays = Math.abs(candUtc - birthUtc) / 86400000;
    var startAge = Math.min(qiDays / 3, 10);
    var startAgeText = startAge.toFixed(1) + '岁';

    /* 5. 大运 */
    var monthGanIdx = pillars[1].ganIdx, monthZhiIdx = pillars[1].zhiIdx;
    var daYuns = [];
    for (var i = 0; i < 8; i++) {
      var step = isForward ? (i + 1) : -(i + 1);
      var g = ((monthGanIdx + step) % 10 + 10) % 10;
      var z = ((monthZhiIdx + step) % 12 + 12) % 12;
      var sAge = Math.ceil(startAge + i * 10);
      var eAge = Math.floor(startAge + (i + 1) * 10);
      var yrs = [];
      for (var a = sAge; a <= eAge; a++) yrs.push(a);
      daYuns.push({
        order: i + 1, startAge: sAge, endAge: eAge,
        gan: GAN[g], zhi: ZHI[z], ganIdx: g, zhiIdx: z,
        ageText: sAge + '岁-' + eAge + '岁', ageShort: sAge + '-' + eAge, years: yrs
      });
    }
    var unstarted = Math.min(Math.ceil(startAge), 10);
    var monthYears = [];
    for (var u = 0; u < unstarted; u++) monthYears.push(u);
    var monthBlock = {
      startAge: 0, endAge: unstarted - 1, gan: pillars[1].gan, zhi: pillars[1].zhi,
      ageText: '0岁-' + (unstarted - 1) + '岁', ageShort: '0-' + (unstarted - 1), years: monthYears
    };

    /* 6. 全息藏干 */
    var hidden = pillars.map(function (p) {
      var arr = [];
      for (var s = 0; s < 10; s++) {
        var pi = lifePhaseIdx(s, p.zhiIdx);
        var score = PHASE_SCORES[pi];
        var ss = shenShiName(dayGanIdx, s);
        arr.push({
          stem: GAN[s], ss: ss, phase: PHASE_NAMES[pi], score: score,
          levelLabel: score < 0 ? '负' : score > 0 ? '正' : '零',
          levelColor: score < 0 ? '#dc2626' : score > 0 ? '#16a34a' : '#84cc16'
        });
      }
      return arr;
    });

    /* 7. 亲密度 */
    var phaseEnergy = pillars.map(function (p) { return lifePhaseScore(dayGanIdx, p.zhiIdx); });
    var ranked = [0, 1, 2, 3].sort(function (a, b) {
      return (phaseEnergy[b] - phaseEnergy[a]) || (a - b);
    });
    var stateWeight = [0, 0, 0, 0];
    ranked.forEach(function (pi, rank) { stateWeight[pi] = [40, 30, 20, 10][rank]; });
    var intimacy = pillars.map(function (p, idx) {
      var rel = idx === 2 ? 'none' : getRelation(p.zhi, pillars[2].zhi);
      var relScore = idx === 2 ? 0 : REL_WEIGHT[rel];
      var total = Math.min(relScore + stateWeight[idx], 100);
      var lvl = total >= 70 ? 'high' : total >= 40 ? 'medium' : 'low';
      return {
        pillarName: ['年柱', '月柱', '日柱', '时柱'][idx],
        relationType: rel, relationScore: relScore,
        phaseName: PHASE_NAMES[lifePhaseIdx(dayGanIdx, p.zhiIdx)],
        phaseEnergy: phaseEnergy[idx],
        stateScore: stateWeight[idx], total: total,
        levelClass: lvl,
        levelLabel: lvl === 'high' ? '强羁绊' : lvl === 'medium' ? '中等羁绊' : '弱羁绊'
      };
    });

    /* 8. 五行计数 */
    var counts = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    pillars.forEach(function (p) { counts[p.ganWx]++; counts[p.zhiWx]++; });

    return {
      input: input,
      solar: { y: sy, m: sm, d: sd },
      pillars: pillars,
      dayGanIdx: dayGanIdx,
      dayMaster: {
        gan: pillars[2].gan, wx: pillars[2].ganWx,
        yang: dayGanIdx % 2 === 0, wxCn: WX_CN[pillars[2].ganWx]
      },
      yearGanIdx: yearGanIdx,
      isForward: isForward,
      qiYun: { startAge: startAge, startAgeText: startAgeText, days: qiDays, isForward: isForward },
      daYuns: daYuns,
      monthBlock: monthBlock,
      hidden: hidden,
      intimacy: intimacy,
      wuxingCount: counts,
      jieqiName: ['大雪', '小寒', '立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬'][pillars[1].zhiIdx]
    };
  }

  function yearGanZhiAtAge(chart, age) {
    var ypIdx = chart.yearGanIdx;
    return { gan: GAN[(ypIdx + age) % 10], zhi: ZHI[(chart.pillars[0].zhiIdx + age) % 12] };
  }
  function liuYueFor(ganIdx, month) {
    var zhiIdx = (2 + month - 1) % 12;
    var first = (ganIdx * 2 + 2) % 10;
    var ganIdx2 = (first + month - 1) % 10;
    return { gan: GAN[ganIdx2], zhi: ZHI[zhiIdx], ganIdx: ganIdx2, zhiIdx: zhiIdx };
  }
  function liuRiFor(y, m, d) {
    var diff = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1949, 9, 1)) / 86400000);
    return {
      gan: GAN[((diff % 10) + 10) % 10],
      zhi: ZHI[((diff % 12) + 12) % 12]
    };
  }

  /* ================= 输入读取 ================= */
  var state = {
    chart: null,
    page: 'paipan',
    editingRuleId: null,
    confirmDeleteRuleId: null,
    confirmDeleteCaseId: null,
    activeTab: 'diagnosis',
    selectedDaYun: 0,
    daYunClicked: false,
    selectedLiuYear: null,
    selectedLiuMonth: null,
    timer: null,
    aiText: '',
    aiLoading: false,
    aiAbort: null,
    aiReqId: 0
  };

  function readForm() {
    var g = document.querySelector('input[name="gender"]:checked');
    var c = document.querySelector('input[name="calendar"]:checked');
    return {
      gender: g ? +g.value : 0,
      calendarType: c ? c.value : 'solar',
      isLeapMonth: $('isLeap').checked,
      year: +$('by').value, month: +$('bm').value, day: +$('bd').value,
      hour: +$('bh').value, minute: +$('bmin').value
    };
  }

  function validateInput(input) {
    if (input.year < 1900 || input.year > 2100 || !isFinite(input.year)) return '出生年份应在1900-2100之间';
    if (input.month < 1 || input.month > 12 || !isFinite(input.month)) return '出生月份应在1-12之间';
    if (input.day < 1 || input.day > 31 || !isFinite(input.day)) return '出生日期应在1-31之间';
    if (input.hour < 0 || input.hour > 23 || !isFinite(input.hour)) return '出生小时应在0-23之间';
    if (input.minute < 0 || input.minute > 59 || !isFinite(input.minute)) return '出生分钟应在0-59之间';
    if (input.calendarType === 'solar') {
      var dt = new Date(Date.UTC(input.year, input.month - 1, input.day));
      if (dt.getUTCFullYear() !== input.year || dt.getUTCMonth() !== input.month - 1 || dt.getUTCDate() !== input.day) {
        return '该日期不存在，请检查出生日期';
      }
    }
    return '';
  }

  /* ================= 渲染 ================= */
  function levelColor(label) {
    return label === '负' ? '#dc2626' : label === '零' ? '#84cc16' : '#16a34a';
  }

  function renderDebug(chart) {
    var p = chart.pillars;
    var genderText = chart.input.gender === 0 ? '男' : '女';
    var birthText = chart.input.year + '年' + chart.input.month + '月' + chart.input.day + '日';
    var ss = [];
    ss.push('<div class="debug"><div class="debug-grid">');
    ss.push('<div>');
    ss.push('<div class="dbg-title">调试信息：</div>');
    ss.push('<div class="dbg-blue">心凡预测为您服务</div>');
    ss.push('<div class="dbg-line"><span class="dbg-key">性别：</span><span class="dbg-val">' + genderText + '</span></div>');
    ss.push('<div class="dbg-line"><span class="dbg-key">出生时间：</span><span class="dbg-val">' + birthText + '</span></div>');
    ss.push('<div class="dbg-line"><span class="dbg-key">起运年龄：</span><span class="dbg-val">' + chart.qiYun.startAgeText + '</span></div>');
    ss.push('</div>');
    /* 右侧八字干支表 */
    ss.push('<div><span class="dbg-line dbg-key" style="font-weight:700">八字干支：</span>');
    ss.push('<table class="dbg-table"><thead><tr><th>年</th><th>月</th><th>日</th><th>时</th></tr></thead><tbody>');
    ss.push('<tr>');
    for (var i = 0; i < 4; i++) {
      var ssName = i === 2 ? (chart.input.gender === 0 ? '男主' : '女主') : shenShiName(chart.dayGanIdx, p[i].ganIdx);
      var ssColorName = i === 2 ? shenShiName(chart.dayGanIdx, chart.dayGanIdx) : ssName;
      ss.push('<td style="color:' + SHEN_SHI_COLOR[ssColorName] + '">' + ssName + '</td>');
    }
    ss.push('</tr><tr>');
    for (var j = 0; j < 4; j++) {
      ss.push('<td class="gz" style="color:' + WX_COLOR[p[j].ganWx] + '">' + p[j].gan + p[j].zhi + '</td>');
    }
    ss.push('</tr></tbody></table></div>');
    ss.push('</div></div>');
    return ss.join('');
  }

  function renderHidden(hiddenList) {
    var rows = hiddenList.map(function (h) {
      return '<div class="hs-row">' +
        '<div class="hs-left"><span class="hs-stem">' + h.stem + '</span><span class="hs-ss">' + h.ss + '</span></div>' +
        '<div class="hs-right"><span class="hs-phase">' + h.phase + '</span>' +
        '<span class="hs-score">' + h.score + '</span>' +
        '<span class="hs-level" style="background:' + levelColor(h.levelLabel) + '">' + h.levelLabel + '</span></div>' +
        '</div>';
    }).join('');
    return '<details class="hs" open><summary><span>全息藏干(10个完整藏干)</span><span class="arrow">▼</span></summary>' + rows + '</details>';
  }

  function renderPillars(chart) {
    var p = chart.pillars;
    var meta = [
      { name: '年柱', date: chart.solar.y + '年', sub: '家外·宏观·时代/社会', color: 'purple' },
      { name: '月柱', date: chart.solar.m + '月', sub: '家内·中观·家庭/圈层', color: 'blue' },
      { name: '日柱', date: chart.solar.d + '日', sub: '自身·微观·核心本体', color: 'green' },
      { name: '时柱', date: chart.input.hour + '时', sub: '习性·核心·潜意识', color: 'orange' }
    ];
    var html = '';
    for (var i = 0; i < 4; i++) {
      var m = meta[i], pl = p[i], it = chart.intimacy[i];
      var ssName = i === 2 ? (chart.input.gender === 0 ? '男主' : '女主') : shenShiName(chart.dayGanIdx, pl.ganIdx);
      var ssColorName = i === 2 ? shenShiName(chart.dayGanIdx, chart.dayGanIdx) : ssName;
      html += '<div class="pillar">';
      html += '<div class="pillar-head ' + m.color + '"><div class="pillar-title">' + m.name + ' ' + m.date + '</div><div class="pillar-sub">' + m.sub + '</div></div>';
      html += '<div class="pillar-body">';
      html += '<div class="gz"><div class="ss" style="color:' + SHEN_SHI_COLOR[ssColorName] + '">' + ssName + '</div>';
      html += '<div class="gan" style="color:' + WX_COLOR[pl.ganWx] + '">' + pl.gan + '</div>';
      html += '<div class="zhi" style="color:' + WX_COLOR[pl.zhiWx] + '">' + pl.zhi + '</div></div>';
      /* 总亲密度 */
      html += '<div class="intimacy-total"><span>总亲密度</span><div class="right">' +
        '<span class="pct">' + it.total + '%</span>' +
        '<span class="badge vertical ' + it.levelClass + '">' + it.levelLabel + '</span></div></div>';
      /* 关系亲密度 */
      if (i === 2) {
        html += '<div class="intimacy-sub"><div class="t">关系亲密度（先天羁绊）</div><div class="row" style="justify-content:center"><span class="self-none">自身无关系</span></div></div>';
      } else {
        html += '<div class="intimacy-sub"><div class="t">关系亲密度（先天羁绊）</div><div class="row">' +
          '<div style="display:flex;align-items:center;gap:2px">' +
          (it.relationType !== 'none' ? '<span class="rel-badge ' + REL_CLASS[it.relationType] + '">' + REL_LABEL[it.relationType] + '</span>' : '') +
          '<span>与日支</span></div>' +
          '<span class="v">' + it.relationScore + '%</span></div></div>';
      }
      /* 状态亲密度 */
      html += '<div class="intimacy-sub"><div class="t">状态亲密度（后天发挥）</div><div class="row">' +
        '<span>' + it.phaseName + '</span>' +
        '<div style="display:flex;align-items:center;gap:2px"><span style="color:#9ca3af">能量' + it.phaseEnergy + '</span><span class="v">' + it.stateScore + '%</span></div>' +
        '</div></div>';
      html += renderHidden(chart.hidden[i]);
      html += '</div></div>';
    }
    return '<div class="chart-card"><div class="chart-head"><h2>八字结构与亲密度</h2>' +
      '<div class="daymaster">日主：<b style="color:' + WX_COLOR[chart.dayMaster.wx] + '">' + chart.dayMaster.gan + '</b></div></div>' +
      '<div class="pillars">' + html + '</div></div>';
  }

  function renderWuxing(chart) {
    var counts = chart.wuxingCount;
    var html = '';
    WX_ORDER.forEach(function (wx) {
      var cnt = counts[wx];
      var pct = Math.min(100, cnt / 8 * 100);
      html += '<div class="wx-item"><div class="wx-name" style="color:' + WX_COLOR[wx] + '">' + WX_CN[wx] + '</div>' +
        '<div class="wx-bar"><i style="width:' + pct + '%;background:' + WX_COLOR[wx] + '"></i></div>' +
        '<div class="wx-num">' + cnt + ' 个</div></div>';
    });
    return '<div class="card"><h2>五行统计</h2><div class="wx-grid">' + html + '</div>' +
      '<div style="font-size:11.5px;color:#9ca3af;margin-top:8px">统计范围：四柱天干与地支本气（共 8 个字）</div></div>';
  }

  function seqItem(kind, value, topLine, gz, cls, star) {
    var colorGan = '', colorZhi = '';
    if (gz) {
      colorGan = WX_COLOR[GAN_WX[GAN.indexOf(gz.charAt(0))]];
      colorZhi = WX_COLOR[ZHI_WX[ZHI.indexOf(gz.charAt(1))]];
    }
    return '<div class="seq-item ' + cls + '" data-kind="' + kind + '" data-value="' + value + '">' +
      (star ? '<span class="star">★</span>' : '') +
      '<div class="age">' + topLine + '</div>' +
      (gz ? '<div class="gz"><span style="color:' + colorGan + '">' + gz.charAt(0) + '</span><span style="color:' + colorZhi + '">' + gz.charAt(1) + '</span></div>' : '') +
      '</div>';
  }

  function renderDayun(chart) {
    var now = new Date();
    var curYear = now.getFullYear();
    var curMonth = now.getMonth() + 1;
    var curDay = now.getDate();
    var isMonthSel = state.selectedDaYun === 'month';
    var selIdx = isMonthSel ? -1 : state.selectedDaYun;
    var activeYears = isMonthSel ? chart.monthBlock.years : (chart.daYuns[selIdx] ? chart.daYuns[selIdx].years : []);
    var activeDaYun = selIdx >= 0 && chart.daYuns[selIdx] ? chart.daYuns[selIdx] : chart.monthBlock;

    var html = '<div class="card dayun-card"><h2>大运流年</h2><h3 style="margin-bottom:8px">大运流年时序分析</h3>';

    /* 第一排：大运 */
    html += '<div class="row-title">第一排：大运序列（含月柱）</div><div class="seq seq-dayun">';
    var monthGanColor = WX_COLOR[WX_KEY(chart.monthBlock.gan, GAN, GAN_WX)];
    var monthZhiColor = WX_COLOR[WX_KEY(chart.monthBlock.zhi, ZHI, ZHI_WX)];
    html += '<div class="seq-item ' + (isMonthSel ? 'sel-blue' : 'month-block') + '" data-kind="dayun" data-value="month">' +
      '<div class="age">月柱</div>' +
      '<div class="gz"><span style="color:' + monthGanColor + '">' + chart.monthBlock.gan + '</span>' +
      '<span style="color:' + monthZhiColor + '">' + chart.monthBlock.zhi + '</span></div>' +
      '<div class="age">' + chart.monthBlock.ageShort + '</div></div>';
    chart.daYuns.forEach(function (dy, idx) {
      var cls = (selIdx === idx && state.daYunClicked) ? 'sel-blue' : (idx === 0 ? 'first' : '');
      html += seqItem('dayun', String(idx), dy.ageShort, dy.gan + dy.zhi, cls, idx === 0);
    });
    html += '</div>';

    /* 第二排：流年 */
    html += '<div class="row-title">第二排：流年序列（' + activeDaYun.ageText + '）</div><div class="seq seq-liunian" style="--n:' + activeYears.length + '">';
    activeYears.forEach(function (age) {
      var ygz = yearGanZhiAtAge(chart, age);
      var calYear = chart.solar.y + age;
      var cls = state.selectedLiuYear === age ? 'sel-purple' : (calYear === curYear ? 'cur' : '');
      var colorGan = WX_COLOR[GAN_WX[GAN.indexOf(ygz.gan)]];
      var colorZhi = WX_COLOR[ZHI_WX[ZHI.indexOf(ygz.zhi)]];
      html += '<div class="seq-item ' + cls + '" data-kind="year" data-value="' + age + '">' +
        '<div class="age">' + age + '岁</div>' +
        '<div class="age">' + calYear + '</div>' +
        '<div class="gz"><span style="color:' + colorGan + '">' + ygz.gan + '</span><span style="color:' + colorZhi + '">' + ygz.zhi + '</span></div></div>';
    });
    html += '</div>';

    /* 第三排：流月 */
    var selY = state.selectedLiuYear != null ? yearGanZhiAtAge(chart, state.selectedLiuYear) : null;
    var displayYear = selY ? (chart.solar.y + state.selectedLiuYear) : curYear;
    var displayMonth = state.selectedLiuMonth != null ? state.selectedLiuMonth : curMonth;
    var monthGanIdx = selY ? GAN.indexOf(selY.gan) : 0; /* 未选择流年时沿用原系统默认甲年 */
    var monthNames = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
    html += '<div class="row-title">第三排：流月序列' + (selY ? '（' + (chart.solar.y + state.selectedLiuYear) + '年 ' + selY.gan + selY.zhi + '）' : '') + '</div><div class="seq seq-liuyue">';
    for (var m = 1; m <= 12; m++) {
      var ly = liuYueFor(monthGanIdx, m);
      var clsM = state.selectedLiuMonth === m ? 'sel-pink'
        : ((state.selectedLiuMonth == null && m === curMonth && displayYear === curYear) ? 'cur' : '');
      html += '<div class="seq-item ' + clsM + '" data-kind="month" data-value="' + m + '">' +
        '<div class="age">' + monthNames[m - 1] + '</div>' +
        '<div class="gz"><span style="color:' + WX_COLOR[GAN_WX[ly.ganIdx]] + '">' + ly.gan + '</span><span style="color:' + WX_COLOR[ZHI_WX[ly.zhiIdx]] + '">' + ly.zhi + '</span></div></div>';
    }
    html += '</div>';

    /* 第四排：流日 */
    html += '<div class="row-title">第四排：日期序列' + (state.selectedLiuMonth != null ? '（' + displayYear + '年' + displayMonth + '月）' : '') + '</div><div class="seq seq-liuri">';
    var dim = daysInMonth(displayYear, displayMonth);
    for (var d = 1; d <= dim; d++) {
      var lr = liuRiFor(displayYear, displayMonth, d);
      var isToday = displayYear === curYear && displayMonth === curMonth && d === curDay;
      html += '<div class="seq-item ' + (isToday ? 'cur' : '') + '" data-kind="day" data-value="' + d + '">' +
        '<div class="age">' + d + '</div>' +
        '<div class="gz"><span style="color:' + WX_COLOR[GAN_WX[GAN.indexOf(lr.gan)]] + '">' + lr.gan + '</span><span style="color:' + WX_COLOR[ZHI_WX[ZHI.indexOf(lr.zhi)]] + '">' + lr.zhi + '</span></div></div>';
    }
    html += '</div></div>';
    return html;
  }

  /* 小工具：通过天干/地支取五行键 */
  function WX_KEY(ch, arr, wxArr) { return wxArr[arr.indexOf(ch)]; }

  function computeAbility(chart) {
    var sums = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    chart.pillars.forEach(function (p) {
      for (var s = 0; s < 10; s++) {
        sums[GAN_WX[s]] += lifePhaseScore(s, p.zhiIdx);
      }
    });
    var sorted = WX_ORDER.slice().sort(function (a, b) { return sums[b] - sums[a]; });
    return { sums: sums, sorted: sorted, strong: sorted[0], weak: sorted[4], delta: sums[sorted[0]] - sums[sorted[4]] };
  }

  var WX_TRAIT = {
    wood: '木主生发，重规划与伸展，行动前习惯先铺路',
    fire: '火主表达与显化，热情外露，行动力强',
    earth: '土主承载与稳定，重信守诺，耐得住慢',
    metal: '金主规则与决断，边界清晰，讲究收敛',
    water: '水主流动与洞察，思维灵活，善于感知'
  };
  var WX_HINT = {
    wood: { dir: '东方', color: '绿色、青色', scene: '草木、公园、书房', action: '规律舒展、写计划', person: '有规划感、愿意生长的人' },
    fire: { dir: '南方', color: '红色、紫色', scene: '阳光、开阔明亮处', action: '表达、运动、早睡早起', person: '有热情、敢于表达的人' },
    earth: { dir: '中部、西南', color: '黄色、棕色', scene: '安静稳固的居所', action: '规律饮食作息、整理', person: '稳重、能兜底的人' },
    metal: { dir: '西方', color: '白色、金色', scene: '整洁、极简空间', action: '断舍离、明确边界、呼吸训练', person: '守规则、边界清晰的人' },
    water: { dir: '北方', color: '黑色、蓝色', scene: '临水、安静处', action: '保证睡眠、独处沉淀', person: '善思考、能沉住气的人' }
  };

  function renderAbility(chart) {
    var a = computeAbility(chart);
    var dm = chart.dayMaster;
    var ss = a.sums;
    var strongCn = WX_CN[a.strong], weakCn = WX_CN[a.weak];
    var typeText = a.delta >= 12 ? '偏亢型（' + strongCn + '偏旺、' + weakCn + '偏弱）'
      : a.delta >= 6 ? '轻度失衡（' + strongCn + '略旺、' + weakCn + '略弱）'
        : '相对均衡型';
    var diagnosis = '';
    diagnosis += '<p><span class="tagline">日主</span>' + dm.gan + dm.wxCn + '（' + (dm.yang ? '阳' : '阴') + dm.wxCn + '）</p>';
    diagnosis += '<h4>五行能量累计（全息藏干）</h4><p>' + WX_ORDER.map(function (wx) {
      return '<span style="color:' + WX_COLOR[wx] + ';font-weight:700">' + WX_CN[wx] + '</span> ' + (ss[wx] > 0 ? '+' : '') + ss[wx];
    }).join('　') + '</p>';
    diagnosis += '<h4>强弱结构</h4><p>最旺：' + strongCn + '（' + (ss[a.strong] > 0 ? '+' : '') + ss[a.strong] + '）；最弱：' + weakCn + '（' + (ss[a.weak] > 0 ? '+' : '') + ss[a.weak] + '）；极差 ' + a.delta + '。</p>';
    diagnosis += '<h4>失衡判定</h4><p>' + typeText + '。</p>';
    diagnosis += '<h4>性格特质映射</h4><ul>' +
      '<li>日主：' + WX_TRAIT[dm.wx] + '。</li>' +
      '<li>旺项倾向：' + WX_TRAIT[a.strong] + '，这一面容易被放大。</li>' +
      '<li>弱项倾向：' + weakCn + '的能量偏弱，相关能力需要外部环境与习惯来补足。</li></ul>';

    var advice = '';
    advice += '<h4>一、场域选择建议</h4><ul><li>多接触' + WX_HINT[a.weak].dir + '、' + WX_HINT[a.weak].scene + '，有助于补充' + weakCn + '的能量。</li>' +
      '<li>若长期处于' + WX_HINT[a.strong].scene + '，注意留出缓冲，避免' + strongCn + '过度累积。</li></ul>';
    advice += '<h4>二、能量调整建议</h4><ul><li>日常配色可多用' + WX_HINT[a.weak].color + '，并配合' + WX_HINT[a.weak].action + '。</li>' +
      '<li>减少' + WX_HINT[a.strong].color + '带来的持续刺激，给整体留一点余量。</li></ul>';
    advice += '<h4>三、人际关系建议</h4><ul><li>主动靠近' + WX_HINT[a.weak].person + '，借外力补弱项。</li>' +
      '<li>不要只把' + strongCn + '的做事方式当作唯一标准，给不同节奏留空间。</li></ul>';
    advice += '<h4>四、时间规划建议</h4><ul><li>把需要决断的事放在精力高峰；每天给补弱项留 15–30 分钟固定时段。</li>' +
      '<li>以月为单位回看一次，观察' + weakCn + '相关状态是否回升。</li></ul>';
    advice += '<h4>五、优先行动项</h4><ol><li>先稳定作息，保证睡眠与三餐规律。</li>' +
      '<li>围绕' + WX_HINT[a.weak].action + '，选一件本周就能做的小事。</li>' +
      '<li>减少一项' + strongCn + '过量的消耗源（场景、关系或习惯）。</li></ol>';
    advice += '<h4>六、预期效果</h4><p>让' + strongCn + '的强势逐步回落、' + weakCn + '的短板得到补充，整体能性趋于相对中和；效果以实际生活反馈为准。</p>';

    var body = state.activeTab === 'diagnosis' ? diagnosis : advice;
    return '<div class="card"><h2>能性分析报告</h2>' +
      '<div class="tabs"><div class="tab ' + (state.activeTab === 'diagnosis' ? 'active' : '') + '" data-tab="diagnosis">能性诊断</div>' +
      '<div class="tab ' + (state.activeTab === 'advice' ? 'active' : '') + '" data-tab="advice">调理建议</div></div>' +
      '<div class="report">' + body + '</div></div>';
  }

  /* ================= 主渲染 ================= */
  function renderAll() {
    var area = $('resultArea');
    var abilityArea = $('abilityArea');
    var err = $('errMsg');
    if (!state.chart) {
      area.innerHTML = '';
      if (abilityArea) abilityArea.innerHTML = '';
      var scb0 = $('saveCaseBar'); if (scb0) scb0.classList.add('hidden');
      var ai0 = $('aiCard'); if (ai0) ai0.classList.add('hidden');
      $('btnSaveCase').disabled = true;
      updateAiUI();
      return;
    }
    var chart = state.chart;
    area.innerHTML = renderDebug(chart) + renderPillars(chart) + renderDayun(chart);
    if (abilityArea) abilityArea.innerHTML = renderAbility(chart);
    var scb = $('saveCaseBar'); if (scb) scb.classList.remove('hidden');
    var aiCardEl = $('aiCard'); if (aiCardEl) aiCardEl.classList.remove('hidden');
    $('btnSaveCase').disabled = false;
    if (err) err.textContent = '';
    updateAiUI();
  }

  function recompute() {
    resetAiState();
    var msg = $('errMsg');
    var input = readForm();
    var v = validateInput(input);
    if (v) {
      state.chart = null;
      if (msg) msg.textContent = v;
      renderAll();
      return;
    }
    try {
      state.chart = computeChart(input);
      state.selectedDaYun = 0;
      state.daYunClicked = false;
      state.selectedLiuYear = null;
      state.selectedLiuMonth = null;
      renderAll();
      if (msg) msg.textContent = '';
      var hint = $('paipanHint');
      if (hint) { hint.textContent = '排盘完成'; hint.classList.remove('dirty'); }
      var tip = $('caseSaveTip');
      if (tip) tip.textContent = '';
    } catch (e) {
      state.chart = null;
      if (msg) msg.textContent = e && e.message ? e.message : '计算失败，请检查输入';
      renderAll();
    }
  }

  function markFormDirty() {
    /* 信息一变就作废旧命盘，必须重新点击排盘 */
    state.chart = null;
    resetAiState();
    renderAll();
    var hint = $('paipanHint');
    if (hint) {
      hint.textContent = '信息已修改，点击「开始排盘」重新计算';
      hint.classList.add('dirty');
    }
  }

  /* ================= 表单交互 ================= */
  function renderCityOptions() {
    var sel = $('citySelect');
    var html = '';
    MAJOR_CITIES.forEach(function (c, i) {
      html += '<option value="' + i + '">' + c.province + ' ' + c.name + '（东经 ' + c.longitude.toFixed(1) + '°）</option>';
    });
    sel.innerHTML = html;
    var zz = MAJOR_CITIES.findIndex(function (c) { return c.name === '郑州'; });
    if (zz >= 0) {
      sel.value = String(zz);
      $('lng').value = MAJOR_CITIES[zz].longitude;
      $('lat').value = MAJOR_CITIES[zz].latitude;
    }
  }
  function updateModeUI() {
    var cal = document.querySelector('input[name="calendar"]:checked');
    var isLunar = cal && cal.value === 'lunar';
    $('leapWrap').classList.toggle('show', !!isLunar);
    $('calLabel').textContent = isLunar ? '农历' : '阳历';
  }
  function bindEvents() {
    var form = $('baziForm');
    form.addEventListener('input', function (e) {
      updateModeUI();
      markFormDirty();
    });
    form.addEventListener('change', function (e) {
      updateModeUI();
      markFormDirty();
    });
    $('btnPaipan').addEventListener('click', recompute);
    /* 结果区事件委托 */
    $('resultArea').addEventListener('click', function (e) {
      var el = e.target.closest('[data-kind]');
      if (el) {
        var kind = el.getAttribute('data-kind');
        var val = el.getAttribute('data-value');
        if (kind === 'dayun') {
          state.selectedDaYun = val === 'month' ? 'month' : parseInt(val, 10);
          state.daYunClicked = true;
          state.selectedLiuYear = null;
          state.selectedLiuMonth = null;
        } else if (kind === 'year') {
          state.selectedLiuYear = parseInt(val, 10);
          state.selectedLiuMonth = null;
        } else if (kind === 'month') {
          state.selectedLiuMonth = parseInt(val, 10);
        }
        renderAll();
        return;
      }
      var tab = e.target.closest('[data-tab]');
      if (tab) {
        state.activeTab = tab.getAttribute('data-tab');
        renderAll();
      }
    });
    /* 能性报告标签 */
    if ($('abilityArea')) {
      $('abilityArea').addEventListener('click', function (e) {
        var tab = e.target.closest('[data-tab]');
        if (tab) {
          state.activeTab = tab.getAttribute('data-tab');
          renderAll();
        }
      });
    }
    /* AI 模块 */
    $('aiProvider').addEventListener('change', function () {
      var d = AI_PROVIDERS[this.value];
      if (d) {
        $('aiBaseUrl').value = d.baseUrl;
        $('aiModel').value = d.model;
      }
    });
    $('btnAiSettings').addEventListener('click', function () {
      $('aiSettings').classList.toggle('hidden');
    });
    $('btnAiSave').addEventListener('click', saveAiConfig);
    $('btnAiRun').addEventListener('click', runAI);
    $('btnAiStop').addEventListener('click', stopAI);
    /* 规则提炼与规则库 */
    $('btnExtractRules').addEventListener('click', extractRules);
    $('btnSaveRules').addEventListener('click', saveExtractedRules);
    $('btnRestoreBuiltins').addEventListener('click', restoreBuiltinRules);
    $('ruleList').addEventListener('change', function (e) {
      var t = e.target.closest('[data-rule-toggle]');
      if (!t) return;
      var id = t.getAttribute('data-rule-toggle');
      var arr = loadRules();
      arr.forEach(function (r) { if (String(r.id) === id) r.enabled = !!t.checked; });
      storeRules(arr);
      renderRules();
    });
    $('ruleList').addEventListener('click', function (e) {
      var editBtn = e.target.closest('[data-rule-edit]');
      if (editBtn) {
        state.confirmDeleteRuleId = null;
        state.editingRuleId = editBtn.getAttribute('data-rule-edit');
        renderRules();
        return;
      }
      var saveBtn = e.target.closest('[data-rule-save]');
      if (saveBtn) {
        var sid = saveBtn.getAttribute('data-rule-save');
        var sitem = saveBtn.closest('.rule-item');
        var ta = sitem ? sitem.querySelector('[data-rule-edit-input]') : null;
        var val = ta ? ta.value.trim() : '';
        if (val) {
          var arr = loadRules();
          arr.forEach(function (r) { if (String(r.id) === sid) r.text = val; });
          storeRules(arr);
        }
        state.editingRuleId = null;
        state.confirmDeleteRuleId = null;
        renderRules();
        return;
      }
      var cancelBtn = e.target.closest('[data-rule-cancel]');
      if (cancelBtn) {
        state.editingRuleId = null;
        state.confirmDeleteRuleId = null;
        renderRules();
        return;
      }
      var confirmDelBtn = e.target.closest('[data-rule-del-confirm]');
      if (confirmDelBtn) {
        var cid = confirmDelBtn.getAttribute('data-rule-del-confirm');
        storeRules(loadRules().filter(function (r) { return String(r.id) !== cid; }));
        state.confirmDeleteRuleId = null;
        renderRules();
        return;
      }
      var cancelDelBtn = e.target.closest('[data-rule-del-cancel]');
      if (cancelDelBtn) {
        state.confirmDeleteRuleId = null;
        renderRules();
        return;
      }
      var b = e.target.closest('[data-rule-del]');
      if (!b) return;
      state.confirmDeleteRuleId = b.getAttribute('data-rule-del');
      state.editingRuleId = null;
      renderRules();
    });
    /* 顶部页面切换 */
    var navBtns = document.querySelectorAll('#topNav [data-page]');
    for (var nb = 0; nb < navBtns.length; nb++) {
      (function (btn) {
        btn.addEventListener('click', function () { showPage(btn.getAttribute('data-page')); });
      })(navBtns[nb]);
    }
    /* 案例 */
    $('btnSaveCase').addEventListener('click', saveCurrentCase);
    $('caseNameInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); saveCurrentCase(); }
    });
    $('caseList').addEventListener('click', handleCaseClick);
    /* 案例 / 规则 导入导出 */
    $('btnExportCases').addEventListener('click', function () { downloadJson('bazi-cases.json', loadCases()); });
    $('btnImportCases').addEventListener('click', function () { $('caseImportFile').click(); });
    $('caseImportFile').addEventListener('change', function () {
      var f = this.files && this.files[0];
      if (!f) return;
      readJsonFile(f, function (data) {
        if (!Array.isArray(data)) return;
        var cases = loadCases();
        var ids = {};
        cases.forEach(function (c) { ids[String(c.id)] = true; });
        data.forEach(function (c) {
          if (!c || typeof c !== 'object' || !c.birthInfo) return;
          if (!c.id || ids[String(c.id)]) c.id = String(Date.now()) + '-' + Math.random().toString(36).slice(2, 7);
          ids[String(c.id)] = true;
          cases.push(c);
        });
        storeCases(cases);
        refreshCaseCount();
        renderCases();
      });
      this.value = '';
    });
    $('btnExportRules').addEventListener('click', function () { downloadJson('bazi-rules.json', loadRules()); });
    $('btnImportRules').addEventListener('click', function () { $('ruleImportFile').click(); });
    $('ruleImportFile').addEventListener('change', function () {
      var f = this.files && this.files[0];
      if (!f) return;
      readJsonFile(f, function (data) {
        if (!Array.isArray(data)) return;
        var rules = loadRules();
        data.forEach(function (r) {
          var text = typeof r === 'string' ? r : (r && r.text);
          if (!text) return;
          text = String(text).trim();
          if (!text) return;
          var exists = rules.some(function (x) { return x.text === text; });
          if (exists) return;
          rules.push({
            id: String(Date.now()) + '-' + Math.random().toString(36).slice(2, 7),
            text: text,
            enabled: (r && r.enabled === false) ? false : true,
            createdAt: (r && r.createdAt) || new Date().toLocaleString('zh-CN')
          });
        });
        storeRules(rules);
        renderRules();
      });
      this.value = '';
    });
  }

  /* ================= 页面切换 ================= */
  function showPage(name) {
    state.page = name;
    ['paipan', 'rules', 'cases'].forEach(function (p) {
      var el = $('page-' + p);
      if (el) el.classList.toggle('hidden', p !== name);
    });
    var navs = document.querySelectorAll('#topNav [data-page]');
    for (var i = 0; i < navs.length; i++) {
      navs[i].classList.toggle('active', navs[i].getAttribute('data-page') === name);
    }
    if (name === 'rules') renderRules();
    if (name === 'cases') { renderCases(); refreshCaseCount(); }
    window.scrollTo(0, 0);
  }

  /* ================= 本地存储兼容 ================= */
  var MEM = { cases: null, rules: null };
  function lsGet(key) {
    /* Android APK 内由原生桥接直接读写手机本地文件 */
    if (window.BaziNative && typeof window.BaziNative.loadData === 'function') {
      try {
        var nv = window.BaziNative.loadData(key);
        if (nv) return nv;
      } catch (e) {}
    }
    try { var v = localStorage.getItem(key); if (v) return v; } catch (e) {}
    try { var s = sessionStorage.getItem(key); if (s) return s; } catch (e) {}
    try {
      if (window.name && window.name.charAt(0) === '{') {
        var o = JSON.parse(window.name);
        if (o && o[key] != null) return JSON.stringify(o[key]);
      }
    } catch (e) {}
    return null;
  }
  function lsSet(key, value) {
    var ok = false;
    if (window.BaziNative && typeof window.BaziNative.saveData === 'function') {
      try { ok = !!window.BaziNative.saveData(key, value); } catch (e) {}
    }
    try { localStorage.setItem(key, value); ok = true; } catch (e) {}
    try { sessionStorage.setItem(key, value); } catch (e) {}
    try {
      var o = {};
      if (window.name && window.name.charAt(0) === '{') {
        try { o = JSON.parse(window.name) || {}; } catch (e) { o = {}; }
      }
      o[key] = JSON.parse(value);
      window.name = JSON.stringify(o);
    } catch (e) {}
    return ok;
  }
  function checkStorage() {
    if (window.BaziNative && typeof window.BaziNative.saveData === 'function') return true;
    try {
      var k = '__bazi_storage_test__';
      localStorage.setItem(k, '1');
      localStorage.removeItem(k);
      return true;
    } catch (e) { return false; }
  }
  function showStorageWarn() {
    var el = $('storageWarn');
    if (el) el.classList.remove('hidden');
  }
  function downloadJson(filename, data) {
    var json = JSON.stringify(data, null, 2);
    /* APK 里直接写到手机本地（下载目录或应用文件目录） */
    if (window.BaziNative && typeof window.BaziNative.exportFile === 'function') {
      try {
        if (window.BaziNative.exportFile(filename, json)) {
          if (typeof window.BaziNative.toast === 'function') {
            try { window.BaziNative.toast('已导出：' + filename); } catch (e) {}
          }
          return;
        }
      } catch (e) {}
    }
    try {
      var blob = new Blob([json], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(url);
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 800);
    } catch (e) { showStorageWarn(); }
  }
  function readJsonFile(file, cb) {
    try {
      var fr = new FileReader();
      fr.onload = function () {
        try { cb(JSON.parse(String(fr.result))); } catch (e) {}
      };
      fr.readAsText(file);
    } catch (e) {}
  }

  /* ================= 案例管理 ================= */
  function loadCases() {
    if (MEM.cases) return MEM.cases.slice();
    var raw = lsGet('bazi_cases');
    var arr = [];
    if (raw) { try { arr = JSON.parse(raw); } catch (e) { arr = []; } }
    MEM.cases = Array.isArray(arr) ? arr : [];
    return MEM.cases.slice();
  }
  function storeCases(arr) {
    MEM.cases = arr.slice();
    var ok = lsSet('bazi_cases', JSON.stringify(arr));
    if (!ok) showStorageWarn();
  }
  function refreshCaseCount() {
    var n = loadCases().length;
    if ($('caseCount')) $('caseCount').textContent = '已保存 ' + n + ' 个案例';
    if ($('casePageCount')) $('casePageCount').textContent = n + ' 个案例';
  }
  function saveCurrentCase() {
    if (!state.chart) return;
    var chart = state.chart;
    var defName = chart.solar.y + '-' + pad2(chart.solar.m) + '-' + pad2(chart.solar.d) + ' ' +
      chart.pillars[0].gan + chart.pillars[0].zhi + ' ' + chart.pillars[2].gan + chart.pillars[2].zhi;
    var nameInput = $('caseNameInput');
    var name = nameInput && nameInput.value.trim() ? nameInput.value.trim() : defName;
    var cases = loadCases();
    cases.unshift({
      id: String(Date.now()),
      name: name,
      birthInfo: chart.input,
      analysisResult: {
        fourPillars: chart.pillars.map(function (p) { return p.gan + p.zhi; }),
        dayMaster: chart.dayMaster.gan,
        qiYun: chart.qiYun
      },
      createdAt: new Date().toLocaleString('zh-CN'),
      userAnalysis: ''
    });
    storeCases(cases);
    refreshCaseCount();
    renderCases();
    if (nameInput) nameInput.value = '';
    var tip = $('caseSaveTip');
    if (tip) tip.textContent = '已保存：' + name + '（可在「案例」页查看）';
  }
  function caseFourPillars(c) {
    if (c.analysisResult && c.analysisResult.fourPillars) return c.analysisResult.fourPillars.join(' ');
    return '—';
  }
  function caseBirthText(c) {
    var b = c.birthInfo || {};
    return (b.calendarType === 'lunar' ? '农历 ' : '阳历 ') + b.year + '年' + b.month + '月' + b.day + '日 ' +
      pad2(b.hour) + ':' + pad2(b.minute) + (b.city ? ' · ' + b.city : '');
  }
  function renderCases() {
    var cases = loadCases();
    var box = $('caseList');
    if (!cases.length) {
      box.innerHTML = '<div class="empty">还没有保存的案例。回到“八字排盘”页完成排盘后，点“保存当前案例”。</div>';
      refreshCaseCount();
      return;
    }
    var html = '';
    cases.forEach(function (c) {
      var delHtml = (state.confirmDeleteCaseId && String(state.confirmDeleteCaseId) === String(c.id))
        ? '<button class="btn sm red" data-act="delete-confirm">确认删除</button><button class="btn sm gray" data-act="delete-cancel">取消</button>'
        : '<button class="btn sm red" data-act="delete">删除</button>';
      html += '<div class="case-item open" data-id="' + esc(c.id) + '">' +
        '<div class="case-head"><div><div class="case-name">' + esc(c.name) + '</div>' +
        '<div class="case-meta">' + esc(caseBirthText(c)) + ' · ' + esc(caseFourPillars(c)) + '</div></div></div>' +
        '<div class="case-body"><div class="line">出生：' + esc(caseBirthText(c)) + '</div>' +
        '<div class="line">八字：' + esc(caseFourPillars(c)) + '</div>' +
        '<div class="line">保存：' + esc(c.createdAt || '') + '</div>' +
        '<div class="line" style="margin-top:6px">案例解释：</div>' +
        '<textarea class="case-note" placeholder="写下你对这个案例的解释、判断或备注…">' + esc(c.userAnalysis || '') + '</textarea>' +
        '<div class="case-actions"><button class="btn sm green" data-act="save-note">保存解释</button>' +
        '<button class="btn sm" data-act="load">加载到排盘页</button>' +
        delHtml + '</div></div></div>';
    });
    box.innerHTML = html;
    refreshCaseCount();
  }
  function handleCaseClick(e) {
    var head = e.target.closest('.case-head');
    if (head) {
      head.parentElement.classList.toggle('open');
      return;
    }
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var item = btn.closest('.case-item');
    var id = item.getAttribute('data-id');
    var cases = loadCases();
    var idx = cases.findIndex(function (c) { return String(c.id) === String(id); });
    if (idx < 0) return;
    var act = btn.getAttribute('data-act');
    if (act === 'save-note') {
      var note = item.querySelector('.case-note').value;
      cases[idx].userAnalysis = note;
      storeCases(cases);
      var pageTip = $('casePageTip');
      if (pageTip) pageTip.textContent = '解释已保存';
    } else if (act === 'delete') {
      state.confirmDeleteCaseId = id;
      renderCases();
    } else if (act === 'delete-confirm') {
      cases.splice(idx, 1);
      storeCases(cases);
      refreshCaseCount();
      state.confirmDeleteCaseId = null;
      renderCases();
      var delTip = $('casePageTip');
      if (delTip) delTip.textContent = '案例已删除';
    } else if (act === 'delete-cancel') {
      state.confirmDeleteCaseId = null;
      renderCases();
    } else if (act === 'load') {
      state.confirmDeleteCaseId = null;
      loadCaseIntoForm(cases[idx]);
      showPage('paipan');
    }
  }
  function loadCaseIntoForm(c) {
    var b = c.birthInfo;
    if (!b) return;
    var g = document.querySelector('input[name="gender"][value="' + b.gender + '"]');
    if (g) g.checked = true;
    var cal = document.querySelector('input[name="calendar"][value="' + b.calendarType + '"]');
    if (cal) cal.checked = true;
    $('isLeap').checked = !!b.isLeapMonth;
    $('by').value = b.year; $('bm').value = b.month; $('bd').value = b.day;
    $('bh').value = b.hour; $('bmin').value = b.minute;
    updateModeUI();
    recompute();
  }

  /* ================= AI 分析 ================= */
  var AI_PROVIDERS = {
    deepseek: { baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
    openai: { baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
    custom: { baseUrl: '', model: '' }
  };
  var AI_TYPE_LABEL = {
    comprehensive: '综合分析', career: '事业分析', love: '情感分析',
    health: '健康分析', wealth: '财运分析'
  };
  var AI_SYSTEM_PROMPT = '你是传统八字命理分析助手，使用“全息藏干量化体系”框架解读排盘。要求：中文、结构清晰、分点输出；结合给出的四柱、十神、藏干能量、亲密度与大运流年数据，不编造数据里没有的信息；不做确定性医疗、投资、生死断言，结尾注明“仅供参考”。若提供了系统规则或用户自定义规则，必须在分析中优先遵循并体现这些规则。';

  function loadAiConfig() {
    var def = { provider: 'deepseek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat', apiKey: '' };
    try {
      var raw = lsGet('bazi_ai_config');
      if (raw) {
        var cfg = JSON.parse(raw);
        return {
          provider: cfg.provider || def.provider,
          baseUrl: cfg.baseUrl || def.baseUrl,
          model: cfg.model || def.model,
          apiKey: cfg.apiKey || ''
        };
      }
    } catch (e) {}
    return def;
  }
  function loadAiConfigToForm() {
    var cfg = loadAiConfig();
    $('aiProvider').value = cfg.provider;
    $('aiBaseUrl').value = cfg.baseUrl;
    $('aiModel').value = cfg.model;
    $('aiKey').value = cfg.apiKey;
  }
  function saveAiConfig() {
    var cfg = {
      provider: $('aiProvider').value,
      baseUrl: $('aiBaseUrl').value.trim(),
      model: $('aiModel').value.trim(),
      apiKey: $('aiKey').value.trim()
    };
    var ok = lsSet('bazi_ai_config', JSON.stringify(cfg));
    $('aiSaveTip').textContent = ok ? '已保存（仅存本机浏览器）' : '已应用（当前环境限制本地存储，仅本次会话有效）';
    if (!ok) showStorageWarn();
  }
  function updateAiUI() {
    var run = $('btnAiRun'), stop = $('btnAiStop');
    if (!run) return;
    run.disabled = !state.chart || state.aiLoading;
    run.classList.toggle('hidden', state.aiLoading);
    stop.classList.toggle('hidden', !state.aiLoading);
  }
  function resetAiState() {
    state.aiReqId++;
    if (state.aiAbort) { try { state.aiAbort.abort(); } catch (e) {} state.aiAbort = null; }
    state.aiLoading = false;
    state.aiText = '';
    var out = $('aiOutput');
    if (out) out.innerHTML = '<div class="ai-loading">选择分析类型，点击“开始 AI 分析”。</div>';
    var st = $('aiStatus');
    if (st) st.textContent = '';
    updateAiUI();
  }
  function stopAI() {
    if (state.aiAbort) state.aiAbort.abort();
  }
  function buildAiPrompt(chart, type) {
    var p = chart.pillars;
    var names = ['年柱', '月柱', '日柱', '时柱'];
    var gz = p.map(function (x) { return x.gan + x.zhi; });
    var day = chart.dayMaster;
    var tenGods = p.map(function (x, i) {
      if (i === 2) return '日主';
      return names[i] + '透干 ' + shenShiName(chart.dayGanIdx, x.ganIdx);
    }).join('；');
    var hidden = chart.hidden.map(function (arr, i) {
      return names[i] + '（' + gz[i] + '）：' + arr.map(function (h) {
        return h.stem + h.ss + h.phase + h.score;
      }).join('、');
    }).join('\n');
    var intimacy = chart.intimacy.map(function (it) {
      return it.pillarName + '总亲密度' + it.total + '%(' + it.levelLabel + ')，关系' + it.relationScore + '%，状态' + it.stateScore + '%(' + it.phaseName + ')';
    }).join('；');
    var dayun = chart.daYuns.map(function (d) { return d.ageText + ' ' + d.gan + d.zhi; }).join('；');
    var nowYear = new Date().getFullYear();
    var ageNow = nowYear - chart.solar.y;
    var input = chart.input;
    var lines = [
      '【排盘数据】',
      '性别：' + (input.gender === 0 ? '男' : '女'),
      '公历：' + chart.solar.y + '年' + chart.solar.m + '月' + chart.solar.d + '日 ' + pad2(input.hour) + ':' + pad2(input.minute),
      '四柱：年 ' + gz[0] + '｜月 ' + gz[1] + '｜日 ' + gz[2] + '｜时 ' + gz[3],
      '日主：' + day.gan + day.wxCn + '（' + (day.yang ? '阳' : '阴') + day.wxCn + '）',
      '十神：' + tenGods,
      '起运：' + chart.qiYun.startAgeText + '起运，' + (chart.isForward ? '顺排' : '逆排'),
      '大运：' + dayun,
      '亲密度：' + intimacy,
      '当前公历年份：' + nowYear + '年（约' + ageNow + '岁）',
      '全息藏干（天干+十神+长生+分数）：',
      hidden,
      '',
      '请以【' + (AI_TYPE_LABEL[type] || '综合分析') + '】为主题输出分析报告，依次给出：一、基本信息；二、五行能量与结构；三、性格特质；四、大运与流年走势；五、建议。条理清晰，不要堆砌术语，避免绝对化断言。'
    ];
    var customRules = getEnabledRules();
    if (customRules.length) {
      lines.push('', '【系统规则与用户规则（来自内置体系文档与用户自定义，必须优先遵循；若与通用框架冲突，以这些规则为准）】');
      lines.push(customRules.map(function (r, i) { return (i + 1) + '. ' + r; }).join('\n'));
    }
    return lines.join('\n');
  }
  function mdToHtml(md) {
    var s = esc(md);
    s = s.replace(/^### (.+)$/gm, '<h4>$1</h4>');
    s = s.replace(/^## (.+)$/gm, '<h3>$1</h3>');
    s = s.replace(/^# (.+)$/gm, '<h3>$1</h3>');
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/^\s*[-*]\s+(.+)$/gm, '<div class="md-li">• $1</div>');
    s = s.replace(/^\s*(\d+)\.\s+(.+)$/gm, '<div class="md-li">$1. $2</div>');
    s = s.replace(/\n/g, '<br>');
    return s;
  }
  function runAI() {
    if (state.aiLoading || !state.chart) return;
    var cfg = {
      baseUrl: $('aiBaseUrl').value.trim(),
      model: $('aiModel').value.trim(),
      apiKey: $('aiKey').value.trim()
    };
    var status = $('aiStatus');
    if (!cfg.apiKey) {
      $('aiSettings').classList.remove('hidden');
      status.textContent = '请先在 API 设置中填写 API Key';
      $('aiKey').focus();
      return;
    }
    if (!cfg.baseUrl || !cfg.model) {
      $('aiSettings').classList.remove('hidden');
      status.textContent = '请填写 Base URL 与模型名称';
      return;
    }
    var reqId = ++state.aiReqId;
    var type = $('aiType').value;
    var out = $('aiOutput');
    state.aiLoading = true;
    state.aiText = '';
    updateAiUI();
    status.textContent = '分析中…';
    out.innerHTML = '<div class="ai-loading">正在连接模型…</div>';
    var ctrl = new AbortController();
    state.aiAbort = ctrl;
    var url = cfg.baseUrl.replace(/\/+$/, '') + '/chat/completions';
    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + cfg.apiKey
      },
      body: JSON.stringify({
        model: cfg.model,
        stream: true,
        temperature: 0.7,
        messages: [
          { role: 'system', content: AI_SYSTEM_PROMPT },
          { role: 'user', content: buildAiPrompt(state.chart, type) }
        ]
      }),
      signal: ctrl.signal
    }).then(function (res) {
      if (state.aiReqId !== reqId) return;
      if (!res.ok) {
        return res.text().then(function (t) {
          throw new Error('API 返回 ' + res.status + '：' + t.slice(0, 400));
        });
      }
      if (!res.body || !res.body.getReader) {
        return res.json().then(function (j) {
          if (state.aiReqId !== reqId) return;
          var ch = j.choices && j.choices[0];
          var content = ch && ((ch.message && ch.message.content) || (ch.delta && ch.delta.content)) || '';
          state.aiText = content;
          out.innerHTML = mdToHtml(content);
        });
      }
      var reader = res.body.getReader();
      var dec = new TextDecoder();
      var buf = '';
      return new Promise(function (resolve, reject) {
        function pump() {
          reader.read().then(function (r) {
            if (state.aiReqId !== reqId) { reject({ name: 'AbortError' }); return; }
            if (r.done) { resolve(); return; }
            buf += dec.decode(r.value, { stream: true });
            var idx;
            while ((idx = buf.indexOf('\n')) >= 0) {
              var line = buf.slice(0, idx).trim();
              buf = buf.slice(idx + 1);
              if (line.indexOf('data:') !== 0) continue;
              var payload = line.slice(5).trim();
              if (!payload || payload === '[DONE]') continue;
              try {
                var j = JSON.parse(payload);
                var ch = j.choices && j.choices[0];
                var delta = ch && ((ch.delta && ch.delta.content) || (ch.message && ch.message.content));
                if (delta) {
                  state.aiText += delta;
                  out.innerHTML = mdToHtml(state.aiText);
                }
              } catch (e) {}
            }
            pump();
          }).catch(reject);
        }
        pump();
      });
    }).then(function () {
      if (state.aiReqId !== reqId) return;
      if (!state.aiLoading) return;
      state.aiLoading = false;
      status.textContent = state.aiText ? '分析完成' : '模型没有返回内容';
      if (!state.aiText) out.innerHTML = '<div class="ai-loading">模型没有返回内容</div>';
      updateAiUI();
    }).catch(function (err) {
      if (state.aiReqId !== reqId) return;
      var aborted = err && err.name === 'AbortError';
      state.aiLoading = false;
      if (aborted) {
        status.textContent = '已停止';
        out.innerHTML = state.aiText ? mdToHtml(state.aiText) : '<div class="ai-loading">已停止</div>';
      } else {
        status.textContent = '调用失败';
        out.innerHTML = '<div class="ai-error">' + esc(err && err.message ? err.message : String(err)) + '</div>' +
          '<div class="ai-hint">若为跨域（CORS）错误，请在 API 设置中改用支持浏览器直连的代理地址。</div>';
      }
      updateAiUI();
    });
  }

  /* ================= AI 规则提炼 ================= */
  var RULES_KEY = 'bazi_custom_rules';
  var BUILTIN_SEED_KEY = 'bazi_builtin_seeded_v1';
  /* 由《八字预测爱情的预测逻辑》《全息藏干量化与时空分工》两篇文档提炼的内置系统规则 */
  var BUILTIN_RULES = [
    { id: 'builtin-01', category: '核心框架', text: '以日主天干为核心，先定日主五行与阴阳，再以日主为核心分配十神；藏干能量、亲密度与转化关系均围绕日主判断。' },
    { id: 'builtin-02', category: '核心框架', text: '全息藏干：每个地支完整潜藏甲、乙、丙、丁、戊、己、庚、辛、壬、癸十天干，不按本气/中气/余气划分；地支为体（能量容器），藏干为用（功能动力）。' },
    { id: 'builtin-03', category: '核心框架', text: '藏干能量严格用长生十二诀判定：绝-3、胎-2、墓与养-1、长生与死0、沐浴与病1、冠带与衰2、临官3、帝旺4；同柱十个藏干独立判定，互不干扰。' },
    { id: 'builtin-04', category: '核心框架', text: '能量≥0为可向外释放（富足），<0为需要补充（匮乏）；统计某一十神强弱须汇总其全部藏干能量，不能只看单个藏干或天干。' },
    { id: 'builtin-05', category: '核心框架', text: '天干提供外部环境并给藏干五行生克；地支提供场域并为藏干提供长生状态；地支与藏干之间论刑冲合害；三者须合看，构成天地人能量闭环。' },
    { id: 'builtin-06', category: '核心框架', text: '藏干是连接原局与流年、流月的能量桥梁；分析大运、流年、流月时，各时空藏干须全面交互，不可遗漏。' },
    { id: 'builtin-07', category: '四柱场域', text: '四柱场域：年柱=家外·宏观·时代/社会；月柱=家内·中观·家庭/圈层；日柱=自身·微观·核心本体；时柱=习性·核心·潜意识。' },
    { id: 'builtin-08', category: '四柱场域', text: '家内（月）与家外（年）通过地支藏干全面生克双向交互；日柱为中心枢纽，承接年、月、时三柱能量；时柱通过藏干影响自身并反作用于年、月。' },
    { id: 'builtin-09', category: '十神', text: '十神显隐：正财显性拥有、偏财隐性拥有；正官显性控制、七杀隐性控制；正印显性精神、偏印隐性精神；劫财显性助力、比肩隐性助力；伤官显性执行、食神隐性执行。' },
    { id: 'builtin-10', category: '十神', text: '十神爱情映射：财星=感情资源/物质付出/婚恋现实基础；官杀=关系约束/婚恋责任/情感边界；印星=精神依赖/情感滋养/心灵契合度；比劫=情感竞争者/婚恋同行者/情感帮扶；食伤=主动追求/情感表达/浪漫创造力。' },
    { id: 'builtin-11', category: '十神', text: '十神事业映射：财星=财富/商业交易/收入来源；官杀=职场管控/事业竞争/规则约束；印星=知识赋能/长辈帮扶/经验积累；比劫=同行伙伴/合作资源/竞争与帮扶；食伤=核心执行力/创意落地/事业突破。' },
    { id: 'builtin-12', category: '十神', text: '十神精神映射：财星=物质安全感/现实满足；官杀=规则意识/责任感/抗压能力；印星=认知体系/精神寄托/内心安稳；比劫=人际归属/竞争意识/团队协作；食伤=创造力/表达欲/内心释放。' },
    { id: 'builtin-13', category: '十神', text: '十神吉凶只由藏干能量强度与转化关系决定，与显隐属性本身无关；十神严格依五行生克判定，只与日主和藏干五行相关（如癸水日主印星为金，非木）。' },
    { id: 'builtin-14', category: '五行', text: '五行本质与十神对应：土=结构承载→印星；金=构成凝聚→财星；水=渗透传递→比劫；木=吸收转化→食伤；火=发展能量→官杀。' },
    { id: 'builtin-15', category: '五行', text: '五行能量通过生、克、藏、化流动，刑冲合害只改变显化路径、无绝对吉凶；所有作用须基于全藏干参与，不能只看单一藏干或天干。' },
    { id: 'builtin-16', category: '食伤转化', text: '食伤是能性转化的核心执行力量；财官印的获得与释放都要看食伤与对应十神的能量对比。' },
    { id: 'builtin-17', category: '食伤转化', text: '食伤与比劫：食伤>比劫则日主借人脉推进项目、主导情感竞争；食伤<比劫则被同行压制、情感遇竞争者。' },
    { id: 'builtin-18', category: '食伤转化', text: '食伤与财星：食伤>财星则执行力获财富、主动表达获情感资源；食伤<财星则财富成负累、过度依赖物质生矛盾。' },
    { id: 'builtin-19', category: '食伤转化', text: '食伤与官杀：食伤>官杀则突破规则获掌控力、明确情感边界；食伤<官杀则被规则压制、情感约束过多。' },
    { id: 'builtin-20', category: '食伤转化', text: '食伤与印星：食伤>印星则把知识转化为能力、获情感滋养；食伤<印星则被固有认知束缚、过度依赖对方。' },
    { id: 'builtin-21', category: '食伤转化', text: '食伤与日主：食伤>日主则执行力强但不持久、情感表达冲动；食伤<日主则执行力顺畅持久、情感稳定理性。' },
    { id: 'builtin-22', category: '食伤转化', text: '若食伤处死、墓、绝则无食伤可用；若比劫/财/官杀/印处死、墓、绝，则对应十神影响不存在（无帮扶、无拥有/负累、无控制、无精神吸纳）。' },
    { id: 'builtin-23', category: '亲密度', text: '亲密度判定：先看日柱自身长生状态；日柱帝旺时，取其他三柱中日主藏干状态最接近日柱者为最亲密柱；非帝旺时，取日主藏干能量最高者为最亲密柱。' },
    { id: 'builtin-24', category: '亲密度', text: '亲密度按能量差值分级：差值≤1为一级（70%权重）；2-3为二级（40%）；4-5为三级（20%）；>5为四级（10%）。' },
    { id: 'builtin-25', category: '亲密度', text: '时空联动：亲密年/月柱时，在不亲密空间行事会受亲密柱显著干扰；亲密时柱时，在年、月场域行事受自身习性主导，易忽视外部规则。' },
    { id: 'builtin-26', category: '亲密度', text: '双人互动：比较对方日柱与自己日柱的亲密度权重与自身四柱最高权重，并参考双方时柱亲密度；前者更大则更依止对方、受对方影响更大；更小则更受自己四柱影响。' },
    { id: 'builtin-27', category: '亲密度', text: '流年大运影响：刑冲→亲密度骤变、易发突发事件；合害→亲密度稳定但能性转化受阻；原局亲密度高的柱被流年大运刑冲合害时，要指出变化来源并预备事件。' },
    { id: 'builtin-28', category: '失衡调理', text: '失衡判定：食伤过旺=食伤能量>15且与其他十神差值>5；财官印匮乏=三者能量均<5且处负能；比劫过旺=比劫>15且食伤<比劫；时空错位=某柱能量占比>40%且其他柱<10%；人际主导=双方日柱亲密度权重>自身最高权重30%以上。' },
    { id: 'builtin-29', category: '失衡调理', text: '调理·食伤过旺：削弱食伤、提升日主承载；选印星场域（学习培训、长辈圈层）；延迟决策、练执行力持久；选理性稳重、知识渊博的印星型伙伴。' },
    { id: 'builtin-30', category: '失衡调理', text: '调理·财官印匮乏：补充财官印、借食伤转化；选创意产业/规则清晰职场；学习提升印星并转化为执行力；选积极主动、资源丰富的比劫型伙伴。' },
    { id: 'builtin-31', category: '失衡调理', text: '调理·比劫过旺：提升食伤、主导比劫；选艺术创作/独立创业；专注核心能力、减少无效社交；选规则意识强、有掌控力的官杀型伙伴。' },
    { id: 'builtin-32', category: '失衡调理', text: '调理·时空错位：优化场域、降低干扰；选亲密柱对应场域；刻意学习外部规则（尤其亲密时柱）；匹配亲密场域的伙伴。' },
    { id: 'builtin-33', category: '失衡调理', text: '调理·人际主导：提升自身能性、平衡亲密度；选独立发展场域；强化核心十神能量；明确人际边界、保持独立。' },
    { id: 'builtin-34', category: '失衡调理', text: '调理时机：能量加持期推进转化（印星期集中学习、财星期拓展财富）；损耗期以守为主（官杀期内部沉淀、比劫期收缩社交）；转折期准备切换（合期抓合作、冲期调方向）。' },
    { id: 'builtin-35', category: '修正补充', text: '食伤能量随流年、流月藏干冲克耗损动态变化，不是恒定值；能量阈值无统一全局标准，须按具体事项、场域、亲密度和大运流年判定。' },
    { id: 'builtin-36', category: '修正补充', text: '动态平衡：某事项核心十神与日主能量差≤2、关联十神（如食伤与官杀）差≤3，且场域内无过度压制或匮乏，即视为能性平衡。' },
    { id: 'builtin-37', category: '修正补充', text: '财星（所有木属性藏干能量总和）是桃花的基础能量；财星薄弱（死、病、绝状态）则难以把握桃花机会。' },
    { id: 'builtin-38', category: '修正补充', text: '事项判定示例：工作属家外，优先聚焦年柱；提取年柱中官杀、食伤、财星的藏干能量；若年柱为亲密柱（70%/40%）则影响放大，否则考量亲密柱对年柱的干扰；再叠加流年大运。' },
    { id: 'builtin-39', category: '修正补充', text: '佛法视角：外境（压力、财富、桃花）是能性失衡的显化，并非固定命定；接纳现状（慈悲），用合理行为避免能量冲突、转化失衡（智慧）；把失衡视作修行契机（官杀过强练忍耐、财星过弱练布施）。' },
    { id: 'builtin-40', category: '爱情预测', text: '爱情预测四步：第一步定日主并分配十神；第二步做天地人分化（年/月/日/时→家外/家内/自身/习性，天干/地支/藏干）；第三步逐柱分析并综合原局；第四步判定四柱亲密度，并判断事件受哪一柱影响。' },
    { id: 'builtin-41', category: '爱情预测', text: '爱情逐柱：年柱看家外拥有/掌控/精神；月柱看家内家庭互动；日柱看自身核心特质与内在需求；时柱看行为惯性与潜意识偏好；结合各柱食伤与财官印比劫能量对比判断关系模式。' },
    { id: 'builtin-42', category: '爱情预测', text: '亲密影响决策：最亲密柱对事件决定影响最大，越不亲密影响越小；年柱空间远、月柱空间近，多数事件发生在年月两个空间；日柱亲近其中之一时，在另一空间用事会受亲密柱影响；若日柱与年月都不亲而更亲时柱，则年月空间用事受时柱影响很大。' }
  ];
  function initBuiltinRules() {
    if (lsGet(BUILTIN_SEED_KEY) === '1') return;
    var rules = loadRules();
    var have = {};
    rules.forEach(function (r) { have[String(r.id)] = true; });
    BUILTIN_RULES.forEach(function (b) {
      if (!have[b.id]) {
        rules.push({ id: b.id, text: b.text, category: b.category, enabled: true, builtin: true, createdAt: '内置系统规则' });
      }
    });
    storeRules(rules);
    lsSet(BUILTIN_SEED_KEY, '1');
  }
  function restoreBuiltinRules() {
    var rules = loadRules();
    var byId = {};
    rules.forEach(function (r) { byId[String(r.id)] = r; });
    BUILTIN_RULES.forEach(function (b) {
      if (byId[b.id]) {
        byId[b.id].text = b.text;
        byId[b.id].category = b.category;
        byId[b.id].builtin = true;
        byId[b.id].enabled = true;
      } else {
        rules.push({ id: b.id, text: b.text, category: b.category, enabled: true, builtin: true, createdAt: '内置系统规则' });
      }
    });
    storeRules(rules);
    renderRules();
  }
  function loadRules() {
    if (MEM.rules) return MEM.rules.slice();
    var raw = lsGet(RULES_KEY);
    var arr = [];
    if (raw) { try { arr = JSON.parse(raw); } catch (e) { arr = []; } }
    MEM.rules = Array.isArray(arr) ? arr : [];
    return MEM.rules.slice();
  }
  function storeRules(arr) {
    MEM.rules = arr.slice();
    var ok = lsSet(RULES_KEY, JSON.stringify(arr));
    if (!ok) showStorageWarn();
  }
  function getEnabledRules() {
    return loadRules().filter(function (r) { return r && r.enabled !== false; }).map(function (r) { return r.text; });
  }
  function renderRules() {
    var box = $('ruleList');
    if (!box) return;
    var arr = loadRules();
    if (!arr.length) {
      box.innerHTML = '<div class="rule-empty">还没有规则。把文字贴到上面，点“AI 提炼规则”。</div>';
    } else {
      box.innerHTML = arr.map(function (r) {
        var idAttr = esc(r.id);
        if (state.editingRuleId && String(r.id) === String(state.editingRuleId)) {
          return '<div class="rule-item editing" data-id="' + idAttr + '">' +
            '<label class="rule-check"><input type="checkbox" data-rule-toggle="' + idAttr + '"' + (r.enabled !== false ? ' checked' : '') + '></label>' +
            '<textarea class="rule-edit-input" data-rule-edit-input>' + esc(r.text) + '</textarea>' +
            '<div class="rule-item-actions">' +
            '<button class="btn green sm" type="button" data-rule-save="' + idAttr + '">保存</button>' +
            '<button class="btn gray sm" type="button" data-rule-cancel="' + idAttr + '">取消</button>' +
            '</div></div>';
        }
        var ruleDelHtml = (state.confirmDeleteRuleId && String(state.confirmDeleteRuleId) === String(r.id))
          ? '<button class="btn red sm" type="button" data-rule-del-confirm="' + idAttr + '">确认删除</button>' +
            '<button class="btn gray sm" type="button" data-rule-del-cancel="' + idAttr + '">取消</button>'
          : '<button class="btn gray sm" type="button" data-rule-del="' + idAttr + '">删除</button>';
        return '<div class="rule-item" data-id="' + idAttr + '">' +
          '<label class="rule-check"><input type="checkbox" data-rule-toggle="' + idAttr + '"' + (r.enabled !== false ? ' checked' : '') + '></label>' +
          '<div class="rule-text">' + (r.builtin ? '<span class="rule-tag">内置</span>' : '') + esc(r.text) + '</div>' +
          '<div class="rule-item-actions">' +
          '<button class="btn gray sm" type="button" data-rule-edit="' + idAttr + '">修改</button>' +
          ruleDelHtml +
          '</div></div>';
      }).join('');
    }
    var n = getEnabledRules().length;
    var usage = $('ruleUsage');
    if (usage) usage.textContent = '已启用 ' + n + ' 条规则';
    var info = $('aiRulesInfo');
    if (info) info.textContent = n ? '已载入 ' + n + ' 条规则' : '';
  }
  function parseRules(content) {
    var s = String(content == null ? '' : content).trim();
    s = s.replace(/^```[a-zA-Z]*\s*/, '').replace(/```\s*$/, '').trim();
    var m = s.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        var j = JSON.parse(m[0]);
        if (j && Array.isArray(j.rules)) {
          return j.rules.map(function (x) { return String(x).trim(); }).filter(Boolean);
        }
      } catch (e) {}
    }
    return s.split(/\r?\n/).map(function (line) {
      return line.replace(/^\s*(?:\d+[\.、)]|[-*•])\s*/, '').trim();
    }).filter(Boolean);
  }
  function extractRules() {
    var input = $('ruleInput');
    var text = input.value.trim();
    var status = $('ruleStatus');
    if (!text) { status.textContent = '请先输入要解析的文字'; return; }
    var cfg = {
      baseUrl: $('aiBaseUrl').value.trim(),
      model: $('aiModel').value.trim(),
      apiKey: $('aiKey').value.trim()
    };
    if (!cfg.apiKey) {
      $('aiSettings').classList.remove('hidden');
      status.textContent = '请先在上方 API 设置中填写 API Key';
      return;
    }
    if (!cfg.baseUrl || !cfg.model) {
      $('aiSettings').classList.remove('hidden');
      status.textContent = '请先填写 Base URL 与模型名称';
      return;
    }
    var btn = $('btnExtractRules');
    btn.disabled = true;
    status.textContent = '正在提炼规则…';
    fetch(cfg.baseUrl.replace(/\/+$/, '') + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + cfg.apiKey
      },
      body: JSON.stringify({
        model: cfg.model,
        stream: false,
        temperature: 0.2,
        messages: [
          { role: 'system', content: '你是规则提炼助手。请把用户提供的文字深度解析成可复用于八字命盘分析的规则条目。要求：1) 保留用户原意，不要编造；2) 每条规则独立、简短、可执行；3) 输出严格 JSON，格式为 {"rules":["规则1","规则2"]}；除 JSON 外不要输出任何其他内容。' },
          { role: 'user', content: text }
        ]
      })
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) { throw new Error('API 返回 ' + res.status + '：' + t.slice(0, 300)); });
      }
      return res.json();
    }).then(function (j) {
      var ch = j.choices && j.choices[0];
      var content = ch && ch.message && ch.message.content || '';
      var rules = parseRules(content);
      if (!rules.length) throw new Error('没有解析出规则：' + content.slice(0, 200));
      $('ruleExtracted').value = rules.join('\n');
      $('ruleExtractedWrap').classList.remove('hidden');
      status.textContent = '已提炼 ' + rules.length + ' 条，可修改后保存';
      $('ruleExtracted').focus();
    }).catch(function (err) {
      status.textContent = '提炼失败：' + (err && err.message ? err.message : String(err));
    }).then(function () {
      btn.disabled = false;
    });
  }
  function saveExtractedRules() {
    var raw = $('ruleExtracted').value;
    var lines = raw.split(/\r?\n/).map(function (line) {
      return line.replace(/^\s*(?:\d+[\.、)]|[-*•])\s*/, '').trim();
    }).filter(Boolean);
    var status = $('ruleStatus');
    if (!lines.length) { status.textContent = '没有可保存的规则'; return; }
    var arr = loadRules();
    var seen = {};
    arr.forEach(function (r) { seen[r.text] = true; });
    var added = 0;
    lines.forEach(function (t) {
      if (seen[t]) return;
      seen[t] = true;
      arr.push({
        id: String(Date.now()) + '-' + Math.random().toString(36).slice(2, 7),
        text: t, enabled: true, createdAt: new Date().toLocaleString('zh-CN')
      });
      added++;
    });
    storeRules(arr);
    renderRules();
    $('ruleExtractedWrap').classList.add('hidden');
    $('ruleExtracted').value = '';
    status.textContent = added ? ('已保存 ' + added + ' 条规则') : '这些规则已在规则库中';
  }

  /* ================= 启动 ================= */
  function init() {
    if (!checkStorage()) showStorageWarn();
    updateModeUI();
    bindEvents();
    loadAiConfigToForm();
    refreshCaseCount();
    renderCases();
    initBuiltinRules();
    renderRules();
    renderAll();
    showPage('paipan');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
