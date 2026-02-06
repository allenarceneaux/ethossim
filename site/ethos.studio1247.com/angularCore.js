/*
 *   Copyright (c) 2026 LexisNexis
 *   All rights reserved.
 */
import { a as G, b as z } from "./runtimeHelpers.js";
var Z = null,
  ur = !1,
  li = 1,
  jp = null,
  q = Symbol("SIGNAL");
function m(e) {
  let t = Z;
  return ((Z = e), t);
}
function fr() {
  return Z;
}
var At = {
  version: 0,
  lastCleanEpoch: 0,
  dirty: !1,
  producers: void 0,
  producersTail: void 0,
  consumers: void 0,
  consumersTail: void 0,
  recomputing: !1,
  consumerAllowSignalWrites: !1,
  consumerIsAlwaysLive: !1,
  kind: "unknown",
  producerMustRecompute: () => !1,
  producerRecomputeValue: () => {},
  consumerMarkedDirty: () => {},
  consumerOnSignalRead: () => {},
};
function Rt(e) {
  if (ur) throw new Error("");
  if (Z === null) return;
  Z.consumerOnSignalRead(e);
  let t = Z.producersTail;
  if (t !== void 0 && t.producer === e) return;
  let n,
    r = Z.recomputing;
  if (
    r &&
    ((n = t !== void 0 ? t.nextProducer : Z.producers),
    n !== void 0 && n.producer === e)
  ) {
    ((Z.producersTail = n), (n.lastReadVersion = e.version));
    return;
  }
  let o = e.consumersTail;
  if (o !== void 0 && o.consumer === Z && (!r || Hp(o, Z))) return;
  let i = Pt(Z),
    s = {
      producer: e,
      consumer: Z,
      nextProducer: n,
      prevConsumer: o,
      lastReadVersion: e.version,
      nextConsumer: void 0,
    };
  ((Z.producersTail = s),
    t !== void 0 ? (t.nextProducer = s) : (Z.producers = s),
    i && Dc(e, s));
}
function vc() {
  li++;
}
function ui(e) {
  if (!(Pt(e) && !e.dirty) && !(!e.dirty && e.lastCleanEpoch === li)) {
    if (!e.producerMustRecompute(e) && !Ot(e)) {
      ci(e);
      return;
    }
    (e.producerRecomputeValue(e), ci(e));
  }
}
function di(e) {
  if (e.consumers === void 0) return;
  let t = ur;
  ur = !0;
  try {
    for (let n = e.consumers; n !== void 0; n = n.nextConsumer) {
      let r = n.consumer;
      r.dirty || Vp(r);
    }
  } finally {
    ur = t;
  }
}
function fi() {
  return Z?.consumerAllowSignalWrites !== !1;
}
function Vp(e) {
  ((e.dirty = !0), di(e), e.consumerMarkedDirty?.(e));
}
function ci(e) {
  ((e.dirty = !1), (e.lastCleanEpoch = li));
}
function ot(e) {
  return (e && Ec(e), m(e));
}
function Ec(e) {
  ((e.producersTail = void 0), (e.recomputing = !0));
}
function kt(e, t) {
  (m(t), e && Ic(e));
}
function Ic(e) {
  e.recomputing = !1;
  let t = e.producersTail,
    n = t !== void 0 ? t.nextProducer : e.producers;
  if (n !== void 0) {
    if (Pt(e))
      do n = pi(n);
      while (n !== void 0);
    t !== void 0 ? (t.nextProducer = void 0) : (e.producers = void 0);
  }
}
function Ot(e) {
  for (let t = e.producers; t !== void 0; t = t.nextProducer) {
    let n = t.producer,
      r = t.lastReadVersion;
    if (r !== n.version || (ui(n), r !== n.version)) return !0;
  }
  return !1;
}
function We(e) {
  if (Pt(e)) {
    let t = e.producers;
    for (; t !== void 0; ) t = pi(t);
  }
  ((e.producers = void 0),
    (e.producersTail = void 0),
    (e.consumers = void 0),
    (e.consumersTail = void 0));
}
function Dc(e, t) {
  let n = e.consumersTail,
    r = Pt(e);
  if (
    (n !== void 0
      ? ((t.nextConsumer = n.nextConsumer), (n.nextConsumer = t))
      : ((t.nextConsumer = void 0), (e.consumers = t)),
    (t.prevConsumer = n),
    (e.consumersTail = t),
    !r)
  )
    for (let o = e.producers; o !== void 0; o = o.nextProducer)
      Dc(o.producer, o);
}
function pi(e) {
  let t = e.producer,
    n = e.nextProducer,
    r = e.nextConsumer,
    o = e.prevConsumer;
  if (
    ((e.nextConsumer = void 0),
    (e.prevConsumer = void 0),
    r !== void 0 ? (r.prevConsumer = o) : (t.consumersTail = o),
    o !== void 0)
  )
    o.nextConsumer = r;
  else if (((t.consumers = r), !Pt(t))) {
    let i = t.producers;
    for (; i !== void 0; ) i = pi(i);
  }
  return n;
}
function Pt(e) {
  return e.consumerIsAlwaysLive || e.consumers !== void 0;
}
function hi(e) {
  jp?.(e);
}
function Hp(e, t) {
  let n = t.producersTail;
  if (n !== void 0) {
    let r = t.producers;
    do {
      if (r === e) return !0;
      if (r === n) break;
      r = r.nextProducer;
    } while (r !== void 0);
  }
  return !1;
}
function gi(e, t) {
  return Object.is(e, t);
}
function gn(e, t) {
  let n = Object.create(Bp);
  ((n.computation = e), t !== void 0 && (n.equal = t));
  let r = () => {
    if ((ui(n), Rt(n), n.value === dr)) throw n.error;
    return n.value;
  };
  return ((r[q] = n), hi(n), r);
}
var si = Symbol("UNSET"),
  ai = Symbol("COMPUTING"),
  dr = Symbol("ERRORED"),
  Bp = z(G({}, At), {
    value: si,
    dirty: !0,
    error: null,
    equal: gi,
    kind: "computed",
    producerMustRecompute(e) {
      return e.value === si || e.value === ai;
    },
    producerRecomputeValue(e) {
      if (e.value === ai) throw new Error("");
      let t = e.value;
      e.value = ai;
      let n = ot(e),
        r,
        o = !1;
      try {
        ((r = e.computation()),
          m(null),
          (o = t !== si && t !== dr && r !== dr && e.equal(t, r)));
      } catch (i) {
        ((r = dr), (e.error = i));
      } finally {
        kt(e, n);
      }
      if (o) {
        e.value = t;
        return;
      }
      ((e.value = r), e.version++);
    },
  });
function $p() {
  throw new Error();
}
var Cc = $p;
function bc(e) {
  Cc(e);
}
function mi(e) {
  Cc = e;
}
var Up = null;
function yi(e, t) {
  let n = Object.create(yn);
  ((n.value = e), t !== void 0 && (n.equal = t));
  let r = () => Tc(n);
  return ((r[q] = n), hi(n), [r, (s) => mn(n, s), (s) => wc(n, s)]);
}
function Tc(e) {
  return (Rt(e), e.value);
}
function mn(e, t) {
  (fi() || bc(e), e.equal(e.value, t) || ((e.value = t), qp(e)));
}
function wc(e, t) {
  (fi() || bc(e), mn(e, t(e.value)));
}
var yn = z(G({}, At), { equal: gi, value: void 0, kind: "signal" });
function qp(e) {
  (e.version++, vc(), di(e), Up?.(e));
}
function vi(e) {
  let t = m(null);
  try {
    return e();
  } finally {
    m(t);
  }
}
var Ei = z(G({}, At), {
  consumerIsAlwaysLive: !0,
  consumerAllowSignalWrites: !0,
  dirty: !0,
  kind: "effect",
});
function Ii(e) {
  if (((e.dirty = !1), e.version > 0 && !Ot(e))) return;
  e.version++;
  let t = ot(e);
  try {
    (e.cleanup(), e.fn());
  } finally {
    kt(e, t);
  }
}
function E(e) {
  return typeof e == "function";
}
function Lt(e) {
  let n = e((r) => {
    (Error.call(r), (r.stack = new Error().stack));
  });
  return (
    (n.prototype = Object.create(Error.prototype)),
    (n.prototype.constructor = n),
    n
  );
}
var pr = Lt(
  (e) =>
    function (n) {
      (e(this),
        (this.message = n
          ? `${n.length} errors occurred during unsubscription:
${n.map((r, o) => `${o + 1}) ${r.toString()}`).join(`
  `)}`
          : ""),
        (this.name = "UnsubscriptionError"),
        (this.errors = n));
    },
);
function it(e, t) {
  if (e) {
    let n = e.indexOf(t);
    0 <= n && e.splice(n, 1);
  }
}
var H = class e {
  constructor(t) {
    ((this.initialTeardown = t),
      (this.closed = !1),
      (this._parentage = null),
      (this._finalizers = null));
  }
  unsubscribe() {
    let t;
    if (!this.closed) {
      this.closed = !0;
      let { _parentage: n } = this;
      if (n)
        if (((this._parentage = null), Array.isArray(n)))
          for (let i of n) i.remove(this);
        else n.remove(this);
      let { initialTeardown: r } = this;
      if (E(r))
        try {
          r();
        } catch (i) {
          t = i instanceof pr ? i.errors : [i];
        }
      let { _finalizers: o } = this;
      if (o) {
        this._finalizers = null;
        for (let i of o)
          try {
            _c(i);
          } catch (s) {
            ((t = t ?? []),
              s instanceof pr ? (t = [...t, ...s.errors]) : t.push(s));
          }
      }
      if (t) throw new pr(t);
    }
  }
  add(t) {
    var n;
    if (t && t !== this)
      if (this.closed) _c(t);
      else {
        if (t instanceof e) {
          if (t.closed || t._hasParent(this)) return;
          t._addParent(this);
        }
        (this._finalizers =
          (n = this._finalizers) !== null && n !== void 0 ? n : []).push(t);
      }
  }
  _hasParent(t) {
    let { _parentage: n } = this;
    return n === t || (Array.isArray(n) && n.includes(t));
  }
  _addParent(t) {
    let { _parentage: n } = this;
    this._parentage = Array.isArray(n) ? (n.push(t), n) : n ? [n, t] : t;
  }
  _removeParent(t) {
    let { _parentage: n } = this;
    n === t ? (this._parentage = null) : Array.isArray(n) && it(n, t);
  }
  remove(t) {
    let { _finalizers: n } = this;
    (n && it(n, t), t instanceof e && t._removeParent(this));
  }
};
H.EMPTY = (() => {
  let e = new H();
  return ((e.closed = !0), e);
})();
var Di = H.EMPTY;
function hr(e) {
  return (
    e instanceof H ||
    (e && "closed" in e && E(e.remove) && E(e.add) && E(e.unsubscribe))
  );
}
function _c(e) {
  E(e) ? e() : e.unsubscribe();
}
var fe = {
  onUnhandledError: null,
  onStoppedNotification: null,
  Promise: void 0,
  useDeprecatedSynchronousErrorHandling: !1,
  useDeprecatedNextContext: !1,
};
var Ft = {
  setTimeout(e, t, ...n) {
    let { delegate: r } = Ft;
    return r?.setTimeout ? r.setTimeout(e, t, ...n) : setTimeout(e, t, ...n);
  },
  clearTimeout(e) {
    let { delegate: t } = Ft;
    return (t?.clearTimeout || clearTimeout)(e);
  },
  delegate: void 0,
};
function gr(e) {
  Ft.setTimeout(() => {
    let { onUnhandledError: t } = fe;
    if (t) t(e);
    else throw e;
  });
}
function vn() {}
var Mc = Ci("C", void 0, void 0);
function Nc(e) {
  return Ci("E", void 0, e);
}
function Sc(e) {
  return Ci("N", e, void 0);
}
function Ci(e, t, n) {
  return { kind: e, value: t, error: n };
}
var st = null;
function jt(e) {
  if (fe.useDeprecatedSynchronousErrorHandling) {
    let t = !st;
    if ((t && (st = { errorThrown: !1, error: null }), e(), t)) {
      let { errorThrown: n, error: r } = st;
      if (((st = null), n)) throw r;
    }
  } else e();
}
function xc(e) {
  fe.useDeprecatedSynchronousErrorHandling &&
    st &&
    ((st.errorThrown = !0), (st.error = e));
}
var at = class extends H {
    constructor(t) {
      (super(),
        (this.isStopped = !1),
        t
          ? ((this.destination = t), hr(t) && t.add(this))
          : (this.destination = zp));
    }
    static create(t, n, r) {
      return new pe(t, n, r);
    }
    next(t) {
      this.isStopped ? Ti(Sc(t), this) : this._next(t);
    }
    error(t) {
      this.isStopped
        ? Ti(Nc(t), this)
        : ((this.isStopped = !0), this._error(t));
    }
    complete() {
      this.isStopped ? Ti(Mc, this) : ((this.isStopped = !0), this._complete());
    }
    unsubscribe() {
      this.closed ||
        ((this.isStopped = !0), super.unsubscribe(), (this.destination = null));
    }
    _next(t) {
      this.destination.next(t);
    }
    _error(t) {
      try {
        this.destination.error(t);
      } finally {
        this.unsubscribe();
      }
    }
    _complete() {
      try {
        this.destination.complete();
      } finally {
        this.unsubscribe();
      }
    }
  },
  Wp = Function.prototype.bind;
function bi(e, t) {
  return Wp.call(e, t);
}
var wi = class {
    constructor(t) {
      this.partialObserver = t;
    }
    next(t) {
      let { partialObserver: n } = this;
      if (n.next)
        try {
          n.next(t);
        } catch (r) {
          mr(r);
        }
    }
    error(t) {
      let { partialObserver: n } = this;
      if (n.error)
        try {
          n.error(t);
        } catch (r) {
          mr(r);
        }
      else mr(t);
    }
    complete() {
      let { partialObserver: t } = this;
      if (t.complete)
        try {
          t.complete();
        } catch (n) {
          mr(n);
        }
    }
  },
  pe = class extends at {
    constructor(t, n, r) {
      super();
      let o;
      if (E(t) || !t)
        o = { next: t ?? void 0, error: n ?? void 0, complete: r ?? void 0 };
      else {
        let i;
        this && fe.useDeprecatedNextContext
          ? ((i = Object.create(t)),
            (i.unsubscribe = () => this.unsubscribe()),
            (o = {
              next: t.next && bi(t.next, i),
              error: t.error && bi(t.error, i),
              complete: t.complete && bi(t.complete, i),
            }))
          : (o = t);
      }
      this.destination = new wi(o);
    }
  };
function mr(e) {
  fe.useDeprecatedSynchronousErrorHandling ? xc(e) : gr(e);
}
function Gp(e) {
  throw e;
}
function Ti(e, t) {
  let { onStoppedNotification: n } = fe;
  n && Ft.setTimeout(() => n(e, t));
}
var zp = { closed: !0, next: vn, error: Gp, complete: vn };
var Vt = (typeof Symbol == "function" && Symbol.observable) || "@@observable";
function te(e) {
  return e;
}
function Qp(...e) {
  return _i(e);
}
function _i(e) {
  return e.length === 0
    ? te
    : e.length === 1
      ? e[0]
      : function (n) {
          return e.reduce((r, o) => o(r), n);
        };
}
var _ = (() => {
  class e {
    constructor(n) {
      n && (this._subscribe = n);
    }
    lift(n) {
      let r = new e();
      return ((r.source = this), (r.operator = n), r);
    }
    subscribe(n, r, o) {
      let i = Yp(n) ? n : new pe(n, r, o);
      return (
        jt(() => {
          let { operator: s, source: a } = this;
          i.add(
            s ? s.call(i, a) : a ? this._subscribe(i) : this._trySubscribe(i),
          );
        }),
        i
      );
    }
    _trySubscribe(n) {
      try {
        return this._subscribe(n);
      } catch (r) {
        n.error(r);
      }
    }
    forEach(n, r) {
      return (
        (r = Ac(r)),
        new r((o, i) => {
          let s = new pe({
            next: (a) => {
              try {
                n(a);
              } catch (c) {
                (i(c), s.unsubscribe());
              }
            },
            error: i,
            complete: o,
          });
          this.subscribe(s);
        })
      );
    }
    _subscribe(n) {
      var r;
      return (r = this.source) === null || r === void 0
        ? void 0
        : r.subscribe(n);
    }
    [Vt]() {
      return this;
    }
    pipe(...n) {
      return _i(n)(this);
    }
    toPromise(n) {
      return (
        (n = Ac(n)),
        new n((r, o) => {
          let i;
          this.subscribe(
            (s) => (i = s),
            (s) => o(s),
            () => r(i),
          );
        })
      );
    }
  }
  return ((e.create = (t) => new e(t)), e);
})();
function Ac(e) {
  var t;
  return (t = e ?? fe.Promise) !== null && t !== void 0 ? t : Promise;
}
function Zp(e) {
  return e && E(e.next) && E(e.error) && E(e.complete);
}
function Yp(e) {
  return (e && e instanceof at) || (Zp(e) && hr(e));
}
function Kp(e) {
  return E(e?.lift);
}
function C(e) {
  return (t) => {
    if (Kp(t))
      return t.lift(function (n) {
        try {
          return e(n, this);
        } catch (r) {
          this.error(r);
        }
      });
    throw new TypeError("Unable to lift unknown Observable type");
  };
}
function T(e, t, n, r, o) {
  return new Mi(e, t, n, r, o);
}
var Mi = class extends at {
  constructor(t, n, r, o, i, s) {
    (super(t),
      (this.onFinalize = i),
      (this.shouldUnsubscribe = s),
      (this._next = n
        ? function (a) {
            try {
              n(a);
            } catch (c) {
              t.error(c);
            }
          }
        : super._next),
      (this._error = o
        ? function (a) {
            try {
              o(a);
            } catch (c) {
              t.error(c);
            } finally {
              this.unsubscribe();
            }
          }
        : super._error),
      (this._complete = r
        ? function () {
            try {
              r();
            } catch (a) {
              t.error(a);
            } finally {
              this.unsubscribe();
            }
          }
        : super._complete));
  }
  unsubscribe() {
    var t;
    if (!this.shouldUnsubscribe || this.shouldUnsubscribe()) {
      let { closed: n } = this;
      (super.unsubscribe(),
        !n && ((t = this.onFinalize) === null || t === void 0 || t.call(this)));
    }
  }
};
var Rc = Lt(
  (e) =>
    function () {
      (e(this),
        (this.name = "ObjectUnsubscribedError"),
        (this.message = "object unsubscribed"));
    },
);
var ne = (() => {
    class e extends _ {
      constructor() {
        (super(),
          (this.closed = !1),
          (this.currentObservers = null),
          (this.observers = []),
          (this.isStopped = !1),
          (this.hasError = !1),
          (this.thrownError = null));
      }
      lift(n) {
        let r = new yr(this, this);
        return ((r.operator = n), r);
      }
      _throwIfClosed() {
        if (this.closed) throw new Rc();
      }
      next(n) {
        jt(() => {
          if ((this._throwIfClosed(), !this.isStopped)) {
            this.currentObservers ||
              (this.currentObservers = Array.from(this.observers));
            for (let r of this.currentObservers) r.next(n);
          }
        });
      }
      error(n) {
        jt(() => {
          if ((this._throwIfClosed(), !this.isStopped)) {
            ((this.hasError = this.isStopped = !0), (this.thrownError = n));
            let { observers: r } = this;
            for (; r.length; ) r.shift().error(n);
          }
        });
      }
      complete() {
        jt(() => {
          if ((this._throwIfClosed(), !this.isStopped)) {
            this.isStopped = !0;
            let { observers: n } = this;
            for (; n.length; ) n.shift().complete();
          }
        });
      }
      unsubscribe() {
        ((this.isStopped = this.closed = !0),
          (this.observers = this.currentObservers = null));
      }
      get observed() {
        var n;
        return (
          ((n = this.observers) === null || n === void 0 ? void 0 : n.length) >
          0
        );
      }
      _trySubscribe(n) {
        return (this._throwIfClosed(), super._trySubscribe(n));
      }
      _subscribe(n) {
        return (
          this._throwIfClosed(),
          this._checkFinalizedStatuses(n),
          this._innerSubscribe(n)
        );
      }
      _innerSubscribe(n) {
        let { hasError: r, isStopped: o, observers: i } = this;
        return r || o
          ? Di
          : ((this.currentObservers = null),
            i.push(n),
            new H(() => {
              ((this.currentObservers = null), it(i, n));
            }));
      }
      _checkFinalizedStatuses(n) {
        let { hasError: r, thrownError: o, isStopped: i } = this;
        r ? n.error(o) : i && n.complete();
      }
      asObservable() {
        let n = new _();
        return ((n.source = this), n);
      }
    }
    return ((e.create = (t, n) => new yr(t, n)), e);
  })(),
  yr = class extends ne {
    constructor(t, n) {
      (super(), (this.destination = t), (this.source = n));
    }
    next(t) {
      var n, r;
      (r =
        (n = this.destination) === null || n === void 0 ? void 0 : n.next) ===
        null ||
        r === void 0 ||
        r.call(n, t);
    }
    error(t) {
      var n, r;
      (r =
        (n = this.destination) === null || n === void 0 ? void 0 : n.error) ===
        null ||
        r === void 0 ||
        r.call(n, t);
    }
    complete() {
      var t, n;
      (n =
        (t = this.destination) === null || t === void 0
          ? void 0
          : t.complete) === null ||
        n === void 0 ||
        n.call(t);
    }
    _subscribe(t) {
      var n, r;
      return (r =
        (n = this.source) === null || n === void 0
          ? void 0
          : n.subscribe(t)) !== null && r !== void 0
        ? r
        : Di;
    }
  };
var En = class extends ne {
  constructor(t) {
    (super(), (this._value = t));
  }
  get value() {
    return this.getValue();
  }
  _subscribe(t) {
    let n = super._subscribe(t);
    return (!n.closed && t.next(this._value), n);
  }
  getValue() {
    let { hasError: t, thrownError: n, _value: r } = this;
    if (t) throw n;
    return (this._throwIfClosed(), r);
  }
  next(t) {
    super.next((this._value = t));
  }
};
var In = {
  now() {
    return (In.delegate || Date).now();
  },
  delegate: void 0,
};
var Dn = class extends ne {
  constructor(t = 1 / 0, n = 1 / 0, r = In) {
    (super(),
      (this._bufferSize = t),
      (this._windowTime = n),
      (this._timestampProvider = r),
      (this._buffer = []),
      (this._infiniteTimeWindow = !0),
      (this._infiniteTimeWindow = n === 1 / 0),
      (this._bufferSize = Math.max(1, t)),
      (this._windowTime = Math.max(1, n)));
  }
  next(t) {
    let {
      isStopped: n,
      _buffer: r,
      _infiniteTimeWindow: o,
      _timestampProvider: i,
      _windowTime: s,
    } = this;
    (n || (r.push(t), !o && r.push(i.now() + s)),
      this._trimBuffer(),
      super.next(t));
  }
  _subscribe(t) {
    (this._throwIfClosed(), this._trimBuffer());
    let n = this._innerSubscribe(t),
      { _infiniteTimeWindow: r, _buffer: o } = this,
      i = o.slice();
    for (let s = 0; s < i.length && !t.closed; s += r ? 1 : 2) t.next(i[s]);
    return (this._checkFinalizedStatuses(t), n);
  }
  _trimBuffer() {
    let {
        _bufferSize: t,
        _timestampProvider: n,
        _buffer: r,
        _infiniteTimeWindow: o,
      } = this,
      i = (o ? 1 : 2) * t;
    if ((t < 1 / 0 && i < r.length && r.splice(0, r.length - i), !o)) {
      let s = n.now(),
        a = 0;
      for (let c = 1; c < r.length && r[c] <= s; c += 2) a = c;
      a && r.splice(0, a + 1);
    }
  }
};
var vr = class extends H {
  constructor(t, n) {
    super();
  }
  schedule(t, n = 0) {
    return this;
  }
};
var Cn = {
  setInterval(e, t, ...n) {
    let { delegate: r } = Cn;
    return r?.setInterval ? r.setInterval(e, t, ...n) : setInterval(e, t, ...n);
  },
  clearInterval(e) {
    let { delegate: t } = Cn;
    return (t?.clearInterval || clearInterval)(e);
  },
  delegate: void 0,
};
var Er = class extends vr {
  constructor(t, n) {
    (super(t, n), (this.scheduler = t), (this.work = n), (this.pending = !1));
  }
  schedule(t, n = 0) {
    var r;
    if (this.closed) return this;
    this.state = t;
    let o = this.id,
      i = this.scheduler;
    return (
      o != null && (this.id = this.recycleAsyncId(i, o, n)),
      (this.pending = !0),
      (this.delay = n),
      (this.id =
        (r = this.id) !== null && r !== void 0
          ? r
          : this.requestAsyncId(i, this.id, n)),
      this
    );
  }
  requestAsyncId(t, n, r = 0) {
    return Cn.setInterval(t.flush.bind(t, this), r);
  }
  recycleAsyncId(t, n, r = 0) {
    if (r != null && this.delay === r && this.pending === !1) return n;
    n != null && Cn.clearInterval(n);
  }
  execute(t, n) {
    if (this.closed) return new Error("executing a cancelled action");
    this.pending = !1;
    let r = this._execute(t, n);
    if (r) return r;
    this.pending === !1 &&
      this.id != null &&
      (this.id = this.recycleAsyncId(this.scheduler, this.id, null));
  }
  _execute(t, n) {
    let r = !1,
      o;
    try {
      this.work(t);
    } catch (i) {
      ((r = !0), (o = i || new Error("Scheduled action threw falsy error")));
    }
    if (r) return (this.unsubscribe(), o);
  }
  unsubscribe() {
    if (!this.closed) {
      let { id: t, scheduler: n } = this,
        { actions: r } = n;
      ((this.work = this.state = this.scheduler = null),
        (this.pending = !1),
        it(r, this),
        t != null && (this.id = this.recycleAsyncId(n, t, null)),
        (this.delay = null),
        super.unsubscribe());
    }
  }
};
var Ht = class e {
  constructor(t, n = e.now) {
    ((this.schedulerActionCtor = t), (this.now = n));
  }
  schedule(t, n = 0, r) {
    return new this.schedulerActionCtor(this, t).schedule(r, n);
  }
};
Ht.now = In.now;
var Ir = class extends Ht {
  constructor(t, n = Ht.now) {
    (super(t, n), (this.actions = []), (this._active = !1));
  }
  flush(t) {
    let { actions: n } = this;
    if (this._active) {
      n.push(t);
      return;
    }
    let r;
    this._active = !0;
    do if ((r = t.execute(t.state, t.delay))) break;
    while ((t = n.shift()));
    if (((this._active = !1), r)) {
      for (; (t = n.shift()); ) t.unsubscribe();
      throw r;
    }
  }
};
var bn = new Ir(Er),
  kc = bn;
var ct = new _((e) => e.complete());
function Dr(e) {
  return e && E(e.schedule);
}
function Ni(e) {
  return e[e.length - 1];
}
function Cr(e) {
  return E(Ni(e)) ? e.pop() : void 0;
}
function Ce(e) {
  return Dr(Ni(e)) ? e.pop() : void 0;
}
function Oc(e, t) {
  return typeof Ni(e) == "number" ? e.pop() : t;
}
function Lc(e, t, n, r) {
  function o(i) {
    return i instanceof n
      ? i
      : new n(function (s) {
          s(i);
        });
  }
  return new (n || (n = Promise))(function (i, s) {
    function a(u) {
      try {
        l(r.next(u));
      } catch (d) {
        s(d);
      }
    }
    function c(u) {
      try {
        l(r.throw(u));
      } catch (d) {
        s(d);
      }
    }
    function l(u) {
      u.done ? i(u.value) : o(u.value).then(a, c);
    }
    l((r = r.apply(e, t || [])).next());
  });
}
function Pc(e) {
  var t = typeof Symbol == "function" && Symbol.iterator,
    n = t && e[t],
    r = 0;
  if (n) return n.call(e);
  if (e && typeof e.length == "number")
    return {
      next: function () {
        return (
          e && r >= e.length && (e = void 0),
          { value: e && e[r++], done: !e }
        );
      },
    };
  throw new TypeError(
    t ? "Object is not iterable." : "Symbol.iterator is not defined.",
  );
}
function lt(e) {
  return this instanceof lt ? ((this.v = e), this) : new lt(e);
}
function Fc(e, t, n) {
  if (!Symbol.asyncIterator)
    throw new TypeError("Symbol.asyncIterator is not defined.");
  var r = n.apply(e, t || []),
    o,
    i = [];
  return (
    (o = Object.create(
      (typeof AsyncIterator == "function" ? AsyncIterator : Object).prototype,
    )),
    a("next"),
    a("throw"),
    a("return", s),
    (o[Symbol.asyncIterator] = function () {
      return this;
    }),
    o
  );
  function s(f) {
    return function (h) {
      return Promise.resolve(h).then(f, d);
    };
  }
  function a(f, h) {
    r[f] &&
      ((o[f] = function (g) {
        return new Promise(function (N, w) {
          i.push([f, g, N, w]) > 1 || c(f, g);
        });
      }),
      h && (o[f] = h(o[f])));
  }
  function c(f, h) {
    try {
      l(r[f](h));
    } catch (g) {
      p(i[0][3], g);
    }
  }
  function l(f) {
    f.value instanceof lt
      ? Promise.resolve(f.value.v).then(u, d)
      : p(i[0][2], f);
  }
  function u(f) {
    c("next", f);
  }
  function d(f) {
    c("throw", f);
  }
  function p(f, h) {
    (f(h), i.shift(), i.length && c(i[0][0], i[0][1]));
  }
}
function jc(e) {
  if (!Symbol.asyncIterator)
    throw new TypeError("Symbol.asyncIterator is not defined.");
  var t = e[Symbol.asyncIterator],
    n;
  return t
    ? t.call(e)
    : ((e = typeof Pc == "function" ? Pc(e) : e[Symbol.iterator]()),
      (n = {}),
      r("next"),
      r("throw"),
      r("return"),
      (n[Symbol.asyncIterator] = function () {
        return this;
      }),
      n);
  function r(i) {
    n[i] =
      e[i] &&
      function (s) {
        return new Promise(function (a, c) {
          ((s = e[i](s)), o(a, c, s.done, s.value));
        });
      };
  }
  function o(i, s, a, c) {
    Promise.resolve(c).then(function (l) {
      i({ value: l, done: a });
    }, s);
  }
}
var Bt = (e) => e && typeof e.length == "number" && typeof e != "function";
function br(e) {
  return E(e?.then);
}
function Tr(e) {
  return E(e[Vt]);
}
function wr(e) {
  return Symbol.asyncIterator && E(e?.[Symbol.asyncIterator]);
}
function _r(e) {
  return new TypeError(
    `You provided ${e !== null && typeof e == "object" ? "an invalid object" : `'${e}'`} where a stream was expected. You can provide an Observable, Promise, ReadableStream, Array, AsyncIterable, or Iterable.`,
  );
}
function Jp() {
  return typeof Symbol != "function" || !Symbol.iterator
    ? "@@iterator"
    : Symbol.iterator;
}
var Mr = Jp();
function Nr(e) {
  return E(e?.[Mr]);
}
function Sr(e) {
  return Fc(this, arguments, function* () {
    let n = e.getReader();
    try {
      for (;;) {
        let { value: r, done: o } = yield lt(n.read());
        if (o) return yield lt(void 0);
        yield yield lt(r);
      }
    } finally {
      n.releaseLock();
    }
  });
}
function xr(e) {
  return E(e?.getReader);
}
function k(e) {
  if (e instanceof _) return e;
  if (e != null) {
    if (Tr(e)) return Xp(e);
    if (Bt(e)) return eh(e);
    if (br(e)) return th(e);
    if (wr(e)) return Vc(e);
    if (Nr(e)) return nh(e);
    if (xr(e)) return rh(e);
  }
  throw _r(e);
}
function Xp(e) {
  return new _((t) => {
    let n = e[Vt]();
    if (E(n.subscribe)) return n.subscribe(t);
    throw new TypeError(
      "Provided object does not correctly implement Symbol.observable",
    );
  });
}
function eh(e) {
  return new _((t) => {
    for (let n = 0; n < e.length && !t.closed; n++) t.next(e[n]);
    t.complete();
  });
}
function th(e) {
  return new _((t) => {
    e.then(
      (n) => {
        t.closed || (t.next(n), t.complete());
      },
      (n) => t.error(n),
    ).then(null, gr);
  });
}
function nh(e) {
  return new _((t) => {
    for (let n of e) if ((t.next(n), t.closed)) return;
    t.complete();
  });
}
function Vc(e) {
  return new _((t) => {
    oh(e, t).catch((n) => t.error(n));
  });
}
function rh(e) {
  return Vc(Sr(e));
}
function oh(e, t) {
  var n, r, o, i;
  return Lc(this, void 0, void 0, function* () {
    try {
      for (n = jc(e); (r = yield n.next()), !r.done; ) {
        let s = r.value;
        if ((t.next(s), t.closed)) return;
      }
    } catch (s) {
      o = { error: s };
    } finally {
      try {
        r && !r.done && (i = n.return) && (yield i.call(n));
      } finally {
        if (o) throw o.error;
      }
    }
    t.complete();
  });
}
function X(e, t, n, r = 0, o = !1) {
  let i = t.schedule(function () {
    (n(), o ? e.add(this.schedule(null, r)) : this.unsubscribe());
  }, r);
  if ((e.add(i), !o)) return i;
}
function Ar(e, t = 0) {
  return C((n, r) => {
    n.subscribe(
      T(
        r,
        (o) => X(r, e, () => r.next(o), t),
        () => X(r, e, () => r.complete(), t),
        (o) => X(r, e, () => r.error(o), t),
      ),
    );
  });
}
function Rr(e, t = 0) {
  return C((n, r) => {
    r.add(e.schedule(() => n.subscribe(r), t));
  });
}
function Hc(e, t) {
  return k(e).pipe(Rr(t), Ar(t));
}
function Bc(e, t) {
  return k(e).pipe(Rr(t), Ar(t));
}
function $c(e, t) {
  return new _((n) => {
    let r = 0;
    return t.schedule(function () {
      r === e.length
        ? n.complete()
        : (n.next(e[r++]), n.closed || this.schedule());
    });
  });
}
function Uc(e, t) {
  return new _((n) => {
    let r;
    return (
      X(n, t, () => {
        ((r = e[Mr]()),
          X(
            n,
            t,
            () => {
              let o, i;
              try {
                ({ value: o, done: i } = r.next());
              } catch (s) {
                n.error(s);
                return;
              }
              i ? n.complete() : n.next(o);
            },
            0,
            !0,
          ));
      }),
      () => E(r?.return) && r.return()
    );
  });
}
function kr(e, t) {
  if (!e) throw new Error("Iterable cannot be null");
  return new _((n) => {
    X(n, t, () => {
      let r = e[Symbol.asyncIterator]();
      X(
        n,
        t,
        () => {
          r.next().then((o) => {
            o.done ? n.complete() : n.next(o.value);
          });
        },
        0,
        !0,
      );
    });
  });
}
function qc(e, t) {
  return kr(Sr(e), t);
}
function Wc(e, t) {
  if (e != null) {
    if (Tr(e)) return Hc(e, t);
    if (Bt(e)) return $c(e, t);
    if (br(e)) return Bc(e, t);
    if (wr(e)) return kr(e, t);
    if (Nr(e)) return Uc(e, t);
    if (xr(e)) return qc(e, t);
  }
  throw _r(e);
}
function be(e, t) {
  return t ? Wc(e, t) : k(e);
}
function ih(...e) {
  let t = Ce(e);
  return be(e, t);
}
function sh(e, t) {
  let n = E(e) ? e : () => e,
    r = (o) => o.error(n());
  return new _(t ? (o) => t.schedule(r, 0, o) : r);
}
function ah(e) {
  return !!e && (e instanceof _ || (E(e.lift) && E(e.subscribe)));
}
var ut = Lt(
  (e) =>
    function () {
      (e(this),
        (this.name = "EmptyError"),
        (this.message = "no elements in sequence"));
    },
);
function ch(e, t) {
  let n = typeof t == "object";
  return new Promise((r, o) => {
    let i = new pe({
      next: (s) => {
        (r(s), i.unsubscribe());
      },
      error: o,
      complete: () => {
        n ? r(t.defaultValue) : o(new ut());
      },
    });
    e.subscribe(i);
  });
}
function Gc(e) {
  return e instanceof Date && !isNaN(e);
}
function Te(e, t) {
  return C((n, r) => {
    let o = 0;
    n.subscribe(
      T(r, (i) => {
        r.next(e.call(t, i, o++));
      }),
    );
  });
}
var { isArray: lh } = Array;
function uh(e, t) {
  return lh(t) ? e(...t) : e(t);
}
function $t(e) {
  return Te((t) => uh(e, t));
}
var { isArray: dh } = Array,
  { getPrototypeOf: fh, prototype: ph, keys: hh } = Object;
function Or(e) {
  if (e.length === 1) {
    let t = e[0];
    if (dh(t)) return { args: t, keys: null };
    if (gh(t)) {
      let n = hh(t);
      return { args: n.map((r) => t[r]), keys: n };
    }
  }
  return { args: e, keys: null };
}
function gh(e) {
  return e && typeof e == "object" && fh(e) === ph;
}
function Pr(e, t) {
  return e.reduce((n, r, o) => ((n[r] = t[o]), n), {});
}
function mh(...e) {
  let t = Ce(e),
    n = Cr(e),
    { args: r, keys: o } = Or(e);
  if (r.length === 0) return be([], t);
  let i = new _(yh(r, t, o ? (s) => Pr(o, s) : te));
  return n ? i.pipe($t(n)) : i;
}
function yh(e, t, n = te) {
  return (r) => {
    zc(
      t,
      () => {
        let { length: o } = e,
          i = new Array(o),
          s = o,
          a = o;
        for (let c = 0; c < o; c++)
          zc(
            t,
            () => {
              let l = be(e[c], t),
                u = !1;
              l.subscribe(
                T(
                  r,
                  (d) => {
                    ((i[c] = d),
                      u || ((u = !0), a--),
                      a || r.next(n(i.slice())));
                  },
                  () => {
                    --s || r.complete();
                  },
                ),
              );
            },
            r,
          );
      },
      r,
    );
  };
}
function zc(e, t, n) {
  e ? X(n, e, t) : t();
}
function Qc(e, t, n, r, o, i, s, a) {
  let c = [],
    l = 0,
    u = 0,
    d = !1,
    p = () => {
      d && !c.length && !l && t.complete();
    },
    f = (g) => (l < r ? h(g) : c.push(g)),
    h = (g) => {
      (i && t.next(g), l++);
      let N = !1;
      k(n(g, u++)).subscribe(
        T(
          t,
          (w) => {
            (o?.(w), i ? f(w) : t.next(w));
          },
          () => {
            N = !0;
          },
          void 0,
          () => {
            if (N)
              try {
                for (l--; c.length && l < r; ) {
                  let w = c.shift();
                  s ? X(t, s, () => h(w)) : h(w);
                }
                p();
              } catch (w) {
                t.error(w);
              }
          },
        ),
      );
    };
  return (
    e.subscribe(
      T(t, f, () => {
        ((d = !0), p());
      }),
    ),
    () => {
      a?.();
    }
  );
}
function ke(e, t, n = 1 / 0) {
  return E(t)
    ? ke((r, o) => Te((i, s) => t(r, i, o, s))(k(e(r, o))), n)
    : (typeof t == "number" && (n = t), C((r, o) => Qc(r, o, e, n)));
}
function Tn(e = 1 / 0) {
  return ke(te, e);
}
function Zc() {
  return Tn(1);
}
function Lr(...e) {
  return Zc()(be(e, Ce(e)));
}
function vh(e) {
  return new _((t) => {
    k(e()).subscribe(t);
  });
}
function Eh(...e) {
  let t = Cr(e),
    { args: n, keys: r } = Or(e),
    o = new _((i) => {
      let { length: s } = n;
      if (!s) {
        i.complete();
        return;
      }
      let a = new Array(s),
        c = s,
        l = s;
      for (let u = 0; u < s; u++) {
        let d = !1;
        k(n[u]).subscribe(
          T(
            i,
            (p) => {
              (d || ((d = !0), l--), (a[u] = p));
            },
            () => c--,
            void 0,
            () => {
              (!c || !d) && (l || i.next(r ? Pr(r, a) : a), i.complete());
            },
          ),
        );
      }
    });
  return t ? o.pipe($t(t)) : o;
}
var Ih = ["addListener", "removeListener"],
  Dh = ["addEventListener", "removeEventListener"],
  Ch = ["on", "off"];
function Si(e, t, n, r) {
  if ((E(n) && ((r = n), (n = void 0)), r)) return Si(e, t, n).pipe($t(r));
  let [o, i] = wh(e)
    ? Dh.map((s) => (a) => e[s](t, a, n))
    : bh(e)
      ? Ih.map(Yc(e, t))
      : Th(e)
        ? Ch.map(Yc(e, t))
        : [];
  if (!o && Bt(e)) return ke((s) => Si(s, t, n))(k(e));
  if (!o) throw new TypeError("Invalid event target");
  return new _((s) => {
    let a = (...c) => s.next(1 < c.length ? c : c[0]);
    return (o(a), () => i(a));
  });
}
function Yc(e, t) {
  return (n) => (r) => e[n](t, r);
}
function bh(e) {
  return E(e.addListener) && E(e.removeListener);
}
function Th(e) {
  return E(e.on) && E(e.off);
}
function wh(e) {
  return E(e.addEventListener) && E(e.removeEventListener);
}
function xi(e = 0, t, n = kc) {
  let r = -1;
  return (
    t != null && (Dr(t) ? (n = t) : (r = t)),
    new _((o) => {
      let i = Gc(e) ? +e - n.now() : e;
      i < 0 && (i = 0);
      let s = 0;
      return n.schedule(function () {
        o.closed ||
          (o.next(s++), 0 <= r ? this.schedule(void 0, r) : o.complete());
      }, i);
    })
  );
}
function _h(...e) {
  let t = Ce(e),
    n = Oc(e, 1 / 0),
    r = e;
  return r.length ? (r.length === 1 ? k(r[0]) : Tn(n)(be(r, t))) : ct;
}
function Ut(e, t) {
  return C((n, r) => {
    let o = 0;
    n.subscribe(T(r, (i) => e.call(t, i, o++) && r.next(i)));
  });
}
function Kc(e) {
  return C((t, n) => {
    let r = !1,
      o = null,
      i = null,
      s = !1,
      a = () => {
        if ((i?.unsubscribe(), (i = null), r)) {
          r = !1;
          let l = o;
          ((o = null), n.next(l));
        }
        s && n.complete();
      },
      c = () => {
        ((i = null), s && n.complete());
      };
    t.subscribe(
      T(
        n,
        (l) => {
          ((r = !0), (o = l), i || k(e(l)).subscribe((i = T(n, a, c))));
        },
        () => {
          ((s = !0), (!r || !i || i.closed) && n.complete());
        },
      ),
    );
  });
}
function Mh(e, t = bn) {
  return Kc(() => xi(e, t));
}
function Jc(e) {
  return C((t, n) => {
    let r = null,
      o = !1,
      i;
    ((r = t.subscribe(
      T(n, void 0, void 0, (s) => {
        ((i = k(e(s, Jc(e)(t)))),
          r ? (r.unsubscribe(), (r = null), i.subscribe(n)) : (o = !0));
      }),
    )),
      o && (r.unsubscribe(), (r = null), i.subscribe(n)));
  });
}
function Nh(e, t) {
  return E(t) ? ke(e, t, 1) : ke(e, 1);
}
function Xc(e, t = bn) {
  return C((n, r) => {
    let o = null,
      i = null,
      s = null,
      a = () => {
        if (o) {
          (o.unsubscribe(), (o = null));
          let l = i;
          ((i = null), r.next(l));
        }
      };
    function c() {
      let l = s + e,
        u = t.now();
      if (u < l) {
        ((o = this.schedule(void 0, l - u)), r.add(o));
        return;
      }
      a();
    }
    n.subscribe(
      T(
        r,
        (l) => {
          ((i = l), (s = t.now()), o || ((o = t.schedule(c, e)), r.add(o)));
        },
        () => {
          (a(), r.complete());
        },
        void 0,
        () => {
          i = o = null;
        },
      ),
    );
  });
}
function el(e) {
  return C((t, n) => {
    let r = !1;
    t.subscribe(
      T(
        n,
        (o) => {
          ((r = !0), n.next(o));
        },
        () => {
          (r || n.next(e), n.complete());
        },
      ),
    );
  });
}
function Ai(e) {
  return e <= 0
    ? () => ct
    : C((t, n) => {
        let r = 0;
        t.subscribe(
          T(n, (o) => {
            ++r <= e && (n.next(o), e <= r && n.complete());
          }),
        );
      });
}
function Sh(e) {
  return Te(() => e);
}
function xh(e, t = te) {
  return (
    (e = e ?? Ah),
    C((n, r) => {
      let o,
        i = !0;
      n.subscribe(
        T(r, (s) => {
          let a = t(s);
          (i || !e(o, a)) && ((i = !1), (o = a), r.next(s));
        }),
      );
    })
  );
}
function Ah(e, t) {
  return e === t;
}
function tl(e = Rh) {
  return C((t, n) => {
    let r = !1;
    t.subscribe(
      T(
        n,
        (o) => {
          ((r = !0), n.next(o));
        },
        () => (r ? n.complete() : n.error(e())),
      ),
    );
  });
}
function Rh() {
  return new ut();
}
function kh(e) {
  return C((t, n) => {
    try {
      t.subscribe(n);
    } finally {
      n.add(e);
    }
  });
}
function Oh(e, t) {
  let n = arguments.length >= 2;
  return (r) =>
    r.pipe(
      e ? Ut((o, i) => e(o, i, r)) : te,
      Ai(1),
      n ? el(t) : tl(() => new ut()),
    );
}
function Ph(e) {
  return e <= 0
    ? () => ct
    : C((t, n) => {
        let r = [];
        t.subscribe(
          T(
            n,
            (o) => {
              (r.push(o), e < r.length && r.shift());
            },
            () => {
              for (let o of r) n.next(o);
              n.complete();
            },
            void 0,
            () => {
              r = null;
            },
          ),
        );
      });
}
function Lh() {
  return C((e, t) => {
    let n,
      r = !1;
    e.subscribe(
      T(t, (o) => {
        let i = n;
        ((n = o), r && t.next([i, o]), (r = !0));
      }),
    );
  });
}
function ki(e = {}) {
  let {
    connector: t = () => new ne(),
    resetOnError: n = !0,
    resetOnComplete: r = !0,
    resetOnRefCountZero: o = !0,
  } = e;
  return (i) => {
    let s,
      a,
      c,
      l = 0,
      u = !1,
      d = !1,
      p = () => {
        (a?.unsubscribe(), (a = void 0));
      },
      f = () => {
        (p(), (s = c = void 0), (u = d = !1));
      },
      h = () => {
        let g = s;
        (f(), g?.unsubscribe());
      };
    return C((g, N) => {
      (l++, !d && !u && p());
      let w = (c = c ?? t());
      (N.add(() => {
        (l--, l === 0 && !d && !u && (a = Ri(h, o)));
      }),
        w.subscribe(N),
        !s &&
          l > 0 &&
          ((s = new pe({
            next: (De) => w.next(De),
            error: (De) => {
              ((d = !0), p(), (a = Ri(f, n, De)), w.error(De));
            },
            complete: () => {
              ((u = !0), p(), (a = Ri(f, r)), w.complete());
            },
          })),
          k(g).subscribe(s)));
    })(i);
  };
}
function Ri(e, t, ...n) {
  if (t === !0) {
    e();
    return;
  }
  if (t === !1) return;
  let r = new pe({
    next: () => {
      (r.unsubscribe(), e());
    },
  });
  return k(t(...n)).subscribe(r);
}
function Fh(e, t, n) {
  let r,
    o = !1;
  return (
    e && typeof e == "object"
      ? ({
          bufferSize: r = 1 / 0,
          windowTime: t = 1 / 0,
          refCount: o = !1,
          scheduler: n,
        } = e)
      : (r = e ?? 1 / 0),
    ki({
      connector: () => new Dn(r, t, n),
      resetOnError: !0,
      resetOnComplete: !1,
      resetOnRefCountZero: o,
    })
  );
}
function jh(e) {
  return Ut((t, n) => e <= n);
}
function Vh(...e) {
  let t = Ce(e);
  return C((n, r) => {
    (t ? Lr(e, n, t) : Lr(e, n)).subscribe(r);
  });
}
function Hh(e, t) {
  return C((n, r) => {
    let o = null,
      i = 0,
      s = !1,
      a = () => s && !o && r.complete();
    n.subscribe(
      T(
        r,
        (c) => {
          o?.unsubscribe();
          let l = 0,
            u = i++;
          k(e(c, u)).subscribe(
            (o = T(
              r,
              (d) => r.next(t ? t(c, d, u, l++) : d),
              () => {
                ((o = null), a());
              },
            )),
          );
        },
        () => {
          ((s = !0), a());
        },
      ),
    );
  });
}
function Bh(e) {
  return C((t, n) => {
    (k(e).subscribe(T(n, () => n.complete(), vn)), !n.closed && t.subscribe(n));
  });
}
function $h(e, t = !1) {
  return C((n, r) => {
    let o = 0;
    n.subscribe(
      T(r, (i) => {
        let s = e(i, o++);
        ((s || t) && r.next(i), !s && r.complete());
      }),
    );
  });
}
function nl(e, t, n) {
  let r = E(e) || t || n ? { next: e, error: t, complete: n } : e;
  return r
    ? C((o, i) => {
        var s;
        (s = r.subscribe) === null || s === void 0 || s.call(r);
        let a = !0;
        o.subscribe(
          T(
            i,
            (c) => {
              var l;
              ((l = r.next) === null || l === void 0 || l.call(r, c),
                i.next(c));
            },
            () => {
              var c;
              ((a = !1),
                (c = r.complete) === null || c === void 0 || c.call(r),
                i.complete());
            },
            (c) => {
              var l;
              ((a = !1),
                (l = r.error) === null || l === void 0 || l.call(r, c),
                i.error(c));
            },
            () => {
              var c, l;
              (a && ((c = r.unsubscribe) === null || c === void 0 || c.call(r)),
                (l = r.finalize) === null || l === void 0 || l.call(r));
            },
          ),
        );
      })
    : te;
}
var Oi;
function Fr() {
  return Oi;
}
function we(e) {
  let t = Oi;
  return ((Oi = e), t);
}
var rl = Symbol("NotFound");
function qt(e) {
  return e === rl || e?.name === "\u0275NotFound";
}
var qr =
    "https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss",
  M = class extends Error {
    code;
    constructor(t, n) {
      (super(An(t, n)), (this.code = t));
    }
  };
function Uh(e) {
  return `NG0${Math.abs(e)}`;
}
function An(e, t) {
  return `${Uh(e)}${t ? ": " + t : ""}`;
}
var Gt = globalThis;
function x(e) {
  for (let t in e) if (e[t] === x) return t;
  throw Error("");
}
function cl(e, t) {
  for (let n in t) t.hasOwnProperty(n) && !e.hasOwnProperty(n) && (e[n] = t[n]);
}
function Le(e) {
  if (typeof e == "string") return e;
  if (Array.isArray(e)) return `[${e.map(Le).join(", ")}]`;
  if (e == null) return "" + e;
  let t = e.overriddenName || e.name;
  if (t) return `${t}`;
  let n = e.toString();
  if (n == null) return "" + n;
  let r = n.indexOf(`
`);
  return r >= 0 ? n.slice(0, r) : n;
}
function Wr(e, t) {
  return e ? (t ? `${e} ${t}` : e) : t || "";
}
var qh = x({ __forward_ref__: x });
function Gr(e) {
  return (
    (e.__forward_ref__ = Gr),
    (e.toString = function () {
      return Le(this());
    }),
    e
  );
}
function B(e) {
  return zi(e) ? e() : e;
}
function zi(e) {
  return (
    typeof e == "function" && e.hasOwnProperty(qh) && e.__forward_ref__ === Gr
  );
}
function W(e) {
  return {
    token: e.token,
    providedIn: e.providedIn || null,
    factory: e.factory,
    value: void 0,
  };
}
function ll(e) {
  return { providers: e.providers || [], imports: e.imports || [] };
}
function Rn(e) {
  return Gh(e, zr);
}
function Wh(e) {
  return Rn(e) !== null;
}
function Gh(e, t) {
  return (e.hasOwnProperty(t) && e[t]) || null;
}
function zh(e) {
  let t = e?.[zr] ?? null;
  return t || null;
}
function Li(e) {
  return e && e.hasOwnProperty(Vr) ? e[Vr] : null;
}
var zr = x({ ɵprov: x }),
  Vr = x({ ɵinj: x }),
  A = class {
    _desc;
    ngMetadataName = "InjectionToken";
    ɵprov;
    constructor(t, n) {
      ((this._desc = t),
        (this.ɵprov = void 0),
        typeof n == "number"
          ? (this.__NG_ELEMENT_ID__ = n)
          : n !== void 0 &&
            (this.ɵprov = W({
              token: this,
              providedIn: n.providedIn || "root",
              factory: n.factory,
            })));
    }
    get multi() {
      return this;
    }
    toString() {
      return `InjectionToken ${this._desc}`;
    }
  };
function Qi(e) {
  return e && !!e.ɵproviders;
}
var Zi = x({ ɵcmp: x }),
  Yi = x({ ɵdir: x }),
  Ki = x({ ɵpipe: x }),
  Ji = x({ ɵmod: x }),
  _n = x({ ɵfac: x }),
  mt = x({ __NG_ELEMENT_ID__: x }),
  ol = x({ __NG_ENV_ID__: x });
function Xi(e) {
  return (Zr(e, "@NgModule"), e[Ji] || null);
}
function Me(e) {
  return (Zr(e, "@Component"), e[Zi] || null);
}
function Qr(e) {
  return (Zr(e, "@Directive"), e[Yi] || null);
}
function ul(e) {
  return (Zr(e, "@Pipe"), e[Ki] || null);
}
function Zr(e, t) {
  if (e == null) throw new M(-919, !1);
}
function Qe(e) {
  return typeof e == "string" ? e : e == null ? "" : String(e);
}
function dl(e) {
  return typeof e == "function"
    ? e.name || e.toString()
    : typeof e == "object" && e != null && typeof e.type == "function"
      ? e.type.name || e.type.toString()
      : Qe(e);
}
var fl = x({ ngErrorCode: x }),
  Qh = x({ ngErrorMessage: x }),
  Zh = x({ ngTokenPath: x });
function es(e, t) {
  return pl("", -200, t);
}
function Yr(e, t) {
  throw new M(-201, !1);
}
function pl(e, t, n) {
  let r = new M(t, e);
  return ((r[fl] = t), (r[Qh] = e), n && (r[Zh] = n), r);
}
function Yh(e) {
  return e[fl];
}
var Fi;
function hl() {
  return Fi;
}
function re(e) {
  let t = Fi;
  return ((Fi = e), t);
}
function ts(e, t, n) {
  let r = Rn(e);
  if (r && r.providedIn == "root")
    return r.value === void 0 ? (r.value = r.factory()) : r.value;
  if (n & 8) return null;
  if (t !== void 0) return t;
  Yr(e, "");
}
var Kh = {},
  dt = Kh,
  Jh = "__NG_DI_FLAG__",
  ji = class {
    injector;
    constructor(t) {
      this.injector = t;
    }
    retrieve(t, n) {
      let r = ft(n) || 0;
      try {
        return this.injector.get(t, r & 8 ? null : dt, r);
      } catch (o) {
        if (qt(o)) return o;
        throw o;
      }
    }
  };
function Xh(e, t = 0) {
  let n = Fr();
  if (n === void 0) throw new M(-203, !1);
  if (n === null) return ts(e, void 0, t);
  {
    let r = eg(t),
      o = n.retrieve(e, r);
    if (qt(o)) {
      if (r.optional) return null;
      throw o;
    }
    return o;
  }
}
function _e(e, t = 0) {
  return (hl() || Xh)(B(e), t);
}
function I(e, t) {
  return _e(e, ft(t));
}
function ft(e) {
  return typeof e > "u" || typeof e == "number"
    ? e
    : 0 | (e.optional && 8) | (e.host && 1) | (e.self && 2) | (e.skipSelf && 4);
}
function eg(e) {
  return {
    optional: !!(e & 8),
    host: !!(e & 1),
    self: !!(e & 2),
    skipSelf: !!(e & 4),
  };
}
function Vi(e) {
  let t = [];
  for (let n = 0; n < e.length; n++) {
    let r = B(e[n]);
    if (Array.isArray(r)) {
      if (r.length === 0) throw new M(900, !1);
      let o,
        i = 0;
      for (let s = 0; s < r.length; s++) {
        let a = r[s],
          c = tg(a);
        typeof c == "number" ? (c === -1 ? (o = a.token) : (i |= c)) : (o = a);
      }
      t.push(_e(o, i));
    } else t.push(_e(r));
  }
  return t;
}
function tg(e) {
  return e[Jh];
}
function pt(e, t) {
  let n = e.hasOwnProperty(_n);
  return n ? e[_n] : null;
}
function gl(e, t, n) {
  if (e.length !== t.length) return !1;
  for (let r = 0; r < e.length; r++) {
    let o = e[r],
      i = t[r];
    if ((n && ((o = n(o)), (i = n(i))), i !== o)) return !1;
  }
  return !0;
}
function ml(e) {
  return e.flat(Number.POSITIVE_INFINITY);
}
function Kr(e, t) {
  e.forEach((n) => (Array.isArray(n) ? Kr(n, t) : t(n)));
}
function ns(e, t, n) {
  t >= e.length ? e.push(n) : e.splice(t, 0, n);
}
function kn(e, t) {
  return t >= e.length - 1 ? e.pop() : e.splice(t, 1)[0];
}
function yl(e, t) {
  let n = [];
  for (let r = 0; r < e; r++) n.push(t);
  return n;
}
function vl(e, t, n, r) {
  let o = e.length;
  if (o == t) e.push(n, r);
  else if (o === 1) (e.push(r, e[0]), (e[0] = n));
  else {
    for (o--, e.push(e[o - 1], e[o]); o > t; ) {
      let i = o - 2;
      ((e[o] = e[i]), o--);
    }
    ((e[t] = n), (e[t + 1] = r));
  }
}
function On(e, t, n) {
  let r = zt(e, t);
  return (r >= 0 ? (e[r | 1] = n) : ((r = ~r), vl(e, r, t, n)), r);
}
function Jr(e, t) {
  let n = zt(e, t);
  if (n >= 0) return e[n | 1];
}
function zt(e, t) {
  return ng(e, t, 1);
}
function ng(e, t, n) {
  let r = 0,
    o = e.length >> n;
  for (; o !== r; ) {
    let i = r + ((o - r) >> 1),
      s = e[i << n];
    if (t === s) return i << n;
    s > t ? (o = i) : (r = i + 1);
  }
  return ~(o << n);
}
var me = {},
  Y = [],
  yt = new A(""),
  rs = new A("", -1),
  os = new A(""),
  Mn = class {
    get(t, n = dt) {
      if (n === dt) {
        let o = pl("", -201);
        throw ((o.name = "\u0275NotFound"), o);
      }
      return n;
    }
  };
function Xr(e) {
  return { ɵproviders: e };
}
function El(...e) {
  return { ɵproviders: is(!0, e), ɵfromNgModule: !0 };
}
function is(e, ...t) {
  let n = [],
    r = new Set(),
    o,
    i = (s) => {
      n.push(s);
    };
  return (
    Kr(t, (s) => {
      let a = s;
      Hr(a, i, [], r) && ((o ||= []), o.push(a));
    }),
    o !== void 0 && Il(o, i),
    n
  );
}
function Il(e, t) {
  for (let n = 0; n < e.length; n++) {
    let { ngModule: r, providers: o } = e[n];
    ss(o, (i) => {
      t(i, r);
    });
  }
}
function Hr(e, t, n, r) {
  if (((e = B(e)), !e)) return !1;
  let o = null,
    i = Li(e),
    s = !i && Me(e);
  if (!i && !s) {
    let c = e.ngModule;
    if (((i = Li(c)), i)) o = c;
    else return !1;
  } else {
    if (s && !s.standalone) return !1;
    o = e;
  }
  let a = r.has(o);
  if (s) {
    if (a) return !1;
    if ((r.add(o), s.dependencies)) {
      let c =
        typeof s.dependencies == "function" ? s.dependencies() : s.dependencies;
      for (let l of c) Hr(l, t, n, r);
    }
  } else if (i) {
    if (i.imports != null && !a) {
      r.add(o);
      let l;
      (Kr(i.imports, (u) => {
        Hr(u, t, n, r) && ((l ||= []), l.push(u));
      }),
        l !== void 0 && Il(l, t));
    }
    if (!a) {
      let l = pt(o) || (() => new o());
      (t({ provide: o, useFactory: l, deps: Y }, o),
        t({ provide: os, useValue: o, multi: !0 }, o),
        t({ provide: yt, useValue: () => _e(o), multi: !0 }, o));
    }
    let c = i.providers;
    if (c != null && !a) {
      let l = e;
      ss(c, (u) => {
        t(u, l);
      });
    }
  } else return !1;
  return o !== e && e.providers !== void 0;
}
function ss(e, t) {
  for (let n of e)
    (Qi(n) && (n = n.ɵproviders), Array.isArray(n) ? ss(n, t) : t(n));
}
var rg = x({ provide: String, useValue: x });
function Dl(e) {
  return e !== null && typeof e == "object" && rg in e;
}
function og(e) {
  return !!(e && e.useExisting);
}
function ig(e) {
  return !!(e && e.useFactory);
}
function ht(e) {
  return typeof e == "function";
}
function Cl(e) {
  return !!e.useClass;
}
var as = new A(""),
  jr = {},
  il = {},
  Pi;
function Qt() {
  return (Pi === void 0 && (Pi = new Mn()), Pi);
}
var ce = class {},
  gt = class extends ce {
    parent;
    source;
    scopes;
    records = new Map();
    _ngOnDestroyHooks = new Set();
    _onDestroyHooks = [];
    get destroyed() {
      return this._destroyed;
    }
    _destroyed = !1;
    injectorDefTypes;
    constructor(t, n, r, o) {
      (super(),
        (this.parent = n),
        (this.source = r),
        (this.scopes = o),
        Bi(t, (s) => this.processProvider(s)),
        this.records.set(rs, Wt(void 0, this)),
        o.has("environment") && this.records.set(ce, Wt(void 0, this)));
      let i = this.records.get(as);
      (i != null && typeof i.value == "string" && this.scopes.add(i.value),
        (this.injectorDefTypes = new Set(this.get(os, Y, { self: !0 }))));
    }
    retrieve(t, n) {
      let r = ft(n) || 0;
      try {
        return this.get(t, dt, r);
      } catch (o) {
        if (qt(o)) return o;
        throw o;
      }
    }
    destroy() {
      (wn(this), (this._destroyed = !0));
      let t = m(null);
      try {
        for (let r of this._ngOnDestroyHooks) r.ngOnDestroy();
        let n = this._onDestroyHooks;
        this._onDestroyHooks = [];
        for (let r of n) r();
      } finally {
        (this.records.clear(),
          this._ngOnDestroyHooks.clear(),
          this.injectorDefTypes.clear(),
          m(t));
      }
    }
    onDestroy(t) {
      return (
        wn(this),
        this._onDestroyHooks.push(t),
        () => this.removeOnDestroy(t)
      );
    }
    runInContext(t) {
      wn(this);
      let n = we(this),
        r = re(void 0),
        o;
      try {
        return t();
      } finally {
        (we(n), re(r));
      }
    }
    get(t, n = dt, r) {
      if ((wn(this), t.hasOwnProperty(ol))) return t[ol](this);
      let o = ft(r),
        i,
        s = we(this),
        a = re(void 0);
      try {
        if (!(o & 4)) {
          let l = this.records.get(t);
          if (l === void 0) {
            let u = ug(t) && Rn(t);
            (u && this.injectableDefInScope(u)
              ? (l = Wt(Hi(t), jr))
              : (l = null),
              this.records.set(t, l));
          }
          if (l != null) return this.hydrate(t, l, o);
        }
        let c = o & 2 ? Qt() : this.parent;
        return ((n = o & 8 && n === dt ? null : n), c.get(t, n));
      } catch (c) {
        let l = Yh(c);
        throw l === -200 || l === -201 ? new M(l, null) : c;
      } finally {
        (re(a), we(s));
      }
    }
    resolveInjectorInitializers() {
      let t = m(null),
        n = we(this),
        r = re(void 0),
        o;
      try {
        let i = this.get(yt, Y, { self: !0 });
        for (let s of i) s();
      } finally {
        (we(n), re(r), m(t));
      }
    }
    toString() {
      let t = [],
        n = this.records;
      for (let r of n.keys()) t.push(Le(r));
      return `R3Injector[${t.join(", ")}]`;
    }
    processProvider(t) {
      t = B(t);
      let n = ht(t) ? t : B(t && t.provide),
        r = ag(t);
      if (!ht(t) && t.multi === !0) {
        let o = this.records.get(n);
        (o ||
          ((o = Wt(void 0, jr, !0)),
          (o.factory = () => Vi(o.multi)),
          this.records.set(n, o)),
          (n = t),
          o.multi.push(t));
      }
      this.records.set(n, r);
    }
    hydrate(t, n, r) {
      let o = m(null);
      try {
        if (n.value === il) throw es(Le(t));
        return (
          n.value === jr && ((n.value = il), (n.value = n.factory(void 0, r))),
          typeof n.value == "object" &&
            n.value &&
            lg(n.value) &&
            this._ngOnDestroyHooks.add(n.value),
          n.value
        );
      } finally {
        m(o);
      }
    }
    injectableDefInScope(t) {
      if (!t.providedIn) return !1;
      let n = B(t.providedIn);
      return typeof n == "string"
        ? n === "any" || this.scopes.has(n)
        : this.injectorDefTypes.has(n);
    }
    removeOnDestroy(t) {
      let n = this._onDestroyHooks.indexOf(t);
      n !== -1 && this._onDestroyHooks.splice(n, 1);
    }
  };
function Hi(e) {
  let t = Rn(e),
    n = t !== null ? t.factory : pt(e);
  if (n !== null) return n;
  if (e instanceof A) throw new M(204, !1);
  if (e instanceof Function) return sg(e);
  throw new M(204, !1);
}
function sg(e) {
  if (e.length > 0) throw new M(204, !1);
  let n = zh(e);
  return n !== null ? () => n.factory(e) : () => new e();
}
function ag(e) {
  if (Dl(e)) return Wt(void 0, e.useValue);
  {
    let t = cs(e);
    return Wt(t, jr);
  }
}
function cs(e, t, n) {
  let r;
  if (ht(e)) {
    let o = B(e);
    return pt(o) || Hi(o);
  } else if (Dl(e)) r = () => B(e.useValue);
  else if (ig(e)) r = () => e.useFactory(...Vi(e.deps || []));
  else if (og(e))
    r = (o, i) => _e(B(e.useExisting), i !== void 0 && i & 8 ? 8 : void 0);
  else {
    let o = B(e && (e.useClass || e.provide));
    if (cg(e)) r = () => new o(...Vi(e.deps));
    else return pt(o) || Hi(o);
  }
  return r;
}
function wn(e) {
  if (e.destroyed) throw new M(205, !1);
}
function Wt(e, t, n = !1) {
  return { factory: e, value: t, multi: n ? [] : void 0 };
}
function cg(e) {
  return !!e.deps;
}
function lg(e) {
  return (
    e !== null && typeof e == "object" && typeof e.ngOnDestroy == "function"
  );
}
function ug(e) {
  return (
    typeof e == "function" ||
    (typeof e == "object" && e.ngMetadataName === "InjectionToken")
  );
}
function Bi(e, t) {
  for (let n of e)
    Array.isArray(n) ? Bi(n, t) : n && Qi(n) ? Bi(n.ɵproviders, t) : t(n);
}
function eo(e, t) {
  let n;
  e instanceof gt ? (wn(e), (n = e)) : (n = new ji(e));
  let r,
    o = we(n),
    i = re(void 0);
  try {
    return t();
  } finally {
    (we(o), re(i));
  }
}
function bl() {
  return hl() !== void 0 || Fr() != null;
}
var ye = 0,
  y = 1,
  D = 2,
  $ = 3,
  le = 4,
  K = 5,
  vt = 6,
  Zt = 7,
  j = 8,
  je = 9,
  Ne = 10,
  O = 11,
  Yt = 12,
  ls = 13,
  Et = 14,
  J = 15,
  Ze = 16,
  It = 17,
  Se = 18,
  Ve = 19,
  us = 20,
  Pe = 21,
  to = 22,
  Ge = 23,
  oe = 24,
  Dt = 25,
  Ct = 26,
  L = 27,
  Tl = 1,
  ds = 6,
  Ye = 7,
  Pn = 8,
  bt = 9,
  F = 10;
function xe(e) {
  return Array.isArray(e) && typeof e[Tl] == "object";
}
function ve(e) {
  return Array.isArray(e) && e[Tl] === !0;
}
function fs(e) {
  return (e.flags & 4) !== 0;
}
function He(e) {
  return e.componentOffset > -1;
}
function Kt(e) {
  return (e.flags & 1) === 1;
}
function Ee(e) {
  return !!e.template;
}
function Jt(e) {
  return (e[D] & 512) !== 0;
}
function Tt(e) {
  return (e[D] & 256) === 256;
}
var ps = "svg",
  wl = "math";
function ue(e) {
  for (; Array.isArray(e); ) e = e[ye];
  return e;
}
function hs(e, t) {
  return ue(t[e]);
}
function de(e, t) {
  return ue(t[e.index]);
}
function Ln(e, t) {
  return e.data[t];
}
function _l(e, t) {
  return e[t];
}
function ie(e, t) {
  let n = t[e];
  return xe(n) ? n : n[ye];
}
function Ml(e) {
  return (e[D] & 4) === 4;
}
function no(e) {
  return (e[D] & 128) === 128;
}
function Nl(e) {
  return ve(e[$]);
}
function se(e, t) {
  return t == null ? null : e[t];
}
function gs(e) {
  e[It] = 0;
}
function ms(e) {
  e[D] & 1024 || ((e[D] |= 1024), no(e) && wt(e));
}
function Sl(e, t) {
  for (; e > 0; ) ((t = t[Et]), e--);
  return t;
}
function Fn(e) {
  return !!(e[D] & 9216 || e[oe]?.dirty);
}
function ro(e) {
  (e[Ne].changeDetectionScheduler?.notify(8),
    e[D] & 64 && (e[D] |= 1024),
    Fn(e) && wt(e));
}
function wt(e) {
  e[Ne].changeDetectionScheduler?.notify(0);
  let t = ze(e);
  for (; t !== null && !(t[D] & 8192 || ((t[D] |= 8192), !no(t))); ) t = ze(t);
}
function ys(e, t) {
  if (Tt(e)) throw new M(911, !1);
  (e[Pe] === null && (e[Pe] = []), e[Pe].push(t));
}
function xl(e, t) {
  if (e[Pe] === null) return;
  let n = e[Pe].indexOf(t);
  n !== -1 && e[Pe].splice(n, 1);
}
function ze(e) {
  let t = e[$];
  return ve(t) ? t[$] : t;
}
function vs(e) {
  return (e[Zt] ??= []);
}
function Es(e) {
  return (e.cleanup ??= []);
}
function Al(e, t, n, r) {
  let o = vs(t);
  (o.push(n), e.firstCreatePass && Es(e).push(r, o.length - 1));
}
var b = { lFrame: Wl(null), bindingsEnabled: !0, skipHydrationRootTNode: null };
var $i = !1;
function Rl() {
  return b.lFrame.elementDepthCount;
}
function kl() {
  b.lFrame.elementDepthCount++;
}
function Is() {
  b.lFrame.elementDepthCount--;
}
function oo() {
  return b.bindingsEnabled;
}
function Ds() {
  return b.skipHydrationRootTNode !== null;
}
function Cs(e) {
  return b.skipHydrationRootTNode === e;
}
function bs() {
  b.skipHydrationRootTNode = null;
}
function v() {
  return b.lFrame.lView;
}
function P() {
  return b.lFrame.tView;
}
function Ol(e) {
  return ((b.lFrame.contextLView = e), e[j]);
}
function Pl(e) {
  return ((b.lFrame.contextLView = null), e);
}
function V() {
  let e = Ts();
  for (; e !== null && e.type === 64; ) e = e.parent;
  return e;
}
function Ts() {
  return b.lFrame.currentTNode;
}
function Ll() {
  let e = b.lFrame,
    t = e.currentTNode;
  return e.isParent ? t : t.parent;
}
function Xt(e, t) {
  let n = b.lFrame;
  ((n.currentTNode = e), (n.isParent = t));
}
function ws() {
  return b.lFrame.isParent;
}
function _s() {
  b.lFrame.isParent = !1;
}
function Fl() {
  return b.lFrame.contextLView;
}
function Ms() {
  return $i;
}
function Nn(e) {
  let t = $i;
  return (($i = e), t);
}
function Ns() {
  let e = b.lFrame,
    t = e.bindingRootIndex;
  return (t === -1 && (t = e.bindingRootIndex = e.tView.bindingStartIndex), t);
}
function jl() {
  return b.lFrame.bindingIndex;
}
function Vl(e) {
  return (b.lFrame.bindingIndex = e);
}
function Ae() {
  return b.lFrame.bindingIndex++;
}
function io(e) {
  let t = b.lFrame,
    n = t.bindingIndex;
  return ((t.bindingIndex = t.bindingIndex + e), n);
}
function Hl() {
  return b.lFrame.inI18n;
}
function Bl(e, t) {
  let n = b.lFrame;
  ((n.bindingIndex = n.bindingRootIndex = e), so(t));
}
function $l() {
  return b.lFrame.currentDirectiveIndex;
}
function so(e) {
  b.lFrame.currentDirectiveIndex = e;
}
function Ul(e) {
  let t = b.lFrame.currentDirectiveIndex;
  return t === -1 ? null : e[t];
}
function ao() {
  return b.lFrame.currentQueryIndex;
}
function jn(e) {
  b.lFrame.currentQueryIndex = e;
}
function dg(e) {
  let t = e[y];
  return t.type === 2 ? t.declTNode : t.type === 1 ? e[K] : null;
}
function Ss(e, t, n) {
  if (n & 4) {
    let o = t,
      i = e;
    for (; (o = o.parent), o === null && !(n & 1); )
      if (((o = dg(i)), o === null || ((i = i[Et]), o.type & 10))) break;
    if (o === null) return !1;
    ((t = o), (e = i));
  }
  let r = (b.lFrame = ql());
  return ((r.currentTNode = t), (r.lView = e), !0);
}
function co(e) {
  let t = ql(),
    n = e[y];
  ((b.lFrame = t),
    (t.currentTNode = n.firstChild),
    (t.lView = e),
    (t.tView = n),
    (t.contextLView = e),
    (t.bindingIndex = n.bindingStartIndex),
    (t.inI18n = !1));
}
function ql() {
  let e = b.lFrame,
    t = e === null ? null : e.child;
  return t === null ? Wl(e) : t;
}
function Wl(e) {
  let t = {
    currentTNode: null,
    isParent: !0,
    lView: null,
    tView: null,
    selectedIndex: -1,
    contextLView: null,
    elementDepthCount: 0,
    currentNamespace: null,
    currentDirectiveIndex: -1,
    bindingRootIndex: -1,
    bindingIndex: -1,
    currentQueryIndex: 0,
    parent: e,
    child: null,
    inI18n: !1,
  };
  return (e !== null && (e.child = t), t);
}
function Gl() {
  let e = b.lFrame;
  return ((b.lFrame = e.parent), (e.currentTNode = null), (e.lView = null), e);
}
var xs = Gl;
function lo() {
  let e = Gl();
  ((e.isParent = !0),
    (e.tView = null),
    (e.selectedIndex = -1),
    (e.contextLView = null),
    (e.elementDepthCount = 0),
    (e.currentDirectiveIndex = -1),
    (e.currentNamespace = null),
    (e.bindingRootIndex = -1),
    (e.bindingIndex = -1),
    (e.currentQueryIndex = 0));
}
function zl(e) {
  return (b.lFrame.contextLView = Sl(e, b.lFrame.contextLView))[j];
}
function Be() {
  return b.lFrame.selectedIndex;
}
function Ke(e) {
  b.lFrame.selectedIndex = e;
}
function Je() {
  let e = b.lFrame;
  return Ln(e.tView, e.selectedIndex);
}
function Ql() {
  b.lFrame.currentNamespace = ps;
}
function Zl() {
  fg();
}
function fg() {
  b.lFrame.currentNamespace = null;
}
function Yl() {
  return b.lFrame.currentNamespace;
}
var Kl = !0;
function uo() {
  return Kl;
}
function Vn(e) {
  Kl = e;
}
function Ui(e, t = null, n = null, r) {
  let o = As(e, t, n, r);
  return (o.resolveInjectorInitializers(), o);
}
function As(e, t = null, n = null, r, o = new Set()) {
  let i = [n || Y, El(e)];
  return (
    (r = r || (typeof e == "object" ? void 0 : Le(e))),
    new gt(i, t || Qt(), r || null, o)
  );
}
var he = class e {
    static THROW_IF_NOT_FOUND = dt;
    static NULL = new Mn();
    static create(t, n) {
      if (Array.isArray(t)) return Ui({ name: "" }, n, t, "");
      {
        let r = t.name ?? "";
        return Ui({ name: r }, t.parent, t.providers, r);
      }
    }
    static ɵprov = W({ token: e, providedIn: "any", factory: () => _e(rs) });
    static __NG_ELEMENT_ID__ = -1;
  },
  Rs = new A(""),
  $e = (() => {
    class e {
      static __NG_ELEMENT_ID__ = pg;
      static __NG_ENV_ID__ = (n) => n;
    }
    return e;
  })(),
  Br = class extends $e {
    _lView;
    constructor(t) {
      (super(), (this._lView = t));
    }
    get destroyed() {
      return Tt(this._lView);
    }
    onDestroy(t) {
      let n = this._lView;
      return (ys(n, t), () => xl(n, t));
    }
  };
function pg() {
  return new Br(v());
}
var ks = !1,
  Jl = new A(""),
  Xe = (() => {
    class e {
      taskId = 0;
      pendingTasks = new Set();
      destroyed = !1;
      pendingTask = new En(!1);
      debugTaskTracker = I(Jl, { optional: !0 });
      get hasPendingTasks() {
        return this.destroyed ? !1 : this.pendingTask.value;
      }
      get hasPendingTasksObservable() {
        return this.destroyed
          ? new _((n) => {
              (n.next(!1), n.complete());
            })
          : this.pendingTask;
      }
      add() {
        !this.hasPendingTasks && !this.destroyed && this.pendingTask.next(!0);
        let n = this.taskId++;
        return (this.pendingTasks.add(n), this.debugTaskTracker?.add(n), n);
      }
      has(n) {
        return this.pendingTasks.has(n);
      }
      remove(n) {
        (this.pendingTasks.delete(n),
          this.debugTaskTracker?.remove(n),
          this.pendingTasks.size === 0 &&
            this.hasPendingTasks &&
            this.pendingTask.next(!1));
      }
      ngOnDestroy() {
        (this.pendingTasks.clear(),
          this.hasPendingTasks && this.pendingTask.next(!1),
          (this.destroyed = !0),
          this.pendingTask.unsubscribe());
      }
      static ɵprov = W({
        token: e,
        providedIn: "root",
        factory: () => new e(),
      });
    }
    return e;
  })(),
  qi = class extends ne {
    __isAsync;
    destroyRef = void 0;
    pendingTasks = void 0;
    constructor(t = !1) {
      (super(),
        (this.__isAsync = t),
        bl() &&
          ((this.destroyRef = I($e, { optional: !0 }) ?? void 0),
          (this.pendingTasks = I(Xe, { optional: !0 }) ?? void 0)));
    }
    emit(t) {
      let n = m(null);
      try {
        super.next(t);
      } finally {
        m(n);
      }
    }
    subscribe(t, n, r) {
      let o = t,
        i = n || (() => null),
        s = r;
      if (t && typeof t == "object") {
        let c = t;
        ((o = c.next?.bind(c)),
          (i = c.error?.bind(c)),
          (s = c.complete?.bind(c)));
      }
      this.__isAsync &&
        ((i = this.wrapInTimeout(i)),
        o && (o = this.wrapInTimeout(o)),
        s && (s = this.wrapInTimeout(s)));
      let a = super.subscribe({ next: o, error: i, complete: s });
      return (t instanceof H && t.add(a), a);
    }
    wrapInTimeout(t) {
      return (n) => {
        let r = this.pendingTasks?.add();
        setTimeout(() => {
          try {
            t(n);
          } finally {
            r !== void 0 && this.pendingTasks?.remove(r);
          }
        });
      };
    }
  },
  Oe = qi;
function $r(...e) {}
function Os(e) {
  let t, n;
  function r() {
    e = $r;
    try {
      (n !== void 0 &&
        typeof cancelAnimationFrame == "function" &&
        cancelAnimationFrame(n),
        t !== void 0 && clearTimeout(t));
    } catch {}
  }
  return (
    (t = setTimeout(() => {
      (e(), r());
    })),
    typeof requestAnimationFrame == "function" &&
      (n = requestAnimationFrame(() => {
        (e(), r());
      })),
    () => r()
  );
}
function Xl(e) {
  return (
    queueMicrotask(() => e()),
    () => {
      e = $r;
    }
  );
}
var Ps = "isAngularZone",
  Sn = Ps + "_ID",
  hg = 0,
  Q = class e {
    hasPendingMacrotasks = !1;
    hasPendingMicrotasks = !1;
    isStable = !0;
    onUnstable = new Oe(!1);
    onMicrotaskEmpty = new Oe(!1);
    onStable = new Oe(!1);
    onError = new Oe(!1);
    constructor(t) {
      let {
        enableLongStackTrace: n = !1,
        shouldCoalesceEventChangeDetection: r = !1,
        shouldCoalesceRunChangeDetection: o = !1,
        scheduleInRootZone: i = ks,
      } = t;
      if (typeof Zone > "u") throw new M(908, !1);
      Zone.assertZonePatched();
      let s = this;
      ((s._nesting = 0),
        (s._outer = s._inner = Zone.current),
        Zone.TaskTrackingZoneSpec &&
          (s._inner = s._inner.fork(new Zone.TaskTrackingZoneSpec())),
        n &&
          Zone.longStackTraceZoneSpec &&
          (s._inner = s._inner.fork(Zone.longStackTraceZoneSpec)),
        (s.shouldCoalesceEventChangeDetection = !o && r),
        (s.shouldCoalesceRunChangeDetection = o),
        (s.callbackScheduled = !1),
        (s.scheduleInRootZone = i),
        yg(s));
    }
    static isInAngularZone() {
      return typeof Zone < "u" && Zone.current.get(Ps) === !0;
    }
    static assertInAngularZone() {
      if (!e.isInAngularZone()) throw new M(909, !1);
    }
    static assertNotInAngularZone() {
      if (e.isInAngularZone()) throw new M(909, !1);
    }
    run(t, n, r) {
      return this._inner.run(t, n, r);
    }
    runTask(t, n, r, o) {
      let i = this._inner,
        s = i.scheduleEventTask("NgZoneEvent: " + o, t, gg, $r, $r);
      try {
        return i.runTask(s, n, r);
      } finally {
        i.cancelTask(s);
      }
    }
    runGuarded(t, n, r) {
      return this._inner.runGuarded(t, n, r);
    }
    runOutsideAngular(t) {
      return this._outer.run(t);
    }
  },
  gg = {};
function Ls(e) {
  if (e._nesting == 0 && !e.hasPendingMicrotasks && !e.isStable)
    try {
      (e._nesting++, e.onMicrotaskEmpty.emit(null));
    } finally {
      if ((e._nesting--, !e.hasPendingMicrotasks))
        try {
          e.runOutsideAngular(() => e.onStable.emit(null));
        } finally {
          e.isStable = !0;
        }
    }
}
function mg(e) {
  if (e.isCheckStableRunning || e.callbackScheduled) return;
  e.callbackScheduled = !0;
  function t() {
    Os(() => {
      ((e.callbackScheduled = !1),
        Wi(e),
        (e.isCheckStableRunning = !0),
        Ls(e),
        (e.isCheckStableRunning = !1));
    });
  }
  (e.scheduleInRootZone
    ? Zone.root.run(() => {
        t();
      })
    : e._outer.run(() => {
        t();
      }),
    Wi(e));
}
function yg(e) {
  let t = () => {
      mg(e);
    },
    n = hg++;
  e._inner = e._inner.fork({
    name: "angular",
    properties: { [Ps]: !0, [Sn]: n, [Sn + n]: !0 },
    onInvokeTask: (r, o, i, s, a, c) => {
      if (vg(c)) return r.invokeTask(i, s, a, c);
      try {
        return (sl(e), r.invokeTask(i, s, a, c));
      } finally {
        (((e.shouldCoalesceEventChangeDetection && s.type === "eventTask") ||
          e.shouldCoalesceRunChangeDetection) &&
          t(),
          al(e));
      }
    },
    onInvoke: (r, o, i, s, a, c, l) => {
      try {
        return (sl(e), r.invoke(i, s, a, c, l));
      } finally {
        (e.shouldCoalesceRunChangeDetection &&
          !e.callbackScheduled &&
          !Eg(c) &&
          t(),
          al(e));
      }
    },
    onHasTask: (r, o, i, s) => {
      (r.hasTask(i, s),
        o === i &&
          (s.change == "microTask"
            ? ((e._hasPendingMicrotasks = s.microTask), Wi(e), Ls(e))
            : s.change == "macroTask" &&
              (e.hasPendingMacrotasks = s.macroTask)));
    },
    onHandleError: (r, o, i, s) => (
      r.handleError(i, s),
      e.runOutsideAngular(() => e.onError.emit(s)),
      !1
    ),
  });
}
function Wi(e) {
  e._hasPendingMicrotasks ||
  ((e.shouldCoalesceEventChangeDetection ||
    e.shouldCoalesceRunChangeDetection) &&
    e.callbackScheduled === !0)
    ? (e.hasPendingMicrotasks = !0)
    : (e.hasPendingMicrotasks = !1);
}
function sl(e) {
  (e._nesting++, e.isStable && ((e.isStable = !1), e.onUnstable.emit(null)));
}
function al(e) {
  (e._nesting--, Ls(e));
}
var xn = class {
  hasPendingMicrotasks = !1;
  hasPendingMacrotasks = !1;
  isStable = !0;
  onUnstable = new Oe();
  onMicrotaskEmpty = new Oe();
  onStable = new Oe();
  onError = new Oe();
  run(t, n, r) {
    return t.apply(n, r);
  }
  runGuarded(t, n, r) {
    return t.apply(n, r);
  }
  runOutsideAngular(t) {
    return t();
  }
  runTask(t, n, r, o) {
    return t.apply(n, r);
  }
};
function vg(e) {
  return eu(e, "__ignore_ng_zone__");
}
function Eg(e) {
  return eu(e, "__scheduler_tick__");
}
function eu(e, t) {
  return !Array.isArray(e) || e.length !== 1 ? !1 : e[0]?.data?.[t] === !0;
}
var Fe = class {
    _console = console;
    handleError(t) {
      this._console.error("ERROR", t);
    }
  },
  et = new A("", {
    factory: () => {
      let e = I(Q),
        t = I(ce),
        n;
      return (r) => {
        e.runOutsideAngular(() => {
          t.destroyed && !n
            ? setTimeout(() => {
                throw r;
              })
            : ((n ??= t.get(Fe)), n.handleError(r));
        });
      };
    },
  }),
  tu = {
    provide: yt,
    useValue: () => {
      let e = I(Fe, { optional: !0 });
    },
    multi: !0,
  };
function fo(e, t) {
  let [n, r, o] = yi(e, t?.equal),
    i = n,
    s = i[q];
  return ((i.set = r), (i.update = o), (i.asReadonly = Fs.bind(i)), i);
}
function Fs() {
  let e = this[q];
  if (e.readonlyFn === void 0) {
    let t = () => this();
    ((t[q] = e), (e.readonlyFn = t));
  }
  return e.readonlyFn;
}
var en = (() => {
  class e {
    view;
    node;
    constructor(n, r) {
      ((this.view = n), (this.node = r));
    }
    static __NG_ELEMENT_ID__ = Ig;
  }
  return e;
})();
function Ig() {
  return new en(v(), V());
}
var ge = class {},
  tn = new A("", { factory: () => !0 });
var po = new A(""),
  js = (() => {
    class e {
      internalPendingTasks = I(Xe);
      scheduler = I(ge);
      errorHandler = I(et);
      add() {
        let n = this.internalPendingTasks.add();
        return () => {
          this.internalPendingTasks.has(n) &&
            (this.scheduler.notify(11), this.internalPendingTasks.remove(n));
        };
      }
      run(n) {
        let r = this.add();
        n().catch(this.errorHandler).finally(r);
      }
      static ɵprov = W({
        token: e,
        providedIn: "root",
        factory: () => new e(),
      });
    }
    return e;
  })(),
  ho = (() => {
    class e {
      static ɵprov = W({
        token: e,
        providedIn: "root",
        factory: () => new Gi(),
      });
    }
    return e;
  })(),
  Gi = class {
    dirtyEffectCount = 0;
    queues = new Map();
    add(t) {
      (this.enqueue(t), this.schedule(t));
    }
    schedule(t) {
      t.dirty && this.dirtyEffectCount++;
    }
    remove(t) {
      let n = t.zone,
        r = this.queues.get(n);
      r.has(t) && (r.delete(t), t.dirty && this.dirtyEffectCount--);
    }
    enqueue(t) {
      let n = t.zone;
      this.queues.has(n) || this.queues.set(n, new Set());
      let r = this.queues.get(n);
      r.has(t) || r.add(t);
    }
    flush() {
      for (; this.dirtyEffectCount > 0; ) {
        let t = !1;
        for (let [n, r] of this.queues)
          n === null
            ? (t ||= this.flushQueue(r))
            : (t ||= n.run(() => this.flushQueue(r)));
        t || (this.dirtyEffectCount = 0);
      }
    }
    flushQueue(t) {
      let n = !1;
      for (let r of t) r.dirty && (this.dirtyEffectCount--, (n = !0), r.run());
      return n;
    }
  },
  Ur = class {
    [q];
    constructor(t) {
      this[q] = t;
    }
    destroy() {
      this[q].destroy();
    }
  };
function nu(e, t) {
  let n = t?.injector ?? I(he),
    r = t?.manualCleanup !== !0 ? n.get($e) : null,
    o,
    i = n.get(en, null, { optional: !0 }),
    s = n.get(ge);
  return (
    i !== null
      ? ((o = bg(i.view, s, e)),
        r instanceof Br && r._lView === i.view && (r = null))
      : (o = Tg(e, n.get(ho), s)),
    (o.injector = n),
    r !== null && (o.onDestroyFns = [r.onDestroy(() => o.destroy())]),
    new Ur(o)
  );
}
var ru = z(G({}, Ei), {
    cleanupFns: void 0,
    zone: null,
    onDestroyFns: null,
    run() {
      let e = Nn(!1);
      try {
        Ii(this);
      } finally {
        Nn(e);
      }
    },
    cleanup() {
      if (!this.cleanupFns?.length) return;
      let e = m(null);
      try {
        for (; this.cleanupFns.length; ) this.cleanupFns.pop()();
      } finally {
        ((this.cleanupFns = []), m(e));
      }
    },
  }),
  Dg = z(G({}, ru), {
    consumerMarkedDirty() {
      (this.scheduler.schedule(this), this.notifier.notify(12));
    },
    destroy() {
      if ((We(this), this.onDestroyFns !== null))
        for (let e of this.onDestroyFns) e();
      (this.cleanup(), this.scheduler.remove(this));
    },
  }),
  Cg = z(G({}, ru), {
    consumerMarkedDirty() {
      ((this.view[D] |= 8192), wt(this.view), this.notifier.notify(13));
    },
    destroy() {
      if ((We(this), this.onDestroyFns !== null))
        for (let e of this.onDestroyFns) e();
      (this.cleanup(), this.view[Ge]?.delete(this));
    },
  });
function bg(e, t, n) {
  let r = Object.create(Cg);
  return (
    (r.view = e),
    (r.zone = typeof Zone < "u" ? Zone.current : null),
    (r.notifier = t),
    (r.fn = ou(r, n)),
    (e[Ge] ??= new Set()),
    e[Ge].add(r),
    r.consumerMarkedDirty(r),
    r
  );
}
function Tg(e, t, n) {
  let r = Object.create(Dg);
  return (
    (r.fn = ou(r, e)),
    (r.scheduler = t),
    (r.notifier = n),
    (r.zone = typeof Zone < "u" ? Zone.current : null),
    r.scheduler.add(r),
    r.notifier.notify(12),
    r
  );
}
function ou(e, t) {
  return () => {
    t((n) => (e.cleanupFns ??= []).push(n));
  };
}
function Vs(e) {
  return vi(e);
}
function Xn(e) {
  return { toString: e }.toString();
}
function kg(e) {
  return typeof e == "function";
}
function Uu(e, t, n, r) {
  t !== null ? t.applyValueToInputSignal(t, r) : (e[n] = r);
}
var To = class {
    previousValue;
    currentValue;
    firstChange;
    constructor(t, n, r) {
      ((this.previousValue = t),
        (this.currentValue = n),
        (this.firstChange = r));
    }
    isFirstChange() {
      return this.firstChange;
    }
  },
  Og = (() => {
    let e = () => qu;
    return ((e.ngInherit = !0), e);
  })();
function qu(e) {
  return (e.type.prototype.ngOnChanges && (e.setInput = Lg), Pg);
}
function Pg() {
  let e = Gu(this),
    t = e?.current;
  if (t) {
    let n = e.previous;
    if (n === me) e.previous = t;
    else for (let r in t) n[r] = t[r];
    ((e.current = null), this.ngOnChanges(t));
  }
}
function Lg(e, t, n, r, o) {
  let i = this.declaredInputs[r],
    s = Gu(e) || Fg(e, { previous: me, current: null }),
    a = s.current || (s.current = {}),
    c = s.previous,
    l = c[i];
  ((a[i] = new To(l && l.currentValue, n, c === me)), Uu(e, t, o, n));
}
var Wu = "__ngSimpleChanges__";
function Gu(e) {
  return e[Wu] || null;
}
function Fg(e, t) {
  return (e[Wu] = t);
}
var iu = [];
var R = function (e, t = null, n) {
    for (let r = 0; r < iu.length; r++) {
      let o = iu[r];
      o(e, t, n);
    }
  },
  S = (function (e) {
    return (
      (e[(e.TemplateCreateStart = 0)] = "TemplateCreateStart"),
      (e[(e.TemplateCreateEnd = 1)] = "TemplateCreateEnd"),
      (e[(e.TemplateUpdateStart = 2)] = "TemplateUpdateStart"),
      (e[(e.TemplateUpdateEnd = 3)] = "TemplateUpdateEnd"),
      (e[(e.LifecycleHookStart = 4)] = "LifecycleHookStart"),
      (e[(e.LifecycleHookEnd = 5)] = "LifecycleHookEnd"),
      (e[(e.OutputStart = 6)] = "OutputStart"),
      (e[(e.OutputEnd = 7)] = "OutputEnd"),
      (e[(e.BootstrapApplicationStart = 8)] = "BootstrapApplicationStart"),
      (e[(e.BootstrapApplicationEnd = 9)] = "BootstrapApplicationEnd"),
      (e[(e.BootstrapComponentStart = 10)] = "BootstrapComponentStart"),
      (e[(e.BootstrapComponentEnd = 11)] = "BootstrapComponentEnd"),
      (e[(e.ChangeDetectionStart = 12)] = "ChangeDetectionStart"),
      (e[(e.ChangeDetectionEnd = 13)] = "ChangeDetectionEnd"),
      (e[(e.ChangeDetectionSyncStart = 14)] = "ChangeDetectionSyncStart"),
      (e[(e.ChangeDetectionSyncEnd = 15)] = "ChangeDetectionSyncEnd"),
      (e[(e.AfterRenderHooksStart = 16)] = "AfterRenderHooksStart"),
      (e[(e.AfterRenderHooksEnd = 17)] = "AfterRenderHooksEnd"),
      (e[(e.ComponentStart = 18)] = "ComponentStart"),
      (e[(e.ComponentEnd = 19)] = "ComponentEnd"),
      (e[(e.DeferBlockStateStart = 20)] = "DeferBlockStateStart"),
      (e[(e.DeferBlockStateEnd = 21)] = "DeferBlockStateEnd"),
      (e[(e.DynamicComponentStart = 22)] = "DynamicComponentStart"),
      (e[(e.DynamicComponentEnd = 23)] = "DynamicComponentEnd"),
      (e[(e.HostBindingsUpdateStart = 24)] = "HostBindingsUpdateStart"),
      (e[(e.HostBindingsUpdateEnd = 25)] = "HostBindingsUpdateEnd"),
      e
    );
  })(S || {});
function jg(e, t, n) {
  let { ngOnChanges: r, ngOnInit: o, ngDoCheck: i } = t.type.prototype;
  if (r) {
    let s = qu(t);
    ((n.preOrderHooks ??= []).push(e, s),
      (n.preOrderCheckHooks ??= []).push(e, s));
  }
  (o && (n.preOrderHooks ??= []).push(0 - e, o),
    i &&
      ((n.preOrderHooks ??= []).push(e, i),
      (n.preOrderCheckHooks ??= []).push(e, i)));
}
function zu(e, t) {
  for (let n = t.directiveStart, r = t.directiveEnd; n < r; n++) {
    let i = e.data[n].type.prototype,
      {
        ngAfterContentInit: s,
        ngAfterContentChecked: a,
        ngAfterViewInit: c,
        ngAfterViewChecked: l,
        ngOnDestroy: u,
      } = i;
    (s && (e.contentHooks ??= []).push(-n, s),
      a &&
        ((e.contentHooks ??= []).push(n, a),
        (e.contentCheckHooks ??= []).push(n, a)),
      c && (e.viewHooks ??= []).push(-n, c),
      l &&
        ((e.viewHooks ??= []).push(n, l), (e.viewCheckHooks ??= []).push(n, l)),
      u != null && (e.destroyHooks ??= []).push(n, u));
  }
}
function Eo(e, t, n) {
  Qu(e, t, 3, n);
}
function Io(e, t, n, r) {
  (e[D] & 3) === n && Qu(e, t, n, r);
}
function Hs(e, t) {
  let n = e[D];
  (n & 3) === t && ((n &= 16383), (n += 1), (e[D] = n));
}
function Qu(e, t, n, r) {
  let o = r !== void 0 ? e[It] & 65535 : 0,
    i = r ?? -1,
    s = t.length - 1,
    a = 0;
  for (let c = o; c < s; c++)
    if (typeof t[c + 1] == "number") {
      if (((a = t[c]), r != null && a >= r)) break;
    } else
      (t[c] < 0 && (e[It] += 65536),
        (a < i || i == -1) &&
          (Vg(e, n, t, c), (e[It] = (e[It] & 4294901760) + c + 2)),
        c++);
}
function su(e, t) {
  R(S.LifecycleHookStart, e, t);
  let n = m(null);
  try {
    t.call(e);
  } finally {
    (m(n), R(S.LifecycleHookEnd, e, t));
  }
}
function Vg(e, t, n, r) {
  let o = n[r] < 0,
    i = n[r + 1],
    s = o ? -n[r] : n[r],
    a = e[s];
  o
    ? e[D] >> 14 < e[It] >> 16 &&
      (e[D] & 3) === t &&
      ((e[D] += 16384), su(a, i))
    : su(a, i);
}
var rn = -1,
  Mt = class {
    factory;
    name;
    injectImpl;
    resolving = !1;
    canSeeViewProviders;
    multi;
    componentProviders;
    index;
    providerFactory;
    constructor(t, n, r, o) {
      ((this.factory = t),
        (this.name = o),
        (this.canSeeViewProviders = n),
        (this.injectImpl = r));
    }
  };
function Hg(e) {
  return (e.flags & 8) !== 0;
}
function Bg(e) {
  return (e.flags & 16) !== 0;
}
function $g(e, t, n) {
  let r = 0;
  for (; r < n.length; ) {
    let o = n[r];
    if (typeof o == "number") {
      if (o !== 0) break;
      r++;
      let i = n[r++],
        s = n[r++],
        a = n[r++];
      e.setAttribute(t, s, a, i);
    } else {
      let i = o,
        s = n[++r];
      (Ug(i) ? e.setProperty(t, i, s) : e.setAttribute(t, i, s), r++);
    }
  }
  return r;
}
function Zu(e) {
  return e === 3 || e === 4 || e === 6;
}
function Ug(e) {
  return e.charCodeAt(0) === 64;
}
function on(e, t) {
  if (!(t === null || t.length === 0))
    if (e === null || e.length === 0) e = t.slice();
    else {
      let n = -1;
      for (let r = 0; r < t.length; r++) {
        let o = t[r];
        typeof o == "number"
          ? (n = o)
          : n === 0 ||
            (n === -1 || n === 2
              ? au(e, n, o, null, t[++r])
              : au(e, n, o, null, null));
      }
    }
  return e;
}
function au(e, t, n, r, o) {
  let i = 0,
    s = e.length;
  if (t === -1) s = -1;
  else
    for (; i < e.length; ) {
      let a = e[i++];
      if (typeof a == "number") {
        if (a === t) {
          s = -1;
          break;
        } else if (a > t) {
          s = i - 1;
          break;
        }
      }
    }
  for (; i < e.length; ) {
    let a = e[i];
    if (typeof a == "number") break;
    if (a === n) {
      o !== null && (e[i + 1] = o);
      return;
    }
    (i++, o !== null && i++);
  }
  (s !== -1 && (e.splice(s, 0, t), (i = s + 1)),
    e.splice(i++, 0, n),
    o !== null && e.splice(i++, 0, o));
}
function Yu(e) {
  return e !== rn;
}
function wo(e) {
  return e & 32767;
}
function qg(e) {
  return e >> 16;
}
function _o(e, t) {
  let n = qg(e),
    r = t;
  for (; n > 0; ) ((r = r[Et]), n--);
  return r;
}
var Ys = !0;
function cu(e) {
  let t = Ys;
  return ((Ys = e), t);
}
var Wg = 256,
  Ku = Wg - 1,
  Ju = 5,
  Gg = 0,
  Re = {};
function zg(e, t, n) {
  let r;
  (typeof n == "string"
    ? (r = n.charCodeAt(0) || 0)
    : n.hasOwnProperty(mt) && (r = n[mt]),
    r == null && (r = n[mt] = Gg++));
  let o = r & Ku,
    i = 1 << o;
  t.data[e + (o >> Ju)] |= i;
}
function Mo(e, t) {
  let n = Xu(e, t);
  if (n !== -1) return n;
  let r = t[y];
  r.firstCreatePass &&
    ((e.injectorIndex = t.length),
    Bs(r.data, e),
    Bs(t, null),
    Bs(r.blueprint, null));
  let o = xa(e, t),
    i = e.injectorIndex;
  if (Yu(o)) {
    let s = wo(o),
      a = _o(o, t),
      c = a[y].data;
    for (let l = 0; l < 8; l++) t[i + l] = a[s + l] | c[s + l];
  }
  return ((t[i + 8] = o), i);
}
function Bs(e, t) {
  e.push(0, 0, 0, 0, 0, 0, 0, 0, t);
}
function Xu(e, t) {
  return e.injectorIndex === -1 ||
    (e.parent && e.parent.injectorIndex === e.injectorIndex) ||
    t[e.injectorIndex + 8] === null
    ? -1
    : e.injectorIndex;
}
function xa(e, t) {
  if (e.parent && e.parent.injectorIndex !== -1) return e.parent.injectorIndex;
  let n = 0,
    r = null,
    o = t;
  for (; o !== null; ) {
    if (((r = od(o)), r === null)) return rn;
    if ((n++, (o = o[Et]), r.injectorIndex !== -1))
      return r.injectorIndex | (n << 16);
  }
  return rn;
}
function Ks(e, t, n) {
  zg(e, t, n);
}
function Qg(e, t) {
  if (t === "class") return e.classes;
  if (t === "style") return e.styles;
  let n = e.attrs;
  if (n) {
    let r = n.length,
      o = 0;
    for (; o < r; ) {
      let i = n[o];
      if (Zu(i)) break;
      if (i === 0) o = o + 2;
      else if (typeof i == "number")
        for (o++; o < r && typeof n[o] == "string"; ) o++;
      else {
        if (i === t) return n[o + 1];
        o = o + 2;
      }
    }
  }
  return null;
}
function ed(e, t, n) {
  if (n & 8 || e !== void 0) return e;
  Yr(t, "NodeInjector");
}
function td(e, t, n, r) {
  if ((n & 8 && r === void 0 && (r = null), (n & 3) === 0)) {
    let o = e[je],
      i = re(void 0);
    try {
      return o ? o.get(t, r, n & 8) : ts(t, r, n & 8);
    } finally {
      re(i);
    }
  }
  return ed(r, t, n);
}
function nd(e, t, n, r = 0, o) {
  if (e !== null) {
    if (t[D] & 2048 && !(r & 2)) {
      let s = Xg(e, t, n, r, Re);
      if (s !== Re) return s;
    }
    let i = rd(e, t, n, r, Re);
    if (i !== Re) return i;
  }
  return td(t, n, r, o);
}
function rd(e, t, n, r, o) {
  let i = Yg(n);
  if (typeof i == "function") {
    if (!Ss(t, e, r)) return r & 1 ? ed(o, n, r) : td(t, n, r, o);
    try {
      let s;
      if (((s = i(r)), s == null && !(r & 8))) Yr(n);
      else return s;
    } finally {
      xs();
    }
  } else if (typeof i == "number") {
    let s = null,
      a = Xu(e, t),
      c = rn,
      l = r & 1 ? t[J][K] : null;
    for (
      (a === -1 || r & 4) &&
      ((c = a === -1 ? xa(e, t) : t[a + 8]),
      c === rn || !uu(r, !1)
        ? (a = -1)
        : ((s = t[y]), (a = wo(c)), (t = _o(c, t))));
      a !== -1;
    ) {
      let u = t[y];
      if (lu(i, a, u.data)) {
        let d = Zg(a, t, n, s, r, l);
        if (d !== Re) return d;
      }
      ((c = t[a + 8]),
        c !== rn && uu(r, t[y].data[a + 8] === l) && lu(i, a, t)
          ? ((s = u), (a = wo(c)), (t = _o(c, t)))
          : (a = -1));
    }
  }
  return o;
}
function Zg(e, t, n, r, o, i) {
  let s = t[y],
    a = s.data[e + 8],
    c = r == null ? He(a) && Ys : r != s && (a.type & 3) !== 0,
    l = o & 1 && i === a,
    u = Do(a, s, n, c, l);
  return u !== null ? $n(t, s, u, a, o) : Re;
}
function Do(e, t, n, r, o) {
  let i = e.providerIndexes,
    s = t.data,
    a = i & 1048575,
    c = e.directiveStart,
    l = e.directiveEnd,
    u = i >> 20,
    d = r ? a : a + u,
    p = o ? a + u : l;
  for (let f = d; f < p; f++) {
    let h = s[f];
    if ((f < c && n === h) || (f >= c && h.type === n)) return f;
  }
  if (o) {
    let f = s[c];
    if (f && Ee(f) && f.type === n) return c;
  }
  return null;
}
function $n(e, t, n, r, o) {
  let i = e[n],
    s = t.data;
  if (i instanceof Mt) {
    let a = i;
    if (a.resolving) {
      let f = dl(s[n]);
      throw es(f);
    }
    let c = cu(a.canSeeViewProviders);
    a.resolving = !0;
    let l = s[n].type || s[n],
      u,
      d = a.injectImpl ? re(a.injectImpl) : null,
      p = Ss(e, r, 0);
    try {
      ((i = e[n] = a.factory(void 0, o, s, e, r)),
        t.firstCreatePass && n >= r.directiveStart && jg(n, s[n], t));
    } finally {
      (d !== null && re(d), cu(c), (a.resolving = !1), xs());
    }
  }
  return i;
}
function Yg(e) {
  if (typeof e == "string") return e.charCodeAt(0) || 0;
  let t = e.hasOwnProperty(mt) ? e[mt] : void 0;
  return typeof t == "number" ? (t >= 0 ? t & Ku : Kg) : t;
}
function lu(e, t, n) {
  let r = 1 << e;
  return !!(n[t + (e >> Ju)] & r);
}
function uu(e, t) {
  return !(e & 2) && !(e & 1 && t);
}
var _t = class {
  _tNode;
  _lView;
  constructor(t, n) {
    ((this._tNode = t), (this._lView = n));
  }
  get(t, n, r) {
    return nd(this._tNode, this._lView, t, ft(r), n);
  }
};
function Kg() {
  return new _t(V(), v());
}
function Jg(e) {
  return Xn(() => {
    let t = e.prototype.constructor,
      n = t[_n] || Js(t),
      r = Object.prototype,
      o = Object.getPrototypeOf(e.prototype).constructor;
    for (; o && o !== r; ) {
      let i = o[_n] || Js(o);
      if (i && i !== n) return i;
      o = Object.getPrototypeOf(o);
    }
    return (i) => new i();
  });
}
function Js(e) {
  return zi(e)
    ? () => {
        let t = Js(B(e));
        return t && t();
      }
    : pt(e);
}
function Xg(e, t, n, r, o) {
  let i = e,
    s = t;
  for (; i !== null && s !== null && s[D] & 2048 && !Jt(s); ) {
    let a = rd(i, s, n, r | 2, Re);
    if (a !== Re) return a;
    let c = i.parent;
    if (!c) {
      let l = s[us];
      if (l) {
        let u = l.get(n, Re, r);
        if (u !== Re) return u;
      }
      ((c = od(s)), (s = s[Et]));
    }
    i = c;
  }
  return o;
}
function od(e) {
  let t = e[y],
    n = t.type;
  return n === 2 ? t.declTNode : n === 1 ? e[K] : null;
}
function id(e) {
  return Qg(V(), e);
}
function em() {
  return fn(V(), v());
}
function fn(e, t) {
  return new er(de(e, t));
}
var er = (() => {
  class e {
    nativeElement;
    constructor(n) {
      this.nativeElement = n;
    }
    static __NG_ELEMENT_ID__ = em;
  }
  return e;
})();
function sd(e) {
  return e instanceof er ? e.nativeElement : e;
}
function tm() {
  return this._results[Symbol.iterator]();
}
var No = class {
  _emitDistinctChangesOnly;
  dirty = !0;
  _onDirty = void 0;
  _results = [];
  _changesDetected = !1;
  _changes = void 0;
  length = 0;
  first = void 0;
  last = void 0;
  get changes() {
    return (this._changes ??= new ne());
  }
  constructor(t = !1) {
    this._emitDistinctChangesOnly = t;
  }
  get(t) {
    return this._results[t];
  }
  map(t) {
    return this._results.map(t);
  }
  filter(t) {
    return this._results.filter(t);
  }
  find(t) {
    return this._results.find(t);
  }
  reduce(t, n) {
    return this._results.reduce(t, n);
  }
  forEach(t) {
    this._results.forEach(t);
  }
  some(t) {
    return this._results.some(t);
  }
  toArray() {
    return this._results.slice();
  }
  toString() {
    return this._results.toString();
  }
  reset(t, n) {
    this.dirty = !1;
    let r = ml(t);
    (this._changesDetected = !gl(this._results, r, n)) &&
      ((this._results = r),
      (this.length = r.length),
      (this.last = r[this.length - 1]),
      (this.first = r[0]));
  }
  notifyOnChanges() {
    this._changes !== void 0 &&
      (this._changesDetected || !this._emitDistinctChangesOnly) &&
      this._changes.next(this);
  }
  onDirty(t) {
    this._onDirty = t;
  }
  setDirty() {
    ((this.dirty = !0), this._onDirty?.());
  }
  destroy() {
    this._changes !== void 0 &&
      (this._changes.complete(), this._changes.unsubscribe());
  }
  [Symbol.iterator] = tm;
};
function ad(e) {
  return (e.flags & 128) === 128;
}
var Aa = (function (e) {
    return (
      (e[(e.OnPush = 0)] = "OnPush"),
      (e[(e.Default = 1)] = "Default"),
      e
    );
  })(Aa || {}),
  cd = new Map(),
  nm = 0;
function rm() {
  return nm++;
}
function om(e) {
  cd.set(e[Ve], e);
}
function Xs(e) {
  cd.delete(e[Ve]);
}
var du = "__ngContext__";
function sn(e, t) {
  xe(t) ? ((e[du] = t[Ve]), om(t)) : (e[du] = t);
}
function ld(e) {
  return dd(e[Yt]);
}
function ud(e) {
  return dd(e[le]);
}
function dd(e) {
  for (; e !== null && !ve(e); ) e = e[le];
  return e;
}
var ea;
function im(e) {
  ea = e;
}
function fd() {
  if (ea !== void 0) return ea;
  if (typeof document < "u") return document;
  throw new M(210, !1);
}
var sm = new A("", { factory: () => am }),
  am = "ng";
var pd = new A(""),
  cm = new A("", { providedIn: "platform", factory: () => "unknown" }),
  lm = new A(""),
  um = new A("", {
    factory: () =>
      I(Rs).body?.querySelector("[ngCspNonce]")?.getAttribute("ngCspNonce") ||
      null,
  });
var hd = "r";
var gd = "di";
var md = !1,
  yd = new A("", { factory: () => md });
var dm = new A("");
var fm = (e, t, n, r) => {};
function pm(e, t, n, r) {
  fm(e, t, n, r);
}
function $o(e) {
  return (e.flags & 32) === 32;
}
var hm = () => null;
function vd(e, t, n = !1) {
  return hm(e, t, n);
}
function Ed(e, t) {
  let n = e.contentQueries;
  if (n !== null) {
    let r = m(null);
    try {
      for (let o = 0; o < n.length; o += 2) {
        let i = n[o],
          s = n[o + 1];
        if (s !== -1) {
          let a = e.data[s];
          (jn(i), a.contentQueries(2, t[s], s));
        }
      }
    } finally {
      m(r);
    }
  }
}
function ta(e, t, n) {
  jn(0);
  let r = m(null);
  try {
    t(e, n);
  } finally {
    m(r);
  }
}
function Ra(e, t, n) {
  if (fs(t)) {
    let r = m(null);
    try {
      let o = t.directiveStart,
        i = t.directiveEnd;
      for (let s = o; s < i; s++) {
        let a = e.data[s];
        if (a.contentQueries) {
          let c = n[s];
          a.contentQueries(1, c, s);
        }
      }
    } finally {
      m(r);
    }
  }
}
var Nt = (function (e) {
  return (
    (e[(e.Emulated = 0)] = "Emulated"),
    (e[(e.None = 2)] = "None"),
    (e[(e.ShadowDom = 3)] = "ShadowDom"),
    (e[(e.ExperimentalIsolatedShadowDom = 4)] =
      "ExperimentalIsolatedShadowDom"),
    e
  );
})(Nt || {});
var go;
function gm() {
  if (go === void 0 && ((go = null), Gt.trustedTypes))
    try {
      go = Gt.trustedTypes.createPolicy("angular", {
        createHTML: (e) => e,
        createScript: (e) => e,
        createScriptURL: (e) => e,
      });
    } catch {}
  return go;
}
function Uo(e) {
  return gm()?.createHTML(e) || e;
}
var mo;
function Id() {
  if (mo === void 0 && ((mo = null), Gt.trustedTypes))
    try {
      mo = Gt.trustedTypes.createPolicy("angular#unsafe-bypass", {
        createHTML: (e) => e,
        createScript: (e) => e,
        createScriptURL: (e) => e,
      });
    } catch {}
  return mo;
}
function fu(e) {
  return Id()?.createHTML(e) || e;
}
function pu(e) {
  return Id()?.createScriptURL(e) || e;
}
var Ue = class {
    changingThisBreaksApplicationSecurity;
    constructor(t) {
      this.changingThisBreaksApplicationSecurity = t;
    }
    toString() {
      return `SafeValue must use [property]=binding: ${this.changingThisBreaksApplicationSecurity} (see ${qr})`;
    }
  },
  na = class extends Ue {
    getTypeName() {
      return "HTML";
    }
  },
  ra = class extends Ue {
    getTypeName() {
      return "Style";
    }
  },
  oa = class extends Ue {
    getTypeName() {
      return "Script";
    }
  },
  ia = class extends Ue {
    getTypeName() {
      return "URL";
    }
  },
  sa = class extends Ue {
    getTypeName() {
      return "ResourceURL";
    }
  };
function xt(e) {
  return e instanceof Ue ? e.changingThisBreaksApplicationSecurity : e;
}
function qo(e, t) {
  let n = Dd(e);
  if (n != null && n !== t) {
    if (n === "ResourceURL" && t === "URL") return !0;
    throw new Error(`Required a safe ${t}, got a ${n} (see ${qr})`);
  }
  return n === t;
}
function Dd(e) {
  return (e instanceof Ue && e.getTypeName()) || null;
}
function mm(e) {
  return new na(e);
}
function ym(e) {
  return new ra(e);
}
function vm(e) {
  return new oa(e);
}
function Em(e) {
  return new ia(e);
}
function Im(e) {
  return new sa(e);
}
function Dm(e) {
  let t = new ca(e);
  return Cm() ? new aa(t) : t;
}
var aa = class {
    inertDocumentHelper;
    constructor(t) {
      this.inertDocumentHelper = t;
    }
    getInertBodyElement(t) {
      t = "<body><remove></remove>" + t;
      try {
        let n = new window.DOMParser().parseFromString(Uo(t), "text/html").body;
        return n === null
          ? this.inertDocumentHelper.getInertBodyElement(t)
          : (n.firstChild?.remove(), n);
      } catch {
        return null;
      }
    }
  },
  ca = class {
    defaultDoc;
    inertDocument;
    constructor(t) {
      ((this.defaultDoc = t),
        (this.inertDocument =
          this.defaultDoc.implementation.createHTMLDocument(
            "sanitization-inert",
          )));
    }
    getInertBodyElement(t) {
      let n = this.inertDocument.createElement("template");
      return ((n.innerHTML = Uo(t)), n);
    }
  };
function Cm() {
  try {
    return !!new window.DOMParser().parseFromString(Uo(""), "text/html");
  } catch {
    return !1;
  }
}
var bm = /^(?!javascript:)(?:[a-z0-9+.-]+:|[^&:\/?#]*(?:[\/?#]|$))/i;
function ka(e) {
  return ((e = String(e)), e.match(bm) ? e : "unsafe:" + e);
}
function qe(e) {
  let t = {};
  for (let n of e.split(",")) t[n] = !0;
  return t;
}
function tr(...e) {
  let t = {};
  for (let n of e) for (let r in n) n.hasOwnProperty(r) && (t[r] = !0);
  return t;
}
var Cd = qe("area,br,col,hr,img,wbr"),
  bd = qe("colgroup,dd,dt,li,p,tbody,td,tfoot,th,thead,tr"),
  Td = qe("rp,rt"),
  Tm = tr(Td, bd),
  wm = tr(
    bd,
    qe(
      "address,article,aside,blockquote,caption,center,del,details,dialog,dir,div,dl,figure,figcaption,footer,h1,h2,h3,h4,h5,h6,header,hgroup,hr,ins,main,map,menu,nav,ol,pre,section,summary,table,ul",
    ),
  ),
  _m = tr(
    Td,
    qe(
      "a,abbr,acronym,audio,b,bdi,bdo,big,br,cite,code,del,dfn,em,font,i,img,ins,kbd,label,map,mark,picture,q,ruby,rp,rt,s,samp,small,source,span,strike,strong,sub,sup,time,track,tt,u,var,video",
    ),
  ),
  hu = tr(Cd, wm, _m, Tm),
  wd = qe("background,cite,href,itemtype,longdesc,poster,src,xlink:href"),
  Mm = qe(
    "abbr,accesskey,align,alt,autoplay,axis,bgcolor,border,cellpadding,cellspacing,class,clear,color,cols,colspan,compact,controls,coords,datetime,default,dir,download,face,headers,height,hidden,hreflang,hspace,ismap,itemscope,itemprop,kind,label,lang,language,loop,media,muted,nohref,nowrap,open,preload,rel,rev,role,rows,rowspan,rules,scope,scrolling,shape,size,sizes,span,srclang,srcset,start,summary,tabindex,target,title,translate,type,usemap,valign,value,vspace,width",
  ),
  Nm = qe(
    "aria-activedescendant,aria-atomic,aria-autocomplete,aria-busy,aria-checked,aria-colcount,aria-colindex,aria-colspan,aria-controls,aria-current,aria-describedby,aria-details,aria-disabled,aria-dropeffect,aria-errormessage,aria-expanded,aria-flowto,aria-grabbed,aria-haspopup,aria-hidden,aria-invalid,aria-keyshortcuts,aria-label,aria-labelledby,aria-level,aria-live,aria-modal,aria-multiline,aria-multiselectable,aria-orientation,aria-owns,aria-placeholder,aria-posinset,aria-pressed,aria-readonly,aria-relevant,aria-required,aria-roledescription,aria-rowcount,aria-rowindex,aria-rowspan,aria-selected,aria-setsize,aria-sort,aria-valuemax,aria-valuemin,aria-valuenow,aria-valuetext",
  ),
  Sm = tr(wd, Mm, Nm),
  xm = qe("script,style,template"),
  la = class {
    sanitizedSomething = !1;
    buf = [];
    sanitizeChildren(t) {
      let n = t.firstChild,
        r = !0,
        o = [];
      for (; n; ) {
        if (
          (n.nodeType === Node.ELEMENT_NODE
            ? (r = this.startElement(n))
            : n.nodeType === Node.TEXT_NODE
              ? this.chars(n.nodeValue)
              : (this.sanitizedSomething = !0),
          r && n.firstChild)
        ) {
          (o.push(n), (n = km(n)));
          continue;
        }
        for (; n; ) {
          n.nodeType === Node.ELEMENT_NODE && this.endElement(n);
          let i = Rm(n);
          if (i) {
            n = i;
            break;
          }
          n = o.pop();
        }
      }
      return this.buf.join("");
    }
    startElement(t) {
      let n = gu(t).toLowerCase();
      if (!hu.hasOwnProperty(n))
        return ((this.sanitizedSomething = !0), !xm.hasOwnProperty(n));
      (this.buf.push("<"), this.buf.push(n));
      let r = t.attributes;
      for (let o = 0; o < r.length; o++) {
        let i = r.item(o),
          s = i.name,
          a = s.toLowerCase();
        if (!Sm.hasOwnProperty(a)) {
          this.sanitizedSomething = !0;
          continue;
        }
        let c = i.value;
        (wd[a] && (c = ka(c)), this.buf.push(" ", s, '="', mu(c), '"'));
      }
      return (this.buf.push(">"), !0);
    }
    endElement(t) {
      let n = gu(t).toLowerCase();
      hu.hasOwnProperty(n) &&
        !Cd.hasOwnProperty(n) &&
        (this.buf.push("</"), this.buf.push(n), this.buf.push(">"));
    }
    chars(t) {
      this.buf.push(mu(t));
    }
  };
function Am(e, t) {
  return (
    (e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY) !==
    Node.DOCUMENT_POSITION_CONTAINED_BY
  );
}
function Rm(e) {
  let t = e.nextSibling;
  if (t && e !== t.previousSibling) throw _d(t);
  return t;
}
function km(e) {
  let t = e.firstChild;
  if (t && Am(e, t)) throw _d(t);
  return t;
}
function gu(e) {
  let t = e.nodeName;
  return typeof t == "string" ? t : "FORM";
}
function _d(e) {
  return new Error(
    `Failed to sanitize html because the element is clobbered: ${e.outerHTML}`,
  );
}
var Om = /[\uD800-\uDBFF][\uDC00-\uDFFF]/g,
  Pm = /([^\#-~ |!])/g;
function mu(e) {
  return e
    .replace(/&/g, "&amp;")
    .replace(Om, function (t) {
      let n = t.charCodeAt(0),
        r = t.charCodeAt(1);
      return "&#" + ((n - 55296) * 1024 + (r - 56320) + 65536) + ";";
    })
    .replace(Pm, function (t) {
      return "&#" + t.charCodeAt(0) + ";";
    })
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
var yo;
function Md(e, t) {
  let n = null;
  try {
    yo = yo || Dm(e);
    let r = t ? String(t) : "";
    n = yo.getInertBodyElement(r);
    let o = 5,
      i = r;
    do {
      if (o === 0)
        throw new Error(
          "Failed to sanitize html because the input is unstable",
        );
      (o--, (r = i), (i = n.innerHTML), (n = yo.getInertBodyElement(r)));
    } while (r !== i);
    let a = new la().sanitizeChildren(yu(n) || n);
    return Uo(a);
  } finally {
    if (n) {
      let r = yu(n) || n;
      for (; r.firstChild; ) r.firstChild.remove();
    }
  }
}
function yu(e) {
  return "content" in e && Lm(e) ? e.content : null;
}
function Lm(e) {
  return e.nodeType === Node.ELEMENT_NODE && e.nodeName === "TEMPLATE";
}
var Fm = /^>|^->|<!--|-->|--!>|<!-$/g,
  jm = /(<|>)/g,
  Vm = "\u200B$1\u200B";
function Hm(e) {
  return e.replace(Fm, (t) => t.replace(jm, Vm));
}
function Bm(e, t) {
  return e.createText(t);
}
function $m(e, t, n) {
  e.setValue(t, n);
}
function Um(e, t) {
  return e.createComment(Hm(t));
}
function Nd(e, t, n) {
  return e.createElement(t, n);
}
function So(e, t, n, r, o) {
  e.insertBefore(t, n, r, o);
}
function Sd(e, t, n) {
  e.appendChild(t, n);
}
function vu(e, t, n, r, o) {
  r !== null ? So(e, t, n, r, o) : Sd(e, t, n);
}
function xd(e, t, n, r) {
  e.removeChild(null, t, n, r);
}
function qm(e, t, n) {
  e.setAttribute(t, "style", n);
}
function Wm(e, t, n) {
  n === "" ? e.removeAttribute(t, "class") : e.setAttribute(t, "class", n);
}
function Ad(e, t, n) {
  let { mergedAttrs: r, classes: o, styles: i } = n;
  (r !== null && $g(e, t, r),
    o !== null && Wm(e, t, o),
    i !== null && qm(e, t, i));
}
var nr = (function (e) {
  return (
    (e[(e.NONE = 0)] = "NONE"),
    (e[(e.HTML = 1)] = "HTML"),
    (e[(e.STYLE = 2)] = "STYLE"),
    (e[(e.SCRIPT = 3)] = "SCRIPT"),
    (e[(e.URL = 4)] = "URL"),
    (e[(e.RESOURCE_URL = 5)] = "RESOURCE_URL"),
    e
  );
})(nr || {});
function Gm(e) {
  let t = Oa();
  return t
    ? fu(t.sanitize(nr.HTML, e) || "")
    : qo(e, "HTML")
      ? fu(xt(e))
      : Md(fd(), Qe(e));
}
function zm(e) {
  let t = Oa();
  return t ? t.sanitize(nr.URL, e) || "" : qo(e, "URL") ? xt(e) : ka(Qe(e));
}
function Qm(e) {
  let t = Oa();
  if (t) return pu(t.sanitize(nr.RESOURCE_URL, e) || "");
  if (qo(e, "ResourceURL")) return pu(xt(e));
  throw new M(904, !1);
}
function Oa() {
  let e = v();
  return e && e[Ne].sanitizer;
}
function Rd(e) {
  return e instanceof Function ? e() : e;
}
function Zm(e, t, n) {
  let r = e.length;
  for (;;) {
    let o = e.indexOf(t, n);
    if (o === -1) return o;
    if (o === 0 || e.charCodeAt(o - 1) <= 32) {
      let i = t.length;
      if (o + i === r || e.charCodeAt(o + i) <= 32) return o;
    }
    n = o + 1;
  }
}
var kd = "ng-template";
function Ym(e, t, n, r) {
  let o = 0;
  if (r) {
    for (; o < t.length && typeof t[o] == "string"; o += 2)
      if (t[o] === "class" && Zm(t[o + 1].toLowerCase(), n, 0) !== -1)
        return !0;
  } else if (Pa(e)) return !1;
  if (((o = t.indexOf(1, o)), o > -1)) {
    let i;
    for (; ++o < t.length && typeof (i = t[o]) == "string"; )
      if (i.toLowerCase() === n) return !0;
  }
  return !1;
}
function Pa(e) {
  return e.type === 4 && e.value !== kd;
}
function Km(e, t, n) {
  let r = e.type === 4 && !n ? kd : e.value;
  return t === r;
}
function Jm(e, t, n) {
  let r = 4,
    o = e.attrs,
    i = o !== null ? ty(o) : 0,
    s = !1;
  for (let a = 0; a < t.length; a++) {
    let c = t[a];
    if (typeof c == "number") {
      if (!s && !Ie(r) && !Ie(c)) return !1;
      if (s && Ie(c)) continue;
      ((s = !1), (r = c | (r & 1)));
      continue;
    }
    if (!s)
      if (r & 4) {
        if (
          ((r = 2 | (r & 1)),
          (c !== "" && !Km(e, c, n)) || (c === "" && t.length === 1))
        ) {
          if (Ie(r)) return !1;
          s = !0;
        }
      } else if (r & 8) {
        if (o === null || !Ym(e, o, c, n)) {
          if (Ie(r)) return !1;
          s = !0;
        }
      } else {
        let l = t[++a],
          u = Xm(c, o, Pa(e), n);
        if (u === -1) {
          if (Ie(r)) return !1;
          s = !0;
          continue;
        }
        if (l !== "") {
          let d;
          if (
            (u > i ? (d = "") : (d = o[u + 1].toLowerCase()), r & 2 && l !== d)
          ) {
            if (Ie(r)) return !1;
            s = !0;
          }
        }
      }
  }
  return Ie(r) || s;
}
function Ie(e) {
  return (e & 1) === 0;
}
function Xm(e, t, n, r) {
  if (t === null) return -1;
  let o = 0;
  if (r || !n) {
    let i = !1;
    for (; o < t.length; ) {
      let s = t[o];
      if (s === e) return o;
      if (s === 3 || s === 6) i = !0;
      else if (s === 1 || s === 2) {
        let a = t[++o];
        for (; typeof a == "string"; ) a = t[++o];
        continue;
      } else {
        if (s === 4) break;
        if (s === 0) {
          o += 4;
          continue;
        }
      }
      o += i ? 1 : 2;
    }
    return -1;
  } else return ny(t, e);
}
function Od(e, t, n = !1) {
  for (let r = 0; r < t.length; r++) if (Jm(e, t[r], n)) return !0;
  return !1;
}
function ey(e) {
  let t = e.attrs;
  if (t != null) {
    let n = t.indexOf(5);
    if ((n & 1) === 0) return t[n + 1];
  }
  return null;
}
function ty(e) {
  for (let t = 0; t < e.length; t++) {
    let n = e[t];
    if (Zu(n)) return t;
  }
  return e.length;
}
function ny(e, t) {
  let n = e.indexOf(4);
  if (n > -1)
    for (n++; n < e.length; ) {
      let r = e[n];
      if (typeof r == "number") return -1;
      if (r === t) return n;
      n++;
    }
  return -1;
}
function ry(e, t) {
  e: for (let n = 0; n < t.length; n++) {
    let r = t[n];
    if (e.length === r.length) {
      for (let o = 0; o < e.length; o++) if (e[o] !== r[o]) continue e;
      return !0;
    }
  }
  return !1;
}
function Eu(e, t) {
  return e ? ":not(" + t.trim() + ")" : t;
}
function oy(e) {
  let t = e[0],
    n = 1,
    r = 2,
    o = "",
    i = !1;
  for (; n < e.length; ) {
    let s = e[n];
    if (typeof s == "string")
      if (r & 2) {
        let a = e[++n];
        o += "[" + s + (a.length > 0 ? '="' + a + '"' : "") + "]";
      } else r & 8 ? (o += "." + s) : r & 4 && (o += " " + s);
    else
      (o !== "" && !Ie(s) && ((t += Eu(i, o)), (o = "")),
        (r = s),
        (i = i || !Ie(r)));
    n++;
  }
  return (o !== "" && (t += Eu(i, o)), t);
}
function iy(e) {
  return e.map(oy).join(",");
}
function sy(e) {
  let t = [],
    n = [],
    r = 1,
    o = 2;
  for (; r < e.length; ) {
    let i = e[r];
    if (typeof i == "string")
      o === 2 ? i !== "" && t.push(i, e[++r]) : o === 8 && n.push(i);
    else {
      if (!Ie(o)) break;
      o = i;
    }
    r++;
  }
  return (n.length && t.push(1, ...n), t);
}
var ae = {};
function La(e, t, n, r, o, i, s, a, c, l, u) {
  let d = L + r,
    p = d + o,
    f = ay(d, p),
    h = typeof l == "function" ? l() : l;
  return (f[y] = {
    type: e,
    blueprint: f,
    template: n,
    queries: null,
    viewQuery: a,
    declTNode: t,
    data: f.slice().fill(null, d),
    bindingStartIndex: d,
    expandoStartIndex: p,
    hostBindingOpCodes: null,
    firstCreatePass: !0,
    firstUpdatePass: !0,
    staticViewQueries: !1,
    staticContentQueries: !1,
    preOrderHooks: null,
    preOrderCheckHooks: null,
    contentHooks: null,
    contentCheckHooks: null,
    viewHooks: null,
    viewCheckHooks: null,
    destroyHooks: null,
    cleanup: null,
    contentQueries: null,
    components: null,
    directiveRegistry: typeof i == "function" ? i() : i,
    pipeRegistry: typeof s == "function" ? s() : s,
    firstChild: null,
    schemas: c,
    consts: h,
    incompleteFirstPass: !1,
    ssrId: u,
  });
}
function ay(e, t) {
  let n = [];
  for (let r = 0; r < t; r++) n.push(r < e ? null : ae);
  return n;
}
function cy(e) {
  let t = e.tView;
  return t === null || t.incompleteFirstPass
    ? (e.tView = La(
        1,
        null,
        e.template,
        e.decls,
        e.vars,
        e.directiveDefs,
        e.pipeDefs,
        e.viewQuery,
        e.schemas,
        e.consts,
        e.id,
      ))
    : t;
}
function Fa(e, t, n, r, o, i, s, a, c, l, u) {
  let d = t.blueprint.slice();
  return (
    (d[ye] = o),
    (d[D] = r | 4 | 128 | 8 | 64 | 1024),
    (l !== null || (e && e[D] & 2048)) && (d[D] |= 2048),
    gs(d),
    (d[$] = d[Et] = e),
    (d[j] = n),
    (d[Ne] = s || (e && e[Ne])),
    (d[O] = a || (e && e[O])),
    (d[je] = c || (e && e[je]) || null),
    (d[K] = i),
    (d[Ve] = rm()),
    (d[vt] = u),
    (d[us] = l),
    (d[J] = t.type == 2 ? e[J] : d),
    d
  );
}
function ly(e, t, n) {
  let r = de(t, e),
    o = cy(n),
    i = e[Ne].rendererFactory,
    s = ja(
      e,
      Fa(
        e,
        o,
        null,
        Pd(n),
        r,
        t,
        null,
        i.createRenderer(r, n),
        null,
        null,
        null,
      ),
    );
  return (e[t.index] = s);
}
function Pd(e) {
  let t = 16;
  return (e.signals ? (t = 4096) : e.onPush && (t = 64), t);
}
function Ld(e, t, n, r) {
  if (n === 0) return -1;
  let o = t.length;
  for (let i = 0; i < n; i++)
    (t.push(r), e.blueprint.push(r), e.data.push(null));
  return o;
}
function ja(e, t) {
  return (e[Yt] ? (e[ls][le] = t) : (e[Yt] = t), (e[ls] = t), t);
}
function uy(e = 1) {
  Fd(P(), v(), Be() + e, !1);
}
function Fd(e, t, n, r) {
  if (!r)
    if ((t[D] & 3) === 3) {
      let i = e.preOrderCheckHooks;
      i !== null && Eo(t, i, n);
    } else {
      let i = e.preOrderHooks;
      i !== null && Io(t, i, 0, n);
    }
  Ke(n);
}
var Wo = (function (e) {
  return (
    (e[(e.None = 0)] = "None"),
    (e[(e.SignalBased = 1)] = "SignalBased"),
    (e[(e.HasDecoratorInputTransform = 2)] = "HasDecoratorInputTransform"),
    e
  );
})(Wo || {});
function Un(e, t, n, r) {
  let o = m(null);
  try {
    let [i, s, a] = e.inputs[n],
      c = null;
    ((s & Wo.SignalBased) !== 0 && (c = t[i][q]),
      c !== null && c.transformFn !== void 0
        ? (r = c.transformFn(r))
        : a !== null && (r = a.call(t, r)),
      e.setInput !== null ? e.setInput(t, c, r, n, i) : Uu(t, c, i, r));
  } finally {
    m(o);
  }
}
var xo = (function (e) {
    return (
      (e[(e.Important = 1)] = "Important"),
      (e[(e.DashCase = 2)] = "DashCase"),
      e
    );
  })(xo || {}),
  dy;
function Va(e, t) {
  return dy(e, t);
}
var qn = new Set(),
  Go = (function (e) {
    return (
      (e[(e.CHANGE_DETECTION = 0)] = "CHANGE_DETECTION"),
      (e[(e.AFTER_NEXT_RENDER = 1)] = "AFTER_NEXT_RENDER"),
      e
    );
  })(Go || {}),
  pn = new A(""),
  Iu = new Set();
function rt(e) {
  Iu.has(e) ||
    (Iu.add(e),
    performance?.mark?.("mark_feature_usage", { detail: { feature: e } }));
}
var zo = (() => {
    class e {
      impl = null;
      execute() {
        this.impl?.execute();
      }
      static ɵprov = W({
        token: e,
        providedIn: "root",
        factory: () => new e(),
      });
    }
    return e;
  })(),
  Ha = [0, 1, 2, 3],
  Ba = (() => {
    class e {
      ngZone = I(Q);
      scheduler = I(ge);
      errorHandler = I(Fe, { optional: !0 });
      sequences = new Set();
      deferredRegistrations = new Set();
      executing = !1;
      constructor() {
        I(pn, { optional: !0 });
      }
      execute() {
        let n = this.sequences.size > 0;
        (n && R(S.AfterRenderHooksStart), (this.executing = !0));
        for (let r of Ha)
          for (let o of this.sequences)
            if (!(o.erroredOrDestroyed || !o.hooks[r]))
              try {
                o.pipelinedValue = this.ngZone.runOutsideAngular(() =>
                  this.maybeTrace(() => {
                    let i = o.hooks[r];
                    return i(o.pipelinedValue);
                  }, o.snapshot),
                );
              } catch (i) {
                ((o.erroredOrDestroyed = !0),
                  this.errorHandler?.handleError(i));
              }
        this.executing = !1;
        for (let r of this.sequences)
          (r.afterRun(), r.once && (this.sequences.delete(r), r.destroy()));
        for (let r of this.deferredRegistrations) this.sequences.add(r);
        (this.deferredRegistrations.size > 0 && this.scheduler.notify(7),
          this.deferredRegistrations.clear(),
          n && R(S.AfterRenderHooksEnd));
      }
      register(n) {
        let { view: r } = n;
        r !== void 0
          ? ((r[Dt] ??= []).push(n), wt(r), (r[D] |= 8192))
          : this.executing
            ? this.deferredRegistrations.add(n)
            : this.addSequence(n);
      }
      addSequence(n) {
        (this.sequences.add(n), this.scheduler.notify(7));
      }
      unregister(n) {
        this.executing && this.sequences.has(n)
          ? ((n.erroredOrDestroyed = !0),
            (n.pipelinedValue = void 0),
            (n.once = !0))
          : (this.sequences.delete(n), this.deferredRegistrations.delete(n));
      }
      maybeTrace(n, r) {
        return r ? r.run(Go.AFTER_NEXT_RENDER, n) : n();
      }
      static ɵprov = W({
        token: e,
        providedIn: "root",
        factory: () => new e(),
      });
    }
    return e;
  })(),
  Wn = class {
    impl;
    hooks;
    view;
    once;
    snapshot;
    erroredOrDestroyed = !1;
    pipelinedValue = void 0;
    unregisterOnDestroy;
    constructor(t, n, r, o, i, s = null) {
      ((this.impl = t),
        (this.hooks = n),
        (this.view = r),
        (this.once = o),
        (this.snapshot = s),
        (this.unregisterOnDestroy = i?.onDestroy(() => this.destroy())));
    }
    afterRun() {
      ((this.erroredOrDestroyed = !1),
        (this.pipelinedValue = void 0),
        this.snapshot?.dispose(),
        (this.snapshot = null));
    }
    destroy() {
      (this.impl.unregister(this), this.unregisterOnDestroy?.());
      let t = this.view?.[Dt];
      t && (this.view[Dt] = t.filter((n) => n !== this));
    }
  };
function fy(e, t) {
  let n = t?.injector ?? I(he);
  return (rt("NgAfterNextRender"), hy(e, n, t, !0));
}
function py(e) {
  return e instanceof Function
    ? [void 0, void 0, e, void 0]
    : [e.earlyRead, e.write, e.mixedReadWrite, e.read];
}
function hy(e, t, n, r) {
  let o = t.get(zo);
  o.impl ??= t.get(Ba);
  let i = t.get(pn, null, { optional: !0 }),
    s = n?.manualCleanup !== !0 ? t.get($e) : null,
    a = t.get(en, null, { optional: !0 }),
    c = new Wn(o.impl, py(e), a?.view, r, s, i?.snapshot(null));
  return (o.impl.register(c), c);
}
var jd = new A("", {
  factory: () => ({
    queue: new Set(),
    isScheduled: !1,
    scheduler: null,
    injector: I(ce),
  }),
});
function Vd(e, t, n) {
  let r = e.get(jd);
  if (Array.isArray(t))
    for (let o of t) (r.queue.add(o), n?.detachedLeaveAnimationFns?.push(o));
  else (r.queue.add(t), n?.detachedLeaveAnimationFns?.push(t));
  r.scheduler && r.scheduler(e);
}
function gy(e, t) {
  let n = e.get(jd);
  if (t.detachedLeaveAnimationFns) {
    for (let r of t.detachedLeaveAnimationFns) n.queue.delete(r);
    t.detachedLeaveAnimationFns = void 0;
  }
}
function my(e, t) {
  for (let [n, r] of t) Vd(e, r.animateFns);
}
function Du(e, t, n, r) {
  let o = e?.[Ct]?.enter;
  t !== null && o && o.has(n.index) && my(r, o);
}
function nn(e, t, n, r, o, i, s, a) {
  if (o != null) {
    let c,
      l = !1;
    ve(o) ? (c = o) : xe(o) && ((l = !0), (o = o[ye]));
    let u = ue(o);
    (e === 0 && r !== null
      ? (Du(a, r, i, n), s == null ? Sd(t, r, u) : So(t, r, u, s || null, !0))
      : e === 1 && r !== null
        ? (Du(a, r, i, n), So(t, r, u, s || null, !0))
        : e === 2
          ? Cu(a, i, n, (d) => {
              xd(t, u, l, d);
            })
          : e === 3 &&
            Cu(a, i, n, () => {
              t.destroyNode(u);
            }),
      c != null && My(t, e, n, c, i, r, s));
  }
}
function yy(e, t) {
  (Hd(e, t), (t[ye] = null), (t[K] = null));
}
function vy(e, t, n, r, o, i) {
  ((r[ye] = o), (r[K] = t), Zo(e, r, n, 1, o, i));
}
function Hd(e, t) {
  (t[Ne].changeDetectionScheduler?.notify(9), Zo(e, t, t[O], 2, null, null));
}
function Ey(e) {
  let t = e[Yt];
  if (!t) return $s(e[y], e);
  for (; t; ) {
    let n = null;
    if (xe(t)) n = t[Yt];
    else {
      let r = t[F];
      r && (n = r);
    }
    if (!n) {
      for (; t && !t[le] && t !== e; ) (xe(t) && $s(t[y], t), (t = t[$]));
      (t === null && (t = e), xe(t) && $s(t[y], t), (n = t && t[le]));
    }
    t = n;
  }
}
function $a(e, t) {
  let n = e[bt],
    r = n.indexOf(t);
  n.splice(r, 1);
}
function Qo(e, t) {
  if (Tt(t)) return;
  let n = t[O];
  (n.destroyNode && Zo(e, t, n, 3, null, null), Ey(t));
}
function $s(e, t) {
  if (Tt(t)) return;
  let n = m(null);
  try {
    ((t[D] &= -129),
      (t[D] |= 256),
      t[oe] && We(t[oe]),
      Cy(e, t),
      Dy(e, t),
      t[y].type === 1 && t[O].destroy());
    let r = t[Ze];
    if (r !== null && ve(t[$])) {
      r !== t[$] && $a(r, t);
      let o = t[Se];
      o !== null && o.detachView(e);
    }
    Xs(t);
  } finally {
    m(n);
  }
}
function Cu(e, t, n, r) {
  let o = e?.[Ct];
  if (o == null || o.leave == null || !o.leave.has(t.index)) return r(!1);
  (e && qn.add(e[Ve]),
    Vd(
      n,
      () => {
        if (o.leave && o.leave.has(t.index)) {
          let s = o.leave.get(t.index),
            a = [];
          if (s) {
            for (let c = 0; c < s.animateFns.length; c++) {
              let l = s.animateFns[c],
                { promise: u } = l();
              a.push(u);
            }
            o.detachedLeaveAnimationFns = void 0;
          }
          ((o.running = Promise.allSettled(a)), Iy(e, r));
        } else (e && qn.delete(e[Ve]), r(!1));
      },
      o,
    ));
}
function Iy(e, t) {
  let n = e[Ct]?.running;
  if (n) {
    n.then(() => {
      ((e[Ct].running = void 0), qn.delete(e[Ve]), t(!0));
    });
    return;
  }
  t(!1);
}
function Dy(e, t) {
  let n = e.cleanup,
    r = t[Zt];
  if (n !== null)
    for (let s = 0; s < n.length - 1; s += 2)
      if (typeof n[s] == "string") {
        let a = n[s + 3];
        (a >= 0 ? r[a]() : r[-a].unsubscribe(), (s += 2));
      } else {
        let a = r[n[s + 1]];
        n[s].call(a);
      }
  r !== null && (t[Zt] = null);
  let o = t[Pe];
  if (o !== null) {
    t[Pe] = null;
    for (let s = 0; s < o.length; s++) {
      let a = o[s];
      a();
    }
  }
  let i = t[Ge];
  if (i !== null) {
    t[Ge] = null;
    for (let s of i) s.destroy();
  }
}
function Cy(e, t) {
  let n;
  if (e != null && (n = e.destroyHooks) != null)
    for (let r = 0; r < n.length; r += 2) {
      let o = t[n[r]];
      if (!(o instanceof Mt)) {
        let i = n[r + 1];
        if (Array.isArray(i))
          for (let s = 0; s < i.length; s += 2) {
            let a = o[i[s]],
              c = i[s + 1];
            R(S.LifecycleHookStart, a, c);
            try {
              c.call(a);
            } finally {
              R(S.LifecycleHookEnd, a, c);
            }
          }
        else {
          R(S.LifecycleHookStart, o, i);
          try {
            i.call(o);
          } finally {
            R(S.LifecycleHookEnd, o, i);
          }
        }
      }
    }
}
function Bd(e, t, n) {
  return by(e, t.parent, n);
}
function by(e, t, n) {
  let r = t;
  for (; r !== null && r.type & 168; ) ((t = r), (r = t.parent));
  if (r === null) return n[ye];
  if (He(r)) {
    let { encapsulation: o } = e.data[r.directiveStart + r.componentOffset];
    if (o === Nt.None || o === Nt.Emulated) return null;
  }
  return de(r, n);
}
function $d(e, t, n) {
  return wy(e, t, n);
}
function Ty(e, t, n) {
  return e.type & 40 ? de(e, n) : null;
}
var wy = Ty,
  bu;
function Ua(e, t, n, r) {
  let o = Bd(e, r, t),
    i = t[O],
    s = r.parent || t[K],
    a = $d(s, r, t);
  if (o != null)
    if (Array.isArray(n))
      for (let c = 0; c < n.length; c++) vu(i, o, n[c], a, !1);
    else vu(i, o, n, a, !1);
  bu !== void 0 && bu(i, r, t, n, o);
}
function Hn(e, t) {
  if (t !== null) {
    let n = t.type;
    if (n & 3) return de(t, e);
    if (n & 4) return ua(-1, e[t.index]);
    if (n & 8) {
      let r = t.child;
      if (r !== null) return Hn(e, r);
      {
        let o = e[t.index];
        return ve(o) ? ua(-1, o) : ue(o);
      }
    } else {
      if (n & 128) return Hn(e, t.next);
      if (n & 32) return Va(t, e)() || ue(e[t.index]);
      {
        let r = Ud(e, t);
        if (r !== null) {
          if (Array.isArray(r)) return r[0];
          let o = ze(e[J]);
          return Hn(o, r);
        } else return Hn(e, t.next);
      }
    }
  }
  return null;
}
function Ud(e, t) {
  if (t !== null) {
    let r = e[J][K],
      o = t.projection;
    return r.projection[o];
  }
  return null;
}
function ua(e, t) {
  let n = F + e + 1;
  if (n < t.length) {
    let r = t[n],
      o = r[y].firstChild;
    if (o !== null) return Hn(r, o);
  }
  return t[Ye];
}
function qa(e, t, n, r, o, i, s) {
  for (; n != null; ) {
    let a = r[je];
    if (n.type === 128) {
      n = n.next;
      continue;
    }
    let c = r[n.index],
      l = n.type;
    if ((s && t === 0 && (c && sn(ue(c), r), (n.flags |= 2)), !$o(n)))
      if (l & 8) (qa(e, t, n.child, r, o, i, !1), nn(t, e, a, o, c, n, i, r));
      else if (l & 32) {
        let u = Va(n, r),
          d;
        for (; (d = u()); ) nn(t, e, a, o, d, n, i, r);
        nn(t, e, a, o, c, n, i, r);
      } else l & 16 ? qd(e, t, r, n, o, i) : nn(t, e, a, o, c, n, i, r);
    n = s ? n.projectionNext : n.next;
  }
}
function Zo(e, t, n, r, o, i) {
  qa(n, r, e.firstChild, t, o, i, !1);
}
function _y(e, t, n) {
  let r = t[O],
    o = Bd(e, n, t),
    i = n.parent || t[K],
    s = $d(i, n, t);
  qd(r, 0, t, n, o, s);
}
function qd(e, t, n, r, o, i) {
  let s = n[J],
    c = s[K].projection[r.projection];
  if (Array.isArray(c))
    for (let l = 0; l < c.length; l++) {
      let u = c[l];
      nn(t, e, n[je], o, u, r, i, n);
    }
  else {
    let l = c,
      u = s[$];
    (ad(r) && (l.flags |= 128), qa(e, t, l, u, o, i, !0));
  }
}
function My(e, t, n, r, o, i, s) {
  let a = r[Ye],
    c = ue(r);
  a !== c && nn(t, e, n, i, a, o, s);
  for (let l = F; l < r.length; l++) {
    let u = r[l];
    Zo(u[y], u, e, t, i, a);
  }
}
function Ny(e, t, n, r, o) {
  if (t) o ? e.addClass(n, r) : e.removeClass(n, r);
  else {
    let i = r.indexOf("-") === -1 ? void 0 : xo.DashCase;
    o == null
      ? e.removeStyle(n, r, i)
      : (typeof o == "string" &&
          o.endsWith("!important") &&
          ((o = o.slice(0, -10)), (i |= xo.Important)),
        e.setStyle(n, r, o, i));
  }
}
function Wd(e, t, n, r, o) {
  let i = Be(),
    s = r & 2;
  try {
    (Ke(-1), s && t.length > L && Fd(e, t, L, !1));
    let a = s ? S.TemplateUpdateStart : S.TemplateCreateStart;
    (R(a, o, n), n(r, o));
  } finally {
    Ke(i);
    let a = s ? S.TemplateUpdateEnd : S.TemplateCreateEnd;
    R(a, o, n);
  }
}
function Yo(e, t, n) {
  (ky(e, t, n), (n.flags & 64) === 64 && Oy(e, t, n));
}
function rr(e, t, n = de) {
  let r = t.localNames;
  if (r !== null) {
    let o = t.index + 1;
    for (let i = 0; i < r.length; i += 2) {
      let s = r[i + 1],
        a = s === -1 ? n(t, e) : e[s];
      e[o++] = a;
    }
  }
}
function Sy(e, t, n, r) {
  let i =
      r.get(yd, md) ||
      n === Nt.ShadowDom ||
      n === Nt.ExperimentalIsolatedShadowDom,
    s = e.selectRootElement(t, i);
  return (xy(s), s);
}
function xy(e) {
  Ay(e);
}
var Ay = () => null;
function Ry(e) {
  return e === "class"
    ? "className"
    : e === "for"
      ? "htmlFor"
      : e === "formaction"
        ? "formAction"
        : e === "innerHtml"
          ? "innerHTML"
          : e === "readonly"
            ? "readOnly"
            : e === "tabindex"
              ? "tabIndex"
              : e;
}
function Gd(e, t, n, r, o, i) {
  let s = t[y];
  if (Ko(e, s, t, n, r)) {
    He(e) && Qd(t, e.index);
    return;
  }
  (e.type & 3 && (n = Ry(n)), zd(e, t, n, r, o, i));
}
function zd(e, t, n, r, o, i) {
  if (e.type & 3) {
    let s = de(e, t);
    ((r = i != null ? i(r, e.value || "", n) : r), o.setProperty(s, n, r));
  } else e.type & 12;
}
function Qd(e, t) {
  let n = ie(t, e);
  n[D] & 16 || (n[D] |= 64);
}
function ky(e, t, n) {
  let r = n.directiveStart,
    o = n.directiveEnd;
  (He(n) && ly(t, n, e.data[r + n.componentOffset]),
    e.firstCreatePass || Mo(n, t));
  let i = n.initialInputs;
  for (let s = r; s < o; s++) {
    let a = e.data[s],
      c = $n(t, e, s, n);
    if ((sn(c, t), i !== null && Fy(t, s - r, c, a, n, i), Ee(a))) {
      let l = ie(n.index, t);
      l[j] = $n(t, e, s, n);
    }
  }
}
function Oy(e, t, n) {
  let r = n.directiveStart,
    o = n.directiveEnd,
    i = n.index,
    s = $l();
  try {
    Ke(i);
    for (let a = r; a < o; a++) {
      let c = e.data[a],
        l = t[a];
      (so(a),
        (c.hostBindings !== null || c.hostVars !== 0 || c.hostAttrs !== null) &&
          Py(c, l));
    }
  } finally {
    (Ke(-1), so(s));
  }
}
function Py(e, t) {
  e.hostBindings !== null && e.hostBindings(1, t);
}
function Wa(e, t) {
  let n = e.directiveRegistry,
    r = null;
  if (n)
    for (let o = 0; o < n.length; o++) {
      let i = n[o];
      Od(t, i.selectors, !1) && ((r ??= []), Ee(i) ? r.unshift(i) : r.push(i));
    }
  return r;
}
function Ly(e, t, n, r, o, i) {
  let s = de(e, t);
  Zd(t[O], s, i, e.value, n, r, o);
}
function Zd(e, t, n, r, o, i, s) {
  if (i == null) e.removeAttribute(t, o, n);
  else {
    let a = s == null ? Qe(i) : s(i, r || "", o);
    e.setAttribute(t, o, a, n);
  }
}
function Fy(e, t, n, r, o, i) {
  let s = i[t];
  if (s !== null)
    for (let a = 0; a < s.length; a += 2) {
      let c = s[a],
        l = s[a + 1];
      Un(r, n, c, l);
    }
}
function Ga(e, t, n, r, o) {
  let i = L + n,
    s = t[y],
    a = o(s, t, e, r, n);
  ((t[i] = a), Xt(e, !0));
  let c = e.type === 2;
  return (
    c ? (Ad(t[O], a, e), (Rl() === 0 || Kt(e)) && sn(a, t), kl()) : sn(a, t),
    uo() && (!c || !$o(e)) && Ua(s, t, a, e),
    e
  );
}
function za(e) {
  let t = e;
  return (ws() ? _s() : ((t = t.parent), Xt(t, !1)), t);
}
function jy(e, t) {
  let n = e[je];
  if (!n) return;
  let r;
  try {
    r = n.get(et, null);
  } catch {
    r = null;
  }
  r?.(t);
}
function Ko(e, t, n, r, o) {
  let i = e.inputs?.[r],
    s = e.hostDirectiveInputs?.[r],
    a = !1;
  if (s)
    for (let c = 0; c < s.length; c += 2) {
      let l = s[c],
        u = s[c + 1],
        d = t.data[l];
      (Un(d, n[l], u, o), (a = !0));
    }
  if (i)
    for (let c of i) {
      let l = n[c],
        u = t.data[c];
      (Un(u, l, r, o), (a = !0));
    }
  return a;
}
function Vy(e, t, n, r, o, i) {
  let s = null,
    a = null,
    c = null,
    l = !1,
    u = e.directiveToIndex.get(r.type);
  if (
    (typeof u == "number" ? (s = u) : ([s, a, c] = u),
    a !== null && c !== null && e.hostDirectiveInputs?.hasOwnProperty(o))
  ) {
    let d = e.hostDirectiveInputs[o];
    for (let p = 0; p < d.length; p += 2) {
      let f = d[p];
      if (f >= a && f <= c) {
        let h = t.data[f],
          g = d[p + 1];
        (Un(h, n[f], g, i), (l = !0));
      } else if (f > c) break;
    }
  }
  return (
    s !== null && r.inputs.hasOwnProperty(o) && (Un(r, n[s], o, i), (l = !0)),
    l
  );
}
function Hy(e, t) {
  let n = ie(t, e),
    r = n[y];
  By(r, n);
  let o = n[ye];
  (o !== null && n[vt] === null && (n[vt] = vd(o, n[je])), R(S.ComponentStart));
  try {
    Qa(r, n, n[j]);
  } finally {
    R(S.ComponentEnd, n[j]);
  }
}
function By(e, t) {
  for (let n = t.length; n < e.blueprint.length; n++) t.push(e.blueprint[n]);
}
function Qa(e, t, n) {
  co(t);
  try {
    let r = e.viewQuery;
    r !== null && ta(1, r, n);
    let o = e.template;
    (o !== null && Wd(e, t, o, 1, n),
      e.firstCreatePass && (e.firstCreatePass = !1),
      t[Se]?.finishViewCreation(e),
      e.staticContentQueries && Ed(e, t),
      e.staticViewQueries && ta(2, e.viewQuery, n));
    let i = e.components;
    i !== null && $y(t, i);
  } catch (r) {
    throw (
      e.firstCreatePass &&
        ((e.incompleteFirstPass = !0), (e.firstCreatePass = !1)),
      r
    );
  } finally {
    ((t[D] &= -5), lo());
  }
}
function $y(e, t) {
  for (let n = 0; n < t.length; n++) Hy(e, t[n]);
}
function or(e, t, n, r) {
  let o = m(null);
  try {
    let i = t.tView,
      a = e[D] & 4096 ? 4096 : 16,
      c = Fa(
        e,
        i,
        n,
        a,
        null,
        t,
        null,
        null,
        r?.injector ?? null,
        r?.embeddedViewInjector ?? null,
        r?.dehydratedView ?? null,
      ),
      l = e[t.index];
    c[Ze] = l;
    let u = e[Se];
    return (u !== null && (c[Se] = u.createEmbeddedView(i)), Qa(i, c, n), c);
  } finally {
    m(o);
  }
}
function an(e, t) {
  return !t || t.firstChild === null || ad(e);
}
function Gn(e, t, n, r, o = !1) {
  for (; n !== null; ) {
    if (n.type === 128) {
      n = o ? n.projectionNext : n.next;
      continue;
    }
    let i = t[n.index];
    (i !== null && r.push(ue(i)), ve(i) && Yd(i, r));
    let s = n.type;
    if (s & 8) Gn(e, t, n.child, r);
    else if (s & 32) {
      let a = Va(n, t),
        c;
      for (; (c = a()); ) r.push(c);
    } else if (s & 16) {
      let a = Ud(t, n);
      if (Array.isArray(a)) r.push(...a);
      else {
        let c = ze(t[J]);
        Gn(c[y], c, a, r, !0);
      }
    }
    n = o ? n.projectionNext : n.next;
  }
  return r;
}
function Yd(e, t) {
  for (let n = F; n < e.length; n++) {
    let r = e[n],
      o = r[y].firstChild;
    o !== null && Gn(r[y], r, o, t);
  }
  e[Ye] !== e[ye] && t.push(e[Ye]);
}
function Kd(e) {
  if (e[Dt] !== null) {
    for (let t of e[Dt]) t.impl.addSequence(t);
    e[Dt].length = 0;
  }
}
var Jd = [];
function Uy(e) {
  return e[oe] ?? qy(e);
}
function qy(e) {
  let t = Jd.pop() ?? Object.create(Gy);
  return ((t.lView = e), t);
}
function Wy(e) {
  e.lView[oe] !== e && ((e.lView = null), Jd.push(e));
}
var Gy = z(G({}, At), {
  consumerIsAlwaysLive: !0,
  kind: "template",
  consumerMarkedDirty: (e) => {
    wt(e.lView);
  },
  consumerOnSignalRead() {
    this.lView[oe] = this;
  },
});
function zy(e) {
  let t = e[oe] ?? Object.create(Qy);
  return ((t.lView = e), t);
}
var Qy = z(G({}, At), {
  consumerIsAlwaysLive: !0,
  kind: "template",
  consumerMarkedDirty: (e) => {
    let t = ze(e.lView);
    for (; t && !Xd(t[y]); ) t = ze(t);
    t && ms(t);
  },
  consumerOnSignalRead() {
    this.lView[oe] = this;
  },
});
function Xd(e) {
  return e.type !== 2;
}
function ef(e) {
  if (e[Ge] === null) return;
  let t = !0;
  for (; t; ) {
    let n = !1;
    for (let r of e[Ge])
      r.dirty &&
        ((n = !0),
        r.zone === null || Zone.current === r.zone
          ? r.run()
          : r.zone.run(() => r.run()));
    t = n && !!(e[D] & 8192);
  }
}
var Zy = 100;
function tf(e, t = 0) {
  let r = e[Ne].rendererFactory,
    o = !1;
  o || r.begin?.();
  try {
    Yy(e, t);
  } finally {
    o || r.end?.();
  }
}
function Yy(e, t) {
  let n = Ms();
  try {
    (Nn(!0), da(e, t));
    let r = 0;
    for (; Fn(e); ) {
      if (r === Zy) throw new M(103, !1);
      (r++, da(e, 1));
    }
  } finally {
    Nn(n);
  }
}
function Ky(e, t, n, r) {
  if (Tt(t)) return;
  let o = t[D],
    i = !1,
    s = !1;
  co(t);
  let a = !0,
    c = null,
    l = null;
  i ||
    (Xd(e)
      ? ((l = Uy(t)), (c = ot(l)))
      : fr() === null
        ? ((a = !1), (l = zy(t)), (c = ot(l)))
        : t[oe] && (We(t[oe]), (t[oe] = null)));
  try {
    (gs(t), Vl(e.bindingStartIndex), n !== null && Wd(e, t, n, 2, r));
    let u = (o & 3) === 3;
    if (!i)
      if (u) {
        let f = e.preOrderCheckHooks;
        f !== null && Eo(t, f, null);
      } else {
        let f = e.preOrderHooks;
        (f !== null && Io(t, f, 0, null), Hs(t, 0));
      }
    if (
      (s || Jy(t), ef(t), nf(t, 0), e.contentQueries !== null && Ed(e, t), !i)
    )
      if (u) {
        let f = e.contentCheckHooks;
        f !== null && Eo(t, f);
      } else {
        let f = e.contentHooks;
        (f !== null && Io(t, f, 1), Hs(t, 1));
      }
    ev(e, t);
    let d = e.components;
    d !== null && of(t, d, 0);
    let p = e.viewQuery;
    if ((p !== null && ta(2, p, r), !i))
      if (u) {
        let f = e.viewCheckHooks;
        f !== null && Eo(t, f);
      } else {
        let f = e.viewHooks;
        (f !== null && Io(t, f, 2), Hs(t, 2));
      }
    if ((e.firstUpdatePass === !0 && (e.firstUpdatePass = !1), t[to])) {
      for (let f of t[to]) f();
      t[to] = null;
    }
    i || (Kd(t), (t[D] &= -73));
  } catch (u) {
    throw (i || wt(t), u);
  } finally {
    (l !== null && (kt(l, c), a && Wy(l)), lo());
  }
}
function nf(e, t) {
  for (let n = ld(e); n !== null; n = ud(n))
    for (let r = F; r < n.length; r++) {
      let o = n[r];
      rf(o, t);
    }
}
function Jy(e) {
  for (let t = ld(e); t !== null; t = ud(t)) {
    if (!(t[D] & 2)) continue;
    let n = t[bt];
    for (let r = 0; r < n.length; r++) {
      let o = n[r];
      ms(o);
    }
  }
}
function Xy(e, t, n) {
  R(S.ComponentStart);
  let r = ie(t, e);
  try {
    rf(r, n);
  } finally {
    R(S.ComponentEnd, r[j]);
  }
}
function rf(e, t) {
  no(e) && da(e, t);
}
function da(e, t) {
  let r = e[y],
    o = e[D],
    i = e[oe],
    s = !!(t === 0 && o & 16);
  if (
    ((s ||= !!(o & 64 && t === 0)),
    (s ||= !!(o & 1024)),
    (s ||= !!(i?.dirty && Ot(i))),
    (s ||= !1),
    i && (i.dirty = !1),
    (e[D] &= -9217),
    s)
  )
    Ky(r, e, r.template, e[j]);
  else if (o & 8192) {
    let a = m(null);
    try {
      (ef(e), nf(e, 1));
      let c = r.components;
      (c !== null && of(e, c, 1), Kd(e));
    } finally {
      m(a);
    }
  }
}
function of(e, t, n) {
  for (let r = 0; r < t.length; r++) Xy(e, t[r], n);
}
function ev(e, t) {
  let n = e.hostBindingOpCodes;
  if (n !== null)
    try {
      for (let r = 0; r < n.length; r++) {
        let o = n[r];
        if (o < 0) Ke(~o);
        else {
          let i = o,
            s = n[++r],
            a = n[++r];
          Bl(s, i);
          let c = t[i];
          R(S.HostBindingsUpdateStart, c);
          try {
            a(2, c);
          } finally {
            R(S.HostBindingsUpdateEnd, c);
          }
        }
      }
    } finally {
      Ke(-1);
    }
}
function Jo(e, t) {
  let n = Ms() ? 64 : 1088;
  for (e[Ne].changeDetectionScheduler?.notify(t); e; ) {
    e[D] |= n;
    let r = ze(e);
    if (Jt(e) && !r) return e;
    e = r;
  }
  return null;
}
function sf(e, t, n, r) {
  return [e, !0, 0, t, null, r, null, n, null, null];
}
function af(e, t) {
  let n = F + t;
  if (n < e.length) return e[n];
}
function ir(e, t, n, r = !0) {
  let o = t[y];
  if ((tv(o, t, e, n), r)) {
    let s = ua(n, e),
      a = t[O],
      c = a.parentNode(e[Ye]);
    c !== null && vy(o, e[K], a, t, c, s);
  }
  let i = t[vt];
  i !== null && i.firstChild !== null && (i.firstChild = null);
}
function cf(e, t) {
  let n = zn(e, t);
  return (n !== void 0 && Qo(n[y], n), n);
}
function zn(e, t) {
  if (e.length <= F) return;
  let n = F + t,
    r = e[n];
  if (r) {
    let o = r[Ze];
    (o !== null && o !== e && $a(o, r), t > 0 && (e[n - 1][le] = r[le]));
    let i = kn(e, F + t);
    yy(r[y], r);
    let s = i[Se];
    (s !== null && s.detachView(i[y]),
      (r[$] = null),
      (r[le] = null),
      (r[D] &= -129));
  }
  return r;
}
function tv(e, t, n, r) {
  let o = F + r,
    i = n.length;
  (r > 0 && (n[o - 1][le] = t),
    r < i - F ? ((t[le] = n[o]), ns(n, F + r, t)) : (n.push(t), (t[le] = null)),
    (t[$] = n));
  let s = t[Ze];
  s !== null && n !== s && lf(s, t);
  let a = t[Se];
  (a !== null && a.insertView(e), ro(t), (t[D] |= 128));
}
function lf(e, t) {
  let n = e[bt],
    r = t[$];
  if (xe(r)) e[D] |= 2;
  else {
    let o = r[$][J];
    t[J] !== o && (e[D] |= 2);
  }
  n === null ? (e[bt] = [t]) : n.push(t);
}
var tt = class {
  _lView;
  _cdRefInjectingView;
  _appRef = null;
  _attachedToViewContainer = !1;
  exhaustive;
  get rootNodes() {
    let t = this._lView,
      n = t[y];
    return Gn(n, t, n.firstChild, []);
  }
  constructor(t, n) {
    ((this._lView = t), (this._cdRefInjectingView = n));
  }
  get context() {
    return this._lView[j];
  }
  set context(t) {
    this._lView[j] = t;
  }
  get destroyed() {
    return Tt(this._lView);
  }
  destroy() {
    if (this._appRef) this._appRef.detachView(this);
    else if (this._attachedToViewContainer) {
      let t = this._lView[$];
      if (ve(t)) {
        let n = t[Pn],
          r = n ? n.indexOf(this) : -1;
        r > -1 && (zn(t, r), kn(n, r));
      }
      this._attachedToViewContainer = !1;
    }
    Qo(this._lView[y], this._lView);
  }
  onDestroy(t) {
    ys(this._lView, t);
  }
  markForCheck() {
    Jo(this._cdRefInjectingView || this._lView, 4);
  }
  detach() {
    this._lView[D] &= -129;
  }
  reattach() {
    (ro(this._lView), (this._lView[D] |= 128));
  }
  detectChanges() {
    ((this._lView[D] |= 1024), tf(this._lView));
  }
  checkNoChanges() {}
  attachToViewContainerRef() {
    if (this._appRef) throw new M(902, !1);
    this._attachedToViewContainer = !0;
  }
  detachFromAppRef() {
    this._appRef = null;
    let t = Jt(this._lView),
      n = this._lView[Ze];
    (n !== null && !t && $a(n, this._lView), Hd(this._lView[y], this._lView));
  }
  attachToAppRef(t) {
    if (this._attachedToViewContainer) throw new M(902, !1);
    this._appRef = t;
    let n = Jt(this._lView),
      r = this._lView[Ze];
    (r !== null && !n && lf(r, this._lView), ro(this._lView));
  }
};
var Qn = (() => {
  class e {
    _declarationLView;
    _declarationTContainer;
    elementRef;
    static __NG_ELEMENT_ID__ = nv;
    constructor(n, r, o) {
      ((this._declarationLView = n),
        (this._declarationTContainer = r),
        (this.elementRef = o));
    }
    get ssrId() {
      return this._declarationTContainer.tView?.ssrId || null;
    }
    createEmbeddedView(n, r) {
      return this.createEmbeddedViewImpl(n, r);
    }
    createEmbeddedViewImpl(n, r, o) {
      let i = or(this._declarationLView, this._declarationTContainer, n, {
        embeddedViewInjector: r,
        dehydratedView: o,
      });
      return new tt(i);
    }
  }
  return e;
})();
function nv() {
  return Xo(V(), v());
}
function Xo(e, t) {
  return e.type & 4 ? new Qn(t, e, fn(e, t)) : null;
}
function hn(e, t, n, r, o) {
  let i = e.data[t];
  if (i === null) ((i = rv(e, t, n, r, o)), Hl() && (i.flags |= 32));
  else if (i.type & 64) {
    ((i.type = n), (i.value = r), (i.attrs = o));
    let s = Ll();
    i.injectorIndex = s === null ? -1 : s.injectorIndex;
  }
  return (Xt(i, !0), i);
}
function rv(e, t, n, r, o) {
  let i = Ts(),
    s = ws(),
    a = s ? i : i && i.parent,
    c = (e.data[t] = iv(e, a, n, t, r, o));
  return (ov(e, c, i, s), c);
}
function ov(e, t, n, r) {
  (e.firstChild === null && (e.firstChild = t),
    n !== null &&
      (r
        ? n.child == null && t.parent !== null && (n.child = t)
        : n.next === null && ((n.next = t), (t.prev = n))));
}
function iv(e, t, n, r, o, i) {
  let s = t ? t.injectorIndex : -1,
    a = 0;
  return (
    Ds() && (a |= 128),
    {
      type: n,
      index: r,
      insertBeforeIndex: null,
      injectorIndex: s,
      directiveStart: -1,
      directiveEnd: -1,
      directiveStylingLast: -1,
      componentOffset: -1,
      fieldIndex: -1,
      customControlIndex: -1,
      propertyBindings: null,
      flags: a,
      providerIndexes: 0,
      value: o,
      attrs: i,
      mergedAttrs: null,
      localNames: null,
      initialInputs: null,
      inputs: null,
      hostDirectiveInputs: null,
      outputs: null,
      hostDirectiveOutputs: null,
      directiveToIndex: null,
      tView: null,
      next: null,
      prev: null,
      projectionNext: null,
      child: null,
      parent: t,
      projection: null,
      styles: null,
      stylesWithoutHost: null,
      residualStyles: void 0,
      classes: null,
      classesWithoutHost: null,
      residualClasses: void 0,
      classBindings: 0,
      styleBindings: 0,
    }
  );
}
function sv(e) {
  let t = e[ds] ?? [],
    r = e[$][O],
    o = [];
  for (let i of t) i.data[gd] !== void 0 ? o.push(i) : av(i, r);
  e[ds] = o;
}
function av(e, t) {
  let n = 0,
    r = e.firstChild;
  if (r) {
    let o = e.data[hd];
    for (; n < o; ) {
      let i = r.nextSibling;
      (xd(t, r, !1), (r = i), n++);
    }
  }
}
var cv = () => null,
  lv = () => null;
function Ao(e, t) {
  return cv(e, t);
}
function uf(e, t, n) {
  return lv(e, t, n);
}
var df = class {},
  ei = class {},
  fa = class {
    resolveComponentFactory(t) {
      throw new M(917, !1);
    }
  },
  sr = class {
    static NULL = new fa();
  },
  Zn = class {},
  uv = (() => {
    class e {
      destroyNode = null;
      static __NG_ELEMENT_ID__ = () => dv();
    }
    return e;
  })();
function dv() {
  let e = v(),
    t = V(),
    n = ie(t.index, e);
  return (xe(n) ? n : e)[O];
}
var ff = (() => {
  class e {
    static ɵprov = W({ token: e, providedIn: "root", factory: () => null });
  }
  return e;
})();
var Co = {},
  pa = class {
    injector;
    parentInjector;
    constructor(t, n) {
      ((this.injector = t), (this.parentInjector = n));
    }
    get(t, n, r) {
      let o = this.injector.get(t, Co, r);
      return o !== Co || n === Co ? o : this.parentInjector.get(t, n, r);
    }
  };
function Ro(e, t, n) {
  let r = n ? e.styles : null,
    o = n ? e.classes : null,
    i = 0;
  if (t !== null)
    for (let s = 0; s < t.length; s++) {
      let a = t[s];
      if (typeof a == "number") i = a;
      else if (i == 1) o = Wr(o, a);
      else if (i == 2) {
        let c = a,
          l = t[++s];
        r = Wr(r, c + ": " + l + ";");
      }
    }
  (n ? (e.styles = r) : (e.stylesWithoutHost = r),
    n ? (e.classes = o) : (e.classesWithoutHost = o));
}
function ti(e, t = 0) {
  let n = v();
  if (n === null) return _e(e, t);
  let r = V();
  return nd(r, n, B(e), t);
}
function fv() {
  let e = "invalid";
  throw new Error(e);
}
function pf(e, t, n, r, o) {
  let i = r === null ? null : { "": -1 },
    s = o(e, n);
  if (s !== null) {
    let a = s,
      c = null,
      l = null;
    for (let u of s)
      if (u.resolveHostDirectives !== null) {
        [a, c, l] = u.resolveHostDirectives(s);
        break;
      }
    gv(e, t, n, a, i, c, l);
  }
  i !== null && r !== null && pv(n, r, i);
}
function pv(e, t, n) {
  let r = (e.localNames = []);
  for (let o = 0; o < t.length; o += 2) {
    let i = n[t[o + 1]];
    if (i == null) throw new M(-301, !1);
    r.push(t[o], i);
  }
}
function hv(e, t, n) {
  ((t.componentOffset = n), (e.components ??= []).push(t.index));
}
function gv(e, t, n, r, o, i, s) {
  let a = r.length,
    c = null;
  for (let p = 0; p < a; p++) {
    let f = r[p];
    (c === null && Ee(f) && ((c = f), hv(e, n, p)), Ks(Mo(n, t), e, f.type));
  }
  (Dv(n, e.data.length, a),
    c?.viewProvidersResolver && c.viewProvidersResolver(c));
  for (let p = 0; p < a; p++) {
    let f = r[p];
    f.providersResolver && f.providersResolver(f);
  }
  let l = !1,
    u = !1,
    d = Ld(e, t, a, null);
  a > 0 && (n.directiveToIndex = new Map());
  for (let p = 0; p < a; p++) {
    let f = r[p];
    if (
      ((n.mergedAttrs = on(n.mergedAttrs, f.hostAttrs)),
      yv(e, n, t, d, f),
      Iv(d, f, o),
      s !== null && s.has(f))
    ) {
      let [g, N] = s.get(f);
      n.directiveToIndex.set(f.type, [
        d,
        g + n.directiveStart,
        N + n.directiveStart,
      ]);
    } else (i === null || !i.has(f)) && n.directiveToIndex.set(f.type, d);
    (f.contentQueries !== null && (n.flags |= 4),
      (f.hostBindings !== null || f.hostAttrs !== null || f.hostVars !== 0) &&
        (n.flags |= 64));
    let h = f.type.prototype;
    (!l &&
      (h.ngOnChanges || h.ngOnInit || h.ngDoCheck) &&
      ((e.preOrderHooks ??= []).push(n.index), (l = !0)),
      !u &&
        (h.ngOnChanges || h.ngDoCheck) &&
        ((e.preOrderCheckHooks ??= []).push(n.index), (u = !0)),
      d++);
  }
  mv(e, n, i);
}
function mv(e, t, n) {
  for (let r = t.directiveStart; r < t.directiveEnd; r++) {
    let o = e.data[r];
    if (n === null || !n.has(o)) (Tu(0, t, o, r), Tu(1, t, o, r), _u(t, r, !1));
    else {
      let i = n.get(o);
      (wu(0, t, i, r), wu(1, t, i, r), _u(t, r, !0));
    }
  }
}
function Tu(e, t, n, r) {
  let o = e === 0 ? n.inputs : n.outputs;
  for (let i in o)
    if (o.hasOwnProperty(i)) {
      let s;
      (e === 0 ? (s = t.inputs ??= {}) : (s = t.outputs ??= {}),
        (s[i] ??= []),
        s[i].push(r),
        hf(t, i));
    }
}
function wu(e, t, n, r) {
  let o = e === 0 ? n.inputs : n.outputs;
  for (let i in o)
    if (o.hasOwnProperty(i)) {
      let s = o[i],
        a;
      (e === 0
        ? (a = t.hostDirectiveInputs ??= {})
        : (a = t.hostDirectiveOutputs ??= {}),
        (a[s] ??= []),
        a[s].push(r, i),
        hf(t, s));
    }
}
function hf(e, t) {
  t === "class" ? (e.flags |= 8) : t === "style" && (e.flags |= 16);
}
function _u(e, t, n) {
  let { attrs: r, inputs: o, hostDirectiveInputs: i } = e;
  if (r === null || (!n && o === null) || (n && i === null) || Pa(e)) {
    ((e.initialInputs ??= []), e.initialInputs.push(null));
    return;
  }
  let s = null,
    a = 0;
  for (; a < r.length; ) {
    let c = r[a];
    if (c === 0) {
      a += 4;
      continue;
    } else if (c === 5) {
      a += 2;
      continue;
    } else if (typeof c == "number") break;
    if (!n && o.hasOwnProperty(c)) {
      let l = o[c];
      for (let u of l)
        if (u === t) {
          ((s ??= []), s.push(c, r[a + 1]));
          break;
        }
    } else if (n && i.hasOwnProperty(c)) {
      let l = i[c];
      for (let u = 0; u < l.length; u += 2)
        if (l[u] === t) {
          ((s ??= []), s.push(l[u + 1], r[a + 1]));
          break;
        }
    }
    a += 2;
  }
  ((e.initialInputs ??= []), e.initialInputs.push(s));
}
function yv(e, t, n, r, o) {
  e.data[r] = o;
  let i = o.factory || (o.factory = pt(o.type, !0)),
    s = new Mt(i, Ee(o), ti, null);
  ((e.blueprint[r] = s), (n[r] = s), vv(e, t, r, Ld(e, n, o.hostVars, ae), o));
}
function vv(e, t, n, r, o) {
  let i = o.hostBindings;
  if (i) {
    let s = e.hostBindingOpCodes;
    s === null && (s = e.hostBindingOpCodes = []);
    let a = ~t.index;
    (Ev(s) != a && s.push(a), s.push(n, r, i));
  }
}
function Ev(e) {
  let t = e.length;
  for (; t > 0; ) {
    let n = e[--t];
    if (typeof n == "number" && n < 0) return n;
  }
  return 0;
}
function Iv(e, t, n) {
  if (n) {
    if (t.exportAs)
      for (let r = 0; r < t.exportAs.length; r++) n[t.exportAs[r]] = e;
    Ee(t) && (n[""] = e);
  }
}
function Dv(e, t, n) {
  ((e.flags |= 1),
    (e.directiveStart = t),
    (e.directiveEnd = t + n),
    (e.providerIndexes = t));
}
function Za(e, t, n, r, o, i, s, a) {
  let c = t[y],
    l = c.consts,
    u = se(l, s),
    d = hn(c, e, n, r, u);
  return (
    i && pf(c, t, d, se(l, a), o),
    (d.mergedAttrs = on(d.mergedAttrs, d.attrs)),
    d.attrs !== null && Ro(d, d.attrs, !1),
    d.mergedAttrs !== null && Ro(d, d.mergedAttrs, !0),
    c.queries !== null && c.queries.elementStart(c, d),
    d
  );
}
function Ya(e, t) {
  (zu(e, t), fs(t) && e.queries.elementEnd(t));
}
function Cv(e, t, n, r, o, i) {
  let s = t.consts,
    a = se(s, o),
    c = hn(t, e, n, r, a);
  if (((c.mergedAttrs = on(c.mergedAttrs, c.attrs)), i != null)) {
    let l = se(s, i);
    c.localNames = [];
    for (let u = 0; u < l.length; u += 2) c.localNames.push(l[u], -1);
  }
  return (
    c.attrs !== null && Ro(c, c.attrs, !1),
    c.mergedAttrs !== null && Ro(c, c.mergedAttrs, !0),
    t.queries !== null && t.queries.elementStart(t, c),
    c
  );
}
function gf(e, t, n) {
  return (e[t] = n);
}
function ee(e, t, n) {
  if (n === ae) return !1;
  let r = e[t];
  return Object.is(r, n) ? !1 : ((e[t] = n), !0);
}
function mf(e, t, n, r) {
  let o = ee(e, t, n);
  return ee(e, t + 1, r) || o;
}
var yf = Symbol("CONTROL");
function bo(e, t, n) {
  return function r(o) {
    let i = He(e) ? ie(e.index, t) : t;
    Jo(i, 5);
    let s = t[j],
      a = Mu(t, s, n, o),
      c = r.__ngNextListenerFn__;
    for (; c; ) ((a = Mu(t, s, c, o) && a), (c = c.__ngNextListenerFn__));
    return a;
  };
}
function Mu(e, t, n, r) {
  let o = m(null);
  try {
    return (R(S.OutputStart, t, n), n(r) !== !1);
  } catch (i) {
    return (jy(e, i), !1);
  } finally {
    (R(S.OutputEnd, t, n), m(o));
  }
}
function vf(e, t, n, r, o, i, s, a) {
  let c = Kt(e),
    l = !1,
    u = null;
  if ((!r && c && (u = Tv(t, n, i, e.index)), u !== null)) {
    let d = u.__ngLastListenerFn__ || u;
    ((d.__ngNextListenerFn__ = s), (u.__ngLastListenerFn__ = s), (l = !0));
  } else {
    let d = de(e, n),
      p = r ? r(d) : d;
    pm(n, p, i, a);
    let f = o.listen(p, i, a);
    if (!bv(i)) {
      let h = r ? (g) => r(ue(g[e.index])) : e.index;
      Ef(h, t, n, i, a, f, !1);
    }
  }
  return l;
}
function bv(e) {
  return e.startsWith("animation") || e.startsWith("transition");
}
function Tv(e, t, n, r) {
  let o = e.cleanup;
  if (o != null)
    for (let i = 0; i < o.length - 1; i += 2) {
      let s = o[i];
      if (s === n && o[i + 1] === r) {
        let a = t[Zt],
          c = o[i + 2];
        return a && a.length > c ? a[c] : null;
      }
      typeof s == "string" && (i += 2);
    }
  return null;
}
function Ef(e, t, n, r, o, i, s) {
  let a = t.firstCreatePass ? Es(t) : null,
    c = vs(n),
    l = c.length;
  (c.push(o, i), a && a.push(r, e, l, (l + 1) * (s ? -1 : 1)));
}
function Nu(e, t, n, r, o, i) {
  let s = t[n],
    a = t[y],
    l = a.data[n].outputs[r],
    d = s[l].subscribe(i);
  Ef(e.index, a, t, o, i, d, !0);
}
var Yn = Symbol("BINDING"),
  wv = { kind: "input", requiredVars: 1 },
  _v = { kind: "field", requiredVars: 2 };
function Su(e, t, n) {
  let r = v(),
    o = Ae();
  if (ee(r, o, n)) {
    let i = r[y],
      s = Je(),
      a = ie(s.index, r);
    Jo(a, 1);
    let c = i.directiveRegistry[e],
      l = Vy(s, i, r, c, t, n);
  }
}
function xu(e, t) {
  return v()[t.directiveStart + e.targetIdx][yf];
}
function Mv(e, t) {
  if (e === "formField") {
    let r = {
      [Yn]: _v,
      create: () => {
        xu(r, V())?.create();
      },
      update: () => {
        (Su(r.targetIdx, e, t()), xu(r, Je())?.update());
      },
    };
    return r;
  }
  let n = { [Yn]: wv, update: () => Su(n.targetIdx, e, t()) };
  return n;
}
var ko = class extends sr {
  ngModule;
  constructor(t) {
    (super(), (this.ngModule = t));
  }
  resolveComponentFactory(t) {
    let n = Me(t);
    return new nt(n, this.ngModule);
  }
};
function Nv(e) {
  return Object.keys(e).map((t) => {
    let [n, r, o] = e[t],
      i = {
        propName: n,
        templateName: t,
        isSignal: (r & Wo.SignalBased) !== 0,
      };
    return (o && (i.transform = o), i);
  });
}
function Sv(e) {
  return Object.keys(e).map((t) => ({ propName: e[t], templateName: t }));
}
function xv(e, t, n) {
  let r = t instanceof ce ? t : t?.injector;
  return (
    r &&
      e.getStandaloneInjector !== null &&
      (r = e.getStandaloneInjector(r) || r),
    r ? new pa(n, r) : n
  );
}
function Av(e) {
  let t = e.get(Zn, null);
  if (t === null) throw new M(407, !1);
  let n = e.get(ff, null),
    r = e.get(ge, null);
  return {
    rendererFactory: t,
    sanitizer: n,
    changeDetectionScheduler: r,
    ngReflect: !1,
  };
}
function Rv(e, t) {
  let n = If(e);
  return Nd(t, n, n === "svg" ? ps : n === "math" ? wl : null);
}
function If(e) {
  return (e.selectors[0][0] || "div").toLowerCase();
}
var nt = class extends ei {
  componentDef;
  ngModule;
  selector;
  componentType;
  ngContentSelectors;
  isBoundToModule;
  cachedInputs = null;
  cachedOutputs = null;
  get inputs() {
    return (
      (this.cachedInputs ??= Nv(this.componentDef.inputs)),
      this.cachedInputs
    );
  }
  get outputs() {
    return (
      (this.cachedOutputs ??= Sv(this.componentDef.outputs)),
      this.cachedOutputs
    );
  }
  constructor(t, n) {
    (super(),
      (this.componentDef = t),
      (this.ngModule = n),
      (this.componentType = t.type),
      (this.selector = iy(t.selectors)),
      (this.ngContentSelectors = t.ngContentSelectors ?? []),
      (this.isBoundToModule = !!n));
  }
  create(t, n, r, o, i, s) {
    R(S.DynamicComponentStart);
    let a = m(null);
    try {
      let c = this.componentDef,
        l = kv(r, c, s, i),
        u = xv(c, o || this.ngModule, t),
        d = Av(u),
        p = d.rendererFactory.createRenderer(null, c),
        f = r ? Sy(p, r, c.encapsulation, u) : Rv(c, p),
        h =
          s?.some(Au) ||
          i?.some((w) => typeof w != "function" && w.bindings.some(Au)),
        g = Fa(
          null,
          l,
          null,
          512 | Pd(c),
          null,
          null,
          d,
          p,
          u,
          null,
          vd(f, u, !0),
        );
      ((g[L] = f), co(g));
      let N = null;
      try {
        let w = Za(L, g, 2, "#host", () => l.directiveRegistry, !0, 0);
        (Ad(p, f, w),
          sn(f, g),
          Yo(l, g, w),
          Ra(l, w, g),
          Ya(l, w),
          n !== void 0 && Pv(w, this.ngContentSelectors, n),
          (N = ie(w.index, g)),
          (g[j] = N[j]),
          Qa(l, g, null));
      } catch (w) {
        throw (N !== null && Xs(N), Xs(g), w);
      } finally {
        (R(S.DynamicComponentEnd), lo());
      }
      return new Oo(this.componentType, g, !!h);
    } finally {
      m(a);
    }
  }
};
function kv(e, t, n, r) {
  let o = e ? ["ng-version", "21.1.0"] : sy(t.selectors[0]),
    i = null,
    s = null,
    a = 0;
  if (n)
    for (let u of n)
      ((a += u[Yn].requiredVars),
        u.create && ((u.targetIdx = 0), (i ??= []).push(u)),
        u.update && ((u.targetIdx = 0), (s ??= []).push(u)));
  if (r)
    for (let u = 0; u < r.length; u++) {
      let d = r[u];
      if (typeof d != "function")
        for (let p of d.bindings) {
          a += p[Yn].requiredVars;
          let f = u + 1;
          (p.create && ((p.targetIdx = f), (i ??= []).push(p)),
            p.update && ((p.targetIdx = f), (s ??= []).push(p)));
        }
    }
  let c = [t];
  if (r)
    for (let u of r) {
      let d = typeof u == "function" ? u : u.type,
        p = Qr(d);
      c.push(p);
    }
  return La(0, null, Ov(i, s), 1, a, c, null, null, null, [o], null);
}
function Ov(e, t) {
  return !e && !t
    ? null
    : (n) => {
        if (n & 1 && e) for (let r of e) r.create();
        if (n & 2 && t) for (let r of t) r.update();
      };
}
function Au(e) {
  let t = e[Yn].kind;
  return t === "input" || t === "twoWay";
}
var Oo = class extends df {
  _rootLView;
  _hasInputBindings;
  instance;
  hostView;
  changeDetectorRef;
  componentType;
  location;
  previousInputValues = null;
  _tNode;
  constructor(t, n, r) {
    (super(),
      (this._rootLView = n),
      (this._hasInputBindings = r),
      (this._tNode = Ln(n[y], L)),
      (this.location = fn(this._tNode, n)),
      (this.instance = ie(this._tNode.index, n)[j]),
      (this.hostView = this.changeDetectorRef = new tt(n, void 0)),
      (this.componentType = t));
  }
  setInput(t, n) {
    this._hasInputBindings;
    let r = this._tNode;
    if (
      ((this.previousInputValues ??= new Map()),
      this.previousInputValues.has(t) &&
        Object.is(this.previousInputValues.get(t), n))
    )
      return;
    let o = this._rootLView,
      i = Ko(r, o[y], o, t, n);
    this.previousInputValues.set(t, n);
    let s = ie(r.index, o);
    Jo(s, 1);
  }
  get injector() {
    return new _t(this._tNode, this._rootLView);
  }
  destroy() {
    this.hostView.destroy();
  }
  onDestroy(t) {
    this.hostView.onDestroy(t);
  }
};
function Pv(e, t, n) {
  let r = (e.projection = []);
  for (let o = 0; o < t.length; o++) {
    let i = n[o];
    r.push(i != null && i.length ? Array.from(i) : null);
  }
}
var ni = (() => {
  class e {
    static __NG_ELEMENT_ID__ = Lv;
  }
  return e;
})();
function Lv() {
  let e = V();
  return Cf(e, v());
}
var Fv = ni,
  Df = class extends Fv {
    _lContainer;
    _hostTNode;
    _hostLView;
    constructor(t, n, r) {
      (super(),
        (this._lContainer = t),
        (this._hostTNode = n),
        (this._hostLView = r));
    }
    get element() {
      return fn(this._hostTNode, this._hostLView);
    }
    get injector() {
      return new _t(this._hostTNode, this._hostLView);
    }
    get parentInjector() {
      let t = xa(this._hostTNode, this._hostLView);
      if (Yu(t)) {
        let n = _o(t, this._hostLView),
          r = wo(t),
          o = n[y].data[r + 8];
        return new _t(o, n);
      } else return new _t(null, this._hostLView);
    }
    clear() {
      for (; this.length > 0; ) this.remove(this.length - 1);
    }
    get(t) {
      let n = Ru(this._lContainer);
      return (n !== null && n[t]) || null;
    }
    get length() {
      return this._lContainer.length - F;
    }
    createEmbeddedView(t, n, r) {
      let o, i;
      typeof r == "number"
        ? (o = r)
        : r != null && ((o = r.index), (i = r.injector));
      let s = Ao(this._lContainer, t.ssrId),
        a = t.createEmbeddedViewImpl(n || {}, i, s);
      return (this.insertImpl(a, o, an(this._hostTNode, s)), a);
    }
    createComponent(t, n, r, o, i, s, a) {
      let c = t && !kg(t),
        l;
      if (c) l = n;
      else {
        let N = n || {};
        ((l = N.index),
          (r = N.injector),
          (o = N.projectableNodes),
          (i = N.environmentInjector || N.ngModuleRef),
          (s = N.directives),
          (a = N.bindings));
      }
      let u = c ? t : new nt(Me(t)),
        d = r || this.parentInjector;
      if (!i && u.ngModule == null) {
        let w = (c ? d : this.parentInjector).get(ce, null);
        w && (i = w);
      }
      let p = Me(u.componentType ?? {}),
        f = Ao(this._lContainer, p?.id ?? null),
        h = f?.firstChild ?? null,
        g = u.create(d, o, h, i, s, a);
      return (this.insertImpl(g.hostView, l, an(this._hostTNode, f)), g);
    }
    insert(t, n) {
      return this.insertImpl(t, n, !0);
    }
    insertImpl(t, n, r) {
      let o = t._lView;
      if (Nl(o)) {
        let a = this.indexOf(t);
        if (a !== -1) this.detach(a);
        else {
          let c = o[$],
            l = new Df(c, c[K], c[$]);
          l.detach(l.indexOf(t));
        }
      }
      let i = this._adjustIndex(n),
        s = this._lContainer;
      return (ir(s, o, i, r), t.attachToViewContainerRef(), ns(Us(s), i, t), t);
    }
    move(t, n) {
      return this.insert(t, n);
    }
    indexOf(t) {
      let n = Ru(this._lContainer);
      return n !== null ? n.indexOf(t) : -1;
    }
    remove(t) {
      let n = this._adjustIndex(t, -1),
        r = zn(this._lContainer, n);
      r && (kn(Us(this._lContainer), n), Qo(r[y], r));
    }
    detach(t) {
      let n = this._adjustIndex(t, -1),
        r = zn(this._lContainer, n);
      return r && kn(Us(this._lContainer), n) != null ? new tt(r) : null;
    }
    _adjustIndex(t, n = 0) {
      return t ?? this.length + n;
    }
  };
function Ru(e) {
  return e[Pn];
}
function Us(e) {
  return e[Pn] || (e[Pn] = []);
}
function Cf(e, t) {
  let n,
    r = t[e.index];
  return (
    ve(r) ? (n = r) : ((n = sf(r, t, null, e)), (t[e.index] = n), ja(t, n)),
    Vv(n, t, e, r),
    new Df(n, e, t)
  );
}
function jv(e, t) {
  let n = e[O],
    r = n.createComment(""),
    o = de(t, e),
    i = n.parentNode(o);
  return (So(n, i, r, n.nextSibling(o), !1), r);
}
var Vv = $v,
  Hv = () => !1;
function Bv(e, t, n) {
  return Hv(e, t, n);
}
function $v(e, t, n, r) {
  if (e[Ye]) return;
  let o;
  (n.type & 8 ? (o = ue(r)) : (o = jv(t, n)), (e[Ye] = o));
}
var ha = class e {
    queryList;
    matches = null;
    constructor(t) {
      this.queryList = t;
    }
    clone() {
      return new e(this.queryList);
    }
    setDirty() {
      this.queryList.setDirty();
    }
  },
  ga = class e {
    queries;
    constructor(t = []) {
      this.queries = t;
    }
    createEmbeddedView(t) {
      let n = t.queries;
      if (n !== null) {
        let r = t.contentQueries !== null ? t.contentQueries[0] : n.length,
          o = [];
        for (let i = 0; i < r; i++) {
          let s = n.getByIndex(i),
            a = this.queries[s.indexInDeclarationView];
          o.push(a.clone());
        }
        return new e(o);
      }
      return null;
    }
    insertView(t) {
      this.dirtyQueriesWithMatches(t);
    }
    detachView(t) {
      this.dirtyQueriesWithMatches(t);
    }
    finishViewCreation(t) {
      this.dirtyQueriesWithMatches(t);
    }
    dirtyQueriesWithMatches(t) {
      for (let n = 0; n < this.queries.length; n++)
        Ja(t, n).matches !== null && this.queries[n].setDirty();
    }
  },
  Po = class {
    flags;
    read;
    predicate;
    constructor(t, n, r = null) {
      ((this.flags = n),
        (this.read = r),
        typeof t == "string" ? (this.predicate = zv(t)) : (this.predicate = t));
    }
  },
  ma = class e {
    queries;
    constructor(t = []) {
      this.queries = t;
    }
    elementStart(t, n) {
      for (let r = 0; r < this.queries.length; r++)
        this.queries[r].elementStart(t, n);
    }
    elementEnd(t) {
      for (let n = 0; n < this.queries.length; n++)
        this.queries[n].elementEnd(t);
    }
    embeddedTView(t) {
      let n = null;
      for (let r = 0; r < this.length; r++) {
        let o = n !== null ? n.length : 0,
          i = this.getByIndex(r).embeddedTView(t, o);
        i &&
          ((i.indexInDeclarationView = r), n !== null ? n.push(i) : (n = [i]));
      }
      return n !== null ? new e(n) : null;
    }
    template(t, n) {
      for (let r = 0; r < this.queries.length; r++)
        this.queries[r].template(t, n);
    }
    getByIndex(t) {
      return this.queries[t];
    }
    get length() {
      return this.queries.length;
    }
    track(t) {
      this.queries.push(t);
    }
  },
  ya = class e {
    metadata;
    matches = null;
    indexInDeclarationView = -1;
    crossesNgTemplate = !1;
    _declarationNodeIndex;
    _appliesToNextNode = !0;
    constructor(t, n = -1) {
      ((this.metadata = t), (this._declarationNodeIndex = n));
    }
    elementStart(t, n) {
      this.isApplyingToNode(n) && this.matchTNode(t, n);
    }
    elementEnd(t) {
      this._declarationNodeIndex === t.index && (this._appliesToNextNode = !1);
    }
    template(t, n) {
      this.elementStart(t, n);
    }
    embeddedTView(t, n) {
      return this.isApplyingToNode(t)
        ? ((this.crossesNgTemplate = !0),
          this.addMatch(-t.index, n),
          new e(this.metadata))
        : null;
    }
    isApplyingToNode(t) {
      if (this._appliesToNextNode && (this.metadata.flags & 1) !== 1) {
        let n = this._declarationNodeIndex,
          r = t.parent;
        for (; r !== null && r.type & 8 && r.index !== n; ) r = r.parent;
        return n === (r !== null ? r.index : -1);
      }
      return this._appliesToNextNode;
    }
    matchTNode(t, n) {
      let r = this.metadata.predicate;
      if (Array.isArray(r))
        for (let o = 0; o < r.length; o++) {
          let i = r[o];
          (this.matchTNodeWithReadOption(t, n, Uv(n, i)),
            this.matchTNodeWithReadOption(t, n, Do(n, t, i, !1, !1)));
        }
      else
        r === Qn
          ? n.type & 4 && this.matchTNodeWithReadOption(t, n, -1)
          : this.matchTNodeWithReadOption(t, n, Do(n, t, r, !1, !1));
    }
    matchTNodeWithReadOption(t, n, r) {
      if (r !== null) {
        let o = this.metadata.read;
        if (o !== null)
          if (o === er || o === ni || (o === Qn && n.type & 4))
            this.addMatch(n.index, -2);
          else {
            let i = Do(n, t, o, !1, !1);
            i !== null && this.addMatch(n.index, i);
          }
        else this.addMatch(n.index, r);
      }
    }
    addMatch(t, n) {
      this.matches === null ? (this.matches = [t, n]) : this.matches.push(t, n);
    }
  };
function Uv(e, t) {
  let n = e.localNames;
  if (n !== null) {
    for (let r = 0; r < n.length; r += 2) if (n[r] === t) return n[r + 1];
  }
  return null;
}
function qv(e, t) {
  return e.type & 11 ? fn(e, t) : e.type & 4 ? Xo(e, t) : null;
}
function Wv(e, t, n, r) {
  return n === -1 ? qv(t, e) : n === -2 ? Gv(e, t, r) : $n(e, e[y], n, t);
}
function Gv(e, t, n) {
  if (n === er) return fn(t, e);
  if (n === Qn) return Xo(t, e);
  if (n === ni) return Cf(t, e);
}
function bf(e, t, n, r) {
  let o = t[Se].queries[r];
  if (o.matches === null) {
    let i = e.data,
      s = n.matches,
      a = [];
    for (let c = 0; s !== null && c < s.length; c += 2) {
      let l = s[c];
      if (l < 0) a.push(null);
      else {
        let u = i[l];
        a.push(Wv(t, u, s[c + 1], n.metadata.read));
      }
    }
    o.matches = a;
  }
  return o.matches;
}
function va(e, t, n, r) {
  let o = e.queries.getByIndex(n),
    i = o.matches;
  if (i !== null) {
    let s = bf(e, t, o, n);
    for (let a = 0; a < i.length; a += 2) {
      let c = i[a];
      if (c > 0) r.push(s[a / 2]);
      else {
        let l = i[a + 1],
          u = t[-c];
        for (let d = F; d < u.length; d++) {
          let p = u[d];
          p[Ze] === p[$] && va(p[y], p, l, r);
        }
        if (u[bt] !== null) {
          let d = u[bt];
          for (let p = 0; p < d.length; p++) {
            let f = d[p];
            va(f[y], f, l, r);
          }
        }
      }
    }
  }
  return r;
}
function Ka(e, t) {
  return e[Se].queries[t].queryList;
}
function Tf(e, t, n) {
  let r = new No((n & 4) === 4);
  return (
    Al(e, t, r, r.destroy),
    (t[Se] ??= new ga()).queries.push(new ha(r)) - 1
  );
}
function wf(e, t, n) {
  let r = P();
  return (
    r.firstCreatePass &&
      (Mf(r, new Po(e, t, n), -1), (t & 2) === 2 && (r.staticViewQueries = !0)),
    Tf(r, v(), t)
  );
}
function _f(e, t, n, r) {
  let o = P();
  if (o.firstCreatePass) {
    let i = V();
    (Mf(o, new Po(t, n, r), i.index),
      Qv(o, e),
      (n & 2) === 2 && (o.staticContentQueries = !0));
  }
  return Tf(o, v(), n);
}
function zv(e) {
  return e.split(",").map((t) => t.trim());
}
function Mf(e, t, n) {
  (e.queries === null && (e.queries = new ma()), e.queries.track(new ya(t, n)));
}
function Qv(e, t) {
  let n = e.contentQueries || (e.contentQueries = []),
    r = n.length ? n[n.length - 1] : -1;
  t !== r && n.push(e.queries.length - 1, t);
}
function Ja(e, t) {
  return e.queries.getByIndex(t);
}
function Nf(e, t) {
  let n = e[y],
    r = Ja(n, t);
  return r.crossesNgTemplate ? va(n, e, t, []) : bf(n, e, r, t);
}
function Xa(e, t, n) {
  let r,
    o = gn(() => {
      r._dirtyCounter();
      let i = Zv(r, e);
      if (t && i === void 0) throw new M(-951, !1);
      return i;
    });
  return ((r = o[q]), (r._dirtyCounter = fo(0)), (r._flatValue = void 0), o);
}
function ec(e) {
  return Xa(!0, !1, e);
}
function tc(e) {
  return Xa(!0, !0, e);
}
function Sf(e) {
  return Xa(!1, !1, e);
}
function xf(e, t) {
  let n = e[q];
  ((n._lView = v()),
    (n._queryIndex = t),
    (n._queryList = Ka(n._lView, t)),
    n._queryList.onDirty(() => n._dirtyCounter.update((r) => r + 1)));
}
function Zv(e, t) {
  let n = e._lView,
    r = e._queryIndex;
  if (n === void 0 || r === void 0 || n[D] & 4) return t ? void 0 : Y;
  let o = Ka(n, r),
    i = Nf(n, r);
  return (
    o.reset(i, sd),
    t
      ? o.first
      : o._changesDetected || e._flatValue === void 0
        ? (e._flatValue = o.toArray())
        : e._flatValue
  );
}
var cn = class {},
  Af = class {};
var Lo = class extends cn {
    ngModuleType;
    _parent;
    _bootstrapComponents = [];
    _r3Injector;
    instance;
    destroyCbs = [];
    componentFactoryResolver = new ko(this);
    constructor(t, n, r, o = !0) {
      (super(), (this.ngModuleType = t), (this._parent = n));
      let i = Xi(t);
      ((this._bootstrapComponents = Rd(i.bootstrap)),
        (this._r3Injector = As(
          t,
          n,
          [
            { provide: cn, useValue: this },
            { provide: sr, useValue: this.componentFactoryResolver },
            ...r,
          ],
          Le(t),
          new Set(["environment"]),
        )),
        o && this.resolveInjectorInitializers());
    }
    resolveInjectorInitializers() {
      (this._r3Injector.resolveInjectorInitializers(),
        (this.instance = this._r3Injector.get(this.ngModuleType)));
    }
    get injector() {
      return this._r3Injector;
    }
    destroy() {
      let t = this._r3Injector;
      (!t.destroyed && t.destroy(),
        this.destroyCbs.forEach((n) => n()),
        (this.destroyCbs = null));
    }
    onDestroy(t) {
      this.destroyCbs.push(t);
    }
  },
  Fo = class extends Af {
    moduleType;
    constructor(t) {
      (super(), (this.moduleType = t));
    }
    create(t) {
      return new Lo(this.moduleType, t, []);
    }
  };
var Kn = class extends cn {
  injector;
  componentFactoryResolver = new ko(this);
  instance = null;
  constructor(t) {
    super();
    let n = new gt(
      [
        ...t.providers,
        { provide: cn, useValue: this },
        { provide: sr, useValue: this.componentFactoryResolver },
      ],
      t.parent || Qt(),
      t.debugName,
      new Set(["environment"]),
    );
    ((this.injector = n),
      t.runEnvironmentInitializers && n.resolveInjectorInitializers());
  }
  destroy() {
    this.injector.destroy();
  }
  onDestroy(t) {
    this.injector.onDestroy(t);
  }
};
function Rf(e, t, n = null) {
  return new Kn({
    providers: e,
    parent: t,
    debugName: n,
    runEnvironmentInitializers: !0,
  }).injector;
}
var Yv = (() => {
  class e {
    _injector;
    cachedInjectors = new Map();
    constructor(n) {
      this._injector = n;
    }
    getOrCreateStandaloneInjector(n) {
      if (!n.standalone) return null;
      if (!this.cachedInjectors.has(n)) {
        let r = is(!1, n.type),
          o = r.length > 0 ? Rf([r], this._injector, "") : null;
        this.cachedInjectors.set(n, o);
      }
      return this.cachedInjectors.get(n);
    }
    ngOnDestroy() {
      try {
        for (let n of this.cachedInjectors.values()) n !== null && n.destroy();
      } finally {
        this.cachedInjectors.clear();
      }
    }
    static ɵprov = W({
      token: e,
      providedIn: "environment",
      factory: () => new e(_e(ce)),
    });
  }
  return e;
})();
function Kv(e) {
  return Xn(() => {
    let t = kf(e),
      n = z(G({}, t), {
        decls: e.decls,
        vars: e.vars,
        template: e.template,
        consts: e.consts || null,
        ngContentSelectors: e.ngContentSelectors,
        onPush: e.changeDetection === Aa.OnPush,
        directiveDefs: null,
        pipeDefs: null,
        dependencies: (t.standalone && e.dependencies) || null,
        getStandaloneInjector: t.standalone
          ? (o) => o.get(Yv).getOrCreateStandaloneInjector(n)
          : null,
        getExternalStyles: null,
        signals: e.signals ?? !1,
        data: e.data || {},
        encapsulation: e.encapsulation || Nt.Emulated,
        styles: e.styles || Y,
        _: null,
        schemas: e.schemas || null,
        tView: null,
        id: "",
      });
    (t.standalone && rt("NgStandalone"), Of(n));
    let r = e.dependencies;
    return (
      (n.directiveDefs = ku(r, Jv)),
      (n.pipeDefs = ku(r, ul)),
      (n.id = rE(n)),
      n
    );
  });
}
function Jv(e) {
  return Me(e) || Qr(e);
}
function Xv(e) {
  return Xn(() => ({
    type: e.type,
    bootstrap: e.bootstrap || Y,
    declarations: e.declarations || Y,
    imports: e.imports || Y,
    exports: e.exports || Y,
    transitiveCompileScopes: null,
    schemas: e.schemas || null,
    id: e.id || null,
  }));
}
function eE(e, t) {
  if (e == null) return me;
  let n = {};
  for (let r in e)
    if (e.hasOwnProperty(r)) {
      let o = e[r],
        i,
        s,
        a,
        c;
      (Array.isArray(o)
        ? ((a = o[0]), (i = o[1]), (s = o[2] ?? i), (c = o[3] || null))
        : ((i = o), (s = o), (a = Wo.None), (c = null)),
        (n[i] = [r, a, c]),
        (t[i] = s));
    }
  return n;
}
function tE(e) {
  if (e == null) return me;
  let t = {};
  for (let n in e) e.hasOwnProperty(n) && (t[e[n]] = n);
  return t;
}
function nE(e) {
  return Xn(() => {
    let t = kf(e);
    return (Of(t), t);
  });
}
function kf(e) {
  let t = {};
  return {
    type: e.type,
    providersResolver: null,
    viewProvidersResolver: null,
    factory: null,
    hostBindings: e.hostBindings || null,
    hostVars: e.hostVars || 0,
    hostAttrs: e.hostAttrs || null,
    contentQueries: e.contentQueries || null,
    declaredInputs: t,
    inputConfig: e.inputs || me,
    exportAs: e.exportAs || null,
    standalone: e.standalone ?? !0,
    signals: e.signals === !0,
    selectors: e.selectors || Y,
    viewQuery: e.viewQuery || null,
    features: e.features || null,
    setInput: null,
    resolveHostDirectives: null,
    hostDirectives: null,
    inputs: eE(e.inputs, t),
    outputs: tE(e.outputs),
    debugInfo: null,
  };
}
function Of(e) {
  e.features?.forEach((t) => t(e));
}
function ku(e, t) {
  return e
    ? () => {
        let n = typeof e == "function" ? e() : e,
          r = [];
        for (let o of n) {
          let i = t(o);
          i !== null && r.push(i);
        }
        return r;
      }
    : null;
}
function rE(e) {
  let t = 0,
    n = typeof e.consts == "function" ? "" : e.consts,
    r = [
      e.selectors,
      e.ngContentSelectors,
      e.hostVars,
      e.hostAttrs,
      n,
      e.vars,
      e.decls,
      e.encapsulation,
      e.standalone,
      e.signals,
      e.exportAs,
      JSON.stringify(e.inputs),
      JSON.stringify(e.outputs),
      Object.getOwnPropertyNames(e.type.prototype),
      !!e.contentQueries,
      !!e.viewQuery,
    ];
  for (let i of r.join("|")) t = (Math.imul(31, t) + i.charCodeAt(0)) << 0;
  return ((t += 2147483648), "c" + t);
}
function oE(e) {
  let t = (n) => {
    let r = Array.isArray(e);
    n.hostDirectives === null
      ? ((n.resolveHostDirectives = iE),
        (n.hostDirectives = r ? e.map(Ea) : [e]))
      : r
        ? n.hostDirectives.unshift(...e.map(Ea))
        : n.hostDirectives.unshift(e);
  };
  return ((t.ngInherit = !0), t);
}
function iE(e) {
  let t = [],
    n = !1,
    r = null,
    o = null;
  for (let i = 0; i < e.length; i++) {
    let s = e[i];
    if (s.hostDirectives !== null) {
      let a = t.length;
      ((r ??= new Map()),
        (o ??= new Map()),
        Pf(s, t, r),
        o.set(s, [a, t.length - 1]));
    }
    i === 0 && Ee(s) && ((n = !0), t.push(s));
  }
  for (let i = n ? 1 : 0; i < e.length; i++) t.push(e[i]);
  return [t, r, o];
}
function Pf(e, t, n) {
  if (e.hostDirectives !== null)
    for (let r of e.hostDirectives)
      if (typeof r == "function") {
        let o = r();
        for (let i of o) Ou(Ea(i), t, n);
      } else Ou(r, t, n);
}
function Ou(e, t, n) {
  let r = Qr(e.directive);
  (sE(r.declaredInputs, e.inputs), Pf(r, t, n), n.set(r, e), t.push(r));
}
function Ea(e) {
  return typeof e == "function"
    ? { directive: B(e), inputs: me, outputs: me }
    : {
        directive: B(e.directive),
        inputs: Pu(e.inputs),
        outputs: Pu(e.outputs),
      };
}
function Pu(e) {
  if (e === void 0 || e.length === 0) return me;
  let t = {};
  for (let n = 0; n < e.length; n += 2) t[e[n]] = e[n + 1];
  return t;
}
function sE(e, t) {
  for (let n in t)
    if (t.hasOwnProperty(n)) {
      let r = t[n],
        o = e[n];
      e[r] = o;
    }
}
function aE(e) {
  return Object.getPrototypeOf(e.prototype).constructor;
}
function Lf(e) {
  let t = aE(e.type),
    n = !0,
    r = [e];
  for (; t; ) {
    let o;
    if (Ee(e)) o = t.ɵcmp || t.ɵdir;
    else {
      if (t.ɵcmp) throw new M(903, !1);
      o = t.ɵdir;
    }
    if (o) {
      if (n) {
        r.push(o);
        let s = e;
        ((s.inputs = qs(e.inputs)),
          (s.declaredInputs = qs(e.declaredInputs)),
          (s.outputs = qs(e.outputs)));
        let a = o.hostBindings;
        a && fE(e, a);
        let c = o.viewQuery,
          l = o.contentQueries;
        if (
          (c && uE(e, c),
          l && dE(e, l),
          cE(e, o),
          cl(e.outputs, o.outputs),
          Ee(o) && o.data.animation)
        ) {
          let u = e.data;
          u.animation = (u.animation || []).concat(o.data.animation);
        }
      }
      let i = o.features;
      if (i)
        for (let s = 0; s < i.length; s++) {
          let a = i[s];
          (a && a.ngInherit && a(e), a === Lf && (n = !1));
        }
    }
    t = Object.getPrototypeOf(t);
  }
  lE(r);
}
function cE(e, t) {
  for (let n in t.inputs) {
    if (!t.inputs.hasOwnProperty(n) || e.inputs.hasOwnProperty(n)) continue;
    let r = t.inputs[n];
    r !== void 0 &&
      ((e.inputs[n] = r), (e.declaredInputs[n] = t.declaredInputs[n]));
  }
}
function lE(e) {
  let t = 0,
    n = null;
  for (let r = e.length - 1; r >= 0; r--) {
    let o = e[r];
    ((o.hostVars = t += o.hostVars),
      (o.hostAttrs = on(o.hostAttrs, (n = on(n, o.hostAttrs)))));
  }
}
function qs(e) {
  return e === me ? {} : e === Y ? [] : e;
}
function uE(e, t) {
  let n = e.viewQuery;
  n
    ? (e.viewQuery = (r, o) => {
        (t(r, o), n(r, o));
      })
    : (e.viewQuery = t);
}
function dE(e, t) {
  let n = e.contentQueries;
  n
    ? (e.contentQueries = (r, o, i) => {
        (t(r, o, i), n(r, o, i));
      })
    : (e.contentQueries = t);
}
function fE(e, t) {
  let n = e.hostBindings;
  n
    ? (e.hostBindings = (r, o) => {
        (t(r, o), n(r, o));
      })
    : (e.hostBindings = t);
}
function Ff(e, t, n, r, o, i, s, a) {
  if (n.firstCreatePass) {
    e.mergedAttrs = on(e.mergedAttrs, e.attrs);
    let u = (e.tView = La(
      2,
      e,
      o,
      i,
      s,
      n.directiveRegistry,
      n.pipeRegistry,
      null,
      n.schemas,
      n.consts,
      null,
    ));
    n.queries !== null &&
      (n.queries.template(n, e), (u.queries = n.queries.embeddedTView(e)));
  }
  (a && (e.flags |= a), Xt(e, !1));
  let c = hE(n, t, e, r);
  (uo() && Ua(n, t, c, e), sn(c, t));
  let l = sf(c, t, c, e);
  ((t[r + L] = l), ja(t, l), Bv(l, e, t));
}
function pE(e, t, n, r, o, i, s, a, c, l, u) {
  let d = n + L,
    p;
  return (
    t.firstCreatePass
      ? ((p = hn(t, d, 4, s || null, a || null)),
        oo() && pf(t, e, p, se(t.consts, l), Wa),
        zu(t, p))
      : (p = t.data[d]),
    Ff(p, e, t, n, r, o, i, c),
    Kt(p) && Yo(t, e, p),
    l != null && rr(e, p, u),
    p
  );
}
function ln(e, t, n, r, o, i, s, a, c, l, u) {
  let d = n + L,
    p;
  if (t.firstCreatePass) {
    if (((p = hn(t, d, 4, s || null, a || null)), l != null)) {
      let f = se(t.consts, l);
      p.localNames = [];
      for (let h = 0; h < f.length; h += 2) p.localNames.push(f[h], -1);
    }
  } else p = t.data[d];
  return (Ff(p, e, t, n, r, o, i, c), l != null && rr(e, p, u), p);
}
function jf(e, t, n, r, o, i, s, a) {
  let c = v(),
    l = P(),
    u = se(l.consts, i);
  return (pE(c, l, e, t, n, r, o, u, void 0, s, a), jf);
}
function Vf(e, t, n, r, o, i, s, a) {
  let c = v(),
    l = P(),
    u = se(l.consts, i);
  return (ln(c, l, e, t, n, r, o, u, void 0, s, a), Vf);
}
var hE = gE;
function gE(e, t, n, r) {
  return (Vn(!0), t[O].createComment(""));
}
var mE = (() => {
  class e {
    log(n) {
      console.log(n);
    }
    warn(n) {
      console.warn(n);
    }
    static ɵfac = function (r) {
      return new (r || e)();
    };
    static ɵprov = W({ token: e, factory: e.ɵfac, providedIn: "platform" });
  }
  return e;
})();
function Hf(e) {
  return typeof e == "function" && e[q] !== void 0;
}
function nc(e) {
  return Hf(e) && typeof e.set == "function";
}
var Bf = new A("");
function rc(e) {
  return !!e && typeof e.then == "function";
}
function $f(e) {
  return !!e && typeof e.subscribe == "function";
}
var oc = new A("");
function yE(e) {
  return Xr([{ provide: oc, multi: !0, useValue: e }]);
}
var ic = (() => {
    class e {
      resolve;
      reject;
      initialized = !1;
      done = !1;
      donePromise = new Promise((n, r) => {
        ((this.resolve = n), (this.reject = r));
      });
      appInits = I(oc, { optional: !0 }) ?? [];
      injector = I(he);
      constructor() {}
      runInitializers() {
        if (this.initialized) return;
        let n = [];
        for (let o of this.appInits) {
          let i = eo(this.injector, o);
          if (rc(i)) n.push(i);
          else if ($f(i)) {
            let s = new Promise((a, c) => {
              i.subscribe({ complete: a, error: c });
            });
            n.push(s);
          }
        }
        let r = () => {
          ((this.done = !0), this.resolve());
        };
        (Promise.all(n)
          .then(() => {
            r();
          })
          .catch((o) => {
            this.reject(o);
          }),
          n.length === 0 && r(),
          (this.initialized = !0));
      }
      static ɵfac = function (r) {
        return new (r || e)();
      };
      static ɵprov = W({ token: e, factory: e.ɵfac, providedIn: "root" });
    }
    return e;
  })(),
  Uf = new A("");
function qf() {
  mi(() => {
    let e = "";
    throw new M(600, e);
  });
}
function Wf(e) {
  return e.isBoundToModule;
}
var vE = 10;
var ar = (() => {
  class e {
    _runningTick = !1;
    _destroyed = !1;
    _destroyListeners = [];
    _views = [];
    internalErrorHandler = I(et);
    afterRenderManager = I(zo);
    zonelessEnabled = I(tn);
    rootEffectScheduler = I(ho);
    dirtyFlags = 0;
    tracingSnapshot = null;
    allTestViews = new Set();
    autoDetectTestViews = new Set();
    includeAllTestViews = !1;
    afterTick = new ne();
    get allViews() {
      return [
        ...(this.includeAllTestViews
          ? this.allTestViews
          : this.autoDetectTestViews
        ).keys(),
        ...this._views,
      ];
    }
    get destroyed() {
      return this._destroyed;
    }
    componentTypes = [];
    components = [];
    internalPendingTask = I(Xe);
    get isStable() {
      return this.internalPendingTask.hasPendingTasksObservable.pipe(
        Te((n) => !n),
      );
    }
    constructor() {
      I(pn, { optional: !0 });
    }
    whenStable() {
      let n;
      return new Promise((r) => {
        n = this.isStable.subscribe({
          next: (o) => {
            o && r();
          },
        });
      }).finally(() => {
        n.unsubscribe();
      });
    }
    _injector = I(ce);
    _rendererFactory = null;
    get injector() {
      return this._injector;
    }
    bootstrap(n, r) {
      return this.bootstrapImpl(n, r);
    }
    bootstrapImpl(n, r, o = he.NULL) {
      return this._injector.get(Q).run(() => {
        R(S.BootstrapComponentStart);
        let s = n instanceof ei;
        if (!this._injector.get(ic).done) {
          let h = "";
          throw new M(405, h);
        }
        let c;
        (s ? (c = n) : (c = this._injector.get(sr).resolveComponentFactory(n)),
          this.componentTypes.push(c.componentType));
        let l = Wf(c) ? void 0 : this._injector.get(cn),
          u = r || c.selector,
          d = c.create(o, [], u, l),
          p = d.location.nativeElement,
          f = d.injector.get(Bf, null);
        return (
          f?.registerApplication(p),
          d.onDestroy(() => {
            (this.detachView(d.hostView),
              Bn(this.components, d),
              f?.unregisterApplication(p));
          }),
          this._loadComponent(d),
          R(S.BootstrapComponentEnd, d),
          d
        );
      });
    }
    tick() {
      (this.zonelessEnabled || (this.dirtyFlags |= 1), this._tick());
    }
    _tick() {
      (R(S.ChangeDetectionStart),
        this.tracingSnapshot !== null
          ? this.tracingSnapshot.run(Go.CHANGE_DETECTION, this.tickImpl)
          : this.tickImpl());
    }
    tickImpl = () => {
      if (this._runningTick) throw (R(S.ChangeDetectionEnd), new M(101, !1));
      let n = m(null);
      try {
        ((this._runningTick = !0), this.synchronize());
      } finally {
        ((this._runningTick = !1),
          this.tracingSnapshot?.dispose(),
          (this.tracingSnapshot = null),
          m(n),
          this.afterTick.next(),
          R(S.ChangeDetectionEnd));
      }
    };
    synchronize() {
      this._rendererFactory === null &&
        !this._injector.destroyed &&
        (this._rendererFactory = this._injector.get(Zn, null, {
          optional: !0,
        }));
      let n = 0;
      for (; this.dirtyFlags !== 0 && n++ < vE; ) {
        R(S.ChangeDetectionSyncStart);
        try {
          this.synchronizeOnce();
        } finally {
          R(S.ChangeDetectionSyncEnd);
        }
      }
    }
    synchronizeOnce() {
      this.dirtyFlags & 16 &&
        ((this.dirtyFlags &= -17), this.rootEffectScheduler.flush());
      let n = !1;
      if (this.dirtyFlags & 7) {
        let r = !!(this.dirtyFlags & 1);
        ((this.dirtyFlags &= -8), (this.dirtyFlags |= 8));
        for (let { _lView: o } of this.allViews) {
          if (!r && !Fn(o)) continue;
          let i = r && !this.zonelessEnabled ? 0 : 1;
          (tf(o, i), (n = !0));
        }
        if (
          ((this.dirtyFlags &= -5),
          this.syncDirtyFlagsWithViews(),
          this.dirtyFlags & 23)
        )
          return;
      }
      (n || (this._rendererFactory?.begin?.(), this._rendererFactory?.end?.()),
        this.dirtyFlags & 8 &&
          ((this.dirtyFlags &= -9), this.afterRenderManager.execute()),
        this.syncDirtyFlagsWithViews());
    }
    syncDirtyFlagsWithViews() {
      if (this.allViews.some(({ _lView: n }) => Fn(n))) {
        this.dirtyFlags |= 2;
        return;
      } else this.dirtyFlags &= -8;
    }
    attachView(n) {
      let r = n;
      (this._views.push(r), r.attachToAppRef(this));
    }
    detachView(n) {
      let r = n;
      (Bn(this._views, r), r.detachFromAppRef());
    }
    _loadComponent(n) {
      this.attachView(n.hostView);
      try {
        this.tick();
      } catch (o) {
        this.internalErrorHandler(o);
      }
      (this.components.push(n),
        this._injector.get(Uf, []).forEach((o) => o(n)));
    }
    ngOnDestroy() {
      if (!this._destroyed)
        try {
          (this._destroyListeners.forEach((n) => n()),
            this._views.slice().forEach((n) => n.destroy()));
        } finally {
          ((this._destroyed = !0),
            (this._views = []),
            (this._destroyListeners = []));
        }
    }
    onDestroy(n) {
      return (
        this._destroyListeners.push(n),
        () => Bn(this._destroyListeners, n)
      );
    }
    destroy() {
      if (this._destroyed) throw new M(406, !1);
      let n = this._injector;
      n.destroy && !n.destroyed && n.destroy();
    }
    get viewCount() {
      return this._views.length;
    }
    static ɵfac = function (r) {
      return new (r || e)();
    };
    static ɵprov = W({ token: e, factory: e.ɵfac, providedIn: "root" });
  }
  return e;
})();
function Bn(e, t) {
  let n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
function Gf(e, t) {
  let n = v(),
    r = Ae();
  if (ee(n, r, t)) {
    let o = P(),
      i = Je();
    if (Ko(i, o, n, e, t)) He(i) && Qd(n, i.index);
    else {
      let a = de(i, n);
      Zd(n[O], a, null, i.value, e, t, null);
    }
  }
  return Gf;
}
function zf(e, t, n, r) {
  let o = v(),
    i = Ae();
  if (ee(o, i, t)) {
    let s = P(),
      a = Je();
    Ly(a, o, e, t, n, r);
  }
  return zf;
}
var MS =
  typeof document < "u" &&
  typeof document?.documentElement?.getAnimations == "function";
var Ia = class {
  destroy(t) {}
  updateValue(t, n) {}
  swap(t, n) {
    let r = Math.min(t, n),
      o = Math.max(t, n),
      i = this.detach(o);
    if (o - r > 1) {
      let s = this.detach(r);
      (this.attach(r, i), this.attach(o, s));
    } else this.attach(r, i);
  }
  move(t, n) {
    this.attach(n, this.detach(t));
  }
};
function Ws(e, t, n, r, o) {
  return e === n && Object.is(t, r) ? 1 : Object.is(o(e, t), o(n, r)) ? -1 : 0;
}
function EE(e, t, n, r) {
  let o,
    i,
    s = 0,
    a = e.length - 1,
    c = void 0;
  if (Array.isArray(t)) {
    m(r);
    let l = t.length - 1;
    for (m(null); s <= a && s <= l; ) {
      let u = e.at(s),
        d = t[s],
        p = Ws(s, u, s, d, n);
      if (p !== 0) {
        (p < 0 && e.updateValue(s, d), s++);
        continue;
      }
      let f = e.at(a),
        h = t[l],
        g = Ws(a, f, l, h, n);
      if (g !== 0) {
        (g < 0 && e.updateValue(a, h), a--, l--);
        continue;
      }
      let N = n(s, u),
        w = n(a, f),
        De = n(s, d);
      if (Object.is(De, w)) {
        let ii = n(l, h);
        (Object.is(ii, N)
          ? (e.swap(s, a), e.updateValue(a, h), l--, a--)
          : e.move(a, s),
          e.updateValue(s, d),
          s++);
        continue;
      }
      if (((o ??= new jo()), (i ??= Fu(e, s, a, n)), Da(e, o, s, De)))
        (e.updateValue(s, d), s++, a++);
      else if (i.has(De)) (o.set(N, e.detach(s)), a--);
      else {
        let ii = e.create(s, t[s]);
        (e.attach(s, ii), s++, a++);
      }
    }
    for (; s <= l; ) (Lu(e, o, n, s, t[s]), s++);
  } else if (t != null) {
    m(r);
    let l = t[Symbol.iterator]();
    m(null);
    let u = l.next();
    for (; !u.done && s <= a; ) {
      let d = e.at(s),
        p = u.value,
        f = Ws(s, d, s, p, n);
      if (f !== 0) (f < 0 && e.updateValue(s, p), s++, (u = l.next()));
      else {
        ((o ??= new jo()), (i ??= Fu(e, s, a, n)));
        let h = n(s, p);
        if (Da(e, o, s, h)) (e.updateValue(s, p), s++, a++, (u = l.next()));
        else if (!i.has(h))
          (e.attach(s, e.create(s, p)), s++, a++, (u = l.next()));
        else {
          let g = n(s, d);
          (o.set(g, e.detach(s)), a--);
        }
      }
    }
    for (; !u.done; ) (Lu(e, o, n, e.length, u.value), (u = l.next()));
  }
  for (; s <= a; ) e.destroy(e.detach(a--));
  o?.forEach((l) => {
    e.destroy(l);
  });
}
function Da(e, t, n, r) {
  return t !== void 0 && t.has(r)
    ? (e.attach(n, t.get(r)), t.delete(r), !0)
    : !1;
}
function Lu(e, t, n, r, o) {
  if (Da(e, t, r, n(r, o))) e.updateValue(r, o);
  else {
    let i = e.create(r, o);
    e.attach(r, i);
  }
}
function Fu(e, t, n, r) {
  let o = new Set();
  for (let i = t; i <= n; i++) o.add(r(i, e.at(i)));
  return o;
}
var jo = class {
  kvMap = new Map();
  _vMap = void 0;
  has(t) {
    return this.kvMap.has(t);
  }
  delete(t) {
    if (!this.has(t)) return !1;
    let n = this.kvMap.get(t);
    return (
      this._vMap !== void 0 && this._vMap.has(n)
        ? (this.kvMap.set(t, this._vMap.get(n)), this._vMap.delete(n))
        : this.kvMap.delete(t),
      !0
    );
  }
  get(t) {
    return this.kvMap.get(t);
  }
  set(t, n) {
    if (this.kvMap.has(t)) {
      let r = this.kvMap.get(t);
      this._vMap === void 0 && (this._vMap = new Map());
      let o = this._vMap;
      for (; o.has(r); ) r = o.get(r);
      o.set(r, n);
    } else this.kvMap.set(t, n);
  }
  forEach(t) {
    for (let [n, r] of this.kvMap)
      if ((t(r, n), this._vMap !== void 0)) {
        let o = this._vMap;
        for (; o.has(r); ) ((r = o.get(r)), t(r, n));
      }
  }
};
function IE(e, t, n, r, o, i, s, a) {
  rt("NgControlFlow");
  let c = v(),
    l = P(),
    u = se(l.consts, i);
  return (ln(c, l, e, t, n, r, o, u, 256, s, a), sc);
}
function sc(e, t, n, r, o, i, s, a) {
  rt("NgControlFlow");
  let c = v(),
    l = P(),
    u = se(l.consts, i);
  return (ln(c, l, e, t, n, r, o, u, 512, s, a), sc);
}
function DE(e, t) {
  rt("NgControlFlow");
  let n = v(),
    r = Ae(),
    o = n[r] !== ae ? n[r] : -1,
    i = o !== -1 ? Vo(n, L + o) : void 0,
    s = 0;
  if (ee(n, r, e)) {
    let a = m(null);
    try {
      if ((i !== void 0 && cf(i, s), e !== -1)) {
        let c = L + e,
          l = Vo(n, c),
          u = wa(n[y], c),
          d = uf(l, u, n),
          p = or(n, u, t, { dehydratedView: d });
        ir(l, p, s, an(u, d));
      }
    } finally {
      m(a);
    }
  } else if (i !== void 0) {
    let a = af(i, s);
    a !== void 0 && (a[j] = t);
  }
}
var Ca = class {
  lContainer;
  $implicit;
  $index;
  constructor(t, n, r) {
    ((this.lContainer = t), (this.$implicit = n), (this.$index = r));
  }
  get $count() {
    return this.lContainer.length - F;
  }
};
function CE(e, t) {
  return t;
}
var ba = class {
  hasEmptyBlock;
  trackByFn;
  liveCollection;
  constructor(t, n, r) {
    ((this.hasEmptyBlock = t), (this.trackByFn = n), (this.liveCollection = r));
  }
};
function bE(e, t, n, r, o, i, s, a, c, l, u, d, p) {
  rt("NgControlFlow");
  let f = v(),
    h = P(),
    g = c !== void 0,
    N = v(),
    w = a ? s.bind(N[J][j]) : s,
    De = new ba(g, w);
  ((N[L + e] = De),
    ln(f, h, e + 1, t, n, r, o, se(h.consts, i), 256),
    g && ln(f, h, e + 2, c, l, u, d, se(h.consts, p), 512));
}
var Ta = class extends Ia {
  lContainer;
  hostLView;
  templateTNode;
  operationsCounter = void 0;
  needsIndexUpdate = !1;
  constructor(t, n, r) {
    (super(),
      (this.lContainer = t),
      (this.hostLView = n),
      (this.templateTNode = r));
  }
  get length() {
    return this.lContainer.length - F;
  }
  at(t) {
    return this.getLView(t)[j].$implicit;
  }
  attach(t, n) {
    let r = n[vt];
    ((this.needsIndexUpdate ||= t !== this.length),
      ir(this.lContainer, n, t, an(this.templateTNode, r)),
      wE(this.lContainer, t));
  }
  detach(t) {
    return (
      (this.needsIndexUpdate ||= t !== this.length - 1),
      _E(this.lContainer, t),
      ME(this.lContainer, t)
    );
  }
  create(t, n) {
    let r = Ao(this.lContainer, this.templateTNode.tView.ssrId);
    return or(
      this.hostLView,
      this.templateTNode,
      new Ca(this.lContainer, n, t),
      { dehydratedView: r },
    );
  }
  destroy(t) {
    Qo(t[y], t);
  }
  updateValue(t, n) {
    this.getLView(t)[j].$implicit = n;
  }
  reset() {
    this.needsIndexUpdate = !1;
  }
  updateIndexes() {
    if (this.needsIndexUpdate)
      for (let t = 0; t < this.length; t++) this.getLView(t)[j].$index = t;
  }
  getLView(t) {
    return NE(this.lContainer, t);
  }
};
function TE(e) {
  let t = m(null),
    n = Be();
  try {
    let r = v(),
      o = r[y],
      i = r[n],
      s = n + 1,
      a = Vo(r, s);
    if (i.liveCollection === void 0) {
      let l = wa(o, s);
      i.liveCollection = new Ta(a, r, l);
    } else i.liveCollection.reset();
    let c = i.liveCollection;
    if ((EE(c, e, i.trackByFn, t), c.updateIndexes(), i.hasEmptyBlock)) {
      let l = Ae(),
        u = c.length === 0;
      if (ee(r, l, u)) {
        let d = n + 2,
          p = Vo(r, d);
        if (u) {
          let f = wa(o, d),
            h = uf(p, f, r),
            g = or(r, f, void 0, { dehydratedView: h });
          ir(p, g, 0, an(f, h));
        } else (o.firstUpdatePass && sv(p), cf(p, 0));
      }
    }
  } finally {
    m(t);
  }
}
function Vo(e, t) {
  return e[t];
}
function wE(e, t) {
  if (e.length <= F) return;
  let n = F + t,
    r = e[n],
    o = r ? r[Ct] : void 0;
  if (
    r &&
    o &&
    o.detachedLeaveAnimationFns &&
    o.detachedLeaveAnimationFns.length > 0
  ) {
    let i = r[je];
    (gy(i, o), qn.delete(r[Ve]), (o.detachedLeaveAnimationFns = void 0));
  }
}
function _E(e, t) {
  if (e.length <= F) return;
  let n = F + t,
    r = e[n],
    o = r ? r[Ct] : void 0;
  o && o.leave && o.leave.size > 0 && (o.detachedLeaveAnimationFns = []);
}
function ME(e, t) {
  return zn(e, t);
}
function NE(e, t) {
  return af(e, t);
}
function wa(e, t) {
  return Ln(e, t);
}
function Qf(e, t, n) {
  let r = v(),
    o = Ae();
  if (ee(r, o, t)) {
    let i = P(),
      s = Je();
    Gd(s, r, e, t, r[O], n);
  }
  return Qf;
}
function _a(e, t, n, r, o) {
  Ko(t, e, n, o ? "class" : "style", r);
}
function ac(e, t, n, r) {
  let o = v(),
    i = o[y],
    s = e + L,
    a = i.firstCreatePass ? Za(s, o, 2, t, Wa, oo(), n, r) : i.data[s];
  if ((Ga(a, o, e, t, Kf), Kt(a))) {
    let c = o[y];
    (Yo(c, o, a), Ra(c, a, o));
  }
  return (r != null && rr(o, a), ac);
}
function cc() {
  let e = P(),
    t = V(),
    n = za(t);
  return (
    e.firstCreatePass && Ya(e, n),
    Cs(n) && bs(),
    Is(),
    n.classesWithoutHost != null &&
      Hg(n) &&
      _a(e, n, v(), n.classesWithoutHost, !0),
    n.stylesWithoutHost != null &&
      Bg(n) &&
      _a(e, n, v(), n.stylesWithoutHost, !1),
    cc
  );
}
function Zf(e, t, n, r) {
  return (ac(e, t, n, r), cc(), Zf);
}
function lc(e, t, n, r) {
  let o = v(),
    i = o[y],
    s = e + L,
    a = i.firstCreatePass ? Cv(s, i, 2, t, n, r) : i.data[s];
  return (Ga(a, o, e, t, Kf), r != null && rr(o, a), lc);
}
function uc() {
  let e = V(),
    t = za(e);
  return (Cs(t) && bs(), Is(), uc);
}
function Yf(e, t, n, r) {
  return (lc(e, t, n, r), uc(), Yf);
}
var Kf = (e, t, n, r, o) => (Vn(!0), Nd(t[O], r, Yl()));
function dc(e, t, n) {
  let r = v(),
    o = r[y],
    i = e + L,
    s = o.firstCreatePass
      ? Za(i, r, 8, "ng-container", Wa, oo(), t, n)
      : o.data[i];
  if ((Ga(s, r, e, "ng-container", SE), Kt(s))) {
    let a = r[y];
    (Yo(a, r, s), Ra(a, s, r));
  }
  return (n != null && rr(r, s), dc);
}
function fc() {
  let e = P(),
    t = V(),
    n = za(t);
  return (e.firstCreatePass && Ya(e, n), fc);
}
function Jf(e, t, n) {
  return (dc(e, t, n), fc(), Jf);
}
var SE = (e, t, n, r, o) => (Vn(!0), Um(t[O], ""));
function xE() {
  return v();
}
function Xf(e, t, n) {
  let r = v(),
    o = Ae();
  if (ee(r, o, t)) {
    let i = P(),
      s = Je();
    zd(s, r, e, t, r[O], n);
  }
  return Xf;
}
var cr = "en-US";
var AE = cr;
function ep(e) {
  typeof e == "string" && (AE = e.toLowerCase().replace(/_/g, "-"));
}
function tp(e, t, n) {
  let r = v(),
    o = P(),
    i = V();
  return (rp(o, r, r[O], i, e, t, n), tp);
}
function np(e, t, n) {
  let r = v(),
    o = P(),
    i = V();
  return ((i.type & 3 || n) && vf(i, o, r, n, r[O], e, t, bo(i, r, t)), np);
}
function rp(e, t, n, r, o, i, s) {
  let a = !0,
    c = null;
  if (
    ((r.type & 3 || s) &&
      ((c ??= bo(r, t, i)), vf(r, e, t, s, n, o, i, c) && (a = !1)),
    a)
  ) {
    let l = r.outputs?.[o],
      u = r.hostDirectiveOutputs?.[o];
    if (u && u.length)
      for (let d = 0; d < u.length; d += 2) {
        let p = u[d],
          f = u[d + 1];
        ((c ??= bo(r, t, i)), Nu(r, t, p, f, o, c));
      }
    if (l && l.length)
      for (let d of l) ((c ??= bo(r, t, i)), Nu(r, t, d, o, o, c));
  }
}
function RE(e = 1) {
  return zl(e);
}
function kE(e, t) {
  let n = null,
    r = ey(e);
  for (let o = 0; o < t.length; o++) {
    let i = t[o];
    if (i === "*") {
      n = o;
      continue;
    }
    if (r === null ? Od(e, i, !0) : ry(r, i)) return o;
  }
  return n;
}
function OE(e) {
  let t = v()[J][K];
  if (!t.projection) {
    let n = e ? e.length : 1,
      r = (t.projection = yl(n, null)),
      o = r.slice(),
      i = t.child;
    for (; i !== null; ) {
      if (i.type !== 128) {
        let s = e ? kE(i, e) : 0;
        s !== null &&
          (o[s] ? (o[s].projectionNext = i) : (r[s] = i), (o[s] = i));
      }
      i = i.next;
    }
  }
}
function PE(e, t = 0, n, r, o, i) {
  let s = v(),
    a = P(),
    c = r ? e + 1 : null;
  c !== null && ln(s, a, c, r, o, i, null, n);
  let l = hn(a, L + e, 16, null, n || null);
  (l.projection === null && (l.projection = t), _s());
  let d = !s[vt] || Ds();
  s[J][K].projection[l.projection] === null && c !== null
    ? LE(s, a, c)
    : d && !$o(l) && _y(a, s, l);
}
function LE(e, t, n) {
  let r = L + n,
    o = t.data[r],
    i = e[r],
    s = Ao(i, o.tView.ssrId),
    a = or(e, o, void 0, { dehydratedView: s });
  ir(i, a, 0, an(o, s));
}
function op(e, t, n, r) {
  return (_f(e, t, n, r), op);
}
function ip(e, t, n) {
  return (wf(e, t, n), ip);
}
function FE(e) {
  let t = v(),
    n = P(),
    r = ao();
  jn(r + 1);
  let o = Ja(n, r);
  if (e.dirty && Ml(t) === ((o.metadata.flags & 2) === 2)) {
    if (o.matches === null) e.reset([]);
    else {
      let i = Nf(t, r);
      (e.reset(i, sd), e.notifyOnChanges());
    }
    return !0;
  }
  return !1;
}
function jE() {
  return Ka(v(), ao());
}
function sp(e, t, n, r, o) {
  return (xf(t, _f(e, n, r, o)), sp);
}
function ap(e, t, n, r) {
  return (xf(e, wf(t, n, r)), ap);
}
function VE(e = 1) {
  jn(ao() + e);
}
function HE(e) {
  let t = Fl();
  return _l(t, L + e);
}
function vo(e, t) {
  return (e << 17) | (t << 2);
}
function St(e) {
  return (e >> 17) & 32767;
}
function BE(e) {
  return (e & 2) == 2;
}
function $E(e, t) {
  return (e & 131071) | (t << 17);
}
function Ma(e) {
  return e | 2;
}
function un(e) {
  return (e & 131068) >> 2;
}
function Gs(e, t) {
  return (e & -131069) | (t << 2);
}
function UE(e) {
  return (e & 1) === 1;
}
function Na(e) {
  return e | 1;
}
function qE(e, t, n, r, o, i) {
  let s = i ? t.classBindings : t.styleBindings,
    a = St(s),
    c = un(s);
  e[r] = n;
  let l = !1,
    u;
  if (Array.isArray(n)) {
    let d = n;
    ((u = d[1]), (u === null || zt(d, u) > 0) && (l = !0));
  } else u = n;
  if (o)
    if (c !== 0) {
      let p = St(e[a + 1]);
      ((e[r + 1] = vo(p, a)),
        p !== 0 && (e[p + 1] = Gs(e[p + 1], r)),
        (e[a + 1] = $E(e[a + 1], r)));
    } else
      ((e[r + 1] = vo(a, 0)), a !== 0 && (e[a + 1] = Gs(e[a + 1], r)), (a = r));
  else
    ((e[r + 1] = vo(c, 0)),
      a === 0 ? (a = r) : (e[c + 1] = Gs(e[c + 1], r)),
      (c = r));
  (l && (e[r + 1] = Ma(e[r + 1])),
    ju(e, u, r, !0),
    ju(e, u, r, !1),
    WE(t, u, e, r, i),
    (s = vo(a, c)),
    i ? (t.classBindings = s) : (t.styleBindings = s));
}
function WE(e, t, n, r, o) {
  let i = o ? e.residualClasses : e.residualStyles;
  i != null &&
    typeof t == "string" &&
    zt(i, t) >= 0 &&
    (n[r + 1] = Na(n[r + 1]));
}
function ju(e, t, n, r) {
  let o = e[n + 1],
    i = t === null,
    s = r ? St(o) : un(o),
    a = !1;
  for (; s !== 0 && (a === !1 || i); ) {
    let c = e[s],
      l = e[s + 1];
    (GE(c, t) && ((a = !0), (e[s + 1] = r ? Na(l) : Ma(l))),
      (s = r ? St(l) : un(l)));
  }
  a && (e[n + 1] = r ? Ma(o) : Na(o));
}
function GE(e, t) {
  return e === null || t == null || (Array.isArray(e) ? e[1] : e) === t
    ? !0
    : Array.isArray(e) && typeof t == "string"
      ? zt(e, t) >= 0
      : !1;
}
var U = { textEnd: 0, key: 0, keyEnd: 0, value: 0, valueEnd: 0 };
function cp(e) {
  return e.substring(U.key, U.keyEnd);
}
function zE(e) {
  return e.substring(U.value, U.valueEnd);
}
function QE(e) {
  return (dp(e), lp(e, dn(e, 0, U.textEnd)));
}
function lp(e, t) {
  let n = U.textEnd;
  return n === t ? -1 : ((t = U.keyEnd = YE(e, (U.key = t), n)), dn(e, t, n));
}
function ZE(e) {
  return (dp(e), up(e, dn(e, 0, U.textEnd)));
}
function up(e, t) {
  let n = U.textEnd,
    r = (U.key = dn(e, t, n));
  return n === r
    ? -1
    : ((r = U.keyEnd = KE(e, r, n)),
      (r = Vu(e, r, n, 58)),
      (r = U.value = dn(e, r, n)),
      (r = U.valueEnd = JE(e, r, n)),
      Vu(e, r, n, 59));
}
function dp(e) {
  ((U.key = 0),
    (U.keyEnd = 0),
    (U.value = 0),
    (U.valueEnd = 0),
    (U.textEnd = e.length));
}
function dn(e, t, n) {
  for (; t < n && e.charCodeAt(t) <= 32; ) t++;
  return t;
}
function YE(e, t, n) {
  for (; t < n && e.charCodeAt(t) > 32; ) t++;
  return t;
}
function KE(e, t, n) {
  let r;
  for (
    ;
    t < n &&
    ((r = e.charCodeAt(t)) === 45 ||
      r === 95 ||
      ((r & -33) >= 65 && (r & -33) <= 90) ||
      (r >= 48 && r <= 57));
  )
    t++;
  return t;
}
function Vu(e, t, n, r) {
  return ((t = dn(e, t, n)), t < n && t++, t);
}
function JE(e, t, n) {
  let r = -1,
    o = -1,
    i = -1,
    s = t,
    a = s;
  for (; s < n; ) {
    let c = e.charCodeAt(s++);
    if (c === 59) return a;
    (c === 34 || c === 39
      ? (a = s = Hu(e, c, s, n))
      : t === s - 4 && i === 85 && o === 82 && r === 76 && c === 40
        ? (a = s = Hu(e, 41, s, n))
        : c > 32 && (a = s),
      (i = o),
      (o = r),
      (r = c & -33));
  }
  return a;
}
function Hu(e, t, n, r) {
  let o = -1,
    i = n;
  for (; i < r; ) {
    let s = e.charCodeAt(i++);
    if (s == t && o !== 92) return i;
    s == 92 && o === 92 ? (o = 0) : (o = s);
  }
  throw new Error();
}
function fp(e, t, n) {
  return (hp(e, t, n, !1), fp);
}
function pp(e, t) {
  return (hp(e, t, null, !0), pp);
}
function XE(e) {
  gp(vp, eI, e, !1);
}
function eI(e, t) {
  for (let n = ZE(t); n >= 0; n = up(t, n)) vp(e, cp(t), zE(t));
}
function tI(e) {
  gp(cI, nI, e, !0);
}
function nI(e, t) {
  for (let n = QE(t); n >= 0; n = lp(t, n)) On(e, cp(t), !0);
}
function hp(e, t, n, r) {
  let o = v(),
    i = P(),
    s = io(2);
  if ((i.firstUpdatePass && yp(i, e, s, r), t !== ae && ee(o, s, t))) {
    let a = i.data[Be()];
    Ep(i, a, o, o[O], e, (o[s + 1] = uI(t, n)), r, s);
  }
}
function gp(e, t, n, r) {
  let o = P(),
    i = io(2);
  o.firstUpdatePass && yp(o, null, i, r);
  let s = v();
  if (n !== ae && ee(s, i, n)) {
    let a = o.data[Be()];
    if (Ip(a, r) && !mp(o, i)) {
      let c = r ? a.classesWithoutHost : a.stylesWithoutHost;
      (c !== null && (n = Wr(c, n || "")), _a(o, a, s, n, r));
    } else lI(o, a, s, s[O], s[i + 1], (s[i + 1] = aI(e, t, n)), r, i);
  }
}
function mp(e, t) {
  return t >= e.expandoStartIndex;
}
function yp(e, t, n, r) {
  let o = e.data;
  if (o[n + 1] === null) {
    let i = o[Be()],
      s = mp(e, n);
    (Ip(i, r) && t === null && !s && (t = !1),
      (t = rI(o, i, t, r)),
      qE(o, i, t, n, s, r));
  }
}
function rI(e, t, n, r) {
  let o = Ul(e),
    i = r ? t.residualClasses : t.residualStyles;
  if (o === null)
    (r ? t.classBindings : t.styleBindings) === 0 &&
      ((n = zs(null, e, t, n, r)), (n = Jn(n, t.attrs, r)), (i = null));
  else {
    let s = t.directiveStylingLast;
    if (s === -1 || e[s] !== o)
      if (((n = zs(o, e, t, n, r)), i === null)) {
        let c = oI(e, t, r);
        c !== void 0 &&
          Array.isArray(c) &&
          ((c = zs(null, e, t, c[1], r)),
          (c = Jn(c, t.attrs, r)),
          iI(e, t, r, c));
      } else i = sI(e, t, r);
  }
  return (
    i !== void 0 && (r ? (t.residualClasses = i) : (t.residualStyles = i)),
    n
  );
}
function oI(e, t, n) {
  let r = n ? t.classBindings : t.styleBindings;
  if (un(r) !== 0) return e[St(r)];
}
function iI(e, t, n, r) {
  let o = n ? t.classBindings : t.styleBindings;
  e[St(o)] = r;
}
function sI(e, t, n) {
  let r,
    o = t.directiveEnd;
  for (let i = 1 + t.directiveStylingLast; i < o; i++) {
    let s = e[i].hostAttrs;
    r = Jn(r, s, n);
  }
  return Jn(r, t.attrs, n);
}
function zs(e, t, n, r, o) {
  let i = null,
    s = n.directiveEnd,
    a = n.directiveStylingLast;
  for (
    a === -1 ? (a = n.directiveStart) : a++;
    a < s && ((i = t[a]), (r = Jn(r, i.hostAttrs, o)), i !== e);
  )
    a++;
  return (e !== null && (n.directiveStylingLast = a), r);
}
function Jn(e, t, n) {
  let r = n ? 1 : 2,
    o = -1;
  if (t !== null)
    for (let i = 0; i < t.length; i++) {
      let s = t[i];
      typeof s == "number"
        ? (o = s)
        : o === r &&
          (Array.isArray(e) || (e = e === void 0 ? [] : ["", e]),
          On(e, s, n ? !0 : t[++i]));
    }
  return e === void 0 ? null : e;
}
function aI(e, t, n) {
  if (n == null || n === "") return Y;
  let r = [],
    o = xt(n);
  if (Array.isArray(o)) for (let i = 0; i < o.length; i++) e(r, o[i], !0);
  else if (typeof o == "object")
    for (let i in o) o.hasOwnProperty(i) && e(r, i, o[i]);
  else typeof o == "string" && t(r, o);
  return r;
}
function vp(e, t, n) {
  On(e, t, xt(n));
}
function cI(e, t, n) {
  let r = String(t);
  r !== "" && !r.includes(" ") && On(e, r, n);
}
function lI(e, t, n, r, o, i, s, a) {
  o === ae && (o = Y);
  let c = 0,
    l = 0,
    u = 0 < o.length ? o[0] : null,
    d = 0 < i.length ? i[0] : null;
  for (; u !== null || d !== null; ) {
    let p = c < o.length ? o[c + 1] : void 0,
      f = l < i.length ? i[l + 1] : void 0,
      h = null,
      g;
    (u === d
      ? ((c += 2), (l += 2), p !== f && ((h = d), (g = f)))
      : d === null || (u !== null && u < d)
        ? ((c += 2), (h = u))
        : ((l += 2), (h = d), (g = f)),
      h !== null && Ep(e, t, n, r, h, g, s, a),
      (u = c < o.length ? o[c] : null),
      (d = l < i.length ? i[l] : null));
  }
}
function Ep(e, t, n, r, o, i, s, a) {
  if (!(t.type & 3)) return;
  let c = e.data,
    l = c[a + 1],
    u = UE(l) ? Bu(c, t, n, o, un(l), s) : void 0;
  if (!Ho(u)) {
    Ho(i) || (BE(l) && (i = Bu(c, null, n, o, a, s)));
    let d = hs(Be(), n);
    Ny(r, s, d, o, i);
  }
}
function Bu(e, t, n, r, o, i) {
  let s = t === null,
    a;
  for (; o > 0; ) {
    let c = e[o],
      l = Array.isArray(c),
      u = l ? c[1] : c,
      d = u === null,
      p = n[o + 1];
    p === ae && (p = d ? Y : void 0);
    let f = d ? Jr(p, r) : u === r ? p : void 0;
    if ((l && !Ho(f) && (f = Jr(c, r)), Ho(f) && ((a = f), s))) return a;
    let h = e[o + 1];
    o = s ? St(h) : un(h);
  }
  if (t !== null) {
    let c = i ? t.residualClasses : t.residualStyles;
    c != null && (a = Jr(c, r));
  }
  return a;
}
function Ho(e) {
  return e !== void 0;
}
function uI(e, t) {
  return (
    e == null ||
      e === "" ||
      (typeof t == "string"
        ? (e = e + t)
        : typeof e == "object" && (e = Le(xt(e)))),
    e
  );
}
function Ip(e, t) {
  return (e.flags & (t ? 8 : 16)) !== 0;
}
function dI(e, t = "") {
  let n = v(),
    r = P(),
    o = e + L,
    i = r.firstCreatePass ? hn(r, o, 1, t, null) : r.data[o],
    s = fI(r, n, i, t, e);
  ((n[o] = s), uo() && Ua(r, n, s, i), Xt(i, !1));
}
var fI = (e, t, n, r, o) => (Vn(!0), Bm(t[O], r));
function Dp(e, t, n, r = "") {
  return ee(e, Ae(), n) ? t + Qe(n) + r : ae;
}
function pI(e, t, n, r, o, i = "") {
  let s = jl(),
    a = mf(e, s, n, o);
  return (io(2), a ? t + Qe(n) + r + Qe(o) + i : ae);
}
function Cp(e) {
  return (pc("", e), Cp);
}
function pc(e, t, n) {
  let r = v(),
    o = Dp(r, e, t, n);
  return (o !== ae && hI(r, Be(), o), pc);
}
function hI(e, t, n) {
  let r = hs(t, e);
  $m(e[O], r, n);
}
function bp(e, t, n) {
  nc(t) && (t = t());
  let r = v(),
    o = Ae();
  if (ee(r, o, t)) {
    let i = P(),
      s = Je();
    Gd(s, r, e, t, r[O], n);
  }
  return bp;
}
function gI(e, t) {
  let n = nc(e);
  return (n && e.set(t), n);
}
function Tp(e, t) {
  let n = v(),
    r = P(),
    o = V();
  return (rp(r, n, n[O], o, e, t), Tp);
}
function mI(e, t, n = "") {
  return Dp(v(), e, t, n);
}
function yI(e, t, n, r, o = "") {
  return pI(v(), e, t, n, r, o);
}
function $u(e, t, n) {
  let r = P();
  r.firstCreatePass && wp(t, r.data, r.blueprint, Ee(e), n);
}
function wp(e, t, n, r, o) {
  if (((e = B(e)), Array.isArray(e)))
    for (let i = 0; i < e.length; i++) wp(e[i], t, n, r, o);
  else {
    let i = P(),
      s = v(),
      a = V(),
      c = ht(e) ? e : B(e.provide),
      l = cs(e),
      u = a.providerIndexes & 1048575,
      d = a.directiveStart,
      p = a.providerIndexes >> 20;
    if (ht(e) || !e.multi) {
      let f = new Mt(l, o, ti, null),
        h = Zs(c, t, o ? u : u + p, d);
      h === -1
        ? (Ks(Mo(a, s), i, c),
          Qs(i, e, t.length),
          t.push(c),
          a.directiveStart++,
          a.directiveEnd++,
          o && (a.providerIndexes += 1048576),
          n.push(f),
          s.push(f))
        : ((n[h] = f), (s[h] = f));
    } else {
      let f = Zs(c, t, u + p, d),
        h = Zs(c, t, u, u + p),
        g = f >= 0 && n[f],
        N = h >= 0 && n[h];
      if ((o && !N) || (!o && !g)) {
        Ks(Mo(a, s), i, c);
        let w = II(o ? EI : vI, n.length, o, r, l, e);
        (!o && N && (n[h].providerFactory = w),
          Qs(i, e, t.length, 0),
          t.push(c),
          a.directiveStart++,
          a.directiveEnd++,
          o && (a.providerIndexes += 1048576),
          n.push(w),
          s.push(w));
      } else {
        let w = _p(n[o ? h : f], l, !o && r);
        Qs(i, e, f > -1 ? f : h, w);
      }
      !o && r && N && n[h].componentProviders++;
    }
  }
}
function Qs(e, t, n, r) {
  let o = ht(t),
    i = Cl(t);
  if (o || i) {
    let c = (i ? B(t.useClass) : t).prototype.ngOnDestroy;
    if (c) {
      let l = e.destroyHooks || (e.destroyHooks = []);
      if (!o && t.multi) {
        let u = l.indexOf(n);
        u === -1 ? l.push(n, [r, c]) : l[u + 1].push(r, c);
      } else l.push(n, c);
    }
  }
}
function _p(e, t, n) {
  return (n && e.componentProviders++, e.multi.push(t) - 1);
}
function Zs(e, t, n, r) {
  for (let o = n; o < r; o++) if (t[o] === e) return o;
  return -1;
}
function vI(e, t, n, r, o) {
  return Sa(this.multi, []);
}
function EI(e, t, n, r, o) {
  let i = this.multi,
    s;
  if (this.providerFactory) {
    let a = this.providerFactory.componentProviders,
      c = $n(r, r[y], this.providerFactory.index, o);
    ((s = c.slice(0, a)), Sa(i, s));
    for (let l = a; l < c.length; l++) s.push(c[l]);
  } else ((s = []), Sa(i, s));
  return s;
}
function Sa(e, t) {
  for (let n = 0; n < e.length; n++) {
    let r = e[n];
    t.push(r());
  }
  return t;
}
function II(e, t, n, r, o, i) {
  let s = new Mt(e, n, ti, null);
  return (
    (s.multi = []),
    (s.index = t),
    (s.componentProviders = 0),
    _p(s, o, r && !n),
    s
  );
}
function DI(e, t) {
  return (n) => {
    ((n.providersResolver = (r, o) => $u(r, o ? o(e) : e, !1)),
      t && (n.viewProvidersResolver = (r, o) => $u(r, o ? o(t) : t, !0)));
  };
}
function CI(e, t, n) {
  return TI(v(), Ns(), e, t, n);
}
function bI(e, t, n, r) {
  return wI(v(), Ns(), e, t, n, r);
}
function Mp(e, t) {
  let n = e[t];
  return n === ae ? void 0 : n;
}
function TI(e, t, n, r, o, i) {
  let s = t + n;
  return ee(e, s, o) ? gf(e, s + 1, i ? r.call(i, o) : r(o)) : Mp(e, s + 1);
}
function wI(e, t, n, r, o, i, s) {
  let a = t + n;
  return mf(e, a, o, i)
    ? gf(e, a + 2, s ? r.call(s, o, i) : r(o, i))
    : Mp(e, a + 2);
}
function _I(e, t) {
  return Xo(e, t);
}
var Bo = class {
    ngModuleFactory;
    componentFactories;
    constructor(t, n) {
      ((this.ngModuleFactory = t), (this.componentFactories = n));
    }
  },
  MI = (() => {
    class e {
      compileModuleSync(n) {
        return new Fo(n);
      }
      compileModuleAsync(n) {
        return Promise.resolve(this.compileModuleSync(n));
      }
      compileModuleAndAllComponentsSync(n) {
        let r = this.compileModuleSync(n),
          o = Xi(n),
          i = Rd(o.declarations).reduce((s, a) => {
            let c = Me(a);
            return (c && s.push(new nt(c)), s);
          }, []);
        return new Bo(r, i);
      }
      compileModuleAndAllComponentsAsync(n) {
        return Promise.resolve(this.compileModuleAndAllComponentsSync(n));
      }
      clearCache() {}
      clearCacheFor(n) {}
      getModuleId(n) {}
      static ɵfac = function (r) {
        return new (r || e)();
      };
      static ɵprov = W({ token: e, factory: e.ɵfac, providedIn: "root" });
    }
    return e;
  })();
var Np = (() => {
  class e {
    applicationErrorHandler = I(et);
    appRef = I(ar);
    taskService = I(Xe);
    ngZone = I(Q);
    zonelessEnabled = I(tn);
    tracing = I(pn, { optional: !0 });
    zoneIsDefined = typeof Zone < "u" && !!Zone.root.run;
    schedulerTickApplyArgs = [{ data: { __scheduler_tick__: !0 } }];
    subscriptions = new H();
    angularZoneId = this.zoneIsDefined ? this.ngZone._inner?.get(Sn) : null;
    scheduleInRootZone =
      !this.zonelessEnabled &&
      this.zoneIsDefined &&
      (I(po, { optional: !0 }) ?? !1);
    cancelScheduledCallback = null;
    useMicrotaskScheduler = !1;
    runningTick = !1;
    pendingRenderTaskId = null;
    constructor() {
      (this.subscriptions.add(
        this.appRef.afterTick.subscribe(() => {
          let n = this.taskService.add();
          if (
            !this.runningTick &&
            (this.cleanup(),
            !this.zonelessEnabled || this.appRef.includeAllTestViews)
          ) {
            this.taskService.remove(n);
            return;
          }
          (this.switchToMicrotaskScheduler(), this.taskService.remove(n));
        }),
      ),
        this.subscriptions.add(
          this.ngZone.onUnstable.subscribe(() => {
            this.runningTick || this.cleanup();
          }),
        ));
    }
    switchToMicrotaskScheduler() {
      this.ngZone.runOutsideAngular(() => {
        let n = this.taskService.add();
        ((this.useMicrotaskScheduler = !0),
          queueMicrotask(() => {
            ((this.useMicrotaskScheduler = !1), this.taskService.remove(n));
          }));
      });
    }
    notify(n) {
      if (!this.zonelessEnabled && n === 5) return;
      switch (n) {
        case 0: {
          this.appRef.dirtyFlags |= 2;
          break;
        }
        case 3:
        case 2:
        case 4:
        case 5:
        case 1: {
          this.appRef.dirtyFlags |= 4;
          break;
        }
        case 6: {
          this.appRef.dirtyFlags |= 2;
          break;
        }
        case 12: {
          this.appRef.dirtyFlags |= 16;
          break;
        }
        case 13: {
          this.appRef.dirtyFlags |= 2;
          break;
        }
        case 11:
          break;
        default:
          this.appRef.dirtyFlags |= 8;
      }
      if (
        ((this.appRef.tracingSnapshot =
          this.tracing?.snapshot(this.appRef.tracingSnapshot) ?? null),
        !this.shouldScheduleTick())
      )
        return;
      let r = this.useMicrotaskScheduler ? Xl : Os;
      ((this.pendingRenderTaskId = this.taskService.add()),
        this.scheduleInRootZone
          ? (this.cancelScheduledCallback = Zone.root.run(() =>
              r(() => this.tick()),
            ))
          : (this.cancelScheduledCallback = this.ngZone.runOutsideAngular(() =>
              r(() => this.tick()),
            )));
    }
    shouldScheduleTick() {
      return !(
        this.appRef.destroyed ||
        this.pendingRenderTaskId !== null ||
        this.runningTick ||
        this.appRef._runningTick ||
        (!this.zonelessEnabled &&
          this.zoneIsDefined &&
          Zone.current.get(Sn + this.angularZoneId))
      );
    }
    tick() {
      if (this.runningTick || this.appRef.destroyed) return;
      if (this.appRef.dirtyFlags === 0) {
        this.cleanup();
        return;
      }
      !this.zonelessEnabled &&
        this.appRef.dirtyFlags & 7 &&
        (this.appRef.dirtyFlags |= 1);
      let n = this.taskService.add();
      try {
        this.ngZone.run(
          () => {
            ((this.runningTick = !0), this.appRef._tick());
          },
          void 0,
          this.schedulerTickApplyArgs,
        );
      } catch (r) {
        this.applicationErrorHandler(r);
      } finally {
        (this.taskService.remove(n), this.cleanup());
      }
    }
    ngOnDestroy() {
      (this.subscriptions.unsubscribe(), this.cleanup());
    }
    cleanup() {
      if (
        ((this.runningTick = !1),
        this.cancelScheduledCallback?.(),
        (this.cancelScheduledCallback = null),
        this.pendingRenderTaskId !== null)
      ) {
        let n = this.pendingRenderTaskId;
        ((this.pendingRenderTaskId = null), this.taskService.remove(n));
      }
    }
    static ɵfac = function (r) {
      return new (r || e)();
    };
    static ɵprov = W({ token: e, factory: e.ɵfac, providedIn: "root" });
  }
  return e;
})();
function Sp() {
  return [
    { provide: ge, useExisting: Np },
    { provide: Q, useClass: xn },
    { provide: tn, useValue: !0 },
  ];
}
function NI() {
  return (typeof $localize < "u" && $localize.locale) || cr;
}
var hc = new A("", {
  factory: () => I(hc, { optional: !0, skipSelf: !0 }) || NI(),
});
var ri = class {
  destroyed = !1;
  listeners = null;
  errorHandler = I(Fe, { optional: !0 });
  destroyRef = I($e);
  constructor() {
    this.destroyRef.onDestroy(() => {
      ((this.destroyed = !0), (this.listeners = null));
    });
  }
  subscribe(t) {
    if (this.destroyed) throw new M(953, !1);
    return (
      (this.listeners ??= []).push(t),
      {
        unsubscribe: () => {
          let n = this.listeners?.indexOf(t);
          n !== void 0 && n !== -1 && this.listeners?.splice(n, 1);
        },
      }
    );
  }
  emit(t) {
    if (this.destroyed) {
      console.warn(An(953, !1));
      return;
    }
    if (this.listeners === null) return;
    let n = m(null);
    try {
      for (let r of this.listeners)
        try {
          r(t);
        } catch (o) {
          this.errorHandler?.handleError(o);
        }
    } finally {
      m(n);
    }
  }
};
function SI(e, t) {
  return gn(e, t?.equal);
}
var Op = Symbol("InputSignalNode#UNSET"),
  AI = z(G({}, yn), {
    transformFn: void 0,
    applyValueToInputSignal(e, t) {
      mn(e, t);
    },
  });
function Pp(e, t) {
  let n = Object.create(AI);
  ((n.value = e), (n.transformFn = t?.transform));
  function r() {
    if ((Rt(n), n.value === Op)) {
      let o = null;
      throw new M(-950, o);
    }
    return n.value;
  }
  return ((r[q] = n), r);
}
var xp = class {
  attributeName;
  constructor(t) {
    this.attributeName = t;
  }
  __NG_ELEMENT_ID__ = () => id(this.attributeName);
  toString() {
    return `HostAttributeToken ${this.attributeName}`;
  }
};
function xP(e) {
  return new ri();
}
function Ap(e, t) {
  return Pp(e, t);
}
function RI(e) {
  return Pp(Op, e);
}
var AP = ((Ap.required = RI), Ap);
function Rp(e, t) {
  return ec(t);
}
function kI(e, t) {
  return tc(t);
}
var RP = ((Rp.required = kI), Rp);
function kp(e, t) {
  return ec(t);
}
function OI(e, t) {
  return tc(t);
}
var kP = ((kp.required = OI), kp);
function OP(e, t) {
  return Sf(t);
}
var PI = (() => {
    class e {
      zone = I(Q);
      changeDetectionScheduler = I(ge);
      applicationRef = I(ar);
      applicationErrorHandler = I(et);
      _onMicrotaskEmptySubscription;
      initialize() {
        this._onMicrotaskEmptySubscription ||
          (this._onMicrotaskEmptySubscription =
            this.zone.onMicrotaskEmpty.subscribe({
              next: () => {
                this.changeDetectionScheduler.runningTick ||
                  this.zone.run(() => {
                    try {
                      ((this.applicationRef.dirtyFlags |= 1),
                        this.applicationRef._tick());
                    } catch (n) {
                      this.applicationErrorHandler(n);
                    }
                  });
              },
            }));
      }
      ngOnDestroy() {
        this._onMicrotaskEmptySubscription?.unsubscribe();
      }
      static ɵfac = function (r) {
        return new (r || e)();
      };
      static ɵprov = W({ token: e, factory: e.ɵfac, providedIn: "root" });
    }
    return e;
  })(),
  LI = new A("", { factory: () => !1 });
function FI({ ngZoneFactory: e, scheduleInRootZone: t }) {
  return (
    (e ??= () => new Q(z(G({}, Lp()), { scheduleInRootZone: t }))),
    [
      { provide: tn, useValue: !1 },
      { provide: Q, useFactory: e },
      {
        provide: yt,
        multi: !0,
        useFactory: () => {
          let n = I(PI, { optional: !0 });
          return () => n.initialize();
        },
      },
      {
        provide: yt,
        multi: !0,
        useFactory: () => {
          let n = I(jI);
          return () => {
            n.initialize();
          };
        },
      },
      { provide: po, useValue: t ?? ks },
    ]
  );
}
function PP(e) {
  let t = e?.scheduleInRootZone,
    n = FI({
      ngZoneFactory: () => {
        let r = Lp(e);
        return (
          (r.scheduleInRootZone = t),
          r.shouldCoalesceEventChangeDetection && rt("NgZone_CoalesceEvent"),
          new Q(r)
        );
      },
      scheduleInRootZone: t,
    });
  return Xr([{ provide: LI, useValue: !0 }, n]);
}
function Lp(e) {
  return {
    enableLongStackTrace: !1,
    shouldCoalesceEventChangeDetection: e?.eventCoalescing ?? !1,
    shouldCoalesceRunChangeDetection: e?.runCoalescing ?? !1,
  };
}
var jI = (() => {
  class e {
    subscription = new H();
    initialized = !1;
    zone = I(Q);
    pendingTasks = I(Xe);
    initialize() {
      if (this.initialized) return;
      this.initialized = !0;
      let n = null;
      (!this.zone.isStable &&
        !this.zone.hasPendingMacrotasks &&
        !this.zone.hasPendingMicrotasks &&
        (n = this.pendingTasks.add()),
        this.zone.runOutsideAngular(() => {
          this.subscription.add(
            this.zone.onStable.subscribe(() => {
              (Q.assertNotInAngularZone(),
                queueMicrotask(() => {
                  n !== null &&
                    !this.zone.hasPendingMacrotasks &&
                    !this.zone.hasPendingMicrotasks &&
                    (this.pendingTasks.remove(n), (n = null));
                }));
            }),
          );
        }),
        this.subscription.add(
          this.zone.onUnstable.subscribe(() => {
            (Q.assertInAngularZone(), (n ??= this.pendingTasks.add()));
          }),
        ));
    }
    ngOnDestroy() {
      this.subscription.unsubscribe();
    }
    static ɵfac = function (r) {
      return new (r || e)();
    };
    static ɵprov = W({ token: e, factory: e.ɵfac, providedIn: "root" });
  }
  return e;
})();
var mc = new A(""),
  VI = new A("");
function lr(e) {
  return !e.moduleRef;
}
function HI(e) {
  let t = lr(e) ? e.r3Injector : e.moduleRef.injector,
    n = t.get(Q);
  return n.run(() => {
    lr(e)
      ? e.r3Injector.resolveInjectorInitializers()
      : e.moduleRef.resolveInjectorInitializers();
    let r = t.get(et),
      o;
    if (
      (n.runOutsideAngular(() => {
        o = n.onError.subscribe({ next: r });
      }),
      lr(e))
    ) {
      let i = () => t.destroy(),
        s = e.platformInjector.get(mc);
      (s.add(i),
        t.onDestroy(() => {
          (o.unsubscribe(), s.delete(i));
        }));
    } else {
      let i = () => e.moduleRef.destroy(),
        s = e.platformInjector.get(mc);
      (s.add(i),
        e.moduleRef.onDestroy(() => {
          (Bn(e.allPlatformModules, e.moduleRef), o.unsubscribe(), s.delete(i));
        }));
    }
    return $I(r, n, () => {
      let i = t.get(Xe),
        s = i.add(),
        a = t.get(ic);
      return (
        a.runInitializers(),
        a.donePromise
          .then(() => {
            let c = t.get(hc, cr);
            if ((ep(c || cr), !t.get(VI, !0)))
              return lr(e)
                ? t.get(ar)
                : (e.allPlatformModules.push(e.moduleRef), e.moduleRef);
            if (lr(e)) {
              let u = t.get(ar);
              return (
                e.rootComponent !== void 0 && u.bootstrap(e.rootComponent),
                u
              );
            } else
              return (BI?.(e.moduleRef, e.allPlatformModules), e.moduleRef);
          })
          .finally(() => {
            i.remove(s);
          })
      );
    });
  });
}
var BI;
function $I(e, t, n) {
  try {
    let r = n();
    return rc(r)
      ? r.catch((o) => {
          throw (t.runOutsideAngular(() => e(o)), o);
        })
      : r;
  } catch (r) {
    throw (t.runOutsideAngular(() => e(r)), r);
  }
}
var oi = null;
function UI(e = [], t) {
  return he.create({
    name: t,
    providers: [
      { provide: as, useValue: "platform" },
      { provide: mc, useValue: new Set([() => (oi = null)]) },
      ...e,
    ],
  });
}
function qI(e = []) {
  if (oi) return oi;
  let t = UI(e);
  return ((oi = t), qf(), WI(t), t);
}
function WI(e) {
  let t = e.get(pd, null);
  eo(e, () => {
    t?.forEach((n) => n());
  });
}
var GI = 1e4;
var LP = GI - 1e3;
var FP = (() => {
  class e {
    static __NG_ELEMENT_ID__ = zI;
  }
  return e;
})();
function zI(e) {
  return QI(V(), v(), (e & 16) === 16);
}
function QI(e, t, n) {
  if (He(e) && !n) {
    let r = ie(e.index, t);
    return new tt(r, r);
  } else if (e.type & 175) {
    let r = t[J];
    return new tt(r, t);
  }
  return null;
}
function jP(e) {
  let {
    rootComponent: t,
    appProviders: n,
    platformProviders: r,
    platformRef: o,
  } = e;
  R(S.BootstrapApplicationStart);
  try {
    let i = o?.injector ?? qI(r),
      s = [Sp(), tu, ...(n || [])],
      a = new Kn({
        providers: s,
        parent: i,
        debugName: "",
        runEnvironmentInitializers: !1,
      });
    return HI({
      r3Injector: a.injector,
      platformInjector: i,
      rootComponent: t,
    });
  } catch (i) {
    return Promise.reject(i);
  } finally {
    R(S.BootstrapApplicationEnd);
  }
}
function VP(e) {
  return typeof e == "boolean" ? e : e != null && e !== "false";
}
function HP(e, t = NaN) {
  return !isNaN(parseFloat(e)) && !isNaN(Number(e)) ? Number(e) : t;
}
var gc = Symbol("NOT_SET"),
  Fp = new Set(),
  ZI = z(G({}, yn), {
    kind: "afterRenderEffectPhase",
    consumerIsAlwaysLive: !0,
    consumerAllowSignalWrites: !0,
    value: gc,
    cleanup: null,
    consumerMarkedDirty() {
      if (this.sequence.impl.executing) {
        if (
          this.sequence.lastPhase === null ||
          this.sequence.lastPhase < this.phase
        )
          return;
        this.sequence.erroredOrDestroyed = !0;
      }
      this.sequence.scheduler.notify(7);
    },
    phaseFn(e) {
      if (((this.sequence.lastPhase = this.phase), !this.dirty))
        return this.signal;
      if (((this.dirty = !1), this.value !== gc && !Ot(this)))
        return this.signal;
      try {
        for (let o of this.cleanup ?? Fp) o();
      } finally {
        this.cleanup?.clear();
      }
      let t = [];
      (e !== void 0 && t.push(e), t.push(this.registerCleanupFn));
      let n = ot(this),
        r;
      try {
        r = this.userFn.apply(null, t);
      } finally {
        kt(this, n);
      }
      return (
        (this.value === gc || !this.equal(this.value, r)) &&
          ((this.value = r), this.version++),
        this.signal
      );
    },
  }),
  yc = class extends Wn {
    scheduler;
    lastPhase = null;
    nodes = [void 0, void 0, void 0, void 0];
    onDestroyFns = null;
    constructor(t, n, r, o, i, s = null) {
      (super(t, [void 0, void 0, void 0, void 0], r, !1, i.get($e), s),
        (this.scheduler = o));
      for (let a of Ha) {
        let c = n[a];
        if (c === void 0) continue;
        let l = Object.create(ZI);
        ((l.sequence = this),
          (l.phase = a),
          (l.userFn = c),
          (l.dirty = !0),
          (l.signal = () => (Rt(l), l.value)),
          (l.signal[q] = l),
          (l.registerCleanupFn = (u) => (l.cleanup ??= new Set()).add(u)),
          (this.nodes[a] = l),
          (this.hooks[a] = (u) => l.phaseFn(u)));
      }
    }
    afterRun() {
      (super.afterRun(), (this.lastPhase = null));
    }
    destroy() {
      if (this.onDestroyFns !== null) for (let t of this.onDestroyFns) t();
      super.destroy();
      for (let t of this.nodes)
        if (t)
          try {
            for (let n of t.cleanup ?? Fp) n();
          } finally {
            We(t);
          }
    }
  };
function BP(e, t) {
  let n = t?.injector ?? I(he),
    r = n.get(ge),
    o = n.get(zo),
    i = n.get(pn, null, { optional: !0 });
  o.impl ??= n.get(Ba);
  let s = e;
  typeof s == "function" && (s = { mixedReadWrite: e });
  let a = n.get(en, null, { optional: !0 }),
    c = new yc(
      o.impl,
      [s.earlyRead, s.write, s.mixedReadWrite, s.read],
      a?.view,
      r,
      n,
      i?.snapshot(null),
    );
  return (o.impl.register(c), c);
}
function $P(e, t) {
  let n = Me(e),
    r = t.elementInjector || Qt();
  return new nt(n).create(
    r,
    t.projectableNodes,
    t.hostElement,
    t.environmentInjector,
    t.directives,
    t.bindings,
  );
}
function UP(e) {
  let t = Me(e);
  if (!t) return null;
  let n = new nt(t);
  return {
    get selector() {
      return n.selector;
    },
    get type() {
      return n.componentType;
    },
    get inputs() {
      return n.inputs;
    },
    get outputs() {
      return n.outputs;
    },
    get ngContentSelectors() {
      return n.ngContentSelectors;
    },
    get isStandalone() {
      return t.standalone;
    },
    get isSignal() {
      return t.signals;
    },
  };
}
export {
  H as a,
  Qp as b,
  _ as c,
  ne as d,
  En as e,
  Dn as f,
  ct as g,
  be as h,
  ih as i,
  sh as j,
  ah as k,
  ut as l,
  ch as m,
  Te as n,
  mh as o,
  ke as p,
  Tn as q,
  Lr as r,
  vh as s,
  Eh as t,
  Si as u,
  xi as v,
  _h as w,
  Ut as x,
  Mh as y,
  Jc as z,
  Nh as A,
  Xc as B,
  Ai as C,
  Sh as D,
  xh as E,
  kh as F,
  Oh as G,
  Ph as H,
  Lh as I,
  ki as J,
  Fh as K,
  jh as L,
  Vh as M,
  Hh as N,
  Bh as O,
  $h as P,
  nl as Q,
  M as R,
  An as S,
  Gr as T,
  W as U,
  ll as V,
  Wh as W,
  A as X,
  _e as Y,
  I as Z,
  Xr as _,
  as as $,
  ce as aa,
  eo as ba,
  Ol as ca,
  Pl as da,
  Ql as ea,
  Zl as fa,
  he as ga,
  Rs as ha,
  $e as ia,
  Xe as ja,
  Oe as ka,
  Q as la,
  Fe as ma,
  et as na,
  fo as oa,
  ge as pa,
  js as qa,
  nu as ra,
  Vs as sa,
  Og as ta,
  Jg as ua,
  er as va,
  No as wa,
  im as xa,
  sm as ya,
  pd as za,
  cm as Aa,
  lm as Ba,
  um as Ca,
  dm as Da,
  Nt as Ea,
  xt as Fa,
  qo as Ga,
  mm as Ha,
  ym as Ia,
  vm as Ja,
  Em as Ka,
  Im as La,
  ka as Ma,
  Md as Na,
  nr as Oa,
  Gm as Pa,
  zm as Qa,
  Qm as Ra,
  uy as Sa,
  xo as Ta,
  qn as Ua,
  pn as Va,
  rt as Wa,
  fy as Xa,
  Qn as Ya,
  Zn as Za,
  uv as _a,
  ti as $a,
  fv as ab,
  Mv as bb,
  ni as cb,
  cn as db,
  Af as eb,
  Rf as fb,
  Kv as gb,
  Xv as hb,
  nE as ib,
  oE as jb,
  Lf as kb,
  jf as lb,
  Vf as mb,
  mE as nb,
  Hf as ob,
  rc as pb,
  yE as qb,
  Uf as rb,
  ar as sb,
  Gf as tb,
  zf as ub,
  IE as vb,
  DE as wb,
  CE as xb,
  bE as yb,
  TE as zb,
  Qf as Ab,
  ac as Bb,
  cc as Cb,
  Zf as Db,
  lc as Eb,
  uc as Fb,
  Yf as Gb,
  Jf as Hb,
  xE as Ib,
  Xf as Jb,
  tp as Kb,
  np as Lb,
  RE as Mb,
  OE as Nb,
  PE as Ob,
  op as Pb,
  ip as Qb,
  FE as Rb,
  jE as Sb,
  sp as Tb,
  ap as Ub,
  VE as Vb,
  HE as Wb,
  fp as Xb,
  pp as Yb,
  XE as Zb,
  tI as _b,
  dI as $b,
  Cp as ac,
  pc as bc,
  bp as cc,
  gI as dc,
  Tp as ec,
  mI as fc,
  yI as gc,
  DI as hc,
  CI as ic,
  bI as jc,
  _I as kc,
  MI as lc,
  SI as mc,
  xp as nc,
  xP as oc,
  AP as pc,
  RP as qc,
  kP as rc,
  OP as sc,
  PP as tc,
  FP as uc,
  jP as vc,
  VP as wc,
  HP as xc,
  BP as yc,
  $P as zc,
  UP as Ac,
};
