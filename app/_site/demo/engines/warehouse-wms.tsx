import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine, Vars } from '../types';

/**
 * KITTEN CODE demo — warehouse management system (demo/warehouse-wms.html).
 * Receive a purchase order by barcode and put it away, pick a sales order along the shortest route,
 * run a blind count of one bin and read the stock card. Barcodes are simulated; type one or press Scan.
 */

var SKU = table({
  s1: {
    bc: '8850000000011',
    bin: 'A-01-02',
    q: 120,
    cs: 12
  },
  s2: {
    bc: '8850000000028',
    bin: 'A-02-01',
    q: 64,
    cs: 1
  },
  s3: {
    bc: '8850000000035',
    bin: 'B-01-03',
    q: 40,
    cs: 1
  },
  s4: {
    bc: '8850000000042',
    bin: 'B-02-02',
    q: 18,
    cs: 1
  },
  s5: {
    bc: '8850000000059',
    bin: 'C-01-01',
    q: 52,
    cs: 6
  }
});
var PO = table({
    s1: 2,
    s3: 3,
    s5: 2
  }),
  SO = table({
    s1: 1,
    s2: 2,
    s4: 1
  }),
  COUNT = 's4',
  REAL = 16;
var BINS = ['A-01-01', 'A-01-02', 'A-02-01', 'A-02-02', 'B-01-01', 'B-01-03', 'B-02-01', 'B-02-02', 'C-01-01', 'C-01-02', 'C-02-01', 'C-02-02'];
/** rcv / pick: units scanned against the purchase and sales orders; cnt: the count typed in; card: the stock card shown */
type State = { tab: string; stock: Counts; rcv: Counts; put: boolean; pick: Counts; packed: boolean; cnt: string; counted: boolean; moves: Move[]; card: string; flash: { t: string; k: string; v?: Vars; id: number } | null };
type Ctx = DemoCtx<State>;

function seed(): State {
  var st: Record<string, number> = {};
  Object.keys(SKU).forEach(function (k) {
    st[k] = SKU[k].q;
  });
  return {
    tab: 'recv',
    stock: st,
    rcv: {
      s1: 0,
      s3: 0,
      s5: 0
    },
    put: false,
    pick: {
      s1: 0,
      s2: 0,
      s4: 0
    },
    packed: false,
    cnt: '',
    counted: false,
    moves: [],
    card: 's4',
    flash: null
  };
}
type Counts = Record<string, number>;
type Move = { k: string; q: number; type: string; ref: string; at: string; bal: number };

function done(o: Counts, plan: Counts) {
  return Object.keys(plan).every(function (k) {
    return o[k] >= plan[k];
  });
}
function route(plan: Counts) {
  return Object.keys(plan).sort(function (a, b) {
    return SKU[a].bin < SKU[b].bin ? -1 : 1;
  });
}
function nextPick(S: State) {
  return route(SO).filter(function (k) {
    return S.pick[k] < SO[k];
  })[0];
}
function stamp() {
  var d = new Date();
  return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
}
function move(S: State, k: string, q: number, type: string, ref: string) {
  S.stock[k] += q;
  S.moves.push({
    k: k,
    q: q,
    type: type,
    ref: ref,
    at: stamp(),
    bal: S.stock[k]
  });
}
function floor(c: Ctx, hot: string | null, okSet: Record<string, 1> | null) {
  var aisles = ['A', 'B', 'C'];
  return <div className="wm-floor">{kids(aisles.map(function (a) {
      return <div className="wm-aisle"><span>{a}</span>{kids(BINS.filter(function (b) {
          return b.charAt(0) === a;
        }).map(function (b) {
          return <i className={b === hot ? "is-hot" : okSet && okSet[b] ? "is-ok" : ""} title={b} />;
        }))}</div>;
    }))}<div className="wm-dock"><i className="bi bi-truck" />{" "}{c.t('dock')}</div></div>;
}
function scanner(c: Ctx, label: string) {
  return <><form className="wm-scan" data-act-submit="scan"><i className="bi bi-upc-scan" /><input className="dk-input" name="bc" inputMode="numeric" placeholder={c.t('scan_ph')} autoComplete="off" /><button type="submit" className="dk-btn sm">{label}</button></form>{c.S.flash ? <p className={`wm-flash is-${c.S.flash.t}${c.fresh('f' + c.S.flash.id)}`}>{c.t(c.S.flash.k, c.S.flash.v)}</p> : ""}</>;
}
function render(c: Ctx) {
  var S = c.S,
    body,
    side;
  var tabs = <div className="qc-tabs" role="tablist">{kids([['recv', 'bi-box-arrow-in-down'], ['pick', 'bi-cart-check'], ['count', 'bi-123'], ['stock', 'bi-journal-text']].map(function (t) {
      return <button type="button" role="tab" data-act="tab" data-v={t[0]} aria-selected={S.tab === t[0]}><i className={`bi ${t[1]}`} />{" "}{c.t('tab_' + t[0])}</button>;
    }))}</div>;
  var total = Object.keys(S.stock).reduce(function (a, k) {
    return a + S.stock[k];
  }, 0);
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('k_units')}</span><b>{c.num(total)}</b></div><div><span>{c.t('k_sku')}</span><b>{Object.keys(SKU).length}</b></div><div><span>{c.t('k_acc')}</span><b>{S.counted ? "99.4%" : "98.9%"}</b></div><div><span>{c.t('k_moves')}</span><b>{S.moves.length}</b></div></div>;
  function line(k: string, got: number, want: number, act: string, cur?: boolean) {
    var full = got >= want;
    return <tr className={`${full ? "is-done" : ""}${cur ? " is-cur" : ""}${c.fresh('l' + k + got).replace('is-fresh', got ? 'is-fresh' : '')}`}><td><b>{c.t('p_' + k)}</b><small>{SKU[k].bc}</small></td><td>{SKU[k].bin}</td><td className="r"><b>{got}</b>{" / "}{want}</td><td className="r">{full ? <i className="bi bi-check-circle-fill wm-ok" /> : <button type="button" className="dk-btn ghost sm" data-act={act} data-v={k}><i className="bi bi-upc-scan" />{" "}{c.t('scan')}</button>}</td></tr>;
  }
  if (S.tab === 'recv') {
    var rcvd = done(S.rcv, PO);
    body = <div className="dk-card"><h4>{c.t('po_h')}<small>{c.t('po_from')}</small></h4>{scanner(c, c.t('scan'))}<div className="dk-scroll"><table className="dk-table wm-tbl"><thead><tr><th>{c.t('item')}</th><th>{c.t('bin')}</th><th className="r">{c.t('cartons')}</th><th /></tr></thead><tbody>{kids(Object.keys(PO).map(function (k) {
              return line(k, S.rcv[k], PO[k], 'rscan');
            }))}</tbody></table></div><div className="dk-row wm-foot"><p className="dk-muted">{c.t(S.put ? 'put_done' : rcvd ? 'put_ready' : 'recv_tip')}</p><span className="dk-sp" /><button type="button" className="dk-btn ok" data-act="putaway" disabled={!(rcvd && !S.put)}><i className="bi bi-box-arrow-in-right" />{" "}{c.t('putaway')}</button></div></div>;
    var okb: Record<string, 1> = {};
    if (S.put) Object.keys(PO).forEach(function (k) {
      okb[SKU[k].bin] = 1;
    });
    side = floor(c, !S.put && rcvd ? SKU[Object.keys(PO)[0]].bin : null, okb);
  } else if (S.tab === 'pick') {
    var nx = nextPick(S),
      picked = done(S.pick, SO);
    body = <div className="dk-card"><h4>{c.t('so_h')}<small>{c.t('so_to')}</small></h4>{scanner(c, c.t('scan'))}<div className="dk-scroll"><table className="dk-table wm-tbl"><thead><tr><th>{c.t('item')}</th><th>{c.t('bin')}</th><th className="r">{c.t('qty')}</th><th /></tr></thead><tbody>{kids(route(SO).map(function (k) {
              return line(k, S.pick[k], SO[k], 'pscan', k === nx);
            }))}</tbody></table></div><div className="dk-row wm-foot"><p className="dk-muted">{c.t(S.packed ? 'packed_note' : picked ? 'pack_ready' : 'route_tip', {
            b: nx ? SKU[nx].bin : ''
          })}</p><span className="dk-sp" /><button type="button" className="dk-btn ok" data-act="pack" disabled={!(picked && !S.packed)}><i className="bi bi-box-seam" />{" "}{c.t('pack')}</button></div></div>;
    var okp: Record<string, 1> = {};
    route(SO).forEach(function (k) {
      if (S.pick[k] >= SO[k]) okp[SKU[k].bin] = 1;
    });
    side = floor(c, nx ? SKU[nx].bin : null, okp);
  } else if (S.tab === 'count') {
    var k = COUNT,
      n = S.cnt === '' ? null : Number(S.cnt),
      diff = n === null ? null : n - S.stock[k];
    body = <div className="dk-card wm-count"><h4>{c.t('cc_h', {
          b: SKU[k].bin
        })}<small>{c.t('blind')}</small></h4><div className="wm-cc"><div><b>{c.t('p_' + k)}</b><small>{SKU[k].bc}</small></div>{S.counted ? <span className="dk-st ok">{c.t('posted')}</span> : <label className="dk-field">{c.t('counted')}<input className="dk-input" type="number" min="0" max="999" data-bind="cnt" defaultValue={S.cnt} placeholder="0" /></label>}</div>{S.counted ? <p className="dk-muted">{c.t('cc_done', {
          n: S.moves.filter(function (m: Move) {
            return m.type === 'adj';
          })[0].q
        })}</p> : <><div className={`wm-var${diff === null ? "" : diff === 0 ? " is-ok" : " is-bad"}`}>{diff === null ? c.t('cc_tip') : c.t('variance', {
            s: S.stock[k],
            n: n,
            d: (diff > 0 ? '+' : '') + diff
          })}</div><div className="dk-row"><button type="button" className="dk-btn ghost sm" data-act="suggest"><i className="bi bi-magic" />{" "}{c.t('try_n', {
              n: REAL
            })}</button><span className="dk-sp" /><button type="button" className="dk-btn" data-act="post" disabled={n === null}><i className="bi bi-check2" />{" "}{c.t('post')}</button></div></>}</div>;
    side = floor(c, SKU[k].bin, null);
  } else {
    var card = S.card;
    body = <div className="dk-card"><h4>{c.t('stock_h')}</h4><div className="dk-scroll"><table className="dk-table wm-tbl"><thead><tr><th>{c.t('item')}</th><th>{c.t('bin')}</th><th className="r">{c.t('on_hand')}</th></tr></thead><tbody>{kids(Object.keys(SKU).map(function (k) {
              return <tr className={`wm-row${card === k ? " is-cur" : ""}`} data-act="card" data-v={k}><td><b>{c.t('p_' + k)}</b></td><td>{SKU[k].bin}</td><td className="r"><b>{c.num(S.stock[k])}</b></td></tr>;
            }))}</tbody></table></div></div>;
    var mv = S.moves.filter(function (m: Move) {
      return m.k === card;
    });
    side = <div className="dk-card wm-card"><h4>{c.t('card_h')}<small>{c.t('p_' + card)}</small></h4><ul className="wm-mv">{kids(mv.slice().reverse().map(function (m: Move) {
          return <li><span className={`wm-t is-${m.type}`}>{c.t('t_' + m.type)}</span><div><b>{m.q > 0 ? "+" : ""}{m.q}</b><small>{m.ref}{" · "}{m.at}</small></div><span className="wm-bal">{m.bal}</span></li>;
        }))}<li><span className="wm-t is-open">{c.t('t_open')}</span><div><b>{SKU[card].q}</b><small>{c.t('opening')}</small></div><span className="wm-bal">{SKU[card].q}</span></li></ul></div>;
  }
  c.out.console = <>{stats}{tabs}<div className="wm-wrap"><div className="wm-main">{body}</div><div className="wm-side">{S.tab === 'stock' ? "" : <h5 className="wm-fh">{c.t('floor')}</h5>}{side}</div></div></>;
}
function scanInto(c: Ctx, k: string, plan: Counts, got: Counts, ref?: string, type?: string) {
  var S = c.S;
  if (!plan[k]) {
    S.flash = {
      t: 'bad',
      k: 'wrong',
      v: {
        p: c.t('p_' + k)
      },
      id: Date.now()
    };
    return;
  }
  if (got[k] >= plan[k]) {
    S.flash = {
      t: 'bad',
      k: 'enough',
      v: {
        p: c.t('p_' + k)
      },
      id: Date.now()
    };
    return;
  }
  got[k] += 1;
  S.flash = {
    t: 'ok',
    k: 'scanned',
    v: {
      p: c.t('p_' + k),
      n: got[k],
      m: plan[k]
    },
    id: Date.now()
  };
}
const engine: DemoEngine<State> = {
  key: 'wms',
  hints: {
    1: ['[data-act="putaway"]:not([disabled])', '[data-act="rscan"]', '[data-act="tab"][data-v="recv"]'],
    2: ['[data-act="pack"]:not([disabled])', '.is-cur [data-act="pscan"]', '[data-act="pscan"]', '[data-act="tab"][data-v="pick"]'],
    3: ['[data-act="post"]:not([disabled])', '[data-act="suggest"]', '[data-act="tab"][data-v="count"]'],
    4: ['.wm-row', '[data-act="tab"][data-v="stock"]']
  },
  seed: seed,
  render: render,
  onInput: function (c) {
    var b = c.console && c.console.querySelector<HTMLButtonElement>('[data-act="post"]');
    if (b) b.disabled = c.S.cnt === '';
  },
  actions: {
    tab: function (c, v: string) {
      c.S.tab = v;
      c.S.flash = null;
    },
    rscan: function (c, v: string) {
      scanInto(c, v, PO, c.S.rcv);
    },
    pscan: function (c, v: string) {
      var nx = nextPick(c.S);
      if (v !== nx && c.S.pick[v] < SO[v]) c.toast(c.t('off_route', {
        b: SKU[nx].bin
      }), 'bi-signpost-split');
      scanInto(c, v, SO, c.S.pick);
    },
    scan: function (c, fd: FormData) {
      var bc = String(fd.get('bc') || '').replace(/\D/g, '');
      var k = Object.keys(SKU).filter(function (x) {
        return SKU[x].bc === bc;
      })[0];
      if (!k) {
        c.S.flash = {
          t: 'bad',
          k: 'unknown',
          v: {
            b: bc || '—'
          },
          id: Date.now()
        };
        return;
      }
      if (c.S.tab === 'recv') scanInto(c, k, PO, c.S.rcv);else if (c.S.tab === 'pick') scanInto(c, k, SO, c.S.pick);
    },
    putaway: function (c) {
      var S = c.S;
      if (S.put || !done(S.rcv, PO)) return false;
      Object.keys(PO).forEach(function (k) {
        move(S, k, PO[k] * SKU[k].cs, 'in', 'PO-7781');
      });
      S.put = true;
      S.flash = null;
      c.tick(1);
    },
    pack: function (c) {
      var S = c.S;
      if (S.packed || !done(S.pick, SO)) return false;
      Object.keys(SO).forEach(function (k) {
        move(S, k, -SO[k], 'out', 'SO-5520');
      });
      S.packed = true;
      S.flash = null;
      c.tick(2);
    },
    suggest: function (c) {
      c.S.cnt = String(REAL);
    },
    post: function (c) {
      var S = c.S;
      if (S.counted || S.cnt === '') return false;
      var d = Number(S.cnt) - S.stock[COUNT];
      move(S, COUNT, d, 'adj', 'CC-' + SKU[COUNT].bin);
      S.counted = true;
      c.tick(3);
    },
    card: function (c, v: string) {
      c.S.card = v;
      c.tick(4);
    }
  }
};
export default engine;
