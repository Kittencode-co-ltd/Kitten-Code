import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine } from '../types';

/**
 * KITTEN CODE demo — PC builder with compatibility checks (demo/pc-builder.html).
 * Pick parts by category; sockets, memory type, power, card length and case size are checked as you go.
 * Parts and prices are samples for the demo.
 */

/** one part; which fields it has depends on its category */
type Part = { n: string; p: number; sock?: string; w?: number; mem?: string; ff?: string | string[]; len?: number; gpu?: number; watt?: number };
type Build = Record<string, string>;

var CATS = [['cpu', 'bi-cpu'], ['mb', 'bi-motherboard'], ['ram', 'bi-memory'], ['gpu', 'bi-gpu-card'], ['ssd', 'bi-device-ssd'], ['psu', 'bi-plug'], ['case', 'bi-pc']];
var P = table<Record<string, Part>>({
  cpu: {
    c1: {
      n: '6-core 4.7 GHz',
      sock: 'AM5',
      w: 65,
      p: 6900
    },
    c2: {
      n: '8-core 5.0 GHz',
      sock: 'AM5',
      w: 120,
      p: 11900
    },
    c3: {
      n: '6-core 4.4 GHz',
      sock: 'LGA1700',
      w: 65,
      p: 5900
    },
    c4: {
      n: '14-core 5.3 GHz',
      sock: 'LGA1700',
      w: 125,
      p: 11500
    }
  },
  mb: {
    m1: {
      n: 'B650 ATX',
      sock: 'AM5',
      mem: 'DDR5',
      ff: 'ATX',
      p: 5200
    },
    m2: {
      n: 'A620 mATX',
      sock: 'AM5',
      mem: 'DDR5',
      ff: 'mATX',
      p: 3300
    },
    m3: {
      n: 'B760 ATX',
      sock: 'LGA1700',
      mem: 'DDR5',
      ff: 'ATX',
      p: 4600
    },
    m4: {
      n: 'H610 mATX',
      sock: 'LGA1700',
      mem: 'DDR4',
      ff: 'mATX',
      p: 2600
    }
  },
  ram: {
    r1: {
      n: '16 GB DDR4 3200',
      mem: 'DDR4',
      p: 1300
    },
    r2: {
      n: '32 GB DDR5 5600',
      mem: 'DDR5',
      p: 3400
    },
    r3: {
      n: '64 GB DDR5 6000',
      mem: 'DDR5',
      p: 7200
    }
  },
  gpu: {
    g1: {
      n: '8 GB · 1080p',
      w: 160,
      len: 240,
      p: 9900
    },
    g2: {
      n: '12 GB · 1440p',
      w: 220,
      len: 300,
      p: 17900
    },
    g3: {
      n: '16 GB · 4K',
      w: 320,
      len: 336,
      p: 32900
    }
  },
  ssd: {
    s1: {
      n: '500 GB NVMe',
      p: 1200
    },
    s2: {
      n: '1 TB NVMe',
      p: 2100
    },
    s3: {
      n: '2 TB NVMe Gen4',
      p: 4300
    }
  },
  psu: {
    p1: {
      n: '550 W 80+ Bronze',
      watt: 550,
      p: 1700
    },
    p2: {
      n: '750 W 80+ Gold',
      watt: 750,
      p: 3200
    },
    p3: {
      n: '1000 W 80+ Gold',
      watt: 1000,
      p: 4900
    }
  },
  'case': {
    k1: {
      n: 'Compact mATX',
      gpu: 280,
      ff: ['mATX'],
      p: 1600
    },
    k2: {
      n: 'Mid tower',
      gpu: 340,
      ff: ['ATX', 'mATX'],
      p: 2400
    },
    k3: {
      n: 'Mid tower airflow',
      gpu: 400,
      ff: ['ATX', 'mATX'],
      p: 3200
    }
  }
});
var PRESETS = table<Build>({
  office: {
    cpu: 'c3',
    mb: 'm4',
    ram: 'r1',
    gpu: 'g1',
    ssd: 's1',
    psu: 'p1',
    'case': 'k1'
  },
  gaming: {
    cpu: 'c1',
    mb: 'm1',
    ram: 'r2',
    gpu: 'g2',
    ssd: 's2',
    psu: 'p2',
    'case': 'k2'
  },
  creator: {
    cpu: 'c2',
    mb: 'm1',
    ram: 'r3',
    gpu: 'g3',
    ssd: 's3',
    psu: 'p3',
    'case': 'k3'
  }
});
var BUILD_FEE = 800;
/** b: the part chosen per category; sent: the quote number once sent */
type State = { cat: string; b: Build; sent: string | null; seq: number };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    cat: 'cpu',
    b: {},
    sent: null,
    seq: 0
  };
}
function part(b: Build, k: string): Part | null {
  return b[k] ? P[k][b[k]] : null;
}
function draw(b: Build) {
  var c = part(b, 'cpu'),
    g = part(b, 'gpu');
  return (c && c.w || 0) + (g && g.w || 0) + 80;
}
function need(b: Build) {
  return Math.ceil(draw(b) * 1.3 / 10) * 10;
}
function checks(b: Build): [check: string, ok: boolean | null, vars: { a: string | number; b: string | number }][] {
  var c = part(b, 'cpu'),
    m = part(b, 'mb'),
    r = part(b, 'ram'),
    g = part(b, 'gpu'),
    s = part(b, 'psu'),
    k = part(b, 'case');
  return [['sock', c && m ? c.sock === m.sock : null, {
    a: c && c.sock || '',
    b: m && m.sock || ''
  }], ['mem', m && r ? m.mem === r.mem : null, {
    a: m && m.mem || '',
    b: r && r.mem || ''
  }], ['power', s && c ? (s.watt || 0) >= need(b) : null, {
    a: s && s.watt || '',
    b: need(b)
  }], ['len', g && k ? (g.len || 0) <= (k.gpu || 0) : null, {
    a: g && g.len || '',
    b: k && k.gpu || ''
  }], ['ff', m && k ? (k.ff as string[]).indexOf(m.ff as string) >= 0 : null, {
    a: m ? m.ff as string : '',
    b: k ? (k.ff as string[]).join('/') : ''
  }]];
}
function allOk(b: Build) {
  return CATS.every(function (x) {
    return b[x[0]];
  }) && checks(b).every(function (x) {
    return x[1] === true;
  });
}
// would this part break something already chosen?
function clash(b: Build, cat: string, id: string) {
  var t: Build = {};
  Object.keys(b).forEach(function (k) {
    t[k] = b[k];
  });
  t[cat] = id;
  return checks(t).some(function (x) {
    return x[1] === false;
  });
}
function render(c: Ctx) {
  var S = c.S,
    b = S.b;
  var total = CATS.reduce(function (a, x) {
    var p = part(b, x[0]);
    return a + (p ? p.p : 0);
  }, 0);
  var cats = <div className="pc-cats">{kids(CATS.map(function (x) {
      var p = part(b, x[0]);
      return <button type="button" className={`pc-cat${S.cat === x[0] ? " is-on" : ""}${p ? " is-set" : ""}`} data-act="cat" data-v={x[0]}><i className={`bi ${x[1]}`} /><span><b>{c.t('c_' + x[0])}</b><small>{p ? p.n : c.t('choose')}</small></span>{p ? <i className="bi bi-check2 pc-ok" /> : ""}</button>;
    }))}</div>;
  var list = <div className="pc-list">{kids(Object.keys(P[S.cat]).map(function (id) {
      var p = P[S.cat][id],
        on = b[S.cat] === id,
        bad = !on && clash(b, S.cat, id);
      var spec = [p.sock, p.mem && S.cat !== 'mb' ? '' : '', p.ff, p.w ? p.w + ' W' : '', p.len ? p.len + ' mm' : '', p.gpu ? c.t('gpu_max', {
        n: p.gpu
      }) : ''].filter(Boolean).join(' · ');
      if (S.cat === 'mb') spec = [p.sock, p.mem, p.ff].join(' · ');
      return <button type="button" className={`pc-part${on ? " is-on" : ""}${bad ? " is-warn" : ""}`} data-act="pick" data-v={id}><span><b>{p.n}</b><small>{spec || ' '}</small>{bad ? <em><i className="bi bi-exclamation-triangle" />{" "}{c.t('wont_fit')}</em> : ""}</span><strong>{c.baht(p.p)}</strong></button>;
    }))}</div>;
  var ck = checks(b);
  var watt = draw(b),
    psu = part(b, 'psu'),
    cap = psu && psu.watt || 1000;
  var sum = <><div className="dk-card"><h4>{c.t('checks')}</h4><ul className="pc-checks">{kids(ck.map(function (x) {
          var st = x[1] === null ? 'wait' : x[1] ? 'ok' : 'bad';
          return <li className={`is-${st}${c.fresh('ck' + x[0] + st)}`}><i className={`bi ${{
              wait: 'bi-dash-circle',
              ok: 'bi-check-circle-fill',
              bad: 'bi-x-circle-fill'
            }[st]}`} /><div><b>{c.t('ck_' + x[0])}</b><small>{x[1] === null ? c.t('ck_wait') : c.t('ckd_' + x[0], x[2])}</small></div></li>;
        }))}</ul><div className="pc-watt"><div className="dk-row"><span>{c.t('power_draw')}</span><span className="dk-sp" /><b>{watt}{" W"}</b><span className="dk-muted">{"/ "}{psu ? psu.watt + " W" : "—"}</span></div><div className="pc-bar"><i style={{
            "--w": `${Math.min(100, watt / cap * 100).toFixed(0)}%`
          }} className={psu && watt * 1.3 > cap ? "is-bad" : undefined} /></div></div></div><div className="dk-card pc-sum"><h4>{c.t('your_build')}<small>{c.t('n_parts', {
            n: Object.keys(b).length,
            t: CATS.length
          })}</small></h4><div className="dk-row"><span>{c.t('parts')}</span><span className="dk-sp" /><b>{c.baht(total)}</b></div><div className="dk-row"><span>{c.t('assembly')}</span><span className="dk-sp" /><b>{c.baht(BUILD_FEE)}</b></div><div className="dk-row pc-tot"><span>{c.t('total')}</span><span className="dk-sp" /><b>{c.baht(total + BUILD_FEE)}</b></div><p className="dk-muted">{c.t('sample_note')}</p>{S.sent ? <div className={`pc-sent${c.fresh('s' + S.sent)}`}><i className="bi bi-check2-circle" /><div><b>{c.t('sent_h', {
              n: S.sent
            })}</b><small>{c.t('sent_sub')}</small></div></div> : <><button type="button" className="dk-btn" data-act="send" disabled={!allOk(b)}><i className="bi bi-tools" />{" "}{c.t('book')}</button>{allOk(b) ? "" : <p className="dk-muted pc-why">{c.t('book_why')}</p>}</>}</div></>;
  var presets = <div className="pc-pre"><span className="dk-muted">{c.t('presets')}</span>{kids(Object.keys(PRESETS).map(function (k) {
      return <button type="button" className="dk-btn ghost sm" data-act="preset" data-v={k}>{c.t('pr_' + k)}</button>;
    }))}{Object.keys(b).length ? <button type="button" className="dk-btn ghost sm" data-act="clear"><i className="bi bi-x-lg" />{" "}{c.t('clear')}</button> : ""}</div>;
  c.out.console = <>{presets}<div className="pc-wrap"><div className="pc-left">{cats}</div><div className="pc-mid"><div className="dk-card"><h4>{c.t('c_' + S.cat)}</h4>{list}</div></div><div className="pc-right">{sum}</div></div></>;
}
const engine: DemoEngine<State> = {
  key: 'pc',
  hints: {
    1: ['[data-act="pick"]', '[data-act="cat"][data-v="cpu"]'],
    2: ['[data-act="preset"]'],
    3: ['[data-act="cat"][data-v="gpu"]', '[data-act="preset"]'],
    4: ['[data-act="send"]:not([disabled])', '[data-act="preset"]']
  },
  seed: seed,
  render: render,
  actions: {
    cat: function (c, v: string) {
      c.S.cat = v;
    },
    pick: function (c, v: string) {
      var S = c.S;
      if (S.b[S.cat] === v) delete S.b[S.cat];else S.b[S.cat] = v;
      S.sent = null;
      if (S.cat === 'cpu' && S.b.cpu) c.tick(1);
      // move on to the next empty category
      if (S.b[S.cat]) {
        var next = CATS.filter(function (x) {
          return !S.b[x[0]];
        })[0];
        if (next) S.cat = next[0];
      }
      if (allOk(S.b)) c.tick(3); // a hand-picked change that keeps the full build valid
    },
    preset: function (c, v: string) {
      var b: Build = {};
      Object.keys(PRESETS[v]).forEach(function (k) {
        b[k] = PRESETS[v][k];
      });
      c.S.b = b;
      c.S.sent = null;
      c.tick(2);
    },
    clear: function (c) {
      c.S.b = {};
      c.S.sent = null;
      c.S.cat = 'cpu';
    },
    send: function (c) {
      if (!allOk(c.S.b)) return false;
      c.S.seq += 1;
      c.S.sent = 'PC-' + (5100 + c.S.seq);
      c.tick(4);
    }
  }
};
export default engine;
