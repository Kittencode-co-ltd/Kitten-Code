import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine, Notif } from '../types';

/**
 * KITTEN CODE demo — workshop sign-up, QR check-in and verifiable certificates (demo/workshop-certificate.html).
 * Phone: the attendee registers, gets a QR ticket and later the certificate.
 * Console: the organiser sees sign-ups, scans at the door, issues certificates and anyone can verify one by ID.
 */

var CAP = table({
  am: 30,
  pm: 24
});
var NAMES = ['Ploy S.', 'Tee K.', 'Nok P.', 'Bank R.', 'Fon T.', 'Art W.', 'Mint C.', 'Pim J.', 'Ice N.', 'Joy L.', 'Aom D.', 'Kwan M.', 'Beam H.', 'Golf Y.'];
var YEAR = new Date().getFullYear();
type Attendee = { name: string; sess: string; inn: boolean; cert: boolean; id: string };
/** me: the visitor once registered; q / res: the certificate check */
type State = { me: Attendee | null; form: { name: string; sess: string }; tab: string; issued: boolean; q: string; res: { ok: boolean; n: string | null } | null; notif: Notif | null };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    me: null,
    form: {
      name: '',
      sess: 'am'
    },
    tab: 'reg',
    issued: false,
    q: '',
    res: null,
    notif: null
  };
}
function others() {
  return NAMES.map(function (n, i) {
    return {
      n: n,
      sess: i % 3 === 2 ? 'pm' : 'am',
      inn: i % 4 !== 3,
      id: 'KA-' + YEAR + '-' + ('000' + (101 + i)).slice(-4)
    };
  });
}
function eventDate() {
  var d = new Date();
  d.setDate(d.getDate() + 3);
  return d;
}
function lang() {
  var l = document.documentElement.lang || 'en';
  return l === 'zh' ? 'zh-CN' : l;
}
function fmt(d: Date) {
  try {
    return d.toLocaleDateString(lang(), {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch (e) {
    return d.toDateString();
  }
}
function phone(c: Ctx) {
  var S = c.S,
    me = S.me,
    body;
  var notif = S.notif ? <div className="qa-notif" data-act="notif"><span className="qa-logo ws-logo"><i className="bi bi-mortarboard" /></span><div><b>Kitten Academy</b>{c.t(S.notif.k, S.notif.v)}</div></div> : "";
  var hero = <div className="ws-hero"><small>{c.t('workshop')}</small><h3>{c.t('course')}</h3><p><i className="bi bi-calendar3" />{" "}{c.esc(fmt(eventDate()))}</p></div>;
  if (!me) {
    body = <>{hero}<p className="qa-sub">{c.t('about')}</p><form className="ws-form" data-act-submit="register"><label className="dk-field">{c.t('your_name')}<input className="dk-input" name="name" maxLength={40} placeholder={c.t('name_ph')} defaultValue={S.form.name} /></label><div className="ws-sess">{kids(['am', 'pm'].map(function (k) {
            var used = others().filter(function (o) {
              return o.sess === k;
            }).length;
            return <label className="ws-opt"><input type="radio" name="sess" defaultValue={k} defaultChecked={S.form.sess === k} /><span><b>{c.t('s_' + k)}</b><small>{c.t('seats_left', {
                    n: CAP[k] - used
                  })}</small></span></label>;
          }))}</div><button type="submit" className="qa-primary"><i className="bi bi-pencil-square" />{" "}{c.t('register')}</button></form></>;
  } else if (me.cert) {
    body = <><div className={`ws-cert${c.fresh('cert' + me.id)}`}><small>{c.t('cert_of')}</small><b className="ws-cn">{me.name}</b><span>{c.t('cert_for')}</span><strong>{c.t('course')}</strong><div className="ws-cf"><div><small>{c.t('issued_on')}</small>{c.esc(fmt(eventDate()))}<small>{c.t('cert_id')}</small><b>{me.id}</b></div><div className="ws-cqr">{<c.FakeQR seed={me.id} label={""} />}</div></div></div><p className="qa-sub ws-vnote"><i className="bi bi-patch-check" />{" "}{c.t('verify_note')}</p><button type="button" className="qa-primary" data-act="share"><i className="bi bi-linkedin" />{" "}{c.t('share')}</button></>;
  } else {
    body = <>{hero}<div className={`qa-card ws-tk${me.inn ? " is-in" : ""}`}><div className="dk-row"><b>{me.name}</b><span className="dk-sp" /><span className={`dk-st ${me.inn ? "ok" : "info"}`}>{c.t(me.inn ? 'st_in' : 'st_reg')}</span></div><small>{c.t('s_' + me.sess)}</small><div className="ws-qr">{<c.FakeQR seed={me.id + 'tk'} label={me.inn ? "" : c.t('show_door')} />}{me.inn ? <span className="ws-ok"><i className="bi bi-check-lg" /></span> : ""}</div></div><p className="qa-sub">{c.t(me.inn ? 'after_in' : 'before_in')}</p></>;
  }
  c.out.phone = <><header className="qa-head"><div className="qa-shop"><span className="qa-logo ws-logo"><i className="bi bi-mortarboard" /></span><div><strong>Kitten Academy</strong><small>{c.t('academy_sub')}</small></div></div></header>{notif}<div className="qa-body"><div className="qa-pad">{body}</div></div></>;
}
function konsole(c: Ctx) {
  var S = c.S,
    me = S.me,
    list: { n: string; sess: string; inn: boolean; id: string; me?: number }[] = others();
  if (me) list = list.concat([{
    n: me.name,
    sess: me.sess,
    inn: me.inn,
    id: me.id,
    me: 1
  }]);
  var regs = list.length,
    inn = list.filter(function (o) {
      return o.inn;
    }).length;
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('k_reg')}</span><b>{regs}</b></div><div><span>{c.t('k_in')}</span><b>{inn}</b></div><div><span>{c.t('k_rate')}</span><b>{Math.round(inn / regs * 100)}%</b></div><div><span>{c.t('k_cert')}</span><b>{S.issued ? inn : 0}</b></div></div>;
  var tabs = <div className="qc-tabs" role="tablist">{kids([['reg', 'bi-people'], ['door', 'bi-qr-code-scan'], ['cert', 'bi-award'], ['verify', 'bi-patch-check']].map(function (t) {
      return <button type="button" role="tab" data-act="tab" data-v={t[0]} aria-selected={S.tab === t[0]}><i className={`bi ${t[1]}`} />{" "}{c.t('tab_' + t[0])}</button>;
    }))}</div>;
  var body;
  if (S.tab === 'reg' || S.tab === 'cert') {
    var cert = S.tab === 'cert';
    body = <div className="dk-card"><h4>{c.t(cert ? 'cert_h' : 'reg_h')}<small>{c.t('cap', {
            a: list.filter(function (o) {
              return o.sess === 'am';
            }).length,
            b: CAP.am,
            c: list.filter(function (o) {
              return o.sess === 'pm';
            }).length,
            d: CAP.pm
          })}</small></h4>{cert ? <div className="dk-row ws-issue"><p className="dk-muted">{c.t(S.issued ? 'issued_note' : 'issue_note', {
            n: inn
          })}</p><span className="dk-sp" /><button type="button" className={`dk-btn${S.issued ? " ghost" : ""}`} data-act="issue" disabled={S.issued}><i className="bi bi-award" />{" "}{c.t(S.issued ? 'issued' : 'issue', {
            n: inn
          })}</button></div> : ""}<div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('name')}</th><th>{c.t('session')}</th><th>{c.t('status')}</th>{cert ? <th>{c.t('cert_id')}</th> : ""}</tr></thead><tbody>{kids(list.slice().reverse().map(function (o) {
              var st = o.inn ? S.issued && cert ? ['ok', 'st_cert'] : ['ok', 'st_in'] : ['info', 'st_reg'];
              return <tr className={o.me ? "ev-me" + c.fresh('row' + o.id + o.inn + S.issued) : ""}><td><b>{o.n}</b></td><td>{c.t('s_' + o.sess + '_s')}</td><td><span className={`dk-st ${st[0]}`}>{c.t(st[1])}</span></td>{cert ? <td className="ws-id">{o.inn && S.issued ? o.id : "—"}</td> : ""}</tr>;
            }))}</tbody></table></div></div>;
  } else if (S.tab === 'door') {
    var ready = me && !me.inn;
    body = <div className="dk-grid2"><div className="dk-card ws-scan"><h4>{c.t('door_h')}</h4><div className={`ws-view${me && me.inn ? " is-ok" + c.fresh('ok' + me.id) : ""}`}><i className={`bi ${me && me.inn ? "bi-check-circle" : "bi-qr-code-scan"}`} /><span>{c.t(me ? me.inn ? 'scan_ok' : 'scan_ready' : 'scan_wait')}</span>{me && me.inn ? <b>{me.name}</b> : ""}</div><button type="button" className="dk-btn" data-act="scan" disabled={!ready}><i className="bi bi-qr-code-scan" />{" "}{c.t('scan')}</button></div><div className="dk-card"><h4>{c.t('recent_in')}</h4><ul className="ws-log">{kids(list.filter(function (o) {
            return o.inn;
          }).slice(-6).reverse().map(function (o) {
            return <li className={o.me ? "is-me" : ""}><i className="bi bi-check2" />{" "}<b>{o.n}</b><small>{c.t('s_' + o.sess + '_s')}</small></li>;
          }))}</ul></div></div>;
  } else {
    var r = S.res;
    body = <div className="dk-card ws-verify"><h4>{c.t('verify_h')}</h4><p className="dk-muted">{c.t('verify_sub')}</p><form className="ws-vform" data-act-submit="verify"><input className="dk-input" name="q" placeholder={`KA-${YEAR}-0000`} defaultValue={S.q} autoComplete="off" /><button type="submit" className="dk-btn"><i className="bi bi-search" />{" "}{c.t('verify')}</button></form>{me && me.cert ? <button type="button" className="ws-try" data-act="verify" data-v={me.id}>{c.t('try_yours', {
          id: me.id
        })}</button> : <p className="dk-muted">{c.t('try_sample', {
          id: list[0].id
        })}</p>}{r ? <div className={`ws-res ${r.ok ? "ok" : "bad"}${c.fresh('res' + S.q)}`}><i className={`bi ${r.ok ? "bi-patch-check-fill" : "bi-x-octagon"}`} /><div>{r.ok ? <><b>{c.t('valid')}</b><span>{r.n}{" · "}{c.t('course')}</span><small>{c.t('cert_id')}{" "}{S.q}{" · "}{c.esc(fmt(eventDate()))}</small></> : <><b>{c.t('invalid')}</b><span>{c.t('invalid_sub')}</span></>}</div></div> : ""}</div>;
  }
  c.out.console = <>{stats}{tabs}{body}</>;
}
const engine: DemoEngine<State> = {
  key: 'train',
  hints: {
    1: ['.ws-form [type="submit"]', '.ws-form input[name="name"]'],
    2: ['[data-act="scan"]', '[data-act="tab"][data-v="door"]', '.ws-form [type="submit"]'],
    3: ['[data-act="issue"]', '[data-act="tab"][data-v="cert"]', '[data-act="scan"]', '[data-act="tab"][data-v="door"]'],
    4: ['.ws-try', '.ws-vform [type="submit"]', '[data-act="tab"][data-v="verify"]', '[data-act="issue"]', '[data-act="tab"][data-v="cert"]']
  },
  seed: seed,
  render: function (c) {
    phone(c);
    konsole(c);
  },
  actions: {
    notif: function (c) {
      c.S.notif = null;
    },
    tab: function (c, v: string) {
      c.S.tab = v;
    },
    register: function (c, fd: FormData) {
      var name = String(fd.get('name') || '').trim().slice(0, 40) || c.t('guest');
      var sess = fd.get('sess') === 'pm' ? 'pm' : 'am';
      c.S.form = {
        name: name,
        sess: sess
      };
      c.S.me = {
        name: name,
        sess: sess,
        inn: false,
        cert: false,
        id: 'KA-' + YEAR + '-' + ('000' + (101 + NAMES.length)).slice(-4)
      };
      c.S.notif = {
        k: 'n_reg',
        v: {
          d: fmt(eventDate())
        }
      };
      c.S.tab = 'reg';
      c.tick(1);
      c.nudge('staff');
    },
    scan: function (c) {
      var me = c.S.me;
      if (!me || me.inn) return false;
      me.inn = true;
      c.S.notif = {
        k: 'n_in'
      };
      c.tick(2);
      c.nudge('phone');
    },
    issue: function (c) {
      if (c.S.issued) return false;
      c.S.issued = true;
      if (c.S.me && c.S.me.inn) {
        c.S.me.cert = true;
        c.S.notif = {
          k: 'n_cert'
        };
        c.nudge('phone');
      }
      c.tick(3);
    },
    verify: function (c, v: FormData | string) {
      var q = (typeof v === 'string' ? v : String(v.get('q') || '')).trim().toUpperCase();
      var S = c.S,
        hit: string | null = null;
      others().forEach(function (o) {
        if (o.id === q && o.inn) hit = o.n;
      });
      if (S.me && S.me.cert && S.me.id === q) hit = S.me.name;
      S.q = q;
      S.tab = 'verify';
      S.res = {
        ok: !!hit,
        n: hit
      };
      if (hit) c.tick(4);
    },
    share: function (c) {
      c.toast(c.t('shared'), 'bi-link-45deg');
      return false;
    }
  }
};
export default engine;
