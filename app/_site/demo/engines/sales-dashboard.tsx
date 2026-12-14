import type { ReactNode } from 'react';
import { esc, kids } from '../kit';
import type { DemoCtx, DemoEngine, Notif } from '../types';

/**
 * KITTEN CODE demo — sales dashboard with a 7-day forecast (demo/sales-dashboard.html).
 * One wide screen: filters, KPIs, a hand-drawn SVG revenue chart with hover read-out and forecast,
 * top products, a sales-by-hour heatmap and plain-language insights. Sample data made in the browser.
 */

type Pt = { d: Date; v: number };

var BR: Record<string, number> = {
  siam: 1.25,
  cm: 0.85,
  pk: 1.0
};
var CH: Record<string, number> = {
  store: 0.58,
  app: 0.3,
  web: 0.12
};
var PR: Record<string, [price: number, share: number]> = {
  latte: [75, 0.31],
  thai: [65, 0.24],
  matcha: [85, 0.17],
  crois: [70, 0.16],
  amer: [60, 0.12]
};
var WD = [0.92, 0.84, 0.88, 0.95, 1.12, 1.3, 1.18]; // Mon..Sun
var HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
var HP = [0.5, 0.75, 1.0, 0.85, 0.6, 0.7, 0.9, 0.95, 0.8, 0.6, 0.4, 0.25];
var DAYS = 180,
  AVG_BILL = 142;
type State = { br: string; per: number; ch: string; fc: boolean };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    br: 'all',
    per: 30,
    ch: 'all',
    fc: false
  };
}
function rng(seed: string | number) {
  var h = 2166136261;
  var s = String(seed);
  for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return function () {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return (h >>> 0) % 10000 / 10000;
  };
}
function lang() {
  var l = document.documentElement.lang || 'en';
  return l === 'zh' ? 'zh-CN' : l;
}
function dayAt(off: number) {
  var d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + off);
  return d;
}
function wd(d: Date) {
  return (d.getDay() + 6) % 7;
} // Mon = 0
function fmtDay(d: Date, o?: Intl.DateTimeFormatOptions) {
  try {
    return d.toLocaleDateString(lang(), o || {
      day: 'numeric',
      month: 'short'
    });
  } catch (e) {
    return d.toDateString();
  }
}
function k(n: number) {
  return n >= 1e6 ? '฿' + (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? '฿' + Math.round(n / 1e3) + 'k' : '฿' + Math.round(n);
}

// 90 days of history (oldest first) for the current branch + channel
function history(S: State) {
  var brs = S.br === 'all' ? Object.keys(BR) : [S.br];
  var chs = S.ch === 'all' ? Object.keys(CH) : [S.ch];
  var out: Pt[] = [];
  for (var i = DAYS - 1; i >= 0; i--) {
    var d = dayAt(-i),
      v = 0;
    brs.forEach(function (b: string) {
      var r = rng(b + d.toDateString());
      var base = 26000 * BR[b] * WD[wd(d)] * (1 + (DAYS - i) * 0.0022) * (0.9 + r() * 0.2);
      chs.forEach(function (ch: string) {
        v += base * CH[ch];
      });
    });
    out.push({
      d: d,
      v: Math.round(v)
    });
  }
  return out;
}
function forecast(hist: Pt[]) {
  var out: Pt[] = [];
  for (var j = 1; j <= 7; j++) {
    var d = dayAt(j),
      same = hist.filter(function (x) {
        return wd(x.d) === wd(d);
      }).slice(-4);
    var avg = same.reduce(function (a, x) {
      return a + x.v;
    }, 0) / same.length;
    out.push({
      d: d,
      v: Math.round(avg * 1.015)
    });
  }
  return out;
}
function pctTxt(v: number) {
  var r = Math.round(v * 10) / 10;
  if (r === 0) r = 0;
  return (r > 0 ? '+' : '') + r.toFixed(1) + '%';
}
function sum(a: Pt[]) {
  return a.reduce(function (s, x) {
    return s + x.v;
  }, 0);
}
function chart(c: Ctx, pts: Pt[], fc: Pt[] | null) {
  var W = 640,
    H = 230,
    L = 46,
    R = 12,
    T = 14,
    B = 26;
  var all = pts.concat(fc || []);
  var max = Math.max.apply(null, all.map(function (p) {
    return p.v * (fc ? 1.08 : 1);
  }));
  var step = Math.pow(10, Math.floor(Math.log10(max / 4))),
    nice = Math.ceil(max / 4 / step) * step;
  var top = nice * 4,
    n = all.length;
  var X = function (i: number) {
    return L + (W - L - R) * (n === 1 ? 0 : i / (n - 1));
  };
  var Y = function (v: number) {
    return T + (H - T - B) * (1 - v / top);
  };
  var line = pts.map(function (p, i) {
    return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1);
  }).join(' ');
  var area = line + ' L' + X(pts.length - 1).toFixed(1) + ' ' + Y(0) + ' L' + X(0) + ' ' + Y(0) + ' Z';
  var g: ReactNode = '';
  for (var i = 0; i <= 4; i++) g = <>{g}{<><line x1={L} x2={W - R} y1={Y(nice * i)} y2={Y(nice * i)} className="sd-gl" /><text x={L - 8} y={Y(nice * i) + 4} className="sd-ax" textAnchor="end">{k(nice * i)}</text></>}</>;
  var ticks: ReactNode = '',
    every = Math.max(1, Math.round(n / 6));
  all.forEach(function (p, i) {
    if (i % every === 0) ticks = <>{ticks}{<text x={X(i)} y={H - 6} className="sd-ax" textAnchor="middle">{fmtDay(p.d)}</text>}</>;
  });
  var f: ReactNode = '';
  if (fc) {
    var s = pts.length - 1;
    var fl = 'M' + X(s) + ' ' + Y(pts[s].v) + ' ' + fc.map(function (p, j) {
      return 'L' + X(s + j + 1).toFixed(1) + ' ' + Y(p.v).toFixed(1);
    }).join(' ');
    var band = 'M' + X(s) + ' ' + Y(pts[s].v) + ' ' + fc.map(function (p, j) {
      return 'L' + X(s + j + 1).toFixed(1) + ' ' + Y(p.v * 1.08).toFixed(1);
    }).join(' ') + ' ' + fc.slice().reverse().map(function (p, j) {
      return 'L' + X(s + fc.length - j).toFixed(1) + ' ' + Y(p.v * 0.92).toFixed(1);
    }).join(' ') + ' Z';
    f = <><rect x={X(s)} y={T} width={X(n - 1) - X(s)} height={H - T - B} className="sd-fczone" /><path d={band} className="sd-band" /><path d={fl} className="sd-fc" pathLength="1" /></>;
  }
  return <><svg viewBox={`0 0 ${W} ${H}`} className="sd-svg" role="img" aria-label={c.t('chart_title')} data-n={n} data-l={L} data-r={R} data-w={W}><defs><linearGradient id="biFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--accent-color)" stopOpacity=".22" /><stop offset="1" stopColor="var(--accent-color)" stopOpacity="0" /></linearGradient></defs>{g}{ticks}<path d={area} fill="url(#biFill)" className="sd-area" />{f}<path d={line} className="sd-line" pathLength="1" /><line className="sd-cross" x1="0" x2="0" y1={T} y2={H - B} visibility="hidden" /><circle className="sd-dot" r="5" cx="0" cy="0" visibility="hidden" /></svg><div className="sd-tip" hidden /></>;
}
function render(c: Ctx) {
  var S = c.S,
    hist = history(S),
    cur = hist.slice(-S.per),
    prev = hist.slice(-S.per * 2, -S.per);
  var fc = S.fc ? forecast(hist) : null;
  var rev = sum(cur),
    pr = sum(prev),
    chg = (rev - pr) / pr * 100;
  var orders = Math.round(rev / AVG_BILL),
    bill = rev / orders;
  var key = S.br + S.per + S.ch;
  var fresh = c.fresh('v' + key + (S.fc ? 'f' : ''));
  var chip = function (act: string, val: string | number, cur: string | number, label: string) {
    return <button type="button" className="sd-chip" data-act={act} data-v={val} aria-pressed={String(cur) === String(val)}>{label}</button>;
  };
  var filters = <div className="sd-filters"><div className="sd-f"><span>{c.t('branch')}</span><div className="sd-chips">{kids(['all', 'siam', 'cm', 'pk'].map(function (b: string) {
          return chip('br', b, S.br, c.t('br_' + b));
        }))}</div></div><div className="sd-f"><span>{c.t('period')}</span><div className="sd-seg">{kids([7, 30, 90].map(function (p) {
          return chip('per', p, S.per, c.t('p' + p));
        }))}</div></div><div className="sd-f"><span>{c.t('channel')}</span><div className="sd-chips">{kids(['all', 'store', 'app', 'web'].map(function (x) {
          return chip('ch', x, S.ch, c.t('ch_' + x));
        }))}</div></div><label className="et-toggle sd-fct"><input type="checkbox" data-act="fc" defaultChecked={S.fc} /><span />{c.t('forecast')}</label></div>;
  var up = chg >= 0;
  var kpis = <div className={`qc-stats qc-stats-4 sd-kpis${fresh}`}><div><span>{c.t('kpi_rev')}</span><b>{c.baht(rev)}</b><small className={up ? "is-up" : "is-down"}><i className={`bi bi-arrow-${up ? "up" : "down"}-right`} />{" "}{Math.abs(chg).toFixed(1)}{"% "}{c.t('vs_prev', {
          n: S.per
        })}</small></div><div><span>{c.t('kpi_orders')}</span><b>{c.num(orders)}</b><small>{c.t('per_day', {
          n: c.num(Math.round(orders / S.per))
        })}</small></div><div><span>{c.t('kpi_bill')}</span><b>{c.baht(bill)}</b><small>{c.t('per_order')}</small></div><div><span>{c.t('kpi_fc')}</span><b>{fc ? c.baht(sum(fc)) : "—"}</b><small>{fc ? c.t('fc_band') : c.t('fc_off_short')}</small></div></div>;
  var ch = <div className={`dk-card sd-chart${fresh ? " is-draw" : ""}`}><h4>{c.t('chart_title')}<small className="sd-legend"><i className="lg-a" />{c.t('legend_actual')}{fc ? <>{" "}<i className="lg-f" />{c.t('legend_fc')}</> : ""}</small></h4><div className="sd-plot">{chart(c, cur, fc)}</div></div>;

  // top products
  var r = rng(key),
    shares = Object.keys(PR).map(function (p) {
      return {
        p: p,
        s: PR[p][1] * (0.85 + r() * 0.3)
      };
    });
  var tot = shares.reduce(function (a, x) {
    return a + x.s;
  }, 0);
  shares.forEach(function (x) {
    x.s /= tot;
  });
  shares.sort(function (a, z) {
    return z.s - a.s;
  });
  var top = <div className="dk-card"><h4>{c.t('top_products')}</h4><ul className="sd-top">{kids(shares.map(function (x, i) {
        return <li style={{
          "--i": `${i}`
        }}><div className="dk-row"><span>{c.t('pr_' + x.p)}</span><span className="dk-sp" /><b>{c.baht(rev * x.s)}</b><small>{Math.round(x.s * 100)}%</small></div><div className="sd-barw"><i className={fresh ? "is-grow" : ""} style={{
              "--w": `${x.s / shares[0].s * 100}%`
            }} /></div></li>;
      }))}</ul></div>;

  // heatmap: weekday x hour
  var hr = rng('h' + key),
    cells: number[] = [],
    hmax = 0;
  for (var d = 0; d < 7; d++) for (var h = 0; h < HOURS.length; h++) {
    var v = WD[d] * HP[h] * (0.8 + hr() * 0.4);
    cells.push(v);
    if (v > hmax) hmax = v;
  }
  var peak = cells.indexOf(hmax);
  var mon = dayAt(-wd(dayAt(0)));
  var dname = function (i: number, long?: boolean) {
    var x = new Date(mon);
    x.setDate(mon.getDate() + i);
    return fmtDay(x, {
      weekday: long ? 'long' : 'short'
    });
  };
  var heat = <div className="dk-card"><h4>{c.t('heat_title')}</h4><div className="sd-heat" style={{
      "--cols": `${HOURS.length}`
    }}><span />{kids(HOURS.map(function (x, i) {
        return <span className="sd-hh">{i % 2 ? "" : x}</span>;
      }))}{kids([0, 1, 2, 3, 4, 5, 6].map(function (di) {
        return <><span className="sd-hd">{dname(di)}</span>{kids(HOURS.map(function (x, hi) {
            var v = cells[di * HOURS.length + hi] / hmax;
            return <i style={{
              "--v": `${Math.round(v * 100)}%`
            }} title={`${dname(di)} ${x}:00`} />;
          }))}</>;
      }))}</div><div className="sd-hl"><small>{c.t('heat_low')}</small><span /><small>{c.t('heat_high')}</small></div></div>;

  // insights
  var byWd = [0, 0, 0, 0, 0, 0, 0],
    cnt = [0, 0, 0, 0, 0, 0, 0];
  cur.forEach(function (x) {
    byWd[wd(x.d)] += x.v;
    cnt[wd(x.d)]++;
  });
  var avgs = byWd.map(function (v, i) {
      return cnt[i] ? v / cnt[i] : 0;
    }),
    best = avgs.indexOf(Math.max.apply(null, avgs));
  var mean = rev / cur.length;
  var ins = [c.t('ins_best', {
    day: dname(best, true),
    pct: Math.round((avgs[best] / mean - 1) * 100)
  }), c.t('ins_top', {
    item: c.t('pr_' + shares[0].p),
    pct: Math.round(shares[0].s * 100)
  }), c.t('ins_peak', {
    h: HOURS[peak % HOURS.length],
    day: dname(Math.floor(peak / HOURS.length), true)
  }), fc ? c.t('ins_fc', {
    amt: c.baht(sum(fc)),
    chg: pctTxt((sum(fc) / sum(hist.slice(-7)) - 1) * 100)
  }) : c.t('ins_fc_off')];
  var insight = <div className="dk-card sd-ins"><h4><i className="bi bi-lightbulb" />{" "}{c.t('insights')}</h4><ol>{kids(ins.map(function (t, i) {
        return <li className={fresh ? "is-fresh" : ""} style={{
          "--i": `${i}`
        }}>{t}</li>;
      }))}</ol></div>;
  c.out.console = <>{filters}{kpis}<div className="sd-grid">{ch}{insight}{top}{heat}</div><p className="dk-muted sd-note"><i className="bi bi-info-circle" />{" "}{c.t('sample_note')}</p></>;
  c.after(function () {
    wireHover(c, cur, fc);
  });
}
function wireHover(c: Ctx, pts: Pt[], fc: Pt[] | null) {
  var svg = c.console && c.console.querySelector('.sd-svg'),
    tip = c.console && c.console.querySelector<HTMLElement>('.sd-tip');
  if (!svg || !tip) return;
  var box0: Element = svg, tipEl: HTMLElement = tip;
  var all = pts.concat(fc || []),
    n = all.length,
    L = 46,
    R = 12,
    W = 640;
  var cross = svg.querySelector('.sd-cross'),
    dot = svg.querySelector('.sd-dot');
  var line = svg.querySelector('.sd-line');
  if (!cross || !dot || !line) return;
  var crossEl: Element = cross, dotEl: Element = dot, lineEl: Element = line;
  function show(e: PointerEvent) {
    var box = box0.getBoundingClientRect();
    var x = (e.clientX - box.left) / box.width * W;
    var i = Math.max(0, Math.min(n - 1, Math.round((x - L) / (W - L - R) * (n - 1))));
    var p = all[i],
      isF = i >= pts.length;
    var px = L + (W - L - R) * (n === 1 ? 0 : i / (n - 1));
    // y from the drawn path points
    var path = (((isF ? box0.querySelector('.sd-fc') : lineEl) || lineEl).getAttribute('d') || '').split(/[ML]/).filter(Boolean);
    var idx = isF ? i - pts.length + 1 : i,
      seg = (path[idx] || path[path.length - 1]).trim().split(' ');
    var py = Number(seg[1]);
    crossEl.setAttribute('x1', String(px));
    crossEl.setAttribute('x2', String(px));
    crossEl.setAttribute('visibility', 'visible');
    dotEl.setAttribute('cx', String(px));
    dotEl.setAttribute('cy', String(py));
    dotEl.setAttribute('visibility', 'visible');
    dotEl.classList.toggle('is-fc', isF);
    tipEl.hidden = false;
    tipEl.innerHTML = '<small>' + fmtDay(p.d, {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    }) + (isF ? ' · ' + esc(c.t('legend_fc')) : '') + '</small><b>' + c.baht(p.v) + '</b><small>' + esc(c.t('orders_n', {
      n: c.num(Math.round(p.v / AVG_BILL))
    })) + '</small>';
    var left = px / W * box.width,
      tw = tipEl.offsetWidth;
    tipEl.style.left = Math.max(0, Math.min(box.width - tw, left - tw / 2)) + 'px';
    tipEl.style.top = Math.max(0, py / 230 * box.height - tipEl.offsetHeight - 14) + 'px';
    if (!(c.S._done && c.S._done[3])) {
      c.tick(3);
      c.save();
    }
  }
  function hide() {
    crossEl.setAttribute('visibility', 'hidden');
    dotEl.setAttribute('visibility', 'hidden');
    tipEl.hidden = true;
  }
  box0.addEventListener('pointermove', show as EventListener);
  box0.addEventListener('pointerdown', show as EventListener);
  box0.addEventListener('pointerleave', hide);
}
const engine: DemoEngine<State> = {
  key: 'bi',
  hints: {
    1: ['[data-act="br"][data-v="cm"]'],
    2: ['[data-act="per"][data-v="90"]'],
    3: ['.sd-svg'],
    4: ['.sd-fct']
  },
  seed: seed,
  render: render,
  actions: {
    br: function (c, v: string) {
      if (c.S.br === v) return false;
      c.S.br = v;
      c.tick(1);
    },
    per: function (c, v: string) {
      if (c.S.per === Number(v)) return false;
      c.S.per = Number(v);
      c.tick(2);
    },
    ch: function (c, v: string) {
      if (c.S.ch === v) return false;
      c.S.ch = v;
    },
    fc: function (c, v: string, el) {
      c.S.fc = el.checked;
      if (el.checked) c.tick(4);
    }
  }
};
export default engine;
