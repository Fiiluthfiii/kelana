import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
// node_modules/@neondatabase/serverless/index.mjs
var Ro = Object.create;
var Ie = Object.defineProperty;
var Lo = Object.getOwnPropertyDescriptor;
var Bo = Object.getOwnPropertyNames;
var Fo = Object.getPrototypeOf, Mo = Object.prototype.hasOwnProperty;
var ko = (r, e, t) => e in r ? Ie(r, e, {
	enumerable: !0,
	configurable: !0,
	writable: !0,
	value: t
}) : r[e] = t;
var a = (r, e) => Ie(r, "name", {
	value: e,
	configurable: !0
});
var K = (r, e, t) => () => {
	if (t) throw t[0];
	try {
		return r && (e = r(r = 0)), e;
	} catch (n) {
		throw t = [n], n;
	}
};
var T = (r, e) => () => {
	try {
		return e || r((e = { exports: {} }).exports, e), e.exports;
	} catch (t) {
		throw e = 0, t;
	}
}, se = (r, e) => {
	for (var t in e) Ie(r, t, {
		get: e[t],
		enumerable: !0
	});
}, Dn = (r, e, t, n) => {
	if (e && typeof e == "object" || typeof e == "function") for (let i of Bo(e)) !Mo.call(r, i) && i !== t && Ie(r, i, {
		get: () => e[i],
		enumerable: !(n = Lo(e, i)) || n.enumerable
	});
	return r;
};
var we = (r, e, t) => (t = r != null ? Ro(Fo(r)) : {}, Dn(e || !r || !r.__esModule ? Ie(t, "default", {
	value: r,
	enumerable: !0
}) : t, r)), O = (r) => Dn(Ie({}, "__esModule", { value: !0 }), r);
var E = (r, e, t) => ko(r, typeof e != "symbol" ? e + "" : e, t);
var Nn = T((lt) => {
	"use strict";
	h();
	lt.byteLength = Uo;
	lt.toByteArray = Qo;
	lt.fromByteArray = Wo;
	var le = [], X = [], Oo = typeof Uint8Array < "u" ? Uint8Array : Array, qt = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
	for (Ae = 0, Qn = qt.length; Ae < Qn; ++Ae) le[Ae] = qt[Ae], X[qt.charCodeAt(Ae)] = Ae;
	var Ae, Qn;
	X[45] = 62;
	X[95] = 63;
	function qn(r) {
		var e = r.length;
		if (e % 4 > 0) throw new Error("Invalid string. Length must be a multiple of 4");
		var t = r.indexOf("=");
		t === -1 && (t = e);
		var n = t === e ? 0 : 4 - t % 4;
		return [t, n];
	}
	a(qn, "getLens");
	function Uo(r) {
		var e = qn(r), t = e[0], n = e[1];
		return (t + n) * 3 / 4 - n;
	}
	a(Uo, "byteLength");
	function Do(r, e, t) {
		return (e + t) * 3 / 4 - t;
	}
	a(Do, "_byteLength");
	function Qo(r) {
		var e, t = qn(r), n = t[0], i = t[1], s = new Oo(Do(r, n, i)), o = 0, u = i > 0 ? n - 4 : n, c = 0;
		for (; c < u; c += 4) e = X[r.charCodeAt(c)] << 18 | X[r.charCodeAt(c + 1)] << 12 | X[r.charCodeAt(c + 2)] << 6 | X[r.charCodeAt(c + 3)], s[o++] = e >> 16 & 255, s[o++] = e >> 8 & 255, s[o++] = e & 255;
		return i === 2 && (e = X[r.charCodeAt(c)] << 2 | X[r.charCodeAt(c + 1)] >> 4, s[o++] = e & 255), i === 1 && (e = X[r.charCodeAt(c)] << 10 | X[r.charCodeAt(c + 1)] << 4 | X[r.charCodeAt(c + 2)] >> 2, s[o++] = e >> 8 & 255, s[o++] = e & 255), s;
	}
	a(Qo, "toByteArray");
	function qo(r) {
		return le[r >> 18 & 63] + le[r >> 12 & 63] + le[r >> 6 & 63] + le[r & 63];
	}
	a(qo, "tripletToBase64");
	function No(r, e, t) {
		for (var n, i = [], s = e; s < t; s += 3) n = (r[s] << 16 & 0xff0000) + (r[s + 1] << 8 & 65280) + (r[s + 2] & 255), i.push(qo(n));
		return i.join("");
	}
	a(No, "encodeChunk");
	function Wo(r) {
		for (var e, t = r.length, n = t % 3, i = [], s = 16383, o = 0, u = t - n; o < u; o += s) i.push(No(r, o, o + s > u ? u : o + s));
		return n === 1 ? (e = r[t - 1], i.push(le[e >> 2] + le[e << 4 & 63] + "==")) : n === 2 && (e = (r[t - 2] << 8) + r[t - 1], i.push(le[e >> 10] + le[e >> 4 & 63] + le[e << 2 & 63] + "=")), i.join("");
	}
	a(Wo, "fromByteArray");
});
var Wn = T((Nt) => {
	h();
	Nt.read = function(r, e, t, n, i) {
		var s, o, u = i * 8 - n - 1, c = (1 << u) - 1, l = c >> 1, f = -7, m = t ? i - 1 : 0, g = t ? -1 : 1, w = r[e + m];
		for (m += g, s = w & (1 << -f) - 1, w >>= -f, f += u; f > 0; s = s * 256 + r[e + m], m += g, f -= 8);
		for (o = s & (1 << -f) - 1, s >>= -f, f += n; f > 0; o = o * 256 + r[e + m], m += g, f -= 8);
		if (s === 0) s = 1 - l;
		else {
			if (s === c) return o ? NaN : (w ? -1 : 1) * (1 / 0);
			o = o + Math.pow(2, n), s = s - l;
		}
		return (w ? -1 : 1) * o * Math.pow(2, s - n);
	};
	Nt.write = function(r, e, t, n, i, s) {
		var o, u, c, l = s * 8 - i - 1, f = (1 << l) - 1, m = f >> 1, g = i === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0, w = n ? 0 : s - 1, S = n ? 1 : -1, k = e < 0 || e === 0 && 1 / e < 0 ? 1 : 0;
		for (e = Math.abs(e), isNaN(e) || e === 1 / 0 ? (u = isNaN(e) ? 1 : 0, o = f) : (o = Math.floor(Math.log(e) / Math.LN2), e * (c = Math.pow(2, -o)) < 1 && (o--, c *= 2), o + m >= 1 ? e += g / c : e += g * Math.pow(2, 1 - m), e * c >= 2 && (o++, c /= 2), o + m >= f ? (u = 0, o = f) : o + m >= 1 ? (u = (e * c - 1) * Math.pow(2, i), o = o + m) : (u = e * Math.pow(2, m - 1) * Math.pow(2, i), o = 0)); i >= 8; r[t + w] = u & 255, w += S, u /= 256, i -= 8);
		for (o = o << i | u, l += i; l > 0; r[t + w] = o & 255, w += S, o /= 256, l -= 8);
		r[t + w - S] |= k * 128;
	};
});
var si = T((Be) => {
	"use strict";
	h();
	var Wt = Nn(), Re = Wn(), Hn = typeof Symbol == "function" && typeof Symbol.for == "function" ? Symbol.for("nodejs.util.inspect.custom") : null;
	Be.Buffer = p;
	Be.SlowBuffer = Vo;
	Be.INSPECT_MAX_BYTES = 50;
	var ft = 0x7fffffff;
	Be.kMaxLength = ft;
	p.TYPED_ARRAY_SUPPORT = Ho();
	!p.TYPED_ARRAY_SUPPORT && typeof console < "u" && typeof console.error == "function" && console.error("This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support.");
	function Ho() {
		try {
			let r = /* @__PURE__ */ new Uint8Array(1), e = { foo: a(function() {
				return 42;
			}, "foo") };
			return Object.setPrototypeOf(e, Uint8Array.prototype), Object.setPrototypeOf(r, e), r.foo() === 42;
		} catch {
			return !1;
		}
	}
	a(Ho, "typedArraySupport");
	Object.defineProperty(p.prototype, "parent", {
		enumerable: !0,
		get: a(function() {
			if (p.isBuffer(this)) return this.buffer;
		}, "get")
	});
	Object.defineProperty(p.prototype, "offset", {
		enumerable: !0,
		get: a(function() {
			if (p.isBuffer(this)) return this.byteOffset;
		}, "get")
	});
	function pe(r) {
		if (r > ft) throw new RangeError("The value \"" + r + "\" is invalid for option \"size\"");
		let e = new Uint8Array(r);
		return Object.setPrototypeOf(e, p.prototype), e;
	}
	a(pe, "createBuffer");
	function p(r, e, t) {
		if (typeof r == "number") {
			if (typeof e == "string") throw new TypeError("The \"string\" argument must be of type string. Received type number");
			return Gt(r);
		}
		return Kn(r, e, t);
	}
	a(p, "Buffer");
	p.poolSize = 8192;
	function Kn(r, e, t) {
		if (typeof r == "string") return $o(r, e);
		if (ArrayBuffer.isView(r)) return Go(r);
		if (r == null) throw new TypeError("The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof r);
		if (fe(r, ArrayBuffer) || r && fe(r.buffer, ArrayBuffer) || typeof SharedArrayBuffer < "u" && (fe(r, SharedArrayBuffer) || r && fe(r.buffer, SharedArrayBuffer))) return jt(r, e, t);
		if (typeof r == "number") throw new TypeError("The \"value\" argument must not be of type number. Received type number");
		let n = r.valueOf && r.valueOf();
		if (n != null && n !== r) return p.from(n, e, t);
		let i = Ko(r);
		if (i) return i;
		if (typeof Symbol < "u" && Symbol.toPrimitive != null && typeof r[Symbol.toPrimitive] == "function") return p.from(r[Symbol.toPrimitive]("string"), e, t);
		throw new TypeError("The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof r);
	}
	a(Kn, "from");
	p.from = function(r, e, t) {
		return Kn(r, e, t);
	};
	Object.setPrototypeOf(p.prototype, Uint8Array.prototype);
	Object.setPrototypeOf(p, Uint8Array);
	function Vn(r) {
		if (typeof r != "number") throw new TypeError("\"size\" argument must be of type number");
		if (r < 0) throw new RangeError("The value \"" + r + "\" is invalid for option \"size\"");
	}
	a(Vn, "assertSize");
	function jo(r, e, t) {
		return Vn(r), r <= 0 ? pe(r) : e !== void 0 ? typeof t == "string" ? pe(r).fill(e, t) : pe(r).fill(e) : pe(r);
	}
	a(jo, "alloc");
	p.alloc = function(r, e, t) {
		return jo(r, e, t);
	};
	function Gt(r) {
		return Vn(r), pe(r < 0 ? 0 : Kt(r) | 0);
	}
	a(Gt, "allocUnsafe");
	p.allocUnsafe = function(r) {
		return Gt(r);
	};
	p.allocUnsafeSlow = function(r) {
		return Gt(r);
	};
	function $o(r, e) {
		if ((typeof e != "string" || e === "") && (e = "utf8"), !p.isEncoding(e)) throw new TypeError("Unknown encoding: " + e);
		let t = zn(r, e) | 0, n = pe(t), i = n.write(r, e);
		return i !== t && (n = n.slice(0, i)), n;
	}
	a($o, "fromString");
	function Ht(r) {
		let e = r.length < 0 ? 0 : Kt(r.length) | 0, t = pe(e);
		for (let n = 0; n < e; n += 1) t[n] = r[n] & 255;
		return t;
	}
	a(Ht, "fromArrayLike");
	function Go(r) {
		if (fe(r, Uint8Array)) {
			let e = new Uint8Array(r);
			return jt(e.buffer, e.byteOffset, e.byteLength);
		}
		return Ht(r);
	}
	a(Go, "fromArrayView");
	function jt(r, e, t) {
		if (e < 0 || r.byteLength < e) throw new RangeError("\"offset\" is outside of buffer bounds");
		if (r.byteLength < e + (t || 0)) throw new RangeError("\"length\" is outside of buffer bounds");
		let n;
		return e === void 0 && t === void 0 ? n = new Uint8Array(r) : t === void 0 ? n = new Uint8Array(r, e) : n = new Uint8Array(r, e, t), Object.setPrototypeOf(n, p.prototype), n;
	}
	a(jt, "fromArrayBuffer");
	function Ko(r) {
		if (p.isBuffer(r)) {
			let e = Kt(r.length) | 0, t = pe(e);
			return t.length === 0 || r.copy(t, 0, 0, e), t;
		}
		if (r.length !== void 0) return typeof r.length != "number" || zt(r.length) ? pe(0) : Ht(r);
		if (r.type === "Buffer" && Array.isArray(r.data)) return Ht(r.data);
	}
	a(Ko, "fromObject");
	function Kt(r) {
		if (r >= ft) throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + ft.toString(16) + " bytes");
		return r | 0;
	}
	a(Kt, "checked");
	function Vo(r) {
		return +r != r && (r = 0), p.alloc(+r);
	}
	a(Vo, "SlowBuffer");
	p.isBuffer = a(function(e) {
		return e != null && e._isBuffer === !0 && e !== p.prototype;
	}, "isBuffer");
	p.compare = a(function(e, t) {
		if (fe(e, Uint8Array) && (e = p.from(e, e.offset, e.byteLength)), fe(t, Uint8Array) && (t = p.from(t, t.offset, t.byteLength)), !p.isBuffer(e) || !p.isBuffer(t)) throw new TypeError("The \"buf1\", \"buf2\" arguments must be one of type Buffer or Uint8Array");
		if (e === t) return 0;
		let n = e.length, i = t.length;
		for (let s = 0, o = Math.min(n, i); s < o; ++s) if (e[s] !== t[s]) {
			n = e[s], i = t[s];
			break;
		}
		return n < i ? -1 : i < n ? 1 : 0;
	}, "compare");
	p.isEncoding = a(function(e) {
		switch (String(e).toLowerCase()) {
			case "hex":
			case "utf8":
			case "utf-8":
			case "ascii":
			case "latin1":
			case "binary":
			case "base64":
			case "ucs2":
			case "ucs-2":
			case "utf16le":
			case "utf-16le": return !0;
			default: return !1;
		}
	}, "isEncoding");
	p.concat = a(function(e, t) {
		if (!Array.isArray(e)) throw new TypeError("\"list\" argument must be an Array of Buffers");
		if (e.length === 0) return p.alloc(0);
		let n;
		if (t === void 0) for (t = 0, n = 0; n < e.length; ++n) t += e[n].length;
		let i = p.allocUnsafe(t), s = 0;
		for (n = 0; n < e.length; ++n) {
			let o = e[n];
			if (fe(o, Uint8Array)) s + o.length > i.length ? (p.isBuffer(o) || (o = p.from(o)), o.copy(i, s)) : Uint8Array.prototype.set.call(i, o, s);
			else if (p.isBuffer(o)) o.copy(i, s);
			else throw new TypeError("\"list\" argument must be an Array of Buffers");
			s += o.length;
		}
		return i;
	}, "concat");
	function zn(r, e) {
		if (p.isBuffer(r)) return r.length;
		if (ArrayBuffer.isView(r) || fe(r, ArrayBuffer)) return r.byteLength;
		if (typeof r != "string") throw new TypeError("The \"string\" argument must be one of type string, Buffer, or ArrayBuffer. Received type " + typeof r);
		let t = r.length, n = arguments.length > 2 && arguments[2] === !0;
		if (!n && t === 0) return 0;
		let i = !1;
		for (;;) switch (e) {
			case "ascii":
			case "latin1":
			case "binary": return t;
			case "utf8":
			case "utf-8": return $t(r).length;
			case "ucs2":
			case "ucs-2":
			case "utf16le":
			case "utf-16le": return t * 2;
			case "hex": return t >>> 1;
			case "base64": return ii(r).length;
			default:
				if (i) return n ? -1 : $t(r).length;
				e = ("" + e).toLowerCase(), i = !0;
		}
	}
	a(zn, "byteLength");
	p.byteLength = zn;
	function zo(r, e, t) {
		let n = !1;
		if ((e === void 0 || e < 0) && (e = 0), e > this.length || ((t === void 0 || t > this.length) && (t = this.length), t <= 0) || (t >>>= 0, e >>>= 0, t <= e)) return "";
		for (r || (r = "utf8");;) switch (r) {
			case "hex": return sa(this, e, t);
			case "utf8":
			case "utf-8": return Zn(this, e, t);
			case "ascii": return na(this, e, t);
			case "latin1":
			case "binary": return ia(this, e, t);
			case "base64": return ta(this, e, t);
			case "ucs2":
			case "ucs-2":
			case "utf16le":
			case "utf-16le": return oa(this, e, t);
			default:
				if (n) throw new TypeError("Unknown encoding: " + r);
				r = (r + "").toLowerCase(), n = !0;
		}
	}
	a(zo, "slowToString");
	p.prototype._isBuffer = !0;
	function Ce(r, e, t) {
		let n = r[e];
		r[e] = r[t], r[t] = n;
	}
	a(Ce, "swap");
	p.prototype.swap16 = a(function() {
		let e = this.length;
		if (e % 2 !== 0) throw new RangeError("Buffer size must be a multiple of 16-bits");
		for (let t = 0; t < e; t += 2) Ce(this, t, t + 1);
		return this;
	}, "swap16");
	p.prototype.swap32 = a(function() {
		let e = this.length;
		if (e % 4 !== 0) throw new RangeError("Buffer size must be a multiple of 32-bits");
		for (let t = 0; t < e; t += 4) Ce(this, t, t + 3), Ce(this, t + 1, t + 2);
		return this;
	}, "swap32");
	p.prototype.swap64 = a(function() {
		let e = this.length;
		if (e % 8 !== 0) throw new RangeError("Buffer size must be a multiple of 64-bits");
		for (let t = 0; t < e; t += 8) Ce(this, t, t + 7), Ce(this, t + 1, t + 6), Ce(this, t + 2, t + 5), Ce(this, t + 3, t + 4);
		return this;
	}, "swap64");
	p.prototype.toString = a(function() {
		let e = this.length;
		return e === 0 ? "" : arguments.length === 0 ? Zn(this, 0, e) : zo.apply(this, arguments);
	}, "toString");
	p.prototype.toLocaleString = p.prototype.toString;
	p.prototype.equals = a(function(e) {
		if (!p.isBuffer(e)) throw new TypeError("Argument must be a Buffer");
		return this === e ? !0 : p.compare(this, e) === 0;
	}, "equals");
	p.prototype.inspect = a(function() {
		let e = "", t = Be.INSPECT_MAX_BYTES;
		return e = this.toString("hex", 0, t).replace(/(.{2})/g, "$1 ").trim(), this.length > t && (e += " ... "), "<Buffer " + e + ">";
	}, "inspect");
	Hn && (p.prototype[Hn] = p.prototype.inspect);
	p.prototype.compare = a(function(e, t, n, i, s) {
		if (fe(e, Uint8Array) && (e = p.from(e, e.offset, e.byteLength)), !p.isBuffer(e)) throw new TypeError("The \"target\" argument must be one of type Buffer or Uint8Array. Received type " + typeof e);
		if (t === void 0 && (t = 0), n === void 0 && (n = e ? e.length : 0), i === void 0 && (i = 0), s === void 0 && (s = this.length), t < 0 || n > e.length || i < 0 || s > this.length) throw new RangeError("out of range index");
		if (i >= s && t >= n) return 0;
		if (i >= s) return -1;
		if (t >= n) return 1;
		if (t >>>= 0, n >>>= 0, i >>>= 0, s >>>= 0, this === e) return 0;
		let o = s - i, u = n - t, c = Math.min(o, u), l = this.slice(i, s), f = e.slice(t, n);
		for (let m = 0; m < c; ++m) if (l[m] !== f[m]) {
			o = l[m], u = f[m];
			break;
		}
		return o < u ? -1 : u < o ? 1 : 0;
	}, "compare");
	function Yn(r, e, t, n, i) {
		if (r.length === 0) return -1;
		if (typeof t == "string" ? (n = t, t = 0) : t > 0x7fffffff ? t = 0x7fffffff : t < -0x80000000 && (t = -0x80000000), t = +t, zt(t) && (t = i ? 0 : r.length - 1), t < 0 && (t = r.length + t), t >= r.length) {
			if (i) return -1;
			t = r.length - 1;
		} else if (t < 0) if (i) t = 0;
		else return -1;
		if (typeof e == "string" && (e = p.from(e, n)), p.isBuffer(e)) return e.length === 0 ? -1 : jn(r, e, t, n, i);
		if (typeof e == "number") return e = e & 255, typeof Uint8Array.prototype.indexOf == "function" ? i ? Uint8Array.prototype.indexOf.call(r, e, t) : Uint8Array.prototype.lastIndexOf.call(r, e, t) : jn(r, [e], t, n, i);
		throw new TypeError("val must be string, number or Buffer");
	}
	a(Yn, "bidirectionalIndexOf");
	function jn(r, e, t, n, i) {
		let s = 1, o = r.length, u = e.length;
		if (n !== void 0 && (n = String(n).toLowerCase(), n === "ucs2" || n === "ucs-2" || n === "utf16le" || n === "utf-16le")) {
			if (r.length < 2 || e.length < 2) return -1;
			s = 2, o /= 2, u /= 2, t /= 2;
		}
		function c(f, m) {
			return s === 1 ? f[m] : f.readUInt16BE(m * s);
		}
		a(c, "read");
		let l;
		if (i) {
			let f = -1;
			for (l = t; l < o; l++) if (c(r, l) === c(e, f === -1 ? 0 : l - f)) {
				if (f === -1 && (f = l), l - f + 1 === u) return f * s;
			} else f !== -1 && (l -= l - f), f = -1;
		} else for (t + u > o && (t = o - u), l = t; l >= 0; l--) {
			let f = !0;
			for (let m = 0; m < u; m++) if (c(r, l + m) !== c(e, m)) {
				f = !1;
				break;
			}
			if (f) return l;
		}
		return -1;
	}
	a(jn, "arrayIndexOf");
	p.prototype.includes = a(function(e, t, n) {
		return this.indexOf(e, t, n) !== -1;
	}, "includes");
	p.prototype.indexOf = a(function(e, t, n) {
		return Yn(this, e, t, n, !0);
	}, "indexOf");
	p.prototype.lastIndexOf = a(function(e, t, n) {
		return Yn(this, e, t, n, !1);
	}, "lastIndexOf");
	function Yo(r, e, t, n) {
		t = Number(t) || 0;
		let i = r.length - t;
		n ? (n = Number(n), n > i && (n = i)) : n = i;
		let s = e.length;
		n > s / 2 && (n = s / 2);
		let o = 0;
		for (; o < n; ++o) {
			let u = parseInt(e.substr(o * 2, 2), 16);
			if (zt(u)) return o;
			r[t + o] = u;
		}
		return o;
	}
	a(Yo, "hexWrite");
	function Zo(r, e, t, n) {
		return ht($t(e, r.length - t), r, t, n);
	}
	a(Zo, "utf8Write");
	function Jo(r, e, t, n) {
		return ht(la(e), r, t, n);
	}
	a(Jo, "asciiWrite");
	function Xo(r, e, t, n) {
		return ht(ii(e), r, t, n);
	}
	a(Xo, "base64Write");
	function ea(r, e, t, n) {
		return ht(fa(e, r.length - t), r, t, n);
	}
	a(ea, "ucs2Write");
	p.prototype.write = a(function(e, t, n, i) {
		if (t === void 0) i = "utf8", n = this.length, t = 0;
		else if (n === void 0 && typeof t == "string") i = t, n = this.length, t = 0;
		else if (isFinite(t)) t = t >>> 0, isFinite(n) ? (n = n >>> 0, i === void 0 && (i = "utf8")) : (i = n, n = void 0);
		else throw new Error("Buffer.write(string, encoding, offset[, length]) is no longer supported");
		let s = this.length - t;
		if ((n === void 0 || n > s) && (n = s), e.length > 0 && (n < 0 || t < 0) || t > this.length) throw new RangeError("Attempt to write outside buffer bounds");
		i || (i = "utf8");
		let o = !1;
		for (;;) switch (i) {
			case "hex": return Yo(this, e, t, n);
			case "utf8":
			case "utf-8": return Zo(this, e, t, n);
			case "ascii":
			case "latin1":
			case "binary": return Jo(this, e, t, n);
			case "base64": return Xo(this, e, t, n);
			case "ucs2":
			case "ucs-2":
			case "utf16le":
			case "utf-16le": return ea(this, e, t, n);
			default:
				if (o) throw new TypeError("Unknown encoding: " + i);
				i = ("" + i).toLowerCase(), o = !0;
		}
	}, "write");
	p.prototype.toJSON = a(function() {
		return {
			type: "Buffer",
			data: Array.prototype.slice.call(this._arr || this, 0)
		};
	}, "toJSON");
	function ta(r, e, t) {
		return e === 0 && t === r.length ? Wt.fromByteArray(r) : Wt.fromByteArray(r.slice(e, t));
	}
	a(ta, "base64Slice");
	function Zn(r, e, t) {
		t = Math.min(r.length, t);
		let n = [], i = e;
		for (; i < t;) {
			let s = r[i], o = null, u = s > 239 ? 4 : s > 223 ? 3 : s > 191 ? 2 : 1;
			if (i + u <= t) {
				let c, l, f, m;
				switch (u) {
					case 1:
						s < 128 && (o = s);
						break;
					case 2:
						c = r[i + 1], (c & 192) === 128 && (m = (s & 31) << 6 | c & 63, m > 127 && (o = m));
						break;
					case 3:
						c = r[i + 1], l = r[i + 2], (c & 192) === 128 && (l & 192) === 128 && (m = (s & 15) << 12 | (c & 63) << 6 | l & 63, m > 2047 && (m < 55296 || m > 57343) && (o = m));
						break;
					case 4: c = r[i + 1], l = r[i + 2], f = r[i + 3], (c & 192) === 128 && (l & 192) === 128 && (f & 192) === 128 && (m = (s & 15) << 18 | (c & 63) << 12 | (l & 63) << 6 | f & 63, m > 65535 && m < 1114112 && (o = m));
				}
			}
			o === null ? (o = 65533, u = 1) : o > 65535 && (o -= 65536, n.push(o >>> 10 & 1023 | 55296), o = 56320 | o & 1023), n.push(o), i += u;
		}
		return ra(n);
	}
	a(Zn, "utf8Slice");
	var $n = 4096;
	function ra(r) {
		let e = r.length;
		if (e <= $n) return String.fromCharCode.apply(String, r);
		let t = "", n = 0;
		for (; n < e;) t += String.fromCharCode.apply(String, r.slice(n, n += $n));
		return t;
	}
	a(ra, "decodeCodePointsArray");
	function na(r, e, t) {
		let n = "";
		t = Math.min(r.length, t);
		for (let i = e; i < t; ++i) n += String.fromCharCode(r[i] & 127);
		return n;
	}
	a(na, "asciiSlice");
	function ia(r, e, t) {
		let n = "";
		t = Math.min(r.length, t);
		for (let i = e; i < t; ++i) n += String.fromCharCode(r[i]);
		return n;
	}
	a(ia, "latin1Slice");
	function sa(r, e, t) {
		let n = r.length;
		(!e || e < 0) && (e = 0), (!t || t < 0 || t > n) && (t = n);
		let i = "";
		for (let s = e; s < t; ++s) i += ha[r[s]];
		return i;
	}
	a(sa, "hexSlice");
	function oa(r, e, t) {
		let n = r.slice(e, t), i = "";
		for (let s = 0; s < n.length - 1; s += 2) i += String.fromCharCode(n[s] + n[s + 1] * 256);
		return i;
	}
	a(oa, "utf16leSlice");
	p.prototype.slice = a(function(e, t) {
		let n = this.length;
		e = ~~e, t = t === void 0 ? n : ~~t, e < 0 ? (e += n, e < 0 && (e = 0)) : e > n && (e = n), t < 0 ? (t += n, t < 0 && (t = 0)) : t > n && (t = n), t < e && (t = e);
		let i = this.subarray(e, t);
		return Object.setPrototypeOf(i, p.prototype), i;
	}, "slice");
	function U(r, e, t) {
		if (r % 1 !== 0 || r < 0) throw new RangeError("offset is not uint");
		if (r + e > t) throw new RangeError("Trying to access beyond buffer length");
	}
	a(U, "checkOffset");
	p.prototype.readUintLE = p.prototype.readUIntLE = a(function(e, t, n) {
		e = e >>> 0, t = t >>> 0, n || U(e, t, this.length);
		let i = this[e], s = 1, o = 0;
		for (; ++o < t && (s *= 256);) i += this[e + o] * s;
		return i;
	}, "readUIntLE");
	p.prototype.readUintBE = p.prototype.readUIntBE = a(function(e, t, n) {
		e = e >>> 0, t = t >>> 0, n || U(e, t, this.length);
		let i = this[e + --t], s = 1;
		for (; t > 0 && (s *= 256);) i += this[e + --t] * s;
		return i;
	}, "readUIntBE");
	p.prototype.readUint8 = p.prototype.readUInt8 = a(function(e, t) {
		return e = e >>> 0, t || U(e, 1, this.length), this[e];
	}, "readUInt8");
	p.prototype.readUint16LE = p.prototype.readUInt16LE = a(function(e, t) {
		return e = e >>> 0, t || U(e, 2, this.length), this[e] | this[e + 1] << 8;
	}, "readUInt16LE");
	p.prototype.readUint16BE = p.prototype.readUInt16BE = a(function(e, t) {
		return e = e >>> 0, t || U(e, 2, this.length), this[e] << 8 | this[e + 1];
	}, "readUInt16BE");
	p.prototype.readUint32LE = p.prototype.readUInt32LE = a(function(e, t) {
		return e = e >>> 0, t || U(e, 4, this.length), (this[e] | this[e + 1] << 8 | this[e + 2] << 16) + this[e + 3] * 16777216;
	}, "readUInt32LE");
	p.prototype.readUint32BE = p.prototype.readUInt32BE = a(function(e, t) {
		return e = e >>> 0, t || U(e, 4, this.length), this[e] * 16777216 + (this[e + 1] << 16 | this[e + 2] << 8 | this[e + 3]);
	}, "readUInt32BE");
	p.prototype.readBigUInt64LE = be(a(function(e) {
		e = e >>> 0, Le(e, "offset");
		let t = this[e], n = this[e + 7];
		(t === void 0 || n === void 0) && We(e, this.length - 8);
		let i = t + this[++e] * 256 + this[++e] * 2 ** 16 + this[++e] * 2 ** 24, s = this[++e] + this[++e] * 256 + this[++e] * 2 ** 16 + n * 2 ** 24;
		return BigInt(i) + (BigInt(s) << BigInt(32));
	}, "readBigUInt64LE"));
	p.prototype.readBigUInt64BE = be(a(function(e) {
		e = e >>> 0, Le(e, "offset");
		let t = this[e], n = this[e + 7];
		(t === void 0 || n === void 0) && We(e, this.length - 8);
		let i = t * 2 ** 24 + this[++e] * 2 ** 16 + this[++e] * 256 + this[++e], s = this[++e] * 2 ** 24 + this[++e] * 2 ** 16 + this[++e] * 256 + n;
		return (BigInt(i) << BigInt(32)) + BigInt(s);
	}, "readBigUInt64BE"));
	p.prototype.readIntLE = a(function(e, t, n) {
		e = e >>> 0, t = t >>> 0, n || U(e, t, this.length);
		let i = this[e], s = 1, o = 0;
		for (; ++o < t && (s *= 256);) i += this[e + o] * s;
		return s *= 128, i >= s && (i -= Math.pow(2, 8 * t)), i;
	}, "readIntLE");
	p.prototype.readIntBE = a(function(e, t, n) {
		e = e >>> 0, t = t >>> 0, n || U(e, t, this.length);
		let i = t, s = 1, o = this[e + --i];
		for (; i > 0 && (s *= 256);) o += this[e + --i] * s;
		return s *= 128, o >= s && (o -= Math.pow(2, 8 * t)), o;
	}, "readIntBE");
	p.prototype.readInt8 = a(function(e, t) {
		return e = e >>> 0, t || U(e, 1, this.length), this[e] & 128 ? (255 - this[e] + 1) * -1 : this[e];
	}, "readInt8");
	p.prototype.readInt16LE = a(function(e, t) {
		e = e >>> 0, t || U(e, 2, this.length);
		let n = this[e] | this[e + 1] << 8;
		return n & 32768 ? n | 0xffff0000 : n;
	}, "readInt16LE");
	p.prototype.readInt16BE = a(function(e, t) {
		e = e >>> 0, t || U(e, 2, this.length);
		let n = this[e + 1] | this[e] << 8;
		return n & 32768 ? n | 0xffff0000 : n;
	}, "readInt16BE");
	p.prototype.readInt32LE = a(function(e, t) {
		return e = e >>> 0, t || U(e, 4, this.length), this[e] | this[e + 1] << 8 | this[e + 2] << 16 | this[e + 3] << 24;
	}, "readInt32LE");
	p.prototype.readInt32BE = a(function(e, t) {
		return e = e >>> 0, t || U(e, 4, this.length), this[e] << 24 | this[e + 1] << 16 | this[e + 2] << 8 | this[e + 3];
	}, "readInt32BE");
	p.prototype.readBigInt64LE = be(a(function(e) {
		e = e >>> 0, Le(e, "offset");
		let t = this[e], n = this[e + 7];
		(t === void 0 || n === void 0) && We(e, this.length - 8);
		let i = this[e + 4] + this[e + 5] * 256 + this[e + 6] * 2 ** 16 + (n << 24);
		return (BigInt(i) << BigInt(32)) + BigInt(t + this[++e] * 256 + this[++e] * 2 ** 16 + this[++e] * 2 ** 24);
	}, "readBigInt64LE"));
	p.prototype.readBigInt64BE = be(a(function(e) {
		e = e >>> 0, Le(e, "offset");
		let t = this[e], n = this[e + 7];
		(t === void 0 || n === void 0) && We(e, this.length - 8);
		let i = (t << 24) + this[++e] * 2 ** 16 + this[++e] * 256 + this[++e];
		return (BigInt(i) << BigInt(32)) + BigInt(this[++e] * 2 ** 24 + this[++e] * 2 ** 16 + this[++e] * 256 + n);
	}, "readBigInt64BE"));
	p.prototype.readFloatLE = a(function(e, t) {
		return e = e >>> 0, t || U(e, 4, this.length), Re.read(this, e, !0, 23, 4);
	}, "readFloatLE");
	p.prototype.readFloatBE = a(function(e, t) {
		return e = e >>> 0, t || U(e, 4, this.length), Re.read(this, e, !1, 23, 4);
	}, "readFloatBE");
	p.prototype.readDoubleLE = a(function(e, t) {
		return e = e >>> 0, t || U(e, 8, this.length), Re.read(this, e, !0, 52, 8);
	}, "readDoubleLE");
	p.prototype.readDoubleBE = a(function(e, t) {
		return e = e >>> 0, t || U(e, 8, this.length), Re.read(this, e, !1, 52, 8);
	}, "readDoubleBE");
	function V(r, e, t, n, i, s) {
		if (!p.isBuffer(r)) throw new TypeError("\"buffer\" argument must be a Buffer instance");
		if (e > i || e < s) throw new RangeError("\"value\" argument is out of bounds");
		if (t + n > r.length) throw new RangeError("Index out of range");
	}
	a(V, "checkInt");
	p.prototype.writeUintLE = p.prototype.writeUIntLE = a(function(e, t, n, i) {
		if (e = +e, t = t >>> 0, n = n >>> 0, !i) {
			let u = Math.pow(2, 8 * n) - 1;
			V(this, e, t, n, u, 0);
		}
		let s = 1, o = 0;
		for (this[t] = e & 255; ++o < n && (s *= 256);) this[t + o] = e / s & 255;
		return t + n;
	}, "writeUIntLE");
	p.prototype.writeUintBE = p.prototype.writeUIntBE = a(function(e, t, n, i) {
		if (e = +e, t = t >>> 0, n = n >>> 0, !i) {
			let u = Math.pow(2, 8 * n) - 1;
			V(this, e, t, n, u, 0);
		}
		let s = n - 1, o = 1;
		for (this[t + s] = e & 255; --s >= 0 && (o *= 256);) this[t + s] = e / o & 255;
		return t + n;
	}, "writeUIntBE");
	p.prototype.writeUint8 = p.prototype.writeUInt8 = a(function(e, t, n) {
		return e = +e, t = t >>> 0, n || V(this, e, t, 1, 255, 0), this[t] = e & 255, t + 1;
	}, "writeUInt8");
	p.prototype.writeUint16LE = p.prototype.writeUInt16LE = a(function(e, t, n) {
		return e = +e, t = t >>> 0, n || V(this, e, t, 2, 65535, 0), this[t] = e & 255, this[t + 1] = e >>> 8, t + 2;
	}, "writeUInt16LE");
	p.prototype.writeUint16BE = p.prototype.writeUInt16BE = a(function(e, t, n) {
		return e = +e, t = t >>> 0, n || V(this, e, t, 2, 65535, 0), this[t] = e >>> 8, this[t + 1] = e & 255, t + 2;
	}, "writeUInt16BE");
	p.prototype.writeUint32LE = p.prototype.writeUInt32LE = a(function(e, t, n) {
		return e = +e, t = t >>> 0, n || V(this, e, t, 4, 0xffffffff, 0), this[t + 3] = e >>> 24, this[t + 2] = e >>> 16, this[t + 1] = e >>> 8, this[t] = e & 255, t + 4;
	}, "writeUInt32LE");
	p.prototype.writeUint32BE = p.prototype.writeUInt32BE = a(function(e, t, n) {
		return e = +e, t = t >>> 0, n || V(this, e, t, 4, 0xffffffff, 0), this[t] = e >>> 24, this[t + 1] = e >>> 16, this[t + 2] = e >>> 8, this[t + 3] = e & 255, t + 4;
	}, "writeUInt32BE");
	function Jn(r, e, t, n, i) {
		ni(e, n, i, r, t, 7);
		let s = Number(e & BigInt(0xffffffff));
		r[t++] = s, s = s >> 8, r[t++] = s, s = s >> 8, r[t++] = s, s = s >> 8, r[t++] = s;
		let o = Number(e >> BigInt(32) & BigInt(0xffffffff));
		return r[t++] = o, o = o >> 8, r[t++] = o, o = o >> 8, r[t++] = o, o = o >> 8, r[t++] = o, t;
	}
	a(Jn, "wrtBigUInt64LE");
	function Xn(r, e, t, n, i) {
		ni(e, n, i, r, t, 7);
		let s = Number(e & BigInt(0xffffffff));
		r[t + 7] = s, s = s >> 8, r[t + 6] = s, s = s >> 8, r[t + 5] = s, s = s >> 8, r[t + 4] = s;
		let o = Number(e >> BigInt(32) & BigInt(0xffffffff));
		return r[t + 3] = o, o = o >> 8, r[t + 2] = o, o = o >> 8, r[t + 1] = o, o = o >> 8, r[t] = o, t + 8;
	}
	a(Xn, "wrtBigUInt64BE");
	p.prototype.writeBigUInt64LE = be(a(function(e, t = 0) {
		return Jn(this, e, t, BigInt(0), BigInt("0xffffffffffffffff"));
	}, "writeBigUInt64LE"));
	p.prototype.writeBigUInt64BE = be(a(function(e, t = 0) {
		return Xn(this, e, t, BigInt(0), BigInt("0xffffffffffffffff"));
	}, "writeBigUInt64BE"));
	p.prototype.writeIntLE = a(function(e, t, n, i) {
		if (e = +e, t = t >>> 0, !i) {
			let c = Math.pow(2, 8 * n - 1);
			V(this, e, t, n, c - 1, -c);
		}
		let s = 0, o = 1, u = 0;
		for (this[t] = e & 255; ++s < n && (o *= 256);) e < 0 && u === 0 && this[t + s - 1] !== 0 && (u = 1), this[t + s] = (e / o >> 0) - u & 255;
		return t + n;
	}, "writeIntLE");
	p.prototype.writeIntBE = a(function(e, t, n, i) {
		if (e = +e, t = t >>> 0, !i) {
			let c = Math.pow(2, 8 * n - 1);
			V(this, e, t, n, c - 1, -c);
		}
		let s = n - 1, o = 1, u = 0;
		for (this[t + s] = e & 255; --s >= 0 && (o *= 256);) e < 0 && u === 0 && this[t + s + 1] !== 0 && (u = 1), this[t + s] = (e / o >> 0) - u & 255;
		return t + n;
	}, "writeIntBE");
	p.prototype.writeInt8 = a(function(e, t, n) {
		return e = +e, t = t >>> 0, n || V(this, e, t, 1, 127, -128), e < 0 && (e = 255 + e + 1), this[t] = e & 255, t + 1;
	}, "writeInt8");
	p.prototype.writeInt16LE = a(function(e, t, n) {
		return e = +e, t = t >>> 0, n || V(this, e, t, 2, 32767, -32768), this[t] = e & 255, this[t + 1] = e >>> 8, t + 2;
	}, "writeInt16LE");
	p.prototype.writeInt16BE = a(function(e, t, n) {
		return e = +e, t = t >>> 0, n || V(this, e, t, 2, 32767, -32768), this[t] = e >>> 8, this[t + 1] = e & 255, t + 2;
	}, "writeInt16BE");
	p.prototype.writeInt32LE = a(function(e, t, n) {
		return e = +e, t = t >>> 0, n || V(this, e, t, 4, 0x7fffffff, -0x80000000), this[t] = e & 255, this[t + 1] = e >>> 8, this[t + 2] = e >>> 16, this[t + 3] = e >>> 24, t + 4;
	}, "writeInt32LE");
	p.prototype.writeInt32BE = a(function(e, t, n) {
		return e = +e, t = t >>> 0, n || V(this, e, t, 4, 0x7fffffff, -0x80000000), e < 0 && (e = 0xffffffff + e + 1), this[t] = e >>> 24, this[t + 1] = e >>> 16, this[t + 2] = e >>> 8, this[t + 3] = e & 255, t + 4;
	}, "writeInt32BE");
	p.prototype.writeBigInt64LE = be(a(function(e, t = 0) {
		return Jn(this, e, t, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
	}, "writeBigInt64LE"));
	p.prototype.writeBigInt64BE = be(a(function(e, t = 0) {
		return Xn(this, e, t, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
	}, "writeBigInt64BE"));
	function ei(r, e, t, n, i, s) {
		if (t + n > r.length) throw new RangeError("Index out of range");
		if (t < 0) throw new RangeError("Index out of range");
	}
	a(ei, "checkIEEE754");
	function ti(r, e, t, n, i) {
		return e = +e, t = t >>> 0, i || ei(r, e, t, 4, 34028234663852886e22, -34028234663852886e22), Re.write(r, e, t, n, 23, 4), t + 4;
	}
	a(ti, "writeFloat");
	p.prototype.writeFloatLE = a(function(e, t, n) {
		return ti(this, e, t, !0, n);
	}, "writeFloatLE");
	p.prototype.writeFloatBE = a(function(e, t, n) {
		return ti(this, e, t, !1, n);
	}, "writeFloatBE");
	function ri(r, e, t, n, i) {
		return e = +e, t = t >>> 0, i || ei(r, e, t, 8, 17976931348623157e292, -17976931348623157e292), Re.write(r, e, t, n, 52, 8), t + 8;
	}
	a(ri, "writeDouble");
	p.prototype.writeDoubleLE = a(function(e, t, n) {
		return ri(this, e, t, !0, n);
	}, "writeDoubleLE");
	p.prototype.writeDoubleBE = a(function(e, t, n) {
		return ri(this, e, t, !1, n);
	}, "writeDoubleBE");
	p.prototype.copy = a(function(e, t, n, i) {
		if (!p.isBuffer(e)) throw new TypeError("argument should be a Buffer");
		if (n || (n = 0), !i && i !== 0 && (i = this.length), t >= e.length && (t = e.length), t || (t = 0), i > 0 && i < n && (i = n), i === n || e.length === 0 || this.length === 0) return 0;
		if (t < 0) throw new RangeError("targetStart out of bounds");
		if (n < 0 || n >= this.length) throw new RangeError("Index out of range");
		if (i < 0) throw new RangeError("sourceEnd out of bounds");
		i > this.length && (i = this.length), e.length - t < i - n && (i = e.length - t + n);
		let s = i - n;
		return this === e && typeof Uint8Array.prototype.copyWithin == "function" ? this.copyWithin(t, n, i) : Uint8Array.prototype.set.call(e, this.subarray(n, i), t), s;
	}, "copy");
	p.prototype.fill = a(function(e, t, n, i) {
		if (typeof e == "string") {
			if (typeof t == "string" ? (i = t, t = 0, n = this.length) : typeof n == "string" && (i = n, n = this.length), i !== void 0 && typeof i != "string") throw new TypeError("encoding must be a string");
			if (typeof i == "string" && !p.isEncoding(i)) throw new TypeError("Unknown encoding: " + i);
			if (e.length === 1) {
				let o = e.charCodeAt(0);
				(i === "utf8" && o < 128 || i === "latin1") && (e = o);
			}
		} else typeof e == "number" ? e = e & 255 : typeof e == "boolean" && (e = Number(e));
		if (t < 0 || this.length < t || this.length < n) throw new RangeError("Out of range index");
		if (n <= t) return this;
		t = t >>> 0, n = n === void 0 ? this.length : n >>> 0, e || (e = 0);
		let s;
		if (typeof e == "number") for (s = t; s < n; ++s) this[s] = e;
		else {
			let o = p.isBuffer(e) ? e : p.from(e, i), u = o.length;
			if (u === 0) throw new TypeError("The value \"" + e + "\" is invalid for argument \"value\"");
			for (s = 0; s < n - t; ++s) this[s + t] = o[s % u];
		}
		return this;
	}, "fill");
	var Pe = {};
	function Vt(r, e, t) {
		var n;
		Pe[r] = (n = class extends t {
			constructor() {
				super(), Object.defineProperty(this, "message", {
					value: e.apply(this, arguments),
					writable: !0,
					configurable: !0
				}), this.name = `${this.name} [${r}]`, this.stack, delete this.name;
			}
			get code() {
				return r;
			}
			set code(s) {
				Object.defineProperty(this, "code", {
					configurable: !0,
					enumerable: !0,
					value: s,
					writable: !0
				});
			}
			toString() {
				return `${this.name} [${r}\
]: ${this.message}`;
			}
		}, a(n, "NodeError"), n);
	}
	a(Vt, "E");
	Vt("ERR_BUFFER_OUT_OF_BOUNDS", function(r) {
		return r ? `${r} is outside of buffer bounds` : "Attempt to access memory outside buffer bounds";
	}, RangeError);
	Vt("ERR_INVALID_ARG_TYPE", function(r, e) {
		return `The "${r}" argument must be of type number. Received typ\
e ${typeof e}`;
	}, TypeError);
	Vt("ERR_OUT_OF_RANGE", function(r, e, t) {
		let n = `The value of "${r}" is out o\
f range.`, i = t;
		return Number.isInteger(t) && Math.abs(t) > 2 ** 32 ? i = Gn(String(t)) : typeof t == "bigint" && (i = String(t), (t > BigInt(2) ** BigInt(32) || t < -(BigInt(2) ** BigInt(32))) && (i = Gn(i)), i += "n"), n += ` It must be ${e}. Re\
ceived ${i}`, n;
	}, RangeError);
	function Gn(r) {
		let e = "", t = r.length, n = r[0] === "-" ? 1 : 0;
		for (; t >= n + 4; t -= 3) e = `\
_${r.slice(t - 3, t)}${e}`;
		return `${r.slice(0, t)}${e}`;
	}
	a(Gn, "addNumericalSeparator");
	function aa(r, e, t) {
		Le(e, "offset"), (r[e] === void 0 || r[e + t] === void 0) && We(e, r.length - (t + 1));
	}
	a(aa, "checkBounds");
	function ni(r, e, t, n, i, s) {
		if (r > t || r < e) {
			let o = typeof e == "bigint" ? "n" : "", u;
			throw s > 3 ? e === 0 || e === BigInt(0) ? u = `>= 0${o} and < 2${o}\
 ** ${(s + 1) * 8}${o}` : u = `>= -(2${o} ** ${(s + 1) * 8 - 1}${o}) and < 2 ** ${(s + 1) * 8 - 1}${o}` : u = `>= ${e}${o} a\
nd <= ${t}${o}`, new Pe.ERR_OUT_OF_RANGE("value", u, r);
		}
		aa(n, i, s);
	}
	a(ni, "checkIntBI");
	function Le(r, e) {
		if (typeof r != "number") throw new Pe.ERR_INVALID_ARG_TYPE(e, "number", r);
	}
	a(Le, "validateNumber");
	function We(r, e, t) {
		throw Math.floor(r) !== r ? (Le(r, t), new Pe.ERR_OUT_OF_RANGE(t || "offset", "an integer", r)) : e < 0 ? new Pe.ERR_BUFFER_OUT_OF_BOUNDS() : new Pe.ERR_OUT_OF_RANGE(t || "offset", `>= ${t ? 1 : 0} and <= ${e}`, r);
	}
	a(We, "boundsError");
	var ua = /[^+/0-9A-Za-z-_]/g;
	function ca(r) {
		if (r = r.split("=")[0], r = r.trim().replace(ua, ""), r.length < 2) return "";
		for (; r.length % 4 !== 0;) r = r + "=";
		return r;
	}
	a(ca, "base64clean");
	function $t(r, e) {
		e = e || 1 / 0;
		let t, n = r.length, i = null, s = [];
		for (let o = 0; o < n; ++o) {
			if (t = r.charCodeAt(o), t > 55295 && t < 57344) {
				if (!i) {
					if (t > 56319) {
						(e -= 3) > -1 && s.push(239, 191, 189);
						continue;
					} else if (o + 1 === n) {
						(e -= 3) > -1 && s.push(239, 191, 189);
						continue;
					}
					i = t;
					continue;
				}
				if (t < 56320) {
					(e -= 3) > -1 && s.push(239, 191, 189), i = t;
					continue;
				}
				t = (i - 55296 << 10 | t - 56320) + 65536;
			} else i && (e -= 3) > -1 && s.push(239, 191, 189);
			if (i = null, t < 128) {
				if ((e -= 1) < 0) break;
				s.push(t);
			} else if (t < 2048) {
				if ((e -= 2) < 0) break;
				s.push(t >> 6 | 192, t & 63 | 128);
			} else if (t < 65536) {
				if ((e -= 3) < 0) break;
				s.push(t >> 12 | 224, t >> 6 & 63 | 128, t & 63 | 128);
			} else if (t < 1114112) {
				if ((e -= 4) < 0) break;
				s.push(t >> 18 | 240, t >> 12 & 63 | 128, t >> 6 & 63 | 128, t & 63 | 128);
			} else throw new Error("Invalid code point");
		}
		return s;
	}
	a($t, "utf8ToBytes");
	function la(r) {
		let e = [];
		for (let t = 0; t < r.length; ++t) e.push(r.charCodeAt(t) & 255);
		return e;
	}
	a(la, "asciiToBytes");
	function fa(r, e) {
		let t, n, i, s = [];
		for (let o = 0; o < r.length && !((e -= 2) < 0); ++o) t = r.charCodeAt(o), n = t >> 8, i = t % 256, s.push(i), s.push(n);
		return s;
	}
	a(fa, "utf16leToBytes");
	function ii(r) {
		return Wt.toByteArray(ca(r));
	}
	a(ii, "base64ToBytes");
	function ht(r, e, t, n) {
		let i = 0;
		for (; i < n && !(i + t >= e.length || i >= r.length); ++i) e[i + t] = r[i];
		return i;
	}
	a(ht, "blitBuffer");
	function fe(r, e) {
		return r instanceof e || r != null && r.constructor != null && r.constructor.name != null && r.constructor.name === e.name;
	}
	a(fe, "isInstance");
	function zt(r) {
		return r !== r;
	}
	a(zt, "numberIsNaN");
	var ha = (function() {
		let r = "0123456789abcdef", e = new Array(256);
		for (let t = 0; t < 16; ++t) {
			let n = t * 16;
			for (let i = 0; i < 16; ++i) e[n + i] = r[t] + r[i];
		}
		return e;
	})();
	function be(r) {
		return typeof BigInt > "u" ? pa : r;
	}
	a(be, "defineBigIntMethod");
	function pa() {
		throw new Error("BigInt not supported");
	}
	a(pa, "BufferBigIntNotDefined");
}), b, x, d, y, h = K(() => {
	"use strict";
	b = globalThis, x = globalThis.setImmediate ?? ((r) => setTimeout(r, 0)), globalThis.clearImmediate, d = typeof globalThis.Buffer == "function" && typeof globalThis.Buffer.allocUnsafe == "function" ? globalThis.Buffer : si().Buffer, y = globalThis.process ?? {};
	y.env ?? (y.env = {});
	try {
		y.nextTick(() => {});
	} catch {
		let e = Promise.resolve();
		y.nextTick = e.then.bind(e);
	}
});
var ve = T((Af, Xt) => {
	"use strict";
	h();
	var Fe = typeof Reflect == "object" ? Reflect : null, yi = Fe && typeof Fe.apply == "function" ? Fe.apply : a(function(e, t, n) {
		return Function.prototype.apply.call(e, t, n);
	}, "ReflectApply"), bt;
	Fe && typeof Fe.ownKeys == "function" ? bt = Fe.ownKeys : Object.getOwnPropertySymbols ? bt = a(function(e) {
		return Object.getOwnPropertyNames(e).concat(Object.getOwnPropertySymbols(e));
	}, "ReflectOwnKeys") : bt = a(function(e) {
		return Object.getOwnPropertyNames(e);
	}, "ReflectOwnKeys");
	function Pa(r) {
		console && console.warn && console.warn(r);
	}
	a(Pa, "ProcessEmitWarning");
	var gi = Number.isNaN || a(function(e) {
		return e !== e;
	}, "NumberIsNaN");
	function P() {
		P.init.call(this);
	}
	a(P, "EventEmitter");
	Xt.exports = P;
	Xt.exports.once = Fa;
	P.EventEmitter = P;
	P.prototype._events = void 0;
	P.prototype._eventsCount = 0;
	P.prototype._maxListeners = void 0;
	var mi = 10;
	function xt(r) {
		if (typeof r != "function") throw new TypeError("The \"listener\" argument must be of type Function. Received type " + typeof r);
	}
	a(xt, "checkListener");
	Object.defineProperty(P, "defaultMaxListeners", {
		enumerable: !0,
		get: a(function() {
			return mi;
		}, "get"),
		set: a(function(r) {
			if (typeof r != "number" || r < 0 || gi(r)) throw new RangeError("The value of \"defaultMaxListeners\" is out of range. It must be a non-negative number. Received " + r + ".");
			mi = r;
		}, "set")
	});
	P.init = function() {
		(this._events === void 0 || this._events === Object.getPrototypeOf(this)._events) && (this._events = Object.create(null), this._eventsCount = 0), this._maxListeners = this._maxListeners || void 0;
	};
	P.prototype.setMaxListeners = a(function(e) {
		if (typeof e != "number" || e < 0 || gi(e)) throw new RangeError("The value of \"n\" is out of range. It must be a non-negative number. Received " + e + ".");
		return this._maxListeners = e, this;
	}, "setMaxListeners");
	function wi(r) {
		return r._maxListeners === void 0 ? P.defaultMaxListeners : r._maxListeners;
	}
	a(wi, "_getMaxListeners");
	P.prototype.getMaxListeners = a(function() {
		return wi(this);
	}, "getMaxListeners");
	P.prototype.emit = a(function(e) {
		for (var t = [], n = 1; n < arguments.length; n++) t.push(arguments[n]);
		var i = e === "error", s = this._events;
		if (s !== void 0) i = i && s.error === void 0;
		else if (!i) return !1;
		if (i) {
			var o;
			if (t.length > 0 && (o = t[0]), o instanceof Error) throw o;
			var u = /* @__PURE__ */ new Error("Unhandled error." + (o ? " (" + o.message + ")" : ""));
			throw u.context = o, u;
		}
		var c = s[e];
		if (c === void 0) return !1;
		if (typeof c == "function") yi(c, this, t);
		else for (var l = c.length, f = Ei(c, l), n = 0; n < l; ++n) yi(f[n], this, t);
		return !0;
	}, "emit");
	function bi(r, e, t, n) {
		var i, s, o;
		if (xt(t), s = r._events, s === void 0 ? (s = r._events = Object.create(null), r._eventsCount = 0) : (s.newListener !== void 0 && (r.emit("newListener", e, t.listener ? t.listener : t), s = r._events), o = s[e]), o === void 0) o = s[e] = t, ++r._eventsCount;
		else if (typeof o == "function" ? o = s[e] = n ? [t, o] : [o, t] : n ? o.unshift(t) : o.push(t), i = wi(r), i > 0 && o.length > i && !o.warned) {
			o.warned = !0;
			var u = /* @__PURE__ */ new Error("Possible EventEmitter memory leak detected. " + o.length + " " + String(e) + " listeners added. Use emitter.setMaxListeners() to increase limit");
			u.name = "MaxListenersExceededWarning", u.emitter = r, u.type = e, u.count = o.length, Pa(u);
		}
		return r;
	}
	a(bi, "_addListener");
	P.prototype.addListener = a(function(e, t) {
		return bi(this, e, t, !1);
	}, "addListener");
	P.prototype.on = P.prototype.addListener;
	P.prototype.prependListener = a(function(e, t) {
		return bi(this, e, t, !0);
	}, "prependListener");
	function Ra() {
		if (!this.fired) return this.target.removeListener(this.type, this.wrapFn), this.fired = !0, arguments.length === 0 ? this.listener.call(this.target) : this.listener.apply(this.target, arguments);
	}
	a(Ra, "onceWrapper");
	function xi(r, e, t) {
		var n = {
			fired: !1,
			wrapFn: void 0,
			target: r,
			type: e,
			listener: t
		}, i = Ra.bind(n);
		return i.listener = t, n.wrapFn = i, i;
	}
	a(xi, "_onceWrap");
	P.prototype.once = a(function(e, t) {
		return xt(t), this.on(e, xi(this, e, t)), this;
	}, "once");
	P.prototype.prependOnceListener = a(function(e, t) {
		return xt(t), this.prependListener(e, xi(this, e, t)), this;
	}, "prependOnceListener");
	P.prototype.removeListener = a(function(e, t) {
		var n, i, s, o, u;
		if (xt(t), i = this._events, i === void 0) return this;
		if (n = i[e], n === void 0) return this;
		if (n === t || n.listener === t) --this._eventsCount === 0 ? this._events = Object.create(null) : (delete i[e], i.removeListener && this.emit("removeListener", e, n.listener || t));
		else if (typeof n != "function") {
			for (s = -1, o = n.length - 1; o >= 0; o--) if (n[o] === t || n[o].listener === t) {
				u = n[o].listener, s = o;
				break;
			}
			if (s < 0) return this;
			s === 0 ? n.shift() : La(n, s), n.length === 1 && (i[e] = n[0]), i.removeListener !== void 0 && this.emit("removeListener", e, u || t);
		}
		return this;
	}, "removeListener");
	P.prototype.off = P.prototype.removeListener;
	P.prototype.removeAllListeners = a(function(e) {
		var t, n = this._events, i;
		if (n === void 0) return this;
		if (n.removeListener === void 0) return arguments.length === 0 ? (this._events = Object.create(null), this._eventsCount = 0) : n[e] !== void 0 && (--this._eventsCount === 0 ? this._events = Object.create(null) : delete n[e]), this;
		if (arguments.length === 0) {
			var s = Object.keys(n), o;
			for (i = 0; i < s.length; ++i) o = s[i], o !== "removeListener" && this.removeAllListeners(o);
			return this.removeAllListeners("removeListener"), this._events = Object.create(null), this._eventsCount = 0, this;
		}
		if (t = n[e], typeof t == "function") this.removeListener(e, t);
		else if (t !== void 0) for (i = t.length - 1; i >= 0; i--) this.removeListener(e, t[i]);
		return this;
	}, "removeAllListeners");
	function vi(r, e, t) {
		var n = r._events;
		if (n === void 0) return [];
		var i = n[e];
		return i === void 0 ? [] : typeof i == "function" ? t ? [i.listener || i] : [i] : t ? Ba(i) : Ei(i, i.length);
	}
	a(vi, "_listeners");
	P.prototype.listeners = a(function(e) {
		return vi(this, e, !0);
	}, "listeners");
	P.prototype.rawListeners = a(function(e) {
		return vi(this, e, !1);
	}, "rawListeners");
	P.listenerCount = function(r, e) {
		return typeof r.listenerCount == "function" ? r.listenerCount(e) : Si.call(r, e);
	};
	P.prototype.listenerCount = Si;
	function Si(r) {
		var e = this._events;
		if (e !== void 0) {
			var t = e[r];
			if (typeof t == "function") return 1;
			if (t !== void 0) return t.length;
		}
		return 0;
	}
	a(Si, "listenerCount");
	P.prototype.eventNames = a(function() {
		return this._eventsCount > 0 ? bt(this._events) : [];
	}, "eventNames");
	function Ei(r, e) {
		for (var t = new Array(e), n = 0; n < e; ++n) t[n] = r[n];
		return t;
	}
	a(Ei, "arrayClone");
	function La(r, e) {
		for (; e + 1 < r.length; e++) r[e] = r[e + 1];
		r.pop();
	}
	a(La, "spliceOne");
	function Ba(r) {
		for (var e = new Array(r.length), t = 0; t < e.length; ++t) e[t] = r[t].listener || r[t];
		return e;
	}
	a(Ba, "unwrapListeners");
	function Fa(r, e) {
		return new Promise(function(t, n) {
			function i(o) {
				r.removeListener(e, s), n(o);
			}
			a(i, "errorListener");
			function s() {
				typeof r.removeListener == "function" && r.removeListener("error", i), t([].slice.call(arguments));
			}
			a(s, "resolver"), Ai(r, e, s, { once: !0 }), e !== "error" && Ma(r, i, { once: !0 });
		});
	}
	a(Fa, "once");
	function Ma(r, e, t) {
		typeof r.on == "function" && Ai(r, "error", e, t);
	}
	a(Ma, "addErrorHandlerIfEventEmitter");
	function Ai(r, e, t, n) {
		if (typeof r.on == "function") n.once ? r.once(e, t) : r.on(e, t);
		else if (typeof r.addEventListener == "function") r.addEventListener(e, a(function i(s) {
			n.once && r.removeEventListener(e, i), t(s);
		}, "wrapListener"));
		else throw new TypeError("The \"emitter\" argument must be of type EventEmitter. Received type " + typeof r);
	}
	a(Ai, "eventTargetAgnosticAddListener");
});
var Ti = {};
se(Ti, {
	Socket: () => de,
	isIP: () => ka
});
function ka(r) {
	return 0;
}
var _i, Ci, A, de, Ge = K(() => {
	"use s\
trict";
	h();
	_i = we(ve(), 1);
	a(ka, "isIP");
	Ci = /^[^.]+\./, A = class A extends _i.EventEmitter {
		constructor() {
			super(...arguments);
			E(this, "opts", {});
			E(this, "connecting", !1);
			E(this, "pending", !0);
			E(this, "writable", !0);
			E(this, "encrypted", !1);
			E(this, "authorized", !1);
			E(this, "destroyed", !1);
			E(this, "ws", null);
			E(this, "writeBuffer");
			E(this, "tlsState", 0);
			E(this, "tlsRead");
			E(this, "tlsWrite");
		}
		static get poolQueryViaFetch() {
			return A.opts.poolQueryViaFetch ?? A.defaults.poolQueryViaFetch;
		}
		static set poolQueryViaFetch(t) {
			A.opts.poolQueryViaFetch = t;
		}
		static get fetchEndpoint() {
			return A.opts.fetchEndpoint ?? A.defaults.fetchEndpoint;
		}
		static set fetchEndpoint(t) {
			A.opts.fetchEndpoint = t;
		}
		static get fetchConnectionCache() {
			return !0;
		}
		static set fetchConnectionCache(t) {
			console.warn("The `fetchConnectionCache` option is deprecated (now always `true`)");
		}
		static get fetchFunction() {
			return A.opts.fetchFunction ?? A.defaults.fetchFunction;
		}
		static set fetchFunction(t) {
			A.opts.fetchFunction = t;
		}
		static get webSocketConstructor() {
			return A.opts.webSocketConstructor ?? A.defaults.webSocketConstructor;
		}
		static set webSocketConstructor(t) {
			A.opts.webSocketConstructor = t;
		}
		get webSocketConstructor() {
			return this.opts.webSocketConstructor ?? A.webSocketConstructor;
		}
		set webSocketConstructor(t) {
			this.opts.webSocketConstructor = t;
		}
		static get wsProxy() {
			return A.opts.wsProxy ?? A.defaults.wsProxy;
		}
		static set wsProxy(t) {
			A.opts.wsProxy = t;
		}
		get wsProxy() {
			return this.opts.wsProxy ?? A.wsProxy;
		}
		set wsProxy(t) {
			this.opts.wsProxy = t;
		}
		static get coalesceWrites() {
			return A.opts.coalesceWrites ?? A.defaults.coalesceWrites;
		}
		static set coalesceWrites(t) {
			A.opts.coalesceWrites = t;
		}
		get coalesceWrites() {
			return this.opts.coalesceWrites ?? A.coalesceWrites;
		}
		set coalesceWrites(t) {
			this.opts.coalesceWrites = t;
		}
		static get useSecureWebSocket() {
			return A.opts.useSecureWebSocket ?? A.defaults.useSecureWebSocket;
		}
		static set useSecureWebSocket(t) {
			A.opts.useSecureWebSocket = t;
		}
		get useSecureWebSocket() {
			return this.opts.useSecureWebSocket ?? A.useSecureWebSocket;
		}
		set useSecureWebSocket(t) {
			this.opts.useSecureWebSocket = t;
		}
		static get forceDisablePgSSL() {
			return A.opts.forceDisablePgSSL ?? A.defaults.forceDisablePgSSL;
		}
		static set forceDisablePgSSL(t) {
			A.opts.forceDisablePgSSL = t;
		}
		get forceDisablePgSSL() {
			return this.opts.forceDisablePgSSL ?? A.forceDisablePgSSL;
		}
		set forceDisablePgSSL(t) {
			this.opts.forceDisablePgSSL = t;
		}
		static get disableSNI() {
			return A.opts.disableSNI ?? A.defaults.disableSNI;
		}
		static set disableSNI(t) {
			A.opts.disableSNI = t;
		}
		get disableSNI() {
			return this.opts.disableSNI ?? A.disableSNI;
		}
		set disableSNI(t) {
			this.opts.disableSNI = t;
		}
		static get disableWarningInBrowsers() {
			return A.opts.disableWarningInBrowsers ?? A.defaults.disableWarningInBrowsers;
		}
		static set disableWarningInBrowsers(t) {
			A.opts.disableWarningInBrowsers = t;
		}
		get disableWarningInBrowsers() {
			return this.opts.disableWarningInBrowsers ?? A.disableWarningInBrowsers;
		}
		set disableWarningInBrowsers(t) {
			this.opts.disableWarningInBrowsers = t;
		}
		static get pipelineConnect() {
			return A.opts.pipelineConnect ?? A.defaults.pipelineConnect;
		}
		static set pipelineConnect(t) {
			A.opts.pipelineConnect = t;
		}
		get pipelineConnect() {
			return this.opts.pipelineConnect ?? A.pipelineConnect;
		}
		set pipelineConnect(t) {
			this.opts.pipelineConnect = t;
		}
		static get subtls() {
			return A.opts.subtls ?? A.defaults.subtls;
		}
		static set subtls(t) {
			A.opts.subtls = t;
		}
		get subtls() {
			return this.opts.subtls ?? A.subtls;
		}
		set subtls(t) {
			this.opts.subtls = t;
		}
		static get pipelineTLS() {
			return A.opts.pipelineTLS ?? A.defaults.pipelineTLS;
		}
		static set pipelineTLS(t) {
			A.opts.pipelineTLS = t;
		}
		get pipelineTLS() {
			return this.opts.pipelineTLS ?? A.pipelineTLS;
		}
		set pipelineTLS(t) {
			this.opts.pipelineTLS = t;
		}
		static get rootCerts() {
			return A.opts.rootCerts ?? A.defaults.rootCerts;
		}
		static set rootCerts(t) {
			A.opts.rootCerts = t;
		}
		get rootCerts() {
			return this.opts.rootCerts ?? A.rootCerts;
		}
		set rootCerts(t) {
			this.opts.rootCerts = t;
		}
		wsProxyAddrForHost(t, n) {
			let i = this.wsProxy;
			if (i === void 0) throw new Error("No WebSocket proxy is configured. Please see https://github.com/neondatabase/serverless/blob/main/CONFIG.md#wsproxy-string--host-string-port-number--string--string");
			return typeof i == "function" ? i(t, n) : `${i}?address=${t}:${n}`;
		}
		setNoDelay() {
			return this;
		}
		setKeepAlive() {
			return this;
		}
		ref() {
			return this;
		}
		unref() {
			return this;
		}
		connect(t, n, i) {
			this.connecting = !0, i && this.once("connect", i);
			let s = a(() => {
				this.connecting = !1, this.pending = !1, this.emit("connect"), this.emit("ready");
			}, "handleWebSocketOpen"), o = a((c, l = !1) => {
				c.binaryType = "arraybuffer", c.addEventListener("error", (f) => {
					this.emit("error", f), this.emit("close");
				}), c.addEventListener("message", (f) => {
					if (this.tlsState === 0) {
						let m = d.from(f.data);
						this.emit("data", m);
					}
				}), c.addEventListener("close", () => {
					this.destroyed = !0, this.emit("close");
				}), l ? s() : c.addEventListener("open", s);
			}, "configureWebSocket"), u;
			try {
				u = this.wsProxyAddrForHost(n, typeof t == "string" ? parseInt(t, 10) : t);
			} catch (c) {
				this.emit("error", c), this.emit("close");
				return;
			}
			try {
				let l = (this.useSecureWebSocket ? "wss:" : "ws:") + "//" + u;
				if (this.webSocketConstructor !== void 0) this.ws = new this.webSocketConstructor(l), o(this.ws);
				else try {
					this.ws = new WebSocket(l), o(this.ws);
				} catch {
					this.ws = new __unstable_WebSocket(l), o(this.ws);
				}
			} catch (c) {
				let f = (this.useSecureWebSocket ? "https:" : "http:") + "//" + u;
				fetch(f, { headers: { Upgrade: "websocket" } }).then((m) => {
					if (this.ws = m.webSocket, this.ws == null) throw c;
					this.ws.accept(), o(this.ws, !0);
				}).catch((m) => {
					this.emit("error", /* @__PURE__ */ new Error(`All attempts to open a WebSocket to connect to the database f\
ailed. Please refer to https://github.com/neondatabase/serverless/blob/main/CONFIG.md#websocketconst\
ructor-typeof-websocket--undefined. Details: ${m}`)), this.emit("close");
				});
			}
		}
		async startTls(t) {
			if (this.subtls === void 0) throw new Error("For Postgres SSL connections, you must set `neonConfig.subtls` to the subtls library. See https://github.com/neondatabase/serverless/blob/main/CONFIG.md for more information.");
			this.tlsState = 1;
			let n = await this.subtls.TrustedCert.databaseFromPEM(this.rootCerts), i = new this.subtls.WebSocketReadQueue(this.ws), s = i.read.bind(i), o = this.rawWrite.bind(this), { read: u, write: c } = await this.subtls.startTls(t, n, s, o, {
				useSNI: !this.disableSNI,
				expectPreData: this.pipelineTLS ? new Uint8Array([83]) : void 0
			});
			this.tlsRead = u, this.tlsWrite = c, this.tlsState = 2, this.encrypted = !0, this.authorized = !0, this.emit("secureConnection", this), this.tlsReadLoop().catch((l) => {
				this.destroyed || (this.destroyed = !0, this.emit("error", l), this.ws?.close());
			});
		}
		async tlsReadLoop() {
			for (;;) {
				let t = await this.tlsRead();
				if (t === void 0) break;
				{
					let n = d.from(t);
					this.emit("data", n);
				}
			}
		}
		rawWrite(t) {
			if (!this.coalesceWrites) {
				this.ws && this.ws.send(t);
				return;
			}
			if (this.writeBuffer === void 0) this.writeBuffer = t, setTimeout(() => {
				this.ws && this.ws.send(this.writeBuffer), this.writeBuffer = void 0;
			}, 0);
			else {
				let n = new Uint8Array(this.writeBuffer.length + t.length);
				n.set(this.writeBuffer), n.set(t, this.writeBuffer.length), this.writeBuffer = n;
			}
		}
		write(t, n = "utf8", i = (s) => {}) {
			return t.length === 0 ? (i(), !0) : (typeof t == "string" && (t = d.from(t, n)), this.tlsState === 0 ? (this.rawWrite(t), i()) : this.tlsState === 1 ? this.once("secureConnection", () => {
				this.write(t, n, i);
			}) : (this.tlsWrite(t), i()), !0);
		}
		end(t = d.alloc(0), n = "utf8", i = () => {}) {
			return this.write(t, n, () => {
				this.ws?.close(), i();
			}), this;
		}
		destroy() {
			return this.destroyed = !0, this.end();
		}
	};
	a(A, "Socket"), E(A, "defaults", {
		poolQueryViaFetch: !1,
		fetchEndpoint: a((t, n, i) => {
			let s;
			return i?.jwtAuth ? s = t.replace(Ci, "apiauth.") : s = t.replace(Ci, "api."), "https://" + s + "/sql";
		}, "fetchEndpoint"),
		fetchConnectionCache: !0,
		fetchFunction: void 0,
		webSocketConstructor: void 0,
		wsProxy: a((t) => t + "/v2", "wsProxy"),
		useSecureWebSocket: !0,
		forceDisablePgSSL: !0,
		coalesceWrites: !0,
		pipelineConnect: "password",
		subtls: void 0,
		rootCerts: "",
		pipelineTLS: !1,
		disableSNI: !1,
		disableWarningInBrowsers: !1
	}), E(A, "opts", {});
	de = A;
});
var tr = T((Ii) => {
	"use strict";
	h();
	Ii.parse = function(r, e) {
		return new er(r, e).parse();
	};
	var St = class St {
		constructor(e, t) {
			this.source = e, this.transform = t || Oa, this.position = 0, this.entries = [], this.recorded = [], this.dimension = 0;
		}
		isEof() {
			return this.position >= this.source.length;
		}
		nextCharacter() {
			var e = this.source[this.position++];
			return e === "\\" ? {
				value: this.source[this.position++],
				escaped: !0
			} : {
				value: e,
				escaped: !1
			};
		}
		record(e) {
			this.recorded.push(e);
		}
		newEntry(e) {
			var t;
			(this.recorded.length > 0 || e) && (t = this.recorded.join(""), t === "NULL" && !e && (t = null), t !== null && (t = this.transform(t)), this.entries.push(t), this.recorded = []);
		}
		consumeDimensions() {
			if (this.source[0] === "[") {
				for (; !this.isEof();) if (this.nextCharacter().value === "=") break;
			}
		}
		parse(e) {
			var t, n, i;
			for (this.consumeDimensions(); !this.isEof();) if (t = this.nextCharacter(), t.value === "{" && !i) this.dimension++, this.dimension > 1 && (n = new St(this.source.substr(this.position - 1), this.transform), this.entries.push(n.parse(!0)), this.position += n.position - 2);
			else if (t.value === "}" && !i) {
				if (this.dimension--, !this.dimension && (this.newEntry(), e)) return this.entries;
			} else t.value === "\"" && !t.escaped ? (i && this.newEntry(!0), i = !i) : t.value === "," && !i ? this.newEntry() : this.record(t.value);
			if (this.dimension !== 0) throw new Error("array dimension not balanced");
			return this.entries;
		}
	};
	a(St, "ArrayParser");
	var er = St;
	function Oa(r) {
		return r;
	}
	a(Oa, "identity");
});
var rr = T((Mf, Pi) => {
	h();
	var Ua = tr();
	Pi.exports = { create: a(function(r, e) {
		return { parse: a(function() {
			return Ua.parse(r, e);
		}, "parse") };
	}, "create") };
});
var Bi = T((Uf, Li) => {
	"use strict";
	h();
	var Da = /(\d{1,})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})(\.\d{1,})?.*?( BC)?$/, Qa = /^(\d{1,})-(\d{2})-(\d{2})( BC)?$/, qa = /([Z+-])(\d{2})?:?(\d{2})?:?(\d{2})?/, Na = /^-?infinity$/;
	Li.exports = a(function(e) {
		if (Na.test(e)) return Number(e.replace("i", "I"));
		var t = Da.exec(e);
		if (!t) return Wa(e) || null;
		var n = !!t[8], i = parseInt(t[1], 10);
		n && (i = Ri(i));
		var s = parseInt(t[2], 10) - 1, o = t[3], u = parseInt(t[4], 10), c = parseInt(t[5], 10), l = parseInt(t[6], 10), f = t[7];
		f = f ? 1e3 * parseFloat(f) : 0;
		var m, g = Ha(e);
		return g != null ? (m = new Date(Date.UTC(i, s, o, u, c, l, f)), nr(i) && m.setUTCFullYear(i), g !== 0 && m.setTime(m.getTime() - g)) : (m = new Date(i, s, o, u, c, l, f), nr(i) && m.setFullYear(i)), m;
	}, "parseDate");
	function Wa(r) {
		var e = Qa.exec(r);
		if (e) {
			var t = parseInt(e[1], 10);
			e[4] && (t = Ri(t));
			var i = parseInt(e[2], 10) - 1, s = e[3], o = new Date(t, i, s);
			return nr(t) && o.setFullYear(t), o;
		}
	}
	a(Wa, "getDate");
	function Ha(r) {
		if (r.endsWith("+00")) return 0;
		var e = qa.exec(r.split(" ")[1]);
		if (e) {
			var t = e[1];
			if (t === "Z") return 0;
			var n = t === "-" ? -1 : 1;
			return (parseInt(e[2], 10) * 3600 + parseInt(e[3] || 0, 10) * 60 + parseInt(e[4] || 0, 10)) * n * 1e3;
		}
	}
	a(Ha, "timeZoneOffset");
	function Ri(r) {
		return -(r - 1);
	}
	a(Ri, "bcYearToNegativeYear");
	function nr(r) {
		return r >= 0 && r < 100;
	}
	a(nr, "is0To99");
});
var Mi = T((qf, Fi) => {
	h();
	Fi.exports = $a;
	var ja = Object.prototype.hasOwnProperty;
	function $a(r) {
		for (var e = 1; e < arguments.length; e++) {
			var t = arguments[e];
			for (var n in t) ja.call(t, n) && (r[n] = t[n]);
		}
		return r;
	}
	a($a, "extend");
});
var Ui = T((Hf, Oi) => {
	"use strict";
	h();
	var Ga = Mi();
	Oi.exports = Me;
	function Me(r) {
		if (!(this instanceof Me)) return new Me(r);
		Ga(this, iu(r));
	}
	a(Me, "PostgresInterval");
	var Ka = [
		"seconds",
		"minutes",
		"hours",
		"days",
		"months",
		"years"
	];
	Me.prototype.toPostgres = function() {
		var r = Ka.filter(this.hasOwnProperty, this);
		return this.milliseconds && r.indexOf("seconds") < 0 && r.push("seconds"), r.length === 0 ? "0" : r.map(function(e) {
			var t = this[e] || 0;
			return e === "seconds" && this.milliseconds && (t = (t + this.milliseconds / 1e3).toFixed(6).replace(/\.?0+$/, "")), t + " " + e;
		}, this).join(" ");
	};
	var Va = {
		years: "Y",
		months: "M",
		days: "D",
		hours: "H",
		minutes: "M",
		seconds: "S"
	}, za = [
		"years",
		"months",
		"days"
	], Ya = [
		"hours",
		"minutes",
		"seconds"
	];
	Me.prototype.toISOString = Me.prototype.toISO = function() {
		var r = za.map(t, this).join(""), e = Ya.map(t, this).join("");
		return "P" + r + "T" + e;
		function t(n) {
			var i = this[n] || 0;
			return n === "seconds" && this.milliseconds && (i = (i + this.milliseconds / 1e3).toFixed(6).replace(/0+$/, "")), i + Va[n];
		}
	};
	var ir = "([+-]?\\d+)", Za = ir + "\\s+years?", Ja = ir + "\\s+mons?", Xa = ir + "\\s+days?", tu = new RegExp([
		Za,
		Ja,
		Xa,
		"([+-])?([\\d]*):(\\d\\d):(\\d\\d)\\.?(\\d{1,6})?"
	].map(function(r) {
		return "(" + r + ")?";
	}).join("\\s*")), ki = {
		years: 2,
		months: 4,
		days: 6,
		hours: 9,
		minutes: 10,
		seconds: 11,
		milliseconds: 12
	}, ru = [
		"hours",
		"minutes",
		"seconds",
		"milliseconds"
	];
	function nu(r) {
		var e = r + "000000".slice(r.length);
		return parseInt(e, 10) / 1e3;
	}
	a(nu, "parseMilliseconds");
	function iu(r) {
		if (!r) return {};
		var e = tu.exec(r), t = e[8] === "-";
		return Object.keys(ki).reduce(function(n, i) {
			var o = e[ki[i]];
			return !o || (o = i === "milliseconds" ? nu(o) : parseInt(o, 10), !o) || (t && ~ru.indexOf(i) && (o *= -1), n[i] = o), n;
		}, {});
	}
	a(iu, "parse");
});
var qi = T((Gf, Qi) => {
	"use strict";
	h();
	var Di = d.from || d;
	Qi.exports = a(function(e) {
		if (/^\\x/.test(e)) return Di(e.substr(2), "hex");
		for (var t = "", n = 0; n < e.length;) if (e[n] !== "\\") t += e[n], ++n;
		else if (/[0-7]{3}/.test(e.substr(n + 1, 3))) t += String.fromCharCode(parseInt(e.substr(n + 1, 3), 8)), n += 4;
		else {
			for (var i = 1; n + i < e.length && e[n + i] === "\\";) i++;
			for (var s = 0; s < Math.floor(i / 2); ++s) t += "\\";
			n += Math.floor(i / 2) * 2;
		}
		return Di(t, "binary");
	}, "parseBytea");
});
var Ki = T((zf, Gi) => {
	h();
	var Ke = tr(), Ve = rr(), Et = Bi(), Wi = Ui(), Hi = qi();
	function At(r) {
		return a(function(t) {
			return t === null ? t : r(t);
		}, "nullAllowed");
	}
	a(At, "allowNull");
	function ji(r) {
		return r === null ? r : r === "TRUE" || r === "t" || r === "true" || r === "y" || r === "yes" || r === "on" || r === "1";
	}
	a(ji, "parseBool");
	function su(r) {
		return r ? Ke.parse(r, ji) : null;
	}
	a(su, "parseBoolArray");
	function ou(r) {
		return parseInt(r, 10);
	}
	a(ou, "parseBaseTenInt");
	function sr(r) {
		return r ? Ke.parse(r, At(ou)) : null;
	}
	a(sr, "parseIntegerArray");
	function au(r) {
		return r ? Ke.parse(r, At(function(e) {
			return $i(e).trim();
		})) : null;
	}
	a(au, "parseBigIntegerArray");
	var uu = a(function(r) {
		if (!r) return null;
		return Ve.create(r, function(t) {
			return t !== null && (t = cr(t)), t;
		}).parse();
	}, "parsePointArray"), or = a(function(r) {
		if (!r) return null;
		return Ve.create(r, function(t) {
			return t !== null && (t = parseFloat(t)), t;
		}).parse();
	}, "parseFloatArray"), ee = a(function(r) {
		if (!r) return null;
		return Ve.create(r).parse();
	}, "parseStringArray"), ar = a(function(r) {
		if (!r) return null;
		return Ve.create(r, function(t) {
			return t !== null && (t = Et(t)), t;
		}).parse();
	}, "parseDateArray"), cu = a(function(r) {
		if (!r) return null;
		return Ve.create(r, function(t) {
			return t !== null && (t = Wi(t)), t;
		}).parse();
	}, "parseIntervalArray"), lu = a(function(r) {
		return r ? Ke.parse(r, At(Hi)) : null;
	}, "parseByteAArray"), ur = a(function(r) {
		return parseInt(r, 10);
	}, "parseInteger"), $i = a(function(r) {
		var e = String(r);
		return /^\d+$/.test(e) ? e : r;
	}, "parseBigInteger"), Ni = a(function(r) {
		return r ? Ke.parse(r, At(JSON.parse)) : null;
	}, "parseJsonArray"), cr = a(function(r) {
		return r[0] !== "(" ? null : (r = r.substring(1, r.length - 1).split(","), {
			x: parseFloat(r[0]),
			y: parseFloat(r[1])
		});
	}, "parsePoint"), fu = a(function(r) {
		if (r[0] !== "<" && r[1] !== "(") return null;
		for (var e = "(", t = "", n = !1, i = 2; i < r.length - 1; i++) {
			if (n || (e += r[i]), r[i] === ")") {
				n = !0;
				continue;
			} else if (!n) continue;
			r[i] !== "," && (t += r[i]);
		}
		var s = cr(e);
		return s.radius = parseFloat(t), s;
	}, "parseCircle");
	Gi.exports = { init: a(function(r) {
		r(20, $i), r(21, ur), r(23, ur), r(26, ur), r(700, parseFloat), r(701, parseFloat), r(16, ji), r(1082, Et), r(1114, Et), r(1184, Et), r(600, cr), r(651, ee), r(718, fu), r(1e3, su), r(1001, lu), r(1005, sr), r(1007, sr), r(1028, sr), r(1016, au), r(1017, uu), r(1021, or), r(1022, or), r(1231, or), r(1014, ee), r(1015, ee), r(1008, ee), r(1009, ee), r(1040, ee), r(1041, ee), r(1115, ar), r(1182, ar), r(1185, ar), r(1186, Wi), r(1187, cu), r(17, Hi), r(114, JSON.parse.bind(JSON)), r(3802, JSON.parse.bind(JSON)), r(199, Ni), r(3807, Ni), r(3907, ee), r(2951, ee), r(791, ee), r(1183, ee), r(1270, ee);
	}, "init") };
});
var zi = T((Jf, Vi) => {
	"use strict";
	h();
	var z = 1e6;
	function pu(r) {
		var e = r.readInt32BE(0), t = r.readUInt32BE(4), n = "";
		e < 0 && (e = ~e + (t === 0), t = ~t + 1 >>> 0, n = "-");
		var i = "", s = e % z, o, u, c, l, f;
		if (e = e / z >>> 0, o = 4294967296 * s + t, t = o / z >>> 0, u = "" + (o - z * t), t === 0 && e === 0) return n + u + i;
		for (c = "", l = 6 - u.length, f = 0; f < l; f++) c += "0";
		i = c + u + i;
		if (s = e % z, e = e / z >>> 0, o = 4294967296 * s + t, t = o / z >>> 0, u = "" + (o - z * t), t === 0 && e === 0) return n + u + i;
		for (c = "", l = 6 - u.length, f = 0; f < l; f++) c += "0";
		i = c + u + i;
		if (s = e % z, e = e / z >>> 0, o = 4294967296 * s + t, t = o / z >>> 0, u = "" + (o - z * t), t === 0 && e === 0) return n + u + i;
		for (c = "", l = 6 - u.length, f = 0; f < l; f++) c += "0";
		i = c + u + i;
		return s = e % z, o = 4294967296 * s + t, u = "" + o % z, n + u + i;
	}
	a(pu, "readInt8");
	Vi.exports = pu;
});
var es = T((th, Xi) => {
	h();
	var du = zi(), B = a(function(r, e, t, n, i) {
		t = t || 0, n = n || !1, i = i || function(w, S, k) {
			return w * Math.pow(2, k) + S;
		};
		var s = t >> 3, o = a(function(w) {
			return n ? ~w & 255 : w;
		}, "inv"), u = 255, c = 8 - t % 8;
		e < c && (u = 255 << 8 - e & 255, c = e), t && (u = u >> t % 8);
		var l = 0;
		t % 8 + e >= 8 && (l = i(0, o(r[s]) & u, c));
		for (var f = e + t >> 3, m = s + 1; m < f; m++) l = i(l, o(r[m]), 8);
		var g = (e + t) % 8;
		return g > 0 && (l = i(l, o(r[f]) >> 8 - g, g)), l;
	}, "parseBits"), Ji = a(function(r, e, t) {
		var n = Math.pow(2, t - 1) - 1, i = B(r, 1), s = B(r, t, 1);
		if (s === 0) return 0;
		var o = 1, u = a(function(l, f, m) {
			l === 0 && (l = 1);
			for (var g = 1; g <= m; g++) o /= 2, (f & 1 << m - g) > 0 && (l += o);
			return l;
		}, "parsePrecisionBits"), c = B(r, e, t + 1, !1, u);
		return s == Math.pow(2, t + 1) - 1 ? c === 0 ? i === 0 ? 1 / 0 : -1 / 0 : NaN : (i === 0 ? 1 : -1) * Math.pow(2, s - n) * c;
	}, "parseFloatFromBits"), yu = a(function(r) {
		return B(r, 1) == 1 ? -1 * (B(r, 15, 1, !0) + 1) : B(r, 15, 1);
	}, "parseInt16"), Yi = a(function(r) {
		return B(r, 1) == 1 ? -1 * (B(r, 31, 1, !0) + 1) : B(r, 31, 1);
	}, "parseInt32"), mu = a(function(r) {
		return Ji(r, 23, 8);
	}, "parseFloat32"), gu = a(function(r) {
		return Ji(r, 52, 11);
	}, "parseFloat64"), wu = a(function(r) {
		var e = B(r, 16, 32);
		if (e == 49152) return NaN;
		for (var t = Math.pow(1e4, B(r, 16, 16)), n = 0, s = B(r, 16), o = 0; o < s; o++) n += B(r, 16, 64 + 16 * o) * t, t /= 1e4;
		var u = Math.pow(10, B(r, 16, 48));
		return (e === 0 ? 1 : -1) * Math.round(n * u) / u;
	}, "parseNumeric"), Zi = a(function(r, e) {
		var t = B(e, 1), n = B(e, 63, 1), i = /* @__PURE__ */ new Date((t === 0 ? 1 : -1) * n / 1e3 + 9466848e5);
		return r || i.setTime(i.getTime() + i.getTimezoneOffset() * 6e4), i.usec = n % 1e3, i.getMicroSeconds = function() {
			return this.usec;
		}, i.setMicroSeconds = function(s) {
			this.usec = s;
		}, i.getUTCMicroSeconds = function() {
			return this.usec;
		}, i;
	}, "parseDate"), ze = a(function(r) {
		for (var e = B(r, 32), t = B(r, 32, 32), n = B(r, 32, 64), i = 96, s = [], o = 0; o < e; o++) s[o] = B(r, 32, i), i += 32, i += 32;
		var u = a(function(l) {
			var f = B(r, 32, i);
			if (i += 32, f == 0xffffffff) return null;
			var m;
			if (l == 23 || l == 20) return m = B(r, f * 8, i), i += f * 8, m;
			if (l == 25) return m = r.toString(this.encoding, i >> 3, (i += f << 3) >> 3), m;
			console.log("ERROR: ElementType not implemented: " + l);
		}, "parseElement"), c = a(function(l, f) {
			var m = [], g;
			if (l.length > 1) {
				var w = l.shift();
				for (g = 0; g < w; g++) m[g] = c(l, f);
				l.unshift(w);
			} else for (g = 0; g < l[0]; g++) m[g] = u(f);
			return m;
		}, "parse");
		return c(s, n);
	}, "parseArray"), bu = a(function(r) {
		return r.toString("utf8");
	}, "parseText"), xu = a(function(r) {
		return r === null ? null : B(r, 8) > 0;
	}, "parseBool");
	Xi.exports = { init: a(function(r) {
		r(20, du), r(21, yu), r(23, Yi), r(26, Yi), r(1700, wu), r(700, mu), r(701, gu), r(16, xu), r(1114, Zi.bind(null, !1)), r(1184, Zi.bind(null, !0)), r(1e3, ze), r(1007, ze), r(1016, ze), r(1008, ze), r(1009, ze), r(25, bu);
	}, "init") };
});
var rs = T((ih, ts) => {
	h();
	ts.exports = {
		BOOL: 16,
		BYTEA: 17,
		CHAR: 18,
		INT8: 20,
		INT2: 21,
		INT4: 23,
		REGPROC: 24,
		TEXT: 25,
		OID: 26,
		TID: 27,
		XID: 28,
		CID: 29,
		JSON: 114,
		XML: 142,
		PG_NODE_TREE: 194,
		SMGR: 210,
		PATH: 602,
		POLYGON: 604,
		CIDR: 650,
		FLOAT4: 700,
		FLOAT8: 701,
		ABSTIME: 702,
		RELTIME: 703,
		TINTERVAL: 704,
		CIRCLE: 718,
		MACADDR8: 774,
		MONEY: 790,
		MACADDR: 829,
		INET: 869,
		ACLITEM: 1033,
		BPCHAR: 1042,
		VARCHAR: 1043,
		DATE: 1082,
		TIME: 1083,
		TIMESTAMP: 1114,
		TIMESTAMPTZ: 1184,
		INTERVAL: 1186,
		TIMETZ: 1266,
		BIT: 1560,
		VARBIT: 1562,
		NUMERIC: 1700,
		REFCURSOR: 1790,
		REGPROCEDURE: 2202,
		REGOPER: 2203,
		REGOPERATOR: 2204,
		REGCLASS: 2205,
		REGTYPE: 2206,
		UUID: 2950,
		TXID_SNAPSHOT: 2970,
		PG_LSN: 3220,
		PG_NDISTINCT: 3361,
		PG_DEPENDENCIES: 3402,
		TSVECTOR: 3614,
		TSQUERY: 3615,
		GTSVECTOR: 3642,
		REGCONFIG: 3734,
		REGDICTIONARY: 3769,
		JSONB: 3802,
		REGNAMESPACE: 4089,
		REGROLE: 4096
	};
});
var Je = T((Ze) => {
	h();
	var Su = Ki(), Eu = es(), Au = rr(), Cu = rs();
	Ze.getTypeParser = _u;
	Ze.setTypeParser = Tu;
	Ze.arrayParser = Au;
	Ze.builtins = Cu;
	var Ye = {
		text: {},
		binary: {}
	};
	function ns(r) {
		return String(r);
	}
	a(ns, "noParse");
	function _u(r, e) {
		return e = e || "text", Ye[e] && Ye[e][r] || ns;
	}
	a(_u, "getTypeParser");
	function Tu(r, e, t) {
		typeof e == "function" && (t = e, e = "text"), Ye[e][r] = t;
	}
	a(Tu, "setTypeParser");
	Su.init(function(r, e) {
		Ye.text[r] = e;
	});
	Eu.init(function(r, e) {
		Ye.binary[r] = e;
	});
});
var _t = T((ch, is) => {
	"use strict";
	h();
	var Iu = Je();
	function Ct(r) {
		this._types = r || Iu, this.text = {}, this.binary = {};
	}
	a(Ct, "TypeOverrides");
	Ct.prototype.getOverrides = function(r) {
		switch (r) {
			case "text": return this.text;
			case "binary": return this.binary;
			default: return {};
		}
	};
	Ct.prototype.setTypeParser = function(r, e, t) {
		typeof e == "function" && (t = e, e = "text"), this.getOverrides(e)[r] = t;
	};
	Ct.prototype.getTypeParser = function(r, e) {
		return e = e || "text", this.getOverrides(e)[r] || this._types.getTypeParser(r, e);
	};
	is.exports = Ct;
});
function Xe(r) {
	let e = 0x6a09e667, t = 0xbb67ae85, n = 0x3c6ef372, i = 0xa54ff53a, s = 0x510e527f, o = 0x9b05688c, u = 528734635, c = 0x5be0cd19, l = 0, f = 0, m = [
		0x428a2f98,
		0x71374491,
		0xb5c0fbcf,
		0xe9b5dba5,
		961987163,
		0x59f111f1,
		0x923f82a4,
		0xab1c5ed5,
		0xd807aa98,
		310598401,
		607225278,
		0x550c7dc3,
		0x72be5d74,
		0x80deb1fe,
		0x9bdc06a7,
		0xc19bf174,
		0xe49b69c1,
		0xefbe4786,
		0xfc19dc6,
		604807628,
		770255983,
		0x4a7484aa,
		0x5cb0a9dc,
		0x76f988da,
		0x983e5152,
		0xa831c66d,
		0xb00327c8,
		0xbf597fc7,
		0xc6e00bf3,
		0xd5a79147,
		0x6ca6351,
		338241895,
		666307205,
		773529912,
		0x4d2c6dfc,
		0x53380d13,
		0x650a7354,
		0x766a0abb,
		0x81c2c92e,
		0x92722c85,
		0xa2bfe8a1,
		0xa81a664b,
		0xc24b8b70,
		0xc76c51a3,
		0xd192e819,
		0xd6990624,
		0xf40e3585,
		275423344,
		430227734,
		506948616,
		659060556,
		883997877,
		958139571,
		0x4ed8aa4a,
		0x5b9cca4f,
		0x682e6ff3,
		0x748f82ee,
		0x78a5636f,
		0x84c87814,
		0x8cc70208,
		0x90befffa,
		0xa4506ceb,
		0xbef9a3f7,
		0xc67178f2
	], g = a((I, C) => I >>> C | I << 32 - C, "rrot"), w = /* @__PURE__ */ new Uint32Array(64), S = /* @__PURE__ */ new Uint8Array(64), k = a(() => {
		for (let R = 0, $ = 0; R < 16; R++, $ += 4) w[R] = S[$] << 24 | S[$ + 1] << 16 | S[$ + 2] << 8 | S[$ + 3];
		for (let R = 16; R < 64; R++) {
			let $ = g(w[R - 15], 7) ^ g(w[R - 15], 18) ^ w[R - 15] >>> 3, Ee = g(w[R - 2], 17) ^ g(w[R - 2], 19) ^ w[R - 2] >>> 10;
			w[R] = w[R - 16] + $ + w[R - 7] + Ee | 0;
		}
		let I = e, C = t, re = n, ne = i, j = s, oe = o, ae = u, me = c;
		for (let R = 0; R < 64; R++) {
			let $ = g(j, 6) ^ g(j, 11) ^ g(j, 25), Ee = j & oe ^ ~j & ae, ue = me + $ + Ee + m[R] + w[R] | 0, G = (g(I, 2) ^ g(I, 13) ^ g(I, 22)) + (I & C ^ I & re ^ C & re) | 0;
			me = ae, ae = oe, oe = j, j = ne + ue | 0, ne = re, re = C, C = I, I = ue + G | 0;
		}
		e = e + I | 0, t = t + C | 0, n = n + re | 0, i = i + ne | 0, s = s + j | 0, o = o + oe | 0, u = u + ae | 0, c = c + me | 0, f = 0;
	}, "process"), Q = a((I) => {
		typeof I == "string" && (I = new TextEncoder().encode(I));
		for (let C = 0; C < I.length; C++) S[f++] = I[C], f === 64 && k();
		l += I.length;
	}, "add"), he = a(() => {
		if (S[f++] = 128, f == 64 && k(), f + 8 > 64) {
			for (; f < 64;) S[f++] = 0;
			k();
		}
		for (; f < 58;) S[f++] = 0;
		let I = l * 8;
		S[f++] = I / 0x10000000000 & 255, S[f++] = I / 4294967296 & 255, S[f++] = I >>> 24, S[f++] = I >>> 16 & 255, S[f++] = I >>> 8 & 255, S[f++] = I & 255, k();
		let C = /* @__PURE__ */ new Uint8Array(32);
		return C[0] = e >>> 24, C[1] = e >>> 16 & 255, C[2] = e >>> 8 & 255, C[3] = e & 255, C[4] = t >>> 24, C[5] = t >>> 16 & 255, C[6] = t >>> 8 & 255, C[7] = t & 255, C[8] = n >>> 24, C[9] = n >>> 16 & 255, C[10] = n >>> 8 & 255, C[11] = n & 255, C[12] = i >>> 24, C[13] = i >>> 16 & 255, C[14] = i >>> 8 & 255, C[15] = i & 255, C[16] = s >>> 24, C[17] = s >>> 16 & 255, C[18] = s >>> 8 & 255, C[19] = s & 255, C[20] = o >>> 24, C[21] = o >>> 16 & 255, C[22] = o >>> 8 & 255, C[23] = o & 255, C[24] = u >>> 24, C[25] = u >>> 16 & 255, C[26] = u >>> 8 & 255, C[27] = u & 255, C[28] = c >>> 24, C[29] = c >>> 16 & 255, C[30] = c >>> 8 & 255, C[31] = c & 255, C;
	}, "digest");
	return r === void 0 ? {
		add: Q,
		digest: he
	} : (Q(r), he());
}
var ss = K(() => {
	"use strict";
	h();
	a(Xe, "sha256");
});
var M, et, os = K(() => {
	"use strict";
	h();
	M = class M {
		constructor() {
			E(this, "_dataLength", 0);
			E(this, "_bufferLength", 0);
			E(this, "_state", /* @__PURE__ */ new Int32Array(4));
			E(this, "_buffer", /* @__PURE__ */ new ArrayBuffer(68));
			E(this, "_buffer8");
			E(this, "_buffer32");
			this._buffer8 = new Uint8Array(this._buffer, 0, 68), this._buffer32 = new Uint32Array(this._buffer, 0, 17), this.start();
		}
		static hashByteArray(e, t = !1) {
			return this.onePassHasher.start().appendByteArray(e).end(t);
		}
		static hashStr(e, t = !1) {
			return this.onePassHasher.start().appendStr(e).end(t);
		}
		static hashAsciiStr(e, t = !1) {
			return this.onePassHasher.start().appendAsciiStr(e).end(t);
		}
		static _hex(e) {
			let t = M.hexChars, n = M.hexOut, i, s, o, u = 0;
			for (; u < 4; u += 1) for (s = u * 8, i = e[u], o = 0; o < 8; o += 2) n[s + 1 + o] = t.charAt(i & 15), i >>>= 4, n[s + 0 + o] = t.charAt(i & 15), i >>>= 4;
			return n.join("");
		}
		static _md5cycle(e, t) {
			let n = e[0], i = e[1], s = e[2], o = e[3];
			n += (i & s | ~i & o) + t[0] - 680876936 | 0, n = (n << 7 | n >>> 25) + i | 0, o += (n & i | ~n & s) + t[1] - 389564586 | 0, o = (o << 12 | o >>> 20) + n | 0, s += (o & n | ~o & i) + t[2] + 606105819 | 0, s = (s << 17 | s >>> 15) + o | 0, i += (s & o | ~s & n) + t[3] - 0x3e423112 | 0, i = (i << 22 | i >>> 10) + s | 0, n += (i & s | ~i & o) + t[4] - 0xa83f051 | 0, n = (n << 7 | n >>> 25) + i | 0, o += (n & i | ~n & s) + t[5] + 0x4787c62a | 0, o = (o << 12 | o >>> 20) + n | 0, s += (o & n | ~o & i) + t[6] - 0x57cfb9ed | 0, s = (s << 17 | s >>> 15) + o | 0, i += (s & o | ~s & n) + t[7] - 45705983 | 0, i = (i << 22 | i >>> 10) + s | 0, n += (i & s | ~i & o) + t[8] + 0x698098d8 | 0, n = (n << 7 | n >>> 25) + i | 0, o += (n & i | ~n & s) + t[9] - 0x74bb0851 | 0, o = (o << 12 | o >>> 20) + n | 0, s += (o & n | ~o & i) + t[10] - 42063 | 0, s = (s << 17 | s >>> 15) + o | 0, i += (s & o | ~s & n) + t[11] - 0x76a32842 | 0, i = (i << 22 | i >>> 10) + s | 0, n += (i & s | ~i & o) + t[12] + 0x6b901122 | 0, n = (n << 7 | n >>> 25) + i | 0, o += (n & i | ~n & s) + t[13] - 40341101 | 0, o = (o << 12 | o >>> 20) + n | 0, s += (o & n | ~o & i) + t[14] - 0x5986bc72 | 0, s = (s << 17 | s >>> 15) + o | 0, i += (s & o | ~s & n) + t[15] + 0x49b40821 | 0, i = (i << 22 | i >>> 10) + s | 0, n += (i & o | s & ~o) + t[1] - 0x9e1da9e | 0, n = (n << 5 | n >>> 27) + i | 0, o += (n & s | i & ~s) + t[6] - 0x3fbf4cc0 | 0, o = (o << 9 | o >>> 23) + n | 0, s += (o & i | n & ~i) + t[11] + 643717713 | 0, s = (s << 14 | s >>> 18) + o | 0, i += (s & n | o & ~n) + t[0] - 373897302 | 0, i = (i << 20 | i >>> 12) + s | 0, n += (i & o | s & ~o) + t[5] - 701558691 | 0, n = (n << 5 | n >>> 27) + i | 0, o += (n & s | i & ~s) + t[10] + 38016083 | 0, o = (o << 9 | o >>> 23) + n | 0, s += (o & i | n & ~i) + t[15] - 660478335 | 0, s = (s << 14 | s >>> 18) + o | 0, i += (s & n | o & ~n) + t[4] - 405537848 | 0, i = (i << 20 | i >>> 12) + s | 0, n += (i & o | s & ~o) + t[9] + 568446438 | 0, n = (n << 5 | n >>> 27) + i | 0, o += (n & s | i & ~s) + t[14] - 0x3cc8f82a | 0, o = (o << 9 | o >>> 23) + n | 0, s += (o & i | n & ~i) + t[3] - 0xb2af279 | 0, s = (s << 14 | s >>> 18) + o | 0, i += (s & n | o & ~n) + t[8] + 0x455a14ed | 0, i = (i << 20 | i >>> 12) + s | 0, n += (i & o | s & ~o) + t[13] - 0x561c16fb | 0, n = (n << 5 | n >>> 27) + i | 0, o += (n & s | i & ~s) + t[2] - 51403784 | 0, o = (o << 9 | o >>> 23) + n | 0, s += (o & i | n & ~i) + t[7] + 0x676f02d9 | 0, s = (s << 14 | s >>> 18) + o | 0, i += (s & n | o & ~n) + t[12] - 0x72d5b376 | 0, i = (i << 20 | i >>> 12) + s | 0, n += (i ^ s ^ o) + t[5] - 378558 | 0, n = (n << 4 | n >>> 28) + i | 0, o += (n ^ i ^ s) + t[8] - 0x788e097f | 0, o = (o << 11 | o >>> 21) + n | 0, s += (o ^ n ^ i) + t[11] + 0x6d9d6122 | 0, s = (s << 16 | s >>> 16) + o | 0, i += (s ^ o ^ n) + t[14] - 35309556 | 0, i = (i << 23 | i >>> 9) + s | 0, n += (i ^ s ^ o) + t[1] - 0x5b4115bc | 0, n = (n << 4 | n >>> 28) + i | 0, o += (n ^ i ^ s) + t[4] + 0x4bdecfa9 | 0, o = (o << 11 | o >>> 21) + n | 0, s += (o ^ n ^ i) + t[7] - 0x944b4a0 | 0, s = (s << 16 | s >>> 16) + o | 0, i += (s ^ o ^ n) + t[10] - 0x41404390 | 0, i = (i << 23 | i >>> 9) + s | 0, n += (i ^ s ^ o) + t[13] + 681279174 | 0, n = (n << 4 | n >>> 28) + i | 0, o += (n ^ i ^ s) + t[0] - 358537222 | 0, o = (o << 11 | o >>> 21) + n | 0, s += (o ^ n ^ i) + t[3] - 722521979 | 0, s = (s << 16 | s >>> 16) + o | 0, i += (s ^ o ^ n) + t[6] + 76029189 | 0, i = (i << 23 | i >>> 9) + s | 0, n += (i ^ s ^ o) + t[9] - 640364487 | 0, n = (n << 4 | n >>> 28) + i | 0, o += (n ^ i ^ s) + t[12] - 421815835 | 0, o = (o << 11 | o >>> 21) + n | 0, s += (o ^ n ^ i) + t[15] + 530742520 | 0, s = (s << 16 | s >>> 16) + o | 0, i += (s ^ o ^ n) + t[2] - 995338651 | 0, i = (i << 23 | i >>> 9) + s | 0, n += (s ^ (i | ~o)) + t[0] - 0xbd6ddbc | 0, n = (n << 6 | n >>> 26) + i | 0, o += (i ^ (n | ~s)) + t[7] + 0x432aff97 | 0, o = (o << 10 | o >>> 22) + n | 0, s += (n ^ (o | ~i)) + t[14] - 0x546bdc59 | 0, s = (s << 15 | s >>> 17) + o | 0, i += (o ^ (s | ~n)) + t[5] - 57434055 | 0, i = (i << 21 | i >>> 11) + s | 0, n += (s ^ (i | ~o)) + t[12] + 0x655b59c3 | 0, n = (n << 6 | n >>> 26) + i | 0, o += (i ^ (n | ~s)) + t[3] - 0x70f3336e | 0, o = (o << 10 | o >>> 22) + n | 0, s += (n ^ (o | ~i)) + t[10] - 1051523 | 0, s = (s << 15 | s >>> 17) + o | 0, i += (o ^ (s | ~n)) + t[1] - 0x7a7ba22f | 0, i = (i << 21 | i >>> 11) + s | 0, n += (s ^ (i | ~o)) + t[8] + 0x6fa87e4f | 0, n = (n << 6 | n >>> 26) + i | 0, o += (i ^ (n | ~s)) + t[15] - 30611744 | 0, o = (o << 10 | o >>> 22) + n | 0, s += (n ^ (o | ~i)) + t[6] - 0x5cfebcec | 0, s = (s << 15 | s >>> 17) + o | 0, i += (o ^ (s | ~n)) + t[13] + 0x4e0811a1 | 0, i = (i << 21 | i >>> 11) + s | 0, n += (s ^ (i | ~o)) + t[4] - 0x8ac817e | 0, n = (n << 6 | n >>> 26) + i | 0, o += (i ^ (n | ~s)) + t[11] - 0x42c50dcb | 0, o = (o << 10 | o >>> 22) + n | 0, s += (n ^ (o | ~i)) + t[2] + 718787259 | 0, s = (s << 15 | s >>> 17) + o | 0, i += (o ^ (s | ~n)) + t[9] - 343485551 | 0, i = (i << 21 | i >>> 11) + s | 0, e[0] = n + e[0] | 0, e[1] = i + e[1] | 0, e[2] = s + e[2] | 0, e[3] = o + e[3] | 0;
		}
		start() {
			return this._dataLength = 0, this._bufferLength = 0, this._state.set(M.stateIdentity), this;
		}
		appendStr(e) {
			let t = this._buffer8, n = this._buffer32, i = this._bufferLength, s, o = 0;
			for (; o < e.length; o += 1) {
				if (s = e.charCodeAt(o), s < 128) t[i++] = s;
				else if (s < 2048) t[i++] = (s >>> 6) + 192, t[i++] = s & 63 | 128;
				else if (s < 55296 || s > 56319) t[i++] = (s >>> 12) + 224, t[i++] = s >>> 6 & 63 | 128, t[i++] = s & 63 | 128;
				else {
					if (s = (s - 55296) * 1024 + (e.charCodeAt(++o) - 56320) + 65536, s > 1114111) throw new Error("Unicode standard supports code points up to U+10FFFF");
					t[i++] = (s >>> 18) + 240, t[i++] = s >>> 12 & 63 | 128, t[i++] = s >>> 6 & 63 | 128, t[i++] = s & 63 | 128;
				}
				i >= 64 && (this._dataLength += 64, M._md5cycle(this._state, n), i -= 64, n[0] = n[16]);
			}
			return this._bufferLength = i, this;
		}
		appendAsciiStr(e) {
			let t = this._buffer8, n = this._buffer32, i = this._bufferLength, s, o = 0;
			for (;;) {
				for (s = Math.min(e.length - o, 64 - i); s--;) t[i++] = e.charCodeAt(o++);
				if (i < 64) break;
				this._dataLength += 64, M._md5cycle(this._state, n), i = 0;
			}
			return this._bufferLength = i, this;
		}
		appendByteArray(e) {
			let t = this._buffer8, n = this._buffer32, i = this._bufferLength, s, o = 0;
			for (;;) {
				for (s = Math.min(e.length - o, 64 - i); s--;) t[i++] = e[o++];
				if (i < 64) break;
				this._dataLength += 64, M._md5cycle(this._state, n), i = 0;
			}
			return this._bufferLength = i, this;
		}
		getState() {
			let e = this._state;
			return {
				buffer: String.fromCharCode.apply(null, Array.from(this._buffer8)),
				buflen: this._bufferLength,
				length: this._dataLength,
				state: [
					e[0],
					e[1],
					e[2],
					e[3]
				]
			};
		}
		setState(e) {
			let t = e.buffer, n = e.state, i = this._state, s;
			for (this._dataLength = e.length, this._bufferLength = e.buflen, i[0] = n[0], i[1] = n[1], i[2] = n[2], i[3] = n[3], s = 0; s < t.length; s += 1) this._buffer8[s] = t.charCodeAt(s);
		}
		end(e = !1) {
			let t = this._bufferLength, n = this._buffer8, i = this._buffer32, s = (t >> 2) + 1;
			this._dataLength += t;
			let o = this._dataLength * 8;
			if (n[t] = 128, n[t + 1] = n[t + 2] = n[t + 3] = 0, i.set(M.buffer32Identity.subarray(s), s), t > 55 && (M._md5cycle(this._state, i), i.set(M.buffer32Identity)), o <= 0xffffffff) i[14] = o;
			else {
				let u = o.toString(16).match(/(.*?)(.{0,8})$/);
				if (u === null) return;
				let c = parseInt(u[2], 16), l = parseInt(u[1], 16) || 0;
				i[14] = c, i[15] = l;
			}
			return M._md5cycle(this._state, i), e ? this._state : M._hex(this._state);
		}
	};
	a(M, "Md5"), E(M, "stateIdentity", new Int32Array([
		0x67452301,
		-271733879,
		-0x67452302,
		271733878
	])), E(M, "buffer32Identity", new Int32Array([
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0
	])), E(M, "hexChars", "0123456789abcdef"), E(M, "hexOut", []), E(M, "onePassHasher", new M());
	et = M;
});
var lr = {};
se(lr, {
	createHash: () => Ru,
	createHmac: () => Lu,
	randomBytes: () => Pu
});
function Pu(r) {
	return crypto.getRandomValues(d.alloc(r));
}
function Ru(r) {
	if (r === "sha256") return { update: a(function(e) {
		return { digest: a(function() {
			return d.from(Xe(e));
		}, "digest") };
	}, "update") };
	if (r === "md5") return { update: a(function(e) {
		return { digest: a(function() {
			return typeof e == "string" ? et.hashStr(e) : et.hashByteArray(e);
		}, "digest") };
	}, "update") };
	throw new Error(`Hash type '${r}' not supported`);
}
function Lu(r, e) {
	if (r !== "sha256") throw new Error(`\
Only sha256 is supported (requested: '${r}')`);
	return { update: a(function(t) {
		return { digest: a(function() {
			typeof e == "string" && (e = new TextEncoder().encode(e)), typeof t == "string" && (t = new TextEncoder().encode(t));
			let n = e.length;
			if (n > 64) e = Xe(e);
			else if (n < 64) {
				let c = /* @__PURE__ */ new Uint8Array(64);
				c.set(e), e = c;
			}
			let i = /* @__PURE__ */ new Uint8Array(64), s = /* @__PURE__ */ new Uint8Array(64);
			for (let c = 0; c < 64; c++) i[c] = 54 ^ e[c], s[c] = 92 ^ e[c];
			let o = new Uint8Array(t.length + 64);
			o.set(i, 0), o.set(t, 64);
			let u = /* @__PURE__ */ new Uint8Array(96);
			return u.set(s, 0), u.set(Xe(o), 64), d.from(Xe(u));
		}, "digest") };
	}, "update") };
}
var fr = K(() => {
	"use strict";
	h();
	ss();
	os();
	a(Pu, "randomBytes");
	a(Ru, "createHash");
	a(Lu, "createHmac");
});
var tt = T((Sh, hr) => {
	"use strict";
	h();
	hr.exports = {
		host: "localhost",
		user: y.platform === "win32" ? y.env.USERNAME : y.env.USER,
		database: void 0,
		password: null,
		connectionString: void 0,
		port: 5432,
		rows: 0,
		binary: !1,
		max: 10,
		idleTimeoutMillis: 3e4,
		client_encoding: "",
		ssl: !1,
		application_name: void 0,
		fallback_application_name: void 0,
		options: void 0,
		parseInputDatesAsUTC: !1,
		statement_timeout: !1,
		lock_timeout: !1,
		idle_in_transaction_session_timeout: !1,
		query_timeout: !1,
		connect_timeout: 0,
		keepalives: 1,
		keepalives_idle: 0
	};
	var ke = Je(), Bu = ke.getTypeParser(20, "text"), Fu = ke.getTypeParser(1016, "text");
	hr.exports.__defineSetter__("parseInt8", function(r) {
		ke.setTypeParser(20, "text", r ? ke.getTypeParser(23, "text") : Bu), ke.setTypeParser(1016, "text", r ? ke.getTypeParser(1007, "text") : Fu);
	});
});
var rt = T((Ah, us) => {
	"use strict";
	h();
	var Mu = (fr(), O(lr)), ku = tt();
	function Ou(r) {
		return "\"" + r.replace(/\\/g, "\\\\").replace(/"/g, "\\\"") + "\"";
	}
	a(Ou, "escapeElement");
	function as(r) {
		for (var e = "{", t = 0; t < r.length; t++) t > 0 && (e = e + ","), r[t] === null || typeof r[t] > "u" ? e = e + "NULL" : Array.isArray(r[t]) ? e = e + as(r[t]) : r[t] instanceof d ? e += "\\\\x" + r[t].toString("hex") : e += Ou(Tt(r[t]));
		return e = e + "}", e;
	}
	a(as, "arrayString");
	var Tt = a(function(r, e) {
		if (r == null) return null;
		if (r instanceof d) return r;
		if (ArrayBuffer.isView(r)) {
			var t = d.from(r.buffer, r.byteOffset, r.byteLength);
			return t.length === r.byteLength ? t : t.slice(r.byteOffset, r.byteOffset + r.byteLength);
		}
		return r instanceof Date ? ku.parseInputDatesAsUTC ? Qu(r) : Du(r) : Array.isArray(r) ? as(r) : typeof r == "object" ? Uu(r, e) : r.toString();
	}, "prepareValue");
	function Uu(r, e) {
		if (r && typeof r.toPostgres == "function") {
			if (e = e || [], e.indexOf(r) !== -1) throw new Error("circular reference detected while preparing \"" + r + "\" for query");
			return e.push(r), Tt(r.toPostgres(Tt), e);
		}
		return JSON.stringify(r);
	}
	a(Uu, "prepareObject");
	function W(r, e) {
		for (r = "" + r; r.length < e;) r = "0" + r;
		return r;
	}
	a(W, "pad");
	function Du(r) {
		var e = -r.getTimezoneOffset(), t = r.getFullYear(), n = t < 1;
		n && (t = Math.abs(t) + 1);
		var i = W(t, 4) + "-" + W(r.getMonth() + 1, 2) + "-" + W(r.getDate(), 2) + "T" + W(r.getHours(), 2) + ":" + W(r.getMinutes(), 2) + ":" + W(r.getSeconds(), 2) + "." + W(r.getMilliseconds(), 3);
		return e < 0 ? (i += "-", e *= -1) : i += "+", i += W(Math.floor(e / 60), 2) + ":" + W(e % 60, 2), n && (i += " BC"), i;
	}
	a(Du, "dateToString");
	function Qu(r) {
		var e = r.getUTCFullYear(), t = e < 1;
		t && (e = Math.abs(e) + 1);
		var n = W(e, 4) + "-" + W(r.getUTCMonth() + 1, 2) + "-" + W(r.getUTCDate(), 2) + "T" + W(r.getUTCHours(), 2) + ":" + W(r.getUTCMinutes(), 2) + ":" + W(r.getUTCSeconds(), 2) + "." + W(r.getUTCMilliseconds(), 3);
		return n += "+00:00", t && (n += " BC"), n;
	}
	a(Qu, "dateToStringUTC");
	function qu(r, e, t) {
		return r = typeof r == "string" ? { text: r } : r, e && (typeof e == "function" ? r.callback = e : r.values = e), t && (r.callback = t), r;
	}
	a(qu, "normalizeQueryConfig");
	var pr = a(function(r) {
		return Mu.createHash("md5").update(r, "utf-8").digest("hex");
	}, "md5"), Nu = a(function(r, e, t) {
		var n = pr(e + r);
		return "md5" + pr(d.concat([d.from(n), t]));
	}, "postgresMd5PasswordHash");
	us.exports = {
		prepareValue: a(function(e) {
			return Tt(e);
		}, "prepareValueWrapper"),
		normalizeQueryConfig: qu,
		postgresMd5PasswordHash: Nu,
		md5: pr
	};
});
var nt = {};
se(nt, { default: () => ju });
var ju, it = K(() => {
	"use strict";
	h();
	ju = {};
});
var xs = T((qh, bs) => {
	"use strict";
	h();
	var dr = (fr(), O(lr));
	function $u(r) {
		if (r.indexOf("SCRAM-SHA-256") === -1) throw new Error("SASL: Only mechanism SCRAM-SHA-256 is currently supported");
		let e = dr.randomBytes(18).toString("base64");
		return {
			mechanism: "SCRAM-SHA-256",
			clientNonce: e,
			response: "n,,n=*,r=" + e,
			message: "SASLInitialResponse"
		};
	}
	a($u, "startSession");
	function Gu(r, e, t) {
		if (r.message !== "SASLInitialResponse") throw new Error("SASL: Last message was not SASLInitialResponse");
		if (typeof e != "string") throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string");
		if (typeof t != "string") throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: serverData must be a string");
		let n = zu(t);
		if (n.nonce.startsWith(r.clientNonce)) {
			if (n.nonce.length === r.clientNonce.length) throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: server nonce is too short");
		} else throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: server nonce does not start with client nonce");
		var s = Ju(e, d.from(n.salt, "base64"), n.iteration), o = Oe(s, "Client Key"), u = Zu(o), c = "n=*,r=" + r.clientNonce, l = "r=" + n.nonce + ",s=" + n.salt + ",i=" + n.iteration, f = "c=biws,r=" + n.nonce, m = c + "," + l + "," + f, S = ws(o, Oe(u, m)).toString("base64"), Q = Oe(Oe(s, "Server Key"), m);
		r.message = "SASLResponse", r.serverSignature = Q.toString("base64"), r.response = f + ",p=" + S;
	}
	a(Gu, "continueSession");
	function Ku(r, e) {
		if (r.message !== "SASLResponse") throw new Error("SASL: Last message was not SASLResponse");
		if (typeof e != "string") throw new Error("SASL: SCRAM-SERVER-FINAL-MESSAGE: serverData must be a string");
		let { serverSignature: t } = Yu(e);
		if (t !== r.serverSignature) throw new Error("SASL: SCRAM-SERVER-FINAL-MESSAGE: server signature does not match");
	}
	a(Ku, "finalizeSession");
	function Vu(r) {
		if (typeof r != "string") throw new TypeError("SASL: text must be a string");
		return r.split("").map((e, t) => r.charCodeAt(t)).every((e) => e >= 33 && e <= 43 || e >= 45 && e <= 126);
	}
	a(Vu, "isPrintableChars");
	function ms(r) {
		return /^(?:[a-zA-Z0-9+/]{4})*(?:[a-zA-Z0-9+/]{2}==|[a-zA-Z0-9+/]{3}=)?$/.test(r);
	}
	a(ms, "isBase64");
	function gs(r) {
		if (typeof r != "string") throw new TypeError("SASL: attribute pairs text must be a string");
		return new Map(r.split(",").map((e) => {
			if (!/^.=/.test(e)) throw new Error("SASL: Invalid attribute pair entry");
			return [e[0], e.substring(2)];
		}));
	}
	a(gs, "parseAttributePairs");
	function zu(r) {
		let e = gs(r), t = e.get("r");
		if (t) {
			if (!Vu(t)) throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: nonce must only contain printable characters");
		} else throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: nonce missing");
		let n = e.get("s");
		if (n) {
			if (!ms(n)) throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: salt must be base64");
		} else throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: salt missing");
		let i = e.get("i");
		if (i) {
			if (!/^[1-9][0-9]*$/.test(i)) throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: invalid iteration count");
		} else throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: iteration missing");
		return {
			nonce: t,
			salt: n,
			iteration: parseInt(i, 10)
		};
	}
	a(zu, "parseServerFirstMessage");
	function Yu(r) {
		let t = gs(r).get("v");
		if (t) {
			if (!ms(t)) throw new Error("SASL: SCRAM-SERVER-FINAL-MESSAGE: server signature must be base64");
		} else throw new Error("SASL: SCRAM-SERVER-FINAL-MESSAGE: server signature is missing");
		return { serverSignature: t };
	}
	a(Yu, "parseServerFinalMessage");
	function ws(r, e) {
		if (!d.isBuffer(r)) throw new TypeError("first argument must be a Buffer");
		if (!d.isBuffer(e)) throw new TypeError("second argument must be a Buffer");
		if (r.length !== e.length) throw new Error("Buffer lengths must match");
		if (r.length === 0) throw new Error("Buffers cannot be empty");
		return d.from(r.map((t, n) => r[n] ^ e[n]));
	}
	a(ws, "xorBuffers");
	function Zu(r) {
		return dr.createHash("sha256").update(r).digest();
	}
	a(Zu, "sha256");
	function Oe(r, e) {
		return dr.createHmac("sha256", r).update(e).digest();
	}
	a(Oe, "hmacSha256");
	function Ju(r, e, t) {
		for (var n = Oe(r, d.concat([e, d.from([
			0,
			0,
			0,
			1
		])])), i = n, s = 0; s < t - 1; s++) n = Oe(r, n), i = ws(i, n);
		return i;
	}
	a(Ju, "Hi");
	bs.exports = {
		startSession: $u,
		continueSession: Gu,
		finalizeSession: Ku
	};
});
var yr = {};
se(yr, { join: () => Xu });
function Xu(...r) {
	return r.join("/");
}
var mr = K(() => {
	"use strict";
	h();
	a(Xu, "join");
});
var gr = {};
se(gr, { stat: () => ec });
function ec(r, e) {
	e(/* @__PURE__ */ new Error("No filesystem"));
}
var wr = K(() => {
	"use str\
ict";
	h();
	a(ec, "stat");
});
var br = {};
se(br, { default: () => tc });
var tc, xr = K(() => {
	"use strict";
	h();
	tc = {};
});
var vs = {};
se(vs, { StringDecoder: () => vr });
var Sr, vr, Ss = K(() => {
	"use strict";
	h();
	Sr = class Sr {
		constructor(e) {
			E(this, "td");
			this.td = new TextDecoder(e);
		}
		write(e) {
			return this.td.decode(e, { stream: !0 });
		}
		end(e) {
			return this.td.decode(e);
		}
	};
	a(Sr, "StringDecoder");
	vr = Sr;
});
var _s = T((Yh, Cs) => {
	"use strict";
	h();
	var { Transform: rc } = (xr(), O(br)), { StringDecoder: nc } = (Ss(), O(vs)), Se = Symbol("last"), It = Symbol("decoder");
	function ic(r, e, t) {
		let n;
		if (this.overflow) {
			if (n = this[It].write(r).split(this.matcher), n.length === 1) return t();
			n.shift(), this.overflow = !1;
		} else this[Se] += this[It].write(r), n = this[Se].split(this.matcher);
		this[Se] = n.pop();
		for (let i = 0; i < n.length; i++) try {
			As(this, this.mapper(n[i]));
		} catch (s) {
			return t(s);
		}
		if (this.overflow = this[Se].length > this.maxLength, this.overflow && !this.skipOverflow) {
			t(/* @__PURE__ */ new Error("maximum buffer reached"));
			return;
		}
		t();
	}
	a(ic, "transform");
	function sc(r) {
		if (this[Se] += this[It].end(), this[Se]) try {
			As(this, this.mapper(this[Se]));
		} catch (e) {
			return r(e);
		}
		r();
	}
	a(sc, "flush");
	function As(r, e) {
		e !== void 0 && r.push(e);
	}
	a(As, "push");
	function Es(r) {
		return r;
	}
	a(Es, "noop");
	function oc(r, e, t) {
		switch (r = r || /\r?\n/, e = e || Es, t = t || {}, arguments.length) {
			case 1:
				typeof r == "function" ? (e = r, r = /\r?\n/) : typeof r == "object" && !(r instanceof RegExp) && !r[Symbol.split] && (t = r, r = /\r?\n/);
				break;
			case 2: typeof r == "function" ? (t = e, e = r, r = /\r?\n/) : typeof e == "object" && (t = e, e = Es);
		}
		t = Object.assign({}, t), t.autoDestroy = !0, t.transform = ic, t.flush = sc, t.readableObjectMode = !0;
		let n = new rc(t);
		return n[Se] = "", n[It] = new nc("utf8"), n.matcher = r, n.mapper = e, n.maxLength = t.maxLength, n.skipOverflow = t.skipOverflow || !1, n.overflow = !1, n._destroy = function(i, s) {
			this._writableState.errorEmitted = !1, s(i);
		}, n;
	}
	a(oc, "split");
	Cs.exports = oc;
});
var Ps = T((Xh, ye) => {
	"use strict";
	h();
	var Ts = (mr(), O(yr)), ac = (xr(), O(br)).Stream, uc = _s(), Is = (it(), O(nt)), cc = 5432, Pt = y.platform === "win32", st = y.stderr, lc = 56, fc = 7, hc = 61440, pc = 32768;
	function dc(r) {
		return (r & hc) == pc;
	}
	a(dc, "isRegFile");
	var Ue = [
		"host",
		"port",
		"database",
		"user",
		"password"
	], Er = Ue.length, yc = Ue[Er - 1];
	function Ar() {
		if (st instanceof ac && st.writable === !0) {
			var e = Array.prototype.slice.call(arguments).concat(`
`);
			st.write(Is.format.apply(Is, e));
		}
	}
	a(Ar, "warn");
	Object.defineProperty(ye.exports, "isWin", {
		get: a(function() {
			return Pt;
		}, "get"),
		set: a(function(r) {
			Pt = r;
		}, "set")
	});
	ye.exports.warnTo = function(r) {
		var e = st;
		return st = r, e;
	};
	ye.exports.getFileName = function(r) {
		var e = r || y.env;
		return e.PGPASSFILE || (Pt ? Ts.join(e.APPDATA || "./", "postgresql", "pgpass.conf") : Ts.join(e.HOME || "./", ".pgpass"));
	};
	ye.exports.usePgPass = function(r, e) {
		return Object.prototype.hasOwnProperty.call(y.env, "PGPASSWORD") ? !1 : Pt ? !0 : (e = e || "<unkn>", dc(r.mode) ? r.mode & (lc | fc) ? (Ar("WARNING: password file \"%s\" has group or world access; permissions should be u=rw (0600) or less", e), !1) : !0 : (Ar("WARNING: password file \"%s\" is not a plain file", e), !1));
	};
	var mc = ye.exports.match = function(r, e) {
		return Ue.slice(0, -1).reduce(function(t, n, i) {
			return i == 1 && Number(r[n] || cc) === Number(e[n]) ? t && !0 : t && (e[n] === "*" || e[n] === r[n]);
		}, !0);
	};
	ye.exports.getPassword = function(r, e, t) {
		var n, i = e.pipe(uc());
		function s(c) {
			var l = gc(c);
			l && wc(l) && mc(r, l) && (n = l[yc], i.end());
		}
		a(s, "onLine");
		var o = a(function() {
			e.destroy(), t(n);
		}, "onEnd"), u = a(function(c) {
			e.destroy(), Ar("WARNING: error on reading file: %s", c), t(void 0);
		}, "onErr");
		e.on("error", u), i.on("data", s).on("end", o).on("error", u);
	};
	var gc = ye.exports.parseLine = function(r) {
		if (r.length < 11 || r.match(/^\s+#/)) return null;
		for (var e = "", t = "", n = 0, i = 0, o = {}, u = !1, c = a(function(f, m, g) {
			var w = r.substring(m, g);
			Object.hasOwnProperty.call(y.env, "PGPASS_NO_DEESCAPE") || (w = w.replace(/\\([:\\])/g, "$1")), o[Ue[f]] = w;
		}, "addToObj"), l = 0; l < r.length - 1; l += 1) {
			if (e = r.charAt(l + 1), t = r.charAt(l), u = n == Er - 1, u) {
				c(n, i);
				break;
			}
			l >= 0 && e == ":" && t !== "\\" && (c(n, i, l + 1), i = l + 2, n += 1);
		}
		return o = Object.keys(o).length === Er ? o : null, o;
	}, wc = ye.exports.isValidEntry = function(r) {
		for (var e = {
			0: function(o) {
				return o.length > 0;
			},
			1: function(o) {
				return o === "*" ? !0 : (o = Number(o), isFinite(o) && o > 0 && o < 0x20000000000000 && Math.floor(o) === o);
			},
			2: function(o) {
				return o.length > 0;
			},
			3: function(o) {
				return o.length > 0;
			},
			4: function(o) {
				return o.length > 0;
			}
		}, t = 0; t < Ue.length; t += 1) if (!(0, e[t])(r[Ue[t]] || "")) return !1;
		return !0;
	};
});
var Ls = T((np, Cr) => {
	"use strict";
	h();
	mr(), O(yr);
	var Rs = (wr(), O(gr)), Rt = Ps();
	Cr.exports = function(r, e) {
		var t = Rt.getFileName();
		Rs.stat(t, function(n, i) {
			if (n || !Rt.usePgPass(i, t)) return e(void 0);
			var s = Rs.createReadStream(t);
			Rt.getPassword(r, s, e);
		});
	};
	Cr.exports.warnTo = Rt.warnTo;
});
var Bs = {};
se(Bs, { default: () => bc });
var bc, Fs = K(() => {
	"use strict";
	h();
	bc = {};
});
var Ms = {};
se(Ms, { parse: () => xc });
function xc(r, e = !1) {
	let { protocol: t } = new URL(r), n = "http:" + r.substring(t.length), { username: i, password: s, host: o, hostname: u, port: c, pathname: l, search: f, searchParams: m, hash: g } = new URL(n);
	s = decodeURIComponent(s), i = decodeURIComponent(i), l = decodeURIComponent(l);
	let w = i + ":" + s, S = e ? Object.fromEntries(m.entries()) : f;
	return {
		href: r,
		protocol: t,
		auth: w,
		username: i,
		password: s,
		host: o,
		hostname: u,
		port: c,
		pathname: l,
		search: f,
		query: S,
		hash: g
	};
}
var ks = K(() => {
	"use strict";
	h();
	a(xc, "parse");
});
var Ir = T((up, Os) => {
	"use strict";
	h();
	var vc = (ks(), O(Ms)), _r = (wr(), O(gr));
	function Tr(r) {
		if (r.charAt(0) === "/") {
			var t = r.split(" ");
			return {
				host: t[0],
				database: t[1]
			};
		}
		var e = vc.parse(/ |%[^a-f0-9]|%[a-f0-9][^a-f0-9]/i.test(r) ? encodeURI(r).replace(/\%25(\d\d)/g, "%$1") : r, !0), t = e.query;
		for (var n in t) Array.isArray(t[n]) && (t[n] = t[n][t[n].length - 1]);
		var i = (e.auth || ":").split(":");
		if (t.user = i[0], t.password = i.splice(1).join(":"), t.port = e.port, e.protocol == "socket:") return t.host = decodeURI(e.pathname), t.database = e.query.db, t.client_encoding = e.query.encoding, t;
		t.host || (t.host = e.hostname);
		var s = e.pathname;
		if (!t.host && s && /^%2f/i.test(s)) {
			var o = s.split("/");
			t.host = decodeURIComponent(o[0]), s = o.splice(1).join("/");
		}
		switch (s && s.charAt(0) === "/" && (s = s.slice(1) || null), t.database = s && decodeURI(s), (t.ssl === "true" || t.ssl === "1") && (t.ssl = !0), t.ssl === "0" && (t.ssl = !1), (t.sslcert || t.sslkey || t.sslrootcert || t.sslmode) && (t.ssl = {}), t.sslcert && (t.ssl.cert = _r.readFileSync(t.sslcert).toString()), t.sslkey && (t.ssl.key = _r.readFileSync(t.sslkey).toString()), t.sslrootcert && (t.ssl.ca = _r.readFileSync(t.sslrootcert).toString()), t.sslmode) {
			case "disable":
				t.ssl = !1;
				break;
			case "no-verify": t.ssl.rejectUnauthorized = !1;
		}
		return t;
	}
	a(Tr, "parse");
	Os.exports = Tr;
	Tr.parse = Tr;
});
var Lt = T((fp, Qs) => {
	"use strict";
	h();
	var Sc = (Fs(), O(Bs)), Ds = tt(), Us = Ir().parse, H = a(function(r, e, t) {
		return t === void 0 ? t = y.env["PG" + r.toUpperCase()] : t === !1 || (t = y.env[t]), e[r] || t || Ds[r];
	}, "val"), Ec = a(function() {
		switch (y.env.PGSSLMODE) {
			case "disable": return !1;
			case "prefer":
			case "require":
			case "verify-ca":
			case "verify-full": return !0;
			case "no-verify": return { rejectUnauthorized: !1 };
		}
		return Ds.ssl;
	}, "readSSLConfigFromEnvironment"), De = a(function(r) {
		return "'" + ("" + r).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
	}, "quoteParamValue"), te = a(function(r, e, t) {
		var n = e[t];
		n != null && r.push(t + "=" + De(n));
	}, "add"), Rr = class Rr {
		constructor(e) {
			e = typeof e == "string" ? Us(e) : e || {}, e.connectionString && (e = Object.assign({}, e, Us(e.connectionString))), this.user = H("user", e), this.database = H("database", e), this.database === void 0 && (this.database = this.user), this.port = parseInt(H("port", e), 10), this.host = H("host", e), Object.defineProperty(this, "password", {
				configurable: !0,
				enumerable: !1,
				writable: !0,
				value: H("password", e)
			}), this.binary = H("binary", e), this.options = H("options", e), this.ssl = typeof e.ssl > "u" ? Ec() : e.ssl, typeof this.ssl == "string" && this.ssl === "true" && (this.ssl = !0), this.ssl === "no-verify" && (this.ssl = { rejectUnauthorized: !1 }), this.ssl && this.ssl.key && Object.defineProperty(this.ssl, "key", { enumerable: !1 }), this.client_encoding = H("client_encoding", e), this.replication = H("replication", e), this.isDomainSocket = !(this.host || "").indexOf("/"), this.application_name = H("application_name", e, "PGAPPNAME"), this.fallback_application_name = H("fallback_application_name", e, !1), this.statement_timeout = H("statement_timeout", e, !1), this.lock_timeout = H("lock_timeout", e, !1), this.idle_in_transaction_session_timeout = H("idle_in_transaction_session_timeout", e, !1), this.query_timeout = H("query_timeout", e, !1), e.connectionTimeoutMillis === void 0 ? this.connect_timeout = y.env.PGCONNECT_TIMEOUT || 0 : this.connect_timeout = Math.floor(e.connectionTimeoutMillis / 1e3), e.keepAlive === !1 ? this.keepalives = 0 : e.keepAlive === !0 && (this.keepalives = 1), typeof e.keepAliveInitialDelayMillis == "number" && (this.keepalives_idle = Math.floor(e.keepAliveInitialDelayMillis / 1e3));
		}
		getLibpqConnectionString(e) {
			var t = [];
			te(t, this, "user"), te(t, this, "password"), te(t, this, "port"), te(t, this, "application_name"), te(t, this, "fallback_application_name"), te(t, this, "connect_timeout"), te(t, this, "options");
			var n = typeof this.ssl == "object" ? this.ssl : this.ssl ? { sslmode: this.ssl } : {};
			if (te(t, n, "sslmode"), te(t, n, "sslca"), te(t, n, "sslkey"), te(t, n, "sslcert"), te(t, n, "sslrootcert"), this.database && t.push("dbname=" + De(this.database)), this.replication && t.push("replication=" + De(this.replication)), this.host && t.push("host=" + De(this.host)), this.isDomainSocket) return e(null, t.join(" "));
			this.client_encoding && t.push("client_encoding=" + De(this.client_encoding)), Sc.lookup(this.host, function(i, s) {
				return i ? e(i, null) : (t.push("hostaddr=" + De(s)), e(null, t.join(" ")));
			});
		}
	};
	a(Rr, "ConnectionParameters");
	Qs.exports = Rr;
});
var Ws = T((dp, Ns) => {
	"use strict";
	h();
	var Ac = Je(), qs = /^([A-Za-z]+)(?: (\d+))?(?: (\d+))?/, Br = class Br {
		constructor(e, t) {
			this.command = null, this.rowCount = null, this.oid = null, this.rows = [], this.fields = [], this._parsers = void 0, this._types = t, this.RowCtor = null, this.rowAsArray = e === "array", this.rowAsArray && (this.parseRow = this._parseRowAsArray);
		}
		addCommandComplete(e) {
			var t;
			e.text ? t = qs.exec(e.text) : t = qs.exec(e.command), t && (this.command = t[1], t[3] ? (this.oid = parseInt(t[2], 10), this.rowCount = parseInt(t[3], 10)) : t[2] && (this.rowCount = parseInt(t[2], 10)));
		}
		_parseRowAsArray(e) {
			for (var t = new Array(e.length), n = 0, i = e.length; n < i; n++) {
				var s = e[n];
				s !== null ? t[n] = this._parsers[n](s) : t[n] = null;
			}
			return t;
		}
		parseRow(e) {
			for (var t = {}, n = 0, i = e.length; n < i; n++) {
				var s = e[n], o = this.fields[n].name;
				s !== null ? t[o] = this._parsers[n](s) : t[o] = null;
			}
			return t;
		}
		addRow(e) {
			this.rows.push(e);
		}
		addFields(e) {
			this.fields = e, this.fields.length && (this._parsers = new Array(e.length));
			for (var t = 0; t < e.length; t++) {
				var n = e[t];
				this._types ? this._parsers[t] = this._types.getTypeParser(n.dataTypeID, n.format || "text") : this._parsers[t] = Ac.getTypeParser(n.dataTypeID, n.format || "text");
			}
		}
	};
	a(Br, "Result");
	Ns.exports = Br;
});
var Gs = T((gp, $s) => {
	"use strict";
	h();
	var { EventEmitter: Cc } = ve(), Hs = Ws(), js = rt(), Mr = class Mr extends Cc {
		constructor(e, t, n) {
			super(), e = js.normalizeQueryConfig(e, t, n), this.text = e.text, this.values = e.values, this.rows = e.rows, this.types = e.types, this.name = e.name, this.binary = e.binary, this.portal = e.portal || "", this.callback = e.callback, this._rowMode = e.rowMode, y.domain && e.callback && (this.callback = y.domain.bind(e.callback)), this._result = new Hs(this._rowMode, this.types), this._results = this._result, this.isPreparedStatement = !1, this._canceledDueToError = !1, this._promise = null;
		}
		requiresPreparation() {
			return this.name || this.rows ? !0 : !this.text || !this.values ? !1 : this.values.length > 0;
		}
		_checkForMultirow() {
			this._result.command && (Array.isArray(this._results) || (this._results = [this._result]), this._result = new Hs(this._rowMode, this.types), this._results.push(this._result));
		}
		handleRowDescription(e) {
			this._checkForMultirow(), this._result.addFields(e.fields), this._accumulateRows = this.callback || !this.listeners("row").length;
		}
		handleDataRow(e) {
			let t;
			if (!this._canceledDueToError) {
				try {
					t = this._result.parseRow(e.fields);
				} catch (n) {
					this._canceledDueToError = n;
					return;
				}
				this.emit("row", t, this._result), this._accumulateRows && this._result.addRow(t);
			}
		}
		handleCommandComplete(e, t) {
			this._checkForMultirow(), this._result.addCommandComplete(e), this.rows && t.sync();
		}
		handleEmptyQuery(e) {
			this.rows && e.sync();
		}
		handleError(e, t) {
			if (this._canceledDueToError && (e = this._canceledDueToError, this._canceledDueToError = !1), this.callback) return this.callback(e);
			this.emit("error", e);
		}
		handleReadyForQuery(e) {
			if (this._canceledDueToError) return this.handleError(this._canceledDueToError, e);
			if (this.callback) try {
				this.callback(null, this._results);
			} catch (t) {
				y.nextTick(() => {
					throw t;
				});
			}
			this.emit("end", this._results);
		}
		submit(e) {
			if (typeof this.text != "string" && typeof this.name != "string") return /* @__PURE__ */ new Error("A query must have either text or a name. Supplying neither is unsupported.");
			let t = e.parsedStatements[this.name];
			return this.text && t && this.text !== t ? /* @__PURE__ */ new Error(`Prepared statements must be unique - '${this.name}\
' was used for a different statement`) : this.values && !Array.isArray(this.values) ? /* @__PURE__ */ new Error("Query values must be an array") : (this.requiresPreparation() ? this.prepare(e) : e.query(this.text), null);
		}
		hasBeenParsed(e) {
			return this.name && e.parsedStatements[this.name];
		}
		handlePortalSuspended(e) {
			this._getRows(e, this.rows);
		}
		_getRows(e, t) {
			e.execute({
				portal: this.portal,
				rows: t
			}), t ? e.flush() : e.sync();
		}
		prepare(e) {
			this.isPreparedStatement = !0, this.hasBeenParsed(e) || e.parse({
				text: this.text,
				name: this.name,
				types: this.types
			});
			try {
				e.bind({
					portal: this.portal,
					statement: this.name,
					values: this.values,
					binary: this.binary,
					valueMapper: js.prepareValue
				});
			} catch (t) {
				this.handleError(t, e);
				return;
			}
			e.describe({
				type: "P",
				name: this.portal || ""
			}), this._getRows(e, this.rows);
		}
		handleCopyInResponse(e) {
			e.sendCopyFail("No source stream defined");
		}
		handleCopyData(e, t) {}
	};
	a(Mr, "Query");
	$s.exports = Mr;
});
var ln = T((_) => {
	"use strict";
	h();
	Object.defineProperty(_, "__esModule", { value: !0 });
	_.NoticeMessage = _.DataRowMessage = _.CommandCompleteMessage = _.ReadyForQueryMessage = _.NotificationResponseMessage = _.BackendKeyDataMessage = _.AuthenticationMD5Password = _.ParameterStatusMessage = _.ParameterDescriptionMessage = _.RowDescriptionMessage = _.Field = _.CopyResponse = _.CopyDataMessage = _.DatabaseError = _.copyDone = _.emptyQuery = _.replicationStart = _.portalSuspended = _.noData = _.closeComplete = _.bindComplete = _.parseComplete = void 0;
	_.parseComplete = {
		name: "parseComplete",
		length: 5
	};
	_.bindComplete = {
		name: "bindComplete",
		length: 5
	};
	_.closeComplete = {
		name: "closeComplete",
		length: 5
	};
	_.noData = {
		name: "noData",
		length: 5
	};
	_.portalSuspended = {
		name: "portalSuspended",
		length: 5
	};
	_.replicationStart = {
		name: "replicationStart",
		length: 4
	};
	_.emptyQuery = {
		name: "emptyQuery",
		length: 4
	};
	_.copyDone = {
		name: "copyDone",
		length: 4
	};
	var zr = class zr extends Error {
		constructor(e, t, n) {
			super(e), this.length = t, this.name = n;
		}
	};
	a(zr, "DatabaseError");
	_.DatabaseError = zr;
	var Yr = class Yr {
		constructor(e, t) {
			this.length = e, this.chunk = t, this.name = "copyData";
		}
	};
	a(Yr, "CopyDataMessage");
	_.CopyDataMessage = Yr;
	var Zr = class Zr {
		constructor(e, t, n, i) {
			this.length = e, this.name = t, this.binary = n, this.columnTypes = new Array(i);
		}
	};
	a(Zr, "CopyResponse");
	_.CopyResponse = Zr;
	var Jr = class Jr {
		constructor(e, t, n, i, s, o, u) {
			this.name = e, this.tableID = t, this.columnID = n, this.dataTypeID = i, this.dataTypeSize = s, this.dataTypeModifier = o, this.format = u;
		}
	};
	a(Jr, "Field");
	_.Field = Jr;
	var Xr = class Xr {
		constructor(e, t) {
			this.length = e, this.fieldCount = t, this.name = "rowDescription", this.fields = new Array(this.fieldCount);
		}
	};
	a(Xr, "RowDescriptionMessage");
	_.RowDescriptionMessage = Xr;
	var en = class en {
		constructor(e, t) {
			this.length = e, this.parameterCount = t, this.name = "parameterDescription", this.dataTypeIDs = new Array(this.parameterCount);
		}
	};
	a(en, "ParameterDescriptionMessage");
	_.ParameterDescriptionMessage = en;
	var tn = class tn {
		constructor(e, t, n) {
			this.length = e, this.parameterName = t, this.parameterValue = n, this.name = "parameterStatus";
		}
	};
	a(tn, "ParameterStatusMessage");
	_.ParameterStatusMessage = tn;
	var rn = class rn {
		constructor(e, t) {
			this.length = e, this.salt = t, this.name = "authenticationMD5Password";
		}
	};
	a(rn, "AuthenticationMD5Password");
	_.AuthenticationMD5Password = rn;
	var nn = class nn {
		constructor(e, t, n) {
			this.length = e, this.processID = t, this.secretKey = n, this.name = "backendKeyData";
		}
	};
	a(nn, "BackendKeyDataMessage");
	_.BackendKeyDataMessage = nn;
	var sn = class sn {
		constructor(e, t, n, i) {
			this.length = e, this.processId = t, this.channel = n, this.payload = i, this.name = "notification";
		}
	};
	a(sn, "NotificationResponseMessage");
	_.NotificationResponseMessage = sn;
	var on = class on {
		constructor(e, t) {
			this.length = e, this.status = t, this.name = "readyForQuery";
		}
	};
	a(on, "ReadyForQueryMessage");
	_.ReadyForQueryMessage = on;
	var an = class an {
		constructor(e, t) {
			this.length = e, this.text = t, this.name = "commandComplete";
		}
	};
	a(an, "CommandCompleteMessage");
	_.CommandCompleteMessage = an;
	var un = class un {
		constructor(e, t) {
			this.length = e, this.fields = t, this.name = "dataRow", this.fieldCount = t.length;
		}
	};
	a(un, "DataRowMessage");
	_.DataRowMessage = un;
	var cn = class cn {
		constructor(e, t) {
			this.length = e, this.message = t, this.name = "notice";
		}
	};
	a(cn, "NoticeMessage");
	_.NoticeMessage = cn;
});
var Ks = T((Bt) => {
	"use strict";
	h();
	Object.defineProperty(Bt, "__esModule", { value: !0 });
	Bt.Writer = void 0;
	var hn = class hn {
		constructor(e = 256) {
			this.size = e, this.offset = 5, this.headerPosition = 0, this.buffer = d.allocUnsafe(e);
		}
		ensure(e) {
			if (this.buffer.length - this.offset < e) {
				let n = this.buffer, i = n.length + (n.length >> 1) + e;
				this.buffer = d.allocUnsafe(i), n.copy(this.buffer);
			}
		}
		addInt32(e) {
			return this.ensure(4), this.buffer[this.offset++] = e >>> 24 & 255, this.buffer[this.offset++] = e >>> 16 & 255, this.buffer[this.offset++] = e >>> 8 & 255, this.buffer[this.offset++] = e >>> 0 & 255, this;
		}
		addInt16(e) {
			return this.ensure(2), this.buffer[this.offset++] = e >>> 8 & 255, this.buffer[this.offset++] = e >>> 0 & 255, this;
		}
		addCString(e) {
			if (!e) this.ensure(1);
			else {
				let t = d.byteLength(e);
				this.ensure(t + 1), this.buffer.write(e, this.offset, "utf-8"), this.offset += t;
			}
			return this.buffer[this.offset++] = 0, this;
		}
		addString(e = "") {
			let t = d.byteLength(e);
			return this.ensure(t), this.buffer.write(e, this.offset), this.offset += t, this;
		}
		addInt32PrefixedString(e) {
			let t = d.byteLength(e);
			this.ensure(4 + t);
			let n = this.buffer, i = this.offset;
			return n[i++] = t >>> 24 & 255, n[i++] = t >>> 16 & 255, n[i++] = t >>> 8 & 255, n[i++] = t >>> 0 & 255, n.write(e, i, "utf-8"), this.offset = i + t, this;
		}
		add(e) {
			return this.ensure(e.length), e.copy(this.buffer, this.offset), this.offset += e.length, this;
		}
		join(e) {
			if (e) {
				this.buffer[this.headerPosition] = e;
				let t = this.offset - (this.headerPosition + 1);
				this.buffer.writeInt32BE(t, this.headerPosition + 1);
			}
			return this.buffer.slice(e ? 0 : 5, this.offset);
		}
		flush(e) {
			let t = this.join(e);
			return this.offset = 5, this.headerPosition = 0, this.buffer = d.allocUnsafe(this.size), t;
		}
		clear() {
			this.offset = 5, this.headerPosition = 0;
		}
	};
	a(hn, "Writer");
	Bt.Writer = hn;
});
var zs = T((Mt) => {
	"use strict";
	h();
	Object.defineProperty(Mt, "__esModule", { value: !0 });
	Mt.serialize = void 0;
	var pn = Ks(), L = new pn.Writer(), _c = a((r) => {
		L.addInt16(3).addInt16(0);
		for (let n of Object.keys(r)) L.addCString(n).addCString(r[n]);
		L.addCString("client_encoding").addCString("UTF8");
		let e = L.addCString("").flush(), t = e.length + 4;
		return new pn.Writer().addInt32(t).add(e).flush();
	}, "startup"), Tc = a(() => {
		let r = d.allocUnsafe(8);
		return r.writeInt32BE(8, 0), r.writeInt32BE(80877103, 4), r;
	}, "requestSsl"), Ic = a((r) => L.addCString(r).flush(112), "password"), Pc = a(function(r, e) {
		return L.addCString(r).addInt32PrefixedString(e), L.flush(112);
	}, "sendSASLInitialResponseMessage"), Rc = a(function(r) {
		return L.addString(r).flush(112);
	}, "sendSCRAMClientFinalMessage"), Lc = a((r) => L.addCString(r).flush(81), "query"), Vs = [], Bc = a((r) => {
		let e = r.name || "";
		e.length > 63 && (console.error("Warning! Postgres only supports 63 characters for query names."), console.error("You supplied %s (%s)", e, e.length), console.error("This can cause conflicts and silent errors executing queries"));
		let t = r.types || Vs, n = t.length, i = L.addCString(e).addCString(r.text).addInt16(n);
		for (let s = 0; s < n; s++) i.addInt32(t[s]);
		return L.flush(80);
	}, "parse"), Qe = new pn.Writer(), Fc = a(function(r, e) {
		for (let t = 0; t < r.length; t++) {
			let n = e ? e(r[t], t) : r[t];
			n == null ? (L.addInt16(0), Qe.addInt32(-1)) : n instanceof d ? (L.addInt16(1), Qe.addInt32(n.length), Qe.add(n)) : (L.addInt16(0), Qe.addInt32PrefixedString(n));
		}
	}, "writeValues"), Mc = a((r = {}) => {
		let e = r.portal || "", t = r.statement || "", n = r.binary || !1, i = r.values || Vs, s = i.length;
		L.addCString(e).addCString(t), L.addInt16(s);
		try {
			Fc(i, r.valueMapper);
		} catch (o) {
			throw L.clear(), Qe.clear(), o;
		}
		return L.addInt16(s), L.add(Qe.flush()), L.addInt16(1), L.addInt16(n ? 1 : 0), L.flush(66);
	}, "bind"), kc = d.from([
		69,
		0,
		0,
		0,
		9,
		0,
		0,
		0,
		0,
		0
	]), Oc = a((r) => {
		if (!r || !r.portal && !r.rows) return kc;
		let e = r.portal || "", t = r.rows || 0, n = d.byteLength(e), i = 4 + n + 1 + 4, s = d.allocUnsafe(1 + i);
		return s[0] = 69, s.writeInt32BE(i, 1), s.write(e, 5, "utf-8"), s[n + 5] = 0, s.writeUInt32BE(t, s.length - 4), s;
	}, "execute"), Uc = a((r, e) => {
		let t = d.allocUnsafe(16);
		return t.writeInt32BE(16, 0), t.writeInt16BE(1234, 4), t.writeInt16BE(5678, 6), t.writeInt32BE(r, 8), t.writeInt32BE(e, 12), t;
	}, "cancel"), dn = a((r, e) => {
		let n = 4 + d.byteLength(e) + 1, i = d.allocUnsafe(1 + n);
		return i[0] = r, i.writeInt32BE(n, 1), i.write(e, 5, "utf-8"), i[n] = 0, i;
	}, "cstringMessage"), Dc = L.addCString("P").flush(68), Qc = L.addCString("S").flush(68), qc = a((r) => r.name ? dn(68, `${r.type}${r.name || ""}`) : r.type === "P" ? Dc : Qc, "describe"), Nc = a((r) => {
		return dn(67, `${r.type}${r.name || ""}`);
	}, "close"), Wc = a((r) => L.add(r).flush(100), "copyData"), Hc = a((r) => dn(102, r), "copyFail"), Ft = a((r) => d.from([
		r,
		0,
		0,
		0,
		4
	]), "codeOnlyBuffer"), jc = Ft(72), $c = Ft(83), Gc = Ft(88), Kc = Ft(99);
	Mt.serialize = {
		startup: _c,
		password: Ic,
		requestSsl: Tc,
		sendSASLInitialResponseMessage: Pc,
		sendSCRAMClientFinalMessage: Rc,
		query: Lc,
		parse: Bc,
		bind: Mc,
		execute: Oc,
		describe: qc,
		close: Nc,
		flush: a(() => jc, "flush"),
		sync: a(() => $c, "sync"),
		end: a(() => Gc, "end"),
		copyData: Wc,
		copyDone: a(() => Kc, "copyDone"),
		copyFail: Hc,
		cancel: Uc
	};
});
var Ys = T((kt) => {
	"use strict";
	h();
	Object.defineProperty(kt, "__esModule", { value: !0 });
	kt.BufferReader = void 0;
	var mn = class mn {
		constructor(e = 0) {
			this.offset = e, this.buffer = d.allocUnsafe(0), this.encoding = "utf-8";
		}
		setBuffer(e, t) {
			this.offset = e, this.buffer = t;
		}
		int16() {
			let e = this.buffer.readInt16BE(this.offset);
			return this.offset += 2, e;
		}
		byte() {
			let e = this.buffer[this.offset];
			return this.offset++, e;
		}
		int32() {
			let e = this.buffer.readInt32BE(this.offset);
			return this.offset += 4, e;
		}
		uint32() {
			let e = this.buffer.readUInt32BE(this.offset);
			return this.offset += 4, e;
		}
		string(e) {
			let t = this.buffer.toString(this.encoding, this.offset, this.offset + e);
			return this.offset += e, t;
		}
		cstring() {
			let e = this.offset, t = e;
			for (; this.buffer[t++];);
			return this.offset = t, this.buffer.toString(this.encoding, e, t - 1);
		}
		bytes(e) {
			let t = this.buffer.slice(this.offset, this.offset + e);
			return this.offset += e, t;
		}
	};
	a(mn, "BufferReader");
	kt.BufferReader = mn;
});
var eo = T((Ot) => {
	"use strict";
	h();
	Object.defineProperty(Ot, "__esModule", { value: !0 });
	Ot.Parser = void 0;
	var F = ln(), zc = Ys(), wn = 1, Zs = wn + 4, Z = -1, gn = d.allocUnsafe(0), xn = class xn {
		constructor(e) {
			if (this.buffer = gn, this.bufferLength = 0, this.bufferOffset = 0, this.reader = new zc.BufferReader(), e?.mode === "binary") throw new Error("Binary mode not supported yet");
			this.mode = e?.mode || "text";
		}
		parse(e, t) {
			this.mergeBuffer(e);
			let n = this.bufferOffset + this.bufferLength, i = this.bufferOffset;
			for (; i + Zs <= n;) {
				let s = this.buffer[i], o = this.buffer.readUInt32BE(i + wn), u = wn + o;
				if (u + i <= n) t(this.handlePacket(i + Zs, s, o, this.buffer)), i += u;
				else break;
			}
			i === n ? (this.buffer = gn, this.bufferLength = 0, this.bufferOffset = 0) : (this.bufferLength = n - i, this.bufferOffset = i);
		}
		mergeBuffer(e) {
			if (this.bufferLength > 0) {
				let t = this.bufferLength + e.byteLength;
				if (t + this.bufferOffset > this.buffer.byteLength) {
					let i;
					if (t <= this.buffer.byteLength && this.bufferOffset >= this.bufferLength) i = this.buffer;
					else {
						let s = this.buffer.byteLength * 2;
						for (; t >= s;) s *= 2;
						i = d.allocUnsafe(s);
					}
					this.buffer.copy(i, 0, this.bufferOffset, this.bufferOffset + this.bufferLength), this.buffer = i, this.bufferOffset = 0;
				}
				e.copy(this.buffer, this.bufferOffset + this.bufferLength), this.bufferLength = t;
			} else this.buffer = e, this.bufferOffset = 0, this.bufferLength = e.byteLength;
		}
		handlePacket(e, t, n, i) {
			let { reader: s } = this;
			s.setBuffer(e, i);
			let o;
			switch (t) {
				case 50:
					o = F.bindComplete;
					break;
				case 49:
					o = F.parseComplete;
					break;
				case 51:
					o = F.closeComplete;
					break;
				case 110:
					o = F.noData;
					break;
				case 115:
					o = F.portalSuspended;
					break;
				case 99:
					o = F.copyDone;
					break;
				case 87:
					o = F.replicationStart;
					break;
				case 73:
					o = F.emptyQuery;
					break;
				case 68:
					o = ol(s);
					break;
				case 67:
					o = Jc(s);
					break;
				case 90:
					o = Zc(s);
					break;
				case 65:
					o = rl(s);
					break;
				case 82:
					o = cl(s, n);
					break;
				case 83:
					o = al(s);
					break;
				case 75:
					o = ul(s);
					break;
				case 69:
					o = Js(s, "error");
					break;
				case 78:
					o = Js(s, "notice");
					break;
				case 84:
					o = nl(s);
					break;
				case 116:
					o = sl(s);
					break;
				case 71:
					o = el(s);
					break;
				case 72:
					o = tl(s);
					break;
				case 100:
					o = Xc(s, n);
					break;
				default: return new F.DatabaseError("received invalid response: " + t.toString(16), n, "error");
			}
			return s.setBuffer(0, gn), o.length = n, o;
		}
	};
	a(xn, "Parser");
	Ot.Parser = xn;
	var Zc = a((r) => {
		let e = r.string(1);
		return new F.ReadyForQueryMessage(Z, e);
	}, "parseReadyForQueryMessage"), Jc = a((r) => {
		let e = r.cstring();
		return new F.CommandCompleteMessage(Z, e);
	}, "parseCommandCompleteMessage"), Xc = a((r, e) => {
		let t = r.bytes(e - 4);
		return new F.CopyDataMessage(Z, t);
	}, "parseCopyData"), el = a((r) => Xs(r, "copyInResponse"), "parseCopyInMessage"), tl = a((r) => Xs(r, "copyOutResponse"), "parseCopyOutMessage"), Xs = a((r, e) => {
		let t = r.byte() !== 0, n = r.int16(), i = new F.CopyResponse(Z, e, t, n);
		for (let s = 0; s < n; s++) i.columnTypes[s] = r.int16();
		return i;
	}, "parseCopyMessage"), rl = a((r) => {
		let e = r.int32(), t = r.cstring(), n = r.cstring();
		return new F.NotificationResponseMessage(Z, e, t, n);
	}, "parseNotificationMessage"), nl = a((r) => {
		let e = r.int16(), t = new F.RowDescriptionMessage(Z, e);
		for (let n = 0; n < e; n++) t.fields[n] = il(r);
		return t;
	}, "parseRowDescriptionMessage"), il = a((r) => {
		let e = r.cstring(), t = r.uint32(), n = r.int16(), i = r.uint32(), s = r.int16(), o = r.int32(), u = r.int16() === 0 ? "text" : "binary";
		return new F.Field(e, t, n, i, s, o, u);
	}, "parseField"), sl = a((r) => {
		let e = r.int16(), t = new F.ParameterDescriptionMessage(Z, e);
		for (let n = 0; n < e; n++) t.dataTypeIDs[n] = r.uint32();
		return t;
	}, "parseParameterDescriptionMessage"), ol = a((r) => {
		let e = r.int16(), t = new Array(e);
		for (let n = 0; n < e; n++) {
			let i = r.int32();
			t[n] = i === -1 ? null : r.string(i);
		}
		return new F.DataRowMessage(Z, t);
	}, "parseDataRowMessage"), al = a((r) => {
		let e = r.cstring(), t = r.cstring();
		return new F.ParameterStatusMessage(Z, e, t);
	}, "parseParameterStatusMessage"), ul = a((r) => {
		let e = r.int32(), t = r.int32();
		return new F.BackendKeyDataMessage(Z, e, t);
	}, "parseBackendKeyData"), cl = a((r, e) => {
		let t = r.int32(), n = {
			name: "authenticationOk",
			length: e
		};
		switch (t) {
			case 0: break;
			case 3:
				n.length === 8 && (n.name = "authenticationCleartextPassword");
				break;
			case 5:
				if (n.length === 12) {
					n.name = "authenticationMD5Password";
					let i = r.bytes(4);
					return new F.AuthenticationMD5Password(Z, i);
				}
				break;
			case 10:
				{
					n.name = "authenticationSASL", n.mechanisms = [];
					let i;
					do
						i = r.cstring(), i && n.mechanisms.push(i);
					while (i);
				}
				break;
			case 11:
				n.name = "authenticationSASLContinue", n.data = r.string(e - 8);
				break;
			case 12:
				n.name = "authenticationSASLFinal", n.data = r.string(e - 8);
				break;
			default: throw new Error("Unknown authenticationOk message type " + t);
		}
		return n;
	}, "parseAuthenticationResponse"), Js = a((r, e) => {
		let t = {}, n = r.string(1);
		for (; n !== "\0";) t[n] = r.cstring(), n = r.string(1);
		let i = t.M, s = e === "notice" ? new F.NoticeMessage(Z, i) : new F.DatabaseError(i, Z, e);
		return s.severity = t.S, s.code = t.C, s.detail = t.D, s.hint = t.H, s.position = t.P, s.internalPosition = t.p, s.internalQuery = t.q, s.where = t.W, s.schema = t.s, s.table = t.t, s.column = t.c, s.dataType = t.d, s.constraint = t.n, s.file = t.F, s.line = t.L, s.routine = t.R, s;
	}, "parseErrorMessage");
});
var vn = T((_e) => {
	"use strict";
	h();
	Object.defineProperty(_e, "__esModule", { value: !0 });
	_e.DatabaseError = _e.serialize = void 0;
	_e.parse = pl;
	var ll = ln();
	Object.defineProperty(_e, "DatabaseError", {
		enumerable: !0,
		get: a(function() {
			return ll.DatabaseError;
		}, "get")
	});
	var fl = zs();
	Object.defineProperty(_e, "serialize", {
		enumerable: !0,
		get: a(function() {
			return fl.serialize;
		}, "get")
	});
	var hl = eo();
	function pl(r, e) {
		let t = new hl.Parser();
		return r.on("data", (n) => t.parse(n, e)), new Promise((n) => r.on("end", () => n()));
	}
	a(pl, "parse");
});
var to = {};
se(to, { connect: () => dl });
function dl({ socket: r, servername: e }) {
	return r.startTls(e), r;
}
var ro = K(() => {
	"use strict";
	h();
	a(dl, "connect");
});
var An = T((qp, so) => {
	"use strict";
	h();
	var no = (Ge(), O(Ti)), yl = ve().EventEmitter, { parse: ml, serialize: D } = vn(), io = D.flush(), gl = D.sync(), wl = D.end(), En = class En extends yl {
		constructor(e) {
			super(), e = e || {}, this.stream = e.stream || new no.Socket(), this._keepAlive = e.keepAlive, this._keepAliveInitialDelayMillis = e.keepAliveInitialDelayMillis, this.lastBuffer = !1, this.parsedStatements = {}, this.ssl = e.ssl || !1, this._ending = !1, this._emitMessage = !1;
			var t = this;
			this.on("newListener", function(n) {
				n === "message" && (t._emitMessage = !0);
			});
		}
		connect(e, t) {
			var n = this;
			this._connecting = !0, this.stream.setNoDelay(!0), this.stream.connect(e, t), this.stream.once("connect", function() {
				n._keepAlive && n.stream.setKeepAlive(!0, n._keepAliveInitialDelayMillis), n.emit("connect");
			});
			let i = a(function(s) {
				n._ending && (s.code === "ECONNRESET" || s.code === "EPIPE") || n.emit("error", s);
			}, "reportStreamError");
			if (this.stream.on("error", i), this.stream.on("close", function() {
				n.emit("end");
			}), !this.ssl) return this.attachListeners(this.stream);
			this.stream.once("data", function(s) {
				switch (s.toString("utf8")) {
					case "S": break;
					case "N": return n.stream.end(), n.emit("error", /* @__PURE__ */ new Error("The server does not support SSL connections"));
					default: return n.stream.end(), n.emit("error", /* @__PURE__ */ new Error("There was an error establishing an SSL connection"));
				}
				var u = (ro(), O(to));
				let c = { socket: n.stream };
				n.ssl !== !0 && (Object.assign(c, n.ssl), "key" in n.ssl && (c.key = n.ssl.key)), no.isIP(t) === 0 && (c.servername = t);
				try {
					n.stream = u.connect(c);
				} catch (l) {
					return n.emit("error", l);
				}
				n.attachListeners(n.stream), n.stream.on("error", i), n.emit("sslconnect");
			});
		}
		attachListeners(e) {
			e.on("end", () => {
				this.emit("end");
			}), ml(e, (t) => {
				var n = t.name === "error" ? "errorMessage" : t.name;
				this._emitMessage && this.emit("message", t), this.emit(n, t);
			});
		}
		requestSsl() {
			this.stream.write(D.requestSsl());
		}
		startup(e) {
			this.stream.write(D.startup(e));
		}
		cancel(e, t) {
			this._send(D.cancel(e, t));
		}
		password(e) {
			this._send(D.password(e));
		}
		sendSASLInitialResponseMessage(e, t) {
			this._send(D.sendSASLInitialResponseMessage(e, t));
		}
		sendSCRAMClientFinalMessage(e) {
			this._send(D.sendSCRAMClientFinalMessage(e));
		}
		_send(e) {
			return this.stream.writable ? this.stream.write(e) : !1;
		}
		query(e) {
			this._send(D.query(e));
		}
		parse(e) {
			this._send(D.parse(e));
		}
		bind(e) {
			this._send(D.bind(e));
		}
		execute(e) {
			this._send(D.execute(e));
		}
		flush() {
			this.stream.writable && this.stream.write(io);
		}
		sync() {
			this._ending = !0, this._send(io), this._send(gl);
		}
		ref() {
			this.stream.ref();
		}
		unref() {
			this.stream.unref();
		}
		end() {
			if (this._ending = !0, !this._connecting || !this.stream.writable) {
				this.stream.end();
				return;
			}
			return this.stream.write(wl, () => {
				this.stream.end();
			});
		}
		close(e) {
			this._send(D.close(e));
		}
		describe(e) {
			this._send(D.describe(e));
		}
		sendCopyFromChunk(e) {
			this._send(D.copyData(e));
		}
		endCopyFrom() {
			this._send(D.copyDone());
		}
		sendCopyFail(e) {
			this._send(D.copyFail(e));
		}
	};
	a(En, "Connection");
	so.exports = En;
});
var uo = T((jp, ao) => {
	"use strict";
	h();
	var bl = ve().EventEmitter;
	it(), O(nt);
	var xl = rt(), Cn = xs(), vl = Ls(), Sl = _t(), El = Lt(), oo = Gs(), Al = tt(), Cl = An(), _n = class _n extends bl {
		constructor(e) {
			super(), this.connectionParameters = new El(e), this.user = this.connectionParameters.user, this.database = this.connectionParameters.database, this.port = this.connectionParameters.port, this.host = this.connectionParameters.host, Object.defineProperty(this, "password", {
				configurable: !0,
				enumerable: !1,
				writable: !0,
				value: this.connectionParameters.password
			}), this.replication = this.connectionParameters.replication;
			var t = e || {};
			this._Promise = t.Promise || b.Promise, this._types = new Sl(t.types), this._ending = !1, this._connecting = !1, this._connected = !1, this._connectionError = !1, this._queryable = !0, this.connection = t.connection || new Cl({
				stream: t.stream,
				ssl: this.connectionParameters.ssl,
				keepAlive: t.keepAlive || !1,
				keepAliveInitialDelayMillis: t.keepAliveInitialDelayMillis || 0,
				encoding: this.connectionParameters.client_encoding || "utf8"
			}), this.queryQueue = [], this.binary = t.binary || Al.binary, this.processID = null, this.secretKey = null, this.ssl = this.connectionParameters.ssl || !1, this.ssl && this.ssl.key && Object.defineProperty(this.ssl, "key", { enumerable: !1 }), this._connectionTimeoutMillis = t.connectionTimeoutMillis || 0;
		}
		_errorAllQueries(e) {
			let t = a((n) => {
				y.nextTick(() => {
					n.handleError(e, this.connection);
				});
			}, "enqueueError");
			this.activeQuery && (t(this.activeQuery), this.activeQuery = null), this.queryQueue.forEach(t), this.queryQueue.length = 0;
		}
		_connect(e) {
			var t = this, n = this.connection;
			if (this._connectionCallback = e, this._connecting || this._connected) {
				let i = /* @__PURE__ */ new Error("Client has already been connected. You cannot reuse a client.");
				y.nextTick(() => {
					e(i);
				});
				return;
			}
			this._connecting = !0, this.connectionTimeoutHandle, this._connectionTimeoutMillis > 0 && (this.connectionTimeoutHandle = setTimeout(() => {
				n._ending = !0, n.stream.destroy(/* @__PURE__ */ new Error("timeout expired"));
			}, this._connectionTimeoutMillis)), this.host && this.host.indexOf("/") === 0 ? n.connect(this.host + "/.s.PGSQL." + this.port) : n.connect(this.port, this.host), n.on("connect", function() {
				t.ssl ? n.requestSsl() : n.startup(t.getStartupConf());
			}), n.on("sslconnect", function() {
				n.startup(t.getStartupConf());
			}), this._attachListeners(n), n.once("end", () => {
				let i = this._ending ? /* @__PURE__ */ new Error("Connection terminated") : /* @__PURE__ */ new Error("Connection terminated unexpectedly");
				clearTimeout(this.connectionTimeoutHandle), this._errorAllQueries(i), this._ending || (this._connecting && !this._connectionError ? this._connectionCallback ? this._connectionCallback(i) : this._handleErrorEvent(i) : this._connectionError || this._handleErrorEvent(i)), y.nextTick(() => {
					this.emit("end");
				});
			});
		}
		connect(e) {
			if (e) {
				this._connect(e);
				return;
			}
			return new this._Promise((t, n) => {
				this._connect((i) => {
					i ? n(i) : t();
				});
			});
		}
		_attachListeners(e) {
			e.on("authenticationCleartextPassword", this._handleAuthCleartextPassword.bind(this)), e.on("authenticationMD5Password", this._handleAuthMD5Password.bind(this)), e.on("authenticationSASL", this._handleAuthSASL.bind(this)), e.on("authenticationSASLContinue", this._handleAuthSASLContinue.bind(this)), e.on("authenticationSASLFinal", this._handleAuthSASLFinal.bind(this)), e.on("backendKeyData", this._handleBackendKeyData.bind(this)), e.on("error", this._handleErrorEvent.bind(this)), e.on("errorMessage", this._handleErrorMessage.bind(this)), e.on("readyForQuery", this._handleReadyForQuery.bind(this)), e.on("notice", this._handleNotice.bind(this)), e.on("rowDescription", this._handleRowDescription.bind(this)), e.on("dataRow", this._handleDataRow.bind(this)), e.on("portalSuspended", this._handlePortalSuspended.bind(this)), e.on("emptyQuery", this._handleEmptyQuery.bind(this)), e.on("commandComplete", this._handleCommandComplete.bind(this)), e.on("parseComplete", this._handleParseComplete.bind(this)), e.on("copyInResponse", this._handleCopyInResponse.bind(this)), e.on("copyData", this._handleCopyData.bind(this)), e.on("notification", this._handleNotification.bind(this));
		}
		_checkPgPass(e) {
			let t = this.connection;
			typeof this.password == "function" ? this._Promise.resolve().then(() => this.password()).then((n) => {
				if (n !== void 0) {
					if (typeof n != "string") {
						t.emit("error", /* @__PURE__ */ new TypeError("Password must be a string"));
						return;
					}
					this.connectionParameters.password = this.password = n;
				} else this.connectionParameters.password = this.password = null;
				e();
			}).catch((n) => {
				t.emit("error", n);
			}) : this.password !== null ? e() : vl(this.connectionParameters, (n) => {
				n !== void 0 && (this.connectionParameters.password = this.password = n), e();
			});
		}
		_handleAuthCleartextPassword(e) {
			this._checkPgPass(() => {
				this.connection.password(this.password);
			});
		}
		_handleAuthMD5Password(e) {
			this._checkPgPass(() => {
				let t = xl.postgresMd5PasswordHash(this.user, this.password, e.salt);
				this.connection.password(t);
			});
		}
		_handleAuthSASL(e) {
			this._checkPgPass(() => {
				this.saslSession = Cn.startSession(e.mechanisms), this.connection.sendSASLInitialResponseMessage(this.saslSession.mechanism, this.saslSession.response);
			});
		}
		_handleAuthSASLContinue(e) {
			Cn.continueSession(this.saslSession, this.password, e.data), this.connection.sendSCRAMClientFinalMessage(this.saslSession.response);
		}
		_handleAuthSASLFinal(e) {
			Cn.finalizeSession(this.saslSession, e.data), this.saslSession = null;
		}
		_handleBackendKeyData(e) {
			this.processID = e.processID, this.secretKey = e.secretKey;
		}
		_handleReadyForQuery(e) {
			this._connecting && (this._connecting = !1, this._connected = !0, clearTimeout(this.connectionTimeoutHandle), this._connectionCallback && (this._connectionCallback(null, this), this._connectionCallback = null), this.emit("connect"));
			let { activeQuery: t } = this;
			this.activeQuery = null, this.readyForQuery = !0, t && t.handleReadyForQuery(this.connection), this._pulseQueryQueue();
		}
		_handleErrorWhileConnecting(e) {
			if (!this._connectionError) {
				if (this._connectionError = !0, clearTimeout(this.connectionTimeoutHandle), this._connectionCallback) return this._connectionCallback(e);
				this.emit("error", e);
			}
		}
		_handleErrorEvent(e) {
			if (this._connecting) return this._handleErrorWhileConnecting(e);
			this._queryable = !1, this._errorAllQueries(e), this.emit("error", e);
		}
		_handleErrorMessage(e) {
			if (this._connecting) return this._handleErrorWhileConnecting(e);
			let t = this.activeQuery;
			if (!t) {
				this._handleErrorEvent(e);
				return;
			}
			this.activeQuery = null, t.handleError(e, this.connection);
		}
		_handleRowDescription(e) {
			this.activeQuery.handleRowDescription(e);
		}
		_handleDataRow(e) {
			this.activeQuery.handleDataRow(e);
		}
		_handlePortalSuspended(e) {
			this.activeQuery.handlePortalSuspended(this.connection);
		}
		_handleEmptyQuery(e) {
			this.activeQuery.handleEmptyQuery(this.connection);
		}
		_handleCommandComplete(e) {
			this.activeQuery.handleCommandComplete(e, this.connection);
		}
		_handleParseComplete(e) {
			this.activeQuery.name && (this.connection.parsedStatements[this.activeQuery.name] = this.activeQuery.text);
		}
		_handleCopyInResponse(e) {
			this.activeQuery.handleCopyInResponse(this.connection);
		}
		_handleCopyData(e) {
			this.activeQuery.handleCopyData(e, this.connection);
		}
		_handleNotification(e) {
			this.emit("notification", e);
		}
		_handleNotice(e) {
			this.emit("notice", e);
		}
		getStartupConf() {
			var e = this.connectionParameters, t = {
				user: e.user,
				database: e.database
			}, n = e.application_name || e.fallback_application_name;
			return n && (t.application_name = n), e.replication && (t.replication = "" + e.replication), e.statement_timeout && (t.statement_timeout = String(parseInt(e.statement_timeout, 10))), e.lock_timeout && (t.lock_timeout = String(parseInt(e.lock_timeout, 10))), e.idle_in_transaction_session_timeout && (t.idle_in_transaction_session_timeout = String(parseInt(e.idle_in_transaction_session_timeout, 10))), e.options && (t.options = e.options), t;
		}
		cancel(e, t) {
			if (e.activeQuery === t) {
				var n = this.connection;
				this.host && this.host.indexOf("/") === 0 ? n.connect(this.host + "/.s.PGSQL." + this.port) : n.connect(this.port, this.host), n.on("connect", function() {
					n.cancel(e.processID, e.secretKey);
				});
			} else e.queryQueue.indexOf(t) !== -1 && e.queryQueue.splice(e.queryQueue.indexOf(t), 1);
		}
		setTypeParser(e, t, n) {
			return this._types.setTypeParser(e, t, n);
		}
		getTypeParser(e, t) {
			return this._types.getTypeParser(e, t);
		}
		escapeIdentifier(e) {
			return "\"" + e.replace(/"/g, "\"\"") + "\"";
		}
		escapeLiteral(e) {
			for (var t = !1, n = "'", i = 0; i < e.length; i++) {
				var s = e[i];
				s === "'" ? n += s + s : s === "\\" ? (n += s + s, t = !0) : n += s;
			}
			return n += "'", t === !0 && (n = " E" + n), n;
		}
		_pulseQueryQueue() {
			if (this.readyForQuery === !0) if (this.activeQuery = this.queryQueue.shift(), this.activeQuery) {
				this.readyForQuery = !1, this.hasExecuted = !0;
				let e = this.activeQuery.submit(this.connection);
				e && y.nextTick(() => {
					this.activeQuery.handleError(e, this.connection), this.readyForQuery = !0, this._pulseQueryQueue();
				});
			} else this.hasExecuted && (this.activeQuery = null, this.emit("drain"));
		}
		query(e, t, n) {
			var i, s, o, u, c;
			if (e == null) throw new TypeError("Client was passed a null or undefined query");
			return typeof e.submit == "function" ? (o = e.query_timeout || this.connectionParameters.query_timeout, s = i = e, typeof t == "function" && (i.callback = i.callback || t)) : (o = this.connectionParameters.query_timeout, i = new oo(e, t, n), i.callback || (s = new this._Promise((l, f) => {
				i.callback = (m, g) => m ? f(m) : l(g);
			}))), o && (c = i.callback, u = setTimeout(() => {
				var l = /* @__PURE__ */ new Error("Query read timeout");
				y.nextTick(() => {
					i.handleError(l, this.connection);
				}), c(l), i.callback = () => {};
				var f = this.queryQueue.indexOf(i);
				f > -1 && this.queryQueue.splice(f, 1), this._pulseQueryQueue();
			}, o), i.callback = (l, f) => {
				clearTimeout(u), c(l, f);
			}), this.binary && !i.binary && (i.binary = !0), i._result && !i._result._types && (i._result._types = this._types), this._queryable ? this._ending ? (y.nextTick(() => {
				i.handleError(/* @__PURE__ */ new Error("Client was closed and is not queryable"), this.connection);
			}), s) : (this.queryQueue.push(i), this._pulseQueryQueue(), s) : (y.nextTick(() => {
				i.handleError(/* @__PURE__ */ new Error("Client has encountered a connection error and is not queryable"), this.connection);
			}), s);
		}
		ref() {
			this.connection.ref();
		}
		unref() {
			this.connection.unref();
		}
		end(e) {
			if (this._ending = !0, !this.connection._connecting) if (e) e();
			else return this._Promise.resolve();
			if (this.activeQuery || !this._queryable ? this.connection.stream.destroy() : this.connection.end(), e) this.connection.once("end", e);
			else return new this._Promise((t) => {
				this.connection.once("end", t);
			});
		}
	};
	a(_n, "Client");
	var Ut = _n;
	Ut.Query = oo;
	ao.exports = Ut;
});
var ho = T((Kp, fo) => {
	"use strict";
	h();
	var _l = ve().EventEmitter, co = a(function() {}, "NOOP"), lo = a((r, e) => {
		let t = r.findIndex(e);
		return t === -1 ? void 0 : r.splice(t, 1)[0];
	}, "removeWhere"), Pn = class Pn {
		constructor(e, t, n) {
			this.client = e, this.idleListener = t, this.timeoutId = n;
		}
	};
	a(Pn, "IdleItem");
	var Tn = Pn, Rn = class Rn {
		constructor(e) {
			this.callback = e;
		}
	};
	a(Rn, "PendingItem");
	var qe = Rn;
	function Tl() {
		throw new Error("Release called on client which has already been released to the pool.");
	}
	a(Tl, "throwOnDoubleRelease");
	function Dt(r, e) {
		if (e) return {
			callback: e,
			result: void 0
		};
		let t, n;
		return {
			callback: a(function(o, u) {
				o ? t(o) : n(u);
			}, "cb"),
			result: new r(function(o, u) {
				n = o, t = u;
			}).catch((o) => {
				throw Error.captureStackTrace(o), o;
			})
		};
	}
	a(Dt, "promisify");
	function Il(r, e) {
		return a(function t(n) {
			n.client = e, e.removeListener("error", t), e.on("error", () => {
				r.log("additional client error after disconnection due to error", n);
			}), r._remove(e), r.emit("error", n, e);
		}, "idleListener");
	}
	a(Il, "makeIdleListener");
	var Ln = class Ln extends _l {
		constructor(e, t) {
			super(), this.options = Object.assign({}, e), e != null && "password" in e && Object.defineProperty(this.options, "password", {
				configurable: !0,
				enumerable: !1,
				writable: !0,
				value: e.password
			}), e != null && e.ssl && e.ssl.key && Object.defineProperty(this.options.ssl, "key", { enumerable: !1 }), this.options.max = this.options.max || this.options.poolSize || 10, this.options.min = this.options.min || 0, this.options.maxUses = this.options.maxUses || 1 / 0, this.options.allowExitOnIdle = this.options.allowExitOnIdle || !1, this.options.maxLifetimeSeconds = this.options.maxLifetimeSeconds || 0, this.log = this.options.log || function() {}, this.Client = this.options.Client || t || ot().Client, this.Promise = this.options.Promise || b.Promise, typeof this.options.idleTimeoutMillis > "u" && (this.options.idleTimeoutMillis = 1e4), this._clients = [], this._idle = [], this._expired = /* @__PURE__ */ new WeakSet(), this._pendingQueue = [], this._endCallback = void 0, this.ending = !1, this.ended = !1;
		}
		_isFull() {
			return this._clients.length >= this.options.max;
		}
		_isAboveMin() {
			return this._clients.length > this.options.min;
		}
		_pulseQueue() {
			if (this.log("pulse queue"), this.ended) {
				this.log("pulse queue ended");
				return;
			}
			if (this.ending) {
				this.log("pulse queue on ending"), this._idle.length && this._idle.slice().map((t) => {
					this._remove(t.client);
				}), this._clients.length || (this.ended = !0, this._endCallback());
				return;
			}
			if (!this._pendingQueue.length) {
				this.log("no queued requests");
				return;
			}
			if (!this._idle.length && this._isFull()) return;
			let e = this._pendingQueue.shift();
			if (this._idle.length) {
				let t = this._idle.pop();
				clearTimeout(t.timeoutId);
				let n = t.client;
				n.ref && n.ref();
				let i = t.idleListener;
				return this._acquireClient(n, e, i, !1);
			}
			if (!this._isFull()) return this.newClient(e);
			throw new Error("unexpected condition");
		}
		_remove(e) {
			let t = lo(this._idle, (n) => n.client === e);
			t !== void 0 && clearTimeout(t.timeoutId), this._clients = this._clients.filter((n) => n !== e), e.end(), this.emit("remove", e);
		}
		connect(e) {
			if (this.ending) {
				let i = /* @__PURE__ */ new Error("Cannot use a pool after calling end on the pool");
				return e ? e(i) : this.Promise.reject(i);
			}
			let t = Dt(this.Promise, e), n = t.result;
			if (this._isFull() || this._idle.length) {
				if (this._idle.length && y.nextTick(() => this._pulseQueue()), !this.options.connectionTimeoutMillis) return this._pendingQueue.push(new qe(t.callback)), n;
				let i = a((u, c, l) => {
					clearTimeout(o), t.callback(u, c, l);
				}, "queueCallback"), s = new qe(i), o = setTimeout(() => {
					lo(this._pendingQueue, (u) => u.callback === i), s.timedOut = !0, t.callback(/* @__PURE__ */ new Error("timeout exceeded when trying to connect"));
				}, this.options.connectionTimeoutMillis);
				return o.unref && o.unref(), this._pendingQueue.push(s), n;
			}
			return this.newClient(new qe(t.callback)), n;
		}
		newClient(e) {
			let t = new this.Client(this.options);
			this._clients.push(t);
			let n = Il(this, t);
			this.log("checking client timeout");
			let i, s = !1;
			this.options.connectionTimeoutMillis && (i = setTimeout(() => {
				this.log("ending client due to timeout"), s = !0, t.connection ? t.connection.stream.destroy() : t.end();
			}, this.options.connectionTimeoutMillis)), this.log("connecting new client"), t.connect((o) => {
				if (i && clearTimeout(i), t.on("error", n), o) this.log("client failed to connect", o), this._clients = this._clients.filter((u) => u !== t), s && (o = new Error("Connection terminated due to connection timeout", { cause: o })), this._pulseQueue(), e.timedOut || e.callback(o, void 0, co);
				else {
					if (this.log("new client connected"), this.options.maxLifetimeSeconds !== 0) {
						let u = setTimeout(() => {
							this.log("ending client due to expired lifetime"), this._expired.add(t), this._idle.findIndex((l) => l.client === t) !== -1 && this._acquireClient(t, new qe((l, f, m) => m()), n, !1);
						}, this.options.maxLifetimeSeconds * 1e3);
						u.unref(), t.once("end", () => clearTimeout(u));
					}
					return this._acquireClient(t, e, n, !0);
				}
			});
		}
		_acquireClient(e, t, n, i) {
			i && this.emit("connect", e), this.emit("acquire", e), e.release = this._releaseOnce(e, n), e.removeListener("error", n), t.timedOut ? i && this.options.verify ? this.options.verify(e, e.release) : e.release() : i && this.options.verify ? this.options.verify(e, (s) => {
				if (s) return e.release(s), t.callback(s, void 0, co);
				t.callback(void 0, e, e.release);
			}) : t.callback(void 0, e, e.release);
		}
		_releaseOnce(e, t) {
			let n = !1;
			return (i) => {
				n && Tl(), n = !0, this._release(e, t, i);
			};
		}
		_release(e, t, n) {
			if (e.on("error", t), e._poolUseCount = (e._poolUseCount || 0) + 1, this.emit("release", n, e), n || this.ending || !e._queryable || e._ending || e._poolUseCount >= this.options.maxUses) {
				e._poolUseCount >= this.options.maxUses && this.log("remove expended client"), this._remove(e), this._pulseQueue();
				return;
			}
			if (this._expired.has(e)) {
				this.log("remove expired client"), this._expired.delete(e), this._remove(e), this._pulseQueue();
				return;
			}
			let s;
			this.options.idleTimeoutMillis && this._isAboveMin() && (s = setTimeout(() => {
				this.log("remove idle client"), this._remove(e);
			}, this.options.idleTimeoutMillis), this.options.allowExitOnIdle && s.unref()), this.options.allowExitOnIdle && e.unref(), this._idle.push(new Tn(e, t, s)), this._pulseQueue();
		}
		query(e, t, n) {
			if (typeof e == "function") {
				let s = Dt(this.Promise, e);
				return x(function() {
					return s.callback(/* @__PURE__ */ new Error("Passing a function as the first parameter to pool.query is not supported"));
				}), s.result;
			}
			typeof t == "function" && (n = t, t = void 0);
			let i = Dt(this.Promise, n);
			return n = i.callback, this.connect((s, o) => {
				if (s) return n(s);
				let u = !1, c = a((l) => {
					u || (u = !0, o.release(l), n(l));
				}, "onError");
				o.once("error", c), this.log("dispatching query");
				try {
					o.query(e, t, (l, f) => {
						if (this.log("query dispatched"), o.removeListener("error", c), !u) return u = !0, o.release(l), l ? n(l) : n(void 0, f);
					});
				} catch (l) {
					return o.release(l), n(l);
				}
			}), i.result;
		}
		end(e) {
			if (this.log("ending"), this.ending) {
				let n = /* @__PURE__ */ new Error("Called end on pool more than once");
				return e ? e(n) : this.Promise.reject(n);
			}
			this.ending = !0;
			let t = Dt(this.Promise, e);
			return this._endCallback = t.callback, this._pulseQueue(), t.result;
		}
		get waitingCount() {
			return this._pendingQueue.length;
		}
		get idleCount() {
			return this._idle.length;
		}
		get expiredCount() {
			return this._clients.reduce((e, t) => e + (this._expired.has(t) ? 1 : 0), 0);
		}
		get totalCount() {
			return this._clients.length;
		}
	};
	a(Ln, "Pool");
	fo.exports = Ln;
});
var po = {};
se(po, { default: () => Pl });
var Pl, yo = K(() => {
	"use strict";
	h();
	Pl = {};
});
var mo = T((Zp, Rl) => {
	Rl.exports = {
		name: "pg",
		version: "8.8.0",
		description: "PostgreSQL client - pure javascript & libpq with the same API",
		keywords: [
			"database",
			"libpq",
			"pg",
			"postgre",
			"postgres",
			"postgresql",
			"rdbms"
		],
		homepage: "https://github.com/brianc/node-postgres",
		repository: {
			type: "git",
			url: "git://github.com/brianc/node-postgres.git",
			directory: "packages/pg"
		},
		author: "Brian Carlson <brian.m.carlson@gmail.com>",
		main: "./lib",
		dependencies: {
			"buffer-writer": "2.0.0",
			"packet-reader": "1.0.0",
			"pg-connection-string": "^2.5.0",
			"pg-pool": "^3.5.2",
			"pg-protocol": "^1.5.0",
			"pg-types": "^2.1.0",
			pgpass: "1.x"
		},
		devDependencies: {
			async: "2.6.4",
			bluebird: "3.5.2",
			co: "4.6.0",
			"pg-copy-streams": "0.3.0"
		},
		peerDependencies: { "pg-native": ">=3.0.1" },
		peerDependenciesMeta: { "pg-native": { optional: !0 } },
		scripts: { test: "make test-all" },
		files: ["lib", "SPONSORS.md"],
		license: "MIT",
		engines: { node: ">= 8.0.0" },
		gitHead: "c99fb2c127ddf8d712500db2c7b9a5491a178655"
	};
});
var bo = T((Jp, wo) => {
	"use strict";
	h();
	var go = ve().EventEmitter, Ll = (it(), O(nt)), Bn = rt(), Ne = wo.exports = function(r, e, t) {
		go.call(this), r = Bn.normalizeQueryConfig(r, e, t), this.text = r.text, this.values = r.values, this.name = r.name, this.callback = r.callback, this.state = "new", this._arrayMode = r.rowMode === "array", this._emitRowEvents = !1, this.on("newListener", function(n) {
			n === "row" && (this._emitRowEvents = !0);
		}.bind(this));
	};
	Ll.inherits(Ne, go);
	var Bl = {
		sqlState: "code",
		statementPosition: "position",
		messagePrimary: "message",
		context: "where",
		schemaName: "schema",
		tableName: "table",
		columnName: "column",
		dataTypeName: "dataType",
		constraintName: "constraint",
		sourceFile: "file",
		sourceLine: "line",
		sourceFunction: "routine"
	};
	Ne.prototype.handleError = function(r) {
		var e = this.native.pq.resultErrorFields();
		if (e) for (var t in e) {
			var n = Bl[t] || t;
			r[n] = e[t];
		}
		this.callback ? this.callback(r) : this.emit("error", r), this.state = "error";
	};
	Ne.prototype.then = function(r, e) {
		return this._getPromise().then(r, e);
	};
	Ne.prototype.catch = function(r) {
		return this._getPromise().catch(r);
	};
	Ne.prototype._getPromise = function() {
		return this._promise ? this._promise : (this._promise = new Promise(function(r, e) {
			this._once("end", r), this._once("error", e);
		}.bind(this)), this._promise);
	};
	Ne.prototype.submit = function(r) {
		this.state = "running";
		var e = this;
		this.native = r.native, r.native.arrayMode = this._arrayMode;
		var t = a(function(s, o, u) {
			if (r.native.arrayMode = !1, x(function() {
				e.emit("_done");
			}), s) return e.handleError(s);
			e._emitRowEvents && (u.length > 1 ? o.forEach((c, l) => {
				c.forEach((f) => {
					e.emit("row", f, u[l]);
				});
			}) : o.forEach(function(c) {
				e.emit("row", c, u);
			})), e.state = "end", e.emit("end", u), e.callback && e.callback(null, u);
		}, "after");
		if (y.domain && (t = y.domain.bind(t)), this.name) {
			this.name.length > 63 && (console.error("Warning! Postgres only supports 63 characters for query names."), console.error("You supplied %s (%s)", this.name, this.name.length), console.error("This can cause conflicts and silent errors executing queries"));
			var n = (this.values || []).map(Bn.prepareValue);
			if (r.namedQueries[this.name]) {
				if (this.text && r.namedQueries[this.name] !== this.text) {
					let s = /* @__PURE__ */ new Error(`Prepa\
red statements must be unique - '${this.name}' was used for a different statement`);
					return t(s);
				}
				return r.native.execute(this.name, n, t);
			}
			return r.native.prepare(this.name, this.text, n.length, function(s) {
				return s ? t(s) : (r.namedQueries[e.name] = e.text, e.native.execute(e.name, n, t));
			});
		} else if (this.values) {
			if (!Array.isArray(this.values)) return t(/* @__PURE__ */ new Error("Query values must be an array"));
			var i = this.values.map(Bn.prepareValue);
			r.native.query(this.text, i, t);
		} else r.native.query(this.text, t);
	};
});
var Eo = T((rd, So) => {
	"use strict";
	h();
	var Fl = (yo(), O(po)), Ml = _t();
	mo();
	var xo = ve().EventEmitter, kl = (it(), O(nt)), Ol = Lt(), vo = bo(), Y = So.exports = function(r) {
		xo.call(this), r = r || {}, this._Promise = r.Promise || b.Promise, this._types = new Ml(r.types), this.native = new Fl({ types: this._types }), this._queryQueue = [], this._ending = !1, this._connecting = !1, this._connected = !1, this._queryable = !0;
		var e = this.connectionParameters = new Ol(r);
		this.user = e.user, Object.defineProperty(this, "password", {
			configurable: !0,
			enumerable: !1,
			writable: !0,
			value: e.password
		}), this.database = e.database, this.host = e.host, this.port = e.port, this.namedQueries = {};
	};
	Y.Query = vo;
	kl.inherits(Y, xo);
	Y.prototype._errorAllQueries = function(r) {
		let e = a((t) => {
			y.nextTick(() => {
				t.native = this.native, t.handleError(r);
			});
		}, "enqueueError");
		this._hasActiveQuery() && (e(this._activeQuery), this._activeQuery = null), this._queryQueue.forEach(e), this._queryQueue.length = 0;
	};
	Y.prototype._connect = function(r) {
		var e = this;
		if (this._connecting) {
			y.nextTick(() => r(/* @__PURE__ */ new Error("Client has already been connected. You cannot reuse a client.")));
			return;
		}
		this._connecting = !0, this.connectionParameters.getLibpqConnectionString(function(t, n) {
			if (t) return r(t);
			e.native.connect(n, function(i) {
				if (i) return e.native.end(), r(i);
				e._connected = !0, e.native.on("error", function(s) {
					e._queryable = !1, e._errorAllQueries(s), e.emit("error", s);
				}), e.native.on("notification", function(s) {
					e.emit("notification", {
						channel: s.relname,
						payload: s.extra
					});
				}), e.emit("connect"), e._pulseQueryQueue(!0), r();
			});
		});
	};
	Y.prototype.connect = function(r) {
		if (r) {
			this._connect(r);
			return;
		}
		return new this._Promise((e, t) => {
			this._connect((n) => {
				n ? t(n) : e();
			});
		});
	};
	Y.prototype.query = function(r, e, t) {
		var n, i, s, o, u;
		if (r == null) throw new TypeError("Client was passed a null or undefined query");
		if (typeof r.submit == "function") s = r.query_timeout || this.connectionParameters.query_timeout, i = n = r, typeof e == "function" && (r.callback = e);
		else if (s = this.connectionParameters.query_timeout, n = new vo(r, e, t), !n.callback) {
			let c, l;
			i = new this._Promise((f, m) => {
				c = f, l = m;
			}), n.callback = (f, m) => f ? l(f) : c(m);
		}
		return s && (u = n.callback, o = setTimeout(() => {
			var c = /* @__PURE__ */ new Error("Query read timeout");
			y.nextTick(() => {
				n.handleError(c, this.connection);
			}), u(c), n.callback = () => {};
			var l = this._queryQueue.indexOf(n);
			l > -1 && this._queryQueue.splice(l, 1), this._pulseQueryQueue();
		}, s), n.callback = (c, l) => {
			clearTimeout(o), u(c, l);
		}), this._queryable ? this._ending ? (n.native = this.native, y.nextTick(() => {
			n.handleError(/* @__PURE__ */ new Error("Client was closed and is not queryable"));
		}), i) : (this._queryQueue.push(n), this._pulseQueryQueue(), i) : (n.native = this.native, y.nextTick(() => {
			n.handleError(/* @__PURE__ */ new Error("Client has encountered a connection error and is not queryable"));
		}), i);
	};
	Y.prototype.end = function(r) {
		var e = this;
		this._ending = !0, this._connected || this.once("connect", this.end.bind(this, r));
		var t;
		return r || (t = new this._Promise(function(n, i) {
			r = a((s) => s ? i(s) : n(), "cb");
		})), this.native.end(function() {
			e._errorAllQueries(/* @__PURE__ */ new Error("Connection terminated")), y.nextTick(() => {
				e.emit("end"), r && r();
			});
		}), t;
	};
	Y.prototype._hasActiveQuery = function() {
		return this._activeQuery && this._activeQuery.state !== "error" && this._activeQuery.state !== "end";
	};
	Y.prototype._pulseQueryQueue = function(r) {
		if (this._connected && !this._hasActiveQuery()) {
			var e = this._queryQueue.shift();
			if (!e) {
				r || this.emit("drain");
				return;
			}
			this._activeQuery = e, e.submit(this);
			var t = this;
			e.once("_done", function() {
				t._pulseQueryQueue();
			});
		}
	};
	Y.prototype.cancel = function(r) {
		this._activeQuery === r ? this.native.cancel(function() {}) : this._queryQueue.indexOf(r) !== -1 && this._queryQueue.splice(this._queryQueue.indexOf(r), 1);
	};
	Y.prototype.ref = function() {};
	Y.prototype.unref = function() {};
	Y.prototype.setTypeParser = function(r, e, t) {
		return this._types.setTypeParser(r, e, t);
	};
	Y.prototype.getTypeParser = function(r, e) {
		return this._types.getTypeParser(r, e);
	};
});
var Fn = T((sd, Ao) => {
	"use strict";
	h();
	Ao.exports = Eo();
});
var ot = T((ad, at) => {
	"use strict";
	h();
	var Ul = uo(), Dl = tt(), Ql = An(), ql = ho(), { DatabaseError: Nl } = vn(), Wl = a((r) => {
		var e = class extends ql {
			constructor(n) {
				super(n, r);
			}
		};
		return a(e, "BoundPool"), e;
	}, "poolFactory"), Mn = a(function(r) {
		this.defaults = Dl, this.Client = r, this.Query = this.Client.Query, this.Pool = Wl(this.Client), this._pools = [], this.Connection = Ql, this.types = Je(), this.DatabaseError = Nl;
	}, "PG");
	typeof y.env.NODE_PG_FORCE_NATIVE < "u" ? at.exports = new Mn(Fn()) : (at.exports = new Mn(Ul), Object.defineProperty(at.exports, "native", {
		configurable: !0,
		enumerable: !1,
		get() {
			var r = null;
			try {
				r = new Mn(Fn());
			} catch (e) {
				if (e.code !== "MODULE_NOT_FOUND") throw e;
			}
			return Object.defineProperty(at.exports, "native", { value: r }), r;
		}
	}));
});
h();
h();
h();
var da = Object.defineProperty, ya = Object.defineProperties, ma = Object.getOwnPropertyDescriptors, oi = Object.getOwnPropertySymbols, ga = Object.prototype.hasOwnProperty, wa = Object.prototype.propertyIsEnumerable, ai = a((r, e, t) => e in r ? da(r, e, {
	enumerable: !0,
	configurable: !0,
	writable: !0,
	value: t
}) : r[e] = t, "__defNormalProp"), ba = a((r, e) => {
	for (var t in e || (e = {})) ga.call(e, t) && ai(r, t, e[t]);
	if (oi) for (var t of oi(e)) wa.call(e, t) && ai(r, t, e[t]);
	return r;
}, "__spreadValues"), xa = a((r, e) => ya(r, ma(e)), "__spreadProps"), va = 1008e3, ui = new Uint8Array(new Uint16Array([258]).buffer)[0] === 2, Sa = new TextDecoder(), Yt = new TextEncoder(), pt = Yt.encode("0123456789abcdef"), dt = Yt.encode("0123456789ABCDEF");
var ci = Yt.encode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/").slice();
ci[62] = 45;
ci[63] = 95;
var He, yt;
function Aa(r, { alphabet: e, scratchArr: t } = {}) {
	if (!He) if (He = /* @__PURE__ */ new Uint16Array(256), yt = /* @__PURE__ */ new Uint16Array(256), ui) for (let S = 0; S < 256; S++) He[S] = pt[S & 15] << 8 | pt[S >>> 4], yt[S] = dt[S & 15] << 8 | dt[S >>> 4];
	else for (let S = 0; S < 256; S++) He[S] = pt[S & 15] | pt[S >>> 4] << 8, yt[S] = dt[S & 15] | dt[S >>> 4] << 8;
	r.byteOffset % 4 !== 0 && (r = new Uint8Array(r));
	let n = r.length, i = n >>> 1, s = n >>> 2, o = t || new Uint16Array(n), u = new Uint32Array(r.buffer, r.byteOffset, s), c = new Uint32Array(o.buffer, o.byteOffset, i), l = e === "upper" ? yt : He, f = 0, m = 0, g;
	if (ui) for (; f < s;) g = u[f++], c[m++] = l[g >>> 8 & 255] << 16 | l[g & 255], c[m++] = l[g >>> 24] << 16 | l[g >>> 16 & 255];
	else for (; f < s;) g = u[f++], c[m++] = l[g >>> 24] << 16 | l[g >>> 16 & 255], c[m++] = l[g >>> 8 & 255] << 16 | l[g & 255];
	for (f <<= 2; f < n;) o[f] = l[r[f++]];
	return Sa.decode(o.subarray(0, n));
}
a(Aa, "_toHex");
function Ca(r, e = {}) {
	let t = "", n = r.length, i = va >>> 1, s = Math.ceil(n / i), o = new Uint16Array(s > 1 ? i : n), u = xa(ba({}, e), { scratchArr: o });
	for (let c = 0; c < s; c++) {
		let l = c * i, f = l + i;
		t += Aa(r.subarray(l, f), u);
	}
	return t;
}
a(Ca, "_toHexChunked");
function li(r, e = {}) {
	return e.alphabet !== "upper" && typeof r.toHex == "function" ? r.toHex() : Ca(r, e);
}
a(li, "toHex");
h();
h();
var Zt = class Zt {
	constructor(e, t, n) {
		E(this, "execute", e);
		E(this, "queryData", t);
		E(this, "opts", n);
	}
	then(e, t) {
		return this.execute(this.queryData, this.opts).then(e, t);
	}
	catch(e) {
		return this.execute(this.queryData, this.opts).catch(e);
	}
	finally(e) {
		return this.execute(this.queryData, this.opts).finally(e);
	}
};
a(Zt, "NeonQueryPromise");
var xe = Zt;
var mt = class mt {
	constructor(e, t) {
		E(this, "strings", e);
		E(this, "values", t);
	}
	toParameterizedQuery(e = {
		query: "",
		params: []
	}) {
		let { strings: t, values: n } = this;
		for (let i = 0, s = t.length; i < s; i++) if (e.query += t[i], i < n.length) {
			let o = n[i];
			if (o instanceof $e) e.query += o.sql;
			else if (o instanceof xe) if (o.queryData instanceof mt) o.queryData.toParameterizedQuery(e);
			else {
				if (o.queryData.params?.length) throw new Error("This query is not composable");
				e.query += o.queryData.query;
			}
			else {
				let { params: u } = e;
				u.push(o), e.query += "$" + u.length, (o instanceof d || ArrayBuffer.isView(o)) && (e.query += "::bytea");
			}
		}
		return e;
	}
};
a(mt, "SqlTemplate");
var je = mt, Jt = class Jt {
	constructor(e) {
		E(this, "sql", e);
	}
};
a(Jt, "UnsafeRawSql");
var $e = Jt;
h();
function gt() {
	typeof window < "u" && typeof document < "u" && typeof console < "u" && typeof console.warn == "function" && console.warn(`          
        ************************************************************
        *                                                          *
        *  WARNING: Running SQL directly from the browser can have *
        *  security implications. Even if your database is         *
        *  protected by Row-Level Security (RLS), use it at your   *
        *  own risk. This approach is great for fast prototyping,  *
        *  but ensure proper safeguards are in place to prevent    *
        *  misuse or execution of expensive SQL queries by your    *
        *  end users.                                              *
        *                                                          *
        *  If you've assessed the risks, suppress this message     *
        *  using the disableWarningInBrowsers configuration        *
        *  parameter.                                              *
        *                                                          *
        ************************************************************`);
}
a(gt, "warnIfBrowser");
h();
h();
var wt = class wt extends Error {
	constructor(t) {
		super(t);
		E(this, "name", "NeonDbError");
		E(this, "severity");
		E(this, "code");
		E(this, "detail");
		E(this, "hint");
		E(this, "position");
		E(this, "internalPosition");
		E(this, "internalQuery");
		E(this, "where");
		E(this, "schema");
		E(this, "table");
		E(this, "column");
		E(this, "dataType");
		E(this, "constraint");
		E(this, "file");
		E(this, "line");
		E(this, "routine");
		E(this, "sourceError");
		"captureStackTrace" in Error && typeof Error.captureStackTrace == "function" && Error.captureStackTrace(this, wt);
	}
};
a(wt, "NeonDbError");
var N = wt, fi = [
	"severity",
	"code",
	"detail",
	"hint",
	"position",
	"internalPosition",
	"internalQuery",
	"where",
	"schema",
	"table",
	"column",
	"dataType",
	"constraint",
	"file",
	"line",
	"routine"
];
function hi(r, e) {
	let t, n;
	try {
		t = new URL(r).protocol, n = new URL("http:" + r.slice(t.length));
	} catch {
		throw new N(`Database connection string provided to neon() is not a valid URL (connection string: ${r})`);
	}
	let { username: i, hostname: s, pathname: o } = n;
	if (t !== "postgres:" && t !== "postgresql:" || e && (!i || !s || s === "-" || !o || o === "/")) throw new N("Wrong URL scheme or missing user, host or database in connection parameters");
	return n;
}
a(hi, "URLFromPgConnectionString");
function _a(r) {
	return "postgresql:" + r.href.slice(r.protocol.length);
}
a(_a, "pgConnectionStringFromURL");
var Ta = [
	"connectionString",
	"user",
	"username",
	"password",
	"host",
	"hostname",
	"port",
	"database"
], Ia = {
	database: "pathname",
	user: "username",
	host: "hostname"
};
function pi(...r) {
	let e = {};
	for (let t of r) e = t.connectionString !== void 0 ? t : {
		...e,
		...t
	};
	return e;
}
a(pi, "mergeConnectionParams");
async function di(r = "postgresql://-", e = {}, t = {}) {
	if (e.connectionString !== void 0 && (r = e.connectionString), typeof r == "function" && (r = await r()), typeof r != "string") throw new N("Connection string must be a string or a function resolving to one");
	if (e.user !== void 0 && e.username !== void 0) throw new N("Please specify one only of user and username");
	if (e.host !== void 0 && e.hostname !== void 0) throw new N("Please specify one only of host and hostname");
	let n = hi(r, !1);
	await Promise.all(Ta.map(async (u) => {
		if (u === "connectionString") return;
		let c = e[u];
		if (typeof c == "function" && (c = await c()), c === void 0) return;
		if (typeof c != "string" && !(u === "port" && typeof c == "number")) throw new N(`Connection parameter "${u}\
" must be a string${u === "port" ? " or a number" : ""} or a function resolving to one`);
		let l = Ia[u] ?? u;
		n[l] = c;
	}));
	let { searchParams: i } = n;
	for (let u in t) i.has(u) || i.append(u, t[u]);
	let s = _a(n);
	return {
		resolvedConnectionString: s,
		resolvedURL: hi(s, !0)
	};
}
a(di, "resolveConnectionParams");
Ge();
h();
var vt = "pkg:npm/%40neondatabase/serverless@1.2.2";
var ps = we(_t()), ds = we(rt());
var cs = "transaction() expects an array of queries, or a function returning an array of queries";
function Wu(r) {
	return r instanceof d ? "\\x" + li(r) : r;
}
a(Wu, "encodeBuffersAsBytea");
function ls(r) {
	return typeof r != "string" ? r : String.prototype.toWellFormed ? r.toWellFormed() : r.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDBFF]|[\uDC00-\uDFFF]/g, (e) => e.length === 2 ? e : "�");
}
a(ls, "stringToWellFormed");
function fs(r) {
	let { query: e, params: t } = r instanceof je ? r.toParameterizedQuery() : r;
	return {
		query: ls(e),
		params: t.map((n) => Wu(ls((0, ds.prepareValue)(n))))
	};
}
a(fs, "prepareQuery");
function ys(r, e = {}) {
	typeof r != "string" && (e = r ?? {}, r = void 0);
	let { arrayMode: t, fullResults: n, fetchOptions: i, isolationLevel: s, readOnly: o, deferrable: u, authToken: c, disableWarningInBrowsers: l } = e;
	function f(g, ...w) {
		if (!(Array.isArray(g) && Array.isArray(g.raw) && Array.isArray(w))) throw new Error("This function can now be called only as a tagged-template function: sql`SELECT ${value}`, not sql(\"SELECT $1\", [value], options). For a conventional function call with value placeholders ($1, $2, etc.), use sql.query(\"SELECT $1\", [value], options).");
		return new xe(m, new je(g, w));
	}
	a(f, "templateFn"), f.query = (g, w, S) => new xe(m, {
		query: g,
		params: w ?? []
	}, S), f.unsafe = (g) => new $e(g), f.transaction = async (g, w) => {
		if (typeof g == "function" && (g = g(f)), !Array.isArray(g)) throw new Error(cs);
		g.forEach((Q) => {
			if (!(Q instanceof xe)) throw new Error(cs);
		});
		return m(g.map((Q) => Q.queryData), g.map((Q) => Q.opts ?? {}), w);
	};
	async function m(g, w, S) {
		let { fetchEndpoint: k, fetchFunction: Q } = de, he = Array.isArray(g) ? { queries: g.map((G) => fs(G)) } : fs(g), I = i ?? {}, C = t ?? !1, re = n ?? !1, ne = s, j = o, oe = u;
		S !== void 0 && (S.fetchOptions !== void 0 && (I = {
			...I,
			...S.fetchOptions
		}), S.arrayMode !== void 0 && (C = S.arrayMode), S.fullResults !== void 0 && (re = S.fullResults), S.isolationLevel !== void 0 && (ne = S.isolationLevel), S.readOnly !== void 0 && (j = S.readOnly), S.deferrable !== void 0 && (oe = S.deferrable)), w !== void 0 && !Array.isArray(w) && w.fetchOptions !== void 0 && (I = {
			...I,
			...w.fetchOptions
		});
		let ae = c;
		!Array.isArray(w) && w?.authToken !== void 0 && (ae = w.authToken);
		let me = pi(e, S ?? {}, Array.isArray(w) || !w ? {} : w), { resolvedConnectionString: R, resolvedURL: $ } = await di(r, me, { application_name: vt }), Ee = typeof k == "function" ? k($.hostname, $.port, { jwtAuth: ae !== void 0 }) : k, ue = {
			"Neon-Connection-String": R,
			"Neon-Raw-Text-Output": "true",
			"Neon-Array-Mode": "true"
		}, Te = await Hu(ae);
		Te && (ue.Authorization = `Bearer ${Te}`), Array.isArray(g) && (ne !== void 0 && (ue["Neon-Batch-Isolation-Level"] = ne), j !== void 0 && (ue["Neon-Batch-Read-Only"] = String(j)), oe !== void 0 && (ue["Neon-Batch-Deferrable"] = String(oe))), l || de.disableWarningInBrowsers || gt();
		let ce;
		try {
			ce = await (Q ?? fetch)(Ee, {
				method: "POST",
				body: JSON.stringify(he),
				headers: ue,
				...I
			});
		} catch (G) {
			let q = new N(`Error connecting to database: ${G}`);
			throw q.sourceError = G, q;
		}
		if (ce.ok) {
			let G = await ce.json();
			if (Array.isArray(g)) {
				let q = G.results;
				if (!Array.isArray(q)) throw new N("Neon internal error: unexpected result format");
				return q.map((ge, J) => {
					let ie = w[J] ?? {};
					return hs(ge, {
						arrayMode: ie.arrayMode ?? C,
						fullResults: ie.fullResults ?? re,
						types: ie.types
					});
				});
			} else {
				let q = w ?? {};
				return hs(G, {
					arrayMode: q.arrayMode ?? C,
					fullResults: q.fullResults ?? re,
					types: q.types
				});
			}
		} else {
			let { status: G } = ce;
			if (G === 400) {
				let q = await ce.json(), ge = new N(q.message);
				for (let J of fi) ge[J] = q[J] ?? void 0;
				throw ge;
			} else throw new N(`Server error (HTTP status ${G}): ${await ce.text()}`);
		}
	}
	return a(m, "execute"), f;
}
a(ys, "neon");
function hs(r, { arrayMode: e, fullResults: t, types: n }) {
	let i = new ps.default(n), s = r.fields.map((c) => c.name), o = r.fields.map((c) => i.getTypeParser(c.dataTypeID)), u = e === !0 ? r.rows.map((c) => c.map((l, f) => l === null ? null : o[f](l))) : r.rows.map((c) => Object.fromEntries(c.map((l, f) => [s[f], l === null ? null : o[f](l)])));
	return t ? (r.viaNeonFetch = !0, r.rowAsArray = e, r.rows = u, r._parsers = o, r._types = i, r) : u;
}
a(hs, "processQueryResult");
async function Hu(r) {
	if (typeof r == "string") return r;
	if (typeof r == "function") try {
		return await Promise.resolve(r());
	} catch (e) {
		let t = new N("Error getting auth token.");
		throw e instanceof Error && (t = new N(`Error getting auth token: ${e.message}`)), t;
	}
}
a(Hu, "getAuthToken");
h();
h();
var _o = we(ot());
h();
var Co = we(ot());
var kn = class kn extends Co.Client {
	constructor(t) {
		let n = typeof t == "string" ? { connectionString: t } : {
			...t,
			...t && "password" in t ? { password: t.password } : {}
		};
		super({
			fallback_application_name: vt,
			...n
		});
		E(this, "config", t);
	}
	get neonConfig() {
		return this.connection.stream;
	}
	connect(t) {
		let { neonConfig: n } = this;
		n.forceDisablePgSSL && (this.ssl = this.connection.ssl = !1), this.ssl && n.useSecureWebSocket && console.warn("SSL is enabled for both Postgres (e.g. ?sslmode=require in the connection string + forceDisablePgSSL = false) and the WebSocket tunnel (useSecureWebSocket = true). Double encryption will increase latency and CPU usage. It may be appropriate to disable SSL in the Postgres connection parameters or set forceDisablePgSSL = true.");
		let i = typeof this.config != "string" && this.config?.host !== void 0 || typeof this.config != "string" && this.config?.connectionString !== void 0 || y.env.PGHOST !== void 0, s = y.env.USER ?? y.env.USERNAME;
		if (!i && this.host === "localhost" && this.user === s && this.database === s && this.password === null) throw new Error(`No datab\
ase host or connection string was set, and key parameters have default values (host: localhost, user\
: ${s}, db: ${s}, password: null). Is an environment variable missing? Alternatively, if you intende\
d to connect with these parameters, please set the host to 'localhost' explicitly.`);
		let o = super.connect(t), u = n.pipelineTLS && this.ssl, c = n.pipelineConnect === "password";
		if (!u && !n.pipelineConnect) return o;
		let l = this.connection;
		if (u && l.on("connect", () => l.stream.emit("data", "S")), c) {
			l.removeAllListeners("authenticationCleartextPassword"), l.removeAllListeners("readyForQuery"), l.once("readyForQuery", () => l.on("readyForQuery", this._handleReadyForQuery.bind(this)));
			let f = this.password, m = Promise.resolve(typeof f == "function" ? f() : f), g = this.ssl ? "sslconnect" : "connect";
			l.on(g, () => {
				this.neonConfig.disableWarningInBrowsers || gt(), m.then((w) => {
					this.password = w, this._handleAuthCleartextPassword(), this._handleReadyForQuery();
				}).catch((w) => l.emit("error", w));
			});
		}
		return o;
	}
	async _handleAuthSASLContinue(t) {
		if (typeof crypto > "u" || crypto.subtle === void 0 || crypto.subtle.importKey === void 0) throw new Error("Cannot use SASL auth when `crypto.subtle` is not defined");
		let n = crypto.subtle, i = this.saslSession, s = this.password, o = t.data;
		if (i.message !== "SASLInitialResponse" || typeof s != "string" || typeof o != "string") throw new Error("SASL: protocol error");
		let u = Object.fromEntries(o.split(",").map((J) => {
			if (!/^.=/.test(J)) throw new Error("SASL: Invalid attribute pair entry");
			return [J[0], J.substring(2)];
		})), c = u.r, l = u.s, f = u.i;
		if (!c || !/^[!-+--~]+$/.test(c)) throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: nonce missing/unprintable");
		if (!l || !/^(?:[a-zA-Z0-9+/]{4})*(?:[a-zA-Z0-9+/]{2}==|[a-zA-Z0-9+/]{3}=)?$/.test(l)) throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: salt missing/not base64");
		if (!f || !/^[1-9][0-9]*$/.test(f)) throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: missing/invalid iteration count");
		if (!c.startsWith(i.clientNonce)) throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: server nonce does not start with client nonce");
		if (c.length === i.clientNonce.length) throw new Error("SASL: SCRAM-SERVER-FIRST-MESSAGE: server nonce is too short");
		let m = parseInt(f, 10), g = d.from(l, "base64"), w = new TextEncoder(), S = w.encode(s), k = await n.importKey("raw", S, {
			name: "HMAC",
			hash: { name: "SHA-256" }
		}, !1, ["sign"]), Q = new Uint8Array(await n.sign("HMAC", k, d.concat([g, d.from([
			0,
			0,
			0,
			1
		])]))), he = Q;
		for (var I = 0; I < m - 1; I++) Q = new Uint8Array(await n.sign("HMAC", k, Q)), he = d.from(he.map((J, ie) => he[ie] ^ Q[ie]));
		let C = he, re = await n.importKey("raw", C, {
			name: "HMAC",
			hash: { name: "SHA-256" }
		}, !1, ["sign"]), ne = new Uint8Array(await n.sign("HMAC", re, w.encode("Client Key"))), j = await n.digest("SHA-256", ne), oe = "n=*,r=" + i.clientNonce, ae = "r=" + c + ",s=" + l + ",i=" + m, me = "c=biws,r=" + c, R = oe + "," + ae + "," + me, $ = await n.importKey("raw", j, {
			name: "HMAC",
			hash: { name: "SHA-256" }
		}, !1, ["sign"]);
		var Ee = new Uint8Array(await n.sign("HMAC", $, w.encode(R))), Te = d.from(ne.map((J, ie) => ne[ie] ^ Ee[ie])).toString("base64");
		let ce = await n.importKey("raw", C, {
			name: "HMAC",
			hash: { name: "SHA-256" }
		}, !1, ["sign"]), G = await n.sign("HMAC", ce, w.encode("Server Key")), q = await n.importKey("raw", G, {
			name: "HMAC",
			hash: { name: "SHA-256" }
		}, !1, ["sign"]);
		var ge = d.from(await n.sign("HMAC", q, w.encode(R)));
		i.message = "SASLResponse", i.serverSignature = ge.toString("base64"), i.response = me + ",p=" + Te, this.connection.sendSCRAMClientFinalMessage(this.saslSession.response);
	}
};
a(kn, "NeonClient");
var ut = kn;
Ge();
var To = we(Lt());
var Hl = [
	"options",
	"application_name",
	"fallback_application_name",
	"replication",
	"statement_timeout",
	"lock_timeout",
	"idle_in_transaction_session_timeout",
	"query_timeout"
];
a(class Un extends _o.Pool {
	constructor() {
		super(...arguments);
		E(this, "Client", ut);
		E(this, "hasFetchUnsupportedListeners", !1);
		E(this, "addListener", this.on);
	}
	on(t, n) {
		return t !== "error" && (this.hasFetchUnsupportedListeners = !0), super.on(t, n);
	}
	query(t, n, i) {
		if (!de.poolQueryViaFetch || this.hasFetchUnsupportedListeners || typeof t == "function") return super.query(t, n, i);
		let s;
		try {
			s = new To.default(this.options);
		} catch {
			return super.query(t, n, i);
		}
		if (Hl.some((c) => s[c])) return super.query(t, n, i);
		typeof n == "function" && (i = n, n = void 0);
		let o = a(async () => {
			let c = encodeURIComponent, l = encodeURI;
			return ys(`postgresql://${c(s.user)}@${c(s.host)}/${l(s.database)}`, {
				password: s.password ?? void 0,
				fullResults: !0,
				arrayMode: t.rowMode === "array"
			}).query(typeof t == "string" ? t : t.text, n ?? t.values ?? [], { types: t.types ?? this.options?.types });
		}, "queryViaFetch"), u = new this.Promise((c) => c(o()));
		if (i) {
			u.then((c) => i(void 0, c), (c) => i(c));
			return;
		}
		return u;
	}
}, "NeonPool");
Ge();
var ct = we(ot());
h();
var Io = we(Ir());
function jl(r) {
	return Object.entries(r).reduce((t, [n, i]) => (i != null && (t[n] = i), t), Object.create(null));
}
a(jl, "toConnectionOptions");
function $l(r) {
	return Object.entries(r).reduce((t, [n, i]) => {
		if (n === "ssl") {
			let s = i;
			typeof s == "boolean" && (t[n] = s), typeof s == "object" && (t[n] = jl(s));
		} else if (i != null) if (n === "port") {
			if (i !== "") {
				let s = parseInt(i, 10);
				if (isNaN(s)) throw new Error(`Invalid ${n}: ${i}`);
				t[n] = s;
			}
		} else t[n] = i;
		return t;
	}, Object.create(null));
}
a($l, "toClientConfig");
function Gl(r) {
	return $l((0, Io.parse)(r));
}
a(Gl, "parseIntoClientConfig");
ct.DatabaseError;
ct.defaults;
ct.escapeIdentifier;
ct.escapeLiteral;
ct.types;
/*! Bundled license information:

ieee754/index.js:
(*! ieee754. BSD-3-Clause License. Feross Aboukhadijeh <https://feross.org/opensource> *)

buffer/index.js:
(*!
* The buffer module from node.js, for the browser.
*
* @author   Feross Aboukhadijeh <https://feross.org>
* @license  MIT
*)
*/
// node_modules/jose/dist/webapi/lib/buffer_utils.js
var encoder = new TextEncoder(), decoder = new TextDecoder(), strictDecoder = new TextDecoder("utf-8", { fatal: !0 });
function concat(...buffers) {
	const size = buffers.reduce((acc, { length }) => acc + length, 0), buf = new Uint8Array(size);
	let i = 0;
	for (const buffer of buffers) buf.set(buffer, i), i += buffer.length;
	return buf;
}
var NON_ASCII = /[^\x00-\x7f]/;
function encode(string) {
	if (typeof string == "string" && string.length >= 128) {
		if (NON_ASCII.test(string)) throw new TypeError("non-ASCII string encountered in encode()");
		return encoder.encode(string);
	}
	const bytes = new Uint8Array(string.length);
	for (let i = 0; i < string.length; i++) {
		const code = string.charCodeAt(i);
		if (code > 127) throw new TypeError("non-ASCII string encountered in encode()");
		bytes[i] = code;
	}
	return bytes;
}
function decodeBase64(encoded, url = !1) {
	if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded, { alphabet: url ? "base64url" : "base64" });
	if (url) {
		if (encoded.includes("+") || encoded.includes("/")) throw new TypeError("Invalid base64url");
		encoded = encoded.replace(/-/g, "+").replace(/_/g, "/");
	}
	const binary = atob(encoded), bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
	return bytes;
}
// node_modules/jose/dist/webapi/util/errors.js
var JOSEError = class extends Error {
	static code = "ERR_JOSE_GENERIC";
	code = "ERR_JOSE_GENERIC";
	constructor(message, options) {
		super(message, options), this.name = this.constructor.name, Error.captureStackTrace?.(this, this.constructor);
	}
};
var JWTClaimValidationFailed = class extends JOSEError {
	static code = "ERR_JWT_CLAIM_VALIDATION_FAILED";
	code = "ERR_JWT_CLAIM_VALIDATION_FAILED";
	claim;
	reason;
	payload;
	constructor(message, payload, claim = "unspecified", reason = "unspecified") {
		super(message, { cause: {
			claim,
			reason,
			payload
		} }), this.claim = claim, this.reason = reason, this.payload = payload;
	}
};
var JWTExpired = class extends JOSEError {
	static code = "ERR_JWT_EXPIRED";
	code = "ERR_JWT_EXPIRED";
	claim;
	reason;
	payload;
	constructor(message, payload, claim = "unspecified", reason = "unspecified") {
		super(message, { cause: {
			claim,
			reason,
			payload
		} }), this.claim = claim, this.reason = reason, this.payload = payload;
	}
};
var JOSEAlgNotAllowed = class extends JOSEError {
	static code = "ERR_JOSE_ALG_NOT_ALLOWED";
	code = "ERR_JOSE_ALG_NOT_ALLOWED";
};
var JOSENotSupported = class extends JOSEError {
	static code = "ERR_JOSE_NOT_SUPPORTED";
	code = "ERR_JOSE_NOT_SUPPORTED";
};
var JWSInvalid = class extends JOSEError {
	static code = "ERR_JWS_INVALID";
	code = "ERR_JWS_INVALID";
};
var JWTInvalid = class extends JOSEError {
	static code = "ERR_JWT_INVALID";
	code = "ERR_JWT_INVALID";
};
var JWKSInvalid = class extends JOSEError {
	static code = "ERR_JWKS_INVALID";
	code = "ERR_JWKS_INVALID";
};
var JWKSNoMatchingKey = class extends JOSEError {
	static code = "ERR_JWKS_NO_MATCHING_KEY";
	code = "ERR_JWKS_NO_MATCHING_KEY";
	constructor(message = "no applicable key found in the JSON Web Key Set", options) {
		super(message, options);
	}
};
var JWKSMultipleMatchingKeys = class extends JOSEError {
	[Symbol.asyncIterator] = async function* () {};
	static code = "ERR_JWKS_MULTIPLE_MATCHING_KEYS";
	code = "ERR_JWKS_MULTIPLE_MATCHING_KEYS";
	constructor(message = "multiple matching keys found in the JSON Web Key Set", options) {
		super(message, options);
	}
};
var JWKSTimeout = class extends JOSEError {
	static code = "ERR_JWKS_TIMEOUT";
	code = "ERR_JWKS_TIMEOUT";
	constructor(message = "request timed out", options) {
		super(message, options);
	}
};
var JWSSignatureVerificationFailed = class extends JOSEError {
	static code = "ERR_JWS_SIGNATURE_VERIFICATION_FAILED";
	code = "ERR_JWS_SIGNATURE_VERIFICATION_FAILED";
	constructor(message = "signature verification failed", options) {
		super(message, options);
	}
};
// node_modules/jose/dist/webapi/util/base64url.js
var invalid = "The input to be decoded is not correctly encoded.";
function decode(input) {
	try {
		return decodeBase64(typeof input == "string" ? input : decoder.decode(input), !0);
	} catch (cause) {
		throw new TypeError(invalid, { cause });
	}
}
// node_modules/jose/dist/webapi/lib/validate.js
function isObject(input) {
	if (typeof input != "object" || input === null || Object.prototype.toString.call(input) !== "[object Object]") return !1;
	const prototype = Object.getPrototypeOf(input);
	return prototype === null || Object.getPrototypeOf(prototype) === null;
}
function isJwkSet(input) {
	return isObject(input) && Array.isArray(input.keys) && Array.from(input.keys).every(isObject);
}
function isDisjoint(...headers) {
	const parameters = /* @__PURE__ */ new Set();
	for (const header of headers) if (header) for (const parameter of Object.keys(header)) {
		if (parameters.has(parameter)) return !1;
		parameters.add(parameter);
	}
	return !0;
}
function decodeBase64url(value, label, ErrorClass) {
	try {
		return decode(value);
	} catch (cause) {
		throw new ErrorClass(`Failed to base64url decode the ${label}`, { cause });
	}
}
function encodeAsciiMember(value, label, ErrorClass) {
	try {
		return encode(value);
	} catch (cause) {
		throw new ErrorClass(`The ${label} is not a valid base64url string`, { cause });
	}
}
function parseJoseHeader(encodedProtectedHeader, ErrorClass, message) {
	let parsed;
	try {
		parsed = JSON.parse(strictDecoder.decode(decode(encodedProtectedHeader)));
	} catch (cause) {
		throw new ErrorClass(message, { cause });
	}
	if (!isObject(parsed)) throw new ErrorClass(message);
	return parsed;
}
var JWS_RECOGNIZED = {
	__proto__: null,
	b64: !0
};
function validateAlgorithms(option, algorithms) {
	if (algorithms !== void 0 && (!Array.isArray(algorithms) || algorithms.some((s) => typeof s != "string"))) throw new TypeError(`"${option}" option must be an array of strings`);
	return algorithms === void 0 ? void 0 : new Set(algorithms);
}
function validateCrit(Err, recognizedDefault, recognizedOption, protectedHeader, joseHeader) {
	if (joseHeader.crit !== void 0 && protectedHeader?.crit === void 0) throw new Err("\"crit\" (Critical) Header Parameter MUST be integrity protected");
	if (!protectedHeader || protectedHeader.crit === void 0) return [];
	if (!Array.isArray(protectedHeader.crit) || protectedHeader.crit.length === 0 || protectedHeader.crit.some((input) => typeof input != "string" || input.length === 0)) throw new Err("\"crit\" (Critical) Header Parameter MUST be an array of non-empty strings when present");
	const recognized = recognizedOption === void 0 ? recognizedDefault : {
		__proto__: null,
		...recognizedOption,
		...recognizedDefault
	};
	for (const parameter of protectedHeader.crit) {
		if (!(parameter in recognized)) throw new JOSENotSupported(`Extension Header Parameter "${parameter}" is not recognized`);
		if (!Object.hasOwn(joseHeader, parameter) || joseHeader[parameter] === void 0) throw new Err(`Extension Header Parameter "${parameter}" is missing`);
		if (recognized[parameter] && (!Object.hasOwn(protectedHeader, parameter) || protectedHeader[parameter] === void 0)) throw new Err(`Extension Header Parameter "${parameter}" MUST be integrity protected`);
	}
	return protectedHeader.crit;
}
function validateB64(protectedHeader, extensions) {
	if (extensions.includes("b64")) {
		const b64 = protectedHeader.b64;
		if (typeof b64 != "boolean") throw new JWSInvalid("The \"b64\" (base64url-encode payload) Header Parameter must be a boolean");
		return b64;
	}
	return !0;
}
// node_modules/jose/dist/webapi/lib/key.js
var tag = (key) => key[Symbol.toStringTag], jwkMatchesOp = (entry, key, usage) => {
	const { alg } = entry;
	if (key.use !== void 0) {
		const expected = usage === "sign" || usage === "verify" ? "sig" : "enc";
		if (key.use !== expected) throw new TypeError(`Invalid key for this operation, its "use" must be "${expected}" when present`);
	}
	if (key.kty === "AKP" && key.alg === void 0) throw new TypeError("missing \"alg\" (Algorithm) Parameter value");
	if (key.alg !== void 0 && key.alg !== alg) throw new TypeError(`Invalid key for this operation, its "alg" must be "${alg}" when present`);
	if (Array.isArray(key.key_ops)) {
		const expectedKeyOp = usage === "encrypt" || usage === "decrypt" ? entry.ops?.[usage === "encrypt" ? 0 : 1] : usage;
		if (expectedKeyOp && !key.key_ops.includes(expectedKeyOp)) throw new TypeError(`Invalid key for this operation, its "key_ops" must include "${expectedKeyOp}" when present`);
	}
};
async function prepareKey(entry, key, usage) {
	const { alg, secret } = entry, requiresPrivateKey = usage === "decrypt" || usage === "sign";
	if (secret && key instanceof Uint8Array) return key;
	let normalized, keyObject;
	if (isObject(key)) {
		if (normalized = normalizeJwk(key), typeof normalized.kty != "string") throw invalidKeyType(alg, key, secret);
		if (!(secret ? normalized.kty === "oct" && typeof normalized.k == "string" : normalized.kty !== "oct" && (requiresPrivateKey ? normalized.kty === "AKP" && typeof normalized.priv == "string" || typeof normalized.d == "string" : normalized.d === void 0 && normalized.priv === void 0))) throw new TypeError(secret ? "JSON Web Key for symmetric algorithms must have JWK \"kty\" (Key Type) equal to \"oct\" and the JWK \"k\" (Key Value) present" : `JSON Web Key for this operation must be a ${requiresPrivateKey ? "private" : "public"} JWK`);
		if (jwkMatchesOp(entry, normalized, usage), normalized.kty === "oct") return decode(normalized.k);
		if (!Object.isFrozen(key)) {
			const { key_ops } = key;
			Array.isArray(key_ops) && Object.freeze(key_ops), Object.freeze(key);
		}
	} else {
		if (!isKeyLike(key)) throw invalidKeyType(alg, key, secret);
		const expectedType = secret ? "secret" : requiresPrivateKey ? "private" : "public";
		if (key.type !== expectedType && (secret || [
			"secret",
			"public",
			"private"
		].includes(key.type))) throw new TypeError(`${tag(key)} instances must be of type "${expectedType}" for the ${alg} algorithm`);
		if (isCryptoKey(key)) return key;
		if (keyObject = key, keyObject.type === "secret") return keyObject.export();
	}
	cache ||= /* @__PURE__ */ new WeakMap();
	const cacheKey = key;
	let cached = cache.get(cacheKey);
	if (cached?.[alg]) return cached[alg];
	if (cached || cache.set(cacheKey, cached = {}), keyObject && typeof keyObject.toCryptoKey == "function") {
		const isPublic = keyObject.type === "public", crv = nist[keyObject.asymmetricKeyDetails?.namedCurve], params = entry.resolve?.({
			crv,
			asymmetricKeyType: keyObject.asymmetricKeyType
		}) ?? entry.subtle;
		return cached[alg] = keyObject.toCryptoKey(params, isPublic, entry.usages[isPublic ? 0 : 1]);
	}
	return normalized ??= keyObject.export({ format: "jwk" }), normalized.alg = alg, cached[alg] = await jwkToKey(entry, normalized);
}
var cache;
var nist = {
	__proto__: null,
	prime256v1: "P-256",
	secp384r1: "P-384",
	secp521r1: "P-521"
};
var isCryptoKey = (key) => {
	if (key?.[Symbol.toStringTag] === "CryptoKey") return !0;
	try {
		return key instanceof CryptoKey;
	} catch {
		return !1;
	}
}, isKeyObject = (key) => key?.[Symbol.toStringTag] === "KeyObject", isKeyLike = (key) => isCryptoKey(key) || isKeyObject(key);
function message(msg, actual, ...types) {
	if (types.length > 2) {
		const last = types.pop();
		msg += `one of type ${types.join(", ")}, or ${last}.`;
	} else types.length === 2 ? msg += `one of type ${types[0]} or ${types[1]}.` : msg += `of type ${types[0]}.`;
	return actual == null ? msg += ` Received ${actual}` : typeof actual == "function" && actual.name ? msg += ` Received function ${actual.name}` : typeof actual == "object" && actual != null && actual.constructor?.name && (msg += ` Received an instance of ${actual.constructor.name}`), msg;
}
function invalidKeyType(alg, actual, secret) {
	const types = [
		"CryptoKey",
		"KeyObject",
		"JSON Web Key"
	];
	return secret && types.push("Uint8Array"), new TypeError(message(`Key for the ${alg} algorithm must be `, actual, ...types));
}
var unusable = (name, prop = "algorithm.name") => /* @__PURE__ */ new TypeError(`CryptoKey does not support this operation, its ${prop} must be ${name}`);
function checkUsage(key, usage) {
	if (usage && !key.usages.includes(usage)) throw new TypeError(`CryptoKey does not support this operation, its usages must include ${usage}.`);
}
function checkModulusLength(alg, key) {
	const { modulusLength } = key.algorithm;
	if (typeof modulusLength != "number" || modulusLength < 2048) throw new TypeError(`${alg} requires key modulusLength to be 2048 bits or larger`);
}
function checkCryptoKey(key, expected, usage) {
	const algorithm = key.algorithm;
	if (algorithm.name !== expected.name) throw unusable(expected.name);
	if (expected.hash && algorithm.hash?.name !== expected.hash) throw unusable(expected.hash, "algorithm.hash");
	if (expected.namedCurve && algorithm.namedCurve !== expected.namedCurve) throw unusable(expected.namedCurve, "algorithm.namedCurve");
	if (expected.length !== void 0 && algorithm.length !== expected.length) throw unusable(expected.length, "algorithm.length");
	checkUsage(key, usage);
}
function snapshotJwk(jwk) {
	return {
		__proto__: null,
		...jwk
	};
}
function normalizeJwk(jwk) {
	const normalized = snapshotJwk(jwk);
	if (normalized.ext !== void 0 && typeof normalized.ext != "boolean") throw new TypeError("\"ext\" (Extractable) Parameter must be a boolean");
	if (normalized.key_ops !== void 0) {
		const value = normalized.key_ops, keyOps = Array.isArray(value) ? [...value] : void 0;
		if (!keyOps || keyOps.some((operation) => typeof operation != "string") || new Set(keyOps).size !== keyOps.length) throw new TypeError("\"key_ops\" (Key Operations) Parameter must be an array of unique strings");
		normalized.key_ops = keyOps;
	}
	return normalized;
}
async function jwkToKey(entry, jwk, extractable) {
	if (!entry.kty.includes(jwk.kty)) throw new JOSENotSupported("Invalid or unsupported JWK \"alg\" (Algorithm) Parameter value");
	const algorithm = entry.resolve?.({
		kty: jwk.kty,
		crv: jwk.crv
	}) ?? entry.subtle, isPrivate = !!(jwk.d || jwk.priv), keyData = {
		...jwk,
		ext: extractable ?? jwk.ext
	};
	return keyData.kty !== "AKP" && delete keyData.alg, delete keyData.use, crypto.subtle.importKey("jwk", keyData, algorithm, keyData.ext ?? !isPrivate, jwk.key_ops ?? entry.usages[isPrivate ? 1 : 0]);
}
async function rawKey(key, expected, usage, extractable = !1) {
	return key instanceof Uint8Array && (key = await crypto.subtle.importKey("raw", key, expected, extractable, [usage])), checkCryptoKey(key, expected, usage), key;
}
// node_modules/jose/dist/webapi/lib/key_descriptor.js
function table(entries) {
	const out = { __proto__: null };
	for (const alg in entries) out[alg] = {
		...entries[alg],
		alg
	};
	return out;
}
// node_modules/jose/dist/webapi/lib/jws_algorithms.js
var sig = [["verify"], ["sign"]];
function hmac(bits) {
	const subtle = {
		name: "HMAC",
		hash: `SHA-${bits}`
	};
	return {
		kty: ["oct"],
		secret: !0,
		subtle,
		signing: subtle,
		usages: sig
	};
}
function rsa(bits, saltLength) {
	const subtle = {
		name: saltLength ? "RSA-PSS" : "RSASSA-PKCS1-v1_5",
		hash: `SHA-${bits}`
	};
	return {
		kty: ["RSA"],
		subtle,
		signing: saltLength ? {
			...subtle,
			saltLength
		} : subtle,
		usages: sig,
		minRsaBits: 2048
	};
}
function ecdsa(crv, bits) {
	return {
		kty: ["EC"],
		crv,
		rawKeyFormats: ["raw"],
		subtle: {
			name: "ECDSA",
			namedCurve: crv
		},
		signing: {
			name: "ECDSA",
			hash: `SHA-${bits}`
		},
		usages: sig
	};
}
function eddsa() {
	const subtle = { name: "Ed25519" };
	return {
		kty: ["OKP"],
		crv: "Ed25519",
		rawKeyFormats: ["raw"],
		subtle,
		signing: subtle,
		usages: sig
	};
}
function mldsa(parameterSet) {
	const subtle = { name: `ML-DSA-${parameterSet}` };
	return {
		kty: ["AKP"],
		rawKeyFormats: ["raw-public", "raw-seed"],
		subtle,
		signing: subtle,
		usages: sig
	};
}
var JWS = table({
	HS256: hmac(256),
	HS384: hmac(384),
	HS512: hmac(512),
	RS256: rsa(256),
	RS384: rsa(384),
	RS512: rsa(512),
	PS256: rsa(256, 32),
	PS384: rsa(384, 48),
	PS512: rsa(512, 64),
	ES256: ecdsa("P-256", 256),
	ES384: ecdsa("P-384", 384),
	ES512: ecdsa("P-521", 512),
	EdDSA: eddsa(),
	Ed25519: eddsa(),
	"ML-DSA-44": mldsa(44),
	"ML-DSA-65": mldsa(65),
	"ML-DSA-87": mldsa(87)
});
function jwsAlgorithm(alg) {
	const entry = typeof alg == "string" ? JWS[alg] : void 0;
	if (!entry) throw new JOSENotSupported(`alg ${alg} is not supported either by JOSE or your javascript runtime`);
	return entry;
}
// node_modules/jose/dist/webapi/lib/jws_verify.js
function prepareVerify(options) {
	return [options && validateAlgorithms("algorithms", options.algorithms), options?.crit];
}
function parseProtectedHeader(encodedProtectedHeader) {
	return encodedProtectedHeader === void 0 ? {} : parseJoseHeader(encodedProtectedHeader, JWSInvalid, "JWS Protected Header is invalid");
}
function encodeCompactUnencodedPayload(payload) {
	try {
		return encode(payload);
	} catch (cause) {
		throw new JWSInvalid("JWS Compact Serialization payload must use only ASCII characters", { cause });
	}
}
async function verifySignature(jws, shared, key, encodeUnencodedPayload, parsedProtected) {
	const { protected: encodedProtectedHeader, header, payload: inputPayload } = jws, protectedHeader = parsedProtected ?? parseProtectedHeader(encodedProtectedHeader);
	if (!isDisjoint(protectedHeader, header)) throw new JWSInvalid("JWS Protected and JWS Unprotected Header Parameter names must be disjoint");
	const joseHeader = {
		...protectedHeader,
		...header
	}, b64 = validateB64(protectedHeader, validateCrit(JWSInvalid, JWS_RECOGNIZED, shared[1], protectedHeader, joseHeader)), { alg } = joseHeader;
	if (typeof alg != "string" || !alg) throw new JWSInvalid("JWS \"alg\" (Algorithm) Header Parameter missing or invalid");
	if (shared[0] && !shared[0].has(alg)) throw new JOSEAlgNotAllowed("\"alg\" (Algorithm) Header Parameter value not allowed");
	if (b64) {
		if (typeof inputPayload != "string") throw new JWSInvalid("JWS Payload must be a string");
	} else if (typeof inputPayload != "string" && !(inputPayload instanceof Uint8Array)) throw new JWSInvalid("JWS Payload must be a string or an Uint8Array instance");
	const signingPayload = b64 || typeof inputPayload != "string" ? inputPayload : encodeUnencodedPayload(inputPayload);
	let resolvedKey = !1;
	typeof key == "function" && (key = await key(structuredClone(protectedHeader), structuredClone(jws)), resolvedKey = !0);
	const entry = jwsAlgorithm(alg), signingInput = concat(encodedProtectedHeader !== void 0 ? encode(encodedProtectedHeader) : /* @__PURE__ */ new Uint8Array(), encode("."), typeof signingPayload == "string" ? shared[2] ??= encodeAsciiMember(signingPayload, "payload", JWSInvalid) : signingPayload), signature = decodeBase64url(jws.signature, "signature", JWSInvalid), verificationKey = await prepareKey(entry, key, "verify"), cryptoKey = await rawKey(verificationKey, entry.subtle, "verify");
	entry.minRsaBits && checkModulusLength(entry.alg, cryptoKey);
	let verified = !1;
	try {
		verified = await crypto.subtle.verify(entry.signing, cryptoKey, signature, signingInput);
	} catch (cause) {
		throw new JWSSignatureVerificationFailed(void 0, { cause });
	}
	if (!verified) throw new JWSSignatureVerificationFailed();
	const result = { payload: typeof signingPayload == "string" ? decodeBase64url(signingPayload, "payload", JWSInvalid) : signingPayload };
	return encodedProtectedHeader !== void 0 && (result.protectedHeader = protectedHeader), header !== void 0 && (result.unprotectedHeader = header), resolvedKey ? [{
		...result,
		key: verificationKey
	}, b64] : [result, b64];
}
async function verifyCompact(jws, shared, key) {
	if (jws instanceof Uint8Array && (jws = decoder.decode(jws)), typeof jws != "string") throw new JWSInvalid("Compact JWS must be a string or Uint8Array");
	const { 0: protectedHeader, 1: payload, 2: signature, length } = jws.split(".");
	if (length !== 3) throw new JWSInvalid("Invalid Compact JWS");
	return verifySignature({
		payload,
		protected: protectedHeader,
		signature
	}, shared, key, encodeCompactUnencodedPayload);
}
// node_modules/jose/dist/webapi/lib/jwt_claims_set.js
var epoch = (date) => Math.floor(date.getTime() / 1e3), multipliers = {
	s: 1,
	m: 60,
	h: 3600,
	d: 86400,
	w: 604800,
	y: 31557600
}, REGEX = /^(\+|\-)? ?(\d+|\d+\.\d+) ?(seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)(?: (ago|from now))?$/i, checkFailed = "check_failed";
function invalidDuration() {
	throw new TypeError("Invalid time period format");
}
function secs(str) {
	typeof str != "string" && invalidDuration();
	const matched = REGEX.exec(str);
	(!matched || matched[4] && matched[1]) && invalidDuration();
	const value = parseFloat(matched[2]), durationSeconds = Math.round(value * multipliers[matched[3][0].toLowerCase()]);
	return Number.isFinite(durationSeconds) || invalidDuration(), matched[1] === "-" || matched[4]?.toLowerCase() === "ago" ? -durationSeconds : durationSeconds;
}
function validateInput(label, input) {
	if (!Number.isFinite(input)) throw new TypeError(`Invalid ${label} input`);
	return input;
}
var normalizeTyp = (value) => {
	const normalized = value.toLowerCase();
	return value.includes("/") ? normalized : `application/${normalized}`;
}, checkAudiencePresence = (audPayload, audOption) => {
	if (typeof audOption == "string") audOption = [audOption];
	else if (!Array.isArray(audOption)) return !1;
	return typeof audPayload == "string" ? audOption.includes(audPayload) : Array.isArray(audPayload) ? audOption.some((aud) => typeof aud == "string" && audPayload.includes(aud)) : !1;
};
function validateNumericDate(claimsSet, claim, required = !1) {
	const value = claimsSet[claim];
	if (!(value === void 0 && !required)) {
		if (typeof value != "number") throw new JWTClaimValidationFailed(`"${claim}" claim must be a number`, claimsSet, claim, "invalid");
		return value;
	}
}
function unexpectedClaim(claimsSet, claim) {
	throw new JWTClaimValidationFailed(`unexpected "${claim}" claim value`, claimsSet, claim, checkFailed);
}
function validateClaimsSet(protectedHeader, claimsSetBytes, options = {}) {
	let claimsSet;
	try {
		claimsSet = JSON.parse(strictDecoder.decode(claimsSetBytes));
	} catch (cause) {
		throw new JWTInvalid("JWT Claims Set must be a top-level JSON object", { cause });
	}
	if (!isObject(claimsSet)) throw new JWTInvalid("JWT Claims Set must be a top-level JSON object");
	const { typ } = options;
	if (typ !== void 0 && (typeof protectedHeader.typ != "string" || normalizeTyp(protectedHeader.typ) !== normalizeTyp(typ))) throw new JWTClaimValidationFailed("unexpected \"typ\" JWT header value", claimsSet, "typ", checkFailed);
	const { requiredClaims = [], issuer, subject, audience, maxTokenAge } = options, presenceCheck = [...requiredClaims];
	maxTokenAge !== void 0 && presenceCheck.push("iat"), audience !== void 0 && presenceCheck.push("aud"), subject !== void 0 && presenceCheck.push("sub"), issuer !== void 0 && presenceCheck.push("iss");
	for (const claim of new Set(presenceCheck.reverse())) if (!Object.hasOwn(claimsSet, claim)) throw new JWTClaimValidationFailed(`missing required "${claim}" claim`, claimsSet, claim, "missing");
	issuer !== void 0 && !(Array.isArray(issuer) ? issuer : [issuer]).includes(claimsSet.iss) && unexpectedClaim(claimsSet, "iss"), subject !== void 0 && claimsSet.sub !== subject && unexpectedClaim(claimsSet, "sub"), audience !== void 0 && !checkAudiencePresence(claimsSet.aud, audience) && unexpectedClaim(claimsSet, "aud");
	const { clockTolerance } = options;
	let tolerance = 0;
	if (typeof clockTolerance == "string") tolerance = secs(clockTolerance);
	else if (clockTolerance !== void 0) {
		if (typeof clockTolerance != "number") throw new TypeError("Invalid clockTolerance option type");
		tolerance = clockTolerance;
	}
	if (validateInput("clockTolerance option", tolerance), tolerance < 0) throw new TypeError("Invalid clockTolerance option input");
	const { currentDate } = options, now = validateInput("currentDate option", epoch(currentDate === void 0 ? /* @__PURE__ */ new Date() : currentDate)), iat = validateNumericDate(claimsSet, "iat", maxTokenAge !== void 0), nbf = validateNumericDate(claimsSet, "nbf");
	if (nbf !== void 0 && nbf > now + tolerance) throw new JWTClaimValidationFailed("\"nbf\" claim timestamp check failed", claimsSet, "nbf", checkFailed);
	const exp = validateNumericDate(claimsSet, "exp");
	if (exp !== void 0 && exp <= now - tolerance) throw new JWTExpired("\"exp\" claim timestamp check failed", claimsSet, "exp", checkFailed);
	if (maxTokenAge !== void 0) {
		const age = now - iat, max = validateInput("maxTokenAge option", typeof maxTokenAge == "number" ? maxTokenAge : secs(maxTokenAge));
		if (max < 0) throw new TypeError("Invalid maxTokenAge option input");
		if (age - tolerance > max) throw new JWTExpired("\"iat\" claim timestamp check failed (too far in the past)", claimsSet, "iat", checkFailed);
		if (age < -tolerance) throw new JWTClaimValidationFailed("\"iat\" claim timestamp check failed (it should be in the past)", claimsSet, "iat", checkFailed);
	}
	return claimsSet;
}
// node_modules/jose/dist/webapi/jwt/verify.js
async function jwtVerify(jwt, key, options) {
	const [verified, b64] = await verifyCompact(jwt, prepareVerify(options), key);
	if (!b64) throw new JWTInvalid("JWTs MUST NOT use unencoded payload");
	const payload = validateClaimsSet(verified.protectedHeader, verified.payload, options);
	return {
		...verified,
		payload
	};
}
// node_modules/jose/dist/webapi/jwks/local.js
function isUsableJWK(jwk, entry, alg, kid) {
	const { kty, key_ops: keyOps, ext, kid: jwkKid, alg: jwkAlg, use, crv } = jwk;
	return (ext === void 0 || typeof ext == "boolean") && (keyOps === void 0 || Array.isArray(keyOps) && keyOps.every((operation, index) => typeof operation == "string" && keyOps.indexOf(operation) === index) && keyOps.includes("verify")) && entry.kty.includes(kty) && (kid === void 0 || typeof kid == "string" && kid === jwkKid) && (jwkAlg === void 0 ? kty !== "AKP" : alg === jwkAlg) && (use === void 0 || use === "sig") && (!entry.crv || crv === entry.crv);
}
async function importWithAlgCache(cache, jwk, entry) {
	const cached = cache.get(jwk) || cache.set(jwk, {}).get(jwk), { alg } = entry;
	if (cached[alg] === void 0) {
		const pending = jwkToKey(entry, jwk, !0).then((key) => {
			if (key.type !== "public") throw new JWKSInvalid("JSON Web Key Set members must be public keys");
			return cached[alg] = key, key;
		}).catch((error) => {
			throw cached[alg] === pending && delete cached[alg], error;
		});
		cached[alg] = pending;
	}
	return cached[alg];
}
function createLocalJWKSet(jwks) {
	let snapshot;
	try {
		snapshot = structuredClone(jwks);
	} catch (cause) {
		throw new JWKSInvalid("JSON Web Key Set malformed", { cause });
	}
	if (!isJwkSet(snapshot)) throw new JWKSInvalid("JSON Web Key Set malformed");
	const metadata = snapshot.keys.map((jwk) => {
		const normalized = snapshotJwk(jwk);
		return Array.isArray(normalized.key_ops) && (normalized.key_ops = [...normalized.key_ops]), normalized;
	}), cached = /* @__PURE__ */ new WeakMap();
	return Object.defineProperty(async (protectedHeader, token) => {
		const { alg, kid } = {
			...protectedHeader,
			...token?.header
		}, entry = typeof alg == "string" ? JWS[alg] : void 0;
		if (!entry || entry.secret) throw new JOSENotSupported("Unsupported \"alg\" value for a JSON Web Key Set");
		const candidates = snapshot.keys.filter((_, index) => isUsableJWK(metadata[index], entry, alg, kid)), { 0: jwk, length } = candidates;
		if (!length) throw new JWKSNoMatchingKey();
		if (length !== 1) {
			const error = new JWKSMultipleMatchingKeys();
			throw error[Symbol.asyncIterator] = async function* () {
				for (const jwk2 of candidates) try {
					yield await importWithAlgCache(cached, jwk2, entry);
				} catch {}
			}, error;
		}
		return importWithAlgCache(cached, jwk, entry);
	}, "jwks", { value: () => structuredClone(snapshot) });
}
// node_modules/jose/dist/webapi/jwks/remote.js
function isCloudflareWorkers() {
	return typeof WebSocketPair < "u" || typeof navigator < "u" && navigator.userAgent === "Cloudflare-Workers" || typeof EdgeRuntime < "u" && EdgeRuntime === "vercel";
}
var USER_AGENT;
(typeof navigator > "u" || !navigator.userAgent?.startsWith?.("Mozilla/5.0 ")) && (USER_AGENT = "jose/v6.3.1");
var customFetch = /* @__PURE__ */ Symbol();
async function fetchJwks(url, headers, signal, fetchImpl = fetch) {
	const response = await fetchImpl(url, {
		method: "GET",
		signal,
		redirect: "manual",
		headers
	}).catch((err) => {
		throw err.name === "TimeoutError" ? new JWKSTimeout(void 0, { cause: err }) : err;
	});
	if (response.status !== 200) throw new JOSEError("Expected 200 OK from the JSON Web Key Set HTTP response");
	try {
		return await response.json();
	} catch (cause) {
		throw signal.aborted ? new JWKSTimeout(void 0, { cause }) : new JOSEError("Failed to parse the JSON Web Key Set HTTP response as JSON", { cause });
	}
}
var jwksCache = /* @__PURE__ */ Symbol();
function isFreshFor(timestamp, duration) {
	return Number.isFinite(timestamp) && Date.now() < timestamp + duration;
}
function validateDuration(value, fallback, option) {
	if (Number.isNaN(value)) throw new TypeError(`"${option}" option must not be NaN`);
	if (typeof value == "number" && value < 0) throw new TypeError(`"${option}" option must not be negative`);
	return typeof value == "number" ? value : fallback;
}
function createRemoteJWKSet(url, options) {
	if (!(url instanceof URL)) throw new TypeError("url must be an instance of URL");
	const href = new URL(url.href).href, opts = options ?? {}, timeoutOption = opts.timeoutDuration;
	if (typeof timeoutOption == "number" && (!Number.isInteger(timeoutOption) || timeoutOption < 0)) throw new TypeError("\"timeoutDuration\" option must be a non-negative integer");
	const timeoutDuration = typeof timeoutOption == "number" ? timeoutOption : 5e3, cooldownDuration = validateDuration(opts.cooldownDuration, 3e4, "cooldownDuration"), cacheMaxAge = validateDuration(opts.cacheMaxAge, 6e5, "cacheMaxAge"), headers = new Headers(opts.headers);
	USER_AGENT && !headers.has("User-Agent") && headers.set("User-Agent", USER_AGENT), headers.has("accept") || headers.set("accept", "application/json, application/jwk-set+json");
	const fetchImpl = opts[customFetch], cache = opts[jwksCache];
	let jwksTimestamp, pendingFetch, reloadSequence = 0, appliedSequence = 0, local;
	if (cache && typeof cache == "object") {
		const { uat, jwks } = cache;
		isFreshFor(uat, cacheMaxAge) && isJwkSet(jwks) && (jwksTimestamp = uat, local = createLocalJWKSet(jwks));
	}
	const reload = async () => {
		if (pendingFetch && isCloudflareWorkers() && (pendingFetch = void 0), !pendingFetch) {
			const sequence = ++reloadSequence, current = pendingFetch = fetchJwks(href, headers, AbortSignal.timeout(timeoutDuration), fetchImpl).then((json) => {
				const next = createLocalJWKSet(json);
				if (sequence <= appliedSequence) return;
				local = next;
				const updatedAt = Date.now();
				cache && (cache.uat = updatedAt, cache.jwks = json), jwksTimestamp = updatedAt, appliedSequence = sequence;
			}).finally(() => {
				pendingFetch === current && (pendingFetch = void 0);
			});
		}
		await pendingFetch;
	};
	return Object.defineProperties(async (protectedHeader, token) => {
		(!local || !isFreshFor(jwksTimestamp, cacheMaxAge)) && await reload();
		try {
			return await local(protectedHeader, token);
		} catch (err) {
			if (err instanceof JWKSNoMatchingKey && !isFreshFor(jwksTimestamp, cooldownDuration)) return await reload(), local(protectedHeader, token);
			throw err;
		}
	}, {
		coolingDown: {
			get: () => isFreshFor(jwksTimestamp, cooldownDuration),
			enumerable: !0
		},
		fresh: {
			get: () => isFreshFor(jwksTimestamp, cacheMaxAge),
			enumerable: !0
		},
		reload: {
			value: reload,
			enumerable: !0
		},
		reloading: {
			get: () => !!pendingFetch,
			enumerable: !0
		},
		jwks: {
			value: () => local?.jwks(),
			enumerable: !0
		}
	});
}
// src/nama.ts
var HEWAN = {
	badut: "Ikan Badut",
	bluetang: "Blue Tang",
	kupu: "Kupu-kupu",
	buntal: "Buntal",
	kudalaut: "Kuda Laut",
	kerapu: "Kerapu",
	tuna: "Tuna",
	layaran: "Layaran",
	mola: "Mola",
	lumba: "Lumba-lumba",
	dugong: "Dugong",
	manta: "Manta",
	hiupaus: "Hiu Paus",
	bungkuk: "Paus Penyanyi",
	pausbiru: "Paus Biru",
	penyusisik: "Penyu Sisik",
	bintangbiru: "Bintang Biru",
	mantis: "Udang Mantis",
	orca: "Orca",
	dumbo: "Gurita Dumbo",
	krill: "Krill",
	yeti: "Kepiting Yeti",
	lentera: "Ikan Lentera",
	paus: "Paus Penyelam"
};
var SIFAT = [
	"Lincah",
	"Ceria",
	"Berani",
	"Cerdas",
	"Gesit",
	"Ramah",
	"Tangguh",
	"Riang",
	"Teliti",
	"Hebat",
	"Sabar",
	"Kompak",
	"Mungil",
	"Gembira",
	"Perkasa",
	"Bersinar",
	"Jenaka",
	"Tenang",
	"Setia",
	"Cekatan",
	"Rajin",
	"Semangat",
	"Baik Hati",
	"Penjelajah"
];
function namaAcak(acak) {
	const d = Object.entries(HEWAN), [hewan, sebutan] = d[acak(d.length)];
	return {
		hewan,
		nama: `${sebutan} ${SIFAT[acak(SIFAT.length)]} ${acak(998) + 2}`
	};
}
// src/bangkai.ts
var PERANG = [
	[
		"liberty",
		"USAT Liberty",
		"1942 dan 1963",
		"Tulamben, Bali",
		"5 sampai 30 meter",
		"Panjang sekitar 125 meter",
		"Kapal yang tenggelam karena gunung api.",
		"Kapal barang Amerika ini kena torpedo kapal selam Jepang di dekat Selat Lombok, bulan Januari 1942. Dua kapal menariknya ke Bali, lalu ia dikandaskan di pantai Tulamben supaya tidak tenggelam. Ia terbaring di pantai selama 21 tahun. Tahun 1963 Gunung Agung meletus, dan getarannya mendorong kapal itu ke laut. Sekarang karang tumbuh di seluruh badannya, dan penyelam bisa berenang ke sana langsung dari pantai.",
		"Kapal besar di pasir hitam, dekat gunung api."
	],
	[
		"perth",
		"HMAS Perth",
		"1 Maret 1942",
		"Selat Sunda, Banten",
		"Sekitar 35 meter",
		"Panjang 171 meter",
		"Kapal Australia yang bertahan di Selat Sunda.",
		"Perth adalah kapal penjelajah Australia. Tengah malam menjelang 1 Maret 1942, ia dan USS Houston bertemu armada Jepang yang jauh lebih banyak di Selat Sunda. Keduanya bertempur sampai pelurunya hampir habis. Sebanyak 353 awak Perth gugur. Bangkainya ditemukan tahun 1967, terbaring miring di pasir. Sayangnya banyak bagiannya dicuri untuk dijual sebagai besi tua, jadi sekarang Indonesia dan Australia menelitinya bersama supaya tidak hilang.",
		"Kapal perang yang berbaring di sisi kirinya."
	],
	[
		"houston",
		"USS Houston",
		"1 Maret 1942",
		"Selat Sunda, Banten",
		"Sekitar 35 meter",
		"Panjang 183 meter",
		"Teman seperjuangan HMAS Perth.",
		"Houston adalah kapal penjelajah berat Amerika dengan sekitar 1.060 awak. Orang Jepang beberapa kali mengira ia sudah tenggelam, padahal ia selalu muncul lagi. Karena itu ia dijuluki hantu dari pantai Jawa. Di Selat Sunda ia terus bertempur setelah Perth tenggelam, lalu menyusul tidak lama kemudian. Pemeriksaan tahun 2017 menunjukkan badannya sebagian besar masih utuh. Setiap tahun angkatan laut beberapa negara menabur bunga di atasnya.",
		"Tiga menara meriam, dekat HMAS Perth."
	],
	[
		"deruyter",
		"HNLMS De Ruyter",
		"27 Februari 1942",
		"Laut Jawa, dekat Bawean",
		"69 meter",
		"Panjang 171 meter",
		"Kapal bendera Laksamana Karel Doorman.",
		"Kapal Belanda ini memimpin armada gabungan empat negara di Pertempuran Laut Jawa: Belanda, Inggris, Amerika, dan Australia. Torpedo Jepang menenggelamkannya, dan 367 awaknya gugur bersama Laksamana Karel Doorman. Bangkainya ditemukan tahun 2002. Waktu penyelam kembali tahun 2016, kapal sebesar itu sudah hilang. Yang tersisa hanya cetakan bentuknya di dasar laut, karena besinya dicuri. Di sini kamu melihat gambaran saat ia baru ditemukan.",
		"Satu cerobong dan menara jembatan yang tinggi."
	],
	[
		"java",
		"HNLMS Java",
		"27 Februari 1942",
		"Laut Jawa, dekat Bawean",
		"67 sampai 69 meter",
		"Panjang 155 meter",
		"Kapal yang tinggal jejaknya.",
		"Java berlayar di belakang De Ruyter pada malam yang sama, dan juga tenggelam karena torpedo. Kapal tua ini mulai dibuat pada masa Perang Dunia I. Bangkainya ditemukan tahun 2002, berbaring di sisi kanan. Beberapa tahun kemudian kapal ini ikut hilang dicuri. Bangkai kapal perang adalah makam para awaknya, jadi mengambil isinya sama dengan merusak makam. Karena itu penyelam yang baik hanya melihat, tidak mengambil apa pun.",
		"Dua cerobong, banyak meriam kecil di sisinya."
	],
	[
		"exeter",
		"HMS Exeter",
		"1 Maret 1942",
		"Laut Jawa, dekat Bawean",
		"Sekitar 60 meter",
		"Panjang 175 meter",
		"Kapal Inggris yang terkenal tangguh.",
		"Exeter sudah terkenal sejak 1939, waktu ia ikut melawan kapal perang Jerman Graf Spee di Amerika Selatan. Di Laut Jawa ia rusak kena tembakan, lalu mencoba menyelamatkan diri ke Selat Sunda. Dua hari kemudian ia terkejar dan tenggelam. Tim penyelam mencarinya selama lima tahun, dan baru menemukannya pada Februari 2007. Sekarang sebagian besar badannya juga sudah hilang karena pencuri besi tua.",
		"Dua cerobong lurus, berbaring di sisi kanannya."
	],
	[
		"kaimana",
		"Kapal Jepang Kaimana",
		"Sekitar 1944",
		"Teluk Kaimana, Papua Barat",
		"20 sampai 35 meter",
		"Belum diketahui pasti",
		"Kapal angkut yang riwayatnya masih teka-teki.",
		"Pada Perang Dunia II, Teluk Kaimana dipakai Jepang sebagai pangkalan pesawat laut. Kapal angkut membawa makanan, bahan bakar, dan tentara ke sana. Kapal seperti ini sering jadi sasaran pesawat Sekutu, karena tanpa kiriman barang, pangkalan tidak bisa bertahan. Lubang besar di lambungnya mengingatkan kita pada masa itu. Sekarang lubang itu jadi pintu masuk ikan karang.",
		"Kapal angkut yang patah di tengah."
	],
	[
		"natu",
		"Kapal Angkut Morotai",
		"Sekitar 1944",
		"Morotai, Maluku Utara",
		"15 sampai 30 meter",
		"Belum diketahui pasti",
		"Pembawa barang di pulau penuh sejarah.",
		"Bulan September 1944, pasukan Sekutu mendarat di Morotai dan membangun lapangan terbang besar. Pulau kecil itu mendadak ramai oleh kapal dan pesawat. Teluk Kao di dekatnya dipakai Jepang untuk menyimpan kapal, jadi di sekitar Halmahera banyak kapal yang karam. Drum, kotak, dan kendaraan kadang masih terlihat di ruang muatannya. Sekarang ikan karang yang menghuninya.",
		"Ada drum dan truk di ruang muatannya."
	],
	[
		"bima",
		"Kapal Angkut Bima",
		"Sekitar 1943",
		"Teluk Bima, NTB",
		"18 sampai 25 meter",
		"Belum diketahui pasti",
		"Kapal yang terlelap di teluk yang tenang.",
		"Bima diduduki Jepang selama perang di Pasifik. Sejak akhir 1944 lapangan terbangnya sering diserang pesawat Amerika. Kapal pengangkut yang karam di teluk pelan-pelan tertutup lumpur dan karang. Air teluk yang tenang membuat lumpur halus mudah menumpuk. Justru di tempat berlumpur seperti ini hidup banyak hewan kecil yang aneh, misalnya siput laut warna-warni.",
		"Setengah badannya terkubur lumpur."
	],
	[
		"u168",
		"Kapal Selam U-168",
		"6 Oktober 1944",
		"Laut Jawa, timur laut Karimunjawa",
		"Sekitar 18 sampai 25 meter",
		"Panjang sekitar 77 meter",
		"Kapal selam Jerman yang sampai ke Laut Jawa.",
		"Pada Perang Dunia II, kapal selam Jerman juga berlayar sampai ke Indonesia dan singgah di pelabuhan yang dikuasai Jepang. Pagi hari 6 Oktober 1944, U-168 kena torpedo kapal selam Belanda bernama Zwaardvisch. Sebanyak 23 awaknya gugur dan 27 orang selamat. Tahun 2013 para arkeolog Indonesia menemukan bangkai kapal selam Jerman di Laut Jawa. Mereka menduga itu U-168, tetapi bisa juga U-183 yang tenggelam di laut yang sama.",
		"Panjang dan ramping, punya menara kecil di tengah."
	]
];
var KUNO = [
	[
		"belitung",
		"Kapal Karam Belitung",
		"Sekitar 830",
		"Pulau Belitung",
		"17 meter",
		"Panjang sekitar 18 meter",
		"Kapal Arab yang dijahit, bukan dipaku.",
		"Kapal kayu ini datang dari Arab, dan papannya dijahit dengan tali tanpa paku. Ia membawa sekitar 60.000 barang dari Tiongkok, kebanyakan mangkuk keramik dari masa Dinasti Tang. Di salah satu mangkuk tertulis tanggal yang sama dengan tahun 826, jadi kita tahu kira-kira kapan ia berlayar. Penemuannya tahun 1998 membuktikan bahwa pedagang Arab dan Tiongkok sudah bertemu lewat laut Indonesia lebih dari 1.000 tahun lalu. Isinya kini dipamerkan di museum Singapura.",
		"Lambung kayu kecil penuh mangkuk."
	],
	[
		"intan",
		"Kapal Karam Intan",
		"Sekitar 920 sampai 960",
		"Laut Jawa, utara Jakarta",
		"Sekitar 26 meter",
		"Panjang sekitar 30 meter",
		"Toko serba ada yang terapung.",
		"Namanya bukan karena membawa intan, melainkan karena ditemukan dekat ladang minyak bernama Intan. Muatannya campur aduk seperti toko serba ada: keramik, patung perunggu, kaca, perhiasan, dan banyak sekali logam. Pulau Jawa waktu itu kekurangan logam, jadi kapal ini hampir pasti sedang menuju Jawa. Badannya dibuat dengan cara Nusantara: papan disambung pasak kayu, lalu diikat kuat dengan tali.",
		"Tumpukan batang logam dan keramik."
	],
	[
		"cirebon",
		"Kapal Karam Cirebon",
		"Sekitar 970",
		"Laut Jawa, utara Cirebon",
		"54 meter",
		"Panjang sekitar 30 meter",
		"Sekitar 250.000 barang di satu kapal.",
		"Tahun 2003 jaring nelayan Cirebon menangkap pecahan keramik, bukan ikan. Ternyata di bawahnya ada kapal dagang berumur seribu tahun. Muatannya sekitar 250.000 barang, dan kebanyakan mangkuk hijau dari Tiongkok. Ada juga kaca dari Timur Tengah dan benda untuk ibadah agama Hindu, Buddha, dan Islam. Artinya sejak dulu laut Indonesia sudah jadi tempat bertemunya banyak bangsa dan agama. Kapalnya sendiri dibuat dengan cara Nusantara.",
		"Gunungan mangkuk hijau di dasar yang dalam."
	],
	[
		"karawang",
		"Situs Karawang",
		"Sekitar 970",
		"Karawang, Jawa Barat",
		"40 sampai 50 meter",
		"Belum diketahui pasti",
		"Kapal kayu dari masa Kerajaan Sriwijaya.",
		"Pada abad ke-10, Sriwijaya menguasai jalur dagang di Selat Malaka. Kapal dari banyak negeri lewat membawa keramik hijau yang disebut seladon. Warna hijaunya datang dari sedikit besi di lapisan kacanya yang dibakar dengan api minim udara. Kayu kapal yang terbuka habis dimakan cacing kapal, tetapi yang tertutup lumpur bisa awet seribu tahun. Karena itu arkeolog menggali lumpur dengan sangat pelan.",
		"Guci hijau yang setengah terkubur."
	],
	[
		"geldermalsen",
		"Geldermalsen",
		"3 Januari 1752",
		"Kepulauan Riau",
		"Sekitar 10 sampai 30 meter",
		"Panjang sekitar 42 meter",
		"Kapal VOC pembawa teh, porselen, dan emas.",
		"Kapal dagang Belanda ini pulang dari Tiongkok membawa teh, porselen, dan batangan emas. Suatu malam ia menabrak karang di dekat Pulau Bintan. Dari 112 awaknya, hanya 32 orang yang selamat dengan perahu kecil. Tahun 1985 seorang pemburu harta mengangkat lebih dari 100.000 porselennya, lalu melelangnya di Eropa. Banyak ahli kecewa, karena kapalnya ikut rusak dan catatan sejarahnya hilang.",
		"Meriam tua dan porselen biru putih."
	],
	[
		"teksing",
		"Tek Sing",
		"6 Februari 1822",
		"Selat Gelasa, dekat Belitung",
		"Sekitar 30 meter",
		"Panjang sekitar 50 meter",
		"Dijuluki Titanic dari Timur.",
		"Tek Sing berarti Bintang Sejati. Jung raksasa dari Tiongkok ini berlayar menuju Batavia, sekarang Jakarta, dengan lebih dari 1.600 orang di dalamnya. Nakhodanya mencoba jalan pintas lewat Selat Gelasa, lalu kapal menabrak karang. Kapal Inggris bernama Indiana menolong sekitar 190 orang. Tahun 1999 bangkainya ditemukan bersama 350.000 porselen. Pelajaran pentingnya: jangan memuat kapal terlalu penuh, dan jangan ambil jalan yang belum dikenal.",
		"Lambung kayu raksasa bersekat-sekat."
	],
	[
		"buaya",
		"Situs Pulau Buaya",
		"Sekitar 1100",
		"Kepulauan Riau",
		"15 sampai 20 meter",
		"Belum diketahui pasti",
		"Punya dua saudara kapal.",
		"Kapal ini membawa keramik dari Tiongkok selatan, kuali besi, dan batangan logam pada masa Dinasti Song. Papannya diikat dengan cara Nusantara, jadi kemungkinan besar pembuat dan awaknya orang Asia Tenggara. Ada dua bangkai lain yang muatannya mirip sekali: satu di dekat Lingga, satu lagi di dekat Sabah. Para peneliti menyebut ketiganya kapal bersaudara. Bisa jadi mereka berangkat dari pelabuhan yang sama.",
		"Kuali besi yang tersusun bertumpuk."
	],
	[
		"jepara",
		"Situs Jepara",
		"Sekitar 1130",
		"Utara Jepara, Jawa Tengah",
		"25 sampai 30 meter",
		"Belum diketahui pasti",
		"Umurnya ketahuan dari uang koin.",
		"Nelayan menemukan pecahan keramik di utara Jepara, lalu penyelam mengangkat lebih dari 10.000 keramik pada tahun 1998. Bagaimana cara tahu umurnya? Dari koin! Koin termuda di kapal ini dicetak sekitar tahun 1130, jadi kapalnya pasti tenggelam setelah itu. Kebanyakan mangkuknya dibuat di Fujian, Tiongkok. Arkeolog bekerja seperti detektif: petunjuk sekecil koin bisa menjawab pertanyaan besar.",
		"Guci besar dan koin berserakan."
	],
	[
		"flor",
		"Flor de la Mar",
		"20 November 1511",
		"Lepas pantai utara Sumatra",
		"Belum pernah ditemukan",
		"Panjang sekitar 36 meter",
		"Kapal harta yang masih hilang.",
		"Namanya berarti Bunga Laut. Kapal Portugis ini membawa banyak harta yang dirampas dari Malaka setelah kota itu direbut. Di dekat pantai Sumatra ia dihantam badai dan karam, dan ratusan orang tenggelam. Sudah lebih dari 500 tahun orang mencarinya, tetapi belum ada yang berhasil membuktikan letaknya. Bangkai di sini hanya bayangan kita tentang bentuknya. Mungkin suatu hari kamu yang menemukannya!",
		"Kapal layar tinggi di ujung barat laut kita."
	]
];
var NIAGA = [
	[
		"aquila",
		"SS Aquila",
		"1958",
		"Teluk Ambon, Maluku",
		"15 sampai 35 meter",
		"Panjang sekitar 137 meter",
		"Kapal barang yang dibom di masa damai.",
		"Kapal ini dibuat di Inggris tahun 1940 dengan nama Duke of Sparta, lalu dijual ke Italia dan berganti nama menjadi Aquila. Bulan April 1958, waktu ia berlabuh di Ambon, sebuah pesawat pengebom tanpa tanda pengenal menyerangnya. Belakangan diketahui pesawat itu dikirim diam-diam oleh badan rahasia Amerika. Sebulan kemudian Aquila tenggelam. Sekarang ia berdiri tegak di lereng teluk dan jadi salah satu tempat menyelam terkenal di Ambon.",
		"Kapal barang besar yang masih berdiri tegak."
	],
	[
		"molas",
		"Kapal Karam Molas",
		"Diperkirakan 1942",
		"Manado, Sulawesi Utara",
		"Sekitar 25 sampai 40 meter",
		"Sekitar 60 meter",
		"Baling-balingnya masih terpasang.",
		"Kapal barang Belanda ini tenggelam di dekat Molas, Manado, kemungkinan besar pada awal Perang Dunia II. Haluannya lebih dangkal daripada buritannya, karena ia tidur di dasar yang miring. Dua baling-balingnya masih ada di tempatnya. Karang lunak berwarna-warni tumbuh di seluruh geladak. Nama aslinya belum diketahui pasti, jadi orang memanggilnya dengan nama tempat ia ditemukan.",
		"Penuh karang lunak, tidur di lereng."
	],
	[
		"indonoor",
		"MV Indonoor",
		"Februari 1960",
		"Karimunjawa, Jawa Tengah",
		"Sampai sekitar 16 meter",
		"Panjangnya masih diperdebatkan",
		"Pengangkut batu bara yang menabrak karang.",
		"Kapal ini membawa batu bara dari Palembang menuju Surabaya. Di Karimunjawa ia menabrak terumbu karang yang dangkal, lalu tenggelam. Batu baranya masih terlihat berserakan di sekitarnya. Terumbu karang sering tidak kelihatan dari atas air, jadi nakhoda butuh peta laut, mercusuar, dan alat pengukur kedalaman. Dulu kapal merusak karang di sini, sekarang karang justru tumbuh di atas kapalnya.",
		"Ada batu hitam berserakan di sampingnya."
	],
	[
		"tampomas",
		"KM Tampomas II",
		"27 Januari 1981",
		"Dekat Kepulauan Masalembu, Laut Jawa",
		"Sekitar 50 meter",
		"Panjang 129 meter",
		"Tragedi yang mengajarkan keselamatan.",
		"Kapal penumpang ini berlayar dari Jakarta ke Ujung Pandang, sekarang Makassar, dengan lebih dari 1.000 orang. Malam 25 Januari 1981 muncul api di ruang kendaraan, dan badai membuat pertolongan sulit. Dua hari kemudian ia tenggelam. Sebanyak 753 orang selamat, tetapi ratusan orang meninggal, termasuk nakhodanya, Kapten Abdul Rivai. Dari peristiwa ini kita belajar: ketahui letak jaket pelampung dan sekoci sebelum kapal berangkat.",
		"Kapal putih dengan banyak jendela dan sekoci."
	],
	[
		"nanggala",
		"KRI Nanggala-402",
		"21 April 2021",
		"Laut Bali",
		"838 meter",
		"Panjang sekitar 60 meter",
		"Kapal selam TNI AL yang bertugas selamanya.",
		"Nanggala menjaga laut Indonesia selama hampir 40 tahun. Pada 21 April 2021 ia hilang waktu latihan menembakkan torpedo di utara Bali. Empat hari kemudian ia ditemukan di kedalaman 838 meter, terbelah menjadi tiga bagian. Sebanyak 53 awaknya gugur. Air di sana menekan sangat kuat dan sangat gelap, sehingga hanya robot penyelam yang bisa mendekat. Pelaut menyebut awak seperti mereka sedang menjalani patroli abadi. Mari beri hormat.",
		"Jauh di laut gelap, di tebing dalam."
	],
	[
		"bangka",
		"Kapal Barang Pulau Bangka",
		"Sekitar 1945",
		"Pulau Bangka, Sulawesi Utara",
		"15 sampai 29 meter",
		"Belum diketahui pasti",
		"Istana ikan kaca.",
		"Kapal barang dari masa perang ini berbaring di sisi kirinya, dekat Pulau Bangka di Sulawesi Utara. Pulau ini berbeda dengan Pulau Bangka di Sumatra, walau namanya sama. Di dalam ruang muatannya, ribuan ikan kaca berkumpul supaya aman dari pemangsa. Di luarnya, ikan barakuda berjaga dan menunggu. Bangkai kapal memberi ikan apa yang mereka butuhkan: dinding, atap, dan tempat bersembunyi.",
		"Banyak ikan kecil berkilau di dalamnya."
	],
	[
		"tablasufa",
		"Kapal Pendarat Tablasufa",
		"Sekitar 1944",
		"Teluk Tanah Merah, Papua",
		"20 sampai 30 meter",
		"Belum diketahui pasti",
		"Kapal yang pintunya di depan.",
		"Kapal pendarat punya pintu besar di haluan yang bisa turun seperti jembatan. Dengan begitu tank dan truk bisa langsung keluar ke pantai. Pada 22 April 1944, ribuan tentara Amerika mendarat di Teluk Tanah Merah dengan kapal seperti ini. Dasarnya rata supaya bisa kandas di pasir tanpa terbalik. Sekarang karang meja tumbuh lebar di atasnya, dan penyu hijau suka beristirahat di bawahnya.",
		"Haluannya rata dan punya pintu."
	],
	[
		"boelongan",
		"MV Boelongan",
		"28 Januari 1942",
		"Teluk Mandeh, Sumatra Barat",
		"17 sampai 30 meter",
		"Panjang sekitar 74 meter",
		"Kapal yang bersembunyi di teluk indah.",
		"Boelongan dibuat di Belanda tahun 1915 dan melayani pelayaran antarpulau. Waktu perang datang, ia bersembunyi di Teluk Mandeh yang dikelilingi bukit hijau. Pesawat Jepang tetap menemukannya, lalu mengebomnya pada Januari 1942. Sekarang lumpur dari daratan pelan-pelan menutupi badannya. Sejak 2007 ia diakui sebagai cagar budaya. Artinya ia dilindungi, dan tidak boleh ada yang mengambil bagiannya.",
		"Kapal penumpang tua di dekat Jalur Rempah."
	],
	[
		"ternate",
		"Kapal Barang Ternate",
		"Diperkirakan 1940-an",
		"Teluk Ternate, Maluku Utara",
		"25 sampai 35 meter",
		"Belum diketahui pasti",
		"Tidur di kaki gunung api.",
		"Ternate adalah pulau gunung api. Lereng gunungnya terus turun sampai ke dasar laut, dan di lereng itulah kapal ini terbaring. Dulu Ternate terkenal ke seluruh dunia karena cengkih. Pedagang dari Arab, Tiongkok, Portugis, Spanyol, dan Belanda datang mencarinya. Selain kapal ini, di perairan kota Ternate juga ada kapal motor Pari dan bahkan sebuah bus yang sekarang jadi rumah ikan.",
		"Miring di lereng batu hitam."
	]
];
var UDARA = [
	[
		"catalina",
		"Pesawat Catalina",
		"1940-an",
		"Biak, Papua",
		"Sekitar 27 meter",
		"Panjang 19 meter, sayap 32 meter",
		"Pesawat yang bisa mendarat di air.",
		"Badan Catalina berbentuk seperti perahu, jadi ia bisa mendarat di laut. Tugasnya mengintai musuh dan menolong pilot yang jatuh. Ia bisa terbang belasan jam tanpa berhenti. Pesawat di Biak ini rupanya tidak jatuh karena ditembak. Dua mesinnya sudah dilepas, dan ia sengaja ditenggelamkan setelah tidak dipakai. Sekarang ia duduk tegak di pasir, dan sayapnya yang lebar jadi atap untuk ikan.",
		"Sayapnya lebar sekali, badannya seperti perahu."
	],
	[
		"morotai",
		"Pesawat Pengebom Morotai",
		"Sekitar 1944",
		"Morotai, Maluku Utara",
		"15 sampai 50 meter",
		"Sayap sekitar 18 meter",
		"Sisa pangkalan udara raksasa.",
		"Setelah tahun 1944, Morotai menjadi salah satu pangkalan udara terbesar Sekutu di Pasifik. Banyak pesawat lepas landas dari sana, dan sebagian jatuh ke laut. Setelah perang selesai, pulau ini juga jadi tempat pembuangan pesawat bekas. Karena itu beberapa bangkai pesawat ada di sekitar pulau. Badan pesawat terbuat dari aluminium yang ringan, jadi ia rapuh dan tidak boleh diinjak atau dipegang.",
		"Dua mesin, kaca depannya sudah bolong."
	],
	[
		"p47",
		"Pesawat P-47 Thunderbolt",
		"21 Oktober 1944",
		"Pulau Wai, Raja Ampat",
		"Sekitar 28 meter",
		"Panjang 11 meter, sayap 12 meter",
		"Mendarat di laut karena kehabisan bahan bakar.",
		"Tujuh pesawat P-47 terbang menyerang pangkalan Jepang, lalu tersesat karena cuaca buruk dan hari mulai gelap. Bahan bakar mereka hampir habis. Satu per satu pilotnya mendaratkan pesawat di laut dekat Pulau Wai. Tiga pesawat sudah ditemukan penyelam. Salah satunya terbalik, dengan roda dan perut menghadap ke atas. Mendarat di air itu sulit, karena air terasa sekeras tanah kalau pesawat datang dengan cepat.",
		"Pesawat gemuk yang tidur terbalik."
	],
	[
		"ambon",
		"Pesawat Tempur Ambon",
		"Sekitar 1943",
		"Teluk Ambon, Maluku",
		"10 sampai 20 meter",
		"Sayap sekitar 12 meter",
		"Rumah untuk hewan-hewan mungil.",
		"Selama perang, Ambon adalah pangkalan penting dan sering diperebutkan. Pesawat tempur Jepang yang paling terkenal bernama Zero. Badannya dibuat seringan mungkin supaya lincah dan bisa terbang jauh, tetapi karena itu perlindungannya tipis. Teluk Ambon juga terkenal dengan hewan kecil yang unik. Di balik sayap tua seperti ini, udang mungil dan ikan kodok bisa bersembunyi dengan aman.",
		"Pesawat kecil dengan satu mesin di depan."
	],
	[
		"boga",
		"MV Boga",
		"September 2012",
		"Kubu, Bali",
		"Sekitar 18 sampai 36 meter",
		"Panjang sekitar 40 meter",
		"Sengaja ditenggelamkan supaya jadi rumah ikan.",
		"Tidak semua kapal karam karena celaka. Boga adalah kapal bekas yang sengaja ditenggelamkan di Kubu pada tahun 2012, supaya karang punya tempat tumbuh dan penyelam punya tempat baru. Patung dan sebuah mobil ikut diturunkan bersamanya. Sebelum ditenggelamkan, kapal harus dibersihkan dulu dari minyak dan sampah. Kalau tidak, ia malah mencemari laut. Dalam beberapa tahun saja, ikan dan karang sudah ramai.",
		"Ada mobil dan patung di dekatnya."
	],
	[
		"kalakae",
		"Kapal Patroli Kepulauan Seribu",
		"Sekitar 2000-an",
		"Kepulauan Seribu, Jakarta",
		"15 sampai 22 meter",
		"Belum diketahui pasti",
		"Penjaga laut yang kini menjaga ikan.",
		"Terumbu karang di dekat kota besar mudah rusak karena sampah dan jangkar. Di Kepulauan Seribu orang menanam karang dan membuat terumbu buatan supaya ikan kembali. Kapal tua bisa jadi rangka terumbu yang kuat. Bayi karang yang hanyut akan menempel di besinya, lalu tumbuh sekitar beberapa sentimeter setiap tahun. Setelah karang datang, ikan kecil menyusul, dan ikan besar ikut datang.",
		"Kapal kecil ramping dengan tiang radar."
	],
	[
		"jemeluk",
		"Kapal Karam Jepang Amed",
		"Tidak diketahui",
		"Banyuning, dekat Amed, Bali",
		"2 sampai 12 meter",
		"Sekitar 20 meter",
		"Bisa dilihat hanya dengan snorkel.",
		"Kapal kecil ini sangat dekat dengan pantai, sampai bagian atasnya hampir menyentuh permukaan waktu air surut. Orang menyebutnya kapal patroli Jepang, tetapi sebenarnya belum ada yang tahu pasti. Ada yang menduga nama itu berasal dari kata Jawa, bukan Jepang. Begitulah sejarah: cerita yang sering diulang belum tentu benar, jadi harus dicari buktinya. Yang pasti, karang kipas dan ikan warna-warni menyukainya.",
		"Kecil, di tempat paling dangkal."
	],
	[
		"bajo",
		"Kapal Rumah Ikan Labuan Bajo",
		"Sekitar 2010-an",
		"Labuan Bajo, Flores",
		"18 sampai 26 meter",
		"Belum diketahui pasti",
		"Kapal kayu tua yang diberi tugas baru.",
		"Laut di sekitar Labuan Bajo dan Pulau Komodo termasuk yang paling kaya di dunia. Arusnya kuat dan membawa banyak makanan, jadi pari manta sering lewat. Kapal kayu dan besi tua bisa dipakai sebagai rumah ikan, asal bersih dan ditaruh jauh dari karang yang masih hidup. Kapal kayu lebih cepat lapuk daripada kapal besi. Sebelum habis, ia sudah sempat melindungi ribuan ikan muda.",
		"Perahu kayu dengan rumah kemudi kecil."
	]
];
var w = (h) => ["Wikipedia", `https://en.wikipedia.org/wiki/${h}`], pw = (h) => ["Pacific Wrecks", `https://pacificwrecks.com/${h}`];
var SUMBER$1 = {
	liberty: [w("USAT_Liberty"), pw("ship/usat/liberty.html")],
	perth: [["Sea Museum", "https://www.sea.museum/2018/02/28/the-sad-fate-of-hmas-perth-i"], w("HMAS_Perth_(D29)")],
	houston: [["USNI News", "https://news.usni.org/2017/02/13/23658"], w("USS_Houston_(CA-30)")],
	deruyter: [["Cagar Budaya Belanda", "https://mass.cultureelerfgoed.nl/hrms-de-ruyter"], w("HNLMS_De_Ruyter_(1935)")],
	java: [["Cagar Budaya Belanda", "https://mass.cultureelerfgoed.nl/hrms-java"], w("HNLMS_Java_(1921)")],
	exeter: [w("HMS_Exeter_(68)")],
	kaimana: [pw("location/irian_kaimana.html")],
	natu: [pw("location/irian_morotai.html")],
	bima: [pw("location/indonesia_bima.html")],
	u168: [
		["Viva", "https://www.viva.co.id/arsip/460032-kapal-selam-era-hitler-ditemukan-di-karimun-jawa"],
		["The Jakarta Post", "https://www.thejakartapost.com/news/2013/11/21/wreck-nazi-u-boat-submarine-located-java-sea.html"],
		w("German_submarine_U-168")
	],
	belitung: [["UNESCO", "https://en.unesco.org/silkroad/silk-road-themes/underwater-heritage/belitung-shipwreck"], w("Belitung_shipwreck")],
	intan: [["NUS Press", "https://epress.nus.edu.sg/sitereports/lingga/text/shiporigin"]],
	cirebon: [["UNESCO", "https://en.unesco.org/silkroad/silk-road-themes/underwater-heritage/cirebon-shipwreck"], w("Cirebon_shipwreck")],
	karawang: [w("Srivijaya")],
	geldermalsen: [["Cagar Budaya Belanda", "https://mass.cultureelerfgoed.nl/geldermalsen"]],
	teksing: [["UNESCO", "https://en.unesco.org/silkroad/silk-road-themes/underwater-heritage/tek-sing-wreck"], w("Tek_Sing")],
	buaya: [["NUS Press", "https://epress.nus.edu.sg/sitereports/lingga"]],
	jepara: [["Guest & Gray", "https://chinese-porcelain-art.com/item/W622/chinese-shipwreck-bowl-from-the-jepara-wreck-song-dynasty-10th-12th-century/"]],
	flor: [w("Flor_de_la_Mar")],
	aquila: [w("SS_Aquila_(1940)"), ["Hartlepool History", "https://www.hhtandn.org/hartlepool-ships-and-shipping/shipbuilding/200/grays-shipyard/ship/198/aquila"]],
	molas: [["Asia Dive Site", "https://www.asiadivesite.com/indonesia-dive-sites/manado/molas-wreck"]],
	indonoor: [["Jurnal Undip", "https://ejournal.undip.ac.id/index.php/ijms/article/view/2280"]],
	tampomas: [w("Tampomas_II")],
	nanggala: [["CNN Indonesia", "https://www.cnnindonesia.com/nasional/20210425182428-20-634546/terbelah-tiga-kri-nanggala-tenggelam-di-kedalaman-838-meter"], w("KRI_Nanggala_(402)")],
	bangka: [["DAN", "https://dan.org/alert-diver/article/a-well-rounded-strait/"]],
	tablasufa: [w("Tanahmerah_Bay")],
	boelongan: [["Antara", "https://en.antaranews.com/news/97425/west-sumatra-offers-world-class-diving-site"]],
	ternate: [["Mongabay Indonesia", "https://mongabay.co.id/2018/03/29/wah-ada-kapal-motor-sampai-bus-di-bawah-laut-kota-ternate/"]],
	catalina: [pw("aircraft/pby/nusi.html"), w("Consolidated_PBY_Catalina")],
	morotai: [pw("location/irian_morotai.html")],
	p47: [pw("aircraft/p-47/wai.html"), w("Republic_P-47_Thunderbolt")],
	ambon: [w("Mitsubishi_A6M_Zero")],
	boga: [["Evolution Diver", "https://evolutiondiver.com/en/dive-site/kubu-the-boga-wreck"]],
	kalakae: [["World Resources Institute", "https://www.wri.org/indonesia-new-hope-seribu-island%E2%80%99s-reefs"]],
	jemeluk: [["Indo-Pacific Images", "https://indopacificimages.com/indonesia/diving-indonesia-bali-japanese-wreck-in-amed-north-east-bali/"]],
	bajo: [w("Artificial_reef")]
};
/** Yang belum terbukti disebut terus terang di kartunya. */
var RAGU = {
	kaimana: "Nama dan riwayat kapal ini belum ditemukan di catatan resmi. Bentuk di sini contoh kapal angkut masa itu.",
	natu: "Nama dan riwayat kapal ini belum ditemukan di catatan resmi. Bentuk di sini contoh kapal angkut masa itu.",
	bima: "Riwayat kapal ini belum ditemukan di catatan resmi. Bentuk di sini contoh kapal angkut masa itu.",
	u168: "Para ahli belum yakin benar apakah ini U-168 atau U-183.",
	karawang: "Catatan tentang situs ini masih sedikit, jadi umur dan isinya baru perkiraan.",
	flor: "Letak dan bentuk bangkainya belum pernah dibuktikan.",
	molas: "Sumber berbeda pendapat soal tahun tenggelam dan panjangnya.",
	indonoor: "Ada sumber yang menulis 30 meter, ada juga yang menulis 99 meter.",
	bangka: "Nama kapal ini belum diketahui.",
	tablasufa: "Riwayat kapal ini belum ditemukan di catatan resmi. Bentuk di sini contoh kapal pendarat masa itu.",
	ternate: "Nama dan tahun tenggelamnya belum diketahui pasti.",
	morotai: "Jenis pesawatnya belum dipastikan. Bentuk di sini contoh pengebom bermesin dua.",
	ambon: "Di Teluk Ambon yang tercatat jelas adalah pesawat Catalina. Pesawat tempur ini masih perlu dibuktikan.",
	kalakae: "Nama dan riwayat kapal ini belum ditemukan di catatan resmi.",
	jemeluk: "Asal kapal ini masih diperdebatkan.",
	bajo: "Nama dan riwayat kapal ini belum ditemukan di catatan resmi."
};
var rakit$1 = (jenis, d, awal) => d.map(([id, nama, tahun, lokasi, dalam, ukuran, fakta, cerita, petunjuk], i) => ({
	no: awal + i,
	id,
	jenis,
	nama,
	tahun,
	lokasi,
	dalam,
	ukuran,
	fakta,
	cerita,
	petunjuk,
	ragu: RAGU[id] ?? "",
	sumber: SUMBER$1[id]
}));
var BANGKAI = [
	...rakit$1("perang", PERANG, 1),
	...rakit$1("kuno", KUNO, 11),
	...rakit$1("niaga", NIAGA, 20),
	...rakit$1("udara", UDARA, 29)
];
new Map(BANGKAI.map((b) => [b.id, b]));
// src/biota.ts
var TERANG = [
	[
		"badut",
		"Ikan Badut",
		"Amphiprioninae",
		"Ikan Karang",
		"Hidup bersama anemon laut yang menyengat.",
		"Tentakel anemon bisa menyengat ikan lain, tetapi lendir di tubuh ikan badut melindunginya. Ikan badut mendapat rumah yang aman. Sebagai gantinya, ia mengusir pengganggu dan kotorannya menjadi zat makanan untuk anemon. Kerja sama seperti ini disebut simbiosis. Dalam satu keluarga, ikan yang paling besar adalah betina.",
		"Sekitar 7 sampai 16 cm",
		"Alga dan hewan mungil",
		"Terumbu karang dangkal",
		"Belang jingga dan putih, tinggal di anemon.",
		"Clownfish"
	],
	[
		"bluetang",
		"Ikan Blue Tang (Dory)",
		"Paracanthurus hepatus",
		"Ikan Karang",
		"Memiliki duri tajam di pangkal ekor untuk pertahanan.",
		"Tubuhnya biru terang dengan pola hitam dan ekor kuning. Di pangkal ekornya ada duri setajam pisau kecil, sehingga ia termasuk kelompok ikan dokter bedah. Kalau takut, ia menyelip di antara cabang karang. Ia rajin memakan alga, dan itu membantu karang tidak tertutup alga.",
		"Sampai sekitar 30 cm",
		"Plankton dan alga",
		"Terumbu karang Indo-Pasifik",
		"Biru terang, ekornya kuning.",
		"Paracanthurus"
	],
	[
		"kupu",
		"Ikan Kupu-kupu",
		"Chaetodontidae",
		"Ikan Karang",
		"Tubuhnya pipih dan cerah, banyak jenisnya memakan polip karang.",
		"Mulutnya kecil dan runcing seperti pinset, pas untuk mengambil makanan dari celah sempit. Banyak jenis punya garis hitam yang menutupi mata, jadi pemangsa bingung mana kepala dan mana ekor. Sebagian jenis selalu berenang berdua dengan pasangannya. Jika karang sehat, biasanya ikan kupu-kupu juga banyak.",
		"Umumnya 12 sampai 22 cm",
		"Polip karang, cacing, dan hewan kecil",
		"Terumbu karang, kebanyakan di bawah 20 meter",
		"Pipih dan kuning, matanya tertutup garis hitam.",
		"Butterflyfish"
	],
	[
		"bidadari",
		"Ikan Bidadari",
		"Pomacanthidae",
		"Ikan Karang",
		"Pola warnanya berubah dari remaja ke dewasa.",
		"Saat muda, warna ikan bidadari bisa sangat berbeda dari induknya, sampai dulu dikira jenis lain. Perubahan ini membantu anak ikan tidak diusir oleh ikan dewasa. Di pipinya ada duri kuat, dan itu yang membedakannya dari ikan kupu-kupu. Ia berenang pelan dan anggun di antara karang.",
		"Umumnya 20 sampai 30 cm, terbesar sekitar 60 cm",
		"Spons, alga, dan hewan kecil",
		"Terumbu karang dangkal daerah tropis",
		"Lorengnya biru dan kuning, berenang anggun.",
		"Pomacanthidae"
	],
	[
		"singa",
		"Ikan Singa",
		"Pterois",
		"Ikan Karang",
		"Sirip panjangnya seperti kipas, dengan duri berbisa.",
		"Belang merah dan putihnya adalah tanda peringatan: jangan dekat-dekat! Duri di punggungnya berbisa dan dipakai untuk membela diri. Saat berburu, ia melebarkan sirip untuk menggiring ikan kecil ke sudut. Di Samudra Atlantik ia adalah pendatang yang merusak karena memakan terlalu banyak ikan setempat.",
		"Sampai sekitar 45 cm",
		"Ikan kecil dan udang",
		"Terumbu karang, dari dangkal sampai lebih dari 100 meter",
		"Berumbai seperti surai singa. Lihat saja, jangan disentuh.",
		"Pterois"
	],
	[
		"kakatua",
		"Ikan Kakatua",
		"Scaridae",
		"Ikan Karang",
		"Memakan alga pada karang dan menghasilkan pasir putih.",
		"Giginya menyatu menjadi paruh keras seperti burung kakatua. Ia menggigit karang untuk mendapat alga, lalu menggilingnya sampai halus. Sisa kapurnya keluar sebagai pasir putih, jadi sebagian pantai indah dibuat oleh ikan ini. Saat tidur, beberapa jenis membungkus diri dengan selimut lendir.",
		"Umumnya 30 sampai 50 cm",
		"Alga yang menempel di karang",
		"Terumbu karang dangkal",
		"Paruhnya keras, warnanya hijau dan merah muda.",
		"Parrotfish"
	],
	[
		"buntal",
		"Ikan Buntal",
		"Tetraodontidae",
		"Ikan Karang",
		"Menggembungkan tubuh saat terancam dan mengandung racun.",
		"Kalau takut, ia menelan air dengan cepat sampai bulat seperti bola. Pemangsa jadi susah menelannya. Banyak jenis ikan buntal menyimpan racun kuat bernama tetrodotoksin, jadi tidak boleh sembarangan dimakan. Empat giginya menyatu seperti paruh untuk memecah cangkang.",
		"Dari beberapa cm sampai lebih dari 1 meter",
		"Kerang, udang, dan alga",
		"Laut dangkal daerah hangat, sebagian di sungai",
		"Bulat seperti bola dan berduri.",
		"Tetraodontidae"
	],
	[
		"kudalaut",
		"Kuda Laut",
		"Hippocampus",
		"Ikan Karang",
		"Pejantan yang mengandung dan melahirkan anak.",
		"Kuda laut adalah ikan, walau berenangnya tegak. Induk betina menitipkan telur ke kantong di perut jantan, lalu ayahnyalah yang melahirkan. Ia perenang yang lemah, jadi ekornya melilit lamun supaya tidak hanyut. Matanya bisa melirik ke dua arah berbeda sekaligus.",
		"Dari 1,5 sampai 35 cm",
		"Udang dan hewan sangat kecil",
		"Padang lamun, bakau, dan karang dangkal",
		"Tegak, berekor melilit, bersembunyi di dekat lamun.",
		"Seahorse"
	],
	[
		"mandarin",
		"Ikan Mandarin",
		"Synchiropus splendidus",
		"Ikan Karang",
		"Ikan kecil berwarna biru cerah tanpa sisik.",
		"Motifnya bergelombang biru, jingga, dan hijau seperti lukisan. Kulitnya tidak bersisik, tetapi dilapisi lendir tebal yang bau dan pahit bagi pemangsa. Ia pemalu, dan baru keluar dari sela karang menjelang malam. Birunya istimewa karena berasal dari pigmen, sesuatu yang jarang pada hewan.",
		"Sekitar 6 cm",
		"Udang kecil dan cacing",
		"Karang dangkal yang terlindung di Pasifik barat",
		"Mungil dan sangat berwarna, dekat dasar karang.",
		"Synchiropus_splendidus"
	],
	[
		"moorish",
		"Ikan Moorish Idol",
		"Zanclus cornutus",
		"Ikan Karang",
		"Bergaris hitam dan kuning, sirip punggungnya panjang.",
		"Sirip punggungnya memanjang seperti pita yang melambai. Ia satu-satunya anggota keluarganya yang masih hidup sampai sekarang. Moncongnya panjang untuk mengambil spons dari lubang karang. Biasanya ia berenang berdua atau bertiga.",
		"Sampai sekitar 23 cm",
		"Spons, alga, dan hewan kecil",
		"Terumbu karang Indo-Pasifik",
		"Ada pita putih panjang di punggungnya.",
		"Moorish_idol"
	],
	[
		"trigger",
		"Ikan Triggerfish",
		"Balistidae",
		"Ikan Karang",
		"Duri punggungnya bisa mengunci seperti pelatuk.",
		"Saat bahaya datang, ia masuk ke lubang karang lalu menegakkan duri punggungnya. Duri kedua mengunci duri pertama, sehingga ia tidak bisa ditarik keluar. Rahangnya kuat untuk memecah bulu babi dan kerang. Induknya berani mengusir penyelam yang mendekati sarang.",
		"Umumnya 20 sampai 50 cm",
		"Bulu babi, kerang, dan kepiting",
		"Terumbu karang dan laut lepas daerah tropis",
		"Bertotol putih besar, mulutnya kuning.",
		"Triggerfish"
	],
	[
		"kerapu",
		"Ikan Kerapu",
		"Epinephelinae",
		"Ikan Karang",
		"Pemburu bermulut besar yang menyergap dari celah terumbu.",
		"Kerapu berdiam di celah karang dan menunggu. Saat mangsa lewat, mulutnya terbuka mendadak dan air tersedot masuk bersama mangsanya. Banyak jenis kerapu lahir sebagai betina, lalu berubah menjadi jantan ketika sudah besar. Beberapa kerapu bahkan mengajak belut moray berburu bersama.",
		"Dari belasan cm sampai lebih dari 2 meter",
		"Ikan, gurita, dan udang",
		"Terumbu karang dan dasar berbatu",
		"Gemuk, bertotol cokelat, diam di dekat batu.",
		"Grouper"
	],
	[
		"tuna",
		"Ikan Tuna Sirip Kuning",
		"Thunnus albacares",
		"Ikan Pelagis",
		"Perenang cepat jarak jauh yang tubuhnya sebagian hangat.",
		"Bentuknya seperti torpedo, dengan sirip yang bisa dilipat rapat ke badan. Ototnya lebih hangat daripada air di sekitarnya, jadi ia kuat berenang jauh dan cepat. Tuna harus terus berenang supaya air mengalir melewati insangnya. Ia sering berenang bergerombol, kadang bersama lumba-lumba.",
		"Bisa lebih dari 2 meter",
		"Ikan kecil, cumi, dan udang",
		"Laut lepas daerah hangat, dekat permukaan",
		"Cepat seperti torpedo, siripnya kuning.",
		"Yellowfin_tuna"
	],
	[
		"barakuda",
		"Ikan Barakuda",
		"Sphyraena",
		"Ikan Pelagis",
		"Pemburu ramping bergigi tajam yang sangat cepat.",
		"Tubuhnya panjang dan berkilau perak. Ia diam mengambang, lalu melesat tiba-tiba ke arah mangsa. Rahang bawahnya lebih maju daripada rahang atas, dan giginya tajam. Barakuda muda suka berkumpul dalam rombongan besar yang berputar.",
		"Jenis terbesar bisa lebih dari 1,5 meter",
		"Ikan yang lebih kecil dan cumi",
		"Dekat permukaan, karang, dan lamun daerah tropis",
		"Panjang, perak, dan suka diam mengintai.",
		"Barracuda"
	],
	[
		"layaran",
		"Ikan Layaran",
		"Istiophorus",
		"Ikan Pelagis",
		"Salah satu ikan tercepat, sirip punggungnya selebar layar.",
		"Siripnya bisa dibuka seperti layar perahu untuk menggiring rombongan ikan kecil. Paruh panjangnya diayunkan ke kiri dan kanan untuk mengenai mangsa. Dulu kecepatannya ditulis lebih dari 100 km per jam, tetapi pengukuran baru menunjukkan ia biasanya jauh lebih pelan. Ia tetap termasuk pemburu yang sangat gesit.",
		"Sampai sekitar 3 meter",
		"Sarden, teri, dan cumi",
		"Laut lepas dekat permukaan",
		"Ada layar besar di punggungnya.",
		"Sailfish"
	],
	[
		"mola",
		"Ikan Mola-mola",
		"Mola mola",
		"Ikan Pelagis",
		"Salah satu ikan bertulang terberat, sering berjemur di permukaan.",
		"Bentuknya seperti kepala raksasa yang berenang karena tidak punya ekor biasa. Ia berbaring miring di permukaan untuk menghangatkan badan setelah menyelam ke air dingin. Saat itu burung laut kadang membantu mematuk parasit di kulitnya. Kerabatnya, Mola alexandrini, sekarang memegang rekor ikan bertulang terberat.",
		"Sekitar 1,8 meter, beratnya 247 sampai 1.000 kg",
		"Ubur-ubur, ikan kecil, dan cumi",
		"Laut lepas, naik turun dari permukaan ke air dalam",
		"Besar dan bulat, seperti ikan tanpa ekor.",
		"Ocean_sunfish"
	],
	[
		"terbang",
		"Ikan Terbang",
		"Exocoetidae",
		"Ikan Pelagis",
		"Meluncur di atas air untuk menghindari pemangsa.",
		"Ia tidak mengepak seperti burung. Ikan ini melompat kencang dari air, lalu membentangkan sirip dadanya yang lebar untuk meluncur. Dengan cara itu ia lolos dari tuna dan ikan besar lain. Masalahnya, di udara ada burung laut yang juga menunggu.",
		"Umumnya 15 sampai 30 cm",
		"Plankton",
		"Dekat permukaan laut hangat",
		"Sayapnya lebar, berenang dekat permukaan.",
		"Flying_fish"
	],
	[
		"manta",
		"Pari Manta",
		"Mobula birostris",
		"Ikan Bertulang Rawan",
		"Pari terbesar di dunia, penyaring plankton yang ramah.",
		"Lebar siripnya bisa mencapai sekitar 7 meter, tetapi makanannya plankton yang sangat kecil. Dua sirip di kepalanya menggulung untuk mengarahkan air ke mulut. Manta tidak punya duri sengat di ekornya. Pola di perutnya berbeda-beda, seperti sidik jari, sehingga peneliti bisa mengenali tiap manta.",
		"Lebar sampai sekitar 7 meter",
		"Plankton",
		"Laut lepas daerah hangat, sering dekat permukaan",
		"Melayang seperti terbang di laut lepas.",
		"Giant_oceanic_manta_ray"
	],
	[
		"paribintik",
		"Pari Bintik Biru",
		"Taeniura lymma",
		"Ikan Bertulang Rawan",
		"Menghuni dasar berpasir dengan bintik biru terang.",
		"Bintik biru di punggungnya memberi peringatan bahwa ekornya berduri dan berbisa. Siang hari ia berlindung di bawah karang. Saat air pasang di malam hari, rombongan kecil berenang ke pasir dangkal untuk mencari makan. Di atas pasir ia lebih suka kabur daripada menyengat.",
		"Lebar badan sampai 35 cm",
		"Cacing, udang, dan kepiting kecil",
		"Dari tepi pantai sampai sekitar 30 meter",
		"Gepeng di pasir, bertotol biru menyala.",
		"Bluespotted_ribbontail_ray"
	],
	[
		"parielang",
		"Pari Elang",
		"Myliobatidae",
		"Ikan Bertulang Rawan",
		"Berenang anggun seperti burung mengepakkan sayap.",
		"Siripnya runcing seperti sayap elang. Giginya rata dan kuat seperti batu gilingan, cocok untuk memecah kerang. Ia mengaduk pasir dengan moncongnya untuk mencari makan. Pari elang juga bisa melompat tinggi keluar dari air.",
		"Jenis terbesar bisa selebar 3 meter",
		"Kerang, siput, dan kepiting",
		"Laut lepas dan pesisir daerah hangat",
		"Terbang di air, punggungnya bertotol putih.",
		"Eagle_ray"
	],
	[
		"hiukarang",
		"Hiu Karang Sirip Hitam",
		"Carcharhinus melanopterus",
		"Ikan Bertulang Rawan",
		"Hiu yang sering berpatroli di perairan dangkal.",
		"Ujung siripnya hitam seperti dicelup tinta. Ia sering terlihat di air yang dangkal sekali, sampai sirip punggungnya muncul di permukaan. Hiu ini cenderung takut pada manusia. Dengan memakan ikan yang lemah, ia ikut menjaga terumbu tetap seimbang.",
		"Umumnya 1,6 meter",
		"Ikan kecil, cumi, dan udang",
		"Terumbu dangkal, biasanya hanya beberapa meter",
		"Ujung siripnya hitam.",
		"Blacktip_reef_shark"
	],
	[
		"hiupaus",
		"Hiu Paus",
		"Rhincodon typus",
		"Ikan Bertulang Rawan",
		"Ikan terbesar di dunia, pemakan plankton dan ikan kecil.",
		"Namanya memakai kata paus, tetapi ia adalah hiu, dan hiu adalah ikan. Mulutnya lebar sekali, namun ia hanya menyaring makanan kecil dari air. Totol putih di punggungnya berbeda pada tiap ekor. Hiu paus bisa ditemui di beberapa teluk Indonesia, misalnya Teluk Cenderawasih.",
		"Rekor terpanjang sekitar 18,8 meter",
		"Plankton, telur ikan, dan ikan kecil",
		"Laut lepas daerah hangat",
		"Raksasa bertotol putih yang tenang.",
		"Whale_shark"
	],
	[
		"hiuputih",
		"Hiu Putih Besar",
		"Carcharodon carcharias",
		"Ikan Bertulang Rawan",
		"Pemburu puncak dengan penciuman yang sangat tajam.",
		"Punggungnya abu-abu dan perutnya putih, sehingga sulit terlihat dari atas maupun dari bawah. Selain penciuman, ia punya indra yang merasakan listrik lemah dari tubuh mangsa. Giginya bergerigi dan terus berganti seumur hidup. Manusia bukan makanannya, dan serangan sangat jarang terjadi.",
		"Bisa mencapai sekitar 6 meter",
		"Ikan besar, anjing laut, dan bangkai paus",
		"Laut pesisir dan laut lepas di banyak negara",
		"Besar, perutnya putih, giginya segitiga.",
		"Great_white_shark"
	],
	[
		"hiumartil",
		"Hiu Martil",
		"Sphyrnidae",
		"Ikan Bertulang Rawan",
		"Kepalanya melebar sehingga pandangannya sangat luas.",
		"Matanya berada di kedua ujung kepala, jadi ia bisa melihat ke atas dan ke bawah sekaligus. Kepala lebarnya juga penuh indra perasa listrik, seperti alat pencari logam untuk menemukan pari di bawah pasir. Beberapa jenis berkumpul dalam rombongan besar pada siang hari.",
		"Jenis terbesar rata-rata 4 meter",
		"Pari, ikan, dan cumi",
		"Pesisir dan laut lepas daerah hangat",
		"Kepalanya berbentuk palu.",
		"Hammerhead_shark"
	],
	[
		"hiuperawat",
		"Hiu Perawat",
		"Ginglymostoma cirratum",
		"Ikan Bertulang Rawan",
		"Hiu tenang yang sering beristirahat di dasar berpasir.",
		"Siang hari ia berbaring bertumpuk dengan teman-temannya di dasar laut. Tidak seperti tuna, ia bisa memompa air ke insangnya sendiri, jadi boleh diam. Dua sungut di dekat mulutnya dipakai meraba makanan di pasir. Ia menyedot mangsa dengan kuat seperti penyedot debu.",
		"Sampai sekitar 3 meter",
		"Udang, kepiting, gurita, dan ikan",
		"Dasar laut dangkal Atlantik dan Pasifik timur",
		"Cokelat, malas, dan suka rebahan di pasir.",
		"Nurse_shark"
	],
	[
		"lumba",
		"Lumba-lumba Hidung Botol",
		"Tursiops truncatus",
		"Mamalia Laut",
		"Cerdas dan memakai ekolokasi untuk mencari jalan dan mangsa.",
		"Lumba-lumba mengeluarkan bunyi klik, lalu mendengarkan gemanya untuk tahu apa yang ada di depan. Itu namanya ekolokasi. Untuk mengobrol, ia lebih banyak memakai siulan, dan tiap ekor punya siulan khas seperti nama. Ia bernapas dengan paru-paru, jadi harus naik ke permukaan.",
		"Umumnya 2,5 sampai 3,5 meter",
		"Ikan dan cumi",
		"Pesisir dan laut lepas daerah hangat dan sedang",
		"Suka tersenyum dan melompat dekat permukaan.",
		"Common_bottlenose_dolphin"
	],
	[
		"bungkuk",
		"Paus Bungkuk",
		"Megaptera novaeangliae",
		"Mamalia Laut",
		"Terkenal dengan nyanyian dan lompatannya.",
		"Pejantan menyanyikan lagu panjang yang bisa terdengar sangat jauh di dalam air. Sirip dadanya paling panjang di antara semua paus, kira-kira sepertiga panjang tubuhnya. Rombongannya bisa berburu bersama dengan membuat jaring gelembung. Tiap tahun ia berpindah ribuan kilometer antara laut dingin dan laut hangat.",
		"Dewasa 14 sampai 17 meter",
		"Krill dan ikan kecil",
		"Semua samudra, umumnya di atas 80 meter",
		"Sirip dadanya sangat panjang, dan ia bernyanyi.",
		"Humpback_whale"
	],
	[
		"pausbiru",
		"Paus Biru",
		"Balaenoptera musculus",
		"Mamalia Laut",
		"Hewan terbesar yang pernah hidup di Bumi.",
		"Paus biru lebih berat daripada dinosaurus mana pun yang kita kenal. Lidahnya saja bisa seberat seekor gajah. Hebatnya, tubuh sebesar itu tumbuh dari krill yang kecil. Mulutnya tidak bergigi, tetapi punya lembaran saringan yang disebut balin.",
		"Sampai sekitar 30 meter, beratnya bisa 190 ton",
		"Krill",
		"Laut lepas di hampir semua samudra",
		"Paling besar dari semuanya, di laut lepas.",
		"Blue_whale"
	],
	[
		"orca",
		"Paus Pembunuh (Orca)",
		"Orcinus orca",
		"Mamalia Laut",
		"Berburu berkelompok dengan strategi yang rumit.",
		"Walau dipanggil paus, orca adalah anggota terbesar keluarga lumba-lumba. Ia hidup bersama keluarganya dan belajar cara berburu dari induknya. Tiap kelompok punya panggilan suara sendiri, seperti logat daerah. Bercak putih di dekat matanya bukan mata, melainkan corak kulit.",
		"Sampai sekitar 8 meter",
		"Ikan, anjing laut, dan hiu, tergantung kelompoknya",
		"Semua samudra, dari kutub sampai tropis",
		"Hitam putih, siripnya tinggi menjulang.",
		"Orca"
	],
	[
		"dugong",
		"Dugong",
		"Dugong dugon",
		"Mamalia Laut",
		"Mamalia pemakan lamun yang tenang.",
		"Dugong sering disebut sapi laut karena kerjanya merumput lamun. Moncongnya menghadap ke bawah, pas untuk mencabut lamun sampai ke akarnya. Ia mamalia, jadi harus naik untuk bernapas dan menyusui anaknya. Kerabat darat terdekatnya adalah gajah. Dugong dilindungi di Indonesia.",
		"Jarang lebih dari 3 meter",
		"Lamun",
		"Padang lamun dangkal Indo-Pasifik barat",
		"Gemuk dan ramah, sedang merumput di padang lamun.",
		"Dugong"
	],
	[
		"penyu",
		"Penyu Hijau",
		"Chelonia mydas",
		"Reptil Laut",
		"Pemakan lamun dan alga yang bermigrasi jauh.",
		"Penyu bernapas dengan paru-paru, jadi ia harus naik ke permukaan. Setelah dewasa, induk betina berenang jauh untuk bertelur, biasanya di daerah pantai tempat ia menetas dulu. Hangatnya pasir menentukan apakah anaknya jantan atau betina. Kantong plastik berbahaya baginya karena mirip ubur-ubur.",
		"Panjang tempurung 78 sampai 112 cm",
		"Lamun dan alga, saat muda juga hewan kecil",
		"Laut tropis dan subtropis",
		"Perenang bertempurung di atas terumbu.",
		"Green_sea_turtle"
	],
	[
		"penyusisik",
		"Penyu Sisik",
		"Eretmochelys imbricata",
		"Reptil Laut",
		"Paruhnya runcing untuk mengambil spons di karang.",
		"Paruhnya melengkung seperti paruh elang, pas untuk mencabut spons dari celah karang. Spons punya zat beracun, tetapi penyu ini tahan. Tempurungnya bercorak indah, dan karena itulah ia dulu banyak diburu. Sekarang ia sangat terancam punah dan harus dijaga.",
		"Sampai sekitar 1 meter, berat rata-rata 80 kg",
		"Spons, anemon, dan ubur-ubur",
		"Terumbu karang tropis",
		"Paruhnya runcing, tempurungnya bergerigi.",
		"Hawksbill_sea_turtle"
	],
	[
		"ularlaut",
		"Ular Laut Berbelang",
		"Laticauda",
		"Reptil Laut",
		"Berbisa kuat, tetapi umumnya pemalu.",
		"Ekornya pipih seperti dayung untuk berenang. Ia berburu di laut, lalu naik ke darat untuk beristirahat, mencerna makanan, dan bertelur. Bisanya kuat, tetapi ia jarang menggigit manusia. Kalau bertemu, cukup lihat dari jauh dan biarkan lewat.",
		"Umumnya sekitar 1 meter",
		"Belut dan ikan kecil",
		"Pesisir dan karang, menyelam sampai 80 meter",
		"Panjang dan belang hitam putih.",
		"Sea_krait"
	],
	[
		"uburbulan",
		"Ubur-ubur Bulan",
		"Aurelia aurita",
		"Invertebrata",
		"Tubuhnya bening dengan empat cincin di tengah.",
		"Empat cincin di tengah payungnya adalah organ untuk berkembang biak. Ubur-ubur tidak punya otak, tulang, atau jantung. Ia berdenyut pelan dan banyak mengikuti arus. Sengatannya lemah bagi manusia, tetapi cukup untuk menangkap plankton.",
		"Lebar payung umumnya 25 sampai 40 cm",
		"Plankton",
		"Dekat permukaan dan pesisir",
		"Bening, bulat, ada empat cincin.",
		"Aurelia_aurita"
	],
	[
		"bintangbiru",
		"Bintang Laut Biru",
		"Linckia laevigata",
		"Invertebrata",
		"Bisa menumbuhkan lagi lengan yang putus.",
		"Lima lengannya bulat dan biru cerah. Kalau satu lengan putus, lengan baru bisa tumbuh kembali. Di bawah tubuhnya ada ratusan kaki kecil seperti selang untuk berjalan sangat pelan. Bintang laut bukan ikan, dan ia tidak punya otak seperti kita.",
		"Lebar sampai 30 cm",
		"Alga dan sisa-sisa makanan",
		"Laut dangkal Indo-Pasifik",
		"Bintang biru yang menempel di dasar.",
		"Linckia_laevigata"
	],
	[
		"bulubabi",
		"Bulu Babi",
		"Echinoidea",
		"Invertebrata",
		"Tubuh bulat berduri yang melindunginya dari pemangsa.",
		"Durinya bisa digerakkan untuk melindungi diri dan membantu berjalan. Mulutnya ada di bawah, dengan lima gigi yang terus tumbuh. Ia memakan alga sehingga karang tidak tertutup. Hati-hati, jangan sampai menginjaknya karena durinya mudah patah di kulit.",
		"Badannya umumnya 3 sampai 10 cm, belum termasuk duri",
		"Alga",
		"Semua samudra, dari tepi pantai sampai laut dalam",
		"Bola hitam penuh duri.",
		"Sea_urchin"
	],
	[
		"teripang",
		"Teripang",
		"Holothuroidea",
		"Invertebrata",
		"Pembersih dasar laut yang mengolah pasir.",
		"Teripang seperti petugas kebersihan laut. Ia menelan pasir, mengambil sisa makanan di dalamnya, lalu mengeluarkan pasir yang sudah bersih. Kalau diserang, sebagian jenis mengeluarkan isi perutnya yang lengket, lalu menumbuhkannya lagi. Ia masih saudara jauh bintang laut dan bulu babi.",
		"Umumnya 10 sampai 30 cm",
		"Sisa makhluk hidup di dalam pasir",
		"Dasar laut di seluruh dunia",
		"Seperti mentimun berbintil di pasir.",
		"Sea_cucumber"
	],
	[
		"gurita",
		"Gurita Karang",
		"Octopus vulgaris",
		"Invertebrata",
		"Sangat cerdas dan ahli menyamar dengan mengubah warna.",
		"Gurita punya tiga jantung, delapan lengan, dan darah berwarna biru. Kulitnya bisa berubah warna dan tekstur dalam sekejap supaya mirip batu. Ia bisa memecahkan teka-teki dan membuka tutup toples. Jenis yang namanya tertulis di sini hidup di Atlantik timur dan Laut Tengah, sedangkan Indonesia punya banyak kerabatnya.",
		"Lengan sampai sekitar 1 meter",
		"Kepiting, kerang, dan ikan",
		"Dasar berbatu dan karang dangkal",
		"Delapan lengan, pandai menyamar di dasar.",
		"Octopus_vulgaris"
	],
	[
		"cumikarang",
		"Cumi-cumi Karang",
		"Sepioteuthis lessoniana",
		"Invertebrata",
		"Sirip lebarnya ada di sepanjang sisi tubuh.",
		"Siripnya bergelombang hampir sepanjang badan, sehingga ia bisa melayang maju dan mundur. Kulitnya berkedip dan berganti pola untuk berbicara dengan cumi lain. Ia tumbuh sangat cepat, tetapi umurnya kurang dari satu tahun. Kalau kaget, ia menyemburkan air dan melesat mundur.",
		"Panjang badan sampai sekitar 33 cm",
		"Ikan kecil dan udang",
		"Pesisir dan karang Indo-Pasifik",
		"Siripnya lebar, melayang berkelompok.",
		"Bigfin_reef_squid"
	],
	[
		"kima",
		"Kerang Raksasa (Kima)",
		"Tridacna gigas",
		"Invertebrata",
		"Kerang terbesar, bibirnya berwarna cerah.",
		"Di bibirnya yang berwarna-warni tinggal alga kecil. Alga itu membuat makanan dari cahaya matahari dan membaginya dengan kima. Setelah menempel di dasar, kima tidak berpindah lagi. Cangkangnya menutup pelan, jadi cerita kima memakan penyelam tidak benar. Kima dilindungi di Indonesia.",
		"Lebar sampai 120 cm, berat lebih dari 200 kg",
		"Gula dari alga dan plankton",
		"Karang dangkal, sampai sekitar 20 meter",
		"Cangkang besar dengan bibir biru ungu.",
		"Giant_clam"
	],
	[
		"mantis",
		"Udang Mantis",
		"Stomatopoda",
		"Invertebrata",
		"Pukulannya sangat cepat dan penglihatannya luar biasa.",
		"Pukulannya begitu cepat sampai muncul gelembung di air, dan cangkang keras pun pecah. Matanya punya sampai 12 atau lebih jenis penangkap warna, sedangkan mata manusia hanya tiga. Ia tinggal di lubang yang dijaganya. Walau namanya udang, ia bukan udang dan bukan belalang.",
		"Umumnya sekitar 10 cm",
		"Kepiting, kerang, dan ikan kecil",
		"Lubang di pasir dan karang dangkal",
		"Warna-warni, matanya menonjol dan berputar.",
		"Mantis_shrimp"
	],
	[
		"lamun",
		"Lamun (Seagrass)",
		"Posidonia oceanica",
		"Tumbuhan Laut",
		"Tumbuhan berbunga sejati di laut, rumah bagi ikan kecil.",
		"Lamun bukan rumput laut. Ia tumbuhan sungguhan yang punya akar, daun, dan bunga. Padang lamun menjadi tempat bayi ikan bersembunyi serta makanan dugong dan penyu. Lamun juga menyimpan banyak karbon. Posidonia oceanica hanya tumbuh di Laut Tengah, sedangkan Indonesia punya jenis lamun lain, misalnya Enhalus.",
		"Daunnya bisa lebih dari 1 meter",
		"Membuat makanan sendiri dari cahaya matahari",
		"Pasir dangkal yang kena cahaya matahari",
		"Hijau dan melambai di pasir, berbunga.",
		"Posidonia_oceanica"
	]
];
var SENJA = [
	[
		"lentera",
		"Ikan Lentera",
		"Myctophidae",
		"Ikan Mesopelagik",
		"Punya organ cahaya di sepanjang sisi tubuh.",
		"Titik cahaya di perutnya menyamarkan bayangan tubuh dari pemangsa di bawah. Pola titiknya berbeda pada tiap jenis, seperti seragam. Banyak ikan lentera naik mencari makan pada malam hari, lalu turun lagi saat pagi. Jumlahnya sangat banyak, jadi ia makanan penting bagi paus, tuna, dan penguin.",
		"Umumnya kurang dari 15 cm",
		"Plankton hewan",
		"Siang 300 sampai 1.500 meter, malam 10 sampai 100 meter",
		"Titik-titik cahaya berbaris di badan.",
		"Lanternfish"
	],
	[
		"todak",
		"Ikan Todak",
		"Xiphias gladius",
		"Ikan Pelagis Dalam",
		"Paruh panjangnya tajam untuk memburu cumi dan ikan.",
		"Paruhnya pipih seperti pedang dan diayunkan untuk melukai mangsa. Ikan ini punya pemanas khusus untuk mata dan otaknya, jadi penglihatannya tetap tajam di air dingin. Ketika dewasa, gigi dan sisiknya hilang. Siang ia berburu di air dalam, malam ia naik ke atas.",
		"Umumnya 3 meter, terpanjang 4,55 meter",
		"Cumi dan ikan",
		"Dari permukaan sampai sekitar 550 meter, kadang jauh lebih dalam",
		"Membawa pedang di hidungnya.",
		"Swordfish"
	],
	[
		"kapak",
		"Ikan Mata Kapak",
		"Sternoptychinae",
		"Ikan Mesopelagik",
		"Tubuhnya pipih dan mengilap untuk menyamarkan bayangan.",
		"Badannya setipis mata kapak dan berkilau seperti cermin. Perutnya bercahaya ke bawah, mirip cahaya dari permukaan, sehingga bayangannya hilang. Cara menyamar ini disebut kontra-iluminasi. Matanya besar dan menghadap ke atas untuk mencari makanan.",
		"Umumnya beberapa cm sampai 12 cm",
		"Plankton hewan",
		"Umumnya 200 sampai 1.000 meter",
		"Cahayanya di perut, menyorot ke bawah.",
		"Marine_hatchetfish"
	],
	[
		"bristle",
		"Ikan Bristlemouth",
		"Cyclothone",
		"Ikan Mesopelagik",
		"Hewan bertulang belakang yang jumlahnya paling banyak di Bumi.",
		"Namanya berarti mulut sikat, karena giginya kecil dan rapat. Hampir tidak ada orang yang pernah melihatnya langsung, padahal jumlahnya diperkirakan sampai seribu triliun ekor. Badannya kecil dan tubuhnya bisa bercahaya. Kalau semua ikan ini dihitung, manusia kalah jauh.",
		"Umumnya 2,5 sampai 7,5 cm",
		"Hewan mungil",
		"Umumnya lebih dalam dari 300 meter",
		"Kecil sekali, mulutnya lebar, dan ramai.",
		"Cyclothone"
	],
	[
		"barreleye",
		"Ikan Barreleye",
		"Macropinna microstoma",
		"Ikan Mesopelagik",
		"Kepalanya bening dan matanya menghadap ke atas.",
		"Dua kubah hijau di dalam kepalanya adalah mata, bukan otak. Mata itu berbentuk tabung dan bisa berputar dari arah atas ke depan. Bagian di atas mulut yang tampak seperti mata sebenarnya lubang hidung. Kepala beningnya mungkin melindungi mata saat ia mencuri makanan dari siphonophore.",
		"Sekitar 15 cm",
		"Hewan kecil dan potongan ubur-ubur",
		"Sekitar 600 sampai 800 meter",
		"Kepalanya bening seperti helm kaca.",
		"Barreleye"
	],
	[
		"viperfish",
		"Ikan Viperfish",
		"Chauliodus",
		"Ikan Mesopelagik",
		"Taringnya terlalu panjang untuk masuk ke dalam mulut.",
		"Taringnya melengkung sampai mendekati mata ketika mulut ditutup. Di ujung sirip punggungnya ada cahaya kecil untuk menarik mangsa. Engsel rahangnya lentur, jadi mulutnya bisa terbuka sangat lebar. Perutnya juga bercahaya untuk menyamar.",
		"Sampai sekitar 30 cm",
		"Ikan kecil dan udang",
		"Zona sedang, naik saat malam",
		"Taring panjang dan punggung bersisik perak.",
		"Viperfish"
	],
	[
		"lancet",
		"Ikan Lancetfish",
		"Alepisaurus",
		"Ikan Mesopelagik",
		"Pemburu ramping dengan sirip punggung setinggi layar.",
		"Nama ilmiahnya berarti kadal tanpa sisik. Sirip punggungnya lebar seperti layar, walau peneliti belum yakin apa gunanya. Ia memakan apa saja, bahkan sesamanya. Isi perutnya sering masih utuh, sehingga membantu ilmuwan mengetahui hewan apa saja yang hidup di dalam laut.",
		"Sampai 2 meter",
		"Ikan, cumi, dan udang",
		"Laut lepas, dari dekat permukaan sampai laut dalam",
		"Panjang, licin, bersirip layar.",
		"Lancetfish"
	],
	[
		"oarfish",
		"Ikan Oarfish",
		"Regalecus glesne",
		"Ikan Mesopelagik",
		"Ikan bertulang terpanjang di dunia, seperti pita perak.",
		"Tubuhnya pipih panjang dengan sirip merah dari kepala sampai ekor. Dulu pelaut yang melihatnya mungkin mengira itu naga laut. Ia sering berenang tegak dengan sirip yang bergelombang. Ia tidak bergigi dan hanya menyaring makanan kecil, jadi tidak berbahaya.",
		"Yang tercatat resmi sekitar 8 meter",
		"Krill dan plankton",
		"Laut lepas, biasanya ratusan meter di bawah",
		"Pita perak raksasa bermahkota merah.",
		"Giant_oarfish"
	],
	[
		"coelacanth",
		"Ikan Coelacanth",
		"Latimeria chalumnae",
		"Ikan Purba",
		"Ikan purba yang dulu dikira sudah punah.",
		"Kelompok ikan ini dikira punah bersama dinosaurus, sampai seekor ditemukan hidup tahun 1938 di Afrika Selatan. Siripnya bertangkai dan bergerak bergantian, seperti sedang berjalan. Kerabat dekatnya, Latimeria menadoensis, hidup di perairan Sulawesi. Siang hari ia berlindung di gua dan tebing.",
		"Bisa sampai 2 meter",
		"Ikan dan cumi",
		"Tebing dan gua, umumnya 150 sampai 250 meter",
		"Biru berbintik putih, dekat tebing.",
		"West_Indian_Ocean_coelacanth"
	],
	[
		"wolffish",
		"Ikan Wolf-fish",
		"Anarhichadidae",
		"Ikan Mesopelagik",
		"Giginya kuat untuk memecah cangkang kerang dan kepiting.",
		"Gigi depannya seperti taring serigala, dan gigi belakangnya seperti penggiling. Karena sering memecah cangkang, giginya aus lalu berganti baru. Darahnya punya zat antibeku alami sehingga ia tahan di air yang sangat dingin. Sang ayah menjaga telur sampai menetas.",
		"Jenis terbesar bisa lebih dari 2 meter",
		"Kerang, kepiting, dan bulu babi",
		"Dasar berbatu laut dingin di utara",
		"Berwajah galak, giginya besar, dekat batu.",
		"Anarhichadidae"
	],
	[
		"opah",
		"Ikan Opah (Moonfish)",
		"Lampris guttatus",
		"Ikan Mesopelagik",
		"Ikan pertama yang diketahui seluruh tubuhnya berdarah hangat.",
		"Badannya bulat seperti bulan dan siripnya merah. Ia mengepakkan sirip dadanya terus-menerus, dan gerakan itu menghasilkan panas. Pembuluh darah khusus di insangnya menjaga panas tidak hilang. Karena hangat, ia bisa berenang lebih gesit daripada mangsanya di air dingin.",
		"Sampai 2 meter",
		"Cumi dan ikan kecil",
		"Laut lepas, 50 sampai 500 meter",
		"Bulat seperti bulan, siripnya merah.",
		"Lampris_guttatus"
	],
	[
		"snipe",
		"Ikan Snipe Eel",
		"Nemichthyidae",
		"Ikan Mesopelagik",
		"Belut sangat ramping dengan rahang tipis melengkung.",
		"Ujung rahangnya melengkung menjauh, jadi mulutnya tidak bisa tertutup rapat. Rahang ini membantu menjerat kaki dan sungut udang kecil. Badannya bisa sepanjang satu meter lebih, tetapi beratnya kadang hanya setara sebutir apel. Ia melayang di air dan jarang ke dasar.",
		"1 sampai 2 meter, beratnya hanya 80 sampai 400 gram",
		"Udang kecil",
		"Umumnya 300 sampai 600 meter",
		"Setipis tali, paruhnya melengkung.",
		"Snipe_eel"
	],
	[
		"dragon",
		"Ikan Dragonfish Hitam",
		"Idiacanthus atlanticus",
		"Ikan Mesopelagik",
		"Pemburu hitam yang memancarkan cahaya sendiri di laut gelap.",
		"Betinanya hitam, bertaring, dan punya sungut bercahaya di dagu untuk memancing mangsa. Jantannya jauh lebih kecil, hanya sekitar 4 cm, dan tidak punya taring. Anaknya punya mata di ujung tangkai panjang. Cahaya merah untuk melihat mangsa dimiliki kerabatnya, yaitu Stoplight Loosejaw.",
		"Betina sampai 40 cm, jantan sekitar 4 cm",
		"Ikan kecil",
		"Laut belahan selatan, sampai 2.000 meter",
		"Hitam pekat, dagunya berlampu.",
		"Idiacanthus_atlanticus"
	],
	[
		"ribbon",
		"Ikan Ribbonfish",
		"Trachipteridae",
		"Ikan Mesopelagik",
		"Tubuhnya pipih panjang dan sering berenang tegak.",
		"Ikan pita ini berdiri tegak di dalam air sambil menggerakkan sirip merahnya. Dengan posisi itu, bayangannya terlihat lebih kecil dari bawah. Bentuk tubuhnya berubah banyak dari kecil sampai dewasa. Ia jarang terlihat manusia, jadi masih banyak yang belum kita ketahui.",
		"Umumnya 1,5 sampai 3,5 meter",
		"Cumi, ikan kecil, dan udang",
		"Laut lepas zona sedang",
		"Pita perak bertotol, bersirip merah.",
		"Ribbonfish"
	],
	[
		"hiulentera",
		"Hiu Lentera",
		"Etmopteridae",
		"Hiu Laut Dalam",
		"Hiu kecil yang kulitnya memancarkan cahaya lembut.",
		"Perutnya bercahaya biru untuk menghapus bayangannya dari bawah. Salah satu anggotanya, hiu lentera kerdil, termasuk hiu terkecil di dunia dan muat di tangan. Matanya besar untuk menangkap sedikit cahaya. Di depan sirip punggungnya ada duri pelindung.",
		"Umumnya kurang dari 90 cm",
		"Cumi, udang, dan ikan kecil",
		"Laut dalam di seluruh dunia",
		"Hiu mungil, perutnya menyala biru.",
		"Etmopteridae"
	],
	[
		"cookie",
		"Hiu Cookiecutter",
		"Isistius brasiliensis",
		"Hiu Laut Dalam",
		"Menggigit potongan bulat dari paus dan ikan besar.",
		"Ia menempel dengan bibirnya, lalu berputar, sehingga bekas gigitannya bulat seperti cetakan kue. Hewan besar yang digigit biasanya tetap hidup dan lukanya sembuh. Perutnya bercahaya hijau. Setiap malam ia naik sampai sekitar 3 kilometer, lalu turun lagi saat pagi.",
		"Hanya 42 sampai 56 cm",
		"Potongan kecil hewan besar dan cumi",
		"Siang 1.000 sampai 3.700 meter, malam di atas 85 meter",
		"Seperti cerutu, perutnya hijau menyala.",
		"Cookiecutter_shark"
	],
	[
		"goblin",
		"Hiu Goblin",
		"Mitsukurina owstoni",
		"Hiu Laut Dalam",
		"Moncongnya panjang dan rahangnya bisa menjulur cepat.",
		"Moncong pipihnya penuh indra yang merasakan listrik lemah dari mangsa. Saat mangsa dekat, rahangnya terlontar ke depan seperti ketapel. Kulitnya merah muda karena pembuluh darahnya terlihat dari luar. Keluarganya sudah ada sejak sekitar 125 juta tahun lalu.",
		"Umumnya 3 sampai 4 meter",
		"Ikan, cumi, dan udang",
		"Lereng laut, lebih dalam dari 100 meter",
		"Merah muda, hidungnya panjang pipih.",
		"Goblin_shark"
	],
	[
		"megamouth",
		"Hiu Megamouth",
		"Megachasma pelagios",
		"Hiu Laut Dalam",
		"Hiu langka bermulut sangat lebar, penyaring plankton.",
		"Baru ditemukan tahun 1976, dan sampai sekarang yang tercatat baru sekitar 300 ekor. Ia berenang pelan dengan mulut terbuka untuk menyaring makanan. Siang ia berada di air dalam, malam ia naik mengikuti plankton. Hiu ini pernah ditemukan juga di perairan Indonesia.",
		"Umumnya 4 sampai 5,5 meter",
		"Krill dan plankton",
		"Laut lepas, naik turun setiap hari",
		"Mulutnya selebar kepalanya.",
		"Megamouth_shark"
	],
	[
		"hiuenam",
		"Hiu Enam Insang",
		"Hexanchus griseus",
		"Hiu Laut Dalam",
		"Hiu purba dengan enam celah insang di tiap sisi.",
		"Kebanyakan hiu punya lima celah insang, tetapi hiu ini punya enam. Bentuknya mirip hiu yang hidup jutaan tahun lalu. Matanya hijau dan peka cahaya. Siang ia berada di dasar yang gelap, lalu malam naik untuk berburu.",
		"Bisa sampai 5,5 meter",
		"Ikan, pari, cumi, dan bangkai",
		"Umumnya 180 sampai 1.100 meter",
		"Besar, matanya hijau. Hitung insangnya!",
		"Bluntnose_sixgill_shark"
	],
	[
		"cumikunang",
		"Cumi Kunang-kunang",
		"Watasenia scintillans",
		"Cephalopoda",
		"Menghasilkan kilauan biru terang di sekujur tubuhnya.",
		"Tubuh kecilnya penuh titik cahaya, dan yang paling terang ada di ujung lengannya. Setiap musim semi, ribuan ekor naik ke pantai Toyama di Jepang untuk bertelur. Laut di sana jadi berkilau biru. Cahayanya dipakai untuk menyamar, memancing mangsa, dan memberi tanda.",
		"Sekitar 7,5 cm",
		"Udang dan plankton hewan",
		"Siang 300 sampai 400 meter, malam 20 sampai 60 meter",
		"Kecil, bertabur cahaya biru.",
		"Firefly_squid"
	],
	[
		"cumikaca",
		"Cumi Kaca",
		"Cranchiidae",
		"Cephalopoda",
		"Tubuhnya hampir bening untuk bersembunyi.",
		"Badannya bening, jadi yang terlihat hanya mata dan organ pencernaannya. Di bawah matanya ada lampu kecil untuk menghapus bayangan mata itu. Tubuhnya berisi cairan yang lebih ringan dari air laut, sehingga ia melayang tanpa lelah. Cumi-cumi kolosal ternyata juga anggota keluarga ini.",
		"Umumnya mulai dari 10 cm",
		"Plankton hewan dan ikan kecil",
		"Muda di dekat permukaan, dewasa di air dalam",
		"Bening seperti balon kaca.",
		"Cranchiidae"
	],
	[
		"humboldt",
		"Cumi Humboldt",
		"Dosidicus gigas",
		"Cephalopoda",
		"Pemburu gesit yang berubah merah dan putih dengan cepat.",
		"Kulitnya berkedip merah dan putih, mungkin untuk berbicara dengan kawanannya. Ia bergerak dalam rombongan besar yang bisa berisi ratusan ekor. Di lengannya ada mangkuk isap bergigi. Umurnya pendek, hanya sekitar satu sampai dua tahun, tetapi ia tumbuh besar dengan cepat.",
		"Panjang badan sampai 1,5 meter",
		"Ikan, udang, dan cumi lain",
		"Pasifik timur, umumnya 200 sampai 700 meter",
		"Besar dan merah, berburu ramai-ramai.",
		"Humboldt_squid"
	],
	[
		"vampir",
		"Cumi Vampir",
		"Vampyroteuthis infernalis",
		"Cephalopoda",
		"Hidup dari salju laut, bukan darah.",
		"Namanya seram, tetapi ia tidak mengisap darah. Makanannya salju laut, yaitu remah-remah yang jatuh dari atas. Ia tahan di air yang oksigennya sangat sedikit. Kalau terancam, ia membalik jubahnya dan menyemburkan lendir bercahaya. Ia bukan cumi dan bukan gurita, tetapi punya kelompok sendiri.",
		"Sekitar 30 cm",
		"Salju laut",
		"Banyak ditemukan di 600 sampai 900 meter",
		"Cahaya biru berkelip di ujung lengannya.",
		"Vampire_squid"
	],
	[
		"nautilus",
		"Nautilus",
		"Nautilidae",
		"Cephalopoda",
		"Bercangkang spiral dengan ruang berisi gas.",
		"Cangkangnya punya banyak kamar. Nautilus mengatur gas dan cairan di kamar itu untuk naik atau turun, mirip kapal selam. Ia kerabat cumi dan gurita, tetapi tentakelnya bisa lebih dari 90. Kerabat purbanya sudah berenang di laut jauh sebelum ada dinosaurus.",
		"Cangkangnya 10 sampai 25 cm",
		"Bangkai ikan, udang, dan kepiting",
		"Lereng karang Indo-Pasifik, sampai ratusan meter",
		"Rumah spiral bergaris yang berenang mundur.",
		"Nautilus"
	],
	[
		"guritakaca",
		"Gurita Kaca",
		"Vitreledonella richardi",
		"Cephalopoda",
		"Hampir tembus pandang, hanya organ dalamnya yang samar.",
		"Kulitnya bening, jadi yang terlihat hanya mata, saraf, dan organ pencernaannya. Matanya berbentuk memanjang supaya bayangannya kecil dari bawah. Induk betina mengerami telur di antara lengannya. Hewan ini jarang sekali direkam hidup-hidup.",
		"Sampai sekitar 45 cm",
		"Diduga hewan kecil di sekitarnya",
		"Laut tropis dan subtropis, zona sedang dan dalam",
		"Lengannya delapan, badannya bening.",
		"Glass_octopus"
	],
	[
		"krill",
		"Udang Krill",
		"Euphausiacea",
		"Crustacea",
		"Makanan utama paus dan banyak hewan lain.",
		"Kecil-kecil, tetapi rombongannya bisa terlihat dari pesawat. Berat semua krill Antarktika diperkirakan sekitar 379 juta ton. Paus, penguin, anjing laut, dan ikan bergantung padanya. Banyak jenis krill punya organ cahaya biru, dan naik ke permukaan setiap malam.",
		"Umumnya 1 sampai 2 cm, krill Antarktika sampai 6 cm",
		"Fitoplankton dan plankton hewan",
		"Semua samudra",
		"Udang mungil jingga yang berombongan.",
		"Krill"
	],
	[
		"mahkota",
		"Ubur-ubur Mahkota",
		"Coronatae",
		"Invertebrata",
		"Berkilat ketika disentuh, payungnya beralur seperti mahkota.",
		"Ada alur dalam yang melingkari payungnya, sehingga bentuknya seperti mahkota. Saat disentuh, payungnya menyala. Cahaya itu bisa mengejutkan atau membingungkan pemangsa. Banyak jenisnya tinggal di laut dalam, dan sebagian berwarna merah tua.",
		"Umumnya beberapa cm sampai belasan cm",
		"Plankton hewan",
		"Banyak di laut dalam",
		"Payungnya bertingkat dan bercahaya melingkar.",
		"Crown_jellyfish"
	],
	[
		"sisir",
		"Ubur-ubur Sisir",
		"Ctenophora",
		"Invertebrata",
		"Baris rambut halusnya membiaskan cahaya jadi pelangi.",
		"Walau dipanggil ubur-ubur, ia berasal dari kelompok yang berbeda dan tidak menyengat. Ia berenang dengan delapan baris rambut halus yang berdenyut seperti sisir. Warna pelanginya muncul karena cahaya terpecah di rambut itu, bukan karena ia menyala. Ia hewan terbesar yang berenang memakai rambut halus.",
		"Dari beberapa mm sampai 1,5 meter",
		"Plankton hewan",
		"Semua lautan",
		"Ada garis pelangi yang berjalan di badannya.",
		"Ctenophora"
	],
	[
		"siphon",
		"Siphonophore",
		"Siphonophorae",
		"Koloni Laut",
		"Koloni seperti rantai panjang yang bercahaya.",
		"Kelihatannya seperti satu hewan, padahal ia koloni dari banyak bagian kecil. Ada yang tugasnya berenang, ada yang menangkap makanan, dan ada yang mencerna. Semuanya tumbuh dari satu telur. Beberapa jenis bisa lebih panjang daripada paus biru.",
		"Sebagian jenis bisa puluhan meter",
		"Udang kecil dan ikan",
		"Banyak di laut lepas dan laut dalam",
		"Rantai cahaya yang sangat panjang.",
		"Siphonophorae"
	],
	[
		"salp",
		"Salp (Salpa)",
		"Salpidae",
		"Invertebrata",
		"Hewan bening berbentuk tong yang menyaring fitoplankton.",
		"Salp memompa air melewati tubuhnya. Sekali pompa, ia bergerak maju sekaligus menyaring makanan. Ia sering berbaris membentuk rantai panjang. Walau mirip ubur-ubur, salp justru lebih dekat kekerabatannya dengan hewan bertulang belakang, termasuk kita.",
		"Umumnya 1 sampai 10 cm",
		"Fitoplankton",
		"Laut lepas di seluruh dunia",
		"Tong-tong bening yang berbaris.",
		"Salp"
	],
	[
		"pyrosome",
		"Pyrosome",
		"Pyrosoma",
		"Koloni Laut",
		"Koloni berbentuk tabung yang bercahaya.",
		"Namanya berarti tubuh api, karena cahayanya terang kebiruan. Satu tabung berisi ratusan sampai ribuan hewan kecil yang hidup bersama. Mereka menyedot air dari luar, menyaring makanan, lalu mengeluarkan air ke dalam tabung sehingga koloni terdorong maju. Kalau satu menyala, tetangganya ikut menyala.",
		"Dari beberapa cm, jenis besar bisa belasan meter",
		"Plankton",
		"Umumnya lapisan atas laut hangat, sebagian lebih dalam",
		"Tabung berbintil yang menyala bersama.",
		"Pyrosome"
	],
	[
		"paus",
		"Paus Sperma",
		"Physeter macrocephalus",
		"Mamalia Laut",
		"Menyelam dalam untuk berburu cumi raksasa.",
		"Ia hewan bergigi terbesar di dunia, dan kepalanya sepertiga panjang tubuh. Ia berburu di tempat gelap dengan bunyi klik yang sangat keras. Sekali menyelam bisa sekitar 45 menit sebelum naik untuk bernapas. Saat tidur, rombongannya berdiri tegak di dalam air.",
		"Jantan bisa sekitar 16 meter",
		"Cumi dan ikan",
		"Sering menyelam 600 sampai 1.000 meter, bisa lebih dari 2.000 meter",
		"Raksasa berkepala kotak yang melintasi semua zona.",
		"Sperm_whale"
	],
	[
		"cuvier",
		"Paus Paruh Cuvier",
		"Ziphius cavirostris",
		"Mamalia Laut",
		"Pemegang rekor penyelaman terdalam mamalia laut.",
		"Ia pernah tercatat menyelam sampai 2.992 meter. Penyelaman terlamanya 222 menit, hampir empat jam tanpa bernapas! Oksigen disimpan di otot dan darahnya. Kulit pejantan tua penuh goresan karena saling bertarung dengan dua gigi di ujung rahangnya.",
		"Sekitar 4,5 sampai 8 meter",
		"Cumi dan ikan laut dalam",
		"Laut lepas yang dasarnya lebih dari 1.000 meter",
		"Berparuh pendek, wajahnya pucat, kulitnya tergores.",
		"Cuvier's_beaked_whale"
	]
];
var GELAP = [
	[
		"angler",
		"Anglerfish",
		"Melanocetus johnsonii",
		"Ikan Laut Dalam",
		"Betinanya punya pancing bercahaya di kepala.",
		"Hanya betina yang punya pancing. Cahayanya dibuat oleh bakteri yang tinggal di ujung pancing itu. Mangsa yang penasaran mendekat, lalu langsung ditelan. Jantannya sangat kecil dan tugas utamanya mencari betina. Perutnya bisa melar untuk makanan besar.",
		"Betina sampai sekitar 18 cm, jantan sekitar 3 cm",
		"Ikan, udang, dan cumi kecil",
		"100 sampai 4.500 meter",
		"Satu lampu kecil menggantung sendirian.",
		"Humpback_anglerfish"
	],
	[
		"pelikan",
		"Gulper Eel (Belut Pelikan)",
		"Eurypharynx pelecanoides",
		"Ikan Laut Dalam",
		"Mulut raksasanya mengembang seperti jaring.",
		"Mulutnya bisa menggembung seperti kantong paruh burung pelikan. Dengan mulut sebesar itu ia bisa menelan mangsa besar, tetapi isi perutnya kebanyakan udang kecil. Ekornya panjang seperti cambuk dan ujungnya bisa menyala. Tulangnya lunak dan ototnya tipis untuk menghemat tenaga.",
		"Sekitar 75 cm",
		"Udang kecil, cumi, dan ikan",
		"500 sampai 3.000 meter",
		"Mulut raksasa, ekor seperti cambuk.",
		"Pelican_eel"
	],
	[
		"fangtooth",
		"Fangtooth",
		"Anoplogaster",
		"Ikan Laut Dalam",
		"Taringnya terbesar dibanding ukuran tubuhnya.",
		"Wajahnya menakutkan, tetapi badannya hanya sebesar tangan orang dewasa. Dua taring terpanjangnya punya kantong khusus di kepala, supaya mulut bisa ditutup. Matanya kecil, jadi ia merasakan getaran air untuk menemukan mangsa. Ikan mudanya sangat berbeda bentuk dan warnanya.",
		"Sampai sekitar 16 cm",
		"Ikan dan udang",
		"Umumnya 500 sampai 2.000 meter, bisa sampai 5.000 meter",
		"Kecil, gelap, taringnya besar sekali.",
		"Fangtooth"
	],
	[
		"blobfish",
		"Blobfish",
		"Psychrolutes marcidus",
		"Ikan Laut Dalam",
		"Tubuh lunaknya cocok untuk tekanan tinggi.",
		"Di rumahnya yang dalam, blobfish terlihat seperti ikan biasa berkepala besar. Bentuk lembek yang terkenal itu terjadi karena ia diangkat ke permukaan dan tekanannya hilang. Badannya seperti agar-agar yang sedikit lebih ringan dari air, jadi ia bisa melayang tanpa banyak tenaga. Ia menunggu makanan lewat.",
		"Umumnya kurang dari 30 cm",
		"Kepiting, siput, dan hewan kecil di dasar",
		"600 sampai 1.200 meter, dekat Australia dan Selandia Baru",
		"Merah muda, hidungnya lembek, dekat dasar.",
		"Psychrolutes_marcidus"
	],
	[
		"dumbo",
		"Dumbo Octopus",
		"Grimpoteuthis",
		"Cephalopoda",
		"Siripnya mirip telinga gajah dan ia hidup sangat dalam.",
		"Yang mirip telinga itu sebenarnya sirip untuk berenang. Ia termasuk gurita yang hidup paling dalam di dunia, dan pernah terlihat hampir di 7.000 meter. Ia tidak punya kantong tinta, sebab di tempat gelap tinta tidak terlalu berguna. Mangsanya ditelan utuh.",
		"Umumnya 20 sampai 30 cm",
		"Cacing, udang, dan siput kecil",
		"Umumnya 1.000 sampai 7.000 meter",
		"Berenang dengan mengepakkan telinga.",
		"Grimpoteuthis"
	],
	[
		"snailfish",
		"Snailfish Palung",
		"Pseudoliparis swirei",
		"Ikan Zona Hadal",
		"Salah satu ikan yang hidup paling dalam, di Palung Mariana.",
		"Ikan pucat ini tidak bersisik dan tubuhnya lembut. Zat khusus di tubuhnya menjaga sel supaya tidak rusak oleh tekanan. Di rumahnya, tekanan air sekitar 800 kali lipat tekanan di permukaan. Karena tidak ada ikan besar di sana, ia menjadi pemburu utama.",
		"Sampai 28,8 cm",
		"Amfipoda dan udang kecil",
		"6.198 sampai 8.076 meter, di Palung Mariana",
		"Pucat merah muda, jauh di dalam palung.",
		"Pseudoliparis_swirei"
	],
	[
		"tripod",
		"Ikan Tripod",
		"Bathypterois grallator",
		"Ikan Laut Dalam",
		"Berdiri di atas lumpur memakai siripnya yang panjang.",
		"Tiga siripnya memanjang menjadi kaki, seperti penyangga kamera. Ia berdiri diam menghadap arus dan menunggu makanan lewat. Matanya kecil, jadi sirip depannya dipakai seperti tangan untuk merasakan mangsa. Kakinya bisa lebih panjang daripada badannya.",
		"Badannya lebih dari 30 cm, siripnya bisa sampai 1 meter",
		"Udang dan ikan kecil",
		"878 sampai 4.720 meter",
		"Berdiri di atas tiga kaki tipis.",
		"Bathypterois_grallator"
	],
	[
		"chimaera",
		"Hiu Hantu (Chimaera)",
		"Chimaeriformes",
		"Ikan Bertulang Rawan",
		"Kerabat jauh hiu dengan mata besar yang memantulkan cahaya.",
		"Tulangnya rawan seperti hiu, tetapi leluhurnya sudah berpisah hampir 400 juta tahun lalu. Matanya berkilau kalau terkena cahaya. Ia berenang dengan mengepakkan sirip dadanya, seperti terbang. Kebanyakan jenis punya duri berbisa di depan sirip punggung.",
		"Umumnya sekitar 1 meter",
		"Kepiting, kerang, dan cacing",
		"Dasar laut, sebagian lebih dari 2.000 meter",
		"Matanya hijau berkilau, ekornya seperti tikus.",
		"Chimaera"
	],
	[
		"frilled",
		"Frilled Shark",
		"Chlamydoselachus anguineus",
		"Hiu Purba",
		"Bentuknya seperti belut, dengan gigi bercabang tiga.",
		"Pinggiran insangnya berumbai seperti kerah baju. Giginya sekitar 300, tersusun rapi dan melengkung ke dalam, jadi mangsa sulit lepas. Bentuk tubuhnya hampir tidak berubah selama jutaan tahun, sehingga ia dijuluki fosil hidup. Diduga ia mengandung anaknya sampai tiga setengah tahun.",
		"Sampai 2 meter",
		"Cumi dan ikan",
		"Umumnya 500 sampai 1.000 meter, bisa lebih dalam",
		"Panjang seperti belut, insangnya berumbai.",
		"Frilled_shark"
	],
	[
		"greenland",
		"Hiu Greenland",
		"Somniosus microcephalus",
		"Hiu Laut Dalam",
		"Hewan bertulang belakang yang umurnya paling panjang.",
		"Peneliti memperkirakan umurnya bisa ratusan tahun, paling sedikit 272 tahun. Jadi ada yang mungkin lahir sebelum mobil ditemukan! Ia tumbuh kurang dari 1 cm setiap tahun dan berenang sangat pelan. Air tempat tinggalnya bisa sedingin es.",
		"Sampai 6,4 meter, beratnya lebih dari 1.000 kg",
		"Ikan, anjing laut, dan bangkai",
		"Atlantik Utara dan Arktik, dari permukaan sampai lebih dari 2.000 meter",
		"Kakek hiu yang berenang pelan sekali.",
		"Greenland_shark"
	],
	[
		"swallower",
		"Black Swallower",
		"Chiasmodon niger",
		"Ikan Laut Dalam",
		"Perut lenturnya bisa menelan mangsa yang lebih besar dari dirinya.",
		"Di laut dalam makanan jarang lewat, jadi ia tidak mau melewatkan satu pun. Rahangnya terbuka lebar dan perutnya melar seperti balon. Ia pernah ditemukan dengan mangsa yang jauh lebih panjang daripada tubuhnya. Kulit perut yang meregang sampai menjadi tembus pandang.",
		"Sampai sekitar 25 cm",
		"Ikan bertulang",
		"700 sampai 2.745 meter",
		"Kecil dan hitam, perutnya menggantung.",
		"Black_swallower"
	],
	[
		"grenadier",
		"Ikan Grenadier (Rattail)",
		"Macrouridae",
		"Ikan Laut Dalam",
		"Ikan berekor panjang yang umum di atas dasar samudra.",
		"Ekornya meruncing panjang seperti ekor tikus. Ia termasuk ikan yang paling banyak ditemui di dasar laut dalam. Penciumannya tajam, sehingga ia cepat datang jika ada bangkai jatuh. Banyak jantan bisa membuat bunyi drum dengan gelembung renangnya.",
		"Dari 10 cm sampai lebih dari 1 meter",
		"Ikan, udang, cacing, dan bangkai",
		"Dasar laut dalam, dari Arktik sampai Antarktika",
		"Kepala besar, ekor tikus, dekat dasar.",
		"Grenadiers_(fish)"
	],
	[
		"cusk",
		"Belut Cusk",
		"Abyssobrotula galatheae",
		"Ikan Zona Hadal",
		"Pernah dilaporkan dari kedalaman lebih dari 8.000 meter.",
		"Seekor pernah diambil dengan jaring dari Palung Puerto Riko dan dilaporkan dari 8.370 meter. Sebagian ilmuwan masih ragu, karena jaring itu terbuka sehingga ikannya bisa saja tertangkap di jalan. Matanya sangat kecil dan tubuhnya lunak. Ia bukan belut sungguhan, walau bentuknya mirip.",
		"Sampai sekitar 16,5 cm",
		"Cacing dan udang kecil",
		"Umumnya lebih dalam dari 3.000 meter",
		"Pucat seperti belut kecil, jauh di dalam.",
		"Abyssobrotula"
	],
	[
		"lizard",
		"Ikan Lizardfish Dalam",
		"Bathysaurus",
		"Ikan Laut Dalam",
		"Pemburu penyergap bermulut penuh gigi jarum.",
		"Ia berbaring di dasar dengan kepala sedikit terangkat, menunggu mangsa lewat. Giginya berkait, jadi mangsa sulit lepas. Karena jarang bertemu teman, setiap ekor punya organ jantan dan betina sekaligus. Ia termasuk pemburu puncak yang hidup paling dalam.",
		"Sampai 78 cm",
		"Ikan dan udang, kadang sesamanya",
		"Lebih dalam dari 1.600 meter",
		"Kepalanya seperti kadal, diam di dasar.",
		"Bathysauridae"
	],
	[
		"faceless",
		"Ikan Faceless Cusk",
		"Typhlonus nasus",
		"Ikan Zona Abisal",
		"Matanya tidak terlihat dan mulutnya ada di bawah kepala.",
		"Sekilas ia seperti tidak punya wajah. Matanya sebenarnya ada, tetapi tersembunyi di bawah kulit. Yang tampak di depan adalah dua pasang lubang hidung besar. Ikan ini pernah lama tidak terlihat, lalu ditemukan lagi oleh peneliti di dekat Australia tahun 2017.",
		"Sampai 46,5 cm",
		"Diduga hewan kecil di dasar",
		"3.935 sampai 5.100 meter",
		"Mana wajahnya? Bulat dan polos.",
		"Typhlonus"
	],
	[
		"loosejaw",
		"Ikan Stoplight Loosejaw",
		"Malacosteus niger",
		"Ikan Laut Dalam",
		"Rahang bawahnya tidak berdasar untuk menyergap cepat.",
		"Rahangnya hanya berupa rangka tanpa kulit di bawahnya, jadi bisa menyambar tanpa tertahan air. Ia bisa memancarkan cahaya merah dari bawah matanya. Kebanyakan hewan laut dalam tidak melihat warna merah, sehingga ia seperti punya senter rahasia. Lampu merah Kunang meniru ikan ini!",
		"Sampai sekitar 24 cm",
		"Kopepoda, ikan, dan udang",
		"Lebih dalam dari 500 meter",
		"Ada lampu merah di dekat matanya.",
		"Stoplight_loosejaw"
	],
	[
		"cumiraksasa",
		"Cumi-cumi Raksasa",
		"Architeuthis dux",
		"Cephalopoda",
		"Matanya sebesar bola basket untuk melihat pemangsa.",
		"Matanya termasuk yang terbesar di dunia hewan. Dengan mata itu ia bisa melihat kedatangan paus sperma dari jauh. Dua tentakel panjangnya melesat untuk menangkap mangsa. Selama ratusan tahun orang hanya menemukan bangkainya, dan baru tahun 2004 ia difoto hidup di laut.",
		"Tentakel pemburunya bisa sekitar 10 meter",
		"Ikan dan cumi lain",
		"Umumnya 300 sampai 1.000 meter, di semua samudra",
		"Mata raksasa di kegelapan, tentakelnya panjang.",
		"Giant_squid"
	],
	[
		"kolosal",
		"Cumi-cumi Kolosal",
		"Mesonychoteuthis hamiltoni",
		"Cephalopoda",
		"Hewan tanpa tulang belakang terberat, tentakelnya berkait.",
		"Badannya lebih gemuk dan berat daripada cumi raksasa. Selain mangkuk isap, tentakelnya punya kait, dan sebagian kait itu bisa berputar. Ia hidup di laut dingin sekitar Antarktika. Rekaman pertamanya dalam keadaan hidup di laut baru didapat tahun 2025, dan itu masih anak-anak.",
		"Berat yang tercatat 495 kg",
		"Ikan dan cumi",
		"Samudra Selatan, bisa lebih dari 1.000 meter",
		"Cumi paling gemuk, tentakelnya berkait.",
		"Colossal_squid"
	],
	[
		"bigfin",
		"Cumi Bigfin",
		"Magnapinna",
		"Cephalopoda",
		"Lengannya sangat panjang dan tipis, seperti punya siku.",
		"Lengannya terentang ke samping, lalu menekuk turun seperti siku. Panjang lengannya bisa berkali-kali lipat badannya. Kapal selam robot merekamnya melayang diam dekat dasar laut. Sampai sekarang belum ada yang tahu pasti bagaimana cara ia makan.",
		"Lengan dan tentakel sekitar 4 sampai 8 meter",
		"Belum diketahui pasti",
		"Pernah terlihat sampai 6.212 meter",
		"Melayang dengan lengan seperti tali menjuntai.",
		"Bigfin_squid"
	],
	[
		"isopoda",
		"Isopoda Raksasa",
		"Bathynomus giganteus",
		"Crustacea",
		"Kerabat kutu kayu berukuran besar, pemakan bangkai.",
		"Kalau terancam, ia melengkungkan tubuhnya seperti kutu kayu di kebun. Di dasar laut makanan jarang ada, jadi ia bisa bertahan sangat lama tanpa makan. Seekor di akuarium Jepang pernah tidak makan lebih dari lima tahun. Kerabatnya, Bathynomus raksasa, ditemukan di selatan Jawa.",
		"Umumnya 19 sampai 36 cm",
		"Bangkai paus, ikan, dan cumi",
		"Umumnya 170 sampai 2.500 meter",
		"Berzirah dan berkaki banyak di dasar.",
		"Giant_isopod"
	],
	[
		"kepitinglaba",
		"Kepiting Laba-laba Jepang",
		"Macrocheira kaempferi",
		"Crustacea",
		"Rentang kakinya terpanjang di antara semua artropoda.",
		"Kalau kakinya dibentangkan, lebarnya bisa seperti mobil kecil. Tubuhnya sendiri hanya sekitar 40 cm. Ia menempelkan spons dan hewan kecil ke cangkangnya untuk menyamar. Ia pemakan sisa-sisa yang berjalan pelan di dasar laut sekitar Jepang.",
		"Rentang kaki sampai sekitar 3,7 meter",
		"Bangkai, kerang, dan alga",
		"Umumnya 50 sampai 600 meter, di sekitar Jepang",
		"Kakinya sangat panjang, berjalan pelan.",
		"Japanese_spider_crab"
	],
	[
		"yeti",
		"Kepiting Yeti",
		"Kiwa hirsuta",
		"Crustacea",
		"Capitnya berbulu, tempat bakteri tumbuh.",
		"Bulu halus di capit dan kakinya penuh bakteri. Diduga bakteri itu menjadi makanannya. Ia ditemukan tahun 2005 di dekat cerobong air panas Pasifik Selatan. Matanya tidak berkembang, jadi ia hampir buta. Namanya diambil dari yeti, makhluk salju berbulu dalam dongeng.",
		"Sekitar 15 cm",
		"Diduga bakteri di bulunya",
		"Dekat cerobong air panas, sekitar 2.200 meter",
		"Putih, capitnya berbulu, di dekat cerobong panas.",
		"Kiwa_hirsuta"
	],
	[
		"udangvent",
		"Udang Ventilasi",
		"Rimicaris exoculata",
		"Crustacea",
		"Hidup berkoloni di sekitar cerobong air panas.",
		"Ribuan ekor berdesakan di dekat cerobong yang airnya sangat panas. Ia tidak punya mata biasa, tetapi di punggungnya ada organ peka cahaya yang mungkin merasakan sinar redup cerobong. Bakteri di dalam kepala dan insangnya membantu memberi makan. Ia harus pas: cukup dekat, tetapi tidak sampai matang.",
		"Sekitar 5 cm",
		"Zat makanan dari bakteri",
		"Cerobong air panas Atlantik, sampai sekitar 3.600 meter",
		"Udang putih yang ramai di cerobong panas.",
		"Rimicaris_exoculata"
	],
	[
		"amfipod",
		"Amfipoda Raksasa",
		"Alicella gigantea",
		"Crustacea",
		"Ukurannya jauh lebih besar daripada amfipoda lain.",
		"Amfipoda di pantai biasanya hanya sebesar butir beras, tetapi yang ini sepanjang penggaris sekolah. Menjadi besar di laut dalam disebut gigantisme laut dalam. Ia cepat berkumpul ketika ada bangkai jatuh. Rumahnya di dataran dalam dan bagian atas palung, bukan di titik yang paling dalam.",
		"Sampai 34 cm",
		"Bangkai",
		"Sekitar 4.850 sampai 7.000 meter",
		"Seperti kutu pasir putih raksasa.",
		"Alicella"
	],
	[
		"cacingtabung",
		"Cacing Tabung Raksasa",
		"Riftia pachyptila",
		"Cacing Laut Dalam",
		"Hidup dari bakteri di ventilasi hidrotermal.",
		"Cacing dewasa tidak punya mulut dan perut. Di dalam tubuhnya tinggal miliaran bakteri yang membuat makanan dari zat kimia di air panas. Cara ini disebut kemosintesis, membuat makanan tanpa matahari. Ujungnya merah karena berisi darah. Ia tumbuh sangat cepat, sampai 1,5 meter dalam kurang dari dua tahun.",
		"Sampai 3 meter",
		"Zat makanan dari bakteri di tubuhnya",
		"Cerobong air panas Pasifik timur",
		"Tabung putih berujung merah.",
		"Riftia"
	],
	[
		"osedax",
		"Cacing Pemakan Tulang",
		"Osedax",
		"Cacing Laut Dalam",
		"Mengurai tulang paus yang jatuh di dasar samudra.",
		"Osedax berarti pemakan tulang. Ia tidak punya mulut dan perut, tetapi punya akar yang mengeluarkan asam untuk melarutkan tulang. Bakteri di akarnya membantu mengolah lemak dari dalam tulang. Bagian merah berumbai adalah alat bernapasnya. Pada kebanyakan jenis, jantannya sangat kecil dan tinggal di tubuh betina.",
		"Umumnya beberapa cm",
		"Lemak dan zat lain dari tulang",
		"Bangkai paus di dasar laut",
		"Rumbai merah yang tumbuh di tulang.",
		"Osedax"
	],
	[
		"babilaut",
		"Teripang Babi Laut",
		"Scotoplanes",
		"Invertebrata",
		"Berjalan berkelompok di dasar dengan kaki tabung.",
		"Tubuhnya gemuk dan merah muda, jadi orang memanggilnya babi laut. Kakinya berisi air dan bergerak seperti balon panjang. Ia memakan lumpur kaya makanan yang baru jatuh dari atas. Rombongannya sering menghadap arah yang sama untuk mencium makanan. Kadang anak kepiting menumpang di tubuhnya.",
		"Umumnya 4 sampai 15 cm",
		"Sisa makhluk hidup di lumpur",
		"Sekitar 1.200 sampai 5.000 meter",
		"Gemuk, merah muda, berjalan beramai-ramai.",
		"Scotoplanes"
	],
	[
		"bintangrapuh",
		"Bintang Rapuh",
		"Ophiuroidea",
		"Invertebrata",
		"Lengannya ramping dan bergerak cepat di atas dasar.",
		"Ia berjalan dengan mengayunkan lengan, jauh lebih gesit daripada bintang laut. Kalau ditangkap, ia melepas lengannya untuk kabur, lalu menumbuhkannya lagi. Karena itu namanya bintang rapuh. Ada lebih dari 2.000 jenis, dan di dasar laut dalam jumlahnya bisa sangat banyak.",
		"Lengan jenis terbesar bisa 60 cm",
		"Sisa makanan dan hewan kecil",
		"Semua samudra, sampai lebih dari 6.000 meter",
		"Lima lengan kurus yang meliuk.",
		"Brittle_star"
	],
	[
		"lili",
		"Lilia Laut",
		"Crinoidea",
		"Invertebrata",
		"Seperti bunga bertangkai, padahal ia hewan.",
		"Lengan berbulunya menangkap remah makanan yang hanyut. Walau tampak menancap seperti bunga, beberapa lilia laut bisa merayap pelan untuk pindah tempat. Leluhurnya sudah ada ratusan juta tahun lalu dan sering ditemukan sebagai fosil. Ia masih saudara bintang laut.",
		"Tangkainya bisa sampai 1 meter",
		"Plankton dan remah hanyut",
		"Yang bertangkai hidup di laut dalam",
		"Bunga kuning bertangkai di dasar gelap.",
		"Crinoid"
	],
	[
		"atolla",
		"Ubur-ubur Atolla",
		"Atolla wyvillei",
		"Invertebrata",
		"Cahaya alarmnya berputar saat diserang.",
		"Ketika diserang, cahaya birunya berputar seperti lampu sirene. Tujuannya memanggil hewan yang lebih besar, supaya penyerangnya takut dan pergi. Warna merahnya tampak hitam di laut dalam, jadi ia tersembunyi. Satu tentakelnya jauh lebih panjang daripada yang lain untuk menangkap makanan.",
		"Lebar payung umumnya 2 sampai 17 cm",
		"Udang kecil dan plankton hewan",
		"Umumnya 1.000 sampai 4.000 meter",
		"Merah tua, lampunya berputar seperti sirene.",
		"Atolla_jellyfish"
	],
	[
		"bloody",
		"Bloodybelly Comb Jelly",
		"Lampocteis cruentiventer",
		"Invertebrata",
		"Perut merahnya menyembunyikan cahaya mangsa yang ditelan.",
		"Banyak mangsanya bisa menyala. Kalau perutnya bening, cahaya itu akan membocorkan tempat ia berada. Perut merah tua bekerja seperti tirai penutup cahaya. Di tepinya ada baris rambut halus yang berkilau pelangi. Ia baru dikenal ilmuwan sejak ditemukan tahun 1979.",
		"1,5 sampai 16 cm",
		"Hewan kecil di laut dalam",
		"Umumnya 250 sampai 1.500 meter",
		"Merah tua dengan garis pelangi.",
		"Lampocteis"
	],
	[
		"phantom",
		"Ubur-ubur Phantom Raksasa",
		"Stygiomedusa gigantea",
		"Invertebrata",
		"Punya empat lengan mulut sampai 10 meter.",
		"Lengannya seperti kain panjang yang melambai di kegelapan. Ia tidak punya tentakel penyengat, jadi diduga lengannya dipakai membungkus mangsa. Selama lebih dari 100 tahun ia baru terlihat sekitar 118 kali. Seekor ikan kecil kadang tinggal di dekatnya sebagai teman.",
		"Payung lebih dari 1 meter, lengan sampai 10 meter",
		"Diduga plankton dan ikan kecil",
		"Hampir semua samudra, sering di zona gelap",
		"Payung besar berjubah panjang, seperti hantu.",
		"Stygiomedusa"
	],
	[
		"sponskaca",
		"Spons Kaca (Keranjang Venus)",
		"Euplectella aspergillum",
		"Invertebrata",
		"Kerangkanya dari silika, seperti kisi kaca halus.",
		"Bahan kerangkanya sama dengan bahan kaca, tetapi dianyam sangat rapi dan kuat. Insinyur mempelajarinya untuk merancang bangunan. Sepasang udang kecil sering masuk saat muda, tumbuh besar, lalu tinggal di dalamnya seumur hidup. Di Jepang ia dulu dijadikan hadiah pernikahan.",
		"Umumnya 10 sampai 30 cm",
		"Bakteri dan plankton yang disaring",
		"100 sampai 1.000 meter, banyak di bawah 500 meter",
		"Keranjang kaca putih yang berdiri di dasar.",
		"Venus'_flower_basket"
	]
];
/** Kabur kalau disorot lampu putih di laut gelap. */
var PEMALU = [
	"coelacanth",
	"lentera",
	"kapak",
	"vampir",
	"pelikan",
	"dumbo",
	"isopoda",
	"barreleye",
	"cumikunang",
	"guritakaca",
	"dragon",
	"snailfish",
	"chimaera",
	"swallower"
];
/** Rujukan tambahan selain Wikipedia. */
var SUMBER = {
	badut: [["Florida Museum", "https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/clown-anemonefish/"]],
	penyu: [["NOAA Fisheries", "https://www.fisheries.noaa.gov/species/green-turtle"]],
	manta: [["NOAA Fisheries", "https://www.fisheries.noaa.gov/species/giant-manta-ray"]],
	lentera: [["WHOI", "https://www.whoi.edu/ocean-learning-hub/ocean-facts/lanternfishes/"]],
	kapak: [["WHOI", "https://twilightzone.whoi.edu/explore-the-otz/creature-features/hatchetfish/"]],
	vampir: [["MBARI", "https://www.mbari.org/animal/vampire-squid/"]],
	angler: [["Fishes of Australia", "https://fishesofaustralia.net.au/home/species/3586"]],
	pelikan: [["Australian Museum", "https://australian.museum/learn/animals/fishes/pelican-eel-eurypharynx-pelecanoides/"]],
	dumbo: [["Aquarium of the Pacific", "https://www.aquariumofpacific.org/onlinelearningcenter/species/dumbo_octopus"]],
	isopoda: [["Natural History Museum", "https://www.nhm.ac.uk/discover/giant-isopods-curious-crustaceans-on-the-ocean-floor.html"]],
	paus: [["NOAA Fisheries", "https://www.fisheries.noaa.gov/species/sperm-whale"]]
};
var rakit = (zona, d, awal) => d.map(([id, nama, latin, kategori, fakta, cerita, ukuran, makanan, kedalaman, petunjuk, wiki], i) => ({
	no: awal + i,
	id,
	nama,
	latin,
	kategori,
	zona,
	fakta,
	cerita,
	ukuran,
	makanan,
	kedalaman,
	petunjuk,
	pemalu: PEMALU.includes(id),
	sumber: [...SUMBER[id] ?? [], ["Wikipedia", `https://en.wikipedia.org/wiki/${encodeURI(wiki)}`]]
}));
var BIOTA = [
	...rakit("terang", TERANG, 1),
	...rakit("senja", SENJA, 43),
	...rakit("gelap", GELAP, 76)
];
new Map(BIOTA.map((b) => [b.id, b]));
// src/cerita.ts
/** Urutan cerita. Yang disimpan namanya, jadi tahap baru boleh disisipkan. */
var ALUR = [
	"cariBadut",
	"antarBadut",
	"tetangga",
	"plastik",
	"dugong",
	"lumba",
	"balap",
	"raksasa",
	"keSenja",
	"polaLentera",
	"polaKapak",
	"polaVampir",
	"elevator",
	"penyelam",
	"kapalTua",
	"lampuPancing",
	"mataRaksasa",
	"jejak",
	"jamuan",
	"cerobong",
	"palung",
	"tamat"
];
// src/cerita-ekspedisi.ts
var EKSPEDISI = [
	"detektif",
	"penolong",
	"arkeolog",
	"malam",
	"monster",
	"gunung",
	"harta"
];
// src/skor.ts
var POIN = {
	halaman: 10,
	misi: 25,
	ekspedisi: 50
};
var ID_BIOTA = BIOTA.map((b) => b.id), ID_BANGKAI = BANGKAI.map((b) => b.id);
/** Jumlah halaman jurnal: biota ditambah bangkai. */
var halaman = (p) => p.ditemukan.length + p.bangkai.length;
var ekspedisiSelesai = (p) => EKSPEDISI.filter((id) => (p.ekspedisi[id] ?? 0) >= 5);
/** Hanya ekspedisi yang dikenal, dengan jumlah bagian yang masuk akal. */
var rapikan = (f) => {
	const e = {};
	for (const id of EKSPEDISI) {
		const n = Number(f(id));
		if (Number.isInteger(n) && n > 0) e[id] = Math.min(n, 5);
	}
	return e;
};
var angka = (x) => Number.isInteger(x) && x > 0 ? Math.min(x, 99999) : 0;
var kosong = (p) => p.tahap === "cariBadut" && !halaman(p);
var hitungSkor = (p) => halaman(p) * POIN.halaman + ALUR.indexOf(p.tahap) * POIN.misi + ekspedisiSelesai(p).length * POIN.ekspedisi;
/** Periksa progres yang datang dari luar. Biota yang tidak dikenal atau kembar dibuang. */
function periksa(x) {
	const p = x;
	if (!p || typeof p !== "object" || !Array.isArray(p.ditemukan) || typeof p.id !== "string" || !/^[a-z0-9]{8,40}$/.test(p.id) || !ALUR.includes(p.tahap)) return null;
	const ada = new Set(p.ditemukan), karam = new Set(Array.isArray(p.bangkai) ? p.bangkai : []), n = Number(p.langkah), e = p.ekspedisi && typeof p.ekspedisi === "object" ? p.ekspedisi : {};
	return {
		id: p.id,
		tahap: p.tahap,
		langkah: Number.isInteger(n) && n >= 0 && n < 32 ? n : 0,
		ditemukan: ID_BIOTA.filter((id) => ada.has(id)),
		bangkai: ID_BANGKAI.filter((id) => karam.has(id)),
		ekspedisi: rapikan((id) => e[id]),
		jalan: EKSPEDISI.find((id) => id === p.jalan) ?? null,
		radio: angka(p.radio)
	};
}
/** Satukan dua progres tanpa ada yang hilang. Hasilnya memakai id milik a, dan ekspedisi yang sedang jalan mengikuti b (yang lebih baru). */
function gabung(a, b) {
	const i = ALUR.indexOf(a.tahap), j = ALUR.indexOf(b.tahap), ada = /* @__PURE__ */ new Set([...a.ditemukan, ...b.ditemukan]), karam = /* @__PURE__ */ new Set([...a.bangkai, ...b.bangkai]);
	const langkah = i > j ? a.langkah : j > i ? b.langkah : a.tahap === "plastik" ? a.langkah | b.langkah : Math.max(a.langkah, b.langkah);
	return {
		id: a.id,
		tahap: i >= j ? a.tahap : b.tahap,
		langkah,
		ditemukan: ID_BIOTA.filter((id) => ada.has(id)),
		bangkai: ID_BANGKAI.filter((id) => karam.has(id)),
		ekspedisi: rapikan((id) => Math.max(a.ekspedisi[id] ?? 0, b.ekspedisi[id] ?? 0)),
		jalan: b.jalan,
		radio: Math.max(a.radio, b.radio)
	};
}
// server/aplikasi.ts
var UMUR_SESI = 7776e3, BATAS_ISI = 8192;
var google;
var penyediaGoogle = () => google ??= {
	masuk: "https://accounts.google.com/o/oauth2/v2/auth",
	token: "https://oauth2.googleapis.com/token",
	penerbit: ["https://accounts.google.com", "accounts.google.com"],
	kunci: createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"))
};
var acak = () => randomBytes(32).toString("base64url"), sidik = (s) => createHash("sha256").update(s).digest("base64url");
var sama = (a, b) => {
	const x = Buffer.from(a), y = Buffer.from(b);
	return x.length === y.length && timingSafeEqual(x, y);
};
var json = (isi, status = 200, kepala = {}) => new Response(JSON.stringify(isi), {
	status,
	headers: {
		"content-type": "application/json; charset=utf-8",
		"cache-control": "no-store",
		...kepala
	}
});
var galat = (status, sebab) => json({ sebab }, status);
function buatAplikasi(s) {
	return async (req) => {
		const url = new URL(req.url);
		if (req.headers.get("x-forwarded-proto")?.split(",")[0].trim() === "https") url.protocol = "https:";
		const jalur = url.searchParams.get("_jalur") ?? url.pathname.replace(/^\/api\/?/, ""), rute = `${req.method} ${jalur}`;
		if (!s) return rute === "GET saya" ? json({
			siap: false,
			pemain: null
		}) : galat(503, "belum-disetel");
		const aman = url.protocol === "https:", KUE = aman ? "__Host-selam-sesi" : "selam-sesi", KUE_MASUK = aman ? "__Host-selam-masuk" : "selam-masuk";
		const kue = (nama) => {
			for (const k of (req.headers.get("cookie") ?? "").split(";")) {
				const i = k.indexOf("=");
				if (k.slice(0, i).trim() === nama) return k.slice(i + 1).trim();
			}
			return "";
		};
		const tulisKue = (nama, isi, umur) => `${nama}=${isi}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${umur}${aman ? "; Secure" : ""}`;
		const alih = (ke, ...kueBaru) => {
			const h = new Headers({
				location: ke,
				"cache-control": "no-store"
			});
			for (const k of kueBaru) h.append("set-cookie", k);
			return new Response(null, {
				status: 302,
				headers: h
			});
		};
		const { kueri } = s, penyedia = s.penyedia ?? penyediaGoogle(), balik = `${url.origin}/api/kembali`;
		const pemain = async () => {
			const t = kue(KUE);
			return t ? (await kueri("SELECT p.id, p.nama, p.hewan, p.tampil, p.progres, p.versi, p.skor FROM sesi s JOIN pemain p ON p.id = s.pemain_id WHERE s.kunci = $1 AND s.habis > now()", [sidik(t)]))[0] : void 0;
		};
		const peringkat = async (id) => (await kueri("SELECT (SELECT count(*)::int + 1 FROM pemain q WHERE q.tampil AND q.skor > 0 AND (q.skor > p.skor OR (q.skor = p.skor AND (q.skor_pada, q.id) < (p.skor_pada, p.id)))) AS ke FROM pemain p WHERE p.id = $1 AND p.tampil AND p.skor > 0", [id]))[0]?.ke ?? null;
		const kartu = async (p) => ({
			id: p.id,
			nama: p.nama,
			hewan: p.hewan,
			tampil: p.tampil,
			skor: p.skor,
			peringkat: await peringkat(p.id),
			progres: periksa(p.progres)
		});
		if (req.method !== "GET" && req.headers.get("origin") !== url.origin) return galat(403, "asal-ditolak");
		switch (rute) {
			case "GET masuk": {
				const status = acak(), sekali = acak(), kunci = acak(), q = new URLSearchParams({
					client_id: s.klienId,
					redirect_uri: balik,
					response_type: "code",
					scope: "openid",
					state: status,
					nonce: sekali,
					code_challenge: sidik(kunci),
					code_challenge_method: "S256",
					prompt: "select_account"
				});
				return alih(`${penyedia.masuk}?${q}`, tulisKue(KUE_MASUK, `${status}.${sekali}.${kunci}`, 600));
			}
			case "GET kembali": {
				const hapus = tulisKue(KUE_MASUK, "", 0), [status, sekali, kunci] = kue(KUE_MASUK).split("."), kode = url.searchParams.get("code");
				if (url.searchParams.get("error")) return alih("/?masuk=batal", hapus);
				if (!status || !sekali || !kunci || !kode || !sama(status, url.searchParams.get("state") ?? "")) return alih("/?masuk=gagal", hapus);
				try {
					const j = await fetch(penyedia.token, {
						method: "POST",
						signal: AbortSignal.timeout(1e4),
						body: new URLSearchParams({
							grant_type: "authorization_code",
							code: kode,
							client_id: s.klienId,
							client_secret: s.klienRahasia,
							redirect_uri: balik,
							code_verifier: kunci
						})
					});
					if (!j.ok) throw new Error(`Google menolak kode login (${j.status})`);
					const { payload } = await jwtVerify((await j.json()).id_token, penyedia.kunci, {
						issuer: penyedia.penerbit,
						audience: s.klienId,
						algorithms: ["RS256"]
					});
					if (!payload.sub || payload.nonce !== sekali) throw new Error("Tanda login tidak cocok");
					const google = createHmac("sha256", s.rahasia).update(payload.sub).digest("base64url"), cari = async () => (await kueri("SELECT id FROM pemain WHERE google_kunci = $1", [google]))[0]?.id;
					let id = await cari();
					for (let i = 0; !id && i < 8; i++) {
						const n = namaAcak((x) => randomInt(x));
						await kueri("INSERT INTO pemain (google_kunci, nama, hewan) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING", [
							google,
							n.nama,
							n.hewan
						]);
						id = await cari();
					}
					if (!id) throw new Error("Gagal membuat pemain");
					const t = acak();
					await kueri("DELETE FROM sesi WHERE habis < now()");
					await kueri("INSERT INTO sesi (kunci, pemain_id, habis) VALUES ($1, $2, now() + make_interval(secs => $3))", [
						sidik(t),
						id,
						UMUR_SESI
					]);
					return alih("/?masuk=ok", hapus, tulisKue(KUE, t, UMUR_SESI));
				} catch (e) {
					console.error("Login gagal:", e instanceof Error ? e.message : e);
					return alih("/?masuk=gagal", hapus);
				}
			}
			case "GET saya": {
				const p = await pemain();
				return json({
					siap: true,
					pemain: p ? await kartu(p) : null
				});
			}
			case "GET peringkat": return json({
				daftar: await kueri("SELECT nama, hewan, skor, COALESCE(jsonb_array_length(progres->'ditemukan'), 0) + COALESCE(jsonb_array_length(progres->'bangkai'), 0) AS halaman FROM pemain WHERE tampil AND skor > 0 ORDER BY skor DESC, skor_pada ASC, id LIMIT 50"),
				jumlah: (await kueri("SELECT count(*)::int AS n FROM pemain WHERE tampil AND skor > 0"))[0].n
			}, 200, { "cache-control": "public, max-age=0, s-maxage=15" });
			case "PUT progres": {
				const teks = await req.text();
				if (teks.length > BATAS_ISI) return galat(413, "terlalu-besar");
				let isi;
				try {
					isi = JSON.parse(teks);
				} catch {
					return galat(400, "isi-salah");
				}
				const baru = periksa(isi?.progres);
				if (!baru) return galat(400, "progres-salah");
				for (let i = 0; i < 5; i++) {
					const p = await pemain();
					if (!p) return galat(401, "belum-masuk");
					const lama = periksa(p.progres);
					let hasil;
					if (!lama || kosong(lama) || isi?.ganti === true) hasil = baru;
					else if (lama.id === baru.id) hasil = gabung(lama, baru);
					else return json({
						sebab: "permainan-lain",
						progres: lama
					}, 409);
					const skor = Math.max(hitungSkor(hasil), Number(p.skor));
					if ((await kueri("UPDATE pemain SET progres = $2::jsonb, versi = versi + 1, skor_pada = CASE WHEN $3::int > skor THEN now() ELSE skor_pada END, skor = $3::int, diubah = now() WHERE id = $1 AND versi = $4::int RETURNING id", [
						p.id,
						JSON.stringify(hasil),
						skor,
						p.versi
					])).length) return json({
						progres: hasil,
						skor,
						peringkat: await peringkat(p.id)
					});
				}
				return galat(409, "sibuk");
			}
			case "POST nama": {
				const p = await pemain();
				if (!p) return galat(401, "belum-masuk");
				for (let i = 0; i < 8; i++) {
					const n = namaAcak((x) => randomInt(x));
					try {
						await kueri("UPDATE pemain SET nama = $2, hewan = $3 WHERE id = $1", [
							p.id,
							n.nama,
							n.hewan
						]);
						return json(n);
					} catch (e) {
						if (e.code !== "23505") throw e;
					}
				}
				return galat(409, "sibuk");
			}
			case "POST tampil":
			case "POST sembunyi": {
				const p = await pemain();
				if (!p) return galat(401, "belum-masuk");
				await kueri("UPDATE pemain SET tampil = $2::boolean WHERE id = $1", [p.id, jalur === "tampil"]);
				return json({
					tampil: jalur === "tampil",
					peringkat: await peringkat(p.id)
				});
			}
			case "POST keluar": {
				const t = kue(KUE);
				if (t) await kueri("DELETE FROM sesi WHERE kunci = $1", [sidik(t)]);
				return json({}, 200, { "set-cookie": tulisKue(KUE, "", 0) });
			}
			case "DELETE saya": {
				const p = await pemain();
				if (!p) return galat(401, "belum-masuk");
				await kueri("DELETE FROM pemain WHERE id = $1", [p.id]);
				return json({}, 200, { "set-cookie": tulisKue(KUE, "", 0) });
			}
			default: return galat(404, "tidak-ada");
		}
	};
}
// server/setelan.ts
function setelan(e) {
	const { DATABASE_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, RAHASIA } = e;
	if (!DATABASE_URL || !GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !RAHASIA) return null;
	if (RAHASIA.length < 32) {
		console.error("RAHASIA terlalu pendek, minimal 32 huruf. Fitur akun dimatikan.");
		return null;
	}
	const sql = ys(DATABASE_URL);
	return {
		kueri: async (teks, isi = []) => await sql.query(teks, isi),
		klienId: GOOGLE_CLIENT_ID,
		klienRahasia: GOOGLE_CLIENT_SECRET,
		rahasia: RAHASIA
	};
}
function tangani(e) {
	const app = buatAplikasi(setelan(e));
	return async (req) => {
		try {
			return await app(req);
		} catch (x) {
			console.error("Server Kelana Ilmu:", x instanceof Error ? x.message : x);
			return new Response(JSON.stringify({ sebab: "server" }), {
				status: 500,
				headers: {
					"content-type": "application/json",
					"cache-control": "no-store"
				}
			});
		}
	};
}
// server/vercel.ts
var app = tangani(process.env);
var vercel_default = { fetch: (req) => app(req) };
export { vercel_default as default };
