/* Wallpaper Engine 属性桥接：WE 原生属性面板的值 → localStorage 配置。
   WE 加载时调用 applyUserProperties；浏览器无人调用，本文件静默。
   ⛔ project.json 属性 key 用英文，text 才写中文。
   属性：cd_duration_hms / cd_duration_min（时长）；cd_rule1_* 内部剩余、cd_rule2_* 现在时刻。
   每组规则：at + danger / blue / atField / beast；未添加的属性忽略，规则时间 0:0:0 未启用。
   侧边不由 WE 属性控制，沿用 localStorage 已有 side，默认 left。 */
(function(){
  'use strict';

  const KEY = 'eva-timer-config-v1';
  const FIXED_AXES = ['countdown', 'clock'];
  let pendingTimer = null;

  const DEFAULTS = {
    cd_duration_hms: '0:5:0',
    cd_duration_min: 5
  };
  for (let i = 1; i <= FIXED_AXES.length; i++){
    DEFAULTS['cd_rule' + i + '_at'] = '0:0:0';
    DEFAULTS['cd_rule' + i + '_danger'] = false;
    DEFAULTS['cd_rule' + i + '_blue'] = false;
    DEFAULTS['cd_rule' + i + '_atField'] = false;
    DEFAULTS['cd_rule' + i + '_beast'] = false;
  }
  const snapshot = Object.assign({}, DEFAULTS);

  function changedValues(props){
    const out = {};
    if (!props || typeof props !== 'object') return out;
    for (const k in props){
      if (Object.prototype.hasOwnProperty.call(props, k) && props[k] && props[k].value !== undefined)
        out[k] = props[k].value;
    }
    return out;
  }

  function val(values, key){
    return values && values[key] !== undefined ? values[key] : DEFAULTS[key];
  }

  /* "H:M:S" → 分钟小数；兼容 "M:S"。非法返回 null */
  function parseHMS(s){
    if (s === undefined || s === null) return null;
    const m = String(s).trim().match(/^(\d+):(\d+):(\d+)$/) || String(s).trim().match(/^(\d+):(\d+)$/);
    if (!m) return null;
    const h = m.length === 4 ? +m[1] : 0;
    const i = m.length === 4 ? +m[2] : +m[1];
    const sec = m.length === 4 ? +m[3] : +m[2];
    if (i > 59 || sec > 59) return null;
    const min = h * 60 + i + sec / 60;
    return Number.isFinite(min) ? min : null;
  }

  function splitMin(min){
    const total = Math.round(min * 60);
    return { h:Math.floor(total / 3600), m:Math.floor((total % 3600) / 60), s:total % 60 };
  }

  function readSide(){
    try {
      const cur = JSON.parse(localStorage.getItem(KEY));
      if (cur && (cur.side === 'left' || cur.side === 'right')) return cur.side;
    } catch (e){}
    return 'left';
  }

  function buildFromValues(v){
    const out = { durationMs: 5 * 60000, rules: [], side: readSide() };

    const hms = parseHMS(val(v, 'cd_duration_hms'));
    const dmin = val(v, 'cd_duration_min');
    let min = hms;
    if (min === null && Number(dmin) > 0) min = +dmin;
    if (min !== null) out.durationMs = Math.max(1 / 60, Math.min(1440, min)) * 60000;

    for (let i = 1; i <= FIXED_AXES.length; i++){
      const at = parseHMS(val(v, 'cd_rule' + i + '_at'));
      if (at === null || at <= 0) continue;
      out.rules.push({
        id: 'we' + i,
        axis: FIXED_AXES[i - 1],
        at: at,
        act: {
          danger: !!val(v, 'cd_rule' + i + '_danger'),
          blue:   !!val(v, 'cd_rule' + i + '_blue'),
          atField:   !!val(v, 'cd_rule' + i + '_atField'),
          beast:  !!val(v, 'cd_rule' + i + '_beast')
        }
      });
    }
    return out;
  }

  function build(props){
    return buildFromValues(Object.assign({}, DEFAULTS, changedValues(props)));
  }

  function normRules(rules){
    if (!Array.isArray(rules)) return [];
    return rules.filter(r => r && (r.axis === 'countdown' || r.axis === 'clock')).map(r => {
      const act = r.act || {};
      return {
        axis: r.axis,
        at: Number(r.at),
        danger: !!act.danger,
        blue: !!act.blue,
        atField: !!act.atField,
        beast: !!act.beast
      };
    });
  }

  function sameCfg(a, b){
    if (!a || !b) return false;
    return Math.round(Number(a.durationMs)) === Math.round(Number(b.durationMs)) &&
      (a.side || 'left') === (b.side || 'left') &&
      JSON.stringify(normRules(a.rules)) === JSON.stringify(normRules(b.rules));
  }

  function writeAndApply(cfg){
    let cur = null;
    try { cur = JSON.parse(localStorage.getItem(KEY)); } catch (e){ cur = null; }
    if (sameCfg(cur, cfg)) return;   /* 值未变不重载 */
    try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e){ return; }
    if (window.location && typeof window.location.reload === 'function') window.location.reload();
  }

  function apply(props){
    const changes = changedValues(props);
    if (!Object.keys(changes).length) return;
    Object.assign(snapshot, changes);
    const cfg = buildFromValues(snapshot);
    if (pendingTimer) clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => { pendingTimer = null; writeAndApply(cfg); }, 400);   /* 滑块拖动去抖 */
  }

  const listener = window.wallpaperPropertyListener || {};
  const prev = typeof listener.applyUserProperties === 'function' ? listener.applyUserProperties : null;
  listener.applyUserProperties = function(props){
    if (prev) prev(props);
    apply(props);
  };
  window.wallpaperPropertyListener = listener;

  /* 仅供本地探针自检，不参与运行逻辑 */
  window.EVA_WE_BRIDGE_TEST = { build, parseHMS, splitMin, snapshot, DEFAULTS };
})();
