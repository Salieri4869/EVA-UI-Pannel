/* 七段数码管：几何、布局、数字映射、DOM 挂载与形状切换 */
(function(){
'use strict';

const SVG_NS = 'http://www.w3.org/2000/svg';

/* 段位布局：l=left  top=顶边  w/h=尺寸  th=笔画粗细  g=段间缝隙 */
/* 倒计时 5 位：3 位大字（分 / 秒十 / 秒个）+ 2 位小字（百分秒十 / 个） */
const COUNTDOWN_LAYOUT = [
  {l:0,   top:0,  w:115, h:229, th:26, g:4},
  {l:153, top:0,  w:115, h:229, th:26, g:4},
  {l:284, top:0,  w:115, h:229, th:26, g:4},
  {l:443, top:64, w:77,  h:165, th:20, g:3},
  {l:538, top:64, w:77,  h:165, th:20, g:3}
];
const COUNTDOWN_DOTS = [[127.5, 60], [127.5, 166], [414.5, 109], [414.5, 177]];

const CLOCK_LAYOUT = [
  {l:0,   top:15.5, w:95, h:198, th:22, g:3.5},
  {l:109, top:15.5, w:95, h:198, th:22, g:3.5},
  {l:242, top:15.5, w:95, h:198, th:22, g:3.5},
  {l:351, top:15.5, w:95, h:198, th:22, g:3.5},
  {l:484, top:86.5, w:60, h:127, th:15, g:2.5},
  {l:556, top:86.5, w:60, h:127, th:15, g:2.5}
];
const CLOCK_DOTS   = [[216.5, 67], [216.5, 159], [458.5, 67], [458.5, 159]];

const SEG_MASK = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abfgcd']
  .map(letters => {
    let mask = 0;
    for (let i = 0; i < letters.length; i++) mask |= 1 << (letters.charCodeAt(i) - 97);
    return mask;
  });

function buildSegGeometry(width, height, thickness, gap){
  const d = gap * 0.7071;
  const h = thickness / 2;
  const xl = h, xr = width - h;
  const yt = h, ym = height / 2, yb = height - h;
  const horizontal = (x1, x2, y) => [
    [x1 + d, y], [x1 + d + h, y - h], [x2 - d - h, y - h],
    [x2 - d, y], [x2 - d - h, y + h], [x1 + d + h, y + h]
  ];
  const vertical = (x, y1, y2) => [
    [x, y1 + d], [x + h, y1 + d + h], [x + h, y2 - d - h],
    [x, y2 - d], [x - h, y2 - d - h], [x - h, y1 + d + h]
  ];
  return {
    a: horizontal(xl, xr, yt),
    b: vertical(xr, yt, ym),
    c: vertical(xr, ym, yb),
    d: horizontal(xl, xr, yb),
    e: vertical(xl, ym, yb),
    f: vertical(xl, yt, ym),
    g: horizontal(xl, xr, ym)
  };
}

/* ROE 专用七段：圆角矩形外轮廓；上下横段与竖段之间是斜缝；右上竖段斜缝更陡、顶端升到顶边。
   中横段 g 的尖头伸到外边缘，斜边与竖段端头同形，仅差一道缝宽。 */
const ROE_GAP_SCALE = 1.5;   // ROE 的段间缝隙 = 布局里的 g × 这个倍数
function buildSegGeometryROE(width, height, thickness, gapBase){
  const gap = gapBase * ROE_GAP_SCALE;
  const W = width, H = height, T = thickness, ym = H / 2;
  const hq = gap * 0.7071;                     // 45° 斜缝单侧的 x−y 偏移
  const hg = T / 2;                            // g 的半厚
  const m  = hg / T;                           // g / 竖段端头斜边的斜率
  const Gv = gap * Math.sqrt(1 + m * m);       // 该斜边方向上，缝宽对应的竖直错位
  const dxr = 0.27 * T;                        // 右上斜缝：顶边比内角向右多出的距离
  const slope = dxr / T;
  const hx = (gap / 2) * Math.sqrt(1 + slope * slope);
  const xr = W - T, E = 10;                    // E：多边形先画出界，再由圆角轮廓裁掉
  const yBt = (dxr + hx) / slope;

  const top = {
    a: [[hq - E, -E], [xr + dxr + E * slope - hx, -E], [xr - hx, T], [T + hq, T]],
    f: [[-E, -E + hq], [T, T + hq], [T, ym - Gv - hg], [0, ym - Gv], [-E, ym - Gv]],
    b: [[xr + dxr + hx + E * slope, -E], [W + E, -E], [W + E, ym - Gv], [W, ym - Gv],
        [xr, ym - Gv - hg], [xr, yBt]]
  };
  const flip = pts => pts.map(([x, y]) => [x, H - y]);
  const raw = {
    a: top.a, f: top.f, b: top.b,
    g: [[0, ym], [T, ym - hg], [xr, ym - hg], [W, ym], [xr, ym + hg], [T, ym + hg]],
    d: flip(top.a), e: flip(top.f), c: flip(top.b)
  };

  // 圆角外轮廓（凸多边形）
  const R = Math.min(0.17 * W, H / 4), N = 8, outline = [];
  for (const [cx, cy, a0] of [[R, R, 180], [W - R, R, 270], [W - R, H - R, 0], [R, H - R, 90]]){
    for (let i = 0; i <= N; i++){
      const t = (a0 + 90 * i / N) * Math.PI / 180;
      outline.push([cx + R * Math.cos(t), cy + R * Math.sin(t)]);
    }
  }
  const clip = subject => {
    let out = subject;
    for (let i = 0; i < outline.length && out.length; i++){
      const A = outline[i], B = outline[(i + 1) % outline.length];
      const side = P => (B[0] - A[0]) * (P[1] - A[1]) - (B[1] - A[1]) * (P[0] - A[0]);
      const input = out; out = [];
      for (let j = 0; j < input.length; j++){
        const P = input[j], Q = input[(j + 1) % input.length];
        const sp = side(P), sq = side(Q);
        if (sp >= 0) out.push(P);
        if ((sp >= 0) !== (sq >= 0)){
          const t = sp / (sp - sq);
          out.push([P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]);
        }
      }
    }
    return out;
  };
  const geo = {};
  for (const k in raw) geo[k] = clip(raw[k]);
  return geo;
}

/* 参考图数码管实测：整块一条 45° 对角渐变（残差 1.7°），左上 291° 紫 → 右下 352° 红；
   t = 0.651·u + 0.349·v（u、v 为 segwrap 内归一化坐标）。红只集中在最后一位的右下角 */
const AT_FIELD_DIGIT_STOPS = [[0,'#8d5298'],[.1,'#965199'],[.2,'#994c92'],[.3,'#9d4689'],[.4,'#a4407f'],
  [.5,'#ac3872'],[.6,'#b43266'],[.7,'#bf2d58'],[.8,'#c0214a'],[.9,'#d01a3a'],[1,'#e8142c']];

function createDigit(spec, extraClass){
  const geometry = buildSegGeometry(spec.w, spec.h, spec.th, spec.g);
  const geometryROE = buildSegGeometryROE(spec.w, spec.h, spec.th, spec.g);
  const fmt = pts => pts.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ');
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'digit' + (extraClass ? ' ' + extraClass : ''));
  svg.setAttribute('viewBox', `0 0 ${spec.w} ${spec.h}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = `left:${spec.l}px;top:${spec.top}px;width:${spec.w}px;height:${spec.h}px`;
  /* G 滤镜（紫→红）：整块数码管共用一条对角渐变。userSpaceOnUse + 本位偏移，
     所有位（倒计时 5 位 / 时钟 6 位）在 segwrap 坐标里连成同一条渐变；颜色由 22 章 CSS 通过 --atFieldFill 取用 */
  {
    const gid = 'atFieldGd' + (createDigit.n = (createDigit.n || 0) + 1);
    const defs = document.createElementNS(SVG_NS, 'defs');
    const lg = document.createElementNS(SVG_NS, 'linearGradient');
    lg.setAttribute('id', gid);
    lg.setAttribute('gradientUnits', 'userSpaceOnUse');
    lg.setAttribute('x1', (0 - spec.l).toFixed(1));      lg.setAttribute('y1', (0 - spec.top).toFixed(1));
    lg.setAttribute('x2', (306.8 - spec.l).toFixed(1));  lg.setAttribute('y2', (444 - spec.top).toFixed(1));
    AT_FIELD_DIGIT_STOPS.forEach(([o, c]) => {
      const st = document.createElementNS(SVG_NS, 'stop');
      st.setAttribute('offset', o); st.setAttribute('stop-color', c);
      lg.appendChild(st);
    });
    defs.appendChild(lg); svg.appendChild(defs);
    svg.style.setProperty('--atFieldFill', `url(#${gid})`);
  }

  const segs = new Array(7);
  for (let i = 0; i < 7; i++){
    const key = String.fromCharCode(97 + i);
    const polygon = document.createElementNS(SVG_NS, 'polygon');
    polygon.setAttribute('class', 'seg');
    polygon._ptsE = fmt(geometry[key]);
    polygon._ptsR = fmt(geometryROE[key]);
    polygon.setAttribute('points', polygon._ptsE);
    svg.appendChild(polygon);
    segs[i] = polygon;
  }
  return { el: svg, segs, mask: 0 };
}

function mountDigits(host, digits, dots, dotClass){
  const fragment = document.createDocumentFragment();
  for (const digit of digits) fragment.appendChild(digit.el);
  for (const [x, y] of dots){
    const dot = document.createElement('i');
    dot.className = dotClass;
    dot.style.cssText = `left:${x}px;top:${y}px`;
    fragment.appendChild(dot);
  }
  host.appendChild(fragment);
}

function setDigitMask(digits, index, mask){
  const digit = digits[index];
  if (digit.mask === mask) return;
  const changed = digit.mask ^ mask;
  digit.mask = mask;
  for (let bit = 0; bit < 7; bit++){
    if ((changed >> bit) & 1) digit.segs[bit].classList.toggle('on', !!((mask >> bit) & 1));
  }
}

function create({ segWrap, clockDig }){
  const countdownDigits = COUNTDOWN_LAYOUT.map(spec => createDigit(spec, 'cd'));
  const clockDigits = CLOCK_LAYOUT.map(spec => createDigit(spec, ''));
  mountDigits(segWrap, countdownDigits, COUNTDOWN_DOTS, 'dot cd');
  mountDigits(clockDig, clockDigits, CLOCK_DOTS, 'dot');
  /* EVA05 数码管渐变：按位置从黄绿过渡到橙（对应 21 章 .digit[data-g]） */
  countdownDigits.forEach((d, i) => { d.el.dataset.g = [0, 1, 2, 4, 5][i]; });
  clockDigits.forEach((d, i) => { d.el.dataset.g = i; });

  let segShapeRoe = null;
  function applySegShape(isRoe){
    if (segShapeRoe === isRoe) return;
    segShapeRoe = isRoe;
    for (const digit of countdownDigits.concat(clockDigits))
      for (const seg of digit.segs) seg.setAttribute('points', isRoe ? seg._ptsR : seg._ptsE);
  }

  /* 只取倒计时的冒号点(.dot.cd)：用 .dot 会把时钟那 4 个点也选进来，
     乱码时设的 opacity 会残留到时钟视图，表现为冒号点随机少几个。 */
  return {
    SEG_MASK,
    countdownDigits,
    clockDigits,
    countdownDotEls: [...segWrap.querySelectorAll('.dot.cd')],
    clockDotEls: [...clockDig.querySelectorAll('.dot')],
    setDigitMask,
    applySegShape
  };
}

window.EVASeg = { create };

})();
