import type { ReactNode } from 'react';
import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine } from '../types';

/**
 * KITTEN CODE demo — AI chat agent for a shop's chat account (demo/ai-agent.html).
 * Phone: the customer's chat. Console: what the assistant understood, the tools it called,
 * the staff handoff queue and bookings. Scripted sample: keyword rules, no AI model, nothing sent.
 */

var PROD = table({
  choc: {
    p: 390,
    icon: 'choc'
  },
  straw: {
    p: 420,
    icon: 'straw'
  },
  crois: {
    p: 65,
    icon: 'crois'
  }
});
type Msg = { who: string; k?: string; text?: string; vars?: Record<string, string | number>; kind?: string; used?: number };
type Tool = { fn: string; args: Record<string, unknown>; out: unknown; ms: number };
type Booking = { t: string; n: string; code: string; me?: number };
type Handoff = { id: string; text: string; st: string };

var SLOTS = ['10:00', '13:00', '16:00'];
var RULES: [intent: string, re: RegExp][] = [['human', /คน|แอดมิน|พนักงาน|staff|human|agent|person|real|人工|客服|スタッフ|担当|상담원|직원/i], ['book', /จอง|สั่งเค้ก|สั่งทำ|book|reserve|pre-?order|pickup|预订|预约|予約|예약/i], ['stock', /มี.*ไหม|เหลือ|หมด|stock|available|left|have any|有货|库存|还有|在庫|ありますか|재고|있나요/i], ['price', /ราคา|เท่าไ|price|how much|cost|menu|เมนู|多少钱|价格|値段|いくら|メニュー|가격|얼마|메뉴/i], ['hours', /เปิด|ปิด|กี่โมง|hour|open|close|time|营业|几点|営業|何時|영업|몇 시/i], ['loc', /อยู่ไหน|ที่ไหน|แผนที่|ที่อยู่|where|location|map|address|地址|在哪|場所|どこ|住所|위치|어디|주소/i]];
var ITEMS: [item: string, re: RegExp][] = [['straw', /สตรอ|straw|草莓|いちご|イチゴ|딸기/i], ['crois', /ครัวซอง|croissant|可颂|牛角|クロワッサン|크루아상/i], ['choc', /ช็อก|ช๊อก|choc|巧克力|チョコ|초코/i]];
var timer: ReturnType<typeof setTimeout> | undefined;
/** last: what the assistant did for the latest message (shown in the staff console) */
type Last = { id: number; text: string; intent: string; conf: number; tools: Tool[]; ms: number };
type State = { msgs: Msg[]; draft: string; typing: boolean; stock: Record<string, number>; taken: string[]; books: Booking[]; last: Last | null; tools: Tool[]; queue: Handoff[]; staffOn: boolean; kpi: { chats: number; ai: number; hand: number } };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    msgs: [{
      who: 'bot',
      k: 'greet'
    }],
    draft: '',
    typing: false,
    stock: {
      choc: 3,
      straw: 0,
      crois: 18
    },
    taken: ['13:00'],
    books: [{
      t: '13:00',
      n: 'Ploy',
      code: 'MB-2041'
    }],
    last: null,
    tools: [],
    queue: [],
    staffOn: false,
    kpi: {
      chats: 41,
      ai: 37,
      hand: 4
    }
  };
}
function bubble(c: Ctx, m: Msg, i: number) {
  var S = c.S,
    f = c.fresh('m' + i);
  if (m.who === 'me') return <div className={`ag-msg me${f}`}><p>{m.text || c.t(m.k || '')}</p></div>;
  var who = m.who === 'staff' ? <small className="ag-from"><i className="bi bi-person-fill" />{" "}{c.t('staff_name')}</small> : "";
  var body: ReactNode = '';
  var vars = m.vars || {};
  if (m.k) body = <>{body}{<p>{c.t(m.k, m.vars ? Object.keys(vars).reduce(function (o: Record<string, string | number>, x) {
        o[x] = x === 'item' ? c.t('p_' + vars[x]) : vars[x];
        return o;
      }, {}) : undefined)}</p>}</>;
  if (m.kind === 'products') body = <>{body}{<div className="ag-cards">{kids(Object.keys(PROD).map(function (k) {
        var left = S.stock[k];
        return <div className="ag-card"><span className={`ag-pic ${PROD[k].icon}`} aria-hidden="true" /><b>{c.t('p_' + k)}</b><small>{c.baht(PROD[k].p)}{" · "}{left ? c.t('left_n', {
              n: left
            }) : c.t('sold_out')}</small></div>;
      }))}</div>}</>;
  if (m.kind === 'slots') body = <>{body}{<div className="ag-slots">{kids(SLOTS.map(function (t) {
        var off = S.taken.indexOf(t) >= 0;
        return <button type="button" className="ag-slot" data-act="slot" data-v={t} disabled={off || !!m.used}>{c.t('tomorrow')}{" "}{t}{off ? <small>{c.t('slot_taken')}</small> : ""}</button>;
      }))}</div>}</>;
  if (m.kind === 'booked') body = <>{body}{<div className="ag-ticket"><i className="bi bi-calendar2-check" /><div><b>{c.t('booked_title')}</b><small>{c.t('tomorrow')}{" "}{vars.t}{" · "}{vars.code}</small></div></div>}</>;
  if (m.kind === 'map') body = <>{body}{<div className="ag-map" aria-hidden="true"><span className="ag-pin"><i className="bi bi-geo-alt-fill" /></span></div>}</>;
  return <div className={`ag-msg ${m.who === 'staff' ? "staff" : "bot"}${f}`}>{who}{body}</div>;
}
function phone(c: Ctx) {
  var S = c.S;
  var chips = kids(['price', 'stock', 'book', 'hours', 'loc', 'human'].map(function (k) {
    return <button type="button" className="qa-chip" data-act="quick" data-v={k}>{c.t('qr_' + k)}</button>;
  }));
  c.out.phone = <><header className="qa-head ag-head"><div className="qa-shop"><span className="qa-logo ag-logo"><i className="bi bi-cup-hot" /></span><div><strong>Kitten Bakery</strong><small>{c.t(S.staffOn ? 'staff_on' : 'shop_sub')}</small></div></div></header><div className="qa-body ag-body" data-ag-scroll=""><div className="ag-day">{c.t('today')}</div>{kids(S.msgs.map(function (m: Msg, i: number) {
        return bubble(c, m, i);
      }))}{S.typing ? <div className="ag-msg bot ag-typing" aria-label={c.t('typing')}><span /><span /><span /></div> : ""}</div><div className="qa-chips ag-chips">{chips}</div><form className="ag-input" data-act-submit="send" autoComplete="off"><input type="text" name="q" maxLength={120} data-bind="draft" defaultValue={S.draft} placeholder={c.t('type_ph')} aria-label={c.t('type_ph')} /><button type="submit" aria-label={c.t('send')}><i className="bi bi-send-fill" /></button></form></>;
  c.after(function () {
    var sc = c.phone && c.phone.querySelector('[data-ag-scroll]');
    if (sc) sc.scrollTop = sc.scrollHeight;
  });
}
function konsole(c: Ctx) {
  var S = c.S;
  const L = S.last;
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('kpi_chats')}</span><b>{S.kpi.chats}</b></div><div><span>{c.t('kpi_ai')}</span><b>{Math.round(S.kpi.ai / S.kpi.chats * 100)}%</b></div><div><span>{c.t('kpi_hand')}</span><b>{S.kpi.hand}</b></div><div><span>{c.t('kpi_book')}</span><b>{S.books.length}</b></div></div>;
  var brain: ReactNode = '';
  if (!L) brain = <p className="dk-empty">{c.t('wait_msg')}</p>;else {
    var pct = Math.round(L.conf * 100);
    brain = <><div className={`ag-q${c.fresh('q' + L.id)}`}><small>{c.t('last_msg')}</small><p>“{L.text}”</p></div><div className="ag-row"><span>{c.t('intent')}</span><b className={`ag-intent ${L.intent === 'unknown' ? "is-low" : ""}`}>{c.t('i_' + L.intent)}</b></div><div className="ag-row"><span>{c.t('confidence')}</span><div className={`dk-bar ${pct < 50 ? "bad" : "ok"}`}><i style={{
            "--w": `${pct}%`
          }} /></div><b>{pct}%</b></div><p className="dk-muted ag-tl">{c.t('tools')}</p>{L.tools.length ? <ol className="ag-log">{kids(L.tools.map(function (t: Tool, i: number) {
          return <li className={c.fresh('tl' + L.id + i).trim()}><code>{t.fn}({JSON.stringify(t.args)})</code><span>{"→ "}<code>{JSON.stringify(t.out)}</code></span><small>{t.ms}{" ms"}</small></li>;
        }))}</ol> : <p className="dk-muted">{c.t('no_tools')}</p>}<p className="dk-muted ag-ms"><i className="bi bi-lightning-charge" />{" "}{c.t('reply_ms', {
          n: L.ms
        })}</p></>;
  }
  brain = <div className="dk-card ag-brain"><h4><i className="bi bi-diagram-3" />{" "}{c.t('reasoning')}</h4>{brain}</div>;
  var q = <div className="dk-card"><h4><i className="bi bi-headset" />{" "}{c.t('queue')}<small>{S.queue.filter(function (x: Handoff) {
          return x.st === 'waiting';
        }).length}</small></h4>{S.queue.length ? <ul className="ag-queue">{kids(S.queue.map(function (x: Handoff) {
        return <li className={c.fresh('qu' + x.id + x.st).trim()}><div><b>{c.t('you')}</b><small>{x.text}</small></div>{x.st === 'waiting' ? <button type="button" className="dk-btn sm" data-act="take" data-v={x.id}>{c.t('take')}</button> : <span className="dk-st ok">{c.t('taken')}</span>}</li>;
      }))}</ul> : <p className="dk-empty">{c.t('queue_empty')}</p>}{S.staffOn ? <><p className="dk-muted">{c.t('reply_with')}</p><div className="ag-replies">{kids(['sr1', 'sr2'].map(function (k) {
          return <button type="button" className="dk-btn ghost sm" data-act="sreply" data-v={k}>{c.t(k)}</button>;
        }))}<button type="button" className="dk-btn sm dark" data-act="handback"><i className="bi bi-robot" />{" "}{c.t('handback')}</button></div></> : ""}</div>;
  var b = <div className="dk-card"><h4><i className="bi bi-calendar3" />{" "}{c.t('bookings')}<small>{c.t('tomorrow')}</small></h4><table className="dk-table"><thead><tr><th>{c.t('b_time')}</th><th>{c.t('b_name')}</th><th>{c.t('b_code')}</th></tr></thead><tbody>{kids(S.books.slice().sort(function (a: Booking, z: Booking) {
          return a.t < z.t ? -1 : 1;
        }).map(function (x: Booking) {
          return <tr className={`${x.me ? "ev-me " : ""}${c.fresh('bk' + x.code).trim()}`}><td>{x.t}</td><td>{x.me ? c.t('you') : x.n}</td><td><code>{x.code}</code></td></tr>;
        }))}</tbody></table></div>;
  c.out.console = <>{stats}<div className="dk-grid2 ag-grid">{brain}<div className="ag-col">{q}{b}</div></div><p className="dk-muted ag-note"><i className="bi bi-info-circle" />{" "}{c.t('scripted_note')}</p></>;
}
function render(c: Ctx) {
  phone(c);
  konsole(c);
}
function classify(text: string) {
  for (var i = 0; i < RULES.length; i++) if (RULES[i][1].test(text)) return RULES[i][0];
  return 'unknown';
}
function itemOf(text: string) {
  for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i][1].test(text)) return ITEMS[i][0];
  return 'choc';
}
function rnd(a: number, b: number) {
  return Math.round(a + Math.random() * (b - a));
}
function answer(c: Ctx, intent: string, text: string, quick?: boolean) {
  var S = c.S,
    tools: Tool[] = [],
    out: Msg[] = [];
  if (intent === 'price') {
    tools.push({
      fn: 'list_products',
      args: {
        shop: 'mali'
      },
      out: Object.keys(PROD).map(function (k) {
        return {
          id: k,
          price: PROD[k].p
        };
      }),
      ms: rnd(40, 90)
    });
    out.push({
      who: 'bot',
      k: 'r_price',
      kind: 'products'
    });
    c.tick(1);
  } else if (intent === 'stock') {
    var it = itemOf(text),
      n = S.stock[it];
    tools.push({
      fn: 'check_stock',
      args: {
        item: it
      },
      out: {
        left: n
      },
      ms: rnd(60, 140)
    });
    out.push({
      who: 'bot',
      k: n ? 'r_stock_ok' : 'r_stock_out',
      vars: {
        item: it,
        n: n
      }
    });
    c.tick(2);
  } else if (intent === 'book') {
    tools.push({
      fn: 'get_free_slots',
      args: {
        day: 'tomorrow'
      },
      out: SLOTS.filter(function (t) {
        return S.taken.indexOf(t) < 0;
      }),
      ms: rnd(50, 110)
    });
    out.push({
      who: 'bot',
      k: 'r_book',
      kind: 'slots'
    });
  } else if (intent === 'hours') {
    out.push({
      who: 'bot',
      k: 'r_hours'
    });
  } else if (intent === 'loc') {
    out.push({
      who: 'bot',
      k: 'r_loc',
      kind: 'map'
    });
  } else if (intent === 'human') {
    tools.push({
      fn: 'handoff_to_staff',
      args: {
        reason: 'customer_request'
      },
      out: {
        queued: true
      },
      ms: rnd(20, 60)
    });
    S.queue.push({
      id: 'h' + S.msgs.length,
      text: text,
      st: 'waiting'
    });
    S.kpi.hand += 1;
    out.push({
      who: 'bot',
      k: 'r_human'
    });
    c.nudge('staff');
  } else {
    out.push({
      who: 'bot',
      k: 'r_fallback'
    });
  }
  var conf = intent === 'unknown' ? rnd(18, 38) / 100 : quick ? rnd(95, 99) / 100 : rnd(82, 96) / 100;
  S.last = {
    id: S.msgs.length,
    text: text,
    intent: intent,
    conf: conf,
    tools: tools,
    ms: rnd(600, 1400)
  };
  return out;
}
// quick is the intent of a quick-reply chip, or false for typed text
function ask(c: Ctx, raw: unknown, quick: string | false) {
  var S = c.S;
  var text = String(raw || '').trim();
  if (!text || S.typing) return false;
  S.msgs.push({
    who: 'me',
    text: text
  });
  S.kpi.chats += 1;
  if (S.staffOn) {
    S.draft = '';
    return;
  }
  S.typing = true;
  S.draft = '';
  clearTimeout(timer);
  timer = setTimeout(function () {
    var intent = quick || classify(text);
    var out = answer(c, intent, text, !!quick);
    if (intent !== 'human') S.kpi.ai += 1;
    S.typing = false;
    Array.prototype.push.apply(S.msgs, out);
    c.save();
    c.render();
  }, c.reduce ? 150 : 900);
}
const engine: DemoEngine<State> = {
  key: 'agent',
  hints: {
    1: ['[data-act="quick"][data-v="price"]'],
    2: ['[data-act="quick"][data-v="stock"]'],
    3: ['.ag-slot', '[data-act="quick"][data-v="book"]'],
    4: ['[data-act="sreply"]', '[data-act="take"]', '[data-act="quick"][data-v="human"]']
  },
  seed: seed,
  render: render,
  // timers stop when the page leaves the demo, and on Reset
  stop: function () {
    clearTimeout(timer);
  },
  onReset: function () {
    clearTimeout(timer);
  },
  actions: {
    quick: function (c, v: string) {
      return ask(c, c.t('qr_' + v), v);
    },
    send: function (c, fd: FormData) {
      return ask(c, fd.get('q'), false);
    },
    slot: function (c, v: string) {
      var S = c.S;
      if (S.taken.indexOf(v) >= 0) return false;
      S.msgs.forEach(function (m: Msg) {
        if (m.kind === 'slots') m.used = 1;
      });
      S.taken.push(v);
      var code = 'MB-' + (2042 + S.books.length);
      S.books.push({
        t: v,
        n: '',
        code: code,
        me: 1
      });
      S.msgs.push({
        who: 'me',
        text: c.t('tomorrow') + ' ' + v
      });
      S.msgs.push({
        who: 'bot',
        k: 'r_booked',
        kind: 'booked',
        vars: {
          t: v,
          code: code
        }
      });
      S.last = {
        id: S.msgs.length,
        text: c.t('tomorrow') + ' ' + v,
        intent: 'book',
        conf: 0.99,
        tools: [{
          fn: 'create_booking',
          args: {
            day: 'tomorrow',
            time: v
          },
          out: {
            code: code
          },
          ms: rnd(80, 160)
        }],
        ms: rnd(500, 900)
      };
      c.tick(3);
      c.nudge('staff');
    },
    take: function (c, v: string) {
      c.S.queue.forEach(function (x: Handoff) {
        if (x.id === v) x.st = 'taken';
      });
      c.S.staffOn = true;
    },
    sreply: function (c, v: string) {
      c.S.msgs.push({
        who: 'staff',
        k: v
      });
      c.tick(4);
      c.nudge('phone');
    },
    handback: function (c) {
      c.S.staffOn = false;
      c.S.queue = c.S.queue.filter(function (x: Handoff) {
        return x.st === 'waiting';
      });
    }
  },
  start(ctx) {
    // a reply cut off by a reload is dropped, not left "typing" forever
    if (ctx && ctx.S.typing) {
      ctx.S.typing = false;
      ctx.save();
    }
  }
};
export default engine;
