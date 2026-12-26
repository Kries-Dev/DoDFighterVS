import { createRequire } from "node:module";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { createSign, createVerify, randomInt } from "node:crypto";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esmMin = (fn, res, err) => () => {
	if (err) throw err[0];
	try {
		return fn && (res = fn(fn = 0)), res;
	} catch (e) {
		throw err = [e], e;
	}
};
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
var __toCommonJS = (mod) => __hasOwnProp.call(mod, "module.exports") ? mod["module.exports"] : __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __requireESM = /* @__PURE__ */ (() => {
	var cache = /* @__PURE__ */ new WeakMap();
	return (mod) => {
		var value = cache.get(mod);
		if (value) return value;
		value = __toCommonJS(mod);
		cache.set(mod, value);
		return value;
	};
})();
var __require = /* #__PURE__ */ (() => createRequire(import.meta.url))();
// node_modules/ws/lib/constants.js
var require_constants = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var BINARY_TYPES = [
		"nodebuffer",
		"arraybuffer",
		"fragments"
	];
	var hasBlob = typeof Blob !== "undefined";
	if (hasBlob) BINARY_TYPES.push("blob");
	module.exports = {
		BINARY_TYPES,
		CLOSE_TIMEOUT: 3e4,
		EMPTY_BUFFER: Buffer.alloc(0),
		GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
		hasBlob,
		kForOnEventAttribute: Symbol("kIsForOnEventAttribute"),
		kListener: Symbol("kListener"),
		kStatusCode: Symbol("status-code"),
		kWebSocket: Symbol("websocket"),
		NOOP: () => {}
	};
}));
// __vite-optional-peer-dep:bufferutil:ws
var __vite_optional_peer_dep_bufferutil_ws_exports = /* @__PURE__ */ __exportAll({ default: () => __vite_optional_peer_dep_bufferutil_ws_default });
var __vite_optional_peer_dep_bufferutil_ws_default;
var init___vite_optional_peer_dep_bufferutil_ws = __esmMin((() => {
	__vite_optional_peer_dep_bufferutil_ws_default = {};
	throw new Error(`Could not resolve "bufferutil" imported by "ws". Is it installed?`);
}));
// node_modules/ws/lib/buffer-util.js
var require_buffer_util = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var { websocketMask, websocketUnmask } = __require("http");
	var { types: { isAnyArrayBuffer } } = __require("util");
	var { EMPTY_BUFFER } = require_constants();
	var FastBuffer = Buffer[Symbol.species];
	/**
	* Merges an array of buffers into a new buffer.
	*
	* @param {Buffer[]} list The array of buffers to concat
	* @param {Number} totalLength The total length of buffers in the list
	* @return {Buffer} The resulting buffer
	* @public
	*/
	function concat(list, totalLength) {
		if (list.length === 0) return EMPTY_BUFFER;
		if (list.length === 1) return list[0];
		const target = Buffer.allocUnsafe(totalLength);
		let offset = 0;
		for (let i = 0; i < list.length; i++) {
			const buf = list[i];
			target.set(buf, offset);
			offset += buf.length;
		}
		if (offset < totalLength) return new FastBuffer(target.buffer, target.byteOffset, offset);
		return target;
	}
	/**
	* Merges an array of buffers into a new unpooled buffer.
	*
	* @param {Buffer[]} list The array of buffers to concat
	* @param {Number} totalLength The total length of buffers in the list
	* @return {Buffer} The resulting buffer
	* @public
	*/
	function concatSlow(list, totalLength) {
		if (list.length === 0) return EMPTY_BUFFER;
		if (list.length === 1) {
			const buf = list[0];
			if (buf.length === buf.buffer.byteLength) return buf;
			const target = Buffer.allocUnsafeSlow(buf.length);
			target.set(buf);
			return target;
		}
		const target = Buffer.allocUnsafeSlow(totalLength);
		let offset = 0;
		for (let i = 0; i < list.length; i++) {
			const buf = list[i];
			target.set(buf, offset);
			offset += buf.length;
		}
		if (offset < totalLength) return new FastBuffer(target.buffer, target.byteOffset, offset);
		return target;
	}
	/**
	* Masks a buffer using the given mask.
	*
	* @param {Buffer} source The buffer to mask
	* @param {Buffer} mask The mask to use
	* @param {Buffer} output The buffer where to store the result
	* @param {Number} offset The offset at which to start writing
	* @param {Number} length The number of bytes to mask.
	* @public
	*/
	function _mask(source, mask, output, offset, length) {
		for (let i = 0; i < length; i++) output[offset + i] = source[i] ^ mask[i & 3];
	}
	/**
	* Unmasks a buffer using the given mask.
	*
	* @param {Buffer} buffer The buffer to unmask
	* @param {Buffer} mask The mask to use
	* @public
	*/
	function _unmask(buffer, mask) {
		for (let i = 0; i < buffer.length; i++) buffer[i] ^= mask[i & 3];
	}
	/**
	* Converts a buffer to an `ArrayBuffer`.
	*
	* @param {Buffer} buf The buffer to convert
	* @return {ArrayBuffer} Converted buffer
	* @public
	*/
	function toArrayBuffer(buf) {
		if (buf.length === buf.buffer.byteLength) return buf.buffer;
		return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
	}
	/**
	* Converts `data` to a `Buffer`.
	*
	* @param {*} data The data to convert
	* @return {Buffer} The buffer
	* @throws {TypeError}
	* @public
	*/
	function toBuffer(data) {
		toBuffer.readOnly = true;
		if (Buffer.isBuffer(data)) return data;
		let buf;
		if (isAnyArrayBuffer(data)) buf = new FastBuffer(data);
		else if (ArrayBuffer.isView(data)) buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
		else {
			buf = Buffer.from(data);
			toBuffer.readOnly = false;
		}
		return buf;
	}
	module.exports = {
		concat,
		concatSlow,
		mask: _mask,
		toArrayBuffer,
		toBuffer,
		unmask: _unmask
	};
	/* istanbul ignore else */
	if (websocketMask) {
		module.exports.mask = function(source, mask, output, offset, length) {
			if (length < 24) _mask(source, mask, output, offset, length);
			else websocketMask(source, mask, output, offset, length);
		};
		module.exports.unmask = function(buffer, mask) {
			if (buffer.length < 24) _unmask(buffer, mask);
			else websocketUnmask(buffer, mask);
		};
	} else if (!process.env.WS_NO_BUFFER_UTIL) try {
		const bufferUtil = (init___vite_optional_peer_dep_bufferutil_ws(), __requireESM(__vite_optional_peer_dep_bufferutil_ws_exports));
		module.exports.mask = function(source, mask, output, offset, length) {
			if (length < 48) _mask(source, mask, output, offset, length);
			else bufferUtil.mask(source, mask, output, offset, length);
		};
		module.exports.unmask = function(buffer, mask) {
			if (buffer.length < 32) _unmask(buffer, mask);
			else bufferUtil.unmask(buffer, mask);
		};
	} catch (e) {}
}));
// node_modules/ws/lib/limiter.js
var require_limiter = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var kDone = Symbol("kDone");
	var kRun = Symbol("kRun");
	/**
	* A very simple job queue with adjustable concurrency. Adapted from
	* https://github.com/STRML/async-limiter
	*/
	var Limiter = class {
		/**
		* Creates a new `Limiter`.
		*
		* @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
		*     to run concurrently
		*/
		constructor(concurrency) {
			this[kDone] = () => {
				this.pending--;
				this[kRun]();
			};
			this.concurrency = concurrency || 1e400;
			this.jobs = [];
			this.pending = 0;
		}
		/**
		* Adds a job to the queue.
		*
		* @param {Function} job The job to run
		* @public
		*/
		add(job) {
			this.jobs.push(job);
			this[kRun]();
		}
		/**
		* Removes a job from the queue and runs it if possible.
		*
		* @private
		*/
		[kRun]() {
			if (this.pending === this.concurrency) return;
			if (this.jobs.length) {
				const job = this.jobs.shift();
				this.pending++;
				job(this[kDone]);
			}
		}
	};
	module.exports = Limiter;
}));
// node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var zlib = __require("zlib");
	var bufferUtil = require_buffer_util();
	var Limiter = require_limiter();
	var { kStatusCode, NOOP } = require_constants();
	var FastBuffer = Buffer[Symbol.species];
	var TRAILER = Buffer.from([
		0,
		0,
		255,
		255
	]);
	var kPerMessageDeflate = Symbol("permessage-deflate");
	var kTotalLength = Symbol("total-length");
	var kCallback = Symbol("callback");
	var kBuffers = Symbol("buffers");
	var windowBitsRegex = /^(?:[89]|1[0-5])$/;
	var zlibLimiter;
	/**
	* permessage-deflate implementation.
	*/
	var PerMessageDeflate = class {
		/**
		* Creates a PerMessageDeflate instance.
		*
		* @param {Object} [options] Configuration options
		* @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
		*     for, or request, a custom client window size
		* @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
		*     acknowledge disabling of client context takeover
		* @param {Number} [options.concurrencyLimit=10] The number of concurrent
		*     calls to zlib
		* @param {Boolean} [options.isServer=false] Create the instance in either
		*     server or client mode
		* @param {Number} [options.maxPayload=0] The maximum allowed message length
		* @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
		*     use of a custom server window size
		* @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
		*     disabling of server context takeover
		* @param {Number} [options.threshold=1024] Size (in bytes) below which
		*     messages should not be compressed if context takeover is disabled
		* @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
		*     deflate
		* @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
		*     inflate
		*/
		constructor(options) {
			this._options = options || {};
			this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
			this._maxPayload = this._options.maxPayload | 0;
			this._isServer = !!this._options.isServer;
			this._deflate = null;
			this._inflate = null;
			this.params = null;
			if (!zlibLimiter) zlibLimiter = new Limiter(this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10);
		}
		/**
		* @type {String}
		*/
		static get extensionName() {
			return "permessage-deflate";
		}
		/**
		* Create an extension negotiation offer.
		*
		* @return {Object} Extension parameters
		* @public
		*/
		offer() {
			const params = {};
			if (this._options.serverNoContextTakeover) params.server_no_context_takeover = true;
			if (this._options.clientNoContextTakeover) params.client_no_context_takeover = true;
			if (this._options.serverMaxWindowBits) params.server_max_window_bits = this._options.serverMaxWindowBits;
			if (this._options.clientMaxWindowBits) params.client_max_window_bits = this._options.clientMaxWindowBits;
			else if (this._options.clientMaxWindowBits == null) params.client_max_window_bits = true;
			return params;
		}
		/**
		* Accept an extension negotiation offer/response.
		*
		* @param {Array} configurations The extension negotiation offers/response
		* @return {Object} Accepted configuration
		* @public
		*/
		accept(configurations) {
			configurations = this.normalizeParams(configurations);
			this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
			return this.params;
		}
		/**
		* Releases all resources used by the extension.
		*
		* @public
		*/
		cleanup() {
			if (this._inflate) {
				this._inflate.close();
				this._inflate = null;
			}
			if (this._deflate) {
				const callback = this._deflate[kCallback];
				this._deflate.close();
				this._deflate = null;
				if (callback) callback(/* @__PURE__ */ new Error("The deflate stream was closed while data was being processed"));
			}
		}
		/**
		*  Accept an extension negotiation offer.
		*
		* @param {Array} offers The extension negotiation offers
		* @return {Object} Accepted configuration
		* @private
		*/
		acceptAsServer(offers) {
			const opts = this._options;
			const accepted = offers.find((params) => {
				if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && (typeof params.client_max_window_bits === "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)) return false;
				return true;
			});
			if (!accepted) throw new Error("None of the extension offers can be accepted");
			if (opts.serverNoContextTakeover) accepted.server_no_context_takeover = true;
			if (opts.clientNoContextTakeover) accepted.client_no_context_takeover = true;
			if (typeof opts.serverMaxWindowBits === "number") accepted.server_max_window_bits = opts.serverMaxWindowBits;
			if (typeof opts.clientMaxWindowBits === "number") accepted.client_max_window_bits = opts.clientMaxWindowBits;
			else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) delete accepted.client_max_window_bits;
			return accepted;
		}
		/**
		* Accept the extension negotiation response.
		*
		* @param {Array} response The extension negotiation response
		* @return {Object} Accepted configuration
		* @private
		*/
		acceptAsClient(response) {
			if (response.length > 1) throw new Error("Multiple extension negotiation responses");
			const params = response[0];
			if (!params.client_no_context_takeover) {
				if (this._options.clientNoContextTakeover) params.client_no_context_takeover = true;
			} else if (this._options.clientNoContextTakeover === false) throw new Error("Unexpected parameter \"client_no_context_takeover\"");
			if (this._options.serverNoContextTakeover && !params.server_no_context_takeover) throw new Error("Missing parameter \"server_no_context_takeover\"");
			if (!params.client_max_window_bits) {
				if (typeof this._options.clientMaxWindowBits === "number") params.client_max_window_bits = this._options.clientMaxWindowBits;
			} else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) throw new Error("Unexpected or invalid parameter \"client_max_window_bits\"");
			if (typeof this._options.serverMaxWindowBits === "number" && (!params.server_max_window_bits || params.server_max_window_bits > this._options.serverMaxWindowBits)) throw new Error("Missing or invalid parameter \"server_max_window_bits\"");
			return params;
		}
		/**
		* Normalize parameters.
		*
		* @param {Array} configurations The extension negotiation offers/response
		* @return {Array} The offers/response with normalized parameters
		* @private
		*/
		normalizeParams(configurations) {
			configurations.forEach((params) => {
				Object.keys(params).forEach((key) => {
					let value = params[key];
					if (value.length > 1) throw new Error(`Parameter "${key}" must have only a single value`);
					value = value[0];
					if (key === "client_max_window_bits") {
						if (value !== true) {
							if (!windowBitsRegex.test(value)) throw new TypeError(`Invalid value for parameter "${key}": ${value}`);
							value = +value;
						} else if (!this._isServer) throw new TypeError(`Invalid value for parameter "${key}": ${value}`);
					} else if (key === "server_max_window_bits") {
						if (!windowBitsRegex.test(value)) throw new TypeError(`Invalid value for parameter "${key}": ${value}`);
						value = +value;
					} else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
						if (value !== true) throw new TypeError(`Invalid value for parameter "${key}": ${value}`);
					} else throw new Error(`Unknown parameter "${key}"`);
					params[key] = value;
				});
			});
			return configurations;
		}
		/**
		* Decompress data. Concurrency limited.
		*
		* @param {Buffer} data Compressed data
		* @param {Boolean} fin Specifies whether or not this is the last fragment
		* @param {Function} callback Callback
		* @public
		*/
		decompress(data, fin, callback) {
			zlibLimiter.add((done) => {
				this._decompress(data, fin, (err, result) => {
					done();
					callback(err, result);
				});
			});
		}
		/**
		* Compress data. Concurrency limited.
		*
		* @param {(Buffer|String)} data Data to compress
		* @param {Boolean} fin Specifies whether or not this is the last fragment
		* @param {Function} callback Callback
		* @public
		*/
		compress(data, fin, callback) {
			zlibLimiter.add((done) => {
				this._compress(data, fin, (err, result) => {
					done();
					callback(err, result);
				});
			});
		}
		/**
		* Decompress data.
		*
		* @param {Buffer} data Compressed data
		* @param {Boolean} fin Specifies whether or not this is the last fragment
		* @param {Function} callback Callback
		* @private
		*/
		_decompress(data, fin, callback) {
			const endpoint = this._isServer ? "client" : "server";
			if (!this._inflate) {
				const key = `${endpoint}_max_window_bits`;
				const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
				this._inflate = zlib.createInflateRaw({
					...this._options.zlibInflateOptions,
					windowBits
				});
				this._inflate[kPerMessageDeflate] = this;
				this._inflate[kTotalLength] = 0;
				this._inflate[kBuffers] = [];
				this._inflate.on("error", inflateOnError);
				this._inflate.on("data", inflateOnData);
			}
			this._inflate[kCallback] = callback;
			this._inflate.write(data);
			if (fin) this._inflate.write(TRAILER);
			this._inflate.flush(() => {
				if (!this._inflate) return;
				const data = (fin ? bufferUtil.concat : bufferUtil.concatSlow)(this._inflate[kBuffers], this._inflate[kTotalLength]);
				if (this._inflate._readableState.endEmitted) {
					this._inflate.close();
					this._inflate = null;
				} else {
					this._inflate[kTotalLength] = 0;
					this._inflate[kBuffers] = [];
					if (fin && this.params[`${endpoint}_no_context_takeover`]) this._inflate.reset();
				}
				callback(null, data);
			});
		}
		/**
		* Compress data.
		*
		* @param {(Buffer|String)} data Data to compress
		* @param {Boolean} fin Specifies whether or not this is the last fragment
		* @param {Function} callback Callback
		* @private
		*/
		_compress(data, fin, callback) {
			const endpoint = this._isServer ? "server" : "client";
			if (!this._deflate) {
				const key = `${endpoint}_max_window_bits`;
				const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
				this._deflate = zlib.createDeflateRaw({
					...this._options.zlibDeflateOptions,
					windowBits
				});
				this._deflate[kTotalLength] = 0;
				this._deflate[kBuffers] = [];
				this._deflate.on("data", deflateOnData);
			}
			this._deflate[kCallback] = callback;
			this._deflate.write(data);
			this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
				if (!this._deflate) return;
				let data = bufferUtil.concat(this._deflate[kBuffers], this._deflate[kTotalLength]);
				if (fin) data = new FastBuffer(data.buffer, data.byteOffset, data.length - 4);
				this._deflate[kCallback] = null;
				this._deflate[kTotalLength] = 0;
				this._deflate[kBuffers] = [];
				if (fin && this.params[`${endpoint}_no_context_takeover`]) this._deflate.reset();
				callback(null, data);
			});
		}
	};
	module.exports = PerMessageDeflate;
	/**
	* The listener of the `zlib.DeflateRaw` stream `'data'` event.
	*
	* @param {Buffer} chunk A chunk of data
	* @private
	*/
	function deflateOnData(chunk) {
		this[kBuffers].push(chunk);
		this[kTotalLength] += chunk.length;
	}
	/**
	* The listener of the `zlib.InflateRaw` stream `'data'` event.
	*
	* @param {Buffer} chunk A chunk of data
	* @private
	*/
	function inflateOnData(chunk) {
		this[kTotalLength] += chunk.length;
		if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
			this[kBuffers].push(chunk);
			return;
		}
		this.removeListener("data", inflateOnData);
		this.removeListener("error", inflateOnError);
		this.on("error", NOOP);
		this.close();
		this[kPerMessageDeflate]._inflate = null;
		const err = /* @__PURE__ */ new RangeError("Max payload size exceeded");
		err.code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
		err[kStatusCode] = 1009;
		this[kCallback](err);
	}
	/**
	* The listener of the `zlib.InflateRaw` stream `'error'` event.
	*
	* @param {Error} err The emitted error
	* @private
	*/
	function inflateOnError(err) {
		this[kPerMessageDeflate]._inflate = null;
		err[kStatusCode] = 1007;
		this[kCallback](err);
	}
}));
// __vite-optional-peer-dep:utf-8-validate:ws
var __vite_optional_peer_dep_utf_8_validate_ws_exports = /* @__PURE__ */ __exportAll({ default: () => __vite_optional_peer_dep_utf_8_validate_ws_default });
var __vite_optional_peer_dep_utf_8_validate_ws_default;
var init___vite_optional_peer_dep_utf_8_validate_ws = __esmMin((() => {
	__vite_optional_peer_dep_utf_8_validate_ws_default = {};
	throw new Error(`Could not resolve "utf-8-validate" imported by "ws". Is it installed?`);
}));
// node_modules/ws/lib/validation.js
var require_validation = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var { isUtf8 } = __require("buffer");
	var { hasBlob } = require_constants();
	/**
	* Checks if a status code is allowed in a close frame.
	*
	* @param {Number} code The status code
	* @return {Boolean} `true` if the status code is valid, else `false`
	* @public
	*/
	function isValidStatusCode(code) {
		return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
	}
	/**
	* Checks if a given buffer contains only correct UTF-8.
	* Ported from https://www.cl.cam.ac.uk/%7Emgk25/ucs/utf8_check.c by
	* Markus Kuhn.
	*
	* @param {Buffer} buf The buffer to check
	* @return {Boolean} `true` if `buf` contains only correct UTF-8, else `false`
	* @public
	*/
	function _isValidUTF8(buf) {
		const len = buf.length;
		let i = 0;
		while (i < len) if ((buf[i] & 128) === 0) i++;
		else if ((buf[i] & 224) === 192) {
			if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) return false;
			i += 2;
		} else if ((buf[i] & 240) === 224) {
			if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || buf[i] === 237 && (buf[i + 1] & 224) === 160) return false;
			i += 3;
		} else if ((buf[i] & 248) === 240) {
			if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) return false;
			i += 4;
		} else return false;
		return true;
	}
	/**
	* Determines whether a value is a `Blob`.
	*
	* @param {*} value The value to be tested
	* @return {Boolean} `true` if `value` is a `Blob`, else `false`
	* @private
	*/
	function isBlob(value) {
		return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
	}
	module.exports = {
		isBlob,
		isValidStatusCode,
		isValidUTF8: _isValidUTF8,
		tokenChars: [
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
			0,
			0,
			0,
			1,
			0,
			1,
			1,
			1,
			1,
			1,
			0,
			0,
			1,
			1,
			0,
			1,
			1,
			0,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			0,
			0,
			0,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			1,
			0,
			1,
			0,
			1,
			0
		]
	};
	/* istanbul ignore else */
	if (isUtf8) module.exports.isValidUTF8 = function(buf) {
		return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
	};
	else if (!process.env.WS_NO_UTF_8_VALIDATE) try {
		const isValidUTF8 = (init___vite_optional_peer_dep_utf_8_validate_ws(), __requireESM(__vite_optional_peer_dep_utf_8_validate_ws_exports));
		module.exports.isValidUTF8 = function(buf) {
			return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
		};
	} catch (e) {}
}));
// node_modules/ws/lib/receiver.js
var require_receiver = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var { Writable } = __require("stream");
	var PerMessageDeflate = require_permessage_deflate();
	var { BINARY_TYPES, EMPTY_BUFFER, kStatusCode, kWebSocket } = require_constants();
	var { concat, toArrayBuffer, unmask } = require_buffer_util();
	var { isValidStatusCode, isValidUTF8 } = require_validation();
	var FastBuffer = Buffer[Symbol.species];
	var GET_INFO = 0;
	var GET_PAYLOAD_LENGTH_16 = 1;
	var GET_PAYLOAD_LENGTH_64 = 2;
	var GET_MASK = 3;
	var GET_DATA = 4;
	var INFLATING = 5;
	var DEFER_EVENT = 6;
	/**
	* HyBi Receiver implementation.
	*
	* @extends Writable
	*/
	var Receiver = class extends Writable {
		/**
		* Creates a Receiver instance.
		*
		* @param {Object} [options] Options object
		* @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
		*     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
		*     multiple times in the same tick
		* @param {String} [options.binaryType=nodebuffer] The type for binary data
		* @param {Object} [options.extensions] An object containing the negotiated
		*     extensions
		* @param {Boolean} [options.isServer=false] Specifies whether to operate in
		*     client or server mode
		* @param {Number} [options.maxBufferedChunks=0] The maximum number of
		*     buffered data chunks
		* @param {Number} [options.maxFragments=0] The maximum number of message
		*     fragments
		* @param {Number} [options.maxPayload=0] The maximum allowed message length
		* @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
		*     not to skip UTF-8 validation for text and close messages
		*/
		constructor(options = {}) {
			super();
			this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
			this._binaryType = options.binaryType || BINARY_TYPES[0];
			this._extensions = options.extensions || {};
			this._isServer = !!options.isServer;
			this._maxBufferedChunks = options.maxBufferedChunks | 0;
			this._maxFragments = options.maxFragments | 0;
			this._maxPayload = options.maxPayload | 0;
			this._skipUTF8Validation = !!options.skipUTF8Validation;
			this[kWebSocket] = void 0;
			this._bufferedBytes = 0;
			this._buffers = [];
			this._headIndex = 0;
			this._compressed = false;
			this._payloadLength = 0;
			this._mask = void 0;
			this._fragmented = 0;
			this._masked = false;
			this._fin = false;
			this._opcode = 0;
			this._totalPayloadLength = 0;
			this._messageLength = 0;
			this._numFragments = 0;
			this._fragments = [];
			this._errored = false;
			this._loop = false;
			this._state = GET_INFO;
		}
		/**
		* Implements `Writable.prototype._write()`.
		*
		* @param {Buffer} chunk The chunk of data to write
		* @param {String} encoding The character encoding of `chunk`
		* @param {Function} cb Callback
		* @private
		*/
		_write(chunk, encoding, cb) {
			if (this._errored || this._opcode === 8 && this._state === GET_INFO) {
				cb();
				return;
			}
			if (this._maxBufferedChunks > 0 && this._buffers.length >= this._maxBufferedChunks) {
				cb(this.createError(RangeError, "Too many buffered chunks", false, 1008, "WS_ERR_TOO_MANY_BUFFERED_PARTS"));
				return;
			}
			this._bufferedBytes += chunk.length;
			this._buffers.push(chunk);
			this.startLoop(cb);
		}
		/**
		* Consumes `n` bytes from the buffered data.
		*
		* @param {Number} n The number of bytes to consume
		* @return {Buffer} The consumed bytes
		* @private
		*/
		consume(n) {
			this._bufferedBytes -= n;
			const head = this._buffers[this._headIndex];
			if (n === head.length) {
				this._headIndex++;
				if (!this._fin && !this._compressed && this._state === GET_DATA && head.length !== head.buffer.byteLength) {
					const dst = Buffer.allocUnsafeSlow(n);
					dst.set(head);
					return dst;
				}
				return head;
			}
			if (n < head.length) {
				this._buffers[this._headIndex] = new FastBuffer(head.buffer, head.byteOffset + n, head.length - n);
				if (!this._fin && !this._compressed && this._state === GET_DATA) {
					const dst = Buffer.allocUnsafeSlow(n);
					dst.set(new Uint8Array(head.buffer, head.byteOffset, n));
					return dst;
				}
				return new FastBuffer(head.buffer, head.byteOffset, n);
			}
			let dst;
			if (!this._fin && !this._compressed && this._state === GET_DATA) dst = Buffer.allocUnsafeSlow(n);
			else dst = Buffer.allocUnsafe(n);
			do {
				const buf = this._buffers[this._headIndex];
				const offset = dst.length - n;
				if (n >= buf.length) {
					dst.set(buf, offset);
					this._headIndex++;
				} else {
					dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset);
					this._buffers[this._headIndex] = new FastBuffer(buf.buffer, buf.byteOffset + n, buf.length - n);
				}
				n -= buf.length;
			} while (n > 0);
			return dst;
		}
		/**
		* Flushes already consumed buffers.
		*
		* @private
		*/
		flushConsumedBuffers() {
			if (this._headIndex === 0) return;
			this._buffers.splice(0, this._headIndex);
			this._headIndex = 0;
		}
		/**
		* Starts the parsing loop.
		*
		* @param {Function} cb Callback
		* @private
		*/
		startLoop(cb) {
			this._loop = true;
			do
				switch (this._state) {
					case GET_INFO:
						this.getInfo(cb);
						break;
					case GET_PAYLOAD_LENGTH_16:
						this.getPayloadLength16(cb);
						break;
					case GET_PAYLOAD_LENGTH_64:
						this.getPayloadLength64(cb);
						break;
					case GET_MASK:
						this.getMask();
						break;
					case GET_DATA:
						this.getData(cb);
						break;
					case INFLATING:
					case DEFER_EVENT:
						this.flushConsumedBuffers();
						this._loop = false;
						return;
				}
			while (this._loop);
			this.flushConsumedBuffers();
			if (!this._errored) cb();
		}
		/**
		* Reads the first two bytes of a frame.
		*
		* @param {Function} cb Callback
		* @private
		*/
		getInfo(cb) {
			if (this._bufferedBytes < 2) {
				this._loop = false;
				return;
			}
			let buf = this._buffers[this._headIndex];
			if (buf.length > 2) {
				this._bufferedBytes -= 2;
				this._buffers[this._headIndex] = new FastBuffer(buf.buffer, buf.byteOffset + 2, buf.length - 2);
			} else buf = this.consume(2);
			if ((buf[0] & 48) !== 0) {
				cb(this.createError(RangeError, "RSV2 and RSV3 must be clear", true, 1002, "WS_ERR_UNEXPECTED_RSV_2_3"));
				return;
			}
			const compressed = (buf[0] & 64) === 64;
			if (compressed && !this._extensions[PerMessageDeflate.extensionName]) {
				cb(this.createError(RangeError, "RSV1 must be clear", true, 1002, "WS_ERR_UNEXPECTED_RSV_1"));
				return;
			}
			this._fin = (buf[0] & 128) === 128;
			this._opcode = buf[0] & 15;
			this._payloadLength = buf[1] & 127;
			if (this._opcode === 0) {
				if (compressed) {
					cb(this.createError(RangeError, "RSV1 must be clear", true, 1002, "WS_ERR_UNEXPECTED_RSV_1"));
					return;
				}
				if (!this._fragmented) {
					cb(this.createError(RangeError, "invalid opcode 0", true, 1002, "WS_ERR_INVALID_OPCODE"));
					return;
				}
				this._opcode = this._fragmented;
			} else if (this._opcode === 1 || this._opcode === 2) {
				if (this._fragmented) {
					cb(this.createError(RangeError, `invalid opcode ${this._opcode}`, true, 1002, "WS_ERR_INVALID_OPCODE"));
					return;
				}
				this._compressed = compressed;
			} else if (this._opcode > 7 && this._opcode < 11) {
				if (!this._fin) {
					cb(this.createError(RangeError, "FIN must be set", true, 1002, "WS_ERR_EXPECTED_FIN"));
					return;
				}
				if (compressed) {
					cb(this.createError(RangeError, "RSV1 must be clear", true, 1002, "WS_ERR_UNEXPECTED_RSV_1"));
					return;
				}
				if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
					cb(this.createError(RangeError, `invalid payload length ${this._payloadLength}`, true, 1002, "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"));
					return;
				}
			} else {
				cb(this.createError(RangeError, `invalid opcode ${this._opcode}`, true, 1002, "WS_ERR_INVALID_OPCODE"));
				return;
			}
			if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
			this._masked = (buf[1] & 128) === 128;
			if (this._isServer) {
				if (!this._masked) {
					cb(this.createError(RangeError, "MASK must be set", true, 1002, "WS_ERR_EXPECTED_MASK"));
					return;
				}
			} else if (this._masked) {
				cb(this.createError(RangeError, "MASK must be clear", true, 1002, "WS_ERR_UNEXPECTED_MASK"));
				return;
			}
			if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
			else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
			else this.haveLength(cb);
		}
		/**
		* Gets extended payload length (7+16).
		*
		* @param {Function} cb Callback
		* @private
		*/
		getPayloadLength16(cb) {
			if (this._bufferedBytes < 2) {
				this._loop = false;
				return;
			}
			this._payloadLength = this.consume(2).readUInt16BE(0);
			this.haveLength(cb);
		}
		/**
		* Gets extended payload length (7+64).
		*
		* @param {Function} cb Callback
		* @private
		*/
		getPayloadLength64(cb) {
			if (this._bufferedBytes < 8) {
				this._loop = false;
				return;
			}
			const buf = this.consume(8);
			const num = buf.readUInt32BE(0);
			if (num > Math.pow(2, 21) - 1) {
				cb(this.createError(RangeError, "Unsupported WebSocket frame: payload length > 2^53 - 1", false, 1009, "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"));
				return;
			}
			this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
			this.haveLength(cb);
		}
		/**
		* Payload length has been read.
		*
		* @param {Function} cb Callback
		* @private
		*/
		haveLength(cb) {
			if (this._payloadLength && this._opcode < 8) {
				this._totalPayloadLength += this._payloadLength;
				if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
					cb(this.createError(RangeError, "Max payload size exceeded", false, 1009, "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"));
					return;
				}
			}
			if (this._masked) this._state = GET_MASK;
			else this._state = GET_DATA;
		}
		/**
		* Reads mask bytes.
		*
		* @private
		*/
		getMask() {
			if (this._bufferedBytes < 4) {
				this._loop = false;
				return;
			}
			this._mask = this.consume(4);
			this._state = GET_DATA;
		}
		/**
		* Reads data bytes.
		*
		* @param {Function} cb Callback
		* @private
		*/
		getData(cb) {
			let data = EMPTY_BUFFER;
			if (this._payloadLength) {
				if (this._bufferedBytes < this._payloadLength) {
					this._loop = false;
					return;
				}
				data = this.consume(this._payloadLength);
				if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) unmask(data, this._mask);
			}
			this._mask = void 0;
			if (this._opcode > 7) {
				this.controlMessage(data, cb);
				return;
			}
			if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
				cb(this.createError(RangeError, "Too many message fragments", false, 1008, "WS_ERR_TOO_MANY_BUFFERED_PARTS"));
				return;
			}
			if (this._compressed) {
				this._state = INFLATING;
				this.decompress(data, cb);
				return;
			}
			if (data.length) {
				this._messageLength = this._totalPayloadLength;
				this._fragments.push(data);
			}
			this.dataMessage(cb);
		}
		/**
		* Decompresses data.
		*
		* @param {Buffer} data Compressed data
		* @param {Function} cb Callback
		* @private
		*/
		decompress(data, cb) {
			this._extensions[PerMessageDeflate.extensionName].decompress(data, this._fin, (err, buf) => {
				if (err) return cb(err);
				if (buf.length) {
					this._messageLength += buf.length;
					if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
						cb(this.createError(RangeError, "Max payload size exceeded", false, 1009, "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"));
						return;
					}
					this._fragments.push(buf);
				}
				this.dataMessage(cb);
				if (this._state === GET_INFO) this.startLoop(cb);
			});
		}
		/**
		* Handles a data message.
		*
		* @param {Function} cb Callback
		* @private
		*/
		dataMessage(cb) {
			if (!this._fin) {
				this._state = GET_INFO;
				return;
			}
			const messageLength = this._messageLength;
			const fragments = this._fragments;
			this._totalPayloadLength = 0;
			this._messageLength = 0;
			this._fragmented = 0;
			this._numFragments = 0;
			this._fragments = [];
			if (this._opcode === 2) {
				let data;
				if (this._binaryType === "nodebuffer") data = concat(fragments, messageLength);
				else if (this._binaryType === "arraybuffer") data = toArrayBuffer(concat(fragments, messageLength));
				else if (this._binaryType === "blob") data = new Blob(fragments);
				else data = fragments;
				if (this._allowSynchronousEvents) {
					this.emit("message", data, true);
					this._state = GET_INFO;
				} else {
					this._state = DEFER_EVENT;
					setImmediate(() => {
						this.emit("message", data, true);
						this._state = GET_INFO;
						this.startLoop(cb);
					});
				}
			} else {
				const buf = concat(fragments, messageLength);
				if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
					cb(this.createError(Error, "invalid UTF-8 sequence", true, 1007, "WS_ERR_INVALID_UTF8"));
					return;
				}
				if (this._state === INFLATING || this._allowSynchronousEvents) {
					this.emit("message", buf, false);
					this._state = GET_INFO;
				} else {
					this._state = DEFER_EVENT;
					setImmediate(() => {
						this.emit("message", buf, false);
						this._state = GET_INFO;
						this.startLoop(cb);
					});
				}
			}
		}
		/**
		* Handles a control message.
		*
		* @param {Buffer} data Data to handle
		* @return {(Error|RangeError|undefined)} A possible error
		* @private
		*/
		controlMessage(data, cb) {
			if (this._opcode === 8) {
				if (data.length === 0) {
					this._loop = false;
					this.emit("conclude", 1005, EMPTY_BUFFER);
					this.end();
				} else {
					const code = data.readUInt16BE(0);
					if (!isValidStatusCode(code)) {
						cb(this.createError(RangeError, `invalid status code ${code}`, true, 1002, "WS_ERR_INVALID_CLOSE_CODE"));
						return;
					}
					const buf = new FastBuffer(data.buffer, data.byteOffset + 2, data.length - 2);
					if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
						cb(this.createError(Error, "invalid UTF-8 sequence", true, 1007, "WS_ERR_INVALID_UTF8"));
						return;
					}
					this._loop = false;
					this.emit("conclude", code, buf);
					this.end();
				}
				this._state = GET_INFO;
				return;
			}
			if (this._allowSynchronousEvents) {
				this.emit(this._opcode === 9 ? "ping" : "pong", data);
				this._state = GET_INFO;
			} else {
				this._state = DEFER_EVENT;
				setImmediate(() => {
					this.emit(this._opcode === 9 ? "ping" : "pong", data);
					this._state = GET_INFO;
					this.startLoop(cb);
				});
			}
		}
		/**
		* Builds an error object.
		*
		* @param {function(new:Error|RangeError)} ErrorCtor The error constructor
		* @param {String} message The error message
		* @param {Boolean} prefix Specifies whether or not to add a default prefix to
		*     `message`
		* @param {Number} statusCode The status code
		* @param {String} errorCode The exposed error code
		* @return {(Error|RangeError)} The error
		* @private
		*/
		createError(ErrorCtor, message, prefix, statusCode, errorCode) {
			this._loop = false;
			this._errored = true;
			const err = new ErrorCtor(prefix ? `Invalid WebSocket frame: ${message}` : message);
			Error.captureStackTrace(err, this.createError);
			err.code = errorCode;
			err[kStatusCode] = statusCode;
			return err;
		}
	};
	module.exports = Receiver;
}));
// node_modules/ws/lib/sender.js
var require_sender = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var { Duplex } = __require("stream");
	var { randomFillSync } = __require("crypto");
	var { types: { isUint8Array } } = __require("util");
	var PerMessageDeflate = require_permessage_deflate();
	var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
	var { isBlob, isValidStatusCode } = require_validation();
	var { mask: applyMask, toBuffer } = require_buffer_util();
	var kByteLength = Symbol("kByteLength");
	var maskBuffer = Buffer.alloc(4);
	var RANDOM_POOL_SIZE = 8192;
	var randomPool;
	var randomPoolPointer = RANDOM_POOL_SIZE;
	var DEFAULT = 0;
	var DEFLATING = 1;
	var GET_BLOB_DATA = 2;
	module.exports = class Sender {
		/**
		* Creates a Sender instance.
		*
		* @param {Duplex} socket The connection socket
		* @param {Object} [extensions] An object containing the negotiated extensions
		* @param {Function} [generateMask] The function used to generate the masking
		*     key
		*/
		constructor(socket, extensions, generateMask) {
			this._extensions = extensions || {};
			if (generateMask) {
				this._generateMask = generateMask;
				this._maskBuffer = Buffer.alloc(4);
			}
			this._socket = socket;
			this._firstFragment = true;
			this._compress = false;
			this._bufferedBytes = 0;
			this._queue = [];
			this._state = DEFAULT;
			this.onerror = NOOP;
			this[kWebSocket] = void 0;
		}
		/**
		* Frames a piece of data according to the HyBi WebSocket protocol.
		*
		* @param {(Buffer|String)} data The data to frame
		* @param {Object} options Options object
		* @param {Boolean} [options.fin=false] Specifies whether or not to set the
		*     FIN bit
		* @param {Function} [options.generateMask] The function used to generate the
		*     masking key
		* @param {Boolean} [options.mask=false] Specifies whether or not to mask
		*     `data`
		* @param {Buffer} [options.maskBuffer] The buffer used to store the masking
		*     key
		* @param {Number} options.opcode The opcode
		* @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
		*     modified
		* @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
		*     RSV1 bit
		* @return {(Buffer|String)[]} The framed data
		* @public
		*/
		static frame(data, options) {
			let mask;
			let merge = false;
			let offset = 2;
			let skipMasking = false;
			if (options.mask) {
				mask = options.maskBuffer || maskBuffer;
				if (options.generateMask) options.generateMask(mask);
				else {
					if (randomPoolPointer === RANDOM_POOL_SIZE) {
						/* istanbul ignore else  */
						if (randomPool === void 0) randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
						randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
						randomPoolPointer = 0;
					}
					mask[0] = randomPool[randomPoolPointer++];
					mask[1] = randomPool[randomPoolPointer++];
					mask[2] = randomPool[randomPoolPointer++];
					mask[3] = randomPool[randomPoolPointer++];
				}
				skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
				offset = 6;
			}
			let dataLength;
			if (typeof data === "string") {
				if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) dataLength = options[kByteLength];
				else {
					data = Buffer.from(data);
					dataLength = data.length;
				}
			} else {
				dataLength = data.length;
				merge = options.mask && options.readOnly && !skipMasking;
			}
			let payloadLength = dataLength;
			if (dataLength >= 65536) {
				offset += 8;
				payloadLength = 127;
			} else if (dataLength > 125) {
				offset += 2;
				payloadLength = 126;
			}
			const target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
			target[0] = options.fin ? options.opcode | 128 : options.opcode;
			if (options.rsv1) target[0] |= 64;
			target[1] = payloadLength;
			if (payloadLength === 126) target.writeUInt16BE(dataLength, 2);
			else if (payloadLength === 127) {
				target[2] = target[3] = 0;
				target.writeUIntBE(dataLength, 4, 6);
			}
			if (!options.mask) return dataLength ? [target, data] : [target];
			target[1] |= 128;
			target[offset - 4] = mask[0];
			target[offset - 3] = mask[1];
			target[offset - 2] = mask[2];
			target[offset - 1] = mask[3];
			if (!dataLength) return [target];
			if (skipMasking) return [target, data];
			if (merge) {
				applyMask(data, mask, target, offset, dataLength);
				return [target];
			}
			applyMask(data, mask, data, 0, dataLength);
			return [target, data];
		}
		/**
		* Sends a close message to the other peer.
		*
		* @param {Number} [code] The status code component of the body
		* @param {(String|Buffer)} [data] The message component of the body
		* @param {Boolean} [mask=false] Specifies whether or not to mask the message
		* @param {Function} [cb] Callback
		* @public
		*/
		close(code, data, mask, cb) {
			let buf;
			if (code === void 0) buf = EMPTY_BUFFER;
			else if (typeof code !== "number" || !isValidStatusCode(code)) throw new TypeError("First argument must be a valid error code number");
			else if (data === void 0 || !data.length) {
				buf = Buffer.allocUnsafe(2);
				buf.writeUInt16BE(code, 0);
			} else {
				const length = Buffer.byteLength(data);
				if (length > 123) throw new RangeError("The message must not be greater than 123 bytes");
				buf = Buffer.allocUnsafe(2 + length);
				buf.writeUInt16BE(code, 0);
				if (typeof data === "string") buf.write(data, 2);
				else if (isUint8Array(data)) buf.set(data, 2);
				else throw new TypeError("Second argument must be a string or a Uint8Array");
			}
			const options = {
				[kByteLength]: buf.length,
				fin: true,
				generateMask: this._generateMask,
				mask,
				maskBuffer: this._maskBuffer,
				opcode: 8,
				readOnly: false,
				rsv1: false
			};
			if (this._state !== DEFAULT) this.enqueue([
				this.dispatch,
				buf,
				false,
				options,
				cb
			]);
			else this.sendFrame(Sender.frame(buf, options), cb);
		}
		/**
		* Sends a ping message to the other peer.
		*
		* @param {*} data The message to send
		* @param {Boolean} [mask=false] Specifies whether or not to mask `data`
		* @param {Function} [cb] Callback
		* @public
		*/
		ping(data, mask, cb) {
			let byteLength;
			let readOnly;
			if (typeof data === "string") {
				byteLength = Buffer.byteLength(data);
				readOnly = false;
			} else if (isBlob(data)) {
				byteLength = data.size;
				readOnly = false;
			} else {
				data = toBuffer(data);
				byteLength = data.length;
				readOnly = toBuffer.readOnly;
			}
			if (byteLength > 125) throw new RangeError("The data size must not be greater than 125 bytes");
			const options = {
				[kByteLength]: byteLength,
				fin: true,
				generateMask: this._generateMask,
				mask,
				maskBuffer: this._maskBuffer,
				opcode: 9,
				readOnly,
				rsv1: false
			};
			if (isBlob(data)) {
				if (this._state !== DEFAULT) this.enqueue([
					this.getBlobData,
					data,
					false,
					options,
					cb
				]);
				else this.getBlobData(data, false, options, cb);
			} else if (this._state !== DEFAULT) this.enqueue([
				this.dispatch,
				data,
				false,
				options,
				cb
			]);
			else this.sendFrame(Sender.frame(data, options), cb);
		}
		/**
		* Sends a pong message to the other peer.
		*
		* @param {*} data The message to send
		* @param {Boolean} [mask=false] Specifies whether or not to mask `data`
		* @param {Function} [cb] Callback
		* @public
		*/
		pong(data, mask, cb) {
			let byteLength;
			let readOnly;
			if (typeof data === "string") {
				byteLength = Buffer.byteLength(data);
				readOnly = false;
			} else if (isBlob(data)) {
				byteLength = data.size;
				readOnly = false;
			} else {
				data = toBuffer(data);
				byteLength = data.length;
				readOnly = toBuffer.readOnly;
			}
			if (byteLength > 125) throw new RangeError("The data size must not be greater than 125 bytes");
			const options = {
				[kByteLength]: byteLength,
				fin: true,
				generateMask: this._generateMask,
				mask,
				maskBuffer: this._maskBuffer,
				opcode: 10,
				readOnly,
				rsv1: false
			};
			if (isBlob(data)) {
				if (this._state !== DEFAULT) this.enqueue([
					this.getBlobData,
					data,
					false,
					options,
					cb
				]);
				else this.getBlobData(data, false, options, cb);
			} else if (this._state !== DEFAULT) this.enqueue([
				this.dispatch,
				data,
				false,
				options,
				cb
			]);
			else this.sendFrame(Sender.frame(data, options), cb);
		}
		/**
		* Sends a data message to the other peer.
		*
		* @param {*} data The message to send
		* @param {Object} options Options object
		* @param {Boolean} [options.binary=false] Specifies whether `data` is binary
		*     or text
		* @param {Boolean} [options.compress=false] Specifies whether or not to
		*     compress `data`
		* @param {Boolean} [options.fin=false] Specifies whether the fragment is the
		*     last one
		* @param {Boolean} [options.mask=false] Specifies whether or not to mask
		*     `data`
		* @param {Function} [cb] Callback
		* @public
		*/
		send(data, options, cb) {
			const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
			let opcode = options.binary ? 2 : 1;
			let rsv1 = options.compress;
			let byteLength;
			let readOnly;
			if (typeof data === "string") {
				byteLength = Buffer.byteLength(data);
				readOnly = false;
			} else if (isBlob(data)) {
				byteLength = data.size;
				readOnly = false;
			} else {
				data = toBuffer(data);
				byteLength = data.length;
				readOnly = toBuffer.readOnly;
			}
			if (this._firstFragment) {
				this._firstFragment = false;
				if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) rsv1 = byteLength >= perMessageDeflate._threshold;
				this._compress = rsv1;
			} else {
				rsv1 = false;
				opcode = 0;
			}
			if (options.fin) this._firstFragment = true;
			const opts = {
				[kByteLength]: byteLength,
				fin: options.fin,
				generateMask: this._generateMask,
				mask: options.mask,
				maskBuffer: this._maskBuffer,
				opcode,
				readOnly,
				rsv1
			};
			if (isBlob(data)) {
				if (this._state !== DEFAULT) this.enqueue([
					this.getBlobData,
					data,
					this._compress,
					opts,
					cb
				]);
				else this.getBlobData(data, this._compress, opts, cb);
			} else if (this._state !== DEFAULT) this.enqueue([
				this.dispatch,
				data,
				this._compress,
				opts,
				cb
			]);
			else this.dispatch(data, this._compress, opts, cb);
		}
		/**
		* Gets the contents of a blob as binary data.
		*
		* @param {Blob} blob The blob
		* @param {Boolean} [compress=false] Specifies whether or not to compress
		*     the data
		* @param {Object} options Options object
		* @param {Boolean} [options.fin=false] Specifies whether or not to set the
		*     FIN bit
		* @param {Function} [options.generateMask] The function used to generate the
		*     masking key
		* @param {Boolean} [options.mask=false] Specifies whether or not to mask
		*     `data`
		* @param {Buffer} [options.maskBuffer] The buffer used to store the masking
		*     key
		* @param {Number} options.opcode The opcode
		* @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
		*     modified
		* @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
		*     RSV1 bit
		* @param {Function} [cb] Callback
		* @private
		*/
		getBlobData(blob, compress, options, cb) {
			this._bufferedBytes += options[kByteLength];
			this._state = GET_BLOB_DATA;
			blob.arrayBuffer().then((arrayBuffer) => {
				if (this._socket.destroyed) {
					const err = /* @__PURE__ */ new Error("The socket was closed while the blob was being read");
					process.nextTick(callCallbacks, this, err, cb);
					return;
				}
				this._bufferedBytes -= options[kByteLength];
				const data = toBuffer(arrayBuffer);
				if (!compress) {
					this._state = DEFAULT;
					this.sendFrame(Sender.frame(data, options), cb);
					this.dequeue();
				} else this.dispatch(data, compress, options, cb);
			}).catch((err) => {
				process.nextTick(onError, this, err, cb);
			});
		}
		/**
		* Dispatches a message.
		*
		* @param {(Buffer|String)} data The message to send
		* @param {Boolean} [compress=false] Specifies whether or not to compress
		*     `data`
		* @param {Object} options Options object
		* @param {Boolean} [options.fin=false] Specifies whether or not to set the
		*     FIN bit
		* @param {Function} [options.generateMask] The function used to generate the
		*     masking key
		* @param {Boolean} [options.mask=false] Specifies whether or not to mask
		*     `data`
		* @param {Buffer} [options.maskBuffer] The buffer used to store the masking
		*     key
		* @param {Number} options.opcode The opcode
		* @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
		*     modified
		* @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
		*     RSV1 bit
		* @param {Function} [cb] Callback
		* @private
		*/
		dispatch(data, compress, options, cb) {
			if (!compress) {
				this.sendFrame(Sender.frame(data, options), cb);
				return;
			}
			const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
			this._bufferedBytes += options[kByteLength];
			this._state = DEFLATING;
			perMessageDeflate.compress(data, options.fin, (_, buf) => {
				if (this._socket.destroyed) {
					const err = /* @__PURE__ */ new Error("The socket was closed while data was being compressed");
					callCallbacks(this, err, cb);
					return;
				}
				this._bufferedBytes -= options[kByteLength];
				this._state = DEFAULT;
				options.readOnly = false;
				this.sendFrame(Sender.frame(buf, options), cb);
				this.dequeue();
			});
		}
		/**
		* Executes queued send operations.
		*
		* @private
		*/
		dequeue() {
			while (this._state === DEFAULT && this._queue.length) {
				const params = this._queue.shift();
				this._bufferedBytes -= params[3][kByteLength];
				Reflect.apply(params[0], this, params.slice(1));
			}
		}
		/**
		* Enqueues a send operation.
		*
		* @param {Array} params Send operation parameters.
		* @private
		*/
		enqueue(params) {
			this._bufferedBytes += params[3][kByteLength];
			this._queue.push(params);
		}
		/**
		* Sends a frame.
		*
		* @param {(Buffer | String)[]} list The frame to send
		* @param {Function} [cb] Callback
		* @private
		*/
		sendFrame(list, cb) {
			if (list.length === 2) {
				this._socket.cork();
				this._socket.write(list[0]);
				this._socket.write(list[1], cb);
				this._socket.uncork();
			} else this._socket.write(list[0], cb);
		}
	};
	/**
	* Calls queued callbacks with an error.
	*
	* @param {Sender} sender The `Sender` instance
	* @param {Error} err The error to call the callbacks with
	* @param {Function} [cb] The first callback
	* @private
	*/
	function callCallbacks(sender, err, cb) {
		if (typeof cb === "function") cb(err);
		for (let i = 0; i < sender._queue.length; i++) {
			const params = sender._queue[i];
			const callback = params[params.length - 1];
			if (typeof callback === "function") callback(err);
		}
	}
	/**
	* Handles a `Sender` error.
	*
	* @param {Sender} sender The `Sender` instance
	* @param {Error} err The error
	* @param {Function} [cb] The first pending callback
	* @private
	*/
	function onError(sender, err, cb) {
		callCallbacks(sender, err, cb);
		sender.onerror(err);
	}
}));
// node_modules/ws/lib/event-target.js
var require_event_target = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var { kForOnEventAttribute, kListener } = require_constants();
	var kCode = Symbol("kCode");
	var kData = Symbol("kData");
	var kError = Symbol("kError");
	var kMessage = Symbol("kMessage");
	var kReason = Symbol("kReason");
	var kTarget = Symbol("kTarget");
	var kType = Symbol("kType");
	var kWasClean = Symbol("kWasClean");
	/**
	* Class representing an event.
	*/
	var Event = class {
		/**
		* Create a new `Event`.
		*
		* @param {String} type The name of the event
		* @throws {TypeError} If the `type` argument is not specified
		*/
		constructor(type) {
			this[kTarget] = null;
			this[kType] = type;
		}
		/**
		* @type {*}
		*/
		get target() {
			return this[kTarget];
		}
		/**
		* @type {String}
		*/
		get type() {
			return this[kType];
		}
	};
	Object.defineProperty(Event.prototype, "target", { enumerable: true });
	Object.defineProperty(Event.prototype, "type", { enumerable: true });
	/**
	* Class representing a close event.
	*
	* @extends Event
	*/
	var CloseEvent = class extends Event {
		/**
		* Create a new `CloseEvent`.
		*
		* @param {String} type The name of the event
		* @param {Object} [options] A dictionary object that allows for setting
		*     attributes via object members of the same name
		* @param {Number} [options.code=0] The status code explaining why the
		*     connection was closed
		* @param {String} [options.reason=''] A human-readable string explaining why
		*     the connection was closed
		* @param {Boolean} [options.wasClean=false] Indicates whether or not the
		*     connection was cleanly closed
		*/
		constructor(type, options = {}) {
			super(type);
			this[kCode] = options.code === void 0 ? 0 : options.code;
			this[kReason] = options.reason === void 0 ? "" : options.reason;
			this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
		}
		/**
		* @type {Number}
		*/
		get code() {
			return this[kCode];
		}
		/**
		* @type {String}
		*/
		get reason() {
			return this[kReason];
		}
		/**
		* @type {Boolean}
		*/
		get wasClean() {
			return this[kWasClean];
		}
	};
	Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
	Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
	Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
	/**
	* Class representing an error event.
	*
	* @extends Event
	*/
	var ErrorEvent = class extends Event {
		/**
		* Create a new `ErrorEvent`.
		*
		* @param {String} type The name of the event
		* @param {Object} [options] A dictionary object that allows for setting
		*     attributes via object members of the same name
		* @param {*} [options.error=null] The error that generated this event
		* @param {String} [options.message=''] The error message
		*/
		constructor(type, options = {}) {
			super(type);
			this[kError] = options.error === void 0 ? null : options.error;
			this[kMessage] = options.message === void 0 ? "" : options.message;
		}
		/**
		* @type {*}
		*/
		get error() {
			return this[kError];
		}
		/**
		* @type {String}
		*/
		get message() {
			return this[kMessage];
		}
	};
	Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
	Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
	/**
	* Class representing a message event.
	*
	* @extends Event
	*/
	var MessageEvent = class extends Event {
		/**
		* Create a new `MessageEvent`.
		*
		* @param {String} type The name of the event
		* @param {Object} [options] A dictionary object that allows for setting
		*     attributes via object members of the same name
		* @param {*} [options.data=null] The message content
		*/
		constructor(type, options = {}) {
			super(type);
			this[kData] = options.data === void 0 ? null : options.data;
		}
		/**
		* @type {*}
		*/
		get data() {
			return this[kData];
		}
	};
	Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
	module.exports = {
		CloseEvent,
		ErrorEvent,
		Event,
		EventTarget: {
			/**
			* Register an event listener.
			*
			* @param {String} type A string representing the event type to listen for
			* @param {(Function|Object)} handler The listener to add
			* @param {Object} [options] An options object specifies characteristics about
			*     the event listener
			* @param {Boolean} [options.once=false] A `Boolean` indicating that the
			*     listener should be invoked at most once after being added. If `true`,
			*     the listener would be automatically removed when invoked.
			* @public
			*/
			addEventListener(type, handler, options = {}) {
				for (const listener of this.listeners(type)) if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) return;
				let wrapper;
				if (type === "message") wrapper = function onMessage(data, isBinary) {
					const event = new MessageEvent("message", { data: isBinary ? data : data.toString() });
					event[kTarget] = this;
					callListener(handler, this, event);
				};
				else if (type === "close") wrapper = function onClose(code, message) {
					const event = new CloseEvent("close", {
						code,
						reason: message.toString(),
						wasClean: this._closeFrameReceived && this._closeFrameSent
					});
					event[kTarget] = this;
					callListener(handler, this, event);
				};
				else if (type === "error") wrapper = function onError(error) {
					const event = new ErrorEvent("error", {
						error,
						message: error.message
					});
					event[kTarget] = this;
					callListener(handler, this, event);
				};
				else if (type === "open") wrapper = function onOpen() {
					const event = new Event("open");
					event[kTarget] = this;
					callListener(handler, this, event);
				};
				else return;
				wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
				wrapper[kListener] = handler;
				if (options.once) this.once(type, wrapper);
				else this.on(type, wrapper);
			},
			/**
			* Remove an event listener.
			*
			* @param {String} type A string representing the event type to remove
			* @param {(Function|Object)} handler The listener to remove
			* @public
			*/
			removeEventListener(type, handler) {
				for (const listener of this.listeners(type)) if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
					this.removeListener(type, listener);
					break;
				}
			}
		},
		MessageEvent
	};
	/**
	* Call an event listener
	*
	* @param {(Function|Object)} listener The listener to call
	* @param {*} thisArg The value to use as `this`` when calling the listener
	* @param {Event} event The event to pass to the listener
	* @private
	*/
	function callListener(listener, thisArg, event) {
		if (typeof listener === "object" && listener.handleEvent) listener.handleEvent.call(listener, event);
		else listener.call(thisArg, event);
	}
}));
// node_modules/ws/lib/extension.js
var require_extension = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var { tokenChars } = require_validation();
	/**
	* Adds an offer to the map of extension offers or a parameter to the map of
	* parameters.
	*
	* @param {Object} dest The map of extension offers or parameters
	* @param {String} name The extension or parameter name
	* @param {(Object|Boolean|String)} elem The extension parameters or the
	*     parameter value
	* @private
	*/
	function push(dest, name, elem) {
		if (dest[name] === void 0) dest[name] = [elem];
		else dest[name].push(elem);
	}
	/**
	* Parses the `Sec-WebSocket-Extensions` header into an object.
	*
	* @param {String} header The field value of the header
	* @return {Object} The parsed object
	* @public
	*/
	function parse(header) {
		const offers = Object.create(null);
		let params = Object.create(null);
		let mustUnescape = false;
		let isEscaping = false;
		let inQuotes = false;
		let extensionName;
		let paramName;
		let start = -1;
		let code = -1;
		let end = -1;
		let i = 0;
		for (; i < header.length; i++) {
			code = header.charCodeAt(i);
			if (extensionName === void 0) {
				if (end === -1 && tokenChars[code] === 1) {
					if (start === -1) start = i;
				} else if (i !== 0 && (code === 32 || code === 9)) {
					if (end === -1 && start !== -1) end = i;
				} else if (code === 59 || code === 44) {
					if (start === -1) throw new SyntaxError(`Unexpected character at index ${i}`);
					if (end === -1) end = i;
					const name = header.slice(start, end);
					if (code === 44) {
						push(offers, name, params);
						params = Object.create(null);
					} else extensionName = name;
					start = end = -1;
				} else throw new SyntaxError(`Unexpected character at index ${i}`);
			} else if (paramName === void 0) {
				if (end === -1 && tokenChars[code] === 1) {
					if (start === -1) start = i;
				} else if (code === 32 || code === 9) {
					if (end === -1 && start !== -1) end = i;
				} else if (code === 59 || code === 44) {
					if (start === -1) throw new SyntaxError(`Unexpected character at index ${i}`);
					if (end === -1) end = i;
					push(params, header.slice(start, end), true);
					if (code === 44) {
						push(offers, extensionName, params);
						params = Object.create(null);
						extensionName = void 0;
					}
					start = end = -1;
				} else if (code === 61 && start !== -1 && end === -1) {
					paramName = header.slice(start, i);
					start = end = -1;
				} else throw new SyntaxError(`Unexpected character at index ${i}`);
			} else if (isEscaping) {
				if (tokenChars[code] !== 1) throw new SyntaxError(`Unexpected character at index ${i}`);
				if (start === -1) start = i;
				else if (!mustUnescape) mustUnescape = true;
				isEscaping = false;
			} else if (inQuotes) {
				if (tokenChars[code] === 1) {
					if (start === -1) start = i;
				} else if (code === 34 && start !== -1) {
					inQuotes = false;
					end = i;
				} else if (code === 92) isEscaping = true;
				else throw new SyntaxError(`Unexpected character at index ${i}`);
			} else if (code === 34 && header.charCodeAt(i - 1) === 61) inQuotes = true;
			else if (end === -1 && tokenChars[code] === 1) {
				if (start === -1) start = i;
			} else if (start !== -1 && (code === 32 || code === 9)) {
				if (end === -1) end = i;
			} else if (code === 59 || code === 44) {
				if (start === -1) throw new SyntaxError(`Unexpected character at index ${i}`);
				if (end === -1) end = i;
				let value = header.slice(start, end);
				if (mustUnescape) {
					value = value.replace(/\\/g, "");
					mustUnescape = false;
				}
				push(params, paramName, value);
				if (code === 44) {
					push(offers, extensionName, params);
					params = Object.create(null);
					extensionName = void 0;
				}
				paramName = void 0;
				start = end = -1;
			} else throw new SyntaxError(`Unexpected character at index ${i}`);
		}
		if (start === -1 || inQuotes || code === 32 || code === 9) throw new SyntaxError("Unexpected end of input");
		if (end === -1) end = i;
		const token = header.slice(start, end);
		if (extensionName === void 0) push(offers, token, params);
		else {
			if (paramName === void 0) push(params, token, true);
			else if (mustUnescape) push(params, paramName, token.replace(/\\/g, ""));
			else push(params, paramName, token);
			push(offers, extensionName, params);
		}
		return offers;
	}
	/**
	* Builds the `Sec-WebSocket-Extensions` header field value.
	*
	* @param {Object} extensions The map of extensions and parameters to format
	* @return {String} A string representing the given object
	* @public
	*/
	function format(extensions) {
		return Object.keys(extensions).map((extension) => {
			let configurations = extensions[extension];
			if (!Array.isArray(configurations)) configurations = [configurations];
			return configurations.map((params) => {
				return [extension].concat(Object.keys(params).map((k) => {
					let values = params[k];
					if (!Array.isArray(values)) values = [values];
					return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
				})).join("; ");
			}).join(", ");
		}).join(", ");
	}
	module.exports = {
		format,
		parse
	};
}));
// node_modules/ws/lib/websocket.js
var require_websocket = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var EventEmitter = __require("events");
	var https = __require("https");
	var http = __require("http");
	var net = __require("net");
	var querystring = __require("querystring");
	var tls = __require("tls");
	var { randomBytes, createHash } = __require("crypto");
	var { Duplex, Readable } = __require("stream");
	var { URL } = __require("url");
	var PerMessageDeflate = require_permessage_deflate();
	var Receiver = require_receiver();
	var Sender = require_sender();
	var { isBlob } = require_validation();
	var { BINARY_TYPES, CLOSE_TIMEOUT, EMPTY_BUFFER, GUID, kForOnEventAttribute, kListener, kStatusCode, kWebSocket, NOOP } = require_constants();
	var { EventTarget: { addEventListener, removeEventListener } } = require_event_target();
	var { format, parse } = require_extension();
	var { toBuffer } = require_buffer_util();
	var kAborted = Symbol("kAborted");
	var protocolVersions = [8, 13];
	var readyStates = [
		"CONNECTING",
		"OPEN",
		"CLOSING",
		"CLOSED"
	];
	var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
	/**
	* Class representing a WebSocket.
	*
	* @extends EventEmitter
	*/
	var WebSocket = class WebSocket extends EventEmitter {
		/**
		* Create a new `WebSocket`.
		*
		* @param {(String|URL)} address The URL to which to connect
		* @param {(String|String[])} [protocols] The subprotocols
		* @param {Object} [options] Connection options
		*/
		constructor(address, protocols, options) {
			super();
			this._binaryType = BINARY_TYPES[0];
			this._closeCode = 1006;
			this._closeFrameReceived = false;
			this._closeFrameSent = false;
			this._closeMessage = EMPTY_BUFFER;
			this._closeTimer = null;
			this._errorEmitted = false;
			this._extensions = {};
			this._paused = false;
			this._protocol = "";
			this._readyState = WebSocket.CONNECTING;
			this._receiver = null;
			this._sender = null;
			this._socket = null;
			if (address !== null) {
				this._bufferedAmount = 0;
				this._isServer = false;
				this._redirects = 0;
				if (protocols === void 0) {
					if (!options || options.protocols === void 0) protocols = [];
					else if (Array.isArray(options.protocols)) protocols = options.protocols;
					else protocols = [options.protocols];
				} else if (!Array.isArray(protocols)) {
					if (typeof protocols === "object" && protocols !== null) {
						options = protocols;
						if (options.protocols === void 0) protocols = [];
						else if (Array.isArray(options.protocols)) protocols = options.protocols;
						else protocols = [options.protocols];
					} else protocols = [protocols];
				}
				options = initAsClient(this, address, protocols, options);
			} else this._isServer = true;
			if (options.autoPong) {
				this._autoPong = true;
				this._autoPongComplete = () => autoPongComplete(this);
				this._pendingAutoPongs = 0;
				this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0;
			}
			this._closeTimeout = options.closeTimeout;
		}
		/**
		* For historical reasons, the custom "nodebuffer" type is used by the default
		* instead of "blob".
		*
		* @type {String}
		*/
		get binaryType() {
			return this._binaryType;
		}
		set binaryType(type) {
			if (!BINARY_TYPES.includes(type)) return;
			this._binaryType = type;
			if (this._receiver) this._receiver._binaryType = type;
		}
		/**
		* @type {Number}
		*/
		get bufferedAmount() {
			if (!this._socket) return this._bufferedAmount;
			return this._socket._writableState.length + this._sender._bufferedBytes;
		}
		/**
		* @type {String}
		*/
		get extensions() {
			return Object.keys(this._extensions).join();
		}
		/**
		* @type {Boolean}
		*/
		get isPaused() {
			return this._paused;
		}
		/**
		* @type {Function}
		*/
		/* istanbul ignore next */
		get onclose() {
			return null;
		}
		/**
		* @type {Function}
		*/
		/* istanbul ignore next */
		get onerror() {
			return null;
		}
		/**
		* @type {Function}
		*/
		/* istanbul ignore next */
		get onopen() {
			return null;
		}
		/**
		* @type {Function}
		*/
		/* istanbul ignore next */
		get onmessage() {
			return null;
		}
		/**
		* @type {String}
		*/
		get protocol() {
			return this._protocol;
		}
		/**
		* @type {Number}
		*/
		get readyState() {
			return this._readyState;
		}
		/**
		* @type {String}
		*/
		get url() {
			return this._url;
		}
		/**
		* Set up the socket and the internal resources.
		*
		* @param {Duplex} socket The network socket between the server and client
		* @param {Buffer} head The first packet of the upgraded stream
		* @param {Object} options Options object
		* @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
		*     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
		*     multiple times in the same tick
		* @param {Function} [options.generateMask] The function used to generate the
		*     masking key
		* @param {Number} [options.maxBufferedChunks=0] The maximum number of
		*     buffered data chunks
		* @param {Number} [options.maxFragments=0] The maximum number of message
		*     fragments
		* @param {Number} [options.maxPayload=0] The maximum allowed message size
		* @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
		*     not to skip UTF-8 validation for text and close messages
		* @private
		*/
		setSocket(socket, head, options) {
			const receiver = new Receiver({
				allowSynchronousEvents: options.allowSynchronousEvents,
				binaryType: this.binaryType,
				extensions: this._extensions,
				isServer: this._isServer,
				maxBufferedChunks: options.maxBufferedChunks,
				maxFragments: options.maxFragments,
				maxPayload: options.maxPayload,
				skipUTF8Validation: options.skipUTF8Validation
			});
			const sender = new Sender(socket, this._extensions, options.generateMask);
			this._receiver = receiver;
			this._sender = sender;
			this._socket = socket;
			receiver[kWebSocket] = this;
			sender[kWebSocket] = this;
			socket[kWebSocket] = this;
			receiver.on("conclude", receiverOnConclude);
			receiver.on("drain", receiverOnDrain);
			receiver.on("error", receiverOnError);
			receiver.on("message", receiverOnMessage);
			receiver.on("ping", receiverOnPing);
			receiver.on("pong", receiverOnPong);
			sender.onerror = senderOnError;
			if (socket.setTimeout) socket.setTimeout(0);
			if (socket.setNoDelay) socket.setNoDelay();
			if (head.length > 0) socket.unshift(head);
			socket.on("close", socketOnClose);
			socket.on("data", socketOnData);
			socket.on("end", socketOnEnd);
			socket.on("error", socketOnError);
			this._readyState = WebSocket.OPEN;
			this.emit("open");
		}
		/**
		* Emit the `'close'` event.
		*
		* @private
		*/
		emitClose() {
			if (!this._socket) {
				this._readyState = WebSocket.CLOSED;
				this.emit("close", this._closeCode, this._closeMessage);
				return;
			}
			if (this._extensions[PerMessageDeflate.extensionName]) this._extensions[PerMessageDeflate.extensionName].cleanup();
			this._receiver.removeAllListeners();
			this._readyState = WebSocket.CLOSED;
			this.emit("close", this._closeCode, this._closeMessage);
		}
		/**
		* Start a closing handshake.
		*
		*          +----------+   +-----------+   +----------+
		*     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
		*    |     +----------+   +-----------+   +----------+     |
		*          +----------+   +-----------+         |
		* CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
		*          +----------+   +-----------+   |
		*    |           |                        |   +---+        |
		*                +------------------------+-->|fin| - - - -
		*    |         +---+                      |   +---+
		*     - - - - -|fin|<---------------------+
		*              +---+
		*
		* @param {Number} [code] Status code explaining why the connection is closing
		* @param {(String|Buffer)} [data] The reason why the connection is
		*     closing
		* @public
		*/
		close(code, data) {
			if (this.readyState === WebSocket.CLOSED) return;
			if (this.readyState === WebSocket.CONNECTING) {
				abortHandshake(this, this._req, "WebSocket was closed before the connection was established");
				return;
			}
			if (this.readyState === WebSocket.CLOSING) {
				if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) this._socket.end();
				return;
			}
			this._sender.close(code, data, !this._isServer, (err) => {
				if (err) return;
				this._closeFrameSent = true;
				if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) this._socket.end();
			});
			this._readyState = WebSocket.CLOSING;
			setCloseTimer(this);
		}
		/**
		* Pause the socket.
		*
		* @public
		*/
		pause() {
			if (this.readyState === WebSocket.CONNECTING || this.readyState === WebSocket.CLOSED) return;
			this._paused = true;
			this._socket.pause();
		}
		/**
		* Send a ping.
		*
		* @param {*} [data] The data to send
		* @param {Boolean} [mask] Indicates whether or not to mask `data`
		* @param {Function} [cb] Callback which is executed when the ping is sent
		* @public
		*/
		ping(data, mask, cb) {
			if (this.readyState === WebSocket.CONNECTING) throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
			if (typeof data === "function") {
				cb = data;
				data = mask = void 0;
			} else if (typeof mask === "function") {
				cb = mask;
				mask = void 0;
			}
			if (typeof data === "number") data = data.toString();
			if (this.readyState !== WebSocket.OPEN) {
				sendAfterClose(this, data, cb);
				return;
			}
			if (mask === void 0) mask = !this._isServer;
			this._sender.ping(data || EMPTY_BUFFER, mask, cb);
		}
		/**
		* Send a pong.
		*
		* @param {*} [data] The data to send
		* @param {Boolean} [mask] Indicates whether or not to mask `data`
		* @param {Function} [cb] Callback which is executed when the pong is sent
		* @public
		*/
		pong(data, mask, cb) {
			if (this.readyState === WebSocket.CONNECTING) throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
			if (typeof data === "function") {
				cb = data;
				data = mask = void 0;
			} else if (typeof mask === "function") {
				cb = mask;
				mask = void 0;
			}
			if (typeof data === "number") data = data.toString();
			if (this.readyState !== WebSocket.OPEN) {
				sendAfterClose(this, data, cb);
				return;
			}
			if (mask === void 0) mask = !this._isServer;
			this._sender.pong(data || EMPTY_BUFFER, mask, cb);
		}
		/**
		* Resume the socket.
		*
		* @public
		*/
		resume() {
			if (this.readyState === WebSocket.CONNECTING || this.readyState === WebSocket.CLOSED) return;
			this._paused = false;
			if (!this._receiver._writableState.needDrain) this._socket.resume();
		}
		/**
		* Send a data message.
		*
		* @param {*} data The message to send
		* @param {Object} [options] Options object
		* @param {Boolean} [options.binary] Specifies whether `data` is binary or
		*     text
		* @param {Boolean} [options.compress] Specifies whether or not to compress
		*     `data`
		* @param {Boolean} [options.fin=true] Specifies whether the fragment is the
		*     last one
		* @param {Boolean} [options.mask] Specifies whether or not to mask `data`
		* @param {Function} [cb] Callback which is executed when data is written out
		* @public
		*/
		send(data, options, cb) {
			if (this.readyState === WebSocket.CONNECTING) throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
			if (typeof options === "function") {
				cb = options;
				options = {};
			}
			if (typeof data === "number") data = data.toString();
			if (this.readyState !== WebSocket.OPEN) {
				sendAfterClose(this, data, cb);
				return;
			}
			const opts = {
				binary: typeof data !== "string",
				mask: !this._isServer,
				compress: true,
				fin: true,
				...options
			};
			if (!this._extensions[PerMessageDeflate.extensionName]) opts.compress = false;
			this._sender.send(data || EMPTY_BUFFER, opts, cb);
		}
		/**
		* Forcibly close the connection.
		*
		* @public
		*/
		terminate() {
			if (this.readyState === WebSocket.CLOSED) return;
			if (this.readyState === WebSocket.CONNECTING) {
				abortHandshake(this, this._req, "WebSocket was closed before the connection was established");
				return;
			}
			if (this._socket) {
				this._readyState = WebSocket.CLOSING;
				this._socket.destroy();
			}
		}
	};
	/**
	* @constant {Number} CONNECTING
	* @memberof WebSocket
	*/
	Object.defineProperty(WebSocket, "CONNECTING", {
		enumerable: true,
		value: readyStates.indexOf("CONNECTING")
	});
	/**
	* @constant {Number} CONNECTING
	* @memberof WebSocket.prototype
	*/
	Object.defineProperty(WebSocket.prototype, "CONNECTING", {
		enumerable: true,
		value: readyStates.indexOf("CONNECTING")
	});
	/**
	* @constant {Number} OPEN
	* @memberof WebSocket
	*/
	Object.defineProperty(WebSocket, "OPEN", {
		enumerable: true,
		value: readyStates.indexOf("OPEN")
	});
	/**
	* @constant {Number} OPEN
	* @memberof WebSocket.prototype
	*/
	Object.defineProperty(WebSocket.prototype, "OPEN", {
		enumerable: true,
		value: readyStates.indexOf("OPEN")
	});
	/**
	* @constant {Number} CLOSING
	* @memberof WebSocket
	*/
	Object.defineProperty(WebSocket, "CLOSING", {
		enumerable: true,
		value: readyStates.indexOf("CLOSING")
	});
	/**
	* @constant {Number} CLOSING
	* @memberof WebSocket.prototype
	*/
	Object.defineProperty(WebSocket.prototype, "CLOSING", {
		enumerable: true,
		value: readyStates.indexOf("CLOSING")
	});
	/**
	* @constant {Number} CLOSED
	* @memberof WebSocket
	*/
	Object.defineProperty(WebSocket, "CLOSED", {
		enumerable: true,
		value: readyStates.indexOf("CLOSED")
	});
	/**
	* @constant {Number} CLOSED
	* @memberof WebSocket.prototype
	*/
	Object.defineProperty(WebSocket.prototype, "CLOSED", {
		enumerable: true,
		value: readyStates.indexOf("CLOSED")
	});
	[
		"binaryType",
		"bufferedAmount",
		"extensions",
		"isPaused",
		"protocol",
		"readyState",
		"url"
	].forEach((property) => {
		Object.defineProperty(WebSocket.prototype, property, { enumerable: true });
	});
	[
		"open",
		"error",
		"close",
		"message"
	].forEach((method) => {
		Object.defineProperty(WebSocket.prototype, `on${method}`, {
			enumerable: true,
			get() {
				for (const listener of this.listeners(method)) if (listener[kForOnEventAttribute]) return listener[kListener];
				return null;
			},
			set(handler) {
				for (const listener of this.listeners(method)) if (listener[kForOnEventAttribute]) {
					this.removeListener(method, listener);
					break;
				}
				if (typeof handler !== "function") return;
				this.addEventListener(method, handler, { [kForOnEventAttribute]: true });
			}
		});
	});
	WebSocket.prototype.addEventListener = addEventListener;
	WebSocket.prototype.removeEventListener = removeEventListener;
	module.exports = WebSocket;
	/**
	* Initialize a WebSocket client.
	*
	* @param {WebSocket} websocket The client to initialize
	* @param {(String|URL)} address The URL to which to connect
	* @param {Array} protocols The subprotocols
	* @param {Object} [options] Connection options
	* @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether any
	*     of the `'message'`, `'ping'`, and `'pong'` events can be emitted multiple
	*     times in the same tick
	* @param {Boolean} [options.autoPong=true] Specifies whether or not to
	*     automatically send a pong in response to a ping
	* @param {Number} [options.closeTimeout=30000] Duration in milliseconds to wait
	*     for the closing handshake to finish after `websocket.close()` is called
	* @param {Function} [options.finishRequest] A function which can be used to
	*     customize the headers of each http request before it is sent
	* @param {Boolean} [options.followRedirects=false] Whether or not to follow
	*     redirects
	* @param {Function} [options.generateMask] The function used to generate the
	*     masking key
	* @param {Number} [options.handshakeTimeout] Timeout in milliseconds for the
	*     handshake request
	* @param {Number} [options.maxBufferedChunks=262144] The maximum number of
	*     buffered data chunks
	* @param {Number} [options.maxFragments=16384] The maximum number of message
	*     fragments
	* @param {Number} [options.maxPayload=104857600] The maximum allowed message
	*     size
	* @param {Number} [options.maxPendingAutoPongs=60] The maximum number of
	*     pending automatic pongs
	* @param {Number} [options.maxRedirects=10] The maximum number of redirects
	*     allowed
	* @param {String} [options.origin] Value of the `Origin` or
	*     `Sec-WebSocket-Origin` header
	* @param {(Boolean|Object)} [options.perMessageDeflate=true] Enable/disable
	*     permessage-deflate
	* @param {Number} [options.protocolVersion=13] Value of the
	*     `Sec-WebSocket-Version` header
	* @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
	*     not to skip UTF-8 validation for text and close messages
	* @return {Object} The resolved options object used for initialization
	* @private
	*/
	function initAsClient(websocket, address, protocols, options) {
		const opts = {
			allowSynchronousEvents: true,
			autoPong: true,
			closeTimeout: CLOSE_TIMEOUT,
			protocolVersion: protocolVersions[1],
			maxBufferedChunks: 262144,
			maxFragments: 16384,
			maxPayload: 0x6400000,
			maxPendingAutoPongs: 60,
			skipUTF8Validation: false,
			perMessageDeflate: true,
			followRedirects: false,
			maxRedirects: 10,
			...options,
			socketPath: void 0,
			hostname: void 0,
			protocol: void 0,
			protocols: void 0,
			timeout: void 0,
			method: "GET",
			host: void 0,
			path: void 0,
			port: void 0
		};
		if (!protocolVersions.includes(opts.protocolVersion)) throw new RangeError(`Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`);
		let parsedUrl;
		if (address instanceof URL) parsedUrl = address;
		else try {
			parsedUrl = new URL(address);
		} catch {
			throw new SyntaxError(`Invalid URL: ${address}`);
		}
		if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
			parsedUrl = new URL(parsedUrl);
			parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:";
		}
		websocket._url = parsedUrl.href;
		const isSecure = parsedUrl.protocol === "wss:";
		const isIpcUrl = parsedUrl.protocol === "ws+unix:";
		let invalidUrlMessage;
		if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) invalidUrlMessage = "The URL's protocol must be one of \"ws:\", \"wss:\", \"http:\", \"https:\", or \"ws+unix:\"";
		else if (isIpcUrl && !parsedUrl.pathname) invalidUrlMessage = "The URL's pathname is empty";
		else if (parsedUrl.hash) invalidUrlMessage = "The URL contains a fragment identifier";
		if (invalidUrlMessage) {
			const err = new SyntaxError(invalidUrlMessage);
			if (websocket._redirects === 0) throw err;
			else {
				emitErrorAndClose(websocket, err);
				return;
			}
		}
		const defaultPort = isSecure ? 443 : 80;
		const key = randomBytes(16).toString("base64");
		const request = isSecure ? https.request : http.request;
		const protocolSet = /* @__PURE__ */ new Set();
		let perMessageDeflate;
		opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
		opts.defaultPort = opts.defaultPort || defaultPort;
		opts.port = parsedUrl.port || defaultPort;
		opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
		opts.headers = {
			...opts.headers,
			"Sec-WebSocket-Version": opts.protocolVersion,
			"Sec-WebSocket-Key": key,
			Connection: "Upgrade",
			Upgrade: "websocket"
		};
		opts.path = parsedUrl.pathname + parsedUrl.search;
		opts.timeout = opts.handshakeTimeout;
		if (opts.perMessageDeflate) {
			perMessageDeflate = new PerMessageDeflate({
				...opts.perMessageDeflate,
				isServer: false,
				maxPayload: opts.maxPayload
			});
			opts.headers["Sec-WebSocket-Extensions"] = format({ [PerMessageDeflate.extensionName]: perMessageDeflate.offer() });
		}
		if (protocols.length) {
			for (const protocol of protocols) {
				if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) throw new SyntaxError("An invalid or duplicated subprotocol was specified");
				protocolSet.add(protocol);
			}
			opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
		}
		if (opts.origin) {
			if (opts.protocolVersion < 13) opts.headers["Sec-WebSocket-Origin"] = opts.origin;
			else opts.headers.Origin = opts.origin;
		}
		if (parsedUrl.username || parsedUrl.password) opts.auth = `${querystring.unescape(parsedUrl.username)}:${querystring.unescape(parsedUrl.password)}`;
		if (isIpcUrl) {
			const i = opts.path.indexOf(":");
			if (i === -1) {
				opts.socketPath = opts.path;
				opts.path = "";
			} else {
				opts.socketPath = opts.path.slice(0, i);
				opts.path = opts.path.slice(i + 1);
			}
		}
		let req;
		if (opts.followRedirects) {
			if (websocket._redirects === 0) {
				websocket._originalIpc = isIpcUrl;
				websocket._originalSecure = isSecure;
				websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
				const headers = options && options.headers;
				options = {
					...options,
					headers: {}
				};
				if (headers) for (const [key, value] of Object.entries(headers)) options.headers[key.toLowerCase()] = value;
			} else if (websocket.listenerCount("redirect") === 0) {
				const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
				if (!isSameHost || websocket._originalSecure && !isSecure) {
					delete opts.headers.authorization;
					delete opts.headers.cookie;
					if (!isSameHost) delete opts.headers.host;
					opts.auth = void 0;
				}
			}
			if (opts.auth && !options.headers.authorization) options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
			try {
				req = websocket._req = request(opts);
			} catch (err) {
				if (websocket._redirects === 0) throw err;
				emitErrorAndClose(websocket, err);
				return;
			}
			if (websocket._redirects) websocket.emit("redirect", websocket.url, req);
		} else req = websocket._req = request(opts);
		if (opts.timeout) req.on("timeout", () => {
			abortHandshake(websocket, req, "Opening handshake has timed out");
		});
		req.on("error", (err) => {
			if (req === null || req[kAborted]) return;
			req = websocket._req = null;
			emitErrorAndClose(websocket, err);
		});
		req.on("information", (info) => {
			if (req[kAborted]) return;
			abortHandshake(websocket, req, `Unexpected server response: ${info.statusCode}`);
		});
		req.on("response", (res) => {
			if (req[kAborted]) return;
			const location = res.headers.location;
			const statusCode = res.statusCode;
			if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
				if (++websocket._redirects > opts.maxRedirects) {
					abortHandshake(websocket, req, "Maximum redirects exceeded");
					return;
				}
				req.abort();
				let addr;
				try {
					addr = new URL(location, address);
				} catch (e) {
					emitErrorAndClose(websocket, /* @__PURE__ */ new SyntaxError(`Invalid URL: ${location}`));
					return;
				}
				initAsClient(websocket, addr, protocols, options);
			} else if (!websocket.emit("unexpected-response", req, res)) abortHandshake(websocket, req, `Unexpected server response: ${res.statusCode}`);
		});
		req.on("upgrade", (res, socket, head) => {
			if (req[kAborted]) return;
			websocket.emit("upgrade", res);
			if (websocket.readyState !== WebSocket.CONNECTING) return;
			req = websocket._req = null;
			const upgrade = res.headers.upgrade;
			if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
				abortHandshake(websocket, socket, "Invalid Upgrade header");
				return;
			}
			const digest = createHash("sha1").update(key + GUID).digest("base64");
			if (res.headers["sec-websocket-accept"] !== digest) {
				abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
				return;
			}
			const serverProt = res.headers["sec-websocket-protocol"];
			let protError;
			if (serverProt !== void 0) {
				if (!protocolSet.size) protError = "Server sent a subprotocol but none was requested";
				else if (!protocolSet.has(serverProt)) protError = "Server sent an invalid subprotocol";
			} else if (protocolSet.size) protError = "Server sent no subprotocol";
			if (protError) {
				abortHandshake(websocket, socket, protError);
				return;
			}
			if (serverProt) websocket._protocol = serverProt;
			const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
			if (secWebSocketExtensions !== void 0) {
				if (!perMessageDeflate) {
					abortHandshake(websocket, socket, "Server sent a Sec-WebSocket-Extensions header but no extension was requested");
					return;
				}
				let extensions;
				try {
					extensions = parse(secWebSocketExtensions);
				} catch (err) {
					abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Extensions header");
					return;
				}
				const extensionNames = Object.keys(extensions);
				if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate.extensionName) {
					abortHandshake(websocket, socket, "Server indicated an extension that was not requested");
					return;
				}
				try {
					perMessageDeflate.accept(extensions[PerMessageDeflate.extensionName]);
				} catch (err) {
					abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Extensions header");
					return;
				}
				websocket._extensions[PerMessageDeflate.extensionName] = perMessageDeflate;
			}
			websocket.setSocket(socket, head, {
				allowSynchronousEvents: opts.allowSynchronousEvents,
				generateMask: opts.generateMask,
				maxBufferedChunks: opts.maxBufferedChunks,
				maxFragments: opts.maxFragments,
				maxPayload: opts.maxPayload,
				skipUTF8Validation: opts.skipUTF8Validation
			});
		});
		if (opts.finishRequest) opts.finishRequest(req, websocket);
		else req.end();
		return opts;
	}
	/**
	* Emit the `'error'` and `'close'` events.
	*
	* @param {WebSocket} websocket The WebSocket instance
	* @param {Error} err The error to emit
	* @private
	*/
	function emitErrorAndClose(websocket, err) {
		websocket._readyState = WebSocket.CLOSING;
		websocket._errorEmitted = true;
		websocket.emit("error", err);
		websocket.emitClose();
	}
	/**
	* Create a `net.Socket` and initiate a connection.
	*
	* @param {Object} options Connection options
	* @return {net.Socket} The newly created socket used to start the connection
	* @private
	*/
	function netConnect(options) {
		options.path = options.socketPath;
		return net.connect(options);
	}
	/**
	* Create a `tls.TLSSocket` and initiate a connection.
	*
	* @param {Object} options Connection options
	* @return {tls.TLSSocket} The newly created socket used to start the connection
	* @private
	*/
	function tlsConnect(options) {
		options.path = void 0;
		if (!options.servername && options.servername !== "") options.servername = net.isIP(options.host) ? "" : options.host;
		return tls.connect(options);
	}
	/**
	* Abort the handshake and emit an error.
	*
	* @param {WebSocket} websocket The WebSocket instance
	* @param {(http.ClientRequest|net.Socket|tls.Socket)} stream The request to
	*     abort or the socket to destroy
	* @param {String} message The error message
	* @private
	*/
	function abortHandshake(websocket, stream, message) {
		websocket._readyState = WebSocket.CLOSING;
		const err = new Error(message);
		Error.captureStackTrace(err, abortHandshake);
		if (stream.setHeader) {
			stream[kAborted] = true;
			stream.abort();
			if (stream.socket && !stream.socket.destroyed) stream.socket.destroy();
			process.nextTick(emitErrorAndClose, websocket, err);
		} else {
			stream.destroy(err);
			stream.once("error", websocket.emit.bind(websocket, "error"));
			stream.once("close", websocket.emitClose.bind(websocket));
		}
	}
	/**
	* Handle cases where the `ping()`, `pong()`, or `send()` methods are called
	* when the `readyState` attribute is `CLOSING` or `CLOSED`.
	*
	* @param {WebSocket} websocket The WebSocket instance
	* @param {*} [data] The data to send
	* @param {Function} [cb] Callback
	* @private
	*/
	function sendAfterClose(websocket, data, cb) {
		if (data) {
			const length = isBlob(data) ? data.size : toBuffer(data).length;
			if (websocket._socket) websocket._sender._bufferedBytes += length;
			else websocket._bufferedAmount += length;
		}
		if (cb) {
			const err = /* @__PURE__ */ new Error(`WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`);
			process.nextTick(cb, err);
		}
	}
	/**
	* The listener of the `Receiver` `'conclude'` event.
	*
	* @param {Number} code The status code
	* @param {Buffer} reason The reason for closing
	* @private
	*/
	function receiverOnConclude(code, reason) {
		const websocket = this[kWebSocket];
		websocket._closeFrameReceived = true;
		websocket._closeCode = code;
		if (reason.length === 0) websocket._closeMessage = EMPTY_BUFFER;
		else {
			websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length);
			websocket._closeMessage.set(reason);
		}
		if (websocket._socket[kWebSocket] === void 0) return;
		websocket._socket.removeListener("data", socketOnData);
		process.nextTick(resume, websocket._socket);
		if (code === 1005) websocket.close();
		else websocket.close(code, reason);
	}
	/**
	* The listener of the `Receiver` `'drain'` event.
	*
	* @private
	*/
	function receiverOnDrain() {
		const websocket = this[kWebSocket];
		if (!websocket.isPaused) websocket._socket.resume();
	}
	/**
	* The listener of the `Receiver` `'error'` event.
	*
	* @param {(RangeError|Error)} err The emitted error
	* @private
	*/
	function receiverOnError(err) {
		const websocket = this[kWebSocket];
		if (websocket._socket[kWebSocket] !== void 0) {
			websocket._socket.removeListener("data", socketOnData);
			process.nextTick(resume, websocket._socket);
			websocket.close(err[kStatusCode]);
		}
		if (!websocket._errorEmitted) {
			websocket._errorEmitted = true;
			websocket.emit("error", err);
		}
	}
	/**
	* The listener of the `Receiver` `'finish'` event.
	*
	* @private
	*/
	function receiverOnFinish() {
		this[kWebSocket].emitClose();
	}
	/**
	* The listener of the `Receiver` `'message'` event.
	*
	* @param {Buffer|ArrayBuffer|Buffer[])} data The message
	* @param {Boolean} isBinary Specifies whether the message is binary or not
	* @private
	*/
	function receiverOnMessage(data, isBinary) {
		this[kWebSocket].emit("message", data, isBinary);
	}
	/**
	* The listener of the `Receiver` `'ping'` event.
	*
	* @param {Buffer} data The data included in the ping frame
	* @private
	*/
	function receiverOnPing(data) {
		const websocket = this[kWebSocket];
		if (websocket._autoPong && websocket.readyState === WebSocket.OPEN) {
			if (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs) websocket.terminate();
			else {
				websocket._pendingAutoPongs++;
				websocket.pong(data, !this._isServer, websocket._autoPongComplete);
			}
		}
		websocket.emit("ping", data);
	}
	/**
	* The callback for automatic pong responses.
	*
	* @param {WebSocket} websocket The WebSocket instance
	* @private
	*/
	function autoPongComplete(websocket) {
		websocket._pendingAutoPongs--;
	}
	/**
	* The listener of the `Receiver` `'pong'` event.
	*
	* @param {Buffer} data The data included in the pong frame
	* @private
	*/
	function receiverOnPong(data) {
		this[kWebSocket].emit("pong", data);
	}
	/**
	* Resume a readable stream
	*
	* @param {Readable} stream The readable stream
	* @private
	*/
	function resume(stream) {
		stream.resume();
	}
	/**
	* The `Sender` error event handler.
	*
	* @param {Error} err The error
	* @private
	*/
	function senderOnError(err) {
		const websocket = this[kWebSocket];
		if (websocket.readyState === WebSocket.CLOSED) return;
		if (websocket.readyState === WebSocket.OPEN) {
			websocket._readyState = WebSocket.CLOSING;
			setCloseTimer(websocket);
		}
		this._socket.end();
		if (!websocket._errorEmitted) {
			websocket._errorEmitted = true;
			websocket.emit("error", err);
		}
	}
	/**
	* Set a timer to destroy the underlying raw socket of a WebSocket.
	*
	* @param {WebSocket} websocket The WebSocket instance
	* @private
	*/
	function setCloseTimer(websocket) {
		websocket._closeTimer = setTimeout(websocket._socket.destroy.bind(websocket._socket), websocket._closeTimeout);
	}
	/**
	* The listener of the socket `'close'` event.
	*
	* @private
	*/
	function socketOnClose() {
		const websocket = this[kWebSocket];
		this.removeListener("close", socketOnClose);
		this.removeListener("data", socketOnData);
		this.removeListener("end", socketOnEnd);
		websocket._readyState = WebSocket.CLOSING;
		if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
			const chunk = this.read(this._readableState.length);
			websocket._receiver.write(chunk);
		}
		websocket._receiver.end();
		this[kWebSocket] = void 0;
		clearTimeout(websocket._closeTimer);
		if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) websocket.emitClose();
		else {
			websocket._receiver.on("error", receiverOnFinish);
			websocket._receiver.on("finish", receiverOnFinish);
		}
	}
	/**
	* The listener of the socket `'data'` event.
	*
	* @param {Buffer} chunk A chunk of data
	* @private
	*/
	function socketOnData(chunk) {
		if (!this[kWebSocket]._receiver.write(chunk)) this.pause();
	}
	/**
	* The listener of the socket `'end'` event.
	*
	* @private
	*/
	function socketOnEnd() {
		const websocket = this[kWebSocket];
		websocket._readyState = WebSocket.CLOSING;
		websocket._receiver.end();
		this.end();
	}
	/**
	* The listener of the socket `'error'` event.
	*
	* @private
	*/
	function socketOnError() {
		const websocket = this[kWebSocket];
		this.removeListener("error", socketOnError);
		this.on("error", NOOP);
		if (websocket) {
			websocket._readyState = WebSocket.CLOSING;
			this.destroy();
		}
	}
}));
// node_modules/ws/lib/stream.js
var require_stream = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	require_websocket();
	var { Duplex } = __require("stream");
	/**
	* Emits the `'close'` event on a stream.
	*
	* @param {Duplex} stream The stream.
	* @private
	*/
	function emitClose(stream) {
		stream.emit("close");
	}
	/**
	* The listener of the `'end'` event.
	*
	* @private
	*/
	function duplexOnEnd() {
		if (!this.destroyed && this._writableState.finished) this.destroy();
	}
	/**
	* The listener of the `'error'` event.
	*
	* @param {Error} err The error
	* @private
	*/
	function duplexOnError(err) {
		this.removeListener("error", duplexOnError);
		this.destroy();
		if (this.listenerCount("error") === 0) this.emit("error", err);
	}
	/**
	* Wraps a `WebSocket` in a duplex stream.
	*
	* @param {WebSocket} ws The `WebSocket` to wrap
	* @param {Object} [options] The options for the `Duplex` constructor
	* @return {Duplex} The duplex stream
	* @public
	*/
	function createWebSocketStream(ws, options) {
		let terminateOnDestroy = true;
		const duplex = new Duplex({
			...options,
			autoDestroy: false,
			emitClose: false,
			objectMode: false,
			writableObjectMode: false
		});
		ws.on("message", function message(msg, isBinary) {
			const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
			if (!duplex.push(data)) ws.pause();
		});
		ws.once("error", function error(err) {
			if (duplex.destroyed) return;
			terminateOnDestroy = false;
			duplex.destroy(err);
		});
		ws.once("close", function close() {
			if (duplex.destroyed) return;
			duplex.push(null);
		});
		duplex._destroy = function(err, callback) {
			if (ws.readyState === ws.CLOSED) {
				callback(err);
				process.nextTick(emitClose, duplex);
				return;
			}
			let called = false;
			ws.once("error", function error(err) {
				called = true;
				callback(err);
			});
			ws.once("close", function close() {
				if (!called) callback(err);
				process.nextTick(emitClose, duplex);
			});
			if (terminateOnDestroy) ws.terminate();
		};
		duplex._final = function(callback) {
			if (ws.readyState === ws.CONNECTING) {
				ws.once("open", function open() {
					duplex._final(callback);
				});
				return;
			}
			if (ws._socket === null) return;
			if (ws._socket._writableState.finished) {
				callback();
				if (duplex._readableState.endEmitted) duplex.destroy();
			} else {
				ws._socket.once("finish", function finish() {
					callback();
				});
				ws.close();
			}
		};
		duplex._read = function() {
			if (ws.isPaused) ws.resume();
		};
		duplex._write = function(chunk, encoding, callback) {
			if (ws.readyState === ws.CONNECTING) {
				ws.once("open", function open() {
					duplex._write(chunk, encoding, callback);
				});
				return;
			}
			ws.send(chunk, callback);
		};
		duplex.on("end", duplexOnEnd);
		duplex.on("error", duplexOnError);
		return duplex;
	}
	module.exports = createWebSocketStream;
}));
// node_modules/ws/lib/subprotocol.js
var require_subprotocol = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var { tokenChars } = require_validation();
	/**
	* Parses the `Sec-WebSocket-Protocol` header into a set of subprotocol names.
	*
	* @param {String} header The field value of the header
	* @return {Set} The subprotocol names
	* @public
	*/
	function parse(header) {
		const protocols = /* @__PURE__ */ new Set();
		let start = -1;
		let end = -1;
		let i = 0;
		for (; i < header.length; i++) {
			const code = header.charCodeAt(i);
			if (end === -1 && tokenChars[code] === 1) {
				if (start === -1) start = i;
			} else if (i !== 0 && (code === 32 || code === 9)) {
				if (end === -1 && start !== -1) end = i;
			} else if (code === 44) {
				if (start === -1) throw new SyntaxError(`Unexpected character at index ${i}`);
				if (end === -1) end = i;
				const protocol = header.slice(start, end);
				if (protocols.has(protocol)) throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
				protocols.add(protocol);
				start = end = -1;
			} else throw new SyntaxError(`Unexpected character at index ${i}`);
		}
		if (start === -1 || end !== -1) throw new SyntaxError("Unexpected end of input");
		const protocol = header.slice(start, i);
		if (protocols.has(protocol)) throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
		protocols.add(protocol);
		return protocols;
	}
	module.exports = { parse };
}));
// node_modules/ws/lib/websocket-server.js
var require_websocket_server = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var EventEmitter = __require("events");
	var http = __require("http");
	var { Duplex } = __require("stream");
	var { createHash } = __require("crypto");
	var extension = require_extension();
	var PerMessageDeflate = require_permessage_deflate();
	var subprotocol = require_subprotocol();
	var WebSocket = require_websocket();
	var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
	var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
	var RUNNING = 0;
	var CLOSING = 1;
	var CLOSED = 2;
	/**
	* Class representing a WebSocket server.
	*
	* @extends EventEmitter
	*/
	var WebSocketServer = class extends EventEmitter {
		/**
		* Create a `WebSocketServer` instance.
		*
		* @param {Object} options Configuration options
		* @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
		*     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
		*     multiple times in the same tick
		* @param {Boolean} [options.autoPong=true] Specifies whether or not to
		*     automatically send a pong in response to a ping
		* @param {Number} [options.backlog=511] The maximum length of the queue of
		*     pending connections
		* @param {Boolean} [options.clientTracking=true] Specifies whether or not to
		*     track clients
		* @param {Number} [options.closeTimeout=30000] Duration in milliseconds to
		*     wait for the closing handshake to finish after `websocket.close()` is
		*     called
		* @param {Function} [options.handleProtocols] A hook to handle protocols
		* @param {String} [options.host] The hostname where to bind the server
		* @param {Number} [options.maxBufferedChunks=262144] The maximum number of
		*     buffered data chunks
		* @param {Number} [options.maxFragments=16384] The maximum number of message
		*     fragments
		* @param {Number} [options.maxPayload=104857600] The maximum allowed message
		*     size
		* @param {Number} [options.maxPendingAutoPongs=60] The maximum number of
		*     pending automatic pongs
		* @param {Boolean} [options.noServer=false] Enable no server mode
		* @param {String} [options.path] Accept only connections matching this path
		* @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
		*     permessage-deflate
		* @param {Number} [options.port] The port where to bind the server
		* @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
		*     server to use
		* @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
		*     not to skip UTF-8 validation for text and close messages
		* @param {Function} [options.verifyClient] A hook to reject connections
		* @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
		*     class to use. It must be the `WebSocket` class or class that extends it
		* @param {Function} [callback] A listener for the `listening` event
		*/
		constructor(options, callback) {
			super();
			options = {
				allowSynchronousEvents: true,
				autoPong: true,
				maxBufferedChunks: 262144,
				maxFragments: 16384,
				maxPayload: 0x6400000,
				maxPendingAutoPongs: 60,
				skipUTF8Validation: false,
				perMessageDeflate: false,
				handleProtocols: null,
				clientTracking: true,
				closeTimeout: CLOSE_TIMEOUT,
				verifyClient: null,
				noServer: false,
				backlog: null,
				server: null,
				host: null,
				path: null,
				port: null,
				WebSocket,
				...options
			};
			if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) throw new TypeError("One and only one of the \"port\", \"server\", or \"noServer\" options must be specified");
			if (options.port != null) {
				this._server = http.createServer((req, res) => {
					const body = http.STATUS_CODES[426];
					res.writeHead(426, {
						Connection: "Upgrade",
						"Content-Length": body.length,
						"Content-Type": "text/plain",
						Upgrade: "websocket"
					});
					res.end(body);
				});
				this._server.listen(options.port, options.host, options.backlog, callback);
			} else if (options.server) this._server = options.server;
			if (this._server) {
				const emitConnection = this.emit.bind(this, "connection");
				this._removeListeners = addListeners(this._server, {
					listening: this.emit.bind(this, "listening"),
					error: this.emit.bind(this, "error"),
					upgrade: (req, socket, head) => {
						this.handleUpgrade(req, socket, head, emitConnection);
					}
				});
			}
			if (options.perMessageDeflate === true) options.perMessageDeflate = {};
			if (options.clientTracking) {
				this.clients = /* @__PURE__ */ new Set();
				this._shouldEmitClose = false;
			}
			this.options = options;
			this._state = RUNNING;
		}
		/**
		* Returns the bound address, the address family name, and port of the server
		* as reported by the operating system if listening on an IP socket.
		* If the server is listening on a pipe or UNIX domain socket, the name is
		* returned as a string.
		*
		* @return {(Object|String|null)} The address of the server
		* @public
		*/
		address() {
			if (this.options.noServer) throw new Error("The server is operating in \"noServer\" mode");
			if (!this._server) return null;
			return this._server.address();
		}
		/**
		* Stop the server from accepting new connections and emit the `'close'` event
		* when all existing connections are closed.
		*
		* @param {Function} [cb] A one-time listener for the `'close'` event
		* @public
		*/
		close(cb) {
			if (this._state === CLOSED) {
				if (cb) this.once("close", () => {
					cb(/* @__PURE__ */ new Error("The server is not running"));
				});
				process.nextTick(emitClose, this);
				return;
			}
			if (cb) this.once("close", cb);
			if (this._state === CLOSING) return;
			this._state = CLOSING;
			if (this.options.noServer || this.options.server) {
				if (this._server) {
					this._removeListeners();
					this._removeListeners = this._server = null;
				}
				if (this.clients) {
					if (!this.clients.size) process.nextTick(emitClose, this);
					else this._shouldEmitClose = true;
				} else process.nextTick(emitClose, this);
			} else {
				const server = this._server;
				this._removeListeners();
				this._removeListeners = this._server = null;
				server.close(() => {
					emitClose(this);
				});
			}
		}
		/**
		* See if a given request should be handled by this server instance.
		*
		* @param {http.IncomingMessage} req Request object to inspect
		* @return {Boolean} `true` if the request is valid, else `false`
		* @public
		*/
		shouldHandle(req) {
			if (this.options.path) {
				const index = req.url.indexOf("?");
				if ((index !== -1 ? req.url.slice(0, index) : req.url) !== this.options.path) return false;
			}
			return true;
		}
		/**
		* Handle a HTTP Upgrade request.
		*
		* @param {http.IncomingMessage} req The request object
		* @param {Duplex} socket The network socket between the server and client
		* @param {Buffer} head The first packet of the upgraded stream
		* @param {Function} cb Callback
		* @public
		*/
		handleUpgrade(req, socket, head, cb) {
			socket.on("error", socketOnError);
			const key = req.headers["sec-websocket-key"];
			const upgrade = req.headers.upgrade;
			const version = req.headers["sec-websocket-version"];
			if (req.method !== "GET") {
				abortHandshakeOrEmitwsClientError(this, req, socket, 405, "Invalid HTTP method", { Allow: "GET" });
				return;
			}
			if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
				abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Invalid Upgrade header");
				return;
			}
			if (key === void 0 || !keyRegex.test(key)) {
				abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Missing or invalid Sec-WebSocket-Key header");
				return;
			}
			if (version !== "13" && version !== "8") {
				abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Missing or invalid Sec-WebSocket-Version header", { "Sec-WebSocket-Version": "13, 8" });
				return;
			}
			if (!this.shouldHandle(req)) {
				abortHandshake(socket, 400);
				return;
			}
			const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
			let protocols = /* @__PURE__ */ new Set();
			if (secWebSocketProtocol !== void 0) try {
				protocols = subprotocol.parse(secWebSocketProtocol);
			} catch (err) {
				abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Invalid Sec-WebSocket-Protocol header");
				return;
			}
			const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
			const extensions = {};
			if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
				const perMessageDeflate = new PerMessageDeflate({
					...this.options.perMessageDeflate,
					isServer: true,
					maxPayload: this.options.maxPayload
				});
				try {
					const offers = extension.parse(secWebSocketExtensions);
					if (offers[PerMessageDeflate.extensionName]) {
						perMessageDeflate.accept(offers[PerMessageDeflate.extensionName]);
						extensions[PerMessageDeflate.extensionName] = perMessageDeflate;
					}
				} catch (err) {
					abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Invalid or unacceptable Sec-WebSocket-Extensions header");
					return;
				}
			}
			if (this.options.verifyClient) {
				const info = {
					origin: req.headers[`${version === "8" ? "sec-websocket-origin" : "origin"}`],
					secure: !!(req.socket.authorized || req.socket.encrypted),
					req
				};
				if (this.options.verifyClient.length === 2) {
					this.options.verifyClient(info, (verified, code, message, headers) => {
						if (!verified) return abortHandshake(socket, code || 401, message, headers);
						this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
					});
					return;
				}
				if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
			}
			this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
		}
		/**
		* Upgrade the connection to WebSocket.
		*
		* @param {Object} extensions The accepted extensions
		* @param {String} key The value of the `Sec-WebSocket-Key` header
		* @param {Set} protocols The subprotocols
		* @param {http.IncomingMessage} req The request object
		* @param {Duplex} socket The network socket between the server and client
		* @param {Buffer} head The first packet of the upgraded stream
		* @param {Function} cb Callback
		* @throws {Error} If called more than once with the same socket
		* @private
		*/
		completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
			if (!socket.readable || !socket.writable) return socket.destroy();
			if (socket[kWebSocket]) throw new Error("server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration");
			if (this._state > RUNNING) return abortHandshake(socket, 503);
			const headers = [
				"HTTP/1.1 101 Switching Protocols",
				"Upgrade: websocket",
				"Connection: Upgrade",
				`Sec-WebSocket-Accept: ${createHash("sha1").update(key + GUID).digest("base64")}`
			];
			const ws = new this.options.WebSocket(null, void 0, this.options);
			if (protocols.size) {
				const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
				if (protocol) {
					headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
					ws._protocol = protocol;
				}
			}
			if (extensions[PerMessageDeflate.extensionName]) {
				const params = extensions[PerMessageDeflate.extensionName].params;
				const value = extension.format({ [PerMessageDeflate.extensionName]: [params] });
				headers.push(`Sec-WebSocket-Extensions: ${value}`);
				ws._extensions = extensions;
			}
			this.emit("headers", headers, req);
			socket.write(headers.concat("\r\n").join("\r\n"));
			socket.removeListener("error", socketOnError);
			ws.setSocket(socket, head, {
				allowSynchronousEvents: this.options.allowSynchronousEvents,
				maxBufferedChunks: this.options.maxBufferedChunks,
				maxFragments: this.options.maxFragments,
				maxPayload: this.options.maxPayload,
				skipUTF8Validation: this.options.skipUTF8Validation
			});
			if (this.clients) {
				this.clients.add(ws);
				ws.on("close", () => {
					this.clients.delete(ws);
					if (this._shouldEmitClose && !this.clients.size) process.nextTick(emitClose, this);
				});
			}
			cb(ws, req);
		}
	};
	module.exports = WebSocketServer;
	/**
	* Add event listeners on an `EventEmitter` using a map of <event, listener>
	* pairs.
	*
	* @param {EventEmitter} server The event emitter
	* @param {Object.<String, Function>} map The listeners to add
	* @return {Function} A function that will remove the added listeners when
	*     called
	* @private
	*/
	function addListeners(server, map) {
		for (const event of Object.keys(map)) server.on(event, map[event]);
		return function removeListeners() {
			for (const event of Object.keys(map)) server.removeListener(event, map[event]);
		};
	}
	/**
	* Emit a `'close'` event on an `EventEmitter`.
	*
	* @param {EventEmitter} server The event emitter
	* @private
	*/
	function emitClose(server) {
		server._state = CLOSED;
		server.emit("close");
	}
	/**
	* Handle socket errors.
	*
	* @private
	*/
	function socketOnError() {
		this.destroy();
	}
	/**
	* Close the connection when preconditions are not fulfilled.
	*
	* @param {Duplex} socket The socket of the upgrade request
	* @param {Number} code The HTTP response status code
	* @param {String} [message] The HTTP response body
	* @param {Object} [headers] Additional HTTP response headers
	* @private
	*/
	function abortHandshake(socket, code, message, headers) {
		message = message || http.STATUS_CODES[code];
		headers = {
			Connection: "close",
			"Content-Type": "text/html",
			"Content-Length": Buffer.byteLength(message),
			...headers
		};
		socket.once("finish", socket.destroy);
		socket.end(`HTTP/1.1 ${code} ${http.STATUS_CODES[code]}\r\n` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message);
	}
	/**
	* Emit a `'wsClientError'` event on a `WebSocketServer` if there is at least
	* one listener for it, otherwise call `abortHandshake()`.
	*
	* @param {WebSocketServer} server The WebSocket server
	* @param {http.IncomingMessage} req The request object
	* @param {Duplex} socket The socket of the upgrade request
	* @param {Number} code The HTTP response status code
	* @param {String} message The HTTP response body
	* @param {Object} [headers] The HTTP response headers
	* @private
	*/
	function abortHandshakeOrEmitwsClientError(server, req, socket, code, message, headers) {
		if (server.listenerCount("wsClientError")) {
			const err = new Error(message);
			Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
			server.emit("wsClientError", err, socket, req);
		} else abortHandshake(socket, code, message, headers);
	}
}));
require_stream();
require_extension();
require_permessage_deflate();
require_receiver();
require_sender();
require_subprotocol();
require_websocket();
var import_websocket_server = /* @__PURE__ */ __toESM(require_websocket_server(), 1);
// src/sim/moves.ts
var SHOTS = {
	crescent: {
		vx: 14,
		life: 20,
		dmg: 36,
		stagger: 70,
		push: 13,
		lift: 7,
		box: [
			-30,
			30,
			0,
			82
		],
		z: 20,
		pierce: false,
		every: 99,
		clash: true
	},
	cut: {
		vx: 13,
		life: 36,
		stop: 10,
		dmg: 9,
		stagger: 9,
		push: 1,
		lift: 0,
		box: [
			-34,
			34,
			6,
			80
		],
		z: 18,
		pierce: true,
		every: 7
	},
	burst1: {
		lifts: 16,
		vx: 0,
		life: 20,
		dmg: 40,
		stagger: 90,
		push: 9,
		lift: 10,
		box: [
			-56,
			56,
			0,
			90
		],
		z: 30,
		pierce: true,
		every: 99
	},
	burst2: {
		lifts: 17,
		vx: 0,
		life: 22,
		dmg: 54,
		stagger: 90,
		push: 12,
		lift: 11,
		box: [
			-88,
			88,
			0,
			130
		],
		z: 44,
		pierce: true,
		every: 99
	},
	burst3: {
		lifts: 18,
		vx: 0,
		life: 24,
		dmg: 78,
		stagger: 90,
		push: 16,
		lift: 12,
		box: [
			-130,
			130,
			0,
			170
		],
		z: 54,
		pierce: true,
		every: 99
	},
	sphere: {
		vx: 0,
		life: 34,
		from: 3,
		dmg: 7,
		stagger: 5,
		push: 0,
		lift: 0,
		box: [
			-52,
			52,
			0,
			104
		],
		z: 28,
		pierce: true,
		every: 3,
		last: {
			at: 27,
			dmg: 30,
			push: 14,
			lift: 9
		}
	},
	cross: {
		vx: 0,
		life: 16,
		dmg: 32,
		stagger: 90,
		push: 16,
		lift: 8,
		box: [
			-56,
			56,
			0,
			100
		],
		z: 22,
		pierce: true,
		every: 99
	},
	dagger: {
		vx: 15,
		life: 19,
		dmg: 9,
		stagger: 14,
		push: 3,
		lift: 0,
		box: [
			-26,
			22,
			38,
			62
		],
		z: 14,
		pierce: false,
		every: 99,
		clash: true
	},
	rift: {
		vx: 0,
		life: 26,
		from: 8,
		dmg: 34,
		stagger: 90,
		push: 13,
		lift: 9,
		box: [
			-135,
			135,
			0,
			84
		],
		z: 22,
		pierce: true,
		every: 99
	},
	pole: {
		vx: 0,
		life: 17,
		follow: true,
		grow: 6,
		dmg: 32,
		stagger: 30,
		push: 5,
		lift: 0,
		box: [
			26,
			206,
			26,
			66
		],
		z: 14,
		pierce: true,
		every: 99
	},
	staff: {
		vx: 10,
		life: 58,
		homing: 2.1,
		dmg: 40,
		stagger: 90,
		push: 11,
		lift: 8,
		box: [
			-30,
			30,
			14,
			74
		],
		z: 18,
		pierce: false,
		every: 99,
		clash: true
	},
	tornado: {
		vx: 4.5,
		life: 40,
		dmg: 36,
		stagger: 90,
		push: 1.5,
		lift: 19,
		box: [
			-42,
			42,
			0,
			125
		],
		z: 26,
		pierce: true,
		every: 99
	},
	star: {
		vx: 21,
		life: 13,
		dmg: 8,
		stagger: 12,
		push: 2,
		lift: 0,
		box: [
			-14,
			14,
			42,
			64
		],
		z: 14,
		pierce: false,
		every: 99
	},
	kunai: {
		vx: 15,
		vy: 4,
		g: .55,
		life: 60,
		dmg: 30,
		stagger: 90,
		push: 8,
		lift: 7,
		box: [
			-20,
			20,
			0,
			24
		],
		z: 14,
		pierce: false,
		every: 99
	},
	smoke: {
		vx: 0,
		life: 100,
		slow: true,
		dmg: 0,
		stagger: 0,
		push: 0,
		lift: 0,
		box: [
			-78,
			78,
			0,
			90
		],
		z: 44,
		pierce: true,
		every: 99
	},
	rope: {
		vx: 0,
		life: 13,
		follow: true,
		grow: 8,
		hook: true,
		dmg: 18,
		stagger: 10,
		push: 0,
		lift: 0,
		box: [
			16,
			220,
			36,
			62
		],
		z: 16,
		pierce: false,
		every: 99
	},
	bolt: {
		lifts: 15,
		vx: 0,
		life: 24,
		from: 5,
		dmg: 48,
		stagger: 90,
		push: 5,
		lift: 15,
		box: [
			-51,
			51,
			0,
			187
		],
		z: 36,
		pierce: true,
		every: 99
	},
	flame: {
		vx: 0,
		life: 27,
		follow: true,
		grow: 5,
		dmg: 6,
		stagger: 12,
		push: 2,
		lift: 0,
		burn: 1.2,
		box: [
			20,
			170,
			4,
			84
		],
		z: 24,
		pierce: true,
		every: 5,
		last: {
			at: 23,
			dmg: 10,
			push: 2,
			lift: 4
		}
	},
	quake: {
		vx: 0,
		life: 12,
		dmg: 22,
		stagger: 90,
		push: 8,
		lift: 9,
		box: [
			-55,
			55,
			0,
			14
		],
		z: 25,
		pierce: true,
		every: 99
	},
	guard: {
		vx: 8,
		life: 125,
		dmg: 48,
		stagger: 90,
		push: 6,
		lift: 13,
		box: [
			-30,
			40,
			0,
			90
		],
		z: 24,
		pierce: true,
		every: 99
	},
	gilt: {
		vx: 19,
		life: 20,
		dmg: 15,
		stagger: 26,
		push: 6,
		lift: 0,
		box: [
			-24,
			24,
			48,
			66
		],
		z: 12,
		pierce: false,
		every: 99,
		clash: true
	},
	arrow: {
		vx: 17,
		life: 20,
		dmg: 15,
		stagger: 26,
		push: 5,
		lift: 0,
		box: [
			-24,
			24,
			48,
			66
		],
		z: 12,
		pierce: false,
		every: 99,
		clash: true
	},
	edge: {
		vx: 10,
		life: 34,
		dmg: 34,
		stagger: 90,
		push: 11,
		lift: 7,
		box: [
			-26,
			26,
			0,
			70
		],
		z: 16,
		pierce: true,
		every: 99,
		clash: true
	},
	roar: {
		vx: 0,
		life: 10,
		dmg: 16,
		stagger: 90,
		push: 15,
		lift: 6,
		box: [
			-85,
			85,
			0,
			110
		],
		z: 40,
		pierce: true,
		every: 99
	},
	tee: {
		vx: 0,
		life: 40,
		follow: true,
		dmg: 0,
		stagger: 0,
		push: 0,
		lift: 0,
		box: [
			0,
			1,
			-60,
			-59
		],
		z: 0,
		pierce: true,
		every: 99
	},
	loose: {
		vx: 4.5,
		vy: 10,
		g: .8,
		bounces: 4,
		rolls: true,
		life: 170,
		dmg: 0,
		stagger: 0,
		push: 0,
		lift: 0,
		box: [
			0,
			1,
			-60,
			-59
		],
		z: 0,
		pierce: true,
		every: 99
	},
	freekick: {
		vx: 22,
		life: 22,
		dmg: 32,
		stagger: 36,
		push: 8,
		lift: 0,
		rebound: "loose",
		rests: "loose",
		box: [
			-24,
			20,
			44,
			84
		],
		z: 14,
		pierce: false,
		every: 99,
		clash: true
	},
	banana: {
		vx: 16,
		life: 36,
		bends: .62,
		dmg: 28,
		stagger: 90,
		push: 8,
		lift: 7,
		rebound: "loose",
		rests: "loose",
		box: [
			-22,
			22,
			34,
			78
		],
		z: 15,
		pierce: false,
		every: 99,
		clash: true
	},
	smashball: {
		vx: 15,
		vy: -7,
		g: .95,
		bounces: 2,
		life: 50,
		dmg: 25,
		stagger: 90,
		push: 10,
		lift: 8,
		rebound: "loose",
		rests: "loose",
		box: [
			-22,
			22,
			-14,
			34
		],
		z: 15,
		pierce: false,
		every: 99
	},
	iceball: {
		vx: 15,
		life: 32,
		ice: 40,
		dmg: 24,
		stagger: 24,
		push: 3,
		lift: 0,
		box: [
			-26,
			26,
			26,
			78
		],
		z: 16,
		pierce: false,
		every: 99,
		clash: true
	},
	frostpuff: {
		vx: 0,
		life: 9,
		dmg: 0,
		stagger: 0,
		push: 0,
		lift: 0,
		box: [
			0,
			1,
			-60,
			-59
		],
		z: 0,
		pierce: true,
		every: 99
	},
	icicle: {
		vx: 0,
		life: 22,
		dmg: 34,
		stagger: 90,
		push: 4,
		lift: 12,
		box: [
			-30,
			30,
			0,
			84
		],
		z: 22,
		pierce: true,
		every: 99
	},
	bigicicle: {
		vx: 0,
		life: 28,
		dmg: 46,
		stagger: 90,
		push: 11,
		lift: 13,
		box: [
			-46,
			46,
			0,
			130
		],
		z: 28,
		pierce: true,
		every: 99
	},
	fireball: {
		vx: 16,
		life: 30,
		dmg: 34,
		stagger: 70,
		push: 11,
		lift: 6,
		box: [
			-28,
			28,
			26,
			78
		],
		z: 16,
		pierce: false,
		every: 99,
		clash: true
	},
	violet: {
		vx: 16,
		life: 30,
		dmg: 32,
		stagger: 70,
		push: 11,
		lift: 6,
		box: [
			-28,
			28,
			26,
			78
		],
		z: 16,
		pierce: false,
		every: 99,
		clash: true
	},
	ray: {
		vx: 0,
		life: 34,
		follow: true,
		grow: 4,
		dmg: 11,
		stagger: 9,
		push: 4,
		lift: 0,
		box: [
			40,
			330,
			22,
			92
		],
		z: 22,
		pierce: true,
		every: 4,
		last: {
			at: 30,
			dmg: 34,
			push: 18,
			lift: 9
		}
	},
	slug: {
		vx: 30,
		life: 13,
		dmg: 11,
		stagger: 13,
		push: 3,
		lift: 0,
		box: [
			-24,
			24,
			46,
			70
		],
		z: 13,
		pierce: false,
		every: 99
	},
	knife: {
		vx: 20.5,
		life: 21,
		dmg: 19,
		stagger: 24,
		push: 5,
		lift: 0,
		box: [
			-22,
			22,
			42,
			68
		],
		z: 14,
		pierce: false,
		every: 99,
		clash: true
	},
	carrot: {
		vx: 15,
		life: 23,
		dmg: 24,
		stagger: 24,
		push: 5,
		lift: 0,
		box: [
			-24,
			24,
			42,
			66
		],
		z: 14,
		pierce: false,
		every: 99,
		clash: true
	},
	bigcarrot: {
		vx: 14,
		life: 27,
		dmg: 48,
		stagger: 90,
		push: 13,
		lift: 8,
		box: [
			-40,
			40,
			30,
			80
		],
		z: 18,
		pierce: false,
		every: 99
	},
	soil: {
		vx: 13,
		life: 17,
		ends: "vine",
		dmg: 0,
		stagger: 0,
		push: 0,
		lift: 0,
		box: [
			-12,
			12,
			0,
			20
		],
		z: 16,
		pierce: true,
		every: 99
	},
	vine: {
		vx: 0,
		life: 28,
		from: 3,
		dmg: 46,
		stagger: 90,
		push: 3,
		lift: 15,
		box: [
			-36,
			44,
			0,
			150
		],
		z: 22,
		pierce: true,
		every: 99
	},
	bug: {
		vx: 2.6,
		life: 95,
		ends: "boom",
		creeps: true,
		dmg: 0,
		stagger: 0,
		push: 0,
		lift: 0,
		box: [
			-20,
			20,
			0,
			30
		],
		z: 16,
		pierce: true,
		every: 99
	},
	boom: {
		vx: 0,
		life: 14,
		dmg: 62,
		stagger: 90,
		push: 14,
		lift: 10,
		box: [
			-84,
			84,
			0,
			130
		],
		z: 42,
		pierce: true,
		every: 99
	},
	tremor: {
		vx: 0,
		life: 10,
		dmg: 36,
		stagger: 90,
		push: 8,
		lift: 11,
		box: [
			-84,
			84,
			0,
			14
		],
		z: 34,
		pierce: true,
		every: 99
	},
	spire: {
		vx: 0,
		life: 6,
		dmg: 28,
		stagger: 90,
		push: 7,
		lift: 12,
		box: [
			-32,
			32,
			0,
			90
		],
		z: 22,
		pierce: true,
		every: 99
	},
	rubble: {
		vx: 0,
		life: 12,
		dmg: 36,
		stagger: 90,
		push: 13,
		lift: 9,
		box: [
			-78,
			78,
			0,
			110
		],
		z: 34,
		pierce: true,
		every: 99
	},
	plates: {
		vx: 0,
		life: 22,
		dmg: 50,
		stagger: 90,
		push: 18,
		lift: 10,
		box: [
			-125,
			125,
			0,
			130
		],
		z: 46,
		pierce: true,
		every: 99
	},
	spike: {
		vx: 0,
		life: 20,
		dmg: 10,
		stagger: 5,
		push: 14,
		ahead: true,
		times: 1,
		lift: 0,
		box: [
			-34,
			28,
			0,
			74
		],
		z: 20,
		pierce: true,
		every: 8
	},
	spikeup: {
		vx: 0,
		life: 20,
		dmg: 18,
		stagger: 90,
		ahead: true,
		push: 3,
		lift: 12,
		box: [
			-60,
			34,
			0,
			84
		],
		z: 22,
		pierce: true,
		every: 99
	},
	crater: {
		vx: 0,
		lifts: 12,
		life: 12,
		dmg: 42,
		stagger: 90,
		push: 12,
		lift: 10,
		box: [
			-88,
			88,
			0,
			30
		],
		z: 36,
		pierce: true,
		every: 99
	},
	boulder: {
		vx: 14,
		vy: 4.5,
		g: .75,
		life: 60,
		times: 2,
		dmg: 49,
		stagger: 90,
		push: 13,
		lift: 8,
		box: [
			-34,
			34,
			-6,
			48
		],
		z: 22,
		pierce: true,
		every: 5
	},
	case: {
		vx: 14,
		life: 12,
		dmg: 34,
		stagger: 90,
		push: 10,
		lift: 8,
		box: [
			-22,
			22,
			18,
			66
		],
		z: 17,
		pierce: false,
		every: 99,
		cash: 3
	},
	crash1: {
		vx: 0,
		life: 10,
		dmg: 42,
		stagger: 90,
		push: 8,
		lift: 10,
		box: [
			-55,
			58,
			0,
			60
		],
		z: 22,
		pierce: true,
		every: 99,
		cash: 2
	},
	crash2: {
		vx: 0,
		life: 11,
		dmg: 62,
		stagger: 90,
		push: 9,
		lift: 12,
		box: [
			-70,
			74,
			0,
			74
		],
		z: 27,
		pierce: true,
		every: 99,
		cash: 3
	},
	crash3: {
		vx: 0,
		life: 12,
		dmg: 90,
		stagger: 90,
		push: 11,
		lift: 15,
		box: [
			-84,
			94,
			0,
			90
		],
		z: 32,
		pierce: true,
		every: 99,
		cash: 4
	},
	kblast0: {
		vx: 12,
		life: 17,
		dmg: 23,
		stagger: 28,
		push: 8,
		lift: 0,
		burn: .2,
		box: [
			-20,
			20,
			34,
			74
		],
		z: 16,
		pierce: false,
		every: 99,
		clash: true,
		costs: 9
	},
	kblast1: {
		vx: 12,
		life: 17,
		dmg: 23,
		stagger: 28,
		push: 8,
		lift: 0,
		chill: 50,
		box: [
			-20,
			20,
			34,
			74
		],
		z: 16,
		pierce: false,
		every: 99,
		clash: true,
		costs: 9
	},
	kblast2: {
		vx: 15,
		life: 14,
		dmg: 23,
		stagger: 28,
		push: 8,
		lift: 0,
		burn: .25,
		box: [
			-20,
			20,
			34,
			74
		],
		z: 16,
		pierce: false,
		every: 99,
		clash: true,
		costs: 9
	},
	kdrop0: {
		vx: 10,
		vy: -6,
		g: .02,
		life: 40,
		dmg: 21,
		stagger: 90,
		push: 8,
		lift: 6,
		burn: .2,
		box: [
			-20,
			20,
			-10,
			30
		],
		z: 16,
		pierce: false,
		every: 99,
		clash: true,
		costs: 9
	},
	kdrop1: {
		vx: 10,
		vy: -6,
		g: .02,
		life: 40,
		dmg: 21,
		stagger: 90,
		push: 8,
		lift: 6,
		chill: 50,
		box: [
			-20,
			20,
			-10,
			30
		],
		z: 16,
		pierce: false,
		every: 99,
		clash: true,
		costs: 9
	},
	kdrop2: {
		vx: 10,
		vy: -6,
		g: .02,
		life: 40,
		dmg: 21,
		stagger: 90,
		push: 8,
		lift: 6,
		burn: .25,
		box: [
			-20,
			20,
			-10,
			30
		],
		z: 16,
		pierce: false,
		every: 99,
		clash: true,
		costs: 9
	},
	kball0: {
		vx: 14,
		life: 32,
		dmg: 40,
		stagger: 90,
		push: 11,
		lift: 7,
		burn: .5,
		box: [
			-30,
			30,
			24,
			82
		],
		z: 17,
		pierce: false,
		every: 99,
		clash: true
	},
	kball1: {
		vx: 12,
		life: 37,
		dmg: 42,
		stagger: 24,
		push: 2,
		lift: 0,
		ice: 44,
		most: 2,
		box: [
			-30,
			30,
			24,
			82
		],
		z: 17,
		pierce: false,
		every: 99,
		clash: true
	},
	kball2: {
		vx: 19,
		life: 24,
		dmg: 42,
		stagger: 24,
		push: 2,
		lift: 0,
		burn: .5,
		jolt: 26,
		chain: "karc",
		box: [
			-30,
			30,
			24,
			82
		],
		z: 17,
		pierce: false,
		every: 99,
		clash: true
	},
	karc: {
		vx: 0,
		life: 12,
		from: 3,
		dmg: 28,
		stagger: 24,
		push: 2,
		lift: 0,
		burn: .5,
		jolt: 18,
		box: [
			-24,
			24,
			0,
			110
		],
		z: 20,
		pierce: true,
		every: 99
	},
	kroot: {
		vx: 0,
		life: 8,
		dmg: 26,
		stagger: 90,
		push: 1,
		lift: 13,
		box: [
			-36,
			36,
			0,
			84
		],
		z: 22,
		pierce: true,
		every: 99
	},
	kmini: {
		vx: 11,
		life: 20,
		from: 5,
		dmg: 9,
		stagger: 6,
		push: 2,
		lift: 0,
		chill: 30,
		box: [
			-14,
			14,
			24,
			56
		],
		z: 13,
		pierce: false,
		every: 99
	},
	kdisc0: {
		vx: 14,
		stop: 14,
		life: 84,
		dmg: 6,
		stagger: 3,
		push: .6,
		lift: 0,
		burn: .4,
		box: [
			-44,
			44,
			14,
			66
		],
		z: 19,
		pierce: true,
		every: 5,
		last: {
			at: 80,
			dmg: 36,
			push: 10,
			lift: 7
		}
	},
	kdisc1: {
		vx: 14,
		stop: 14,
		life: 84,
		dmg: 16,
		stagger: 9,
		push: 1,
		lift: 0,
		chill: 60,
		box: [
			-44,
			44,
			14,
			66
		],
		z: 19,
		pierce: true,
		every: 16,
		sheds: {
			every: 9,
			from: 16,
			kind: "kmini"
		},
		last: {
			at: 80,
			dmg: 24,
			push: 10,
			lift: 7
		}
	},
	kdisc2: {
		vx: 14,
		stop: 14,
		life: 84,
		dmg: 12,
		stagger: 8,
		push: 1,
		lift: 0,
		burn: .3,
		box: [
			-66,
			66,
			2,
			80
		],
		z: 28,
		pierce: true,
		every: 13,
		last: {
			at: 80,
			dmg: 20,
			push: 10,
			lift: 7
		}
	},
	ktotem0: {
		vx: 0,
		life: 177,
		from: 14,
		dmg: 12,
		stagger: 9,
		push: 5,
		lift: 0,
		burn: .4,
		box: [
			6,
			126,
			0,
			84
		],
		z: 20,
		pierce: true,
		every: 13,
		last: {
			at: 167,
			dmg: 16,
			push: 10,
			lift: 6
		}
	},
	ktotem1: {
		vx: 0,
		life: 177,
		dmg: 0,
		stagger: 0,
		push: 0,
		lift: 0,
		box: [
			-14,
			14,
			0,
			84
		],
		z: 16,
		pierce: true,
		every: 99,
		totem: {
			every: 200,
			from: 14,
			kind: "kwhirl",
			x: 26
		}
	},
	ktotem2: {
		vx: 0,
		life: 177,
		dmg: 0,
		stagger: 0,
		push: 0,
		lift: 0,
		box: [
			-14,
			14,
			0,
			84
		],
		z: 16,
		pierce: true,
		every: 99,
		totem: {
			every: 32,
			from: 16,
			kind: "kzap",
			seek: 240
		}
	},
	kwhirl: {
		vx: 3,
		life: 144,
		from: 5,
		dmg: 30,
		stagger: 90,
		push: 1.2,
		lift: 11,
		chill: 70,
		box: [
			-34,
			34,
			0,
			110
		],
		z: 24,
		pierce: true,
		every: 30
	},
	kzap: {
		vx: 0,
		life: 18,
		from: 7,
		dmg: 30,
		stagger: 24,
		push: 2,
		lift: 0,
		burn: .3,
		jolt: 12,
		box: [
			-26,
			26,
			0,
			200
		],
		z: 20,
		pierce: true,
		every: 99
	},
	bullet: {
		vx: 42,
		life: 7,
		dmg: 13,
		stagger: 10,
		push: 2,
		lift: 0,
		box: [
			-24,
			24,
			46,
			68
		],
		z: 13,
		pierce: false,
		every: 99
	},
	beam: {
		vx: 0,
		life: 27,
		follow: true,
		grow: 3,
		dmg: 9,
		stagger: 9,
		push: 4,
		lift: 0,
		box: [
			44,
			250,
			40,
			74
		],
		z: 17,
		pierce: true,
		every: 4,
		last: {
			at: 23,
			dmg: 26,
			push: 17,
			lift: 8
		}
	},
	skull: {
		vx: 9,
		life: 66,
		homing: 2.4,
		dmg: 28,
		stagger: 90,
		push: 10,
		lift: 8,
		box: [
			-26,
			26,
			20,
			74
		],
		z: 18,
		pierce: false,
		every: 99,
		clash: true
	},
	angel: {
		vx: 7,
		life: 130,
		homing: 3,
		heal: 45,
		dmg: 0,
		stagger: 0,
		push: 0,
		lift: 0,
		box: [
			-24,
			24,
			0,
			90
		],
		z: 20,
		pierce: false,
		every: 99
	},
	coin: {
		vx: 11,
		vy: 6,
		g: 1,
		life: 70,
		dmg: 8,
		stagger: 20,
		push: 1,
		lift: 0,
		box: [
			-14,
			14,
			-4,
			24
		],
		z: 18,
		pierce: false,
		every: 99,
		drops: "safe"
	},
	safe: {
		vx: 0,
		vy: 0,
		g: 1.9,
		life: 60,
		dmg: 45,
		stagger: 90,
		push: 6,
		lift: 9,
		box: [
			-38,
			38,
			0,
			76
		],
		z: 26,
		pierce: true,
		every: 99
	}
};
var darthnox = {
	name: "DarthNox",
	hp: 500,
	mp: 500,
	walk: 6,
	walkZ: 3,
	run: 10.5,
	runZ: 1.8,
	jumpV: 16.3,
	jumpVx: 9,
	jumpVz: 3.5,
	dashV: 11,
	dashVx: 17,
	armor: .98,
	moves: {
		slash1: {
			ticks: 14,
			swing: [3],
			next: {
				move: "slash2",
				from: 6
			},
			drive: [{
				from: 2,
				to: 5,
				vx: 4
			}],
			hits: [{
				from: 4,
				to: 7,
				box: [
					0,
					80,
					4,
					86
				],
				dmg: 30,
				stagger: 22,
				push: 4,
				stop: 4
			}]
		},
		slash2: {
			ticks: 14,
			swing: [3],
			next: {
				move: "slash3",
				from: 6
			},
			drive: [{
				from: 2,
				to: 5,
				vx: 4
			}],
			hits: [{
				from: 4,
				to: 7,
				box: [
					0,
					80,
					14,
					100
				],
				dmg: 30,
				stagger: 16,
				push: 3,
				stop: 4
			}]
		},
		slash3: {
			ticks: 24,
			swing: [5],
			drive: [{
				from: 3,
				to: 7,
				vx: 7
			}],
			hits: [{
				from: 6,
				to: 10,
				box: [
					0,
					88,
					0,
					100
				],
				dmg: 46,
				stagger: 80,
				push: 15,
				lift: 8,
				stop: 10
			}]
		},
		runSlash: {
			ticks: 20,
			swing: [2],
			drive: [{
				from: 0,
				to: 8,
				vx: 11
			}],
			hits: [{
				from: 3,
				to: 8,
				box: [
					4,
					88,
					0,
					80
				],
				dmg: 55,
				stagger: 80,
				push: 16,
				lift: 8,
				stop: 9
			}]
		},
		airSlash: {
			ticks: 18,
			air: true,
			swing: [3],
			hits: [{
				from: 3,
				to: 9,
				box: [
					0,
					78,
					-14,
					92
				],
				dmg: 40,
				stagger: 40,
				push: 5,
				stop: 4
			}]
		},
		dashSlash: {
			ticks: 22,
			air: true,
			swing: [3],
			hits: [{
				from: 3,
				to: 12,
				box: [
					0,
					84,
					-10,
					92
				],
				dmg: 65,
				stagger: 80,
				push: 17,
				lift: 8,
				stop: 10
			}]
		},
		crescent: {
			ticks: 26,
			mp: 60,
			swing: [6],
			shots: [{
				at: 8,
				kind: "crescent",
				x: 50,
				y: 0
			}],
			hits: [{
				from: 7,
				to: 10,
				box: [
					0,
					74,
					10,
					76
				],
				dmg: 30,
				stagger: 70,
				push: 9,
				lift: 7,
				stop: 4
			}]
		},
		lunge: {
			ticks: 24,
			mp: 75,
			swing: [4],
			invuln: [4, 14],
			drive: [{
				from: 4,
				to: 15,
				vx: 16
			}],
			cancel: [{
				input: "DUA",
				from: 8,
				to: 20
			}],
			hits: [{
				from: 4,
				to: 14,
				box: [
					0,
					84,
					8,
					78
				],
				z: 22,
				dmg: 12,
				stagger: 26,
				push: 9,
				every: 3,
				stop: 2
			}, {
				from: 15,
				to: 17,
				box: [
					0,
					92,
					8,
					78
				],
				z: 22,
				dmg: 26,
				stagger: 90,
				push: 17,
				lift: 8,
				stop: 10
			}]
		},
		rising: {
			ticks: 30,
			mp: 100,
			swing: [4],
			invuln: [1, 9],
			leap: {
				at: 4,
				vy: 15,
				vx: 3
			},
			air: true,
			hits: [{
				from: 3,
				to: 8,
				box: [
					-10,
					78,
					-6,
					120
				],
				z: 20,
				dmg: 45,
				stagger: 90,
				push: 4,
				lift: 15,
				stop: 8
			}, {
				from: 10,
				to: 14,
				box: [
					-10,
					78,
					-6,
					120
				],
				z: 20,
				dmg: 20,
				stagger: 90,
				push: 4,
				lift: 9,
				every: 6,
				stop: 3
			}]
		},
		cyclone: {
			ticks: 36,
			mp: 75,
			swing: [
				5,
				11,
				17,
				22
			],
			hits: [{
				from: 6,
				to: 21,
				box: [
					-76,
					80,
					0,
					84
				],
				z: 24,
				dmg: 11,
				stagger: 12,
				push: 1,
				every: 5,
				stop: 2
			}, {
				from: 22,
				to: 25,
				box: [
					-76,
					86,
					0,
					84
				],
				z: 24,
				dmg: 32,
				stagger: 90,
				push: 15,
				lift: 9,
				stop: 10
			}]
		},
		parry: {
			ticks: 30,
			mp: 100,
			parry: [2, 25],
			hits: []
		},
		counter: {
			ticks: 26,
			swing: [2],
			invuln: [0, 25],
			drive: [{
				from: 1,
				to: 4,
				vx: 14
			}],
			hits: [{
				from: 3,
				to: 8,
				box: [
					0,
					100,
					0,
					90
				],
				z: 26,
				dmg: 75,
				stagger: 90,
				push: 18,
				lift: 9,
				stop: 12,
				unblockable: true
			}]
		}
	},
	specials: {
		DFA: "crescent",
		DFJ: "lunge",
		DUA: "rising",
		DDA: "cyclone",
		DJA: "parry"
	}
};
var kries = {
	name: "Kries",
	hp: 500,
	mp: 500,
	walk: 6.4,
	walkZ: 3.1,
	run: 10,
	runZ: 2,
	step: 15,
	jumpV: 16.3,
	jumpVx: 9.5,
	jumpVz: 3.5,
	dashV: 11,
	dashVx: 18,
	armor: 1,
	combo: 150,
	moves: {
		slash1: {
			ticks: 11,
			swing: [2],
			next: {
				move: "slash2",
				from: 5
			},
			up: {
				move: "launch",
				from: 5
			},
			drive: [{
				from: 1,
				to: 3,
				vx: 4
			}],
			hits: [{
				from: 3,
				to: 5,
				box: [
					0,
					64,
					34,
					78
				],
				dmg: 15,
				stagger: 12,
				push: 3,
				stop: 3
			}]
		},
		slash2: {
			ticks: 13,
			swing: [2],
			next: {
				move: "slash3",
				from: 6
			},
			up: {
				move: "launch",
				from: 6
			},
			drive: [{
				from: 1,
				to: 4,
				vx: 5
			}],
			hits: [{
				from: 3,
				to: 6,
				box: [
					0,
					68,
					34,
					78
				],
				dmg: 17,
				stagger: 12,
				push: 2,
				stop: 3
			}]
		},
		slash3: {
			ticks: 15,
			swing: [2],
			next: {
				move: "slash4",
				from: 7
			},
			up: {
				move: "launch",
				from: 7
			},
			drive: [{
				from: 1,
				to: 4,
				vx: 6
			}],
			hits: [{
				from: 4,
				to: 7,
				box: [
					0,
					62,
					24,
					70
				],
				dmg: 19,
				stagger: 12,
				push: 2,
				stop: 4
			}]
		},
		slash4: {
			ticks: 15,
			swing: [3],
			sounds: [[1, "draw"]],
			next: {
				move: "slash5",
				from: 7
			},
			up: {
				move: "launch",
				from: 7
			},
			drive: [{
				from: 2,
				to: 5,
				vx: 5
			}],
			hits: [{
				from: 3,
				to: 6,
				box: [
					0,
					84,
					0,
					104
				],
				dmg: 16,
				stagger: 8,
				push: 2,
				stop: 4
			}]
		},
		slash5: {
			ticks: 28,
			swing: [4],
			sounds: [[24, "click"]],
			drive: [{
				from: 2,
				to: 6,
				vx: 6
			}],
			hits: [{
				from: 5,
				to: 9,
				box: [
					0,
					92,
					0,
					104
				],
				dmg: 36,
				stagger: 90,
				push: 15,
				lift: 8,
				stop: 10
			}]
		},
		launch: {
			ticks: 27,
			swing: [4],
			drive: [{
				from: 1,
				to: 4,
				vx: 5
			}],
			chase: {
				move: "chase",
				from: 7
			},
			hits: [{
				from: 5,
				to: 9,
				box: [
					-10,
					62,
					10,
					130
				],
				dmg: 22,
				stagger: 90,
				push: 3,
				lift: 16,
				stop: 6
			}]
		},
		chase: {
			ticks: 60,
			air: true,
			leap: {
				at: 1,
				vy: 14,
				vx: 4
			},
			next: {
				move: "air1",
				from: 4
			},
			hits: []
		},
		air1: {
			ticks: 16,
			air: true,
			swing: [1],
			next: {
				move: "air2",
				from: 5
			},
			hits: [{
				from: 2,
				to: 6,
				box: [
					-16,
					72,
					-30,
					100
				],
				z: 22,
				dmg: 14,
				stagger: 90,
				push: 4,
				lift: 8,
				stop: 4,
				float: 6
			}]
		},
		air2: {
			ticks: 16,
			air: true,
			swing: [1],
			next: {
				move: "air3",
				from: 5
			},
			hits: [{
				from: 2,
				to: 6,
				box: [
					-16,
					72,
					-30,
					100
				],
				z: 22,
				dmg: 14,
				stagger: 90,
				push: 4,
				lift: 8,
				stop: 4,
				float: 7
			}]
		},
		air3: {
			ticks: 30,
			air: true,
			swing: [3],
			hits: [{
				from: 4,
				to: 10,
				box: [
					-16,
					76,
					-40,
					100
				],
				z: 22,
				dmg: 32,
				stagger: 90,
				push: 7,
				lift: 1,
				spike: 15,
				stop: 10
			}]
		},
		runSlash: {
			ticks: 25,
			swing: [5],
			drive: [{
				from: 0,
				to: 6,
				vx: 13
			}, {
				from: 7,
				to: 14,
				vx: 10
			}],
			hits: [{
				from: 7,
				to: 14,
				box: [
					0,
					78,
					22,
					78
				],
				dmg: 54,
				stagger: 90,
				push: 19,
				lift: 7,
				stop: 11
			}]
		},
		airSlash: {
			ticks: 20,
			air: true,
			swing: [3],
			hits: [{
				from: 4,
				to: 10,
				box: [
					-10,
					70,
					6,
					84
				],
				dmg: 42,
				stagger: 62,
				push: 11,
				lift: 7,
				stop: 5
			}]
		},
		dashSlash: {
			ticks: 22,
			air: true,
			swing: [3],
			hits: [{
				from: 4,
				to: 12,
				box: [
					-10,
					72,
					0,
					84
				],
				dmg: 60,
				stagger: 90,
				push: 17,
				lift: 8,
				stop: 10
			}]
		},
		drawcut: {
			ticks: 30,
			mp: 50,
			swing: [6],
			sounds: [[4, "draw"], [27, "click"]],
			shots: [{
				at: 7,
				kind: "cut",
				x: 44,
				y: 0
			}],
			hits: [{
				from: 6,
				to: 8,
				box: [
					0,
					86,
					10,
					80
				],
				dmg: 26,
				stagger: 14,
				push: 2,
				stop: 4
			}]
		},
		surge: {
			ticks: 34,
			mp: 75,
			sounds: [[2, "draw"], [31, "click"]],
			charge: {
				at: 9,
				levels: [14, 32]
			},
			shots: [{
				at: 11,
				kind: "burst",
				x: 26,
				y: 0,
				levels: true,
				echo: true
			}],
			hits: []
		},
		severed: {
			ticks: 40,
			mp: 150,
			swing: [6],
			sounds: [[5, "draw"], [26, "click"]],
			shots: [{
				at: 27,
				kind: "sphere",
				x: 150,
				y: 0,
				seek: 450,
				echo: true
			}],
			hits: [{
				from: 6,
				to: 8,
				box: [
					0,
					84,
					10,
					84
				],
				dmg: 18,
				stagger: 25,
				push: 4,
				stop: 4
			}]
		},
		rush: {
			ticks: 34,
			mp: 75,
			leaves: 3,
			swing: [5, 10],
			sounds: [[4, "draw"], [31, "click"]],
			invuln: [4, 15],
			drive: [{
				from: 4,
				to: 14,
				vx: 24
			}, {
				from: 15,
				to: 20,
				vx: 0
			}],
			shots: [{
				at: 18,
				kind: "rift",
				x: -125,
				y: 0
			}],
			hits: [{
				from: 4,
				to: 15,
				box: [
					-20,
					84,
					0,
					80
				],
				z: 24,
				dmg: 24,
				stagger: 26,
				push: 1,
				stop: 1
			}]
		},
		flurry: {
			ticks: 40,
			mp: 100,
			swing: [
				4,
				9,
				14,
				20
			],
			sounds: [[2, "draw"], [37, "click"]],
			drive: [{
				from: 3,
				to: 21,
				vx: 4.5
			}],
			shots: [{
				at: 21,
				kind: "cross",
				x: 58,
				y: 0,
				echo: true
			}],
			hits: [
				{
					from: 4,
					to: 6,
					box: [
						0,
						86,
						0,
						92
					],
					dmg: 15,
					stagger: 12,
					push: 4,
					stop: 3
				},
				{
					from: 9,
					to: 11,
					box: [
						0,
						86,
						0,
						92
					],
					dmg: 15,
					stagger: 12,
					push: 4,
					stop: 3
				},
				{
					from: 14,
					to: 16,
					box: [
						0,
						86,
						0,
						92
					],
					dmg: 15,
					stagger: 12,
					push: 4,
					stop: 3
				}
			]
		},
		swap: {
			ticks: 16,
			mp: 25,
			swap: 4,
			faces: true,
			invuln: [0, 11],
			next: {
				move: "slash3",
				from: 7
			},
			hits: []
		}
	},
	specials: {
		DFA: "drawcut",
		DUJ: "surge",
		DUA: "surge",
		DDA: "severed",
		DFJ: "rush",
		DDJ: "flurry",
		DJA: "swap"
	}
};
var vault = {
	ticks: 60,
	mp: 20,
	air: true,
	swing: [1],
	leap: {
		at: 1,
		vy: 14,
		vx: 9
	},
	next: {
		move: "launcher",
		from: 4
	},
	cancel: [{
		input: "DDA",
		from: 3,
		to: 40
	}, {
		input: "DJA",
		from: 3,
		to: 40
	}],
	hits: []
};
var launcher = {
	ticks: 20,
	air: true,
	swing: [2],
	leap: {
		at: 1,
		vy: 5,
		vx: 4
	},
	jump: {
		move: "vault2",
		from: 8
	},
	hits: [{
		from: 3,
		to: 9,
		box: [
			-14,
			88,
			-34,
			90
		],
		z: 20,
		dmg: 26,
		stagger: 90,
		push: 4,
		lift: 13,
		stop: 5
	}]
};
var mathilde = {
	name: "Mathilde",
	hp: 500,
	mp: 500,
	walk: 7,
	walkZ: 3.4,
	run: 13.5,
	runZ: 2.3,
	step: 13,
	tall: 66,
	jumpV: 17,
	jumpVx: 10,
	jumpVz: 3.8,
	dashV: 11,
	dashVx: 21,
	armor: 1.08,
	moves: {
		slash1: {
			ticks: 11,
			swing: [2],
			next: {
				move: "slash2",
				from: 5
			},
			drive: [{
				from: 1,
				to: 3,
				vx: 4
			}],
			hits: [{
				from: 3,
				to: 5,
				box: [
					0,
					76,
					12,
					75
				],
				dmg: 28,
				stagger: 20,
				push: 3,
				stop: 3
			}]
		},
		slash2: {
			ticks: 11,
			swing: [2],
			next: {
				move: "slash3",
				from: 5
			},
			drive: [{
				from: 1,
				to: 3,
				vx: 4
			}],
			hits: [{
				from: 3,
				to: 5,
				box: [
					0,
					85,
					24,
					60
				],
				dmg: 28,
				stagger: 16,
				push: 3,
				stop: 3
			}]
		},
		slash3: {
			ticks: 20,
			swing: [4],
			next: {
				move: "slash4",
				from: 8
			},
			drive: [{
				from: 2,
				to: 6,
				vx: 5
			}],
			hits: [{
				from: 5,
				to: 9,
				box: [
					0,
					75,
					0,
					88
				],
				dmg: 28,
				stagger: 12,
				push: 2,
				stun: 5,
				stop: 6
			}]
		},
		slash4: {
			ticks: 30,
			settles: 28,
			once: {
				push: 16,
				lift: 6
			},
			swing: [3],
			drive: [{
				from: 1,
				to: 5,
				vx: 5
			}],
			cancel: [
				"DFJ",
				"DDA",
				"DFA",
				"DJA",
				"DUA"
			].map((input) => ({
				input,
				from: 12,
				to: 30
			})),
			hits: [{
				from: 5,
				to: 9,
				box: [
					0,
					72,
					0,
					110
				],
				dmg: 32,
				stagger: 90,
				push: 3,
				lift: 14,
				stop: 8
			}]
		},
		runSlash: {
			ticks: 22,
			swing: [2],
			drive: [{
				from: 0,
				to: 9,
				vx: 13
			}],
			hits: [{
				from: 3,
				to: 10,
				box: [
					0,
					88,
					17,
					63
				],
				dmg: 54,
				stagger: 90,
				push: 17,
				lift: 7,
				stop: 9
			}]
		},
		airSlash: {
			ticks: 18,
			air: true,
			swing: [3],
			hits: [{
				from: 3,
				to: 10,
				box: [
					-14,
					71,
					-12,
					82
				],
				dmg: 40,
				stagger: 44,
				push: 5,
				stop: 4
			}]
		},
		dashSlash: {
			ticks: 20,
			air: true,
			swing: [3],
			hits: [{
				from: 3,
				to: 12,
				box: [
					-8,
					75,
					-8,
					82
				],
				dmg: 52,
				stagger: 90,
				push: 17,
				lift: 8,
				stop: 9
			}]
		},
		extend: {
			ticks: 30,
			mp: 50,
			swing: [5],
			shots: [{
				at: 6,
				kind: "pole",
				x: 0,
				y: 0
			}],
			jump: {
				move: "vault",
				from: 9
			},
			hits: []
		},
		vault,
		launcher,
		vault2: {
			...vault,
			next: {
				move: "launcher2",
				from: 4
			}
		},
		launcher2: {
			...launcher,
			jump: void 0
		},
		whirl: {
			ticks: 46,
			mp: 60,
			swing: [
				4,
				10,
				16,
				22,
				28,
				34
			],
			drive: [{
				from: 3,
				to: 34,
				vx: 3.2
			}],
			jump: {
				move: "vault",
				from: 37
			},
			hits: [{
				from: 4,
				to: 33,
				box: [
					-17,
					75,
					0,
					80
				],
				z: 20,
				dmg: 11,
				stagger: 7,
				push: 2,
				every: 4,
				stop: 1
			}, {
				from: 35,
				to: 39,
				box: [
					-8,
					78,
					0,
					94
				],
				z: 22,
				dmg: 34,
				stagger: 90,
				push: 5,
				lift: 14,
				stop: 9
			}]
		},
		toss: {
			ticks: 26,
			mp: 120,
			swing: [7],
			shots: [{
				at: 9,
				kind: "staff",
				x: 40,
				y: 0
			}],
			hits: []
		},
		twister: {
			ticks: 34,
			mp: 160,
			swing: [
				4,
				10,
				16
			],
			shots: [{
				at: 14,
				kind: "tornado",
				x: 52,
				y: 0
			}],
			hits: []
		},
		double: {
			ticks: 34,
			mp: 250,
			swing: [4, 12],
			summon: {
				at: 20,
				hp: 50,
				ticks: 420
			},
			hits: []
		},
		flipkick: {
			ticks: 60,
			mp: 50,
			air: true,
			swing: [5, 11],
			invuln: [2, 8],
			leap: {
				at: 4,
				vy: 12.5,
				vx: 6.5
			},
			hits: [{
				from: 5,
				to: 9,
				box: [
					-8,
					62,
					-4,
					92
				],
				z: 18,
				dmg: 26,
				stagger: 90,
				push: 5,
				lift: 14,
				lifts: 14,
				stop: 6
			}, {
				from: 11,
				to: 16,
				box: [
					-12,
					62,
					-10,
					92
				],
				z: 18,
				dmg: 26,
				stagger: 90,
				push: 11,
				lift: 8,
				stop: 7
			}]
		},
		dive: {
			ticks: 60,
			mp: 40,
			air: true,
			swing: [8],
			leap: {
				at: 2,
				vy: 15,
				vx: 6
			},
			plunge: {
				at: 9,
				vy: -13,
				vx: 14
			},
			hits: [{
				from: 9,
				to: 60,
				box: [
					0,
					63,
					-29,
					48
				],
				z: 18,
				dmg: 50,
				stagger: 90,
				push: 13,
				lift: 8,
				stop: 8
			}]
		}
	},
	specials: {
		DFJ: "flipkick",
		DFA: "extend",
		DUA: "toss",
		DDA: "whirl",
		DUJ: "twister",
		DDJ: "double",
		DJA: "dive"
	}
};
var cod1eh = {
	name: "Cod1eh",
	hp: 500,
	mp: 500,
	walk: 6.2,
	walkZ: 3.2,
	run: 12.5,
	runZ: 2.1,
	step: 12,
	jumpV: 17,
	jumpVx: 10,
	jumpVz: 3.6,
	dashV: 11,
	dashVx: 20,
	armor: 1.03,
	combo: 65,
	far: {
		move: "throw1",
		gap: 92
	},
	range: [70, 210],
	moves: {
		slash1: {
			ticks: 11,
			swing: [2],
			next: {
				move: "slash2",
				from: 5
			},
			drive: [{
				from: 1,
				to: 3,
				vx: 5
			}],
			hits: [{
				from: 3,
				to: 5,
				box: [
					0,
					74,
					28,
					74
				],
				dmg: 26,
				stagger: 20,
				push: 3,
				stop: 3
			}]
		},
		slash2: {
			ticks: 11,
			swing: [2],
			next: {
				move: "slash3",
				from: 5
			},
			drive: [{
				from: 1,
				to: 3,
				vx: 5
			}],
			hits: [{
				from: 3,
				to: 5,
				box: [
					0,
					76,
					28,
					74
				],
				dmg: 28,
				stagger: 14,
				push: 3,
				stop: 3
			}]
		},
		slash3: {
			ticks: 22,
			swing: [3],
			drive: [{
				from: 2,
				to: 5,
				vx: 5
			}],
			hits: [{
				from: 4,
				to: 8,
				box: [
					0,
					82,
					0,
					112
				],
				dmg: 52,
				stagger: 90,
				push: 10,
				lift: 12,
				stop: 9
			}]
		},
		throw1: {
			ticks: 15,
			sounds: [[3, "throw"]],
			next: {
				move: "throw2",
				from: 7
			},
			shots: [{
				at: 4,
				kind: "star",
				x: 34,
				y: 0
			}],
			hits: []
		},
		throw2: {
			ticks: 16,
			sounds: [[3, "throw"]],
			next: {
				move: "throw1",
				from: 9
			},
			shots: [{
				at: 4,
				kind: "star",
				x: 34,
				y: 4
			}],
			hits: []
		},
		runSlash: {
			ticks: 24,
			swing: [2],
			drive: [{
				from: 0,
				to: 9,
				vx: 15
			}],
			hits: [{
				from: 3,
				to: 11,
				box: [
					0,
					92,
					14,
					66
				],
				dmg: 50,
				stagger: 90,
				push: 17,
				lift: 7,
				stop: 9
			}]
		},
		airSlash: {
			ticks: 18,
			air: true,
			swing: [3],
			hits: [{
				from: 3,
				to: 9,
				box: [
					-6,
					80,
					-14,
					92
				],
				dmg: 36,
				stagger: 40,
				push: 5,
				stop: 4
			}]
		},
		dashSlash: {
			ticks: 20,
			air: true,
			swing: [3],
			hits: [{
				from: 3,
				to: 12,
				box: [
					-6,
					84,
					-10,
					92
				],
				dmg: 56,
				stagger: 90,
				push: 17,
				lift: 8,
				stop: 9
			}]
		},
		fan: {
			ticks: 26,
			mp: 60,
			sounds: [[7, "throw"]],
			shots: [
				-2.6,
				0,
				2.6
			].map((vz) => ({
				at: 8,
				kind: "kunai",
				x: 36,
				y: 46,
				vz
			})),
			hits: []
		},
		vanish: {
			ticks: 60,
			mp: 100,
			air: true,
			invuln: [1, 12],
			leap: {
				at: 3,
				vy: 13,
				vx: -9
			},
			shots: [{
				at: 2,
				kind: "smoke",
				x: 0,
				y: 0
			}],
			hits: []
		},
		ropethrow: {
			ticks: 32,
			mp: 60,
			sounds: [[5, "throw"]],
			shots: [{
				at: 6,
				kind: "rope",
				x: 0,
				y: 0
			}],
			hits: []
		},
		reel: {
			ticks: 60,
			reel: 9,
			hits: []
		},
		behind: {
			ticks: 36,
			mp: 110,
			invuln: [6, 17],
			teleport: 13,
			swing: [17],
			hits: [{
				from: 18,
				to: 22,
				box: [
					0,
					84,
					14,
					74
				],
				z: 22,
				dmg: 42,
				stagger: 90,
				push: 15,
				lift: 8,
				stop: 10
			}]
		},
		izuna: {
			ticks: 24,
			mp: 130,
			swing: [3],
			drive: [{
				from: 2,
				to: 7,
				vx: 6
			}],
			grab: {
				from: 4,
				to: 9,
				box: [
					0,
					58,
					0,
					90
				],
				z: 16,
				then: "izunadrop"
			},
			hits: []
		},
		izunadrop: {
			ticks: 90,
			air: true,
			carry: "drop",
			leap: {
				at: 2,
				vy: 21,
				vx: 3
			},
			invuln: [0, 60],
			slam: {
				dmg: 66,
				vy: 10
			},
			hits: []
		}
	},
	specials: {
		DFA: "fan",
		DUJ: "vanish",
		DDA: "ropethrow",
		DDJ: "behind",
		DJA: "izuna"
	}
};
var hammer = {
	ticks: 40,
	swing: [12],
	next: {
		move: "hammer2",
		from: 22
	},
	drive: [{
		from: 8,
		to: 14,
		vx: 4
	}],
	shots: [{
		at: 15,
		kind: "quake",
		x: 70,
		y: 0
	}],
	hits: [{
		from: 13,
		to: 17,
		box: [
			0,
			104,
			0,
			120
		],
		z: 20,
		dmg: 64,
		stagger: 90,
		push: 15,
		lift: 9,
		stop: 12
	}]
};
var j4jc3 = {
	name: "J4Jc3",
	hp: 560,
	mp: 500,
	walk: 4.4,
	walkZ: 2.4,
	run: 8.6,
	runZ: 1.5,
	step: 8,
	jumpV: 15,
	jumpVx: 7,
	jumpVz: 2.8,
	dashV: 10,
	dashVx: 14,
	armor: .88,
	tall: 58,
	moves: {
		slash1: {
			ticks: 21,
			swing: [4],
			next: {
				move: "slash2",
				from: 10
			},
			drive: [{
				from: 3,
				to: 7,
				vx: 4
			}],
			hits: [{
				from: 6,
				to: 9,
				box: [
					0,
					62,
					16,
					66
				],
				dmg: 21,
				stagger: 22,
				push: 3,
				stop: 5,
				stun: 3
			}]
		},
		slash2: {
			ticks: 24,
			swing: [5],
			next: {
				move: "slash3",
				from: 11
			},
			drive: [{
				from: 3,
				to: 8,
				vx: 4
			}],
			hits: [{
				from: 7,
				to: 10,
				box: [
					0,
					64,
					16,
					68
				],
				dmg: 27,
				stagger: 16,
				push: 3,
				stop: 6,
				stun: 5
			}]
		},
		slash3: {
			ticks: 34,
			swing: [8],
			drive: [{
				from: 5,
				to: 10,
				vx: 5
			}],
			chase: {
				move: "follow",
				from: 11,
				jump: true
			},
			hits: [{
				from: 10,
				to: 15,
				box: [
					0,
					66,
					0,
					104
				],
				dmg: 46,
				stagger: 90,
				push: 1.4,
				lift: 17,
				stop: 12
			}]
		},
		follow: {
			ticks: 60,
			air: true,
			leap: {
				at: 1,
				vy: 15,
				vx: 3
			},
			next: {
				move: "airSlash",
				from: 4
			},
			hits: []
		},
		runSlash: {
			ticks: 26,
			swing: [2],
			drive: [{
				from: 0,
				to: 10,
				vx: 11
			}],
			hits: [{
				from: 3,
				to: 12,
				box: [
					0,
					66,
					8,
					66
				],
				dmg: 58,
				stagger: 90,
				push: 18,
				lift: 8,
				stop: 11
			}]
		},
		airSlash: {
			ticks: 20,
			air: true,
			swing: [3],
			hits: [{
				from: 3,
				to: 11,
				box: [
					0,
					68,
					0,
					60
				],
				dmg: 48,
				stagger: 90,
				push: 12,
				lift: 10,
				stop: 8
			}]
		},
		dashSlash: {
			ticks: 24,
			air: true,
			swing: [3],
			hits: [{
				from: 3,
				to: 14,
				box: [
					0,
					70,
					0,
					62
				],
				dmg: 66,
				stagger: 90,
				push: 19,
				lift: 9,
				stop: 11
			}]
		},
		headbutt: {
			ticks: 32,
			mp: 75,
			swing: [4],
			invuln: [3, 8],
			drive: [{
				from: 4,
				to: 14,
				vx: 15
			}],
			hits: [{
				from: 4,
				to: 15,
				box: [
					0,
					66,
					8,
					66
				],
				z: 20,
				dmg: 54,
				stagger: 90,
				push: 18,
				lift: 9,
				stop: 11
			}]
		},
		thunder: {
			ticks: 34,
			mp: 100,
			shots: [{
				at: 13,
				kind: "bolt",
				x: 102,
				y: 0
			}],
			hits: []
		},
		grab: {
			ticks: 28,
			mp: 75,
			swing: [3],
			drive: [{
				from: 2,
				to: 8,
				vx: 6
			}],
			grab: {
				from: 4,
				to: 10,
				box: [
					0,
					72,
					0,
					150
				],
				z: 20,
				then: "giantswing"
			},
			hits: []
		},
		giantswing: {
			ticks: 52,
			carry: "swing",
			swing: [
				6,
				14,
				21,
				28,
				34
			],
			invuln: [0, 40],
			release: {
				at: 38,
				dmg: 46,
				vx: 23,
				vy: 9
			},
			hits: [{
				from: 6,
				to: 38,
				box: [
					-80,
					80,
					0,
					90
				],
				z: 26,
				dmg: 21,
				stagger: 90,
				push: 12,
				lift: 8,
				stop: 2
			}]
		},
		fire: {
			ticks: 50,
			mp: 100,
			sounds: [[12, "fire"]],
			shots: [{
				at: 13,
				kind: "flame",
				x: 0,
				y: 0
			}],
			hits: []
		},
		hammer: {
			...hammer,
			mp: 100
		},
		hammer2: {
			...hammer,
			next: {
				move: "hammer3",
				from: 22
			}
		},
		hammer3: {
			...hammer,
			next: void 0
		},
		guard: {
			ticks: 34,
			mp: 150,
			sounds: [[6, "whistle"]],
			shots: [{
				at: 14,
				kind: "guard",
				x: -300,
				y: 0
			}],
			hits: []
		}
	},
	specials: {
		DFA: "headbutt",
		DDA: "thunder",
		DUA: "grab",
		DFJ: "fire",
		DDJ: "hammer",
		DJA: "guard"
	}
};
var godschalk = {
	name: "Godschalk",
	hp: 500,
	mp: 500,
	walk: 5.6,
	walkZ: 3,
	run: 10.5,
	runZ: 1.8,
	step: 10,
	jumpV: 16.3,
	jumpVx: 9,
	jumpVz: 3.4,
	dashV: 11,
	dashVx: 17,
	armor: .94,
	far: {
		move: "shoot",
		gap: 78
	},
	magazine: 5,
	range: [120, 270],
	moves: {
		shoot: {
			ticks: 14,
			next: {
				move: "shoot",
				from: 7
			},
			shots: [{
				at: 2,
				kind: "bullet",
				x: 62,
				y: 0
			}],
			hits: []
		},
		slash1: {
			ticks: 11,
			swing: [2],
			next: {
				move: "slash2",
				from: 5
			},
			drive: [{
				from: 1,
				to: 3,
				vx: 4
			}],
			hits: [{
				from: 3,
				to: 5,
				box: [
					0,
					58,
					28,
					78
				],
				dmg: 24,
				stagger: 20,
				push: 3,
				stop: 3
			}]
		},
		slash2: {
			ticks: 12,
			swing: [2],
			next: {
				move: "slash3",
				from: 6
			},
			drive: [{
				from: 1,
				to: 4,
				vx: 4
			}],
			hits: [{
				from: 3,
				to: 6,
				box: [
					0,
					70,
					30,
					78
				],
				dmg: 28,
				stagger: 14,
				push: 3,
				stop: 4
			}]
		},
		slash3: {
			ticks: 22,
			swing: [5],
			drive: [{
				from: 3,
				to: 7,
				vx: 5
			}],
			hits: [{
				from: 6,
				to: 10,
				box: [
					0,
					74,
					0,
					104
				],
				dmg: 50,
				stagger: 90,
				push: 15,
				lift: 8,
				stop: 9
			}]
		},
		runSlash: {
			ticks: 27,
			swing: [2],
			drive: [{
				from: 0,
				to: 14,
				vx: 12
			}],
			hits: [{
				from: 4,
				to: 15,
				box: [
					0,
					74,
					0,
					34
				],
				dmg: 48,
				stagger: 90,
				push: 17,
				lift: 8,
				stop: 9
			}]
		},
		airSlash: {
			ticks: 20,
			air: true,
			swing: [3],
			hits: [{
				from: 3,
				to: 11,
				box: [
					0,
					78,
					0,
					74
				],
				dmg: 38,
				stagger: 62,
				push: 11,
				lift: 7,
				stop: 5
			}]
		},
		dashSlash: {
			ticks: 22,
			air: true,
			swing: [3],
			hits: [{
				from: 3,
				to: 13,
				box: [
					0,
					80,
					0,
					76
				],
				dmg: 54,
				stagger: 90,
				push: 17,
				lift: 8,
				stop: 9
			}]
		},
		laser: {
			ticks: 59,
			mp: 170,
			shots: [{
				at: 24,
				kind: "beam",
				x: 0,
				y: 0
			}],
			hits: []
		},
		chasers: {
			ticks: 32,
			mp: 200,
			shots: [
				0,
				1,
				2,
				3,
				4,
				5
			].map((nth) => ({
				at: 5 + nth * 3,
				kind: "skull",
				x: 30,
				y: 26,
				vz: nth % 2 ? 3 : -3,
				nth
			})),
			hits: []
		},
		hipgrab: {
			ticks: 26,
			mp: 70,
			swing: [3],
			drive: [{
				from: 2,
				to: 7,
				vx: 5
			}],
			grab: {
				from: 4,
				to: 9,
				box: [
					0,
					50,
					0,
					85
				],
				z: 16,
				then: "hipthrow"
			},
			hits: []
		},
		hipthrow: {
			ticks: 38,
			carry: "hip",
			invuln: [0, 18],
			swing: [8],
			sounds: [[17, "slam"]],
			release: {
				at: 17,
				dmg: 62,
				vx: 7,
				vy: 8
			},
			hits: []
		},
		milk: {
			ticks: 46,
			mp: 150,
			heal: {
				at: 28,
				hp: 90
			},
			hits: []
		},
		angels: {
			ticks: 38,
			mp: 240,
			shots: [
				10,
				15,
				20
			].map((at, i) => ({
				at,
				kind: "angel",
				x: [
					-20,
					20,
					0
				][i],
				y: 40,
				vz: [
					-3,
					3,
					0
				][i]
			})),
			hits: []
		},
		coin: {
			ticks: 26,
			mp: 60,
			shots: [{
				at: 7,
				kind: "coin",
				x: 30,
				y: 52
			}],
			hits: []
		},
		spin: {
			ticks: 36,
			mp: 150,
			swing: [
				6,
				14,
				22
			],
			shots: [
				7,
				14,
				21
			].flatMap((at) => [false, true].flatMap((back) => [
				-4,
				0,
				4
			].map((vz) => ({
				at,
				kind: "bullet",
				x: 44,
				y: 0,
				vz,
				back
			})))),
			hits: []
		}
	},
	specials: {
		DFA: "laser",
		DUA: "chasers",
		DFJ: "hipgrab",
		DDA: "milk",
		DUJ: "angels",
		DDJ: "coin",
		DJA: "spin"
	}
};
var sjo = {
	name: "SJO",
	hp: 540,
	mp: 500,
	walk: 6.2,
	walkZ: 3.1,
	run: 11.4,
	runZ: 1.9,
	step: 12,
	jumpV: 16.3,
	jumpVx: 9,
	jumpVz: 3.4,
	dashV: 11,
	dashVx: 18,
	armor: .98,
	combo: 90,
	moves: {
		slash1: {
			ticks: 10,
			swing: [2],
			next: {
				move: "slash2",
				from: 5
			},
			drive: [{
				from: 1,
				to: 3,
				vx: 4
			}],
			hits: [{
				from: 3,
				to: 5,
				box: [
					0,
					72,
					40,
					78
				],
				dmg: 19,
				stagger: 12,
				push: 3,
				stop: 3
			}]
		},
		slash2: {
			ticks: 13,
			swing: [2],
			next: {
				move: "slash3",
				from: 6
			},
			drive: [{
				from: 1,
				to: 4,
				vx: 5
			}],
			hits: [{
				from: 3,
				to: 6,
				box: [
					0,
					78,
					40,
					78
				],
				dmg: 23,
				stagger: 12,
				push: 2,
				stop: 4
			}]
		},
		slash3: {
			ticks: 15,
			swing: [3],
			next: {
				move: "slash4",
				from: 7
			},
			drive: [{
				from: 2,
				to: 4,
				vx: 5
			}],
			hits: [{
				from: 4,
				to: 7,
				box: [
					0,
					66,
					16,
					64
				],
				dmg: 25,
				stagger: 14,
				push: 2,
				stop: 5
			}]
		},
		slash4: {
			ticks: 26,
			swing: [4],
			drive: [{
				from: 2,
				to: 6,
				vx: 5
			}],
			hits: [{
				from: 5,
				to: 9,
				box: [
					0,
					66,
					10,
					118
				],
				dmg: 39,
				stagger: 90,
				push: 4,
				lift: 14,
				stop: 9
			}]
		},
		runSlash: {
			ticks: 24,
			swing: [2],
			drive: [{
				from: 0,
				to: 10,
				vx: 13
			}],
			hits: [{
				from: 3,
				to: 11,
				box: [
					0,
					62,
					8,
					76
				],
				dmg: 57,
				stagger: 90,
				push: 17,
				lift: 7,
				stop: 10
			}]
		},
		airSlash: {
			ticks: 20,
			air: true,
			swing: [3],
			hits: [{
				from: 4,
				to: 10,
				box: [
					0,
					74,
					-10,
					84
				],
				dmg: 44,
				stagger: 60,
				push: 9,
				lift: 6,
				stop: 5
			}]
		},
		dashSlash: {
			ticks: 22,
			air: true,
			swing: [3],
			hits: [{
				from: 4,
				to: 12,
				box: [
					0,
					76,
					-10,
					84
				],
				dmg: 62,
				stagger: 90,
				push: 17,
				lift: 8,
				stop: 10
			}]
		},
		mach: {
			ticks: 36,
			mp: 100,
			sounds: [[6, "mach"]],
			drive: [{
				from: 6,
				to: 14,
				vx: 23
			}, {
				from: 15,
				to: 18,
				vx: 5
			}],
			shatters: [4, 18],
			hits: [{
				from: 6,
				to: 16,
				box: [
					0,
					88,
					24,
					84
				],
				z: 18,
				dmg: 62,
				stagger: 90,
				push: 18,
				lift: 7,
				stop: 11
			}]
		},
		tiger: {
			ticks: 60,
			mp: 80,
			air: true,
			swing: [3],
			invuln: [1, 5],
			leap: {
				at: 3,
				vy: 12.5,
				vx: 7.5,
				on: true
			},
			next: {
				move: "tiger2",
				from: 11,
				pays: true
			},
			hits: [{
				from: 3,
				to: 15,
				box: [
					-8,
					30,
					-4,
					98
				],
				z: 14,
				dmg: 43,
				stagger: 90,
				push: 4.5,
				lift: 13.5,
				stop: 6
			}]
		},
		tiger2: {
			ticks: 60,
			mp: 80,
			air: true,
			swing: [3],
			invuln: [1, 5],
			leap: {
				at: 3,
				vy: 12.5,
				vx: 5,
				on: true
			},
			hits: [{
				from: 3,
				to: 15,
				box: [
					-8,
					30,
					-4,
					98
				],
				z: 14,
				dmg: 43,
				stagger: 90,
				push: 6,
				lift: 12,
				stop: 8
			}]
		},
		heave: {
			ticks: 26,
			mp: 70,
			swing: [3],
			drive: [{
				from: 2,
				to: 6,
				vx: 3
			}],
			grab: {
				from: 4,
				to: 8,
				box: [
					0,
					40,
					0,
					90
				],
				z: 13,
				then: "heaveup"
			},
			hits: []
		},
		heaveup: {
			ticks: 30,
			carry: "lift",
			invuln: [0, 14],
			swing: [11],
			release: {
				at: 14,
				dmg: 37,
				vx: 1.5,
				vy: 16
			},
			cancel: [
				"DDA",
				"DFA",
				"DDJ",
				"DJA"
			].map((input) => ({
				input,
				from: 15,
				to: 30
			})),
			hits: []
		},
		takedown: {
			ticks: 30,
			mp: 90,
			swing: [3],
			drive: [{
				from: 3,
				to: 13,
				vx: 13
			}],
			grab: {
				from: 4,
				to: 14,
				box: [
					0,
					52,
					0,
					70
				],
				z: 16,
				then: "pound"
			},
			hits: []
		},
		pound: {
			ticks: 45,
			carry: "mount",
			invuln: [0, 8],
			swing: [
				8,
				14,
				20,
				26,
				34
			],
			pounds: {
				at: [
					9,
					15,
					21,
					27
				],
				dmg: 14
			},
			release: {
				at: 35,
				dmg: 30,
				vx: 4,
				vy: 5
			},
			hits: []
		},
		turn: {
			ticks: 42,
			mp: 90,
			swing: [16],
			charge: {
				at: 11,
				levels: [18, 40],
				jump: true,
				boost: 2,
				blast: 1.6
			},
			drive: [{
				from: 13,
				to: 19,
				vx: 11
			}],
			hits: [{
				from: 17,
				to: 22,
				box: [
					0,
					88,
					20,
					92
				],
				z: 20,
				dmg: 55,
				stagger: 90,
				push: 20,
				lift: 8,
				stop: 13
			}]
		},
		sway: {
			ticks: 48,
			mp: 80,
			invuln: [1, 17],
			swing: [
				15,
				19,
				23,
				27,
				32
			],
			drive: [{
				from: 1,
				to: 6,
				vx: -4
			}, {
				from: 13,
				to: 32,
				vx: 5
			}],
			hits: [...[
				16,
				20,
				24,
				28
			].map((from) => ({
				from,
				to: from + 2,
				box: [
					0,
					78,
					34,
					80
				],
				z: 20,
				dmg: 12,
				stagger: 11,
				push: 3,
				stop: 2
			})), {
				from: 33,
				to: 36,
				box: [
					0,
					84,
					24,
					84
				],
				z: 20,
				dmg: 33,
				stagger: 90,
				push: 16,
				lift: 8,
				stop: 9
			}]
		}
	},
	specials: {
		DFA: "mach",
		DDA: "tiger",
		DUA: "heave",
		DFJ: "takedown",
		DDJ: "turn",
		DJA: "sway"
	}
};
var jeth = {
	name: "Jeth",
	hp: 500,
	mp: 500,
	walk: 5.7,
	walkZ: 2.9,
	run: 10.2,
	runZ: 1.8,
	tall: 88,
	jumpV: 16.3,
	jumpVx: 9,
	jumpVz: 3.4,
	dashV: 11,
	dashVx: 17,
	armor: .9,
	moves: {
		slash1: {
			ticks: 14,
			swing: [2],
			next: {
				move: "slash2",
				from: 6
			},
			drive: [{
				from: 2,
				to: 4,
				vx: 3
			}],
			hits: [{
				from: 3,
				to: 6,
				box: [
					0,
					98,
					26,
					78
				],
				z: 17,
				dmg: 27,
				stagger: 20,
				push: 4,
				stop: 4
			}]
		},
		slash2: {
			ticks: 15,
			swing: [3],
			next: {
				move: "slash3",
				from: 7
			},
			drive: [{
				from: 2,
				to: 5,
				vx: 4
			}],
			hits: [{
				from: 4,
				to: 7,
				box: [
					0,
					92,
					30,
					96
				],
				z: 17,
				dmg: 30,
				stagger: 16,
				push: 2,
				stop: 4
			}]
		},
		slash3: {
			ticks: 27,
			swing: [5],
			drive: [{
				from: 3,
				to: 7,
				vx: 6
			}],
			hits: [{
				from: 7,
				to: 10,
				box: [
					0,
					92,
					0,
					112
				],
				z: 18,
				dmg: 48,
				stagger: 90,
				push: 12,
				lift: 9,
				stop: 10
			}]
		},
		runSlash: {
			ticks: 26,
			swing: [2],
			drive: [{
				from: 0,
				to: 11,
				vx: 11.5
			}],
			hits: [{
				from: 3,
				to: 12,
				box: [
					0,
					86,
					0,
					56
				],
				dmg: 46,
				stagger: 90,
				push: 8,
				lift: 12,
				stop: 8
			}]
		},
		airSlash: {
			ticks: 21,
			air: true,
			swing: [3],
			hits: [{
				from: 4,
				to: 10,
				box: [
					0,
					88,
					-14,
					92
				],
				dmg: 42,
				stagger: 50,
				push: 7,
				stop: 5
			}]
		},
		dashSlash: {
			ticks: 23,
			air: true,
			swing: [3],
			hits: [{
				from: 4,
				to: 12,
				box: [
					0,
					90,
					-14,
					92
				],
				dmg: 60,
				stagger: 90,
				push: 16,
				lift: 8,
				stop: 10
			}]
		},
		carrot: {
			ticks: 26,
			mp: 40,
			sounds: [[6, "pull"]],
			swing: [13],
			shots: [{
				at: 14,
				kind: "carrot",
				third: "bigcarrot",
				x: 44,
				y: 0
			}],
			hits: []
		},
		furrow: {
			ticks: 28,
			mp: 90,
			sounds: [[9, "dig"]],
			shots: [{
				at: 11,
				kind: "soil",
				x: 46,
				y: 0
			}],
			hits: [{
				from: 7,
				to: 10,
				box: [
					10,
					64,
					0,
					70
				],
				dmg: 14,
				stagger: 24,
				push: 2,
				stop: 3
			}]
		},
		scoop: {
			ticks: 32,
			mp: 70,
			swing: [6],
			invuln: [2, 7],
			drive: [{
				from: 4,
				to: 8,
				vx: 5
			}],
			hits: [{
				from: 7,
				to: 12,
				box: [
					-14,
					88,
					0,
					132
				],
				z: 19,
				dmg: 44,
				stagger: 90,
				push: 4,
				lift: 16,
				stop: 9
			}]
		},
		lariat: {
			ticks: 46,
			mp: 80,
			swing: [
				5,
				12,
				19,
				26,
				32
			],
			slips: [2, 38],
			steer: 4,
			hits: [{
				from: 6,
				to: 30,
				box: [
					-84,
					84,
					24,
					92
				],
				z: 24,
				dmg: 11,
				stagger: 12,
				push: 1,
				every: 7,
				stop: 2
			}, {
				from: 32,
				to: 36,
				box: [
					-86,
					88,
					20,
					92
				],
				z: 24,
				dmg: 30,
				stagger: 90,
				push: 15,
				lift: 9,
				stop: 10
			}]
		},
		friend: {
			ticks: 27,
			mp: 110,
			sounds: [[12, "whistle"]],
			shots: [{
				at: 14,
				kind: "bug",
				x: 36,
				y: 0
			}],
			hits: []
		}
	},
	specials: {
		DFA: "carrot",
		DFJ: "furrow",
		DUA: "scoop",
		DDA: "lariat",
		DDJ: "friend"
	}
};
var cragg = {
	name: "CraggHack",
	hp: 650,
	mp: 500,
	grit: 39,
	walk: 4.46,
	walkZ: 2.38,
	run: 8.36,
	runZ: 1.42,
	step: 9,
	tall: 94,
	jumpV: 15,
	jumpVx: 7.5,
	jumpVz: 2.9,
	dashV: 10,
	dashVx: 15,
	armor: .9,
	moves: {
		slash1: {
			ticks: 18,
			swing: [6],
			next: {
				move: "slash2",
				from: 10
			},
			drive: [{
				from: 4,
				to: 8,
				vx: 5
			}],
			hits: [{
				from: 7,
				to: 10,
				box: [
					0,
					80,
					34,
					88
				],
				dmg: 24,
				stagger: 22,
				push: 4,
				stun: 3,
				stop: 4
			}]
		},
		slash2: {
			ticks: 16,
			swing: [4],
			next: {
				move: "slash3",
				from: 7
			},
			drive: [{
				from: 3,
				to: 6,
				vx: 5
			}],
			hits: [{
				from: 5,
				to: 8,
				box: [
					0,
					82,
					34,
					88
				],
				dmg: 27,
				stagger: 16,
				push: 3,
				stun: 7,
				stop: 4
			}]
		},
		slash3: {
			ticks: 21,
			swing: [9],
			drive: [{
				from: 6,
				to: 11,
				vx: 5
			}],
			hits: [{
				from: 11,
				to: 14,
				box: [
					0,
					84,
					0,
					120
				],
				z: 20,
				dmg: 49,
				stagger: 90,
				push: 5,
				lift: 13,
				stop: 7
			}]
		},
		runSlash: {
			ticks: 30,
			swing: [4],
			drive: [{
				from: 0,
				to: 11,
				vx: 11
			}],
			hits: [{
				from: 5,
				to: 12,
				box: [
					0,
					92,
					20,
					84
				],
				dmg: 54,
				stagger: 90,
				push: 17,
				lift: 8,
				stop: 11
			}]
		},
		airSlash: {
			ticks: 30,
			air: true,
			swing: [3],
			hits: [{
				from: 4,
				to: 24,
				box: [
					-34,
					50,
					-10,
					60
				],
				z: 20,
				dmg: 46,
				stagger: 90,
				push: 8,
				lift: 7,
				stop: 8
			}]
		},
		dashSlash: {
			ticks: 32,
			air: true,
			swing: [3],
			hits: [{
				from: 4,
				to: 26,
				box: [
					-34,
					52,
					-10,
					60
				],
				z: 20,
				dmg: 62,
				stagger: 90,
				push: 16,
				lift: 8,
				stop: 11
			}]
		},
		stomp: {
			ticks: 32,
			mp: 70,
			swing: [9],
			shots: [{
				at: 13,
				kind: "tremor",
				x: 8,
				y: 0
			}],
			hits: []
		},
		hornup: {
			ticks: 21,
			mp: 70,
			swing: [11],
			invuln: [6, 13],
			drive: [{
				from: 8,
				to: 13,
				vx: 6
			}],
			hits: [{
				from: 12,
				to: 16,
				box: [
					-10,
					84,
					0,
					142
				],
				z: 20,
				dmg: 41,
				stagger: 90,
				push: 4,
				lift: 17,
				stop: 6
			}]
		},
		ram: {
			ticks: 40,
			mp: 90,
			swing: [8],
			drive: [{
				from: 8,
				to: 13,
				vx: 13
			}],
			hits: [{
				from: 9,
				to: 16,
				box: [
					0,
					92,
					10,
					90
				],
				z: 20,
				dmg: 60,
				stagger: 90,
				push: 23,
				lift: 8,
				stop: 13
			}]
		},
		skygrab: {
			ticks: 32,
			most: 2,
			mp: 110,
			swing: [4],
			drive: [{
				from: 3,
				to: 9,
				vx: 7
			}],
			grab: {
				from: 5,
				to: 11,
				box: [
					0,
					60,
					0,
					95
				],
				z: 17,
				then: "skydrop"
			},
			hits: []
		},
		skydrop: {
			ticks: 90,
			air: true,
			carry: "hug",
			leap: {
				at: 7,
				vy: 20,
				vx: 4
			},
			invuln: [0, 70],
			slam: {
				dmg: 80,
				vy: 9
			},
			hits: []
		},
		pillar: {
			ticks: 30,
			mp: 80,
			sounds: [[5, "dig"]],
			raises: {
				at: 11,
				x: 135
			},
			hits: []
		},
		shield: {
			ticks: 26,
			mp: 70,
			sounds: [[4, "dig"]],
			shields: {
				at: 9,
				ticks: 150,
				shots: 4
			},
			hits: [{
				from: 9,
				to: 12,
				box: [
					0,
					72,
					0,
					90
				],
				dmg: 14,
				stagger: 30,
				push: 9,
				stop: 4
			}]
		},
		shed: {
			ticks: 40,
			needs: .5,
			invuln: [0, 40],
			sounds: [[2, "roar"]],
			shots: [{
				at: 23,
				kind: "plates",
				x: 0,
				y: 0
			}],
			becomes: {
				at: 24,
				char: "craggex",
				move: "awake"
			},
			hits: []
		}
	},
	specials: {
		DFA: "ram",
		DDA: "stomp",
		DUA: "hornup",
		DUJ: "skygrab",
		DDJ: "pillar",
		DFJ: "shield",
		DJA: "shed"
	}
};
var craggex = {
	name: "Cragg EX",
	form: "cragg",
	hp: 650,
	mp: 500,
	walk: 6.5,
	walkZ: 3.3,
	run: 12.5,
	runZ: 2.1,
	step: 13,
	tall: 84,
	jumpV: 17,
	jumpVx: 10,
	jumpVz: 3.7,
	dashV: 11,
	dashVx: 19,
	armor: 1.04,
	moves: {
		awake: {
			ticks: 30,
			invuln: [0, 26],
			sounds: [[3, "roar"]],
			hits: []
		},
		slash1: {
			ticks: 11,
			swing: [2],
			next: {
				move: "slash2",
				from: 5
			},
			drive: [{
				from: 1,
				to: 3,
				vx: 5
			}],
			hits: [{
				from: 3,
				to: 5,
				box: [
					0,
					76,
					34,
					80
				],
				dmg: 29,
				stagger: 16,
				push: 3,
				stop: 3
			}]
		},
		slash2: {
			ticks: 12,
			swing: [2],
			next: {
				move: "slash3",
				from: 6
			},
			drive: [{
				from: 1,
				to: 4,
				vx: 5
			}],
			hits: [{
				from: 3,
				to: 6,
				box: [
					0,
					80,
					34,
					80
				],
				dmg: 31,
				stagger: 13,
				push: 3,
				stop: 3
			}]
		},
		slash3: {
			ticks: 15,
			swing: [2],
			next: {
				move: "slash4",
				from: 8
			},
			drive: [{
				from: 2,
				to: 5,
				vx: 5
			}],
			hits: [{
				from: 4,
				to: 7,
				box: [
					0,
					76,
					30,
					86
				],
				dmg: 34,
				stagger: 12,
				push: 3,
				stop: 4
			}]
		},
		slash4: {
			ticks: 25,
			swing: [5],
			drive: [{
				from: 4,
				to: 8,
				vx: 6
			}],
			hits: [{
				from: 6,
				to: 10,
				box: [
					0,
					72,
					20,
					92
				],
				dmg: 58,
				stagger: 90,
				push: 15,
				lift: 8,
				stop: 11
			}]
		},
		runSlash: {
			ticks: 25,
			swing: [3],
			drive: [{
				from: 0,
				to: 10,
				vx: 14
			}],
			hits: [{
				from: 4,
				to: 11,
				box: [
					0,
					84,
					20,
					84
				],
				dmg: 65,
				stagger: 90,
				push: 18,
				lift: 8,
				stop: 10
			}]
		},
		airSlash: {
			ticks: 20,
			air: true,
			swing: [3],
			hits: [{
				from: 3,
				to: 11,
				box: [
					-8,
					72,
					-14,
					80
				],
				dmg: 50,
				stagger: 60,
				push: 8,
				lift: 6,
				stop: 5
			}]
		},
		dashSlash: {
			ticks: 22,
			air: true,
			swing: [3],
			hits: [{
				from: 3,
				to: 13,
				box: [
					-8,
					76,
					-14,
					80
				],
				dmg: 72,
				stagger: 90,
				push: 17,
				lift: 8,
				stop: 10
			}]
		},
		rush: {
			ticks: 36,
			mp: 80,
			swing: [
				4,
				10,
				16
			],
			drive: [{
				from: 3,
				to: 18,
				vx: 15
			}],
			hits: [{
				from: 4,
				to: 15,
				box: [
					0,
					80,
					10,
					86
				],
				z: 20,
				dmg: 16,
				stagger: 14,
				push: 13,
				every: 4,
				stop: 2
			}, {
				from: 17,
				to: 21,
				box: [
					0,
					92,
					10,
					86
				],
				z: 20,
				dmg: 45,
				stagger: 90,
				push: 20,
				lift: 8,
				stop: 11
			}]
		},
		fault: {
			ticks: 32,
			mp: 80,
			swing: [7],
			shots: [...[
				0,
				1,
				2,
				3,
				4,
				5
			].map((i) => ({
				at: 11 + i * 3,
				kind: "spike",
				x: 52 + i * 30,
				y: 0
			})), {
				at: 29,
				kind: "spikeup",
				x: 236,
				y: 0
			}],
			hits: []
		},
		landslide: {
			ticks: 40,
			mp: 80,
			air: true,
			next: {
				move: "leggrab",
				from: 10
			},
			swing: [5],
			invuln: [2, 9],
			leap: {
				at: 6,
				vy: 14.5,
				vx: 4
			},
			hits: [{
				from: 5,
				to: 9,
				box: [
					-8,
					74,
					-6,
					124
				],
				z: 20,
				dmg: 45,
				stagger: 90,
				push: 4,
				lift: 16,
				stop: 7
			}, {
				from: 12,
				to: 16,
				box: [
					-10,
					78,
					-6,
					124
				],
				z: 20,
				dmg: 30,
				stagger: 90,
				push: 6,
				lift: 9,
				stop: 5
			}]
		},
		leggrab: {
			ticks: 40,
			air: true,
			most: 1,
			swing: [1],
			grab: {
				from: 1,
				to: 9,
				box: [
					-24,
					74,
					-40,
					120
				],
				z: 20,
				then: "legslam"
			},
			hits: []
		},
		legslam: {
			ticks: 60,
			air: true,
			carry: "leg",
			invuln: [0, 30],
			swing: [6],
			leap: {
				at: 1,
				vy: 7,
				vx: 2,
				on: true
			},
			plunge: {
				at: 11,
				vy: -19,
				vx: 3
			},
			slam: {
				dmg: 56,
				vy: 9
			},
			hits: []
		},
		meteor: {
			ticks: 60,
			mp: 90,
			air: true,
			swing: [12],
			leap: {
				at: 3,
				vy: 16,
				vx: 7
			},
			plunge: {
				at: 13,
				vy: -17,
				vx: 11
			},
			lands: {
				at: 0,
				kind: "crater",
				x: 14,
				y: 0
			},
			hits: [{
				from: 13,
				to: 60,
				box: [
					0,
					58,
					-20,
					60
				],
				z: 18,
				dmg: 32,
				stagger: 90,
				push: 5,
				lift: 5,
				stop: 4
			}]
		},
		boulder: {
			ticks: 38,
			mp: 90,
			sounds: [[6, "dig"]],
			swing: [19],
			shots: [{
				at: 21,
				kind: "boulder",
				x: 34,
				y: 78
			}],
			hits: []
		},
		suplex: {
			ticks: 28,
			mp: 100,
			swing: [3],
			drive: [{
				from: 2,
				to: 8,
				vx: 7
			}],
			grab: {
				from: 4,
				to: 10,
				box: [
					0,
					56,
					0,
					90
				],
				z: 17,
				then: "suplexed"
			},
			hits: []
		},
		suplexed: {
			ticks: 40,
			carry: "over",
			invuln: [0, 22],
			swing: [9],
			sounds: [[18, "slam"]],
			release: {
				at: 18,
				dmg: 85,
				vx: 8,
				vy: 9,
				back: true
			},
			hits: []
		}
	},
	specials: {
		DFA: "rush",
		DDA: "fault",
		DUA: "landslide",
		DFJ: "meteor",
		DDJ: "boulder",
		DUJ: "suplex"
	}
};
var thug = {
	jumpV: 16,
	jumpVx: 7,
	jumpVz: 3,
	dashV: 10,
	dashVx: 14,
	armor: 1,
	specials: {},
	mp: 100,
	grunt: true
};
var evsfan = {
	...thug,
	name: "EVS Fanboy",
	hp: 100,
	walk: 3.6,
	walkZ: 2,
	run: 8.4,
	runZ: 1.4,
	moves: {
		slash1: {
			ticks: 18,
			swing: [4],
			next: {
				move: "slash2",
				from: 9
			},
			drive: [{
				from: 3,
				to: 5,
				vx: 3
			}],
			hits: [{
				from: 5,
				to: 7,
				box: [
					0,
					62,
					40,
					78
				],
				dmg: 10,
				stagger: 16,
				push: 3,
				stop: 3
			}]
		},
		slash2: {
			ticks: 20,
			swing: [5],
			next: {
				move: "slash3",
				from: 11
			},
			drive: [{
				from: 3,
				to: 6,
				vx: 4
			}],
			hits: [{
				from: 6,
				to: 8,
				box: [
					0,
					66,
					40,
					78
				],
				dmg: 12,
				stagger: 18,
				push: 4,
				stop: 4
			}]
		},
		slash3: {
			ticks: 36,
			swing: [13],
			drive: [{
				from: 10,
				to: 16,
				vx: 7
			}],
			hits: [{
				from: 14,
				to: 18,
				box: [
					0,
					74,
					34,
					82
				],
				dmg: 22,
				stagger: 90,
				push: 14,
				lift: 7,
				stop: 8
			}]
		},
		runSlash: {
			ticks: 32,
			swing: [7],
			drive: [{
				from: 0,
				to: 11,
				vx: 9
			}],
			hits: [{
				from: 8,
				to: 12,
				box: [
					0,
					74,
					34,
					82
				],
				dmg: 20,
				stagger: 90,
				push: 14,
				lift: 7,
				stop: 8
			}]
		},
		airSlash: {
			ticks: 22,
			air: true,
			swing: [5],
			hits: [{
				from: 6,
				to: 13,
				box: [
					0,
					70,
					0,
					70
				],
				dmg: 19,
				stagger: 50,
				push: 9,
				lift: 6,
				stop: 5
			}]
		},
		dashSlash: {
			ticks: 24,
			air: true,
			swing: [5],
			hits: [{
				from: 6,
				to: 14,
				box: [
					0,
					72,
					0,
					70
				],
				dmg: 24,
				stagger: 90,
				push: 13,
				lift: 7,
				stop: 7
			}]
		}
	}
};
var evshunt = {
	...thug,
	name: "EVS Hunter",
	hp: 85,
	walk: 3.8,
	walkZ: 2.2,
	run: 9,
	runZ: 1.4,
	far: {
		move: "shoot",
		gap: 70
	},
	range: [150, 270],
	moves: {
		shoot: {
			ticks: 46,
			shots: [{
				at: 28,
				kind: "arrow",
				x: 46,
				y: 0
			}],
			hits: []
		},
		slash1: {
			ticks: 26,
			swing: [6],
			drive: [{
				from: 5,
				to: 8,
				vx: 3
			}],
			hits: [{
				from: 8,
				to: 12,
				box: [
					0,
					74,
					36,
					80
				],
				dmg: 14,
				stagger: 40,
				push: 9,
				stop: 4
			}]
		},
		runSlash: {
			ticks: 26,
			swing: [5],
			drive: [{
				from: 0,
				to: 8,
				vx: 9
			}],
			hits: [{
				from: 7,
				to: 12,
				box: [
					0,
					76,
					30,
					80
				],
				dmg: 21,
				stagger: 90,
				push: 12,
				lift: 7,
				stop: 7
			}]
		},
		airSlash: {
			ticks: 20,
			air: true,
			swing: [3],
			hits: [{
				from: 4,
				to: 12,
				box: [
					0,
					74,
					0,
					70
				],
				dmg: 18,
				stagger: 50,
				push: 9,
				lift: 6,
				stop: 5
			}]
		},
		dashSlash: {
			ticks: 22,
			air: true,
			swing: [3],
			hits: [{
				from: 4,
				to: 13,
				box: [
					0,
					74,
					0,
					70
				],
				dmg: 21,
				stagger: 90,
				push: 12,
				lift: 7,
				stop: 7
			}]
		}
	}
};
var ironhide = {
	...thug,
	name: "Ironhide",
	boss: true,
	hp: 860,
	mp: 300,
	walk: 3.5,
	walkZ: 2.2,
	run: 8.6,
	runZ: 1.5,
	tall: 90,
	armor: .82,
	moves: {
		slash1: {
			ticks: 24,
			swing: [5],
			next: {
				move: "slash2",
				from: 11
			},
			drive: [{
				from: 3,
				to: 8,
				vx: 5
			}],
			hits: [{
				from: 6,
				to: 9,
				box: [
					-10,
					84,
					20,
					90
				],
				z: 20,
				dmg: 23,
				stagger: 26,
				push: 3,
				stop: 6
			}]
		},
		slash2: {
			ticks: 26,
			swing: [4],
			next: {
				move: "slash3",
				from: 10
			},
			drive: [{
				from: 2,
				to: 8,
				vx: 8
			}],
			hits: [{
				from: 5,
				to: 9,
				box: [
					0,
					62,
					14,
					84
				],
				z: 19,
				dmg: 22,
				stagger: 28,
				push: 2,
				stun: 5,
				stop: 7
			}]
		},
		slash3: {
			ticks: 36,
			swing: [7],
			sounds: [[9, "slam"]],
			drive: [{
				from: 4,
				to: 8,
				vx: 6
			}],
			hits: [{
				from: 8,
				to: 13,
				box: [
					0,
					84,
					0,
					120
				],
				z: 20,
				dmg: 42,
				stagger: 90,
				push: 15,
				lift: 9,
				stop: 13
			}]
		},
		follow: {
			ticks: 60,
			air: true,
			leap: {
				at: 1,
				vy: 14,
				vx: 3
			},
			next: {
				move: "air1",
				from: 4
			},
			hits: []
		},
		air1: {
			ticks: 30,
			air: true,
			swing: [3],
			hits: [{
				from: 5,
				to: 11,
				box: [
					-6,
					76,
					-30,
					104
				],
				z: 22,
				dmg: 36,
				stagger: 90,
				push: 5,
				lift: 1,
				spike: 17,
				stop: 12
			}]
		},
		runSlash: {
			ticks: 38,
			swing: [9],
			drive: [{
				from: 0,
				to: 16,
				vx: 12
			}],
			hits: [{
				from: 5,
				to: 17,
				box: [
					-28,
					84,
					40,
					90
				],
				z: 16,
				dmg: 34,
				stagger: 90,
				push: 16,
				lift: 7,
				stop: 9
			}]
		},
		airSlash: {
			ticks: 24,
			air: true,
			swing: [5],
			hits: [{
				from: 6,
				to: 14,
				box: [
					0,
					76,
					-10,
					80
				],
				dmg: 31,
				stagger: 90,
				push: 11,
				lift: 7,
				stop: 7
			}]
		},
		dashSlash: {
			ticks: 24,
			air: true,
			swing: [5],
			hits: [{
				from: 6,
				to: 14,
				box: [
					0,
					76,
					-10,
					80
				],
				dmg: 34,
				stagger: 90,
				push: 13,
				lift: 7,
				stop: 7
			}]
		},
		waves: {
			ticks: 56,
			mp: 70,
			swing: [27],
			sounds: [[10, "draw"]],
			shots: [{
				at: 30,
				kind: "edge",
				x: 70,
				y: 0,
				vz: -2.7
			}, {
				at: 30,
				kind: "edge",
				x: 70,
				y: 0,
				vz: 2.7
			}],
			hits: [{
				from: 28,
				to: 32,
				box: [
					0,
					66,
					0,
					120
				],
				z: 20,
				dmg: 37,
				stagger: 90,
				push: 13,
				lift: 8,
				stop: 9
			}]
		},
		rise: {
			ticks: 34,
			mp: 50,
			swing: [8],
			once: {
				push: 13,
				lift: 7
			},
			chase: {
				move: "follow",
				from: 13,
				jump: true
			},
			drive: [{
				from: 5,
				to: 9,
				vx: 5
			}],
			hits: [{
				from: 9,
				to: 14,
				box: [
					-10,
					72,
					0,
					160
				],
				z: 20,
				dmg: 34,
				stagger: 90,
				push: 2.6,
				lift: 17,
				stop: 10
			}]
		},
		charge: {
			ticks: 48,
			mp: 60,
			swing: [17],
			drive: [{
				from: 16,
				to: 26,
				vx: 17
			}],
			hits: [{
				from: 17,
				to: 27,
				box: [
					0,
					84,
					40,
					90
				],
				z: 18,
				dmg: 39,
				stagger: 90,
				push: 18,
				lift: 8,
				stop: 11
			}]
		},
		roar: {
			ticks: 44,
			mp: 90,
			invuln: [0, 22],
			shots: [{
				at: 18,
				kind: "roar",
				x: 0,
				y: 0
			}],
			hits: []
		}
	},
	specials: {
		DFA: "waves",
		DUA: "rise",
		DFJ: "charge",
		DDA: "roar"
	}
};
var chief = {
	...thug,
	boss: true
};
var lunges = (k) => ({
	runSlash: {
		ticks: 30,
		swing: [5],
		drive: [{
			from: 0,
			to: 12,
			vx: 12
		}],
		hits: [{
			from: 4,
			to: 13,
			box: [
				-24,
				77,
				26,
				96
			],
			z: 17,
			dmg: 31 * k,
			stagger: 90,
			push: 16,
			lift: 7,
			stop: 9
		}]
	},
	airSlash: {
		ticks: 24,
		air: true,
		swing: [3],
		hits: [{
			from: 4,
			to: 13,
			box: [
				0,
				60,
				-6,
				74
			],
			dmg: 27 * k,
			stagger: 90,
			push: 11,
			lift: 7,
			stop: 7
		}]
	},
	dashSlash: {
		ticks: 24,
		air: true,
		swing: [3],
		hits: [{
			from: 4,
			to: 14,
			box: [
				0,
				60,
				-6,
				74
			],
			dmg: 31 * k,
			stagger: 90,
			push: 14,
			lift: 7,
			stop: 7
		}]
	},
	follow: {
		ticks: 60,
		air: true,
		leap: {
			at: 1,
			vy: 15,
			vx: 3
		},
		next: {
			move: "air1",
			from: 4
		},
		hits: []
	},
	air1: {
		ticks: 22,
		air: true,
		swing: [1],
		next: {
			move: "air2",
			from: 7
		},
		hits: [{
			from: 3,
			to: 8,
			box: [
				-10,
				60,
				-28,
				100
			],
			z: 22,
			dmg: 19 * k,
			stagger: 90,
			push: 3,
			lift: 9,
			stop: 5,
			float: 7.5
		}]
	},
	air2: {
		ticks: 32,
		air: true,
		swing: [3],
		hits: [{
			from: 5,
			to: 11,
			box: [
				-10,
				52,
				-36,
				96
			],
			z: 22,
			dmg: 30 * k,
			stagger: 90,
			push: 7,
			lift: 1,
			spike: 15,
			stop: 10
		}]
	}
});
var urrbot = {
	...chief,
	walk: 4,
	walkZ: 2.4,
	run: 9.4,
	runZ: 1.7,
	name: "Urrbot",
	hp: 760,
	mp: 340,
	moves: {
		...lunges(.95),
		slash1: {
			ticks: 16,
			swing: [2],
			next: {
				move: "slash2",
				from: 7
			},
			drive: [{
				from: 1,
				to: 5,
				vx: 4
			}],
			hits: [{
				from: 4,
				to: 6,
				box: [
					0,
					50,
					34,
					86
				],
				z: 17,
				dmg: 15,
				stagger: 18,
				push: 3,
				stop: 4
			}]
		},
		slash2: {
			ticks: 20,
			swing: [3],
			next: {
				move: "slash3",
				from: 9
			},
			drive: [{
				from: 2,
				to: 6,
				vx: 5
			}],
			hits: [{
				from: 5,
				to: 8,
				box: [
					0,
					80,
					0,
					44
				],
				z: 18,
				dmg: 17,
				stagger: 24,
				push: 2,
				stop: 5
			}]
		},
		slash3: {
			ticks: 28,
			swing: [5],
			drive: [{
				from: 4,
				to: 8,
				vx: 6
			}],
			shots: [{
				at: 7,
				kind: "frostpuff",
				x: 62,
				y: 0
			}],
			hits: [{
				from: 7,
				to: 11,
				box: [
					0,
					66,
					24,
					92
				],
				z: 19,
				dmg: 28,
				stagger: 90,
				push: 12,
				lift: 7,
				chill: 60,
				stop: 10
			}]
		},
		ball: {
			ticks: 34,
			mp: 50,
			sounds: [[6, "draw"]],
			swing: [13],
			shots: [{
				at: 14,
				kind: "iceball",
				x: 44,
				y: 0
			}],
			hits: []
		},
		icicles: {
			ticks: 48,
			mp: 90,
			sounds: [[5, "draw"]],
			swing: [16],
			hits: [{
				from: 17,
				to: 20,
				box: [
					0,
					48,
					0,
					70
				],
				z: 20,
				dmg: 26,
				stagger: 90,
				push: 4,
				lift: 10,
				stop: 5
			}],
			shots: [
				{
					at: 20,
					kind: "icicle",
					x: 74,
					y: 0
				},
				{
					at: 24,
					kind: "icicle",
					x: 126,
					y: 0
				},
				{
					at: 27,
					kind: "icicle",
					x: 178,
					y: 0
				},
				{
					at: 31,
					kind: "bigicicle",
					x: 244,
					y: 0
				}
			]
		},
		upper: {
			ticks: 20,
			mp: 50,
			swing: [3],
			once: {
				push: 13,
				lift: 7
			},
			chase: {
				move: "follow",
				from: 8,
				jump: true
			},
			drive: [{
				from: 2,
				to: 6,
				vx: 6
			}],
			hits: [{
				from: 5,
				to: 10,
				box: [
					-6,
					40,
					10,
					144
				],
				z: 19,
				dmg: 31,
				stagger: 90,
				push: 2.6,
				lift: 17,
				stop: 8
			}]
		}
	},
	specials: {
		DFA: "ball",
		DFJ: "icicles",
		DUA: "upper"
	}
};
var dss = {
	...chief,
	walk: 4.8,
	walkZ: 2.7,
	run: 10.8,
	runZ: 1.9,
	name: "DSS",
	hp: 760,
	mp: 340,
	moves: {
		...lunges(1.05),
		slash1: {
			ticks: 16,
			swing: [2],
			next: {
				move: "slash2",
				from: 7
			},
			drive: [{
				from: 1,
				to: 5,
				vx: 6
			}],
			hits: [{
				from: 4,
				to: 7,
				box: [
					0,
					50,
					24,
					80
				],
				z: 17,
				dmg: 17,
				stagger: 19,
				push: 2,
				stop: 5
			}]
		},
		slash2: {
			ticks: 20,
			swing: [3],
			next: {
				move: "slash3",
				from: 9
			},
			drive: [{
				from: 2,
				to: 6,
				vx: 5
			}],
			hits: [{
				from: 5,
				to: 8,
				box: [
					0,
					74,
					40,
					112
				],
				z: 17,
				dmg: 20,
				stagger: 24,
				push: 3,
				stop: 6
			}]
		},
		slash3: {
			ticks: 30,
			swing: [5],
			drive: [{
				from: 4,
				to: 9,
				vx: 8
			}],
			hits: [{
				from: 8,
				to: 12,
				box: [
					0,
					75,
					24,
					86
				],
				z: 18,
				dmg: 38,
				stagger: 90,
				push: 19,
				lift: 8,
				stop: 12
			}]
		},
		ball: {
			ticks: 33,
			mp: 50,
			swing: [10],
			shots: [{
				at: 12,
				kind: "fireball",
				x: 48,
				y: 0
			}],
			hits: []
		},
		flip: {
			ticks: 44,
			mp: 70,
			air: true,
			invuln: [2, 7],
			swing: [4],
			leap: {
				at: 4,
				vy: 14,
				vx: 4
			},
			next: {
				move: "flip2",
				from: 13,
				pays: true
			},
			chase: {
				move: "follow",
				from: 10,
				jump: true
			},
			once: {
				push: 12,
				lift: 8
			},
			hits: [{
				from: 4,
				to: 12,
				box: [
					-10,
					56,
					-6,
					126
				],
				z: 20,
				dmg: 32,
				stagger: 90,
				push: 3,
				lift: 16,
				stop: 8
			}]
		},
		flip2: {
			ticks: 40,
			mp: 50,
			air: true,
			swing: [3],
			leap: {
				at: 3,
				vy: 12,
				vx: 7,
				on: true
			},
			hits: [{
				from: 3,
				to: 11,
				box: [
					-10,
					56,
					-20,
					120
				],
				z: 20,
				dmg: 34,
				stagger: 90,
				push: 13,
				lift: 9,
				stop: 9
			}]
		},
		kicks: {
			ticks: 46,
			mp: 90,
			swing: [
				4,
				9,
				14,
				25
			],
			drive: [{
				from: 3,
				to: 18,
				vx: 4
			}, {
				from: 24,
				to: 30,
				vx: 10
			}],
			hits: [{
				from: 5,
				to: 20,
				box: [
					0,
					72,
					10,
					100
				],
				z: 18,
				dmg: 15,
				stagger: 14,
				push: 2,
				every: 5,
				stop: 3
			}, {
				from: 28,
				to: 32,
				box: [
					0,
					58,
					26,
					90
				],
				z: 19,
				dmg: 42,
				stagger: 90,
				push: 18,
				lift: 8,
				stop: 12
			}]
		}
	},
	specials: {
		DFA: "ball",
		DUA: "flip",
		DDA: "kicks"
	}
};
var benniwr = {
	...chief,
	walk: 5.4,
	walkZ: 3,
	run: 11.8,
	runZ: 2,
	jumpV: 16.5,
	jumpVx: 8.6,
	dashVx: 16,
	name: "BenniWr",
	hp: 720,
	mp: 420,
	moves: {
		...lunges(.95),
		slash1: {
			ticks: 13,
			swing: [1],
			next: {
				move: "slash2",
				from: 5
			},
			drive: [{
				from: 0,
				to: 4,
				vx: 6
			}],
			hits: [{
				from: 3,
				to: 5,
				box: [
					0,
					62,
					36,
					86
				],
				z: 17,
				dmg: 11,
				stagger: 16,
				push: 2,
				stop: 3
			}]
		},
		slash2: {
			ticks: 14,
			swing: [1],
			next: {
				move: "slash3",
				from: 5
			},
			drive: [{
				from: 0,
				to: 4,
				vx: 6
			}],
			hits: [{
				from: 3,
				to: 5,
				box: [
					0,
					70,
					34,
					86
				],
				z: 17,
				dmg: 12,
				stagger: 18,
				push: 2,
				stop: 3
			}]
		},
		slash3: {
			ticks: 17,
			swing: [2],
			next: {
				move: "slash4",
				from: 7
			},
			drive: [{
				from: 1,
				to: 5,
				vx: 7
			}],
			hits: [{
				from: 4,
				to: 6,
				box: [
					0,
					52,
					36,
					92
				],
				z: 17,
				dmg: 15,
				stagger: 22,
				push: 2,
				stun: 3,
				stop: 5
			}]
		},
		slash4: {
			ticks: 27,
			swing: [4],
			drive: [{
				from: 3,
				to: 8,
				vx: 7
			}],
			hits: [{
				from: 6,
				to: 10,
				box: [
					0,
					76,
					36,
					108
				],
				z: 18,
				dmg: 28,
				stagger: 90,
				push: 14,
				lift: 9,
				stop: 9
			}]
		},
		ball: {
			ticks: 29,
			mp: 45,
			swing: [8],
			shots: [{
				at: 10,
				kind: "violet",
				x: 48,
				y: 0
			}],
			hits: []
		},
		palm: {
			ticks: 30,
			mp: 60,
			swing: [6],
			drive: [{
				from: 4,
				to: 14,
				vx: 19
			}],
			hits: [{
				from: 6,
				to: 15,
				box: [
					0,
					60,
					24,
					90
				],
				z: 18,
				dmg: 34,
				stagger: 90,
				push: 17,
				lift: 8,
				stop: 10
			}]
		},
		rush: {
			ticks: 48,
			mp: 100,
			swing: [
				3,
				7,
				11,
				15,
				19,
				30
			],
			drive: [{
				from: 2,
				to: 23,
				vx: 5
			}, {
				from: 29,
				to: 35,
				vx: 10
			}],
			hits: [{
				from: 4,
				to: 24,
				box: [
					0,
					62,
					24,
					88
				],
				z: 18,
				dmg: 10,
				stagger: 11,
				push: 2,
				every: 3,
				stop: 2
			}, {
				from: 32,
				to: 37,
				box: [
					0,
					66,
					20,
					92
				],
				z: 20,
				dmg: 40,
				stagger: 90,
				push: 19,
				lift: 9,
				stop: 13
			}]
		},
		dragon: {
			ticks: 44,
			mp: 80,
			air: true,
			invuln: [1, 7],
			swing: [4],
			leap: {
				at: 4,
				vy: 15,
				vx: 4
			},
			chase: {
				move: "follow",
				from: 9,
				jump: true
			},
			once: {
				push: 12,
				lift: 8
			},
			hits: [{
				from: 3,
				to: 12,
				box: [
					-10,
					38,
					-6,
					132
				],
				z: 20,
				dmg: 34,
				stagger: 90,
				push: 3,
				lift: 16,
				stop: 8
			}]
		},
		beam: {
			ticks: 66,
			mp: 250,
			sounds: [[6, "draw"], [15, "draw"]],
			shots: [{
				at: 28,
				kind: "ray",
				x: 0,
				y: 0
			}],
			hits: []
		}
	},
	specials: {
		DFA: "ball",
		DFJ: "palm",
		DDA: "rush",
		DUJ: "dragon",
		DUA: "beam"
	}
};
var rain = [
	17,
	21,
	24,
	28,
	31,
	35
].flatMap((at, i) => [
	-6,
	-3,
	0,
	3,
	6
].map((vz, k) => ({
	at,
	kind: "slug",
	x: 40,
	y: 0,
	vz: vz * (i % 2 ? .55 : 1),
	back: k % 2 === i % 2
})));
var eisomarto = {
	...chief,
	walk: 4.4,
	walkZ: 2.6,
	run: 10,
	runZ: 1.8,
	name: "Eisomarto",
	hp: 860,
	mp: 480,
	moves: {
		...lunges(1),
		slash1: {
			ticks: 16,
			swing: [2],
			next: {
				move: "slash2",
				from: 6
			},
			drive: [{
				from: 1,
				to: 5,
				vx: 4
			}],
			hits: [{
				from: 4,
				to: 6,
				box: [
					0,
					58,
					38,
					84
				],
				z: 16,
				dmg: 15,
				stagger: 18,
				push: 2,
				stop: 3
			}]
		},
		slash2: {
			ticks: 20,
			swing: [3],
			next: {
				move: "slash3",
				from: 9
			},
			drive: [{
				from: 2,
				to: 6,
				vx: 6
			}],
			hits: [{
				from: 5,
				to: 8,
				box: [
					0,
					82,
					26,
					90
				],
				z: 19,
				dmg: 21,
				stagger: 26,
				push: 3,
				stop: 6
			}]
		},
		slash3: {
			ticks: 30,
			swing: [],
			drive: [{
				from: 2,
				to: 5,
				vx: 4
			}, {
				from: 8,
				to: 12,
				vx: -4
			}],
			shots: [{
				at: 8,
				kind: "slug",
				x: 64,
				y: 0
			}],
			hits: [{
				from: 7,
				to: 9,
				box: [
					0,
					58,
					34,
					84
				],
				z: 16,
				dmg: 26,
				stagger: 90,
				push: 18,
				lift: 7,
				stop: 9
			}]
		},
		bullets: {
			ticks: 34,
			mp: 50,
			shots: [
				9,
				14,
				19
			].map((at) => ({
				at,
				kind: "slug",
				x: 56,
				y: 0
			})),
			hits: []
		},
		storm: {
			ticks: 52,
			mp: 150,
			invuln: [0, 12],
			shots: rain,
			hits: []
		},
		blade: {
			ticks: 46,
			mp: 70,
			sounds: [[4, "draw"]],
			swing: [9, 22],
			drive: [{
				from: 7,
				to: 12,
				vx: 10
			}, {
				from: 20,
				to: 26,
				vx: 10
			}],
			hits: [{
				from: 10,
				to: 14,
				box: [
					0,
					78,
					20,
					90
				],
				z: 19,
				dmg: 26,
				stagger: 30,
				push: 3,
				stop: 6
			}, {
				from: 23,
				to: 28,
				box: [
					0,
					85,
					0,
					130
				],
				z: 20,
				dmg: 40,
				stagger: 90,
				push: 13,
				lift: 11,
				stop: 11
			}]
		},
		toss: {
			ticks: 31,
			mp: 60,
			swing: [10],
			shots: [
				-2.4,
				0,
				2.4
			].map((vz) => ({
				at: 12,
				kind: "knife",
				x: 46,
				y: 0,
				vz
			})),
			hits: []
		},
		rise: {
			ticks: 44,
			mp: 70,
			air: true,
			invuln: [2, 7],
			swing: [4, 10],
			leap: {
				at: 4,
				vy: 15,
				vx: 4
			},
			chase: {
				move: "follow",
				from: 12,
				jump: true
			},
			hits: [{
				from: 4,
				to: 13,
				box: [
					-30,
					60,
					-6,
					126
				],
				z: 22,
				dmg: 17,
				stagger: 90,
				push: 3,
				lift: 14,
				every: 5,
				stop: 5
			}]
		}
	},
	specials: {
		DFA: "bullets",
		DUJ: "storm",
		DDA: "blade",
		DFJ: "toss",
		DUA: "rise"
	}
};
var CHARACTERS = {
	darthnox,
	kries,
	mathilde,
	cod1eh,
	j4jc3,
	godschalk,
	sjo,
	jeth,
	briefkees: {
		name: "BriefKees",
		hp: 640,
		mp: 500,
		cash: 20,
		walk: 5.61,
		walkZ: 2.75,
		run: 9.59,
		runZ: 1.63,
		tall: 74,
		jumpV: 15.4,
		jumpVx: 8,
		jumpVz: 3,
		dashV: 10.5,
		dashVx: 16,
		armor: .9,
		moves: {
			slash1: {
				ticks: 14,
				swing: [2],
				next: {
					move: "slash2",
					from: 6
				},
				drive: [{
					from: 1,
					to: 4,
					vx: 4
				}],
				hits: [{
					from: 3,
					to: 6,
					box: [
						0,
						72,
						25,
						71
					],
					dmg: 25,
					stagger: 21,
					push: 4,
					stop: 4
				}]
			},
			slash2: {
				ticks: 17,
				swing: [3],
				next: {
					move: "slash3",
					from: 8
				},
				drive: [{
					from: 2,
					to: 5,
					vx: 5
				}],
				hits: [{
					from: 4,
					to: 7,
					box: [
						0,
						76,
						18,
						71
					],
					z: 18,
					dmg: 30,
					stagger: 16,
					push: 2,
					stop: 5
				}]
			},
			slash3: {
				ticks: 30,
				swing: [6],
				cash: 1,
				drive: [{
					from: 4,
					to: 9,
					vx: 6
				}],
				hits: [{
					from: 8,
					to: 12,
					box: [
						0,
						88,
						20,
						80
					],
					z: 18,
					dmg: 49,
					stagger: 90,
					push: 18,
					lift: 8,
					stop: 11
				}]
			},
			follow: {
				ticks: 60,
				air: true,
				leap: {
					at: 1,
					vy: 15,
					vx: 2.6
				},
				next: {
					move: "air1",
					from: 4
				},
				hits: []
			},
			air1: {
				ticks: 20,
				air: true,
				swing: [1],
				next: {
					move: "air2",
					from: 7
				},
				hits: [{
					from: 3,
					to: 7,
					box: [
						-13,
						74,
						-29,
						104
					],
					z: 22,
					dmg: 22,
					stagger: 90,
					push: 3,
					lift: 9,
					stop: 5,
					float: 7
				}]
			},
			air2: {
				ticks: 34,
				air: true,
				swing: [3],
				cash: 1,
				hits: [{
					from: 5,
					to: 11,
					box: [
						-13,
						76,
						-40,
						99
					],
					z: 22,
					dmg: 36,
					stagger: 90,
					push: 6,
					lift: 1,
					spike: 15,
					stop: 10
				}]
			},
			runSlash: {
				ticks: 28,
				swing: [3],
				cash: 1,
				drive: [{
					from: 0,
					to: 10,
					vx: 11
				}],
				hits: [{
					from: 4,
					to: 11,
					box: [
						0,
						77,
						13,
						71
					],
					dmg: 47,
					stagger: 90,
					push: 17,
					lift: 8,
					stop: 10
				}]
			},
			airSlash: {
				ticks: 26,
				air: true,
				swing: [3],
				hits: [{
					from: 5,
					to: 13,
					box: [
						-5,
						69,
						-13,
						72
					],
					z: 18,
					dmg: 38,
					stagger: 60,
					push: 7,
					stop: 6
				}]
			},
			dashSlash: {
				ticks: 28,
				air: true,
				swing: [3],
				cash: 1,
				hits: [{
					from: 5,
					to: 15,
					box: [
						-5,
						72,
						-13,
						72
					],
					z: 18,
					dmg: 52,
					stagger: 90,
					push: 15,
					lift: 8,
					stop: 10
				}]
			},
			throwcase: {
				ticks: 30,
				mp: 60,
				swing: [9],
				shots: [{
					at: 11,
					kind: "case",
					x: 36,
					y: 0
				}],
				hits: []
			},
			overhead: {
				ticks: 25,
				mp: 70,
				once: {
					push: 14,
					lift: 7
				},
				chase: {
					move: "follow",
					from: 13,
					jump: true
				},
				swing: [8],
				cash: 2,
				invuln: [4, 9],
				drive: [{
					from: 4,
					to: 8,
					vx: 4
				}],
				hits: [{
					from: 9,
					to: 14,
					box: [
						-5,
						71,
						0,
						109
					],
					z: 20,
					dmg: 52,
					stagger: 90,
					push: 2.8,
					lift: 18.5,
					behind: true,
					stop: 11
				}],
				turns: 20
			},
			sign: {
				ticks: 28,
				most: 1,
				mp: 90,
				swing: [4],
				drive: [{
					from: 3,
					to: 9,
					vx: 6
				}],
				grab: {
					from: 5,
					to: 11,
					box: [
						0,
						50,
						0,
						80
					],
					z: 17,
					then: "stamp"
				},
				hits: []
			},
			stamp: {
				ticks: 29,
				carry: "pin",
				cash: 3,
				invuln: [0, 16],
				swing: [11],
				sounds: [[15, "slam"]],
				pounds: {
					at: [15],
					dmg: 50
				},
				release: {
					at: 17,
					dmg: 13,
					vx: .7,
					vy: 18
				},
				cancel: [
					"DFA",
					"DUA",
					"DFJ",
					"DJA"
				].map((input) => ({
					input,
					from: 20,
					to: 29
				})),
				hits: []
			},
			takeover: {
				ticks: 46,
				mp: 130,
				slips: [3, 32],
				sounds: [[3, "roar"]],
				lane: 2.6,
				drive: [{
					from: 8,
					to: 30,
					vx: 12.5
				}],
				hits: [
					{
						from: 9,
						to: 15,
						box: [
							0,
							66,
							10,
							74
						],
						z: 20,
						dmg: 31,
						stagger: 90,
						push: 15,
						lift: 8,
						stop: 8
					},
					{
						from: 16,
						to: 23,
						box: [
							0,
							66,
							10,
							74
						],
						z: 20,
						dmg: 43,
						stagger: 90,
						push: 19,
						lift: 8,
						stop: 10
					},
					{
						from: 24,
						to: 31,
						box: [
							0,
							66,
							10,
							74
						],
						z: 20,
						dmg: 58,
						stagger: 90,
						push: 24,
						lift: 9,
						stop: 13
					}
				]
			},
			deadline: {
				ticks: 38,
				mp: 100,
				charge: {
					at: 10,
					levels: [16, 38],
					jump: true
				},
				swing: [13],
				shots: [{
					at: 17,
					kind: "crash",
					x: 42,
					y: 0,
					levels: true
				}],
				hits: []
			},
			bonus: {
				ticks: 40,
				mp: 60,
				cashout: {
					at: 16,
					base: 20,
					each: 9
				},
				hits: []
			},
			fired: {
				ticks: 38,
				mp: 80,
				cash: 2,
				sounds: [[11, "roar"]],
				shatters: [11, 18],
				hits: [{
					from: 12,
					to: 17,
					box: [
						0,
						94,
						5,
						87
					],
					z: 28,
					dmg: 22,
					stagger: 90,
					push: 21,
					lift: 7,
					stop: 8
				}]
			}
		},
		specials: {
			DFA: "throwcase",
			DUA: "overhead",
			DDA: "sign",
			DFJ: "takeover",
			DUJ: "deadline",
			DDJ: "bonus",
			DJA: "fired"
		}
	},
	iamkaos: {
		name: "IamKaos",
		styles: [
			"Fire",
			"Ice",
			"Lightning"
		],
		hp: 470,
		mp: 500,
		walk: 5,
		walkZ: 2.7,
		run: 9.4,
		runZ: 1.7,
		step: 5.6,
		tall: 80,
		range: [130, 205],
		eager: .2,
		jumpV: 15.6,
		jumpVx: 7.4,
		jumpVz: 3,
		dashV: 10,
		dashVx: 14,
		armor: 1,
		moves: {
			slash1: {
				ticks: 24,
				swing: [8],
				shots: [{
					at: 10,
					kind: "kblast",
					x: 46,
					y: 0,
					styled: true
				}],
				hits: []
			},
			runSlash: {
				ticks: 30,
				swing: [5],
				drive: [{
					from: 0,
					to: 9,
					vx: 9
				}],
				hits: [{
					from: 7,
					to: 12,
					box: [
						0,
						96,
						28,
						78
					],
					dmg: 34,
					stagger: 90,
					push: 18,
					lift: 7,
					stop: 8
				}]
			},
			airSlash: {
				ticks: 22,
				air: true,
				swing: [4],
				shots: [{
					at: 6,
					kind: "kdrop",
					x: 34,
					y: 26,
					styled: true
				}],
				hits: []
			},
			dashSlash: {
				ticks: 22,
				air: true,
				swing: [4],
				shots: [{
					at: 6,
					kind: "kdrop",
					x: 38,
					y: 26,
					styled: true
				}],
				hits: []
			},
			ball: {
				ticks: 36,
				mp: 110,
				swing: [12],
				shots: [{
					at: 14,
					kind: "kball",
					x: 60,
					y: 0,
					styled: true
				}],
				hits: []
			},
			totem: {
				ticks: 40,
				mp: 190,
				sounds: [[15, "slam"]],
				shots: [{
					at: 16,
					kind: "ktotem",
					x: 52,
					y: 0,
					styled: true
				}, {
					at: 16,
					kind: "kroot",
					x: 52,
					y: 0
				}],
				hits: []
			},
			disc: {
				ticks: 38,
				mp: 250,
				swing: [14],
				shots: [{
					at: 16,
					kind: "kdisc",
					x: 44,
					y: 0,
					styled: true
				}],
				hits: []
			},
			bubble: {
				ticks: 34,
				mp: 200,
				bubble: {
					at: 13,
					ticks: 190
				},
				hits: []
			},
			warp: {
				ticks: 26,
				mp: 130,
				invuln: [3, 15],
				warp: {
					at: 9,
					far: 700,
					alone: 190
				},
				hits: []
			},
			turnover: {
				ticks: 16,
				mp: 10,
				switches: 6,
				hits: []
			}
		},
		specials: {
			DFA: "ball",
			DDA: "totem",
			DUA: "disc",
			DDJ: "bubble",
			DUJ: "warp",
			DJA: "turnover"
		}
	},
	cragg,
	craggex,
	evsfan,
	evshunt,
	ironhide,
	urrbot,
	dss,
	benniwr,
	eisomarto,
	keenban: {
		...thug,
		name: "KeeN Bandit",
		hp: 122,
		walk: 4.3,
		walkZ: 2.4,
		run: 9.8,
		runZ: 1.6,
		moves: {
			slash1: {
				ticks: 16,
				swing: [3],
				next: {
					move: "slash2",
					from: 8
				},
				drive: [{
					from: 2,
					to: 5,
					vx: 4
				}],
				hits: [{
					from: 4,
					to: 7,
					box: [
						0,
						66,
						40,
						80
					],
					dmg: 12,
					stagger: 17,
					push: 3,
					stop: 3
				}]
			},
			slash2: {
				ticks: 19,
				swing: [3],
				next: {
					move: "slash3",
					from: 9
				},
				drive: [{
					from: 2,
					to: 6,
					vx: 5
				}],
				hits: [{
					from: 4,
					to: 8,
					box: [
						0,
						70,
						40,
						80
					],
					dmg: 13,
					stagger: 19,
					push: 4,
					stop: 4
				}]
			},
			slash3: {
				ticks: 34,
				swing: [8],
				drive: [{
					from: 6,
					to: 11,
					vx: 6
				}],
				hits: [{
					from: 10,
					to: 14,
					box: [
						0,
						80,
						40,
						96
					],
					z: 17,
					dmg: 22,
					stagger: 90,
					push: 15,
					lift: 8,
					stop: 9
				}]
			},
			runSlash: {
				ticks: 30,
				swing: [5],
				drive: [{
					from: 0,
					to: 13,
					vx: 11
				}],
				hits: [{
					from: 6,
					to: 14,
					box: [
						0,
						70,
						24,
						76
					],
					dmg: 21,
					stagger: 90,
					push: 15,
					lift: 7,
					stop: 8
				}]
			},
			airSlash: {
				ticks: 22,
				air: true,
				swing: [4],
				hits: [{
					from: 5,
					to: 13,
					box: [
						0,
						76,
						0,
						76
					],
					dmg: 18,
					stagger: 50,
					push: 10,
					lift: 6,
					stop: 5
				}]
			},
			dashSlash: {
				ticks: 24,
				air: true,
				swing: [4],
				hits: [{
					from: 5,
					to: 14,
					box: [
						0,
						76,
						0,
						76
					],
					dmg: 22,
					stagger: 90,
					push: 13,
					lift: 7,
					stop: 7
				}]
			},
			elbow: {
				ticks: 38,
				mp: 30,
				swing: [12],
				drive: [{
					from: 12,
					to: 23,
					vx: 16
				}],
				hits: [{
					from: 13,
					to: 24,
					box: [
						0,
						70,
						20,
						78
					],
					z: 17,
					dmg: 26,
					stagger: 90,
					push: 17,
					lift: 8,
					stop: 9
				}]
			}
		},
		specials: { DFA: "elbow" }
	},
	keenhunt: {
		...thug,
		name: "KeeN Hunter",
		hp: 104,
		walk: 4.4,
		walkZ: 2.5,
		run: 10,
		runZ: 1.6,
		far: {
			move: "shoot",
			gap: 70
		},
		range: [150, 280],
		moves: {
			shoot: {
				ticks: 38,
				shots: [{
					at: 22,
					kind: "gilt",
					x: 46,
					y: 8
				}],
				hits: []
			},
			slash1: {
				ticks: 24,
				swing: [5],
				drive: [{
					from: 4,
					to: 7,
					vx: 4
				}],
				hits: [{
					from: 7,
					to: 11,
					box: [
						0,
						78,
						36,
						84
					],
					dmg: 15,
					stagger: 42,
					push: 10,
					stop: 4
				}]
			},
			runSlash: {
				ticks: 25,
				swing: [4],
				drive: [{
					from: 0,
					to: 8,
					vx: 10
				}],
				hits: [{
					from: 6,
					to: 11,
					box: [
						0,
						80,
						30,
						84
					],
					dmg: 21,
					stagger: 90,
					push: 13,
					lift: 7,
					stop: 7
				}]
			},
			airSlash: {
				ticks: 20,
				air: true,
				swing: [3],
				hits: [{
					from: 4,
					to: 12,
					box: [
						0,
						78,
						0,
						74
					],
					dmg: 17,
					stagger: 50,
					push: 9,
					lift: 6,
					stop: 5
				}]
			},
			dashSlash: {
				ticks: 22,
				air: true,
				swing: [3],
				hits: [{
					from: 4,
					to: 13,
					box: [
						0,
						78,
						0,
						74
					],
					dmg: 21,
					stagger: 90,
					push: 12,
					lift: 7,
					stop: 7
				}]
			},
			volley: {
				ticks: 50,
				mp: 60,
				sounds: [[8, "draw"]],
				shots: [
					-2.4,
					0,
					2.4
				].map((vz) => ({
					at: 30,
					kind: "gilt",
					x: 46,
					y: -4,
					vz
				})),
				hits: []
			}
		},
		specials: { DFJ: "volley" }
	},
	keenthai: {
		...thug,
		name: "KeeN Kickboxer",
		hp: 145,
		mp: 150,
		walk: 4.6,
		walkZ: 2.6,
		run: 10.2,
		runZ: 1.7,
		tall: 80,
		moves: {
			slash1: {
				ticks: 14,
				swing: [3],
				next: {
					move: "slash2",
					from: 7
				},
				drive: [{
					from: 2,
					to: 5,
					vx: 4
				}],
				hits: [{
					from: 4,
					to: 6,
					box: [
						0,
						68,
						42,
						82
					],
					dmg: 11,
					stagger: 17,
					push: 3,
					stop: 3
				}]
			},
			slash2: {
				ticks: 18,
				swing: [2],
				next: {
					move: "slash3",
					from: 8
				},
				drive: [{
					from: 2,
					to: 6,
					vx: 5
				}],
				hits: [{
					from: 3,
					to: 7,
					box: [
						0,
						72,
						42,
						82
					],
					dmg: 14,
					stagger: 20,
					push: 4,
					stop: 4
				}]
			},
			slash3: {
				ticks: 32,
				swing: [6],
				drive: [{
					from: 5,
					to: 9,
					vx: 5
				}],
				hits: [{
					from: 8,
					to: 13,
					box: [
						0,
						84,
						36,
						104
					],
					z: 17,
					dmg: 26,
					stagger: 90,
					push: 15,
					lift: 9,
					stop: 10
				}]
			},
			runSlash: {
				ticks: 38,
				air: true,
				swing: [4],
				leap: {
					at: 3,
					vy: 10,
					vx: 11
				},
				hits: [{
					from: 6,
					to: 18,
					box: [
						0,
						82,
						4,
						76
					],
					z: 17,
					dmg: 25,
					stagger: 90,
					push: 15,
					lift: 7,
					stop: 8
				}]
			},
			airSlash: {
				ticks: 24,
				air: true,
				swing: [3],
				hits: [{
					from: 4,
					to: 15,
					box: [
						0,
						82,
						0,
						76
					],
					dmg: 20,
					stagger: 50,
					push: 10,
					lift: 6,
					stop: 6
				}]
			},
			dashSlash: {
				ticks: 26,
				air: true,
				swing: [3],
				hits: [{
					from: 4,
					to: 16,
					box: [
						0,
						82,
						0,
						76
					],
					dmg: 24,
					stagger: 90,
					push: 14,
					lift: 7,
					stop: 7
				}]
			},
			knee: {
				ticks: 42,
				mp: 50,
				air: true,
				swing: [6],
				leap: {
					at: 7,
					vy: 14,
					vx: 5
				},
				hits: [{
					from: 6,
					to: 15,
					box: [
						-6,
						62,
						0,
						118
					],
					z: 18,
					dmg: 28,
					stagger: 90,
					push: 4,
					lift: 13,
					stop: 8
				}]
			},
			jaguar: {
				ticks: 46,
				mp: 60,
				air: true,
				swing: [10],
				leap: {
					at: 9,
					vy: 12,
					vx: 12
				},
				hits: [{
					from: 12,
					to: 24,
					box: [
						0,
						86,
						0,
						80
					],
					z: 18,
					dmg: 31,
					stagger: 90,
					push: 18,
					lift: 8,
					stop: 10
				}]
			}
		},
		specials: {
			DUA: "knee",
			DFJ: "jaguar"
		}
	},
	keenbear: {
		...thug,
		name: "KeeN Brawler",
		hp: 185,
		mp: 150,
		walk: 3.9,
		walkZ: 2.3,
		run: 8.4,
		runZ: 1.5,
		tall: 86,
		moves: {
			slash1: {
				ticks: 22,
				swing: [6],
				next: {
					move: "slash2",
					from: 12
				},
				drive: [{
					from: 5,
					to: 9,
					vx: 5
				}],
				hits: [{
					from: 7,
					to: 10,
					box: [
						0,
						74,
						32,
						88
					],
					z: 17,
					dmg: 15,
					stagger: 24,
					push: 5,
					stop: 5
				}]
			},
			slash2: {
				ticks: 32,
				swing: [8],
				drive: [{
					from: 7,
					to: 12,
					vx: 5
				}],
				hits: [{
					from: 10,
					to: 14,
					box: [
						0,
						76,
						0,
						110
					],
					z: 18,
					dmg: 26,
					stagger: 90,
					push: 11,
					lift: 8,
					stop: 10
				}]
			},
			runSlash: {
				ticks: 32,
				swing: [3],
				drive: [{
					from: 0,
					to: 20,
					vx: 11.5
				}],
				hits: [{
					from: 5,
					to: 19,
					box: [
						0,
						84,
						0,
						34
					],
					z: 16,
					dmg: 21,
					stagger: 90,
					push: 5,
					lift: 7,
					stop: 6
				}]
			},
			airSlash: {
				ticks: 24,
				air: true,
				swing: [4],
				hits: [{
					from: 5,
					to: 13,
					box: [
						0,
						74,
						-8,
						84
					],
					dmg: 22,
					stagger: 60,
					push: 9,
					lift: 6,
					stop: 6
				}]
			},
			dashSlash: {
				ticks: 26,
				air: true,
				swing: [4],
				hits: [{
					from: 5,
					to: 14,
					box: [
						0,
						74,
						-8,
						84
					],
					dmg: 25,
					stagger: 90,
					push: 12,
					lift: 7,
					stop: 8
				}]
			},
			slide: {
				ticks: 36,
				mp: 40,
				swing: [6],
				drive: [{
					from: 5,
					to: 24,
					vx: 13
				}],
				hits: [{
					from: 9,
					to: 23,
					box: [
						0,
						84,
						0,
						34
					],
					z: 17,
					dmg: 23,
					stagger: 90,
					push: 5,
					lift: 7,
					stop: 7
				}]
			},
			seize: {
				ticks: 28,
				mp: 60,
				swing: [4],
				drive: [{
					from: 3,
					to: 9,
					vx: 6
				}],
				grab: {
					from: 5,
					to: 11,
					box: [
						0,
						54,
						0,
						88
					],
					z: 16,
					then: "hurl"
				},
				hits: []
			},
			hurl: {
				ticks: 36,
				carry: "lift",
				invuln: [0, 16],
				swing: [16],
				release: {
					at: 17,
					dmg: 33,
					vx: 17,
					vy: 8
				},
				hits: []
			}
		},
		specials: {
			DFA: "slide",
			DDA: "seize"
		}
	},
	keentitan: {
		...thug,
		name: "NeymarMD",
		boss: true,
		hp: 800,
		mp: 360,
		walk: 4.4,
		walkZ: 2.6,
		run: 9.8,
		runZ: 1.8,
		tall: 90,
		moves: {
			slash1: {
				ticks: 16,
				swing: [2],
				next: {
					move: "slash2",
					from: 7
				},
				drive: [{
					from: 1,
					to: 5,
					vx: 5
				}],
				hits: [{
					from: 4,
					to: 6,
					box: [
						0,
						58,
						40,
						90
					],
					z: 17,
					dmg: 15,
					stagger: 19,
					push: 3,
					stop: 4
				}]
			},
			slash2: {
				ticks: 22,
				swing: [4],
				next: {
					move: "slash3",
					from: 10
				},
				drive: [{
					from: 3,
					to: 7,
					vx: 6
				}],
				hits: [{
					from: 6,
					to: 9,
					box: [
						0,
						77,
						36,
						92
					],
					z: 18,
					dmg: 24,
					stagger: 28,
					push: 3,
					stun: 2,
					stop: 8
				}]
			},
			slash3: {
				ticks: 34,
				swing: [6],
				drive: [{
					from: 4,
					to: 9,
					vx: 6
				}],
				sounds: [[9, "slam"]],
				hits: [{
					from: 8,
					to: 12,
					box: [
						0,
						65,
						0,
						124
					],
					z: 20,
					dmg: 38,
					stagger: 90,
					push: 12,
					lift: 10,
					stop: 13
				}]
			},
			follow: {
				ticks: 60,
				air: true,
				leap: {
					at: 1,
					vy: 15,
					vx: 3
				},
				next: {
					move: "air1",
					from: 4
				},
				hits: []
			},
			air1: {
				ticks: 22,
				air: true,
				swing: [1],
				next: {
					move: "air2",
					from: 7
				},
				hits: [{
					from: 3,
					to: 8,
					box: [
						-10,
						72,
						-28,
						100
					],
					z: 22,
					dmg: 20,
					stagger: 90,
					push: 3,
					lift: 9,
					stop: 6,
					float: 7.5
				}]
			},
			air2: {
				ticks: 32,
				air: true,
				swing: [3],
				hits: [{
					from: 5,
					to: 11,
					box: [
						-10,
						48,
						-36,
						100
					],
					z: 22,
					dmg: 34,
					stagger: 90,
					push: 6,
					lift: 1,
					spike: 17,
					stop: 12
				}]
			},
			runSlash: {
				ticks: 34,
				swing: [5],
				drive: [{
					from: 0,
					to: 14,
					vx: 12
				}],
				hits: [{
					from: 6,
					to: 15,
					box: [
						0,
						77,
						34,
						88
					],
					z: 17,
					dmg: 35,
					stagger: 90,
					push: 18,
					lift: 7,
					stop: 11
				}]
			},
			airSlash: {
				ticks: 24,
				air: true,
				swing: [3],
				hits: [{
					from: 4,
					to: 14,
					box: [
						0,
						72,
						-6,
						80
					],
					dmg: 29,
					stagger: 90,
					push: 12,
					lift: 7,
					stop: 8
				}]
			},
			dashSlash: {
				ticks: 26,
				air: true,
				swing: [3],
				hits: [{
					from: 4,
					to: 15,
					box: [
						0,
						72,
						-6,
						80
					],
					dmg: 33,
					stagger: 90,
					push: 15,
					lift: 7,
					stop: 9
				}]
			},
			kick: {
				ticks: 32,
				mp: 50,
				swing: [13],
				shots: [{
					at: 1,
					kind: "tee",
					x: 44,
					y: 0
				}, {
					at: 14,
					kind: "freekick",
					x: 52,
					y: 0
				}],
				hits: []
			},
			again: {
				ticks: 26,
				ball: "near",
				swing: [7],
				shots: [{
					at: 8,
					kind: "freekick",
					x: 48,
					y: 0
				}],
				hits: []
			},
			recall: {
				ticks: 32,
				mp: 20,
				ball: "far",
				sounds: [[2, "whistle"]],
				swing: [13],
				shots: [{
					at: 14,
					kind: "freekick",
					x: 52,
					y: 0
				}],
				hits: []
			},
			curve: {
				ticks: 40,
				mp: 60,
				swing: [19],
				shots: [{
					at: 4,
					kind: "tee",
					x: 40,
					y: 0
				}, {
					at: 21,
					kind: "banana",
					x: 50,
					y: 0,
					vz: 5.6
				}],
				hits: [{
					from: 19,
					to: 23,
					box: [
						0,
						78,
						20,
						96
					],
					z: 19,
					dmg: 26,
					stagger: 90,
					push: 13,
					lift: 8,
					stop: 9
				}]
			},
			bicycle: {
				ticks: 60,
				mp: 90,
				air: true,
				swing: [13],
				leap: {
					at: 5,
					vy: 15,
					vx: 1.5
				},
				shots: [{
					at: 2,
					kind: "tee",
					x: 16,
					y: 0
				}, ...[
					[
						4,
						-15,
						0
					],
					[
						10,
						-11,
						-1
					],
					[
						17,
						-6,
						1
					]
				].map(([vx, vy, vz]) => ({
					at: 15,
					kind: "smashball",
					x: 34,
					y: 80,
					vx,
					vy,
					vz
				}))],
				hits: [{
					from: 13,
					to: 18,
					box: [
						-10,
						48,
						30,
						150
					],
					z: 20,
					dmg: 26,
					stagger: 90,
					push: 8,
					lift: 10,
					stop: 7
				}]
			},
			upper: {
				ticks: 34,
				mp: 50,
				swing: [6],
				once: {
					push: 13,
					lift: 7
				},
				chase: {
					move: "follow",
					from: 11,
					jump: true
				},
				drive: [{
					from: 4,
					to: 9,
					vx: 6
				}],
				hits: [{
					from: 7,
					to: 13,
					box: [
						-6,
						60,
						10,
						154
					],
					z: 19,
					dmg: 33,
					stagger: 90,
					push: 2.6,
					lift: 17.5,
					stop: 10
				}]
			},
			seize: {
				ticks: 32,
				mp: 80,
				swing: [7],
				drive: [{
					from: 5,
					to: 11,
					vx: 7
				}],
				grab: {
					from: 8,
					to: 13,
					box: [
						0,
						44,
						0,
						92
					],
					z: 16,
					then: "pummel"
				},
				hits: []
			},
			pummel: {
				ticks: 62,
				carry: "pin",
				invuln: [0, 12],
				swing: [
					5,
					15,
					25,
					35,
					45
				],
				sounds: [
					[7, "slam"],
					[17, "slam"],
					[27, "slam"],
					[37, "slam"],
					[47, "slam"]
				],
				pounds: {
					at: [
						7,
						17,
						27,
						37
					],
					dmg: 13
				},
				release: {
					at: 47,
					dmg: 24,
					vx: 9,
					vy: 8
				},
				hits: []
			}
		},
		specials: {
			DFA: "kick",
			DFJ: "curve",
			DUJ: "bicycle",
			DUA: "upper",
			DDA: "seize",
			DDJ: "recall"
		}
	}
};
var HEROES = Object.keys(CHARACTERS).filter((c) => !CHARACTERS[c].grunt && !CHARACTERS[c].form);
// server/referee/firebase.ts
var PROJECT = "dod-fighter";
var CERTS = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
var TEST_AUTH = process.env.FIREBASE_AUTH_EMULATOR_HOST;
var DOCS = `${process.env.FIRESTORE_EMULATOR_HOST ? `http://${process.env.FIRESTORE_EMULATOR_HOST}` : "https://firestore.googleapis.com"}/v1/projects/${PROJECT}/databases/(default)/documents`;
var certs = {};
var until = 0;
var read = (s) => JSON.parse(Buffer.from(s, "base64url").toString());
/** Who is this? The login is signed by Google; nobody can make one himself. Null if it is not good. */
async function whois(token) {
	try {
		const [h, p, s] = String(token).split("."), head = read(h), body = read(p), now = Date.now() / 1e3;
		if (!TEST_AUTH) {
			if (head.alg !== "RS256" || typeof head.kid !== "string") return null;
			if (Date.now() > until || !certs[head.kid]) {
				if (Date.now() > until - 35e5) {
					const r = await fetch(CERTS);
					if (r.ok) {
						certs = await r.json();
						until = Date.now() + 36e5;
					}
				}
			}
			const cert = Object.hasOwn(certs, head.kid) ? certs[head.kid] : "";
			if (!cert || !createVerify("RSA-SHA256").update(`${h}.${p}`).verify(cert, Buffer.from(s, "base64url"))) return null;
		}
		if (body.aud !== PROJECT || body.iss !== `https://securetoken.google.com/${PROJECT}` || Number(body.exp) < now || Number(body.iat) > now + 300 || typeof body.sub !== "string" || !body.sub) return null;
		return body.email_verified === true ? body.sub : null;
	} catch {
		return null;
	}
}
/** The player's name, as in his profile. */
async function nameOf(uid) {
	const r = await fetch(`${DOCS}/users/${encodeURIComponent(uid)}?mask.fieldPaths=name`, { signal: AbortSignal.timeout(8e3) });
	if (!r.ok) return null;
	return (await r.json()).fields?.name?.stringValue ?? null;
}
/** A copy of the ladder in Firestore, in case the server is lost. Only with the key Kries puts on the server himself; without it the ladder lives on the server alone. */
var Backup = class {
	key = null;
	pass = "";
	ends = 0;
	busy = false;
	next = null;
	constructor(file) {
		try {
			this.key = JSON.parse(readFileSync(file, "utf8"));
		} catch {}
	}
	get on() {
		return !!this.key;
	}
	async token() {
		if (Date.now() < this.ends) return this.pass;
		const now = Math.floor(Date.now() / 1e3), b = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
		const what = `${b({
			alg: "RS256",
			typ: "JWT"
		})}.${b({
			iss: this.key.client_email,
			scope: "https://www.googleapis.com/auth/datastore",
			aud: "https://oauth2.googleapis.com/token",
			iat: now,
			exp: now + 3600
		})}`;
		const r = await fetch("https://oauth2.googleapis.com/token", {
			method: "POST",
			headers: { "content-type": "application/x-www-form-urlencoded" },
			body: new URLSearchParams({
				grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
				assertion: `${what}.${createSign("RSA-SHA256").update(what).sign(this.key.private_key).toString("base64url")}`
			})
		});
		if (!r.ok) throw new Error("login " + r.status);
		this.pass = (await r.json()).access_token;
		this.ends = Date.now() + 3e6;
		return this.pass;
	}
	/** The newest state always gets there; those in between may be skipped. */
	async save(text) {
		if (!this.key) return;
		this.next = text;
		if (this.busy) return;
		this.busy = true;
		try {
			while (this.next !== null) {
				const t = this.next;
				this.next = null;
				const r = await fetch(`${DOCS}/backup/ladder`, {
					method: "PATCH",
					headers: {
						authorization: `Bearer ${await this.token()}`,
						"content-type": "application/json"
					},
					body: JSON.stringify({ fields: { book: { stringValue: t } } })
				});
				if (!r.ok) throw new Error("save " + r.status);
			}
		} catch (e) {
			console.error("Backup failed:", e.message);
		}
		this.busy = false;
	}
	/** Null: there is no copy. An error means that nobody knows, and then the ladder must not start empty. */
	async load() {
		if (!this.key) return null;
		const r = await fetch(`${DOCS}/backup/ladder`, { headers: { authorization: `Bearer ${await this.token()}` } });
		if (r.status === 404) return null;
		if (!r.ok) throw new Error("load " + r.status);
		return (await r.json()).fields.book.stringValue;
	}
};
// server/referee/ladder.ts
var START = 1e3;
var book = () => ({
	duel: {},
	team: {},
	day: "",
	met: {}
});
var rank = (b, mode, uid, name) => {
	const o = b[mode][uid] ??= {
		name,
		r: START,
		g: 0,
		w: 0,
		peak: START,
		run: 0,
		best: 0,
		last: []
	};
	o.name = name;
	return o;
};
/** Writes a finished match down. winner: a team, or -2 for a draw. Whoever left has lost, whatever his team did. */
function settle(b, mode, all, winner, now) {
	const day = new Date(now).toISOString().slice(0, 10);
	if (b.day !== day) {
		b.day = day;
		b.met = {};
	}
	const mean = (t) => {
		const o = all.filter((p) => p.team === t).map((p) => rank(b, mode, p.uid, p.name).r);
		return o.reduce((x, y) => x + y, 0) / o.length;
	}, level = [mean(0), mean(1)];
	const key = (x, y) => [x, y].sort().join(" "), foes = (p) => all.filter((o) => o.team !== p.team);
	const worth = new Map(all.map((p) => [p.uid, foes(p).every((o) => (b.met[key(p.uid, o.uid)] ?? 0) >= 10) ? 0 : 1]));
	const out = all.map((p) => {
		const o = rank(b, mode, p.uid, p.name), won = p.left ? 0 : winner === -2 ? .5 : winner === p.team ? 1 : 0, hope = 1 / (1 + 10 ** ((level[1 - p.team] - level[p.team]) / 400));
		let by = Math.round((o.g < 10 ? 40 : 24) * (won - hope)) * worth.get(p.uid);
		if (won === 1 && worth.get(p.uid)) by = Math.max(1, by);
		if (p.left) by = Math.min(by, -10);
		return {
			uid: p.uid,
			from: o.r,
			to: Math.max(100, o.r + by),
			won
		};
	});
	for (const c of out) {
		const p = all.find((q) => q.uid === c.uid), o = b[mode][c.uid];
		o.r = c.to;
		o.g++;
		if (c.won === 1) {
			o.w++;
			o.run++;
			o.best = Math.max(o.best, o.run);
		} else if (!c.won) o.run = 0;
		o.peak = Math.max(o.peak, o.r);
		o.last.unshift({
			won: c.won,
			by: c.to - c.from,
			at: now,
			vs: foes(p).map((f) => f.name)
		});
		o.last.length = Math.min(o.last.length, 10);
	}
	for (const p of all) if (p.team === 0) for (const f of foes(p)) b.met[key(p.uid, f.uid)] = (b.met[key(p.uid, f.uid)] ?? 0) + 1;
	return out;
}
var top = (b, mode, n = 100) => Object.values(b[mode]).filter((o) => o.g).sort((x, y) => y.r - x.r || y.w - x.w).slice(0, n).map((o) => ({
	name: o.name,
	r: o.r,
	g: o.g,
	w: o.w
}));
/** How far apart two ratings may be: more the longer somebody waits, and anything after half a minute. */
var reach = (since, now) => now - since > 3e4 ? 1e400 : 150 + (now - since) / 1e3 * 25;
function pair(q, now) {
	for (const a of [...q].sort((x, y) => x.since - y.since)) {
		const b = q.filter((o) => o.uid !== a.uid && Math.abs(o.r - a.r) <= Math.max(reach(a.since, now), reach(o.since, now))).sort((x, y) => Math.abs(x.r - a.r) - Math.abs(y.r - a.r))[0];
		if (b) return [a, b];
	}
	return null;
}
/** Two even teams. Friends with the same code stay together, and a code waits until at least two have entered it. Three against three if there are enough people, two against two after a short wait. */
function teams(q, now) {
	const groups = /* @__PURE__ */ new Map();
	for (const w of q) {
		const k = w.party ? "p" + w.party : "u" + w.uid;
		groups.set(k, [...groups.get(k) ?? [], w]);
	}
	const units = [...groups.values()].filter((u) => !u[0].party || u.length > 1 && now - Math.max(...u.map((w) => w.since)) > 6e3).sort((x, y) => Math.min(...x.map((w) => w.since)) - Math.min(...y.map((w) => w.since))).slice(0, 9);
	if (units.length < 2) return null;
	const first = Math.min(...units[0].map((w) => w.since)), mean = (t) => t.reduce((s, w) => s + w.r, 0) / t.length;
	for (const size of now - first > 12e3 ? [3, 2] : [3]) {
		let best = null, gap = 1e400;
		const go = (i, a, b) => {
			if (a.length > size || b.length > size) return;
			if (a.length === size && b.length === size) {
				const g = Math.abs(mean(a) - mean(b));
				if (g < gap) {
					gap = g;
					best = [a, b];
				}
				return;
			}
			if (i === units.length) return;
			go(i + 1, [...a, ...units[i]], b);
			if (i) {
				go(i + 1, a, [...b, ...units[i]]);
				go(i + 1, a, b);
			}
		};
		go(0, [], []);
		if (best && gap <= reach(first, now)) return best;
	}
	return null;
}
// src/sim/types.ts
var Btn = {
	left: 1,
	right: 2,
	up: 4,
	down: 8,
	attack: 16,
	jump: 32,
	defend: 64
};
// src/sim/rage.ts
/** Below half his health a chief of stage mode loses his temper: a roar that throws everybody back, harder blows, more energy. Blows still stop him. */
var RAGE = {
	at: .5,
	might: 1.2
};
// src/sim/stage.ts
var F = "evsfan";
var H = "evshunt";
var I = "ironhide";
var U = "urrbot";
var D = "dss";
var B = "benniwr";
var E = "eisomarto";
var KB = "keenban";
var KH = "keenhunt";
var KT = "keenthai";
var KW = "keenbear";
var TI = "keentitan";
var mix = (n, first = F) => Array.from({ length: n }, (_, i) => (i * 2 + (first === H ? 1 : 0)) % 5 < 2 ? H : F);
/** Six waves as in the mod: three before the first line, two before the second, then the boss. */
var usual = (boss, more) => [
	{
		gate: 960,
		one: mix(3 + more),
		each: [F, H],
		food: ["orange"]
	},
	{
		gate: 960,
		one: mix(4 + more, H),
		each: [F, H],
		food: ["meat"]
	},
	{
		gate: 960,
		one: mix(5 + more),
		each: [
			F,
			F,
			H
		],
		food: ["orange"]
	},
	{
		gate: 1680,
		one: mix(5 + more, H),
		each: [
			H,
			F,
			F
		],
		food: ["meat"]
	},
	{
		gate: 1680,
		one: mix(6 + more),
		each: [
			F,
			H,
			F
		],
		food: ["meat", "orange"]
	},
	{
		gate: 2400,
		one: [boss, ...mix(4 + more, H)],
		each: [
			F,
			H,
			F
		]
	}
];
/** tough: how much more health the ordinary enemies have than on 1-1. */
var STAGES = [
	{
		id: "fort",
		name: "1-1",
		title: "Fortress Gate",
		width: 2400,
		tough: 1,
		waves: [
			{
				gate: 960,
				one: [
					F,
					F,
					H
				],
				each: [F, F],
				food: ["orange"]
			},
			{
				gate: 960,
				one: [
					F,
					H,
					F,
					F
				],
				each: [F, H],
				food: ["meat"]
			},
			{
				gate: 960,
				one: [
					F,
					F,
					H,
					F,
					H
				],
				each: [
					F,
					F,
					H
				],
				food: ["orange"]
			},
			{
				gate: 1680,
				one: [
					F,
					H,
					F,
					F,
					H
				],
				each: [
					F,
					F,
					H
				],
				food: ["meat"]
			},
			{
				gate: 1680,
				one: [
					F,
					F,
					H,
					F,
					H,
					F
				],
				each: [
					F,
					H,
					F
				],
				food: ["meat", "orange"]
			},
			{
				gate: 2400,
				one: [
					I,
					F,
					H,
					F,
					F
				],
				each: [
					F,
					H,
					F
				]
			}
		]
	},
	{
		id: "yard",
		name: "1-2",
		title: "Barracks Yard",
		width: 2400,
		tough: 1.05,
		waves: usual(U, 0)
	},
	{
		id: "cells",
		name: "1-3",
		title: "Cell Block",
		width: 2400,
		tough: 1.08,
		waves: usual(D, 0)
	},
	{
		id: "barr",
		name: "1-4",
		title: "Barracks",
		width: 2400,
		tough: 1.17,
		waves: usual(B, 1)
	},
	{
		id: "hall",
		name: "1-5",
		title: "Throne Hall",
		width: 2400,
		tough: 1.25,
		waves: [
			{
				gate: 960,
				one: mix(5),
				each: [F, H],
				food: ["orange"]
			},
			{
				gate: 960,
				one: [
					E,
					F,
					H
				],
				each: [F, H],
				food: ["meat", "orange"],
				health: 350
			},
			{
				gate: 1680,
				one: mix(5, H),
				each: [F, H],
				food: ["meat"]
			},
			{
				gate: 1680,
				one: mix(6),
				each: [H, F],
				food: [
					"meat",
					"meat",
					"orange"
				]
			},
			{
				gate: 2400,
				one: [
					E,
					I,
					U,
					D,
					B
				],
				each: [F, H],
				health: 500,
				together: true
			}
		]
	},
	{
		id: "village",
		name: "2-1",
		title: "Lost Village",
		width: 2400,
		tough: 1,
		exits: [
			{
				to: "",
				how: "on",
				x: 2400,
				z: 95
			},
			{
				to: "",
				how: "up",
				x: 1946,
				z: 0
			},
			{
				to: "",
				how: "down",
				x: 2150,
				z: 132
			}
		],
		waves: [
			{
				gate: 960,
				one: [
					KB,
					KH,
					KB
				],
				each: [KB, KH],
				food: ["orange", "meat"]
			},
			{
				gate: 960,
				one: [
					KB,
					KT,
					KH
				],
				each: [KB, KT],
				food: ["meat"]
			},
			{
				gate: 960,
				one: [
					KW,
					KB,
					KH
				],
				each: [
					KB,
					KB,
					KH
				],
				food: ["meat", "orange"]
			},
			{
				gate: 1680,
				one: [
					KT,
					KB,
					KH,
					KT
				],
				each: [KT, KB],
				food: ["meat", "meat"]
			},
			{
				gate: 1680,
				one: [
					KW,
					KH,
					KB,
					KT,
					KB
				],
				each: [KB, KT],
				food: [
					"meat",
					"meat",
					"orange"
				]
			},
			{
				gate: 2400,
				one: [
					TI,
					KB,
					KH,
					KB
				],
				each: [KB, KT]
			}
		]
	}
];
/** Stage 1 is one road, stage 2 the next: which one a part belongs to, and where that road starts. */
var actOf = (n) => Number(STAGES[n].name[0]);
/** Which way somebody stands in. */
var exitAt = (n, f) => (STAGES[n].exits ?? []).findIndex((e) => e.how === "on" ? f.x > STAGES[n].width - 60 : e.how === "up" ? Math.abs(f.x - e.x) < 34 && f.z < 6 : f.y <= 4 && Math.abs(f.x - e.x) < 36 && Math.abs(f.z - e.z) < 15);
[...new Set(STAGES.map((_, i) => actOf(i)))];
var heroes = (m) => m.fighters.filter((f) => f.team === 0 && !f.summon);
/** The boss grows with the number of heroes. */
var bossHp = (m, char) => Math.round((m.stage && STAGES[m.stage.n].waves[m.stage.wave].health || CHARACTERS[char].hp) * (1 + (m.stage && STAGES[m.stage.n].waves[m.stage.wave].together ? .2 : .75) * (heroes(m).length - 1)));
function line(m, s) {
	const w = STAGES[s.n].waves[s.wave], extra = heroes(m).length - 1, [G, A] = actOf(s.n) === 2 ? [KB, KH] : [F, H];
	s.left = [...w.one];
	for (let i = 0; i < extra; i++) s.left.push(...w.each, i % 2 ? A : G, ...s.wave > 1 ? [i % 2 ? G : A] : []);
	s.start = w.gate === s.gate ? 0 : s.gate + 30;
	s.go = s.start > 0;
	s.gate = w.gate;
	s.next = m.tick + 50;
}
/** How far a fighter may go: heroes and enemies who have arrived stay in front of the line. */
var wallAt = (m, f, edge) => !m.stage ? m.width - edge : f.x > m.stage.gate - edge + .5 ? m.width + 260 : m.stage.gate - edge;
/** The level is won: the ways out open. Everybody who is still standing has to be in the same one, or nobody goes anywhere. */
function ways(m, s, up, tell) {
	const exits = STAGES[s.n].exits;
	s.go = false;
	if (!s.open) {
		s.open = m.tick;
		for (const e of exits) if (e.how === "down") {
			tell("slam", e.x, e.z, -1);
			for (const f of up) if (Math.abs(f.x - e.x) < 44 && Math.abs(f.z - e.z) < 22) f.x = e.x + (f.x < e.x ? -46 : 46);
		}
		return;
	}
	if (m.tick - s.open < 20) return;
	const at = up.map((f) => [
		"fall",
		"lie",
		"held",
		"wall"
	].includes(f.state) ? -1 : exitAt(s.n, f));
	if (at[0] < 0 || at.some((i) => i !== at[0])) return;
	s.way = at[0];
	m.winner = 0;
	m.overAt = m.tick;
	for (const f of up) f.vx = f.vz = 0;
	tell("jump", exits[s.way].x, exits[s.way].z, up[0].id);
}
function stageStep(m, spawn, random, tell) {
	const s = m.stage, all = heroes(m), up = all.filter((f) => f.hp > 0);
	for (const f of m.fighters) if (f.team === 1 && f.state === "dead" && f.t === 40 && CHARACTERS[f.char].boss && s.left.length + m.fighters.filter((o) => o.team === 1 && o.hp > 0 && !o.summon).length) s.food.push({
		id: m.nextId++,
		kind: "meat",
		x: Math.max(60, Math.min(s.gate - 60, f.x)),
		z: f.z,
		t: 0
	});
	const gone = m.fighters.filter((f) => f.team === 1 && f.state === "dead" && f.t >= 100).length;
	if (gone) {
		s.beaten += gone;
		m.fighters = m.fighters.filter((f) => f.team === 0 || f.state !== "dead" || f.t < 100);
	}
	if (m.winner !== -1) return;
	if (!up.length) {
		if (all.every((f) => f.state === "dead" || f.state === "lie")) {
			m.winner = 1;
			m.overAt = m.tick;
		}
		return;
	}
	for (const b of s.food) {
		b.t++;
		if (b.t <= 18) continue;
		const f = up.find((o) => o.y < 10 && ![
			"fall",
			"lie",
			"held",
			"wall"
		].includes(o.state) && Math.abs(o.x - b.x) < 26 && Math.abs(o.z - b.z) < 16 && (b.kind === "meat" ? o.hp < CHARACTERS[o.char].hp : o.mp < CHARACTERS[o.char].mp));
		if (!f) continue;
		const c = CHARACTERS[f.char];
		if (b.kind === "meat") {
			f.redHp = Math.min(c.hp, f.redHp + 220);
			f.hp = Math.min(c.hp, f.hp + 220);
		} else f.mp = Math.min(c.mp, f.mp + 220);
		b.t = -1;
		tell("heal", f.x, f.z, f.id);
	}
	if (s.food.some((b) => b.t < 0)) s.food = s.food.filter((b) => b.t >= 0);
	const lead = Math.max(...up.map((f) => f.x));
	if (s.start && lead >= s.start) {
		s.start = 0;
		s.go = false;
		s.next = m.tick + 6;
	}
	if (s.start) return;
	const foes = m.fighters.filter((f) => f.team === 1 && !f.summon && f.hp > 0).length;
	for (const f of m.fighters) if (!f.rage && f.team === 1 && f.hp > 0 && CHARACTERS[f.char].boss && f.hp <= bossHp(m, f.char) * RAGE.at) f.rage = 1;
	const now = STAGES[s.n].waves[s.wave], room = now.together && !!CHARACTERS[s.left[0]]?.boss || foes < (s.wave > 2 ? 4 : 3) + (up.length > 1 ? 2 * up.length - 1 : 0);
	if (s.left.length && room && m.tick >= s.next) {
		const char = s.left.shift(), behind = lead > 560 && random() < .28;
		const x = behind ? Math.max(50, lead - 430) : Math.max(lead + 380, Math.min(s.gate + 130, lead + 520));
		const boss = !!CHARACTERS[char].boss, o = spawn(char, now.together && boss ? Math.max(lead + 380, s.gate + 30) : boss ? Math.max(lead + 380, s.gate - 60) : x, now.together && boss ? 20 + s.left.length * 2 % 5 * ((m.depth - 40) / 4) : boss ? m.depth / 2 : 12 + random() * (m.depth - 24), behind && !boss ? 1 : -1);
		if (boss) o.hp = o.redHp = bossHp(m, char);
		else o.hp = o.redHp = Math.round(o.hp * STAGES[s.n].tough * (1 + .2 * (all.length - 1)));
		s.next = m.tick + (now.together && boss ? 14 : 16 + Math.floor(random() * 40));
		return;
	}
	if (!s.left.length && !foes) {
		const waves = STAGES[s.n].waves, w = waves[s.wave];
		if (s.wave === waves.length - 1 && STAGES[s.n].exits) {
			ways(m, s, up, tell);
			return;
		}
		if (s.wave === waves.length - 1) {
			m.winner = 0;
			m.overAt = m.tick;
			s.go = false;
			return;
		}
		up.forEach((f, i) => (w.food ?? []).forEach((kind, k) => s.food.push({
			id: m.nextId++,
			kind,
			x: Math.min(s.gate - 70 - k * 46, f.x + 70 + i * 30 + k * 46),
			z: 40 + (i * 47 + k * 60) % 110,
			t: 0
		})));
		s.wave++;
		line(m, s);
	}
}
// src/sim/book.ts
var BOOK = {
	benniwr: [
		[
			"DUA A",
			111,
			250
		],
		[
			"A DDA A~13",
			102,
			100
		],
		[
			"A A DUJ A A A DFA",
			101,
			124
		],
		[
			"A A A A",
			0,
			0
		],
		[
			"A A A A DFJ",
			0,
			0
		],
		[
			"A A A DUJ jA A",
			0,
			0
		]
	],
	briefkees: [
		[
			"A DUA rA DDA rA rA~6 DFA",
			197,
			218
		],
		[
			"A DUA rA DDA rA rA~6 A",
			197,
			159
		],
		[
			"A A rA DDA rA~13 rA~13 A",
			189,
			89
		],
		[
			"DUA A A rA DDA rA A",
			186,
			160
		],
		[
			"DUA rA DDA rA rA~6 DFA",
			182,
			220
		],
		[
			"DUA rA DDA rA rA~6 A",
			182,
			160
		],
		[
			"rA DDA DUA rA rA~13 A",
			176,
			160
		],
		[
			"rA DDA DUA rA rA~13 DFA",
			176,
			220
		],
		[
			"DUA A A rA rA~6 DFA",
			171,
			129
		],
		[
			"DUA A A A",
			0,
			0
		],
		[
			"DUA jA A",
			0,
			0
		],
		[
			"DUA A A DDA A",
			0,
			0
		]
	],
	cod1eh: [
		[
			"A A rA DJA DJA A DFA",
			179,
			320
		],
		[
			"rA DJA DJA A DFA",
			165,
			320
		],
		[
			"A A rA DJA DFA A",
			163,
			190
		],
		[
			"rA DJA A A A DDA rA",
			161,
			190
		],
		[
			"A A A DDA A A DFA",
			156,
			120
		],
		[
			"A A A",
			0,
			0
		],
		[
			"A A A DFA",
			0,
			0
		],
		[
			"DDA A A A",
			0,
			0
		]
	],
	cragg: [
		[
			"A rA DUJ DUJ~6 A DFA",
			217,
			309
		],
		[
			"DUA rA DUJ DUJ~6 A rA",
			214,
			289
		],
		[
			"DUA rA DUJ DUJ~6 A DFA",
			214,
			379
		],
		[
			"rA DUJ DUJ~6 A DFA",
			213,
			310
		],
		[
			"A A DUA rA DUJ rA A",
			208,
			179
		],
		[
			"rA DUJ A A A rA DFA",
			197,
			199
		],
		[
			"A rA DUJ DUA~6 rA J",
			196,
			179
		],
		[
			"DUA rA DUJ A A rA A",
			196,
			180
		],
		[
			"DUA rA DUJ A rA A",
			191,
			180
		],
		[
			"rA DUJ DUA~6 A rA J",
			190,
			180
		],
		[
			"rA DUJ A DUA rA J",
			189,
			179
		],
		[
			"DUA A A A DUJ rA A",
			187,
			180
		],
		[
			"A A A DUA A A rA",
			183,
			69
		],
		[
			"DUA A A A rA A",
			163,
			69
		],
		[
			"A A A DUA",
			0,
			0
		],
		[
			"A DUJ A A",
			0,
			0
		],
		[
			"A A A DFA",
			0,
			0
		]
	],
	craggex: [
		[
			"A DUA DUA A rA DUA rA",
			211,
			240
		],
		[
			"DUA rA DUA A rA DFA A",
			210,
			238
		],
		[
			"A A A DUA rA DUA rA",
			208,
			160
		],
		[
			"DUA rA DUA A A rA",
			198,
			159
		],
		[
			"A A A DUA rA A",
			190,
			79
		],
		[
			"A A DUA",
			0,
			0
		],
		[
			"A A DUA A",
			0,
			0
		],
		[
			"A A DUA DUJ",
			0,
			0
		]
	],
	darthnox: [
		[
			"A A rA DUA rA DUA A",
			204,
			200
		],
		[
			"rA DUA rA DUA DUA DFJ A",
			195,
			374
		],
		[
			"rA DUA rA DUA A A A",
			192,
			200
		],
		[
			"rA DUA rA DUA DUA A",
			186,
			300
		],
		[
			"DUA rA DUA DFJ DUA~13 DUA A",
			183,
			474
		],
		[
			"rA DUA A A rA DFJ A",
			181,
			175
		],
		[
			"A A rA DFJ rA A",
			166,
			75
		],
		[
			"DUA rA DUA DFJ A",
			163,
			275
		],
		[
			"DUA A A A DFJ A",
			146,
			175
		],
		[
			"DUA rA DUA A",
			144,
			200
		],
		[
			"A A DUA",
			0,
			0
		],
		[
			"A A DUA DFA",
			0,
			0
		],
		[
			"rA DUA A A A",
			0,
			0
		]
	],
	dss: [
		[
			"A A DUA A A A",
			121,
			70
		],
		[
			"DUA J A A~13 A A",
			111,
			70
		],
		[
			"A DDA A~6",
			105,
			90
		],
		[
			"DUA DDA A",
			70,
			159
		],
		[
			"A A DDA",
			0,
			0
		],
		[
			"DUA A",
			0,
			0
		],
		[
			"A A DUA jA A",
			0,
			0
		]
	],
	eisomarto: [
		[
			"A A A rA DUA~13 DUA J",
			130,
			139
		],
		[
			"A A A rA~13 DUA DUA J",
			130,
			139
		],
		[
			"A A A DDA A",
			118,
			69
		],
		[
			"DUA DUA DUA DUA J A A",
			105,
			279
		],
		[
			"DUA A A A rA DFA",
			103,
			120
		],
		[
			"DUA A A A DFJ A",
			101,
			130
		],
		[
			"A A DDA",
			0,
			0
		],
		[
			"A A A DFA",
			0,
			0
		],
		[
			"A A DUA jA",
			0,
			0
		]
	],
	godschalk: [
		[
			"A A DDJ DDJ DDJ rA A",
			180,
			180
		],
		[
			"A A DDJ DDJ DDJ rA DFA",
			180,
			350
		],
		[
			"A A DDJ A A A DDJ",
			169,
			119
		],
		[
			"rA DJA",
			66,
			150
		],
		[
			"DUA A",
			51,
			200
		],
		[
			"A A DDJ",
			0,
			0
		],
		[
			"A A DDJ A A",
			0,
			0
		],
		[
			"A A DDJ DDJ DDJ",
			0,
			0
		]
	],
	iamkaos: [
		[
			"DDA rA",
			0,
			0
		],
		[
			"DDA jA",
			0,
			0
		],
		[
			"DDA jA A",
			0,
			0
		]
	],
	ironhide: [
		[
			"A A A",
			82,
			0
		],
		[
			"DUA jA",
			0,
			0
		],
		[
			"A A DUA jA",
			0,
			0
		]
	],
	j4jc3: [
		[
			"A A A DDA rA~13",
			169,
			100
		],
		[
			"A A A DDA rA",
			168,
			100
		],
		[
			"rA DUA A",
			116,
			75
		],
		[
			"DUA A~6",
			80,
			74
		],
		[
			"DUA A",
			62,
			75
		],
		[
			"A A DFA",
			0,
			0
		],
		[
			"A A A jA",
			0,
			0
		],
		[
			"A A A DUA",
			0,
			0
		]
	],
	jeth: [
		[
			"A A rA DDA A",
			141,
			80
		],
		[
			"rA DDA A",
			91,
			80
		],
		[
			"rA DUA",
			80,
			70
		],
		[
			"DUA A",
			66,
			70
		],
		[
			"A A DUA",
			0,
			0
		],
		[
			"A A DDA",
			0,
			0
		]
	],
	keentitan: [
		[
			"A A DDA A~13",
			103,
			80
		],
		[
			"A A A",
			0,
			0
		],
		[
			"A A DDA",
			0,
			0
		],
		[
			"A A DUA jA A",
			0,
			0
		]
	],
	kries: [
		[
			"A A UA rA DFJ~13 DDJ A",
			172,
			190
		],
		[
			"A A A UA rA~13 DFJ~13 DUA~13",
			169,
			90
		],
		[
			"DUA rA",
			52,
			75
		],
		[
			"A A DDJ",
			0,
			0
		],
		[
			"A A UA DFJ",
			0,
			0
		],
		[
			"A A A A DDJ",
			0,
			0
		]
	],
	mathilde: [
		[
			"A A DJA A A rA rA",
			192,
			40
		],
		[
			"A DFA DJA rA DFJ DFA A",
			188,
			207
		],
		[
			"A DFA DJA rA DFJ A",
			181,
			158
		],
		[
			"rA DDA A A DFA DJA A",
			158,
			170
		],
		[
			"rA DDA A A A rA DFJ",
			152,
			110
		],
		[
			"A A A A DFJ",
			0,
			0
		],
		[
			"A A A A DDA",
			0,
			0
		],
		[
			"DDA A DJA A",
			0,
			0
		]
	],
	sjo: [
		[
			"A A A A DDA~13 rA DFA",
			179,
			180
		],
		[
			"rA DDA A A rA DFJ A",
			175,
			249
		],
		[
			"A A A A rA DFA",
			170,
			100
		],
		[
			"DUA DDA A rA DFJ A~6",
			155,
			319
		],
		[
			"rA DDA A A rA",
			154,
			160
		],
		[
			"DUA A A rA DFJ A~6",
			135,
			160
		],
		[
			"rA DUA A rA A",
			127,
			69
		],
		[
			"DUA A A A rA rA",
			122,
			70
		],
		[
			"A A A A",
			0,
			0
		],
		[
			"rA DDA A",
			0,
			0
		],
		[
			"A A A A DFA",
			0,
			0
		]
	],
	urrbot: [
		[
			"A A DUA A A DUA",
			108,
			100
		],
		[
			"DUA A A DUA",
			74,
			100
		],
		[
			"DUA A A rA",
			72,
			50
		],
		[
			"A A A",
			0,
			0
		],
		[
			"DFA A A A",
			0,
			0
		],
		[
			"A A DUA jA A",
			0,
			0
		]
	]
};
// src/sim/brain.ts
var DIR$1 = {
	F: 0,
	U: Btn.up,
	D: Btn.down,
	J: Btn.jump
};
var doing = (tok) => ({
	tok,
	k: 0,
	began: false,
	was: "",
	wt: 0
});
var LAST = {
	in: 5,
	out: 7,
	up: 7,
	down: 7,
	wait: 5,
	block: 8,
	crossup: 7
};
/** The buttons for this tick. `d.began` turns true when the move has started, and k below 0 means it did not work out or is over. */
function press(f, o, d) {
	const [what, wait] = d.tok.split("~"), toward = o.x > f.x ? Btn.right : Btn.left, away = o.x > f.x ? Btn.left : Btn.right, turned = (o.x - f.x) * f.face < 0;
	let k = d.k++;
	const now = f.state === "move" ? f.move : f.state;
	if (LAST[what]) {
		if (k >= LAST[what]) {
			d.k = -1;
			return 0;
		}
		const lane = Math.abs(o.z - f.z) > 7 ? o.z > f.z ? Btn.down : Btn.up : 0;
		return what === "in" ? (Math.abs(o.x - f.x) > 40 || turned ? toward : 0) | lane : what === "out" ? away : what === "up" ? Btn.up : what === "down" ? Btn.down : what === "block" ? Btn.defend | (turned ? toward : 0) : 0;
	}
	if (k > 0 && f.state === "move" && (now !== d.was || f.t < d.wt)) {
		const s = CHARACTERS[f.char].specials[what];
		if (!s || s === now) {
			d.began = true;
			return 0;
		}
	}
	d.was = now;
	d.wt = f.t;
	if (wait) {
		k -= +wait;
		if (k < 0) return 0;
	}
	const free = f.state === "idle" || f.state === "walk", stop = (n) => {
		if (k > n) d.k = -1;
	};
	if (what === "A" || what === "UA") {
		stop(24);
		return free && turned ? toward : k % 3 ? what === "UA" ? Btn.up : 0 : Btn.attack | (what === "UA" ? Btn.up : 0);
	}
	if (what === "J") {
		stop(20);
		if (f.state === "air" && k > 1) d.began = true;
		return k % 3 ? 0 : Btn.jump;
	}
	if (what === "rA") {
		stop(70);
		if (f.state !== "run") {
			if (k > 40) d.k = -1;
			return k % 2 ? 0 : toward;
		}
		if (turned) {
			d.k = -1;
			return 0;
		}
		const lane = Math.abs(o.z - f.z) > 8 ? o.z > f.z ? Btn.down : Btn.up : 0;
		return Math.abs(o.x - f.x) < 105 ? Btn.attack | lane : lane;
	}
	if (what === "jA") {
		stop(60);
		if (f.state !== "air" && f.state !== "dash") {
			if (k > 30) d.k = -1;
			return (k % 3 ? 0 : Btn.jump) | toward;
		}
		return f.vy < 9 && k % 2 === 0 ? Btn.attack : 0;
	}
	stop(30);
	const n = k % 7;
	return n === 0 ? Btn.defend : n === 2 ? DIR$1[what[1]] || toward : n === 4 ? what[2] === "A" ? Btn.attack : Btn.jump : 0;
}
var REEL = [
	"hurt",
	"fall",
	"wall",
	"held",
	"dizzy"
];
var DOWN = [
	"lie",
	"getup",
	"dead"
];
var reeling = (o) => REEL.includes(o.state);
/** A copy of the fight with only who matters here, and without what he cannot have seen yet. */
function copy(m, f, o, react) {
	const some = m.fighters.filter((q) => q === f || q === o || q.team !== f.team && q.hp > 0 && Math.abs(q.x - f.x) < 150 && Math.abs(q.z - f.z) < 40).slice(0, 4);
	if (!some.includes(f)) some.push(f);
	if (!some.includes(o)) some.push(o);
	const c = structuredClone({
		...m,
		fighters: some,
		stage: void 0,
		practice: void 0,
		money: [],
		events: [],
		shots: m.shots.filter((s) => s.team === f.team || s.t >= react)
	});
	delete c.stage;
	delete c.practice;
	for (const q of c.fighters) {
		q.cpu = false;
		if (q.team !== f.team && q.state === "move" && q.t < react && !q.landed) {
			q.state = "idle";
			q.t = 0;
			q.move = "";
		}
	}
	return {
		m: c,
		f: c.fighters.find((q) => q.id === f.id),
		o: c.fighters.find((q) => q.id === o.id)
	};
}
/** What the other one might do meanwhile: 0 nothing, 1 guard, 2 come and hit. */
function other(m, q, me, how, k) {
	const to = me.x > q.x ? Btn.right : Btn.left, turned = (me.x - q.x) * q.face < 0;
	if (how === 1) return Btn.defend | (turned ? to : 0);
	if (q.state === "run" && how !== 1) {
		const gap = (me.x - q.x) * q.face;
		return gap > 0 && gap < 100 ? Btn.attack : 0;
	}
	if (how === 2) {
		const ax = Math.abs(me.x - q.x), az = Math.abs(me.z - q.z);
		return k < 3 ? 0 : ax < 78 && az < 18 && !turned ? k % 3 ? 0 : Btn.attack : (ax > 40 || turned ? to : 0) | (az > 8 ? me.z > q.z ? Btn.down : Btn.up : 0);
	}
	return 0;
}
/** Tries one thing out and says how well it went: damage done minus damage taken, and who can act first afterwards. */
function trial(m, f, o, tok, how, react, ticks) {
	const c = copy(m, f, o, react), d = doing(tok), hp = c.f.hp, foes = c.m.fighters.filter((q) => q.team !== f.team), was = foes.reduce((a, q) => a + q.hp, 0);
	let mp = 0, spent = c.f.mp, busy = 0, loose = 0;
	let began = false;
	for (let i = 0; i < ticks; i++) {
		const b = d.began ? 0 : d.k < 0 ? 0 : press(c.f, c.o, d);
		if (d.began) began = true;
		const input = { [f.id]: b };
		for (const q of foes) input[q.id] = other(c.m, q, c.f, how, i);
		step(c.m, input);
		if (c.f.mp < spent) mp += spent - c.f.mp;
		spent = c.f.mp;
		const mine = [
			"idle",
			"walk",
			"run",
			"defend"
		].includes(c.f.state), his = reeling(c.o);
		if ((began || d.k < 0) && mine) {
			if (his) {
				busy++;
				if (busy > 5) break;
			} else if (++loose > 3) break;
		}
		if (c.f.hp <= 0 || c.o.hp <= 0) break;
	}
	const far = CHARACTERS[c.f.char].eager ? Math.min(1, Math.abs(c.o.x - c.f.x) / 170) * 9 : 0, dealt = was - foes.reduce((a, q) => a + q.hp, 0), taken = hp - c.f.hp;
	let gain = far + dealt - taken * 1.15;
	if (reeling(c.f)) gain -= 10;
	if (reeling(c.o) && !reeling(c.f)) gain += 7;
	if (DOWN.includes(c.o.state) && dealt) gain += 4;
	if (c.f.state === "move" && !c.f.landed && began && !dealt) gain -= 5;
	if (c.o.hp <= 0) gain += 60;
	if (c.f.hp <= 0) gain -= 60;
	gain += (c.o.hp > 0 ? c.o.ache - o.ache : 0) - (c.f.ache - f.ache) * 1.1;
	for (const q of c.m.shots) if (q.owner === f.id && q.id >= m.nextId && !q.dead) {
		const k = SHOTS[q.kind], gap = (c.o.x - q.x) * q.face;
		if (k.totem || k.every < 40) gain += Math.abs(c.o.x - q.x) < 200 ? 9 : 2;
		else if (k.dmg && gap > -20 && gap < 320 && Math.abs(c.o.z - q.z) < 26) gain += k.dmg * .4;
	}
	return {
		gain,
		dealt,
		mp,
		began
	};
}
/** Everything he could press from here. */
var options = (f) => {
	const c = CHARACTERS[f.char];
	return Object.keys(c.specials).filter((k) => {
		const v = c.moves[c.specials[k]];
		return f.mp >= (v.mp ?? 0) && (v.hits.length || v.shots || v.grab || v.teleport || v.swap || v.warp) && (!v.swap || f.shadow);
	});
};
/** How a combo that began like this can go on, by the book: the next step and how much there is still to win. */
function lines(f, path) {
	const out = /* @__PURE__ */ new Map(), done = path ? path.split(" ") : [];
	for (const [line, dmg, mp] of BOOK[f.char] ?? []) {
		const all = line.split(" ");
		if (all.length <= done.length || !done.every((t, i) => t === all[i].split("~")[0])) continue;
		const left = (all.length - done.length) / all.length;
		if (mp * left > f.mp + 25) continue;
		const w = (dmg || 60) * left;
		if (w > (out.get(all[done.length]) ?? 0)) out.set(all[done.length], w);
	}
	return out;
}
var FREE = [
	"idle",
	"walk",
	"run"
];
/** The buttons of a good player, or null: then the plain rules in ai.ts decide (walking up, shooting from afar, waiting his turn, holding a charge). */
function clever(m, f, o, skill, threat, alarm, chance) {
	const s = f.ai, c = CHARACTERS[f.char];
	const ax = Math.abs(o.x - f.x), az = Math.abs(o.z - f.z), free = FREE.includes(f.state);
	if (reeling(f) || DOWN.includes(f.state)) {
		s.tok = "";
		s.path = "";
		s.part = 0;
		return null;
	}
	const start = (tok) => {
		s.tok = tok;
		s.k = 0;
		s.was = "";
		s.wt = 0;
		const d = doing(tok), b = press(f, o, d);
		s.k = d.k;
		s.was = d.was;
		s.wt = d.wt;
		return b;
	};
	if (s.tok === "block" && f.state === "defend") {
		s.tok = "";
		s.part = 0;
		return null;
	}
	if (alarm && f.state === "run" && !s.path && chance() < skill.guard + .2) {
		s.tok = "";
		s.part = 0;
		return Btn.defend;
	}
	if (alarm && (free || f.state === "defend") && !s.path && chance() < skill.guard + .2) {
		s.part = 0;
		return start("block");
	}
	if (s.tok) {
		const d = {
			tok: s.tok,
			k: s.k,
			began: false,
			was: s.was,
			wt: s.wt
		}, b = press(f, o, d);
		s.k = d.k;
		s.was = d.was;
		s.wt = d.wt;
		if (d.began) {
			s.path += (s.path ? " " : "") + s.tok.split("~")[0];
			s.tok = "";
			s.fresh = true;
			return f.state === "air" ? null : 0;
		}
		if (d.k < 0) {
			s.tok = "";
			if (f.state === "move") return 0;
		} else if (LAST[s.tok] && d.k > LAST[s.tok] - 3 && FREE.concat("defend").includes(f.state) && !DOWN.includes(o.state) && !reeling(o)) return ponder(b);
		else return b;
	}
	/** Weighs a third of what he could do in each of three ticks, so that no single tick takes long; the last one picks. While it lasts he keeps on walking. */
	function ponder(b = 0) {
		const open = o.state === "move" && o.t >= skill.react, tok = (t, w) => [t, w];
		if (s.part === 0) {
			s.top = -1e9;
			s.best = "wait";
		}
		const plans = [
			tok("A", 0),
			...f.state !== "run" && ax > 60 ? [tok("rA", -2)] : [],
			...ax > 55 ? [tok("jA", -1)] : [],
			...options(f).map((t) => tok(t, 0)),
			tok("in", ax > 55 ? 2.5 : -1),
			tok("out", -1),
			tok("up", -1),
			tok("down", -1),
			tok("block", threat ? 5 : ax < 95 && (f.x - o.x) * o.face > 0 && f.guard < 22 && chance() < skill.guard * .5 ? 9 : -.5),
			tok("wait", -1.5)
		];
		const mix = open || threat ? [[0, .6], [2, .4]] : [
			[0, .25],
			[1, .35],
			[2, .4]
		];
		plans.forEach(([t, bonus], i) => {
			if (i % 3 !== s.part) return;
			let w = bonus - (t === s.last && !LAST[t] ? 5 : 0) + chance() * skill.slip;
			const long = Math.min(54, Math.max(32, (c.moves[c.specials[t]]?.ticks ?? 0) + 14));
			for (const [how, share] of mix) {
				const r = trial(m, f, o, t, how, skill.react, long);
				w += share * (r.gain - r.mp * .04);
			}
			if (w > s.top) {
				s.top = w;
				s.best = t;
			}
		});
		if (++s.part < 3) return b;
		s.part = 0;
		if (!LAST[s.best]) s.last = s.best;
		return start(s.best);
	}
	if ((f.state === "move" && f.landed && s.fresh || free && s.path) && reeling(o) && f.freeze <= 0) {
		s.fresh = false;
		if (chance() > skill.combo) {
			s.path = "";
			return f.state === "move" ? 0 : null;
		}
		const book = lines(f, s.path), all = /* @__PURE__ */ new Set([
			...book.keys(),
			...c.moves[f.move]?.next || free || c.moves[f.move]?.chase ? ["A"] : [],
			...options(f),
			...free ? ["rA"] : ["J"]
		]);
		let best = "", top = 0;
		for (const tok of all) {
			const t = trial(m, f, o, tok, 1, 0, 44);
			if (t.dealt <= 0) continue;
			const w = t.gain + (book.get(tok) ?? 0) * .8 - t.mp * .05;
			if (w > top) {
				top = w;
				best = tok;
			}
		}
		if (best) return start(best);
		if (f.state === "move") return null;
		s.path = "";
	}
	if (f.state === "move") return /^slash\d$/.test(f.move) && !f.landed ? 0 : f.landed && s.fresh && o.state === "defend" ? (s.fresh = false, 0) : null;
	if (!free) return null;
	if (!reeling(o)) s.path = "";
	const near = ax < (o.state === "run" && (f.x - o.x) * o.face > 0 ? 240 : c.eager ? 125 : 175) && az < 60;
	if (DOWN.includes(o.state) || !near && !threat) {
		s.part = 0;
		return null;
	}
	return ponder();
}
// src/sim/ai.ts
var up = (h) => (_, o) => o.y > h;
var low = (_, o) => o.y <= 30;
var hurt = (f, _, m) => m.fighters.some((o) => o.team === f.team && o.hp > 0 && !o.summon && o.hp < CHARACTERS[o.char].hp * .65);
var HABITS = {
	keenban: [[
		"DFA",
		80,
		210,
		14,
		30,
		.02,
		low
	]],
	keenhunt: [[
		"DFJ",
		120,
		300,
		46,
		60,
		.02,
		low
	]],
	keenthai: [
		[
			"DUA",
			0,
			66,
			16,
			50,
			.08,
			up(20)
		],
		[
			"DUA",
			0,
			62,
			15,
			50,
			.01,
			low
		],
		[
			"DFJ",
			105,
			230,
			15,
			60,
			.022,
			low
		]
	],
	keentitan: [
		[
			"A",
			0,
			420,
			60,
			0,
			.35,
			(f, _, m) => !!ballOf(m, f, true)
		],
		[
			"DVJ",
			70,
			420,
			60,
			20,
			.05,
			(f, _, m) => !!ballOf(m, f, false)
		],
		[
			"DUA",
			0,
			80,
			18,
			50,
			.12,
			up(20)
		],
		[
			"DUA",
			0,
			72,
			16,
			110,
			.01,
			low
		],
		[
			"DVA",
			0,
			72,
			15,
			80,
			.045,
			low
		],
		[
			"DFA",
			120,
			340,
			12,
			50,
			.03,
			low
		],
		[
			"DFJ",
			130,
			330,
			34,
			60,
			.026,
			low
		],
		[
			"DUJ",
			110,
			290,
			16,
			70,
			.02,
			low
		]
	],
	keenbear: [[
		"DVA",
		0,
		66,
		15,
		60,
		.07,
		low
	], [
		"DFA",
		90,
		230,
		15,
		40,
		.022,
		low
	]],
	ironhide: [
		[
			"DUA",
			0,
			82,
			20,
			50,
			.1,
			up(20)
		],
		[
			"DUA",
			0,
			82,
			18,
			50,
			.012,
			low
		],
		[
			"DVA",
			0,
			80,
			34,
			90,
			.012
		],
		[
			"DFJ",
			130,
			290,
			16,
			60,
			.035
		],
		[
			"DFA",
			130,
			340,
			60,
			70,
			.022
		]
	],
	urrbot: [
		[
			"DUA",
			0,
			72,
			18,
			50,
			.1,
			up(20)
		],
		[
			"DUA",
			0,
			68,
			16,
			50,
			.012,
			low
		],
		[
			"DFJ",
			60,
			250,
			18,
			90,
			.028,
			low
		],
		[
			"DFA",
			120,
			340,
			14,
			50,
			.03
		]
	],
	dss: [
		[
			"DUA",
			0,
			80,
			18,
			70,
			.12,
			up(20)
		],
		[
			"DUA",
			0,
			74,
			16,
			120,
			.014,
			low
		],
		[
			"DVA",
			0,
			96,
			16,
			90,
			.025,
			low
		],
		[
			"DFA",
			130,
			360,
			14,
			50,
			.026
		]
	],
	benniwr: [
		[
			"DUJ",
			0,
			72,
			18,
			80,
			.12,
			up(20)
		],
		[
			"DUJ",
			0,
			66,
			16,
			130,
			.012,
			low
		],
		[
			"DVA",
			0,
			92,
			16,
			100,
			.022,
			low
		],
		[
			"DFJ",
			90,
			220,
			15,
			60,
			.03
		],
		[
			"DUA",
			90,
			320,
			18,
			250,
			.03,
			low
		],
		[
			"DFA",
			130,
			360,
			14,
			45,
			.022
		]
	],
	eisomarto: [
		[
			"DUA",
			0,
			80,
			20,
			70,
			.12,
			up(20)
		],
		[
			"DUA",
			0,
			74,
			18,
			110,
			.012,
			low
		],
		[
			"DVA",
			40,
			130,
			16,
			70,
			.028,
			low
		],
		[
			"DUJ",
			40,
			240,
			90,
			170,
			.014
		],
		[
			"DFJ",
			120,
			360,
			40,
			60,
			.026
		],
		[
			"DFA",
			110,
			340,
			13,
			50,
			.028
		]
	],
	darthnox: [
		[
			"DVA",
			0,
			75,
			20,
			75,
			.12,
			up(30)
		],
		[
			"DVA",
			0,
			75,
			20,
			75,
			.012,
			low
		],
		[
			"DUA",
			0,
			65,
			16,
			140,
			.02
		],
		[
			"DFA",
			140,
			400,
			14,
			120,
			.03
		],
		[
			"DFJ",
			90,
			200,
			16,
			150,
			.025
		]
	],
	kries: [
		[
			"DVJ",
			0,
			80,
			16,
			110,
			.09,
			up(20)
		],
		[
			"DVJ",
			0,
			80,
			16,
			110,
			.018,
			low
		],
		[
			"DUAA",
			0,
			90,
			28,
			120,
			.012
		],
		[
			"DFA",
			60,
			170,
			14,
			80,
			.025
		],
		[
			"DFJ",
			90,
			280,
			16,
			120,
			.03
		],
		[
			"DVA",
			130,
			440,
			60,
			220,
			.03,
			(f, o) => f.face * (o.x - f.x) > 0
		]
	],
	mathilde: [
		[
			"DVA",
			0,
			80,
			16,
			70,
			.1,
			up(20)
		],
		[
			"DVA",
			0,
			80,
			16,
			70,
			.012,
			low
		],
		[
			"DFA",
			90,
			205,
			12,
			80,
			.026
		],
		[
			"DUA",
			160,
			520,
			70,
			150,
			.03
		],
		[
			"DUJ",
			60,
			200,
			22,
			190,
			.03
		],
		[
			"DVJ",
			180,
			700,
			190,
			300,
			.02,
			(f, _, m) => !m.fighters.some((o) => o.team === f.team && o.summon)
		],
		[
			"DJA",
			90,
			210,
			16,
			60,
			.02
		],
		[
			"DFJ",
			0,
			74,
			16,
			60,
			.05,
			up(10)
		],
		[
			"DFJ",
			0,
			80,
			15,
			90,
			.012,
			low
		]
	],
	cod1eh: [
		[
			"DFA",
			110,
			300,
			30,
			60,
			.016
		],
		[
			"DVA",
			90,
			215,
			14,
			80,
			.03
		],
		[
			"DVJ",
			120,
			480,
			150,
			180,
			.02
		],
		[
			"DUJ",
			0,
			90,
			40,
			130,
			.015
		],
		[
			"DJA",
			0,
			60,
			14,
			140,
			.04
		]
	],
	j4jc3: [
		[
			"DUA",
			0,
			72,
			18,
			90,
			.04
		],
		[
			"DVJ",
			30,
			100,
			18,
			120,
			.02
		],
		[
			"DFA",
			90,
			210,
			16,
			70,
			.04
		],
		[
			"DVA",
			80,
			170,
			34,
			120,
			.03
		],
		[
			"DFJ",
			60,
			180,
			20,
			120,
			.025
		],
		[
			"DJA",
			120,
			600,
			22,
			200,
			.02
		]
	],
	sjo: [
		[
			"DVA",
			0,
			70,
			16,
			90,
			.12,
			up(20)
		],
		[
			"DVA",
			0,
			62,
			14,
			180,
			.014,
			low
		],
		[
			"DUA",
			0,
			62,
			16,
			90,
			.05,
			low
		],
		[
			"DFJ",
			50,
			150,
			14,
			110,
			.045,
			low
		],
		[
			"DFA",
			90,
			250,
			14,
			130,
			.05
		],
		[
			"DVJ",
			50,
			130,
			16,
			130,
			.02
		]
	],
	jeth: [
		[
			"DUA",
			0,
			86,
			18,
			80,
			.2,
			up(20)
		],
		[
			"DUA",
			0,
			78,
			16,
			160,
			.015,
			low
		],
		[
			"DVA",
			0,
			84,
			24,
			90,
			.03
		],
		[
			"DFA",
			110,
			330,
			14,
			60,
			.045
		],
		[
			"DFJ",
			90,
			250,
			14,
			120,
			.045,
			low
		],
		[
			"DVJ",
			80,
			420,
			150,
			220,
			.018,
			(f, _, m) => !m.shots.some((s) => s.owner === f.id && s.kind === "bug")
		]
	],
	cragg: [
		[
			"DJA",
			0,
			420,
			190,
			0,
			.1,
			(f) => f.hp <= CHARACTERS.cragg.hp / 2
		],
		[
			"DUA",
			0,
			82,
			18,
			80,
			.14,
			up(20)
		],
		[
			"DUA",
			0,
			76,
			16,
			160,
			.012,
			low
		],
		[
			"DVA",
			0,
			84,
			30,
			80,
			.02,
			low
		],
		[
			"DUJ",
			0,
			66,
			15,
			120,
			.035,
			low
		],
		[
			"DFA",
			60,
			150,
			16,
			100,
			.03
		],
		[
			"DVJ",
			105,
			165,
			18,
			150,
			.02,
			(f, _, m) => !m.pillars.some((p) => p.owner === f.id)
		]
	],
	craggex: [
		[
			"DUA",
			0,
			76,
			18,
			90,
			.12,
			up(20)
		],
		[
			"DUA",
			0,
			70,
			16,
			180,
			.012,
			low
		],
		[
			"DUJ",
			0,
			62,
			15,
			110,
			.05,
			low
		],
		[
			"DFA",
			90,
			230,
			16,
			90,
			.03
		],
		[
			"DVA",
			60,
			210,
			16,
			90,
			.025,
			low
		],
		[
			"DFJ",
			110,
			240,
			18,
			100,
			.02
		],
		[
			"DVJ",
			180,
			420,
			16,
			100,
			.025
		]
	],
	briefkees: [
		[
			"DUA",
			0,
			80,
			18,
			80,
			.12,
			up(20)
		],
		[
			"DUA",
			0,
			74,
			16,
			80,
			.05,
			low
		],
		[
			"DVA",
			0,
			62,
			15,
			100,
			.05,
			low
		],
		[
			"DFA",
			80,
			170,
			15,
			70,
			.028
		],
		[
			"DFJ",
			110,
			280,
			16,
			130,
			.03,
			low
		],
		[
			"DFJ",
			90,
			420,
			18,
			130,
			.12,
			(f, _, m) => m.shots.some((s) => s.team !== f.team && SHOTS[s.kind].dmg > 0 && !!SHOTS[s.kind].vx && (s.x - f.x) * s.face < 0 && Math.abs(s.z - f.z) < 24)
		],
		[
			"DUJ",
			20,
			95,
			24,
			130,
			.03,
			low
		],
		[
			"DJA",
			0,
			100,
			24,
			100,
			.012
		],
		[
			"DVJ",
			130,
			900,
			190,
			60,
			.05,
			(f) => f.cash > 5 && f.hp < 380
		]
	],
	iamkaos: [
		[
			"DUJ",
			0,
			85,
			60,
			135,
			.09,
			(f, o) => o.state !== "hurt" && o.state !== "dizzy" && o.state !== "fall"
		],
		[
			"DUJ",
			0,
			900,
			190,
			380,
			.02,
			(f, _, m) => !f.giftT && m.fighters.some((o) => o !== f && o.team === f.team && o.hp > 0)
		],
		[
			"DVJ",
			0,
			190,
			80,
			260,
			.04,
			(f) => !f.bubble
		],
		[
			"DFA",
			80,
			330,
			15,
			110,
			.06
		],
		[
			"DVA",
			45,
			190,
			40,
			190,
			.1,
			(f, _, m) => !m.shots.some((s) => s.owner === f.id && s.kind === `ktotem${f.style}`)
		],
		[
			"DUA",
			90,
			260,
			17,
			290,
			.08,
			(f, _, m) => !m.shots.some((s) => s.owner === f.id && s.kind.startsWith("kdisc"))
		],
		[
			"DJA",
			130,
			900,
			190,
			20,
			.02
		],
		[
			"DJA",
			110,
			900,
			190,
			60,
			.03,
			(f, _, m) => m.shots.some((s) => s.owner === f.id && s.kind === `ktotem${f.style}`)
		]
	],
	godschalk: [
		[
			"DFA",
			110,
			290,
			13,
			190,
			.06
		],
		[
			"DUA",
			130,
			600,
			120,
			200,
			.055
		],
		[
			"DUJ",
			150,
			900,
			190,
			260,
			.05,
			hurt
		],
		[
			"DVA",
			220,
			900,
			190,
			160,
			.02,
			(f) => f.hp < 330
		],
		[
			"DVJ",
			90,
			230,
			24,
			80,
			.04
		],
		[
			"DJA",
			0,
			110,
			40,
			170,
			.045
		],
		[
			"DFJ",
			0,
			60,
			14,
			80,
			.05,
			low
		]
	]
};
/** How good he is. Everybody sees a blow only after `react` ticks, like a person, and presses the same buttons as a player;
*  a better one reads more of them, uses every opening and carries on only when he hits. */
var keys = (input, toward) => {
	const k = {
		D: Btn.defend,
		F: toward,
		U: Btn.up,
		V: Btn.down,
		A: Btn.attack,
		J: Btn.jump
	};
	return [...input].map((c) => k[c]);
};
var GRABS = {
	sjo: "DUA",
	cragg: "DUJ",
	craggex: "DUJ",
	briefkees: "DVA",
	godschalk: "DFJ",
	keenbear: "DVA",
	keentitan: "DVA"
};
var GRUNT = {
	react: 8,
	guard: .45,
	wary: .05,
	punish: .1,
	string: .5,
	special: 0
};
var HERO = {
	react: 5,
	guard: .75,
	wary: .2,
	punish: .3,
	string: .85,
	special: .3,
	mind: {
		react: 5,
		slip: 3,
		combo: .95,
		guard: .6
	}
};
var CHIEF = {
	react: 5,
	guard: .8,
	wary: .22,
	punish: .42,
	string: .92,
	special: .55,
	mind: {
		react: 5,
		slip: 3,
		combo: .95,
		guard: .6
	}
};
var RAGING = {
	react: 4,
	guard: .85,
	wary: .22,
	punish: .6,
	string: .95,
	special: .75,
	mind: {
		react: 4,
		slip: 2,
		combo: 1,
		guard: .5
	}
};
var headOf = (f) => {
	const c = CHARACTERS[f.char];
	return c.boss ? f.rage > 1 ? RAGING : CHIEF : c.grunt || f.summon ? GRUNT : HERO;
};
var lastHit = (o) => {
	const v = CHARACTERS[o.char].moves[o.move];
	return v ? Math.max(0, ...v.hits.map((h) => h.to), ...(v.shots ?? []).map((s) => s.at)) : 0;
};
/** He has swung and cannot take it back yet, or he is reeling. */
var isOpen = (o) => o.y <= 5 && (o.state === "hurt" || o.state === "dizzy" || o.state === "move" && o.t > lastHit(o) + 1 && CHARACTERS[o.char].moves[o.move].ticks - o.t > 4);
/** What is about to hit him: who or what (id), how far along it is, and whether it flies. */
function danger(m, f) {
	for (const o of m.fighters) {
		if (o.team === f.team || o.hp <= 0 || o.state !== "move") continue;
		const v = CHARACTERS[o.char].moves[o.move];
		if (!v?.hits.length) continue;
		const end = Math.max(...v.hits.map((h) => h.to)), gap = (f.x - o.x) * o.face;
		if (o.t > end + 1 || gap < -40) continue;
		const reach = Math.max(...v.hits.map((h) => h.box[1])) + (v.drive ?? []).reduce((a, d) => a + d.vx * Math.max(0, Math.min(d.to, end) - Math.max(d.from, o.t)), 0);
		if (gap < Math.min(230, reach) + 18 && Math.abs(o.z - f.z) < Math.max(...v.hits.map((h) => h.z ?? 16)) + 6) return {
			id: o.id,
			t: o.t,
			flies: false,
			x: o.x,
			z: o.z
		};
	}
	for (const s of m.shots) {
		const k = SHOTS[s.kind];
		if (s.team === f.team || s.dead || k.heal || k.ends || !k.dmg || Math.abs(s.z - f.z) > k.z + 8) continue;
		const gap = (f.x - s.x) * s.face;
		if (k.vx ? gap > -10 && gap < Math.abs(s.vx || k.vx) * 13 + 40 : gap > k.box[0] - 14 && gap < k.box[1] + 14) return {
			id: 1e3 + s.id,
			t: s.t,
			flies: true,
			x: s.x,
			z: s.z
		};
	}
	return null;
}
function think(m, f) {
	const b = decide(m, f), sides = b & (Btn.left | Btn.right);
	if (!sides || !m.pillars.length || f.ai.buttons || ![
		"idle",
		"walk",
		"run"
	].includes(f.state)) return b;
	const dir = sides === Btn.right ? 1 : -1, p = m.pillars.find((q) => (q.x - f.x) * dir > 0 && Math.abs(q.x - f.x) < 80 && Math.abs(q.z - f.z) < 19);
	if (!p) return b;
	if (p.team !== f.team && f.face === dir && random(m) < .03) return Btn.attack;
	const room = (f.z === p.z ? p.z < m.depth / 2 : f.z > p.z) ? p.z + 20 <= m.depth : p.z - 20 < 0;
	return b & ~(Btn.up | Btn.down) | (room ? Btn.down : Btn.up);
}
function decide(m, f) {
	if (f.hp <= 0) return 0;
	if (m.tick < 40 || m.winner !== -1) return 0;
	if (m.stage?.open && f.team === 0) {
		const all = STAGES[m.stage.n].exits, by = m.fighters.filter((o) => o !== f && o.team === 0 && !o.summon && !o.cpu && o.hp > 0), i = Math.max(0, ...by.map((o) => exitAt(m.stage.n, o))), e = all[i];
		if (by.length && exitAt(m.stage.n, by[0]) < 0) return 0;
		if (exitAt(m.stage.n, f) === i) return 0;
		const dx = e.x - f.x, dz = e.z - f.z;
		return (Math.abs(dx) > 12 ? dx > 0 ? Btn.right : Btn.left : 0) | (Math.abs(dz) > (e.how === "up" ? 1 : 6) && e.how !== "on" ? dz > 0 ? Btn.down : Btn.up : 0);
	}
	const queue = f.ai.buttons;
	if (queue) {
		if (m.tick % 2) return 0;
		f.ai.buttons = Math.floor(queue / 128);
		return queue % 128;
	}
	if (m.stage && f.team === 1 && f.x > m.stage.gate - 44 && (f.state === "idle" || f.state === "walk" || f.state === "run")) return Btn.left;
	let foe = null, best = 1e9;
	for (const o of m.fighters) {
		if (o.team === f.team || o.hp <= 0) continue;
		const d = Math.abs(o.x - f.x) + Math.abs(o.z - f.z) * 2 + 140 * m.fighters.filter((a) => a !== f && a.team === f.team && a.hp > 0 && !a.summon && Math.abs(a.x - o.x) < 110 && Math.abs(a.z - o.z) < 40).length;
		if (d < best) {
			best = d;
			foe = o;
		}
	}
	if (!foe) return 0;
	const goal = foe, boss = !!CHARACTERS[f.char].boss, grunt = !!CHARACTERS[f.char].grunt && !boss;
	const waiting = !f.summon && !boss && (grunt || (Math.floor(m.tick / 50) + f.id) % 4 > 0) && m.fighters.filter((a) => a !== f && a.team === f.team && a.hp > 0 && !a.summon && ![
		"fall",
		"lie",
		"getup",
		"wall"
	].includes(a.state) && Math.abs(a.x - goal.x) < 120 && Math.abs(a.x - goal.x) < Math.abs(f.x - goal.x)).length > (grunt ? 1 : 0);
	const dx = foe.x - f.x, dz = foe.z - f.z;
	const ax = Math.abs(dx), az = Math.abs(dz);
	const toward = dx > 0 ? Btn.right : Btn.left, away = dx > 0 ? Btn.left : Btn.right;
	const seq = (...b) => {
		let q = 0;
		for (let i = b.length - 1; i >= 0; i--) q = q * 128 + b[i];
		f.ai.buttons = q;
		return 0;
	};
	const chance = (p) => random(m) < p;
	const ready = f.state === "idle" || f.state === "walk" || f.state === "run";
	const head = headOf(f), open = isOpen(foe), peril = danger(m, f), threat = !!peril && !peril.flies, incoming = !!peril?.flies;
	if (peril) {
		if (peril.id !== f.ai.seen || peril.t < f.ai.seenT || f.ai.at < m.tick - 45) {
			f.ai.seen = peril.id;
			f.ai.at = m.tick + head.react + Math.floor(random(m) * 4);
			f.ai.plan = f.state === "defend" ? 1 : chance(head.guard) ? peril.flies && head !== GRUNT && chance(.4) ? 2 : 1 : 0;
		}
		f.ai.seenT = peril.t;
	} else f.ai.plan = 0;
	if (head.mind && !waiting) {
		const b = clever(m, f, foe, head.mind, !!peril, !!peril && f.ai.plan > 0 && m.tick === f.ai.at, () => random(m));
		if (b !== null) return b;
	}
	if (f.state === "hurt" || f.state === "getup") {
		if (f.t <= 1) f.ai.cover = ax < 130 && az < 30 && chance(head.guard);
		return f.ai.cover && f.t > 2 ? Btn.defend | (f.face * dx < 0 ? toward : 0) : 0;
	}
	if (f.state === "defend") {
		if (peril || f.t < 10) return Btn.defend | (peril && (peril.x - f.x) * f.face < -8 ? peril.x > f.x ? Btn.right : Btn.left : 0);
		if (foe.state === "move" && !open && ax < 110 && az < 24 && f.t < 40) return Btn.defend;
		return 0;
	}
	if (ready && peril && f.ai.plan && m.tick >= f.ai.at) {
		if (m.tick === f.ai.at) {
			if (f.mp >= 100 && (f.char === "darthnox" || f.shadow) && chance(.2)) return seq(Btn.defend, Btn.jump, Btn.attack);
			if (f.char === "jeth" && incoming && f.mp >= 100 && chance(.25)) return seq(Btn.defend, Btn.down, Btn.attack);
			if (f.char === "sjo" && threat && f.mp >= 90 && chance(.25)) return seq(Btn.defend, Btn.jump, Btn.attack);
			if (f.char === "cragg" && incoming && !f.shield && f.mp >= 80 && chance(.35)) return seq(Btn.defend, toward, Btn.jump);
		}
		if (f.ai.plan === 1) return Btn.defend | (f.face * (peril.x - f.x) < 0 ? peril.x > f.x ? Btn.right : Btn.left : 0);
		return f.z > peril.z ? f.z > m.depth - 24 ? Btn.up : Btn.down : f.z < 24 ? Btn.down : Btn.up;
	}
	if (ready && !open && foe.state !== "lie" && foe.state !== "getup" && !f.summon && ax < 80 && az < 18 && (f.x - foe.x) * foe.face > 0 && foe.state !== "move" && foe.state !== "defend" && !(f.guard > 25) && chance(head.wary * (foe.state === "run" ? 2.5 : 1))) return Btn.defend | (f.face * dx < 0 ? toward : 0);
	if (ready && open && !waiting && f.invuln <= 0 && az < 15 && ax < 82 && f.state !== "run") {
		if (f.face * dx < 0) return toward;
		if (ax > 58) {
			if (chance(head.punish)) return Btn.attack;
			return toward;
		}
		if (chance(head.punish)) return Btn.attack;
	} else if (ready && open && !waiting && head !== GRUNT && az < 30 && ax > 95 && ax < 230 && f.state !== "run" && chance(head.punish * .4)) return seq(toward, toward);
	if (f.state === "move" && f.move === "surge") return f.charge < 40 && ax > 40 && chance(.93) ? Btn.attack : 0;
	if (f.state === "move" && f.move === "deadline") return f.charge < 40 && (ax > 110 || foe.state === "lie" || foe.state === "getup" || foe.state === "dizzy") && chance(.95) ? Btn.jump : 0;
	if (f.state === "move" && f.move === "takeover") return az > 8 ? dz > 0 ? Btn.down : Btn.up : 0;
	if (f.state === "move" && f.move === "lariat") return ax > 40 ? toward | (az > 8 ? dz > 0 ? Btn.down : Btn.up : 0) : 0;
	if (f.state === "move" && f.move === "turn") return f.t < 14 && f.charge < 45 && (ax > 70 || foe.state === "lie" || foe.state === "getup" || foe.state === "dizzy") && chance(.95) ? Btn.jump : 0;
	if (f.state === "move" && f.move === "flip") return f.landed && ax < 100 && m.tick % 3 === 0 && chance(.35) ? Btn.attack : 0;
	if (f.state === "move" && f.move === "tiger") return f.landed && f.mp > 120 && ax < 90 && foe.y > 10 && m.tick % 3 === 0 && chance(.4) ? Btn.attack : 0;
	if (f.state === "move" && f.char === "mathilde" && f.t > 9 && foe.y > 0 && ax < 170) {
		if (f.move === "slash4" && f.landed && f.t > 10 && m.tick % 3 === 0 && chance(.5)) return seq(...keys(f.mp >= 60 && chance(.5) ? "DVA" : "DFJ", toward));
		if ([
			"extend",
			"whirl",
			"launcher"
		].includes(f.move) && chance(.3)) return Btn.jump;
		if (f.move.startsWith("vault") && ax < 85 && chance(.4)) return Btn.attack;
	}
	if (f.state === "move" && f.move.startsWith("hammer")) return f.t > 18 && ax < 120 && az < 22 && foe.state !== "lie" && foe.state !== "getup" && m.tick % 3 === 0 && chance(.5) ? Btn.attack : 0;
	if (f.state === "move" && (f.move === "shoot" || f.move.startsWith("throw"))) return ax < 300 && az < 14 && m.tick % 4 === 0 && chance(f.char === "cod1eh" ? .2 : f.ammo > 0 ? .5 : .08) ? Btn.attack : 0;
	if (f.char === "briefkees" && f.state === "move") {
		const go = (k, mp, p) => f.mp >= mp && chance(p) ? seq(...keys(k, toward)) : 0, smash = !foe.rep.overhead, grip = !foe.rep.sign, beat = m.tick % 3 === 0;
		if (f.move === "slash1" && f.landed && f.t > 5 && foe.state !== "defend" && beat && chance(.7)) return Btn.attack;
		if (f.move === "slash2" && f.landed && foe.state === "hurt" && f.t > 5 && beat) {
			if (smash && f.mp >= 70 && chance(.6)) return go("DUA", 70, 1);
			if (grip && f.mp >= 90 && chance(.4)) return go("DVA", 90, 1);
		}
		if (f.move === "stamp" && f.t >= 18 && beat) {
			if (smash && f.mp >= 70 && chance(.6)) return go("DUA", 70, 1);
			if (f.mp >= 130 && chance(.3)) return go("DFJ", 130, 1);
		}
	}
	if (f.char === "briefkees" && ready && foe.state === "fall" && f.combo === 0 && foe.combo > 0 && ax < 75 && az < 16 && foe.y < 75 && foe.vy < 4) {
		if (f.face * dx < 0) return toward;
		if (m.tick % 2 === 0) {
			if (!foe.rep.sign && f.mp >= 90 && foe.y < 55 && chance(.25)) return seq(...keys("DVA", toward));
			if (chance(.5)) return Btn.attack;
		}
	}
	if ((f.char === "briefkees" || f.char === "j4jc3") && f.state === "move") {
		if (f.move === (f.char === "briefkees" ? "overhead" : "slash3")) return f.landed && f.t > 8 && m.tick % 3 === 0 && chance(f.char === "briefkees" ? .75 : .35) ? Btn.jump : 0;
		if (f.move === "follow" || f.move === "air1") return m.tick % 3 === 0 && ax < 110 && chance(.6) ? Btn.attack : 0;
	}
	if (CHARACTERS[f.char].boss && f.state === "move") {
		if (CHARACTERS[f.char].moves[f.move].chase) {
			if (f.landed && f.t > 8 && foe.y > 0 && ax < 95 && m.tick % 3 === 0 && chance(head.string * .45)) return Btn.jump;
			if (f.move !== "flip") return 0;
		}
		if (f.move === "follow" || f.move === "air1") return m.tick % 3 === 0 && ax < 110 && chance(.55) ? Btn.attack : 0;
	}
	if (f.state === "move" && f.move === "landslide") return f.landed && f.t > 9 && foe.y > 0 && ax < 80 && m.tick % 3 === 0 && chance(.5) ? Btn.attack : 0;
	if (f.char === "kries" && f.state === "move") {
		if (f.move === "launch" || f.move === "chase" || f.move.startsWith("air")) return m.tick % 3 === 0 && ax < 110 && chance(.6) ? Btn.attack : 0;
		if (f.landed && f.move !== "slash5" && m.tick % 4 === 0 && ax < 60 && chance(.12)) return Btn.attack | Btn.up;
	}
	if (f.state === "move" && f.landed && foe.state === "hurt" && f.move.startsWith("slash") && f.move !== "slash1" && m.tick % 5 === 0 && chance(head.special)) {
		const fit = (HABITS[f.char] ?? []).filter(([, lo, hi, reach, mp, , when]) => ax >= lo - 10 && ax <= Math.max(hi, 90) && lo < 80 && az <= reach && f.mp >= mp && (!when || when(f, foe, m)));
		if (fit.length) return seq(...keys(fit[Math.floor(random(m) * fit.length)][0], toward));
	}
	if (f.state === "move") return /^slash[1-4]$/.test(f.move) && !!CHARACTERS[f.char].moves[f.move].next && ax < 90 && az < 18 && m.tick % 4 === 0 && chance(f.landed && foe.state !== "defend" ? head.string : f.t < 5 ? .3 : .12) ? Btn.attack : 0;
	if (f.state === "air" || f.state === "dash") return ax < 85 && az < 18 && chance(.4) ? Btn.attack : 0;
	if (CHARACTERS[f.char].cash && !f.summon && ready && !peril && m.money.length && (ax > 190 || foe.state === "lie" || foe.state === "fall")) {
		let near = 190, go = null;
		for (const b of m.money) {
			const d = Math.abs(b.x - f.x) + Math.abs(b.z - f.z) * 1.6;
			if (b.t > 8 && d < near) {
				near = d;
				go = b;
			}
		}
		if (go) {
			const gx = go.x - f.x, gz = go.z - f.z;
			return (Math.abs(gx) > 12 ? gx > 0 ? Btn.right : Btn.left : 0) | (Math.abs(gz) > 8 ? gz > 0 ? Btn.down : Btn.up : 0);
		}
	}
	const kite = CHARACTERS[f.char].eager;
	if (kite && ready && !peril && !waiting && foe.state !== "lie" && foe.state !== "getup" && foe.y < 30) {
		const room = dx > 0 ? f.x > 230 : f.x < m.width - 230;
		if (ax < 75 && room && foe.state !== "hurt" && foe.state !== "dizzy" && f.state !== "run" && chance(.12)) return seq(away, away);
		if (ax > 34 && ax < 250 && az < 15 && f.state !== "run" && chance(foe.state === "dizzy" ? .7 : kite)) return f.face * dx < 0 ? toward : Btn.attack;
		if (ax < 260 && az > 9 && az < 60 && f.state !== "run" && chance(.5)) return dz > 0 ? Btn.down : Btn.up;
	}
	if (m.tick >= f.ai.until) {
		f.ai.calm = !f.ai.calm && random(m) < .4;
		f.ai.until = m.tick + (f.ai.calm ? 14 : 24) + Math.floor(random(m) * 26);
	}
	const down = foe.state === "lie" || foe.state === "getup" || foe.invuln > 0, rest = (f.ai.calm || waiting) && !f.summon;
	if (ready && f.char === "kries" && foe.state === "lie" && !foe.picked && f.mp >= 75 && ax < 62 && az < 24 && chance(.12)) return seq(Btn.defend, Btn.up, Btn.jump);
	const pace = boss && m.stage ? f.rage > 1 ? 2 : 1.35 : 1;
	if (ready && !down && !f.summon && (!rest || foe.y > 20 || boss && m.stage)) for (const [input, lo, hi, reach, mp, p, when] of HABITS[f.char] ?? []) {
		if (ax < lo || ax > hi || az > reach || f.mp < mp || when && !when(f, foe, m) || !chance(p * pace * (open ? lo >= 80 ? 1.3 : 3 : foe.state === "defend" ? GRABS[f.char] === input ? 3 : .4 : foe.y > 20 ? 1.3 : .9))) continue;
		return seq(...keys(input, toward));
	}
	if (ready && head !== GRUNT && !rest && !down && !peril && foe.state !== "move" && CHARACTERS[f.char].moves.airSlash && ax > 95 && ax < 175 && az < 12 && chance(.012)) return seq(toward | Btn.jump, toward);
	if (m.stage && f.team === 1 && ready) return hunt(m, f, goal, waiting, down);
	const keep = f.char === "godschalk" && !f.ammo || f.char === "cod1eh" && f.mp < 40 ? void 0 : CHARACTERS[f.char].range;
	let b = 0;
	if (down) {
		if (ax < 110) b |= away;
	} else if (rest && f.state !== "run") {
		const stay = waiting ? 170 : 95;
		if (ax < stay - 15) b |= away;
		else if (ax > stay + 40) b |= toward;
		else if (f.face * dx < 0) b |= toward;
		if (waiting) return b;
	} else if (f.state === "run" && CHARACTERS[f.char].eager && f.face * dx < 0) {
		if (ax < 200 && (dx > 0 ? f.x > 110 : f.x < m.width - 110)) b |= az < 40 ? f.z > m.depth / 2 ? Btn.up : Btn.down : 0;
		else b |= toward;
	} else if (f.state === "run") {
		if (f.face * dx < 0) b |= toward;
		else if (ax < 95 && az < 18 && chance(.4)) b |= Btn.attack;
		else if (ax < 60) b |= away;
	} else if (keep && CHARACTERS[f.char].eager && ready && ax < 125 && ax > 30 && foe.state !== "dizzy" && (dx > 0 ? f.x > 260 : f.x < m.width - 260) && chance(.12)) return seq(away, away);
	else if (keep && ax < keep[0] && foe.state !== "dizzy" && foe.state !== "wall" && f.x > 90 && f.x < m.width - 90 && ax > 40) b |= away;
	else if (keep && ax < keep[1] + 60 && ax > keep[0]) {
		if (f.face * dx < 0) b |= toward;
		else if (az < 12 && chance(CHARACTERS[f.char].eager ?? (grunt ? .05 : f.char === "cod1eh" ? .05 : f.ammo > 0 ? .24 : .02))) b |= Btn.attack;
		if (ax > keep[1]) b |= toward;
	} else if (ax > 260 && az < 60 && chance(.05)) return seq(toward, toward);
	else if (ax > 52) b |= toward;
	if (az > 7 && f.state !== "run") b |= dz > 0 ? Btn.down : Btn.up;
	if (ready && !down && !rest && ax < 78 && az < 15 && f.state !== "run") {
		if (f.face * dx < 0) b |= toward;
		else if (chance(grunt ? .07 : boss ? .12 : .22)) b |= Btn.attack;
	}
	return b;
}
/** Enemies of stage mode want one thing: the hero. They never walk off; who has to wait for his turn circles close by,
*  the archer looks for a free line, and everybody else goes in. */
function hunt(m, f, foe, waiting, down) {
	const c = CHARACTERS[f.char], dx = foe.x - f.x, dz = foe.z - f.z, ax = Math.abs(dx), az = Math.abs(dz), toward = dx > 0 ? Btn.right : Btn.left, ahead = f.face * dx > 0, chance = (p) => random(m) < p;
	const lane = az > 6 ? dz > 0 ? Btn.down : Btn.up : 0;
	if (f.state === "run") {
		if (!ahead) return toward;
		return ax < 92 && az < 18 && !down && chance(.35) ? Btn.attack : ax < 46 ? toward === Btn.right ? Btn.left : Btn.right : lane;
	}
	if (ax > 230 && chance(waiting ? .03 : .07)) {
		f.ai.buttons = toward * 128 + toward;
		return 0;
	}
	let b = ax > (c.range && !waiting ? c.range[1] - 40 : waiting ? 92 + f.id % 3 * 22 : down ? 58 : 44) ? toward : ahead ? 0 : toward;
	if (waiting && ax < 150) {
		if (m.tick % 90 < 45 === (f.id % 2 === 0) && f.z > 14) b |= Btn.up;
		else if (f.z < m.depth - 14) b |= Btn.down;
		return b;
	}
	b |= lane;
	if (down) return b;
	if (c.range && ahead && ax > 70 && ax < c.range[1] + 30 && az < 12) return chance(.07) ? Btn.attack : b;
	if (ahead && ax < (c.boss ? 88 : 74) && az < 15 && chance(c.boss ? f.rage > 1 ? .24 : .16 : .075)) return Btn.attack;
	return b;
}
// src/sim/sim.ts
var GRAVITY = 1.7;
var body = (f) => {
	const k = sizeOf(f);
	return [
		-17 * k,
		17 * k,
		0,
		(CHARACTERS[f.char].tall ?? 78) * k
	];
};
/** What money does to BriefKees: 1% larger and faster and 1.5% harder blows with every bundle. */
var sizeOf = (f) => 1 + f.cash * .01;
var might = (f) => (1 + f.cash * .015) * (f.giftT > 0 && f.gift === 0 ? 1.1 : 1) * (f.rage > 1 ? RAGE.might : 1);
/** IamKaos: what the elements do, and the bubble in which time drags. */
var KAOS = {
	bubble: 190,
	gift: 270,
	shock: .3,
	frost: .9,
	wide: 130,
	deep: 62,
	shots: .4,
	calm: .75,
	ache: 15
};
var inBubble = (b, x, z) => b.bubble > 0 && b.hp > 0 && ((x - b.x) / KAOS.wide) ** 2 + ((z - b.z) / KAOS.deep) ** 2 < 1;
/** The share of a blow that gets through to him: frost armor, and a friend's bubble round him. */
var soft = (m, o) => (o.giftT > 0 && o.gift === 1 ? KAOS.frost : 1) * (m.fighters.some((b) => b.team === o.team && inBubble(b, o.x, o.z)) ? KAOS.calm : 1);
/** Damage that comes bit by bit over about four seconds. It never beats anybody by itself. */
function hurts(o, dmg, is) {
	if (dmg <= 0 || o.hp <= 0) return;
	o.ache = Math.min(60, o.ache + dmg);
	o.acheBy = Math.max(1, Math.round(o.ache / 8));
	o.acheIs = is;
}
var GRIT = 180;
var MONEY = {
	life: 270,
	lasts: 270,
	runsOut: 9,
	most: 40
};
/** The bandits and hunters of stage mode are on their feet again sooner, and can be hit sooner. */
var plain = (f) => !!CHARACTERS[f.char].grunt && !CHARACTERS[f.char].boss;
var LYING_TICKS = 24;
var EDGE = 42;
var WALL = {
	speed: 6,
	ticks: 9,
	dmg: 15,
	max: 2,
	vx: 5.5,
	vy: 9
};
var JUGGLE_MAX = 12;
var DAGGERS = 15;
var EARLY = {
	attack: 9,
	jump: 8,
	defend: 6,
	special: 12
};
var GAIN = 9;
var SWAT = [
	"carrot",
	"crescent",
	"staff",
	"star",
	"kunai",
	"arrow",
	"gilt",
	"freekick",
	"banana",
	"smashball",
	"skull",
	"dagger",
	"coin",
	"edge",
	"iceball",
	"fireball",
	"violet",
	"slug",
	"knife",
	"kblast0",
	"kblast1",
	"kblast2",
	"kdrop0",
	"kdrop1",
	"kdrop2",
	"kball0",
	"kball1",
	"kball2"
];
var PLAIN = [
	"slash1",
	"slash2",
	"slash3",
	"slash4",
	"slash5",
	"launch",
	"runSlash"
];
function createMatch(entries, seed) {
	const m = {
		tick: 0,
		rng: seed >>> 0 || 1,
		nextId: 1,
		width: 1600,
		depth: 190,
		fighters: [],
		shots: [],
		pillars: [],
		money: [],
		winner: -1,
		overAt: 0,
		events: []
	};
	const counts = {};
	for (const e of entries) {
		const n = counts[e.team] = (counts[e.team] ?? 0) + 1;
		const size = entries.filter((o) => o.team === e.team).length;
		const side = e.team === 0 ? -1 : 1;
		m.fighters.push(fighter(m, e, m.width / 2 + side * (170 + n % 2 * 40), m.depth * n / (size + 1), side === -1 ? 1 : -1));
	}
	return m;
}
function fighter(m, e, x, z, face) {
	const c = CHARACTERS[e.char];
	return {
		id: m.nextId++,
		char: e.char,
		team: e.team,
		cpu: e.cpu,
		x,
		y: 0,
		z,
		vx: 0,
		vy: 0,
		vz: 0,
		face,
		state: "idle",
		t: 0,
		move: "",
		hits: {},
		hp: c.hp,
		redHp: c.hp,
		mp: 200,
		guard: 0,
		stagger: 0,
		wall: 0,
		juggle: 0,
		invuln: 0,
		freeze: 0,
		buttons: 0,
		taps: [],
		buffer: 0,
		jumpBuf: 0,
		defBuf: 0,
		want: "",
		wantUntil: 0,
		landed: false,
		hurtSide: 0,
		charge: 0,
		shadow: null,
		slow: 0,
		hold: 0,
		ammo: c.magazine ?? 0,
		reload: 0,
		shot: 0,
		shotUntil: 0,
		grit: 0,
		gritT: 0,
		shield: 0,
		shieldLeft: 0,
		iced: 0,
		tally: 0,
		summon: 0,
		cash: 0,
		cashT: 0,
		combo: 0,
		room: 0,
		style: 0,
		gift: 0,
		giftT: 0,
		ache: 0,
		acheBy: 0,
		acheIs: 0,
		bubble: 0,
		jolt: 0,
		rep: {},
		rage: 0,
		picked: 0,
		ai: {
			until: 0,
			buttons: 0,
			calm: false,
			seen: 0,
			seenT: 0,
			at: 0,
			plan: 0,
			cover: false,
			tok: "",
			k: 0,
			was: "",
			wt: 0,
			part: 0,
			best: "",
			last: "",
			top: 0,
			path: "",
			fresh: false
		}
	};
}
var CALM = [
	"idle",
	"walk",
	"run",
	"skid"
];
var RELOAD = 240;
var STARS = {
	cost: 12,
	most: 3
};
var BULLETS = 2;
var REELING = [
	"hurt",
	"fall",
	"wall",
	"lie",
	"held",
	"dizzy"
];
function drill(m, p) {
	for (const f of m.fighters) {
		if (f.summon) continue;
		const c = CHARACTERS[f.char];
		if (!REELING.includes(f.state)) {
			f.hp = f.redHp = c.hp;
			if (f.id === p.dummy) p.over = true;
		}
		if (p.energy) f.mp = c.mp;
	}
}
function score(m, o, dmg, hit) {
	const p = m.practice;
	if (!p || o.id !== p.dummy) return;
	if (p.over) {
		p.over = false;
		p.total = p.hits = 0;
	}
	if (hit) p.last = dmg;
	p.total += dmg;
	p.hits += hit;
	p.best = Math.max(p.best, p.total);
}
function dummyButtons(m, f, does) {
	if (does === "fight") return think(m, f);
	const foe = m.fighters.find((o) => o.team !== f.team && !o.summon);
	if (foe && [
		"idle",
		"walk",
		"defend"
	].includes(f.state)) f.face = foe.x >= f.x ? 1 : -1;
	return does === "block" ? Btn.defend : does === "jump" && f.state === "idle" && f.t > 8 ? Btn.jump : 0;
}
var cloneMatch = (m) => structuredClone(m);
function random(m) {
	let r = m.rng;
	r ^= r << 13;
	r ^= r >>> 17;
	r ^= r << 5;
	m.rng = r >>> 0;
	return m.rng / 4294967296;
}
var clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function emit(m, kind, f, dx = 0, dy = 40, power = 1) {
	m.events.push({
		kind,
		x: f.x + dx * f.face,
		y: f.y + dy,
		z: f.z,
		face: f.face,
		power,
		who: f.id
	});
}
function enter(f, state, move = "") {
	f.state = state;
	f.t = 0;
	f.move = move;
	f.hits = {};
	f.landed = false;
}
var moveOf = (f) => f.state === "move" ? CHARACTERS[f.char].moves[f.move] : null;
/** Advances the match one tick. inputs: buttons held per fighter id (CPU fighters decide for themselves). */
function step(m, inputs) {
	m.tick++;
	m.events = [];
	const held = {};
	for (const f of m.fighters) held[f.id] = m.practice?.dummy === f.id ? dummyButtons(m, f, m.practice.does) : f.cpu ? think(m, f) : inputs[f.id] ?? 0;
	for (const f of m.fighters) control(m, f, held[f.id]);
	for (const f of m.fighters) physics(m, f);
	grips(m);
	for (const f of m.fighters) if (f.shadow) {
		if (++f.shadow.t > 75 || f.hp <= 0) {
			f.shadow = null;
			continue;
		}
		if (f.shadow.t === 4 && f.mp >= DAGGERS) {
			f.mp -= DAGGERS;
			const s = f.shadow;
			for (const [x, y] of [[44, 14], [26, 0]]) m.shots.push({
				id: m.nextId++,
				kind: "dagger",
				owner: f.id,
				team: f.team,
				x: s.x + s.face * x,
				y,
				z: s.z,
				vx: s.face * SHOTS.dagger.vx,
				vy: 0,
				vz: 0,
				off: 0,
				by: "shadow",
				face: s.face,
				t: 0,
				hits: {},
				power: 1,
				dead: false,
				done: false
			});
			m.events.push({
				kind: "throw",
				x: s.x,
				y: 50,
				z: s.z,
				face: s.face,
				power: 1,
				who: f.id
			});
		}
	}
	for (const s of m.shots) fly(m, s);
	earth(m);
	for (const f of m.fighters) attack(m, f);
	for (const s of m.shots) shotHits(m, s);
	clash(m);
	for (const s of m.shots) if (s.dead && s.kind === "case") spill(m, s.x, 40, s.z, SHOTS.case.cash, s.owner);
	cash(m);
	m.shots = m.shots.filter((s) => !s.dead);
	separate(m);
	for (const f of m.fighters) if (f.summon && (--f.summon === 0 || f.hp <= 0 || m.winner !== -1)) {
		f.summon = -1;
		emit(m, "swap", f, 0, 40);
	}
	if (m.fighters.some((f) => f.summon < 0)) m.fighters = m.fighters.filter((f) => f.summon >= 0);
	if (m.practice) drill(m, m.practice);
	if (m.stage) {
		for (const f of m.fighters) if (f.rage === 1 && f.hp > 0 && f.y <= 0 && [
			"idle",
			"walk",
			"run",
			"defend",
			"getup"
		].includes(f.state)) {
			f.rage = 2;
			f.mp = CHARACTERS[f.char].mp;
			f.invuln = Math.max(f.invuln, 24);
			emit(m, "rage", f, 0, 50, 2);
			m.shots.push({
				id: m.nextId++,
				kind: "roar",
				owner: f.id,
				team: f.team,
				x: f.x,
				y: 0,
				z: f.z,
				vx: 0,
				vy: 0,
				vz: 0,
				off: 0,
				by: "rage",
				face: f.face,
				t: 0,
				hits: {},
				power: .6,
				dead: false,
				done: false
			});
		}
	}
	if (m.stage) stageStep(m, (char, x, z, face) => {
		const f = fighter(m, {
			char,
			team: 1,
			cpu: true
		}, x, z, face);
		m.fighters.push(f);
		return f;
	}, () => random(m), (kind, x, z, who) => m.events.push({
		kind,
		x,
		y: 50,
		z,
		face: 1,
		power: 1,
		who
	}));
	else if (m.winner === -1) {
		const alive = [...new Set(m.fighters.filter((f) => f.hp > 0 && !f.summon).map((f) => f.team))];
		if (alive.length <= 1) {
			m.winner = alive.length ? alive[0] : -2;
			m.overAt = m.tick;
		}
	}
}
/** Money falls out of the briefcase, or out of somebody's pockets. */
function spill(m, x, y, z, n, who) {
	for (let i = 0; i < n; i++) m.money.push({
		id: m.nextId++,
		x: clamp(x, EDGE, m.width - EDGE),
		y: Math.max(y, 1),
		z,
		vx: (random(m) - .5) * 9,
		vy: 5 + random(m) * 4,
		vz: (random(m) - .5) * 4,
		t: 0
	});
	if (m.money.length > MONEY.most) m.money.splice(0, m.money.length - MONEY.most);
	m.events.push({
		kind: "spill",
		x,
		y,
		z,
		face: 1,
		power: 1,
		who
	});
}
function cash(m) {
	if (!m.money.length) return;
	const took = (b) => {
		b.t++;
		if (b.y > 0) {
			b.y += b.vy;
			b.vy -= .9;
			b.x = clamp(b.x + b.vx, EDGE, (m.stage?.gate ?? m.width) - EDGE);
			b.z = clamp(b.z + b.vz, 4, m.depth - 4);
			if (b.y <= 0) b.y = 0;
		}
		if (b.t < 10 || b.y > 30) return b.t >= MONEY.life;
		const f = m.fighters.find((o) => CHARACTERS[o.char].cash && !o.summon && o.hp > 0 && o.y < 24 && !REELING.includes(o.state) && o.state !== "getup" && Math.abs(o.x - b.x) < 30 && Math.abs(o.z - b.z) < 17);
		if (!f) return b.t >= MONEY.life;
		f.cash = Math.min(CHARACTERS[f.char].cash, f.cash + 1);
		f.cashT = MONEY.lasts;
		emit(m, "cash", f, 0, 50);
		return true;
	};
	m.money = m.money.filter((b) => !took(b));
}
/** Not more than three balls lie about at once: the oldest one goes. */
function loosen(m, s) {
	const all = m.shots.filter((q) => q.kind === "loose" && q.owner === s.owner && !q.dead);
	if (all.length > 2) all[0].dead = true;
}
/** Shots in flight: arcs, steering, and the ones that stay with their owner. */
function fly(m, s) {
	const k = SHOTS[s.kind];
	if (s.kind === "loose" && s.aim) {
		const o = m.fighters.find((f) => f.id === s.aim);
		if (o && moveOf(o)?.ball) {
			const g = o.x + o.face * 40 - s.x;
			s.x += Math.abs(g) < 12 ? g : Math.sign(g) * Math.max(12, Math.abs(g) * .32);
			s.z += (o.z - s.z) * .35;
			s.y += (6 - s.y) * .3;
			s.face = g > 0 ? 1 : -1;
			s.vx = s.vz = s.vy = 0;
			return;
		}
		s.aim = void 0;
	}
	s.drag = k.vx && !k.follow && !k.heal && m.fighters.some((b) => b.team !== s.team && inBubble(b, s.x, s.z)) ? KAOS.shots : void 0;
	const pace = s.drag ?? 1;
	if (!s.drag || m.tick % 5 < 2) s.t++;
	if (k.totem && s.t >= k.totem.from && (s.t - k.totem.from) % k.totem.every === 0 && s.t < k.life - 8) {
		const q = k.totem;
		let x = s.x + s.face * (q.x ?? 0), z = s.z, best = q.seek ?? 0, foe = !q.seek;
		if (q.seek) for (const o of m.fighters) {
			const d = Math.abs(o.x - s.x) + Math.abs(o.z - s.z);
			if (o.team !== s.team && canBeHit(o) && d < best) {
				best = d;
				x = o.x;
				z = o.z;
				foe = true;
			}
		}
		if (foe) {
			m.shots.push({
				id: m.nextId++,
				kind: q.kind,
				owner: s.owner,
				team: s.team,
				x,
				y: 0,
				z,
				vx: s.face * SHOTS[q.kind].vx,
				vy: 0,
				vz: 0,
				off: 0,
				by: s.by,
				face: s.face,
				t: 0,
				hits: {},
				power: s.power,
				dead: false,
				done: false
			});
			m.events.push({
				kind: q.kind === "kzap" ? "bolt" : "whirl",
				x,
				y: 40,
				z,
				face: s.face,
				power: .4,
				who: s.owner
			});
		}
	}
	if (k.sheds && s.t >= k.sheds.from && (s.t - k.sheds.from) % k.sheds.every === 0 && s.t < k.life - 8) {
		const q = SHOTS[k.sheds.kind], a = (s.t - k.sheds.from) / k.sheds.every * 2.4;
		for (const side of [1, -1]) m.shots.push({
			id: m.nextId++,
			kind: k.sheds.kind,
			owner: s.owner,
			team: s.team,
			x: s.x,
			y: 0,
			z: s.z,
			vx: side * q.vx * (.55 + .45 * Math.abs(Math.cos(a))),
			vy: 0,
			vz: side * 3 * Math.sin(a),
			off: 0,
			by: s.by,
			face: side,
			t: 0,
			hits: {},
			power: s.power,
			dead: false,
			done: false
		});
	}
	if (s.t === k.stop) s.vx = 0;
	if (k.follow) {
		const o = m.fighters.find((f) => f.id === s.owner);
		if (!o || o.state !== "move" || o.move !== s.by || o.hp <= 0) {
			s.dead = true;
			return;
		}
		s.x = o.x + o.face * s.off;
		s.z = o.z;
		s.y = o.y;
	}
	if (k.homing) {
		let goal = null, best = 1e9;
		for (const o of m.fighters) {
			if (o.hp <= 0 || (k.heal ? o.team !== s.team || o.summon : o.team === s.team || !canBeHit(o))) continue;
			const d = k.heal ? o.hp / CHARACTERS[o.char].hp * 1e3 + Math.abs(o.x - s.x) * .01 : Math.abs(o.x - s.x) + Math.abs(o.z - s.z) * 2;
			if (o.id === s.aim) {
				goal = o;
				break;
			}
			if (d < best) {
				best = d;
				goal = o;
			}
		}
		if (goal && s.t > 6) {
			const dx = goal.x - s.x, dz = goal.z - s.z;
			s.vx = clamp(s.vx + Math.sign(dx) * k.homing * .45, -k.vx, k.vx);
			s.vz = clamp(dz * .2, -k.homing * 1.6, k.homing * 1.6);
			s.y += ((goal.y > 0 ? goal.y * .7 : 0) - s.y) * .12;
			if (Math.abs(s.vx) > 1) s.face = s.vx > 0 ? 1 : -1;
		}
	}
	if (k.bends) {
		if (!s.hops) s.hops = s.vz < 0 ? -1 : 1;
		s.vz -= s.hops * k.bends * pace;
	}
	s.x += s.vx * pace;
	s.z = clamp(s.z + s.vz * pace, 0, m.depth);
	if (k.rolls) {
		const end = m.stage?.gate ?? m.width;
		if (s.x < 14 || s.x > end - 14) {
			s.x = clamp(s.x, 14, end - 14);
			s.vx *= -.7;
		}
	}
	if (k.rolls && s.y <= 0 && s.t > 1) {
		s.y = 0;
		s.vx *= .95;
		s.vz = 0;
	} else if (k.g) {
		s.y += s.vy * pace;
		s.vy -= k.g * pace;
		if (s.y <= 0 && (s.hops ?? 0) < (k.bounces ?? 0)) {
			s.hops = (s.hops ?? 0) + 1;
			s.y = .1;
			s.vy = Math.min(10, Math.abs(s.vy) * .8);
			m.events.push({
				kind: "step",
				x: s.x,
				y: 0,
				z: s.z,
				face: 1,
				power: .8,
				who: s.owner
			});
		} else if (s.y <= 0 && k.rolls) s.y = 0;
		else if (s.y <= 0) {
			s.y = 0;
			s.dead = !k.rests;
			if (k.rests) s.t = k.life;
			m.events.push({
				kind: s.kind === "safe" ? "slam" : "step",
				x: s.x,
				y: 0,
				z: s.z,
				face: 1,
				power: 1,
				who: s.owner
			});
		}
	}
	if (k.creeps) {
		let goal = null, best = 1e9;
		for (const o of m.fighters) {
			const d = Math.abs(o.x - s.x) + Math.abs(o.z - s.z) * 2;
			if (o.team !== s.team && o.hp > 0 && d < best) {
				best = d;
				goal = o;
			}
		}
		const dx = goal ? goal.x - s.x : 0;
		s.vx = goal ? clamp(dx * .12, -k.vx, k.vx) : 0;
		s.vz = goal ? clamp((goal.z - s.z) * .12, -k.vx * .6, k.vx * .6) : 0;
		if (Math.abs(dx) > 14) s.face = dx > 0 ? 1 : -1;
	}
	if (k.ends) {
		if (!k.creeps && s.t > 2 && m.fighters.some((o) => o.team !== s.team && o.hp > 0 && o.state !== "lie" && o.y < 50 && Math.abs(o.z - s.z) < k.z && Math.abs(o.x - s.x) < 14) || s.t >= k.life) {
			s.dead = true;
			m.shots.push({
				id: m.nextId++,
				kind: k.ends,
				owner: s.owner,
				team: s.team,
				x: clamp(s.x, 0, m.width),
				y: 0,
				z: s.z,
				vx: 0,
				vy: 0,
				vz: 0,
				off: k.creeps ? 0 : s.t * k.vx,
				by: s.by,
				face: s.face,
				t: 0,
				hits: {},
				power: s.power,
				dead: false,
				done: false
			});
			m.events.push({
				kind: k.creeps ? "boom" : "vine",
				x: s.x,
				y: 30,
				z: s.z,
				face: s.face,
				power: 1,
				who: s.owner
			});
			return;
		}
	}
	if (k.rests && s.t >= k.life && s.x > 0 && s.x < m.width) {
		loosen(m, s);
		s.kind = k.rests;
		s.y += k.g ? 0 : k.box[2] + 8;
		s.t = 0;
		s.hops = 1;
		s.vx *= .35;
		s.vy = k.g ? 5 : 3;
		s.vz = 0;
		s.power = Math.min(1, s.power);
		s.hits = {};
		return;
	}
	if (s.t >= k.life || s.x < -340 || s.x > m.width + 340) s.dead = true;
}
/** Moves whoever is in somebody's grip, and lets go when the grip is broken. */
function grips(m) {
	for (const f of m.fighters) {
		if (!f.hold) continue;
		const o = m.fighters.find((p) => p.id === f.hold), v = moveOf(f);
		if (!o || o.state !== "held" || !v || !v.carry && !v.reel) {
			f.hold = 0;
			continue;
		}
		if (v.carry === "swing") {
			const a = f.t * .62;
			o.x = clamp(f.x + f.face * Math.cos(a) * 66, EDGE, wallAt(m, f, EDGE));
			o.z = clamp(f.z + Math.sin(a) * 15, 0, m.depth);
			o.y = 16;
			o.face = Math.cos(a) * f.face > 0 ? -1 : 1;
		}
		if (v.carry === "drop") {
			o.x = f.x + f.face * 14;
			o.z = Math.max(0, f.z - 1);
			o.y = f.y + 4;
			o.face = f.face === 1 ? -1 : 1;
		}
		if (v.carry === "hug") {
			o.x = clamp(f.x + f.face * 27, EDGE, wallAt(m, f, EDGE));
			o.z = Math.max(0, f.z - 1);
			o.y = f.y + 13;
			o.face = f.face === 1 ? -1 : 1;
		}
		if (v.carry === "hip") {
			const k = clamp((f.t - 5) / 12, 0, 1);
			o.x = clamp(f.x + f.face * (30 - 34 * Math.sin(Math.PI * k) + 12 * k), EDGE, wallAt(m, f, EDGE));
			o.z = Math.max(0, f.z - 1);
			o.y = 4 + 52 * Math.sin(Math.PI * k);
			o.face = f.face === 1 ? -1 : 1;
		}
		if (v.carry === "over") {
			const k = clamp((f.t - 6) / 12, 0, 1), a = Math.PI * k;
			o.x = clamp(f.x + f.face * (4 + 32 * Math.cos(a)), EDGE, wallAt(m, f, EDGE));
			o.z = Math.max(0, f.z - 1);
			o.y = 6 + 74 * Math.sin(a);
			o.face = f.face === 1 ? -1 : 1;
		}
		if (v.carry === "leg") {
			const a = Math.PI * (.75 - .85 * clamp((f.t - 2) / 10, 0, 1));
			o.x = clamp(f.x + f.face * 46 * Math.cos(a), EDGE, wallAt(m, f, EDGE));
			o.z = Math.max(0, f.z - 1);
			o.y = Math.max(0, f.y + 24 + 56 * Math.sin(a));
			o.face = f.face === 1 ? -1 : 1;
		}
		if (v.reel) {
			const gap = Math.abs(o.x - f.x);
			o.x += (f.x > o.x ? 1 : -1) * Math.min(v.reel, Math.max(0, gap - 46));
			o.y = Math.max(0, o.y - 6);
			o.z += clamp(f.z - o.z, -2, 2);
			if (gap <= 47) {
				f.hold = 0;
				const fresh = o.combo <= 30;
				enter(o, fresh ? "dizzy" : "hurt");
				if (!fresh) o.t = 4;
				o.iced = o.jolt = 0;
				enter(f, "idle");
			}
		}
		if (v.carry === "lift") {
			const k = clamp(f.t / 13, 0, 1);
			o.x = clamp(f.x + f.face * (34 - 26 * k), EDGE, wallAt(m, f, EDGE));
			o.z = Math.max(0, f.z - 1);
			o.y = 4 + 78 * k * k;
			o.face = f.face === 1 ? -1 : 1;
		}
		if (v.carry === "mount" || v.carry === "pin") {
			o.x = clamp(f.x + f.face * (v.carry === "pin" ? 38 * sizeOf(f) : 34), EDGE, wallAt(m, f, EDGE));
			o.z = Math.max(0, f.z - 1);
			o.y = 0;
			o.face = f.face === 1 ? -1 : 1;
			if (v.pounds?.at.includes(f.t) && !f.hits[-f.t]) {
				f.hits[-f.t] = 1;
				const dmg = wear(o, v.pounds.dmg * might(f) * CHARACTERS[o.char].armor * soft(m, o), f);
				o.hp = Math.max(1, o.hp - dmg);
				o.redHp = Math.max(o.hp, o.redHp - Math.round(dmg / 3));
				score(m, o, dmg, 1);
				f.freeze = 3;
				m.events.push({
					kind: "hit",
					x: o.x,
					y: 16,
					z: o.z,
					face: f.face,
					power: dmg / 20,
					who: o.id,
					with: `${f.char}:${f.move}`
				});
			}
		}
		if (v.release && f.t >= v.release.at) {
			if (v.carry !== "swing") o.juggle += 2;
			if (v.cash) spill(m, o.x, 24, o.z, v.cash, f.id);
			letGo(m, f, o, Math.round(v.release.dmg * might(f)), v.release.vx, v.release.vy, v.release.back);
		}
	}
	for (const o of m.fighters) if (o.state === "held" && !m.fighters.some((f) => f.hold === o.id)) {
		enter(o, "fall");
		o.vy = 3;
		o.y = Math.max(o.y, .1);
	}
}
function letGo(m, f, o, dmg, vx, vy, back = false) {
	const way = back ? -f.face : f.face;
	f.hold = 0;
	o.y = Math.max(o.y, .1);
	o.x = clamp(f.x + way * 40, EDGE, wallAt(m, f, EDGE));
	o.z = clamp(o.z, 0, m.depth);
	strike(m, o, f.x, way, {
		from: 0,
		to: 0,
		box: [
			0,
			0,
			0,
			0
		],
		dmg,
		stagger: 90,
		push: vx,
		lift: vy,
		stop: 6,
		unblockable: true
	}, null, "throw", f);
	f.freeze = 6;
}
/** Pillars grow old, stop what flies at them, and take their enemies along when they are smashed. */
var PILLAR = {
	hp: 20,
	half: 24,
	deep: 13,
	top: 62,
	fall: 112,
	life: 300,
	most: 2
};
var stone = [
	-PILLAR.half,
	PILLAR.half,
	0,
	96
];
function earth(m) {
	for (const p of m.pillars) {
		p.t++;
		if (p.hp > 0) for (const s of m.shots) {
			const k = SHOTS[s.kind], dmg = k.dmg * s.power;
			if (s.team === p.team || s.dead || !dmg || k.ends || k.heal || s.t < (k.from ?? 0) || (s.hits[-p.id] ?? -1) > m.tick) continue;
			const reach = k.grow ? Math.min(1, s.t / k.grow) : 1;
			if (Math.abs(s.z - p.z) > k.z + 6 || !overlap(s.x, s.y, s.face, [
				k.box[0],
				k.box[0] + (k.box[1] - k.box[0]) * reach,
				k.box[2],
				k.box[3]
			], p.x, 0, stone)) continue;
			s.hits[-p.id] = m.tick + k.every;
			if (k.vx && !k.follow && s.kind !== "guard") s.dead = true;
			chip(m, p, dmg);
			if (p.hp <= 0) break;
		}
		if (p.hp <= 0) {
			m.events.push({
				kind: "crumble",
				x: p.x,
				y: 40,
				z: p.z,
				face: p.face,
				power: 1,
				who: p.owner
			});
			m.shots.push({
				id: m.nextId++,
				kind: "rubble",
				owner: p.owner,
				team: p.team,
				x: p.x,
				y: 0,
				z: p.z,
				vx: 0,
				vy: 0,
				vz: 0,
				off: 0,
				by: "pillar",
				face: p.face,
				t: 0,
				hits: {},
				power: 1,
				dead: false,
				done: false
			});
		} else if (p.t >= PILLAR.life) m.events.push({
			kind: "crumble",
			x: p.x,
			y: 40,
			z: p.z,
			face: p.face,
			power: .4,
			who: p.owner
		});
	}
	if (m.pillars.some((p) => p.hp <= 0 || p.t >= PILLAR.life)) m.pillars = m.pillars.filter((p) => p.hp > 0 && p.t < PILLAR.life);
}
function chip(m, p, dmg) {
	p.hp -= dmg;
	m.events.push({
		kind: "rock",
		x: p.x,
		y: 44,
		z: p.z,
		face: p.face,
		power: 1,
		who: p.owner
	});
}
function raise(m, f, x) {
	const own = m.pillars.filter((p) => p.owner === f.id), at = clamp(f.x + f.face * x, EDGE, wallAt(m, f, EDGE));
	for (const p of m.pillars) if (own.length >= PILLAR.most && p === own[0] || Math.abs(p.x - at) < 50 && Math.abs(p.z - f.z) < 20) p.t = PILLAR.life - 1;
	m.pillars.push({
		id: m.nextId++,
		owner: f.id,
		team: f.team,
		x: at,
		z: f.z,
		face: f.face,
		hp: PILLAR.hp,
		t: 0
	});
	m.shots.push({
		id: m.nextId++,
		kind: "spire",
		owner: f.id,
		team: f.team,
		x: at,
		y: 0,
		z: f.z,
		vx: 0,
		vy: 0,
		vz: 0,
		off: 0,
		by: f.move,
		face: f.face,
		t: 0,
		hits: {},
		power: 1,
		dead: false,
		done: false
	});
	m.events.push({
		kind: "rise",
		x: at,
		y: 0,
		z: f.z,
		face: f.face,
		power: 1,
		who: f.id
	});
}
/** The pillar he would walk or fly into on his way from f.x to x. */
var blockedBy = (m, f, x, z = f.z) => m.pillars.find((p) => p.hp > 0 && p.t > 2 && f.y < (f.state === "fall" ? PILLAR.fall : PILLAR.top) && Math.abs(p.z - z) < PILLAR.deep && Math.max(f.x, x) > p.x - PILLAR.half - 12 && Math.min(f.x, x) < p.x + PILLAR.half + 12);
/** The earth shield swallows what comes at him from the front. */
function absorbs(m, s, o) {
	const k = SHOTS[s.kind];
	if (!o.shield || REELING.includes(o.state) || !k.vx && !k.follow || k.g || k.creeps || s.kind === "guard" || Math.abs(o.z - s.z) > k.z + 4) return false;
	if (((k.follow ? m.fighters.find((f) => f.id === s.owner)?.x ?? s.x : s.x - s.vx * 2) - o.x) * o.face < 0) return false;
	const reach = k.grow ? Math.min(1, s.t / k.grow) : 1;
	if (!overlap(s.x, s.y, s.face, [
		k.box[0] - Math.abs(s.vx),
		k.box[0] + (k.box[1] - k.box[0]) * reach,
		k.box[2],
		k.box[3]
	], o.x, o.y, o.face > 0 ? [
		-10,
		46,
		0,
		96
	] : [
		-46,
		10,
		0,
		96
	])) return false;
	s.hits[o.id] = m.tick + k.every;
	if (!k.follow || k.hook) s.dead = true;
	o.shieldLeft -= k.every < 9 ? .34 : 1;
	o.mp = Math.min(CHARACTERS[o.char].mp, o.mp + (k.every < 9 ? 3 : 10));
	emit(m, "absorb", o, 34, 48);
	if (o.shieldLeft <= .05) {
		o.shield = 0;
		emit(m, "crumble", o, 34, 40, .6);
	}
	return true;
}
function control(m, f, held) {
	const pressed = held & ~f.buttons;
	f.buttons = held;
	for (const b of Object.values(Btn)) if (pressed & b) f.taps.push(b * 1e6 + m.tick % 1e6);
	if (f.taps.length > 6) f.taps.splice(0, f.taps.length - 6);
	if (pressed & Btn.attack) f.buffer = m.tick + EARLY.attack;
	if (pressed & Btn.jump) f.jumpBuf = m.tick + EARLY.jump;
	if (pressed & Btn.defend) f.defBuf = m.tick + EARLY.defend;
	const now = specialInput(m, f, pressed);
	if (now) {
		f.want = now;
		f.wantUntil = m.tick + EARLY.special;
		if (pressed & Btn.attack) f.buffer = 0;
		if (pressed & Btn.jump) f.jumpBuf = 0;
		f.defBuf = 0;
	}
	if (!f.freeze && (m.tick + f.id) % 5 < 2 && !REELING.includes(f.state) && f.state !== "getup" && f.state !== "dead" && m.fighters.some((b) => b.team !== f.team && inBubble(b, f.x, f.z))) f.freeze = 1;
	if (f.freeze > 0) {
		if (f.buffer >= m.tick) f.buffer++;
		if (f.jumpBuf >= m.tick) f.jumpBuf++;
		if (f.defBuf >= m.tick) f.defBuf++;
		if (f.wantUntil >= m.tick) f.wantUntil++;
		return;
	}
	const c = CHARACTERS[f.char];
	f.t++;
	if (f.invuln > 0) f.invuln--;
	if (f.slow > 0) f.slow--;
	if (f.giftT > 0) f.giftT--;
	if (f.bubble > 0 && (--f.bubble === 0 || f.hp <= 0)) {
		f.bubble = 0;
		emit(m, "bubble", f, 0, 40, .5);
	}
	if (f.ache > 0 && m.tick % KAOS.ache === 0) {
		if (f.hp <= 1) f.ache = 0;
		else {
			const d = Math.min(f.ache, f.acheBy, f.hp - 1);
			f.ache -= d;
			if (f.ache < 1) f.ache = 0;
			f.hp -= Math.round(d);
			f.redHp = Math.max(f.hp, f.redHp - Math.round(d / 2));
			emit(m, "burn", f, 0, 44, 1 + f.acheIs);
			if (m.practice?.dummy === f.id) {
				m.practice.total += Math.round(d);
				m.practice.best = Math.max(m.practice.best, m.practice.total);
			}
		}
	}
	if (f.cash && --f.cashT <= 0) {
		f.cash--;
		f.cashT = MONEY.runsOut;
	}
	if (f.shield > 0 && (--f.shield === 0 || f.hp <= 0)) {
		f.shield = 0;
		emit(m, "crumble", f, 34, 40, .4);
	}
	if (c.magazine && f.ammo < c.magazine) {
		if (!CALM.includes(f.state)) f.reload = 0;
		else if (++f.reload >= RELOAD) {
			f.ammo = c.magazine;
			f.reload = 0;
			emit(m, "click", f, 20, 50);
		}
	}
	if (f.shot && m.tick > f.shotUntil && !REELING.includes(f.state)) f.shot = 0;
	if (f.gritT > 0 && --f.gritT === 0) f.grit = 0;
	if (f.combo && !REELING.includes(f.state)) {
		f.combo = 0;
		f.rep = {};
	}
	if (f.guard > 0 && m.tick % 3 === 0) f.guard--;
	if (f.stagger > 0 && f.state !== "hurt") f.stagger = Math.max(0, f.stagger - 1);
	if (f.hp > 0) {
		if (m.tick % 12 === 0 && f.hp < f.redHp) f.hp = Math.min(f.redHp, f.hp + 1);
		if (m.tick % 3 === 0) f.mp = Math.min(c.mp, f.mp + (m.stage && c.boss ? f.rage > 1 ? 4 : 2 : f.hp < c.hp / 3 ? 2 : 1));
	}
	const dx = (held & Btn.right ? 1 : 0) - (held & Btn.left ? 1 : 0);
	const dz = (held & Btn.down ? 1 : 0) - (held & Btn.up ? 1 : 0);
	const special = f.wantUntil >= m.tick ? f.want : "";
	switch (f.state) {
		case "idle":
		case "walk": return neutral(m, f, held, special, pressed);
		case "run":
			if (startSpecial(m, f, special)) return;
			f.vx = f.face * c.run * sizeOf(f) * (f.slow > 0 ? .45 : 1);
			f.vz = dz * c.runZ;
			if (f.t % 7 === 0) emit(m, "step", f, -6, 0);
			if (f.jumpBuf >= m.tick) {
				f.jumpBuf = 0;
				f.vy = c.dashV;
				f.vx = f.face * c.dashVx;
				f.vz = dz * c.jumpVz;
				f.y = .1;
				enter(f, "dash");
				emit(m, "jump", f, 0, 0);
				return;
			}
			if (f.buffer >= m.tick) {
				if (c.moves.again && ballOf(m, f, true)) startMove(m, f, "again");
				else startMove(m, f, "runSlash");
				return;
			}
			if (f.defBuf >= m.tick && CHARACTERS[f.char].grunt) {
				f.defBuf = 0;
				enter(f, "defend");
				return;
			}
			if (f.defBuf >= m.tick) {
				f.defBuf = 0;
				enter(f, "roll");
				f.invuln = 12;
				if (f.char === "kries") {
					leaveShadow(f);
					emit(m, "swap", f, 0, 40);
				}
				return;
			}
			if (dx === -f.face) {
				enter(f, "skid");
				emit(m, "step", f, 12, 0, 2);
			}
			return;
		case "skid":
			f.vx *= .78;
			f.vz = 0;
			if (f.t >= 2 && eager(m, f, special)) return neutral(m, f, held, special, pressed);
			if (f.t >= 8) enter(f, "idle");
			return;
		case "squat":
			f.vx *= .5;
			f.vz *= .5;
			if (f.t >= 3) {
				f.vy = c.jumpV;
				f.vx = dx * c.jumpVx;
				f.vz = dz * c.jumpVz;
				f.y = .1;
				if (dx) f.face = dx;
				enter(f, "air");
				emit(m, "jump", f, 0, 0);
			}
			return;
		case "air":
		case "dash":
			if (f.buffer >= m.tick) {
				startMove(m, f, f.state === "dash" ? "dashSlash" : "airSlash");
				return;
			}
			if (f.state === "air" && dx) f.face = dx;
			return;
		case "land":
			f.vx *= .6;
			f.vz = 0;
			if (f.t >= 2 && eager(m, f, special)) return neutral(m, f, held, special, pressed);
			if (f.t >= 5) enter(f, "idle");
			return;
		case "roll":
			if (startSpecial(m, f, special)) return;
			f.vx = f.face * (c.step ?? 9) * (f.t < 12 ? 1 : .4);
			f.vz = dz * 1.5;
			if (f.t >= 16) enter(f, "idle");
			return;
		case "defend":
			f.vx *= .7;
			f.vz = 0;
			f.jumpBuf = f.defBuf = 0;
			if (startSpecial(m, f, special)) return;
			if (dx) f.face = dx;
			if (!(held & Btn.defend) && f.t > 8) enter(f, "idle");
			return;
		case "hurt":
			f.vx *= .82;
			f.vz *= .8;
			if (f.t >= 12) enter(f, "idle");
			return;
		case "held":
			f.vx = f.vy = f.vz = 0;
			return;
		case "dizzy":
			f.vx = f.vz = 0;
			if (f.t >= (f.iced || 34)) {
				if (f.jolt) {
					f.jolt = 0;
					f.invuln = 10;
				} else if (f.iced) {
					emit(m, "thaw", f, 0, 40);
					f.invuln = 14;
				}
				enter(f, "idle");
			}
			return;
		case "wall":
			f.vx = f.vz = 0;
			if (f.t >= WALL.ticks) {
				enter(f, "fall");
				f.vx = f.face * WALL.vx;
				f.vy = WALL.vy;
			}
			return;
		case "lie":
			f.wall = f.juggle = f.shot = 0;
			f.vx *= .7;
			f.vz = 0;
			if (f.t >= (plain(f) ? 15 : LYING_TICKS)) {
				if (f.hp <= 0) enter(f, "dead");
				else {
					enter(f, "getup");
					f.invuln = plain(f) ? 13 : 32;
					f.stagger = 0;
				}
			}
			return;
		case "getup":
			f.vx = f.vz = 0;
			f.picked = 0;
			if (f.t >= (plain(f) ? 13 : 18)) enter(f, "idle");
			return;
		case "dead":
			f.vx = f.vz = 0;
			return;
		case "move": return runMove(m, f, held, special, pressed);
	}
}
/** Something waits to be done. */
var eager = (m, f, special) => !!special || f.buffer >= m.tick || f.jumpBuf >= m.tick || f.defBuf >= m.tick;
/** Free to do anything. */
function neutral(m, f, held, special, pressed) {
	const c = CHARACTERS[f.char], dx = (held & Btn.right ? 1 : 0) - (held & Btn.left ? 1 : 0), dz = (held & Btn.down ? 1 : 0) - (held & Btn.up ? 1 : 0);
	if (startSpecial(m, f, special)) return;
	if (f.jumpBuf >= m.tick) {
		f.jumpBuf = 0;
		enter(f, "squat");
		return;
	}
	if (f.buffer >= m.tick) {
		if (dx) f.face = dx;
		startAttack(m, f);
		return;
	}
	if (f.defBuf >= m.tick || held & Btn.defend) {
		f.defBuf = 0;
		enter(f, "defend");
		f.vx = f.vz = 0;
		return;
	}
	if (dx && doubleTap(m, f, dx > 0 ? Btn.right : Btn.left, pressed)) {
		f.face = dx;
		enter(f, "run");
		return;
	}
	const pace = (f.slow > 0 ? .45 : 1) * sizeOf(f);
	f.vx = dx * c.walk * pace;
	f.vz = dz * c.walkZ * pace;
	if (dx) f.face = dx;
	const want = dx || dz ? "walk" : "idle";
	if (f.state !== want) enter(f, want);
}
function doubleTap(m, f, b, pressed) {
	if (!(pressed & b)) return false;
	const n = f.taps.length;
	if (n < 2) return false;
	const prev = f.taps[n - 2];
	return Math.floor(prev / 1e6) === b && m.tick % 1e6 - prev % 1e6 <= 9;
}
/** Defend, direction, then attack or jump, pressed one after the other: "DFA", "DUA", ... */
function specialInput(m, f, pressed) {
	if (!(pressed & (Btn.attack | Btn.jump))) return "";
	const n = f.taps.length, key = (i) => Math.floor(f.taps[i] / 1e6);
	let from = n - 2;
	while (from >= 0 && key(from) !== Btn.defend) from--;
	if (from < 0 || from === n - 2 || m.tick % 1e6 - f.taps[from] % 1e6 > 26) return "";
	let way = 0, jump = false;
	for (let i = from + 1; i < n - 1; i++) {
		const k = key(i);
		if (k === Btn.jump) jump = true;
		else if (k !== Btn.attack) way = k;
	}
	if (jump && way) return "";
	const end = key(n - 1) === Btn.attack ? "A" : "J", code = jump ? "DJ" + end : way === Btn.right ? "DF" + end + "+" : way === Btn.left ? "DF" + end + "-" : way === Btn.up ? "DU" + end : way === Btn.down ? "DD" + end : "";
	return CHARACTERS[f.char].specials[code.slice(0, 3)] ? code : "";
}
function startSpecial(m, f, input) {
	if (!input) return false;
	let name = CHARACTERS[f.char].specials[input.slice(0, 3)];
	if (!name) return false;
	if (name === "recall" && !ballOf(m, f, false)) name = "kick";
	const v = CHARACTERS[f.char].moves[name], cost = v.mp ?? 0;
	if (f.mp < cost || v.swap && !f.shadow || v.needs && f.hp > CHARACTERS[f.char].hp * v.needs && !m.practice) {
		emit(m, "nomp", f, 0, 90);
		f.wantUntil = 0;
		if (input[2] === "A") f.buffer = m.tick;
		else f.jumpBuf = m.tick;
		return false;
	}
	if (input[3]) f.face = input[3] === "+" ? 1 : -1;
	f.mp -= cost;
	startMove(m, f, name);
	emit(m, "cast", f, 10, 44);
	return true;
}
/** Somebody stands within reach of the fists. */
var foeNear = (m, f) => m.fighters.some((o) => o.team !== f.team && o.hp > 0 && o.state !== "lie" && Math.abs(o.z - f.z) < 20 && (o.x - f.x) * f.face > -10 && (o.x - f.x) * f.face < CHARACTERS[f.char].far.gap);
/** The titan's ball while it is still about: the nearest one, or only one at his feet. */
var ballOf = (m, f, near) => {
	let best = near ? 62 : 1e9, ball = null;
	for (const s of m.shots) {
		const d = Math.abs(s.x - f.x);
		if (s.kind === "loose" && s.owner === f.id && !s.dead && d < best && (!near || Math.abs(s.z - f.z) < 28 && s.y < 90)) {
			best = d;
			ball = s;
		}
	}
	return ball;
};
var nearest = (m, f, far = 1e9) => {
	let best = far, foe = null;
	for (const o of m.fighters) {
		const d = Math.abs(o.x - f.x) + Math.abs(o.z - f.z);
		if (o.team !== f.team && o.hp > 0 && d < best) {
			best = d;
			foe = o;
		}
	}
	return foe;
};
/** The plain attack: from a distance some fighters shoot or throw instead. */
function startAttack(m, f) {
	const c = CHARACTERS[f.char];
	if (c.moves.again && ballOf(m, f, true)) {
		startMove(m, f, "again");
		return;
	}
	if (!c.far) {
		startMove(m, f, "slash1");
		return;
	}
	startMove(m, f, foeNear(m, f) ? "slash1" : c.far.move);
}
function startMove(m, f, name) {
	enter(f, "move", name);
	f.buffer = f.jumpBuf = f.defBuf = f.wantUntil = 0;
	f.charge = 0;
	f.taps = [];
	if (!CHARACTERS[f.char].moves[name].air) {
		f.vx *= .3;
		f.vz = 0;
	}
	const plays = CHARACTERS[f.char].moves[name].ball;
	if (plays) {
		const ball = ballOf(m, f, plays === "near"), foe = nearest(m, f);
		if (ball) ball.aim = f.id;
		if (foe) f.face = foe.x >= f.x ? 1 : -1;
	}
}
var FIRED = {
	kblast: "spit",
	kdrop: "spit",
	kball0: "fire",
	kball1: "frost",
	kball2: "jolt",
	kdisc: "throw",
	ktotem: "rise",
	case: "throw",
	crash: "slam",
	iceball: "frost",
	icicle: "frost",
	bigicicle: "frost",
	fireball: "fire",
	violet: "fire",
	ray: "beam",
	slug: "gun",
	knife: "throw",
	freekick: "kick",
	banana: "kick",
	smashball: "kick",
	burst: "burst",
	sphere: "tear",
	cross: "tear",
	rift: "tear",
	bullet: "gun",
	bolt: "bolt",
	beam: "beam",
	tornado: "whirl",
	staff: "throw",
	rope: "rope",
	smoke: "smoke",
	coin: "coin",
	carrot: "throw",
	bigcarrot: "throw",
	quake: "slam",
	tremor: "slam",
	crater: "slam",
	spike: "dig",
	boulder: "throw",
	arrow: "throw",
	gilt: "throw",
	edge: "tear",
	roar: "slam",
	skull: "fire",
	angel: "heal"
};
var leaveShadow = (f) => {
	f.shadow = {
		x: f.x,
		z: f.z,
		face: f.face,
		t: 0
	};
};
/** Godschalk's skulls: two, and half a skull more for every enemy, rounded down: 3 against two, 4 against three, never more than 6. */
var swarm = (foes) => Math.min(6, Math.max(2, Math.floor(foes * 1.5)));
function fire(m, f, s, from, y, power = 1) {
	const c = CHARACTERS[f.char];
	if (s.kind === "bullet" && c.magazine && f.move === "shoot") {
		if (f.ammo > 0) {
			f.ammo--;
			f.reload = 0;
		} else if (f.mp >= 20) f.mp -= 20;
		else {
			emit(m, "dry", f, 50, 56);
			return;
		}
	}
	let aim;
	if (s.nth !== void 0) {
		const foes = m.fighters.filter((o) => o.team !== f.team && o.hp > 0 && !o.summon).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x) || a.id - b.id);
		if (s.nth >= swarm(foes.length)) return;
		aim = foes[s.nth % Math.max(1, foes.length)]?.id;
	}
	const price = SHOTS[s.styled ? s.kind + f.style : s.kind]?.costs;
	if (price) {
		if (f.mp < price) {
			emit(m, "nomp", f, 0, 90);
			return;
		}
		f.mp -= price;
	}
	if (s.kind === "star") {
		if (f.mp < STARS.cost) {
			emit(m, "nomp", f, 0, 90);
			return;
		}
		f.mp -= STARS.cost;
	}
	const lv = CHARACTERS[f.char].moves[f.move].charge?.levels, kind = s.styled ? s.kind + f.style : s.third && ++f.tally % 3 === 0 ? s.third : s.levels && lv ? s.kind + (f.charge >= lv[1] ? 3 : f.charge >= lv[0] ? 2 : 1) : s.kind, k = SHOTS[kind];
	const plays = CHARACTERS[f.char].moves[f.move]?.ball;
	let side = s.vz ?? 0;
	if (plays) {
		const ball = m.shots.find((q) => q.kind === "loose" && q.owner === f.id && q.aim === f.id && !q.dead), foe = nearest(m, f);
		if (!ball) return;
		ball.dead = true;
		power = Math.max(.5, ball.power * .85);
		if (foe) side = clamp((foe.z - f.z) / Math.max(3, Math.abs(foe.x - f.x) / k.vx), -4.5, 4.5);
	}
	let x = from.x + from.face * s.x, z = from.z, best = s.seek ?? 0;
	if (s.seek) for (const o of m.fighters) {
		const d = (o.x - from.x) * from.face;
		if (o.team !== f.team && o.hp > 0 && d > -20 && d < best && Math.abs(o.z - from.z) < 70) {
			best = d;
			x = o.x;
			z = o.z;
		}
	}
	if (kind !== "guard") x = clamp(x, 0, m.width);
	const face = s.back ? from.face === 1 ? -1 : 1 : from.face;
	if (s.back) x = from.x + face * s.x;
	if (kind.startsWith("ktotem")) {
		for (const o of m.shots) if (o.owner === f.id && o.kind === kind) {
			o.dead = true;
			m.events.push({
				kind: "topple",
				x: o.x,
				y: 40,
				z: o.z,
				face: 1,
				power: .6,
				who: f.id
			});
		}
	}
	m.shots.push({
		id: m.nextId++,
		kind,
		owner: f.id,
		team: f.team,
		x,
		y: y + s.y,
		z,
		vx: face * (s.vx ?? k.vx),
		vy: s.vy ?? k.vy ?? 0,
		vz: side * (k.bends && z > m.depth / 2 ? -1 : 1),
		off: s.x,
		by: f.move,
		face,
		t: 0,
		hits: {},
		power: power * might(f),
		dead: false,
		done: false,
		...aim ? { aim } : {}
	});
	const noise = FIRED[kind] ?? FIRED[kind.replace(/\d$/, "")];
	if (noise) m.events.push({
		kind: noise,
		x: k.follow ? f.x + f.face * 40 : x,
		y: 40,
		z,
		face,
		power: kind === "burst3" ? 3 : kind === "burst2" ? 2 : kind === "quake" ? .5 : kind === "tremor" ? .7 : kind === "crash1" ? .75 : kind === "crash2" ? 1.1 : kind === "crash3" ? 1.25 : noise === "spit" ? 1 + f.style : 1,
		who: f.id
	});
}
function runMove(m, f, held, special, pressed) {
	const v = moveOf(f);
	if (v.charge && f.t === v.charge.at + 1 && held & (v.charge.jump ? Btn.jump : f.move === "surge" ? Btn.attack | Btn.jump : Btn.attack) && f.charge < 60) {
		f.charge++;
		if (v.charge.blast && v.charge.levels.includes(f.charge)) emit(m, "click", f, -10, 60, f.charge === v.charge.levels[1] ? 2 : 1);
		f.t--;
		f.vx = f.vz = 0;
		return;
	}
	if (v.swing?.includes(f.t)) emit(m, "swing", f, 30, 44, !v.next || f.move === "cyclone" ? 2 : 1);
	for (const [at, kind] of v.sounds ?? []) if (f.t === at) emit(m, kind, f, kind === "slam" ? 38 : 10, 44, kind === "slam" ? .9 : 1);
	if (v.leaves === f.t) leaveShadow(f);
	if (v.turns === f.t && f.landed) f.face = f.face === 1 ? -1 : 1;
	if (v.raises?.at === f.t) raise(m, f, v.raises.x);
	if (v.shields?.at === f.t) {
		f.shield = v.shields.ticks;
		f.shieldLeft = v.shields.shots;
		emit(m, "rise", f, 34, 0, .6);
	}
	if (v.becomes?.at === f.t) {
		emit(m, "shed", f, 0, 50, 2);
		f.char = v.becomes.char;
		f.shield = 0;
		startMove(m, f, v.becomes.move);
		f.invuln = 2;
		return;
	}
	if (v.switches === f.t) {
		f.style = (f.style + 1) % 3;
		emit(m, "element", f, 24, 60, 1 + f.style);
	}
	if (v.bubble?.at === f.t) {
		f.bubble = v.bubble.ticks;
		emit(m, "bubble", f, 0, 40);
	}
	if (v.warp?.at === f.t) {
		let pal = null, best = v.warp.far;
		for (const o of m.fighters) {
			const d = Math.abs(o.x - f.x) + Math.abs(o.z - f.z);
			if (o !== f && o.team === f.team && o.hp > 0 && !o.summon && o.state !== "dead" && d < best) {
				best = d;
				pal = o;
			}
		}
		emit(m, "warp", f, 0, 40, 1 + f.style);
		if (pal) {
			f.x = clamp(pal.x - pal.face * 44, EDGE, wallAt(m, f, EDGE));
			f.z = pal.z;
			f.face = pal.face;
		} else {
			let near = null, d0 = 1e9;
			for (const o of m.fighters) {
				const d = Math.abs(o.x - f.x);
				if (o.team !== f.team && o.hp > 0 && d < d0) {
					d0 = d;
					near = o;
				}
			}
			const right = wallAt(m, f, EDGE), room = v.warp.alone * .7, way = near ? f.x >= near.x ? 1 : -1 : -f.face, go = way > 0 ? right - f.x > room ? 1 : -1 : f.x - EDGE > room ? -1 : 1;
			f.x = clamp(f.x + go * (go === way ? 1 : 1.5) * v.warp.alone, EDGE, right);
			if (near) f.face = near.x >= f.x ? 1 : -1;
		}
		emit(m, "warp", f, 0, 40, 1 + f.style);
		for (const o of pal ? [f, pal] : [f]) {
			o.gift = f.style;
			o.giftT = KAOS.gift;
			emit(m, "gift", o, 0, 44, 1 + f.style);
		}
	}
	if (v.plunge && f.t === v.plunge.at) {
		f.vy = v.plunge.vy;
		f.vx = f.face * v.plunge.vx;
	}
	if (v.heal && f.t === v.heal.at) {
		f.redHp = Math.min(CHARACTERS[f.char].hp, f.redHp + v.heal.hp);
		f.hp = Math.min(CHARACTERS[f.char].hp, f.hp + v.heal.hp);
		emit(m, "heal", f, 0, 50);
	}
	if (v.summon && f.t === v.summon.at) {
		const n = fighter(m, {
			char: f.char,
			team: f.team,
			cpu: true
		}, clamp(f.x - f.face * 46, EDGE, m.width - EDGE), clamp(f.z + 14, 0, m.depth), f.face);
		n.summon = v.summon.ticks;
		n.hp = n.redHp = v.summon.hp;
		n.mp = 0;
		m.fighters.push(n);
		emit(m, "swap", n, 0, 40);
	}
	if (v.teleport === f.t) {
		let foe = null, best = 520;
		for (const o of m.fighters) {
			const d = Math.abs(o.x - f.x) + Math.abs(o.z - f.z);
			if (o.team !== f.team && o.hp > 0 && d < best) {
				best = d;
				foe = o;
			}
		}
		emit(m, "swap", f, 0, 40);
		if (foe) {
			f.x = clamp(foe.x - foe.face * 44, EDGE, wallAt(m, f, EDGE));
			f.z = foe.z;
			f.face = foe.x >= f.x ? 1 : -1;
			emit(m, "swap", f, 0, 40);
		}
	}
	if (v.grab && !f.hold && f.t >= v.grab.from && f.t <= v.grab.to) for (const o of m.fighters) {
		if (o.team === f.team || !canBeHit(o) || Math.abs(o.z - f.z) > (v.grab.z ?? 16) || !overlap(f.x, f.y, f.face, v.grab.box, o.x, o.y, body(o))) continue;
		if (v.most) {
			if (!REELING.includes(o.state)) o.rep = {};
			if ((o.rep[f.move] ?? 0) >= v.most) continue;
			o.rep[f.move] = (o.rep[f.move] ?? 0) + 1;
		}
		startMove(m, f, v.grab.then);
		f.hold = o.id;
		enter(o, "held");
		o.freeze = 0;
		emit(m, "grab", o, 0, 44);
		return;
	}
	if (v.jump && f.t >= v.jump.from && pressed & Btn.jump) {
		const cost = CHARACTERS[f.char].moves[v.jump.move].mp ?? 0;
		if (f.mp >= cost) {
			f.mp -= cost;
			startMove(m, f, v.jump.move);
			return;
		}
	}
	if (v.swap === f.t && f.shadow) {
		emit(m, "swap", f, 0, 40);
		const s = f.shadow;
		f.shadow = {
			x: f.x,
			z: f.z,
			face: f.face,
			t: Math.min(s.t, 20)
		};
		f.x = s.x;
		f.z = s.z;
		emit(m, "swap", f, 0, 40);
		if (v.faces) {
			let best = 170, foe = null;
			for (const o of m.fighters) {
				const d = Math.abs(o.x - f.x) + Math.abs(o.z - f.z);
				if (o.team !== f.team && o.hp > 0 && d < best) {
					best = d;
					foe = o;
				}
			}
			if (foe) {
				f.face = foe.x >= f.x ? 1 : -1;
				f.z = foe.z;
				f.x = clamp(foe.x - f.face * Math.min(46, Math.abs(foe.x - f.x)), EDGE, wallAt(m, f, EDGE));
			}
		}
	}
	if (v.invuln && f.t >= v.invuln[0] && f.t <= v.invuln[1]) f.invuln = Math.max(f.invuln, 1);
	if (f.y <= 0 && !v.air) {
		f.vx *= .75;
		f.vz = 0;
	}
	if (v.steer) {
		f.vx = ((held & Btn.right ? 1 : 0) - (held & Btn.left ? 1 : 0)) * v.steer;
		f.vz = ((held & Btn.down ? 1 : 0) - (held & Btn.up ? 1 : 0)) * v.steer * .6;
	}
	if (v.lane) f.vz = ((held & Btn.down ? 1 : 0) - (held & Btn.up ? 1 : 0)) * v.lane;
	if (v.cashout?.at === f.t) {
		const full = CHARACTERS[f.char].hp, hp = v.cashout.base + v.cashout.each * f.cash;
		f.redHp = Math.min(full, f.redHp + hp);
		f.hp = Math.min(full, f.hp + hp);
		f.cash = 0;
		emit(m, "heal", f, 0, 50);
	}
	for (const d of v.drive ?? []) if (f.t >= d.from && f.t <= d.to) f.vx = f.face * d.vx;
	if (f.y <= 0 && f.move !== "runSlash" && (PLAIN.includes(f.move) || CHARACTERS[f.char].boss && f.move !== "charge" && f.move !== "palm")) for (const o of m.fighters) {
		const d = (o.x - f.x) * f.face;
		if (o.team !== f.team && o.hp > 0 && o.state !== "lie" && o.y < 30 && Math.abs(o.z - f.z) < 18 && d > -14 && d - Math.abs(f.vx) < 30) f.vx = f.face * Math.min(Math.abs(f.vx), Math.max(0, d - 30));
	}
	if (v.leap && f.t === v.leap.at) {
		f.vy = v.leap.vy;
		f.vx = f.face * v.leap.vx;
		if (!v.leap.on) f.y = .1;
		else {
			if (f.y > 70) f.vy *= .7;
			f.y = Math.max(f.y, .1);
		}
	}
	for (const s of v.shots ?? []) if (f.t === s.at) {
		fire(m, f, s, f, f.y);
		if (s.echo && f.shadow) fire(m, f, s, f.shadow, 0, .6);
	}
	for (const c of v.cancel ?? []) if (f.t >= c.from && f.t <= c.to && special.startsWith(c.input) && startSpecial(m, f, special)) return;
	if (v.chase && f.landed && f.t >= v.chase.from && (f.jumpBuf >= m.tick || !v.chase.jump && f.buffer >= m.tick)) {
		const hit = f.buffer >= m.tick;
		if (v.turns && f.t < v.turns) f.face = f.face === 1 ? -1 : 1;
		startMove(m, f, v.chase.move);
		if (hit) f.buffer = m.tick + 8;
		return;
	}
	if (v.up && held & Btn.up && f.t >= v.up.from && f.buffer >= m.tick) {
		startMove(m, f, v.up.move);
		return;
	}
	if (v.next && f.t >= v.next.from && f.buffer >= m.tick) {
		const cost = v.next.pays ? CHARACTERS[f.char].moves[v.next.move].mp ?? 0 : 0;
		if (f.mp < cost) {
			emit(m, "nomp", f, 0, 90);
			f.buffer = 0;
			return;
		}
		f.mp -= cost;
		const dx = (held & Btn.right ? 1 : 0) - (held & Btn.left ? 1 : 0);
		if (dx) f.face = dx;
		if (v.shots?.length && CHARACTERS[f.char].far && !f.y && foeNear(m, f)) startMove(m, f, "slash1");
		else startMove(m, f, v.next.move);
		return;
	}
	if (f.y <= 0 && PLAIN.includes(f.move) && (!CHARACTERS[f.char].grunt || CHARACTERS[f.char].boss)) {
		if (f.landed && startSpecial(m, f, special)) return;
		const last = v.hits.reduce((a, h) => Math.max(a, h.to), 0), heavy = !v.next;
		if (f.t >= (f.landed ? last + 3 : heavy ? v.ticks : last + 4)) {
			if (startSpecial(m, f, special)) return;
			if (f.jumpBuf >= m.tick || f.defBuf >= m.tick || !(v.next && f.buffer >= m.tick) && f.t >= (v.settles ?? 0) && held & (Btn.left | Btn.right | Btn.up | Btn.down)) {
				const wait = f.buffer;
				f.buffer = 0;
				neutral(m, f, held, "", pressed);
				f.buffer = wait;
				return;
			}
		}
	}
	if (f.t >= v.ticks) enter(f, f.y > 0 ? "air" : "idle");
}
function bounce(m, f, off = "") {
	f.face = f.vx > 0 ? -1 : 1;
	f.wall++;
	f.room += 45;
	enter(f, "wall");
	f.vx = f.vy = f.vz = 0;
	f.freeze = 5;
	if (f.hp > 0) {
		f.hp = Math.max(1, f.hp - WALL.dmg);
		score(m, f, WALL.dmg, 0);
	}
	f.redHp = Math.max(f.hp, f.redHp - 5);
	emit(m, "wall", f, -14, 44, 2);
	if (off) m.events[m.events.length - 1].with = off;
}
function physics(m, f) {
	if (f.freeze > 0) {
		f.freeze--;
		return;
	}
	if (f.state === "held") return;
	if (f.state === "wall") {
		f.y = Math.max(.1, f.y - 1.2);
		return;
	}
	const was = f.x, to = f.x + f.vx;
	f.x = clamp(to, EDGE, wallAt(m, f, EDGE));
	if (f.state === "fall" && f.y > 0 && to !== f.x && Math.abs(f.vx) >= WALL.speed && f.wall < WALL.max) {
		bounce(m, f);
		return;
	}
	const p = m.pillars.length ? blockedBy(m, f, f.x) ?? null : null, side = p ? f.x < p.x || f.x === p.x && f.face > 0 ? -1 : 1 : 0;
	if (p && f.state !== "dead") {
		const free = p.x + side * (PILLAR.half + 12);
		if (f.state === "fall" && f.y > 0 && Math.abs(f.vx) >= WALL.speed && f.wall < WALL.max && f.vx * side < 0) {
			f.x = free;
			bounce(m, f, "pillar");
			chip(m, p, p.hp);
			return;
		}
		f.x = f.x === was ? was + side * Math.min(4, Math.abs(free - was)) : free;
	}
	const z = clamp(f.z + f.vz, 0, m.depth);
	if (p || !f.vz || !m.pillars.length || !blockedBy(m, f, f.x, z)) f.z = z;
	if (f.y > 0 || f.vy > 0) {
		f.y += f.vy;
		f.vy -= GRAVITY;
		if (f.y <= 0) {
			f.y = 0;
			const speed = -f.vy;
			f.vy = 0;
			if (f.state === "fall") {
				emit(m, "thud", f, 0, 0, speed > 9 ? 2 : 1);
				if (speed > 11) {
					f.vy = 5;
					f.y = .1;
					f.vx *= .5;
					f.vz *= .5;
				} else enter(f, "lie");
			} else {
				const v = moveOf(f), o = f.hold ? m.fighters.find((p) => p.id === f.hold) : null;
				if (v?.slam && o) {
					emit(m, "slam", f, 14, 0, 2);
					letGo(m, f, o, v.slam.dmg, 4, v.slam.vy);
				}
				if (v?.lands) fire(m, f, v.lands, f, 0);
				emit(m, "land", f, 0, 0);
				enter(f, "land");
			}
		}
	}
}
function overlap(ax, ay, aface, a, bx, by, b) {
	const l = aface > 0 ? ax + a[0] : ax - a[1], r = aface > 0 ? ax + a[1] : ax - a[0];
	return l < bx + b[1] && r > bx + b[0] && ay + a[2] < by + b[3] && ay + a[3] > by + b[2];
}
/** Turning so fast that nothing thrown finds him. */
var slips = (f) => {
	const w = moveOf(f)?.slips;
	return !!w && f.t >= w[0] && f.t <= w[1];
};
var canBeHit = (f) => f.invuln <= 0 && f.state !== "held" && f.state !== "lie" && f.state !== "getup" && f.state !== "dead";
function attack(m, f) {
	const v = moveOf(f);
	if (!v || f.freeze > 0) return;
	if (v.shatters && f.t >= v.shatters[0] && f.t <= v.shatters[1]) for (const s of m.shots) {
		const k = SHOTS[s.kind];
		if (s.team === f.team || s.dead || !k.vx || k.follow || k.heal || s.kind === "guard" || Math.abs(s.z - f.z) > k.z + 10 || !overlap(f.x, f.y, f.face, [
			-30,
			100,
			0,
			110
		], s.x, s.y, [
			-24,
			24,
			k.box[2],
			k.box[3]
		])) continue;
		s.dead = true;
		m.events.push({
			kind: "break",
			x: s.x,
			y: s.y + 45,
			z: s.z,
			face: f.face,
			power: 2,
			who: f.id
		});
	}
	for (let i = 0; i < v.hits.length; i++) {
		const boost = v.charge?.boost, full = !!boost && f.charge >= v.charge.levels[1], h = boost ? {
			...v.hits[i],
			dmg: Math.round(v.hits[i].dmg * (1 + boost * Math.min(1, f.charge / v.charge.levels[1]))),
			unblockable: full
		} : { ...v.hits[i] };
		if (v.charge?.blast) {
			const k = Math.min(1, f.charge / v.charge.levels[1]);
			h.push *= 1 + v.charge.blast * k;
			h.lift = (h.lift ?? 0) + Math.round(5 * k * k);
			if (full) h.stop = 20;
		}
		if (f.cash || f.giftT || f.rage > 1) {
			const k = sizeOf(f);
			h.dmg = Math.round(h.dmg * might(f));
			h.box = h.box.map((n) => n * k);
		}
		if (f.t < h.from || f.t > h.to) continue;
		for (const s of m.shots) if (s.team !== f.team && !s.dead && s.kind.startsWith("ktotem") && !f.hits[-9e3 - s.id] && Math.abs(s.z - f.z) <= (h.z ?? 16) + 6 && overlap(f.x, f.y, f.face, h.box, s.x, s.y, [
			-16,
			16,
			0,
			84
		])) {
			f.hits[-9e3 - s.id] = 9999;
			f.freeze = Math.max(f.freeze, 3);
			s.hits[-1] = (s.hits[-1] ?? 0) + (h.lift ? 2 : 1);
			const down = s.hits[-1] >= 2;
			if (down) s.dead = true;
			m.events.push({
				kind: down ? "topple" : "rock",
				x: s.x,
				y: 44,
				z: s.z,
				face: f.face,
				power: 1,
				who: s.owner
			});
		}
		for (const s of m.shots) if (s.team !== f.team && !s.dead && SWAT.includes(s.kind) && Math.abs(s.z - f.z) <= (h.z ?? 16) + 4 && overlap(f.x, f.y, f.face, h.box, s.x, s.y, [
			-12,
			12,
			SHOTS[s.kind].box[2],
			SHOTS[s.kind].box[3]
		])) {
			s.dead = true;
			if (!v.mp) f.mp = Math.min(CHARACTERS[f.char].mp, f.mp + 5);
			m.events.push({
				kind: "break",
				x: s.x,
				y: s.y + 45,
				z: s.z,
				face: f.face,
				power: 1,
				who: f.id
			});
		}
		for (const o of m.fighters) {
			const floor = !!h.lifts && o.state === "lie" && o.hp > 0 && !o.picked;
			if (o.team === f.team || !(canBeHit(o) || floor)) continue;
			if (o.id === f.hold) continue;
			const key = o.id * 8 + (v.lane ? 0 : i);
			if ((f.hits[key] ?? -1) > f.t) continue;
			if (Math.abs(o.z - f.z) > (h.z ?? 16) || !overlap(f.x, f.y, f.face, h.box, o.x, o.y, body(o))) continue;
			f.hits[key] = h.every ? f.t + h.every : 9999;
			if (floor) {
				o.picked = 1;
				o.juggle = 3;
				o.wall = 1;
				h.lift = h.lifts;
				h.push = 2.5;
			}
			let spent = false;
			if (v.once) {
				if (!REELING.includes(o.state)) o.rep = {};
				spent = !!o.rep[f.move];
				if (o.state !== "defend") o.rep[f.move] = 1;
				if (spent) Object.assign(h, v.once);
			}
			const hp = o.hp;
			strike(m, o, f.x, h.behind ? -f.face : h.box[0] < -40 ? o.x >= f.x ? 1 : -1 : f.face, h, f);
			if (o.hp < hp) {
				if (o.state !== "defend") {
					if (h.chill) {
						o.slow = Math.max(o.slow, h.chill);
						emit(m, "frost", o, 0, 40);
					}
					if (v.cash && !f.landed) spill(m, o.x, 50, o.z, v.cash, f.id);
					f.landed = !spent;
					if (h.float) {
						f.vy = h.float;
						f.vx = f.face * 3;
					}
					if (!v.mp) f.mp = Math.min(CHARACTERS[f.char].mp, f.mp + GAIN);
				}
				o.mp = Math.min(CHARACTERS[o.char].mp, o.mp + 3);
			}
			f.freeze = h.stop ?? 3;
			if (full && v.charge?.blast) emit(m, "slam", o, 0, 44, 2);
		}
		for (const p of m.pillars) {
			const key = -1e3 - p.id * 8 - i;
			if (p.hp <= 0 || p.t < 4 || f.hits[key] || p.team === f.team && (f.landed || f.char === "cragg" && f.move === "shield")) continue;
			if (Math.abs(p.z - f.z) > (h.z ?? 16) || !overlap(f.x, f.y, f.face, h.box, p.x, 0, stone)) continue;
			f.hits[key] = 9999;
			chip(m, p, h.dmg);
			f.freeze = Math.max(f.freeze, 3);
		}
	}
}
function shotHits(m, s) {
	const k = SHOTS[s.kind];
	if (s.dead && s.kind !== "safe" || k.ends || k.totem) return;
	if (k.heal) {
		for (const o of m.fighters) if (o.team === s.team && o.hp > 0 && !o.summon && s.t > 14 && Math.abs(o.x - s.x) < 26 && Math.abs(o.z - s.z) < 20) {
			const full = CHARACTERS[o.char].hp;
			o.redHp = Math.min(full, o.redHp + k.heal);
			o.hp = Math.min(full, o.hp + k.heal);
			s.dead = true;
			emit(m, "heal", o, 0, 50);
			return;
		}
		return;
	}
	if (k.slow) {
		for (const o of m.fighters) if (o.team !== s.team && Math.abs(o.z - s.z) < k.z && Math.abs(o.x - s.x) < k.box[1]) o.slow = 8;
		return;
	}
	if (s.t < (k.from ?? 0) || s.done) return;
	const reach = k.grow ? Math.min(1, s.t / k.grow) : 1, box = [
		s.t === 1 && k.vx >= 20 && !k.follow ? k.box[0] - k.vx - Math.max(0, s.off - 12) : k.box[0],
		k.box[0] + (k.box[1] - k.box[0]) * reach,
		k.box[2],
		k.box[3]
	];
	const closing = !!k.last && s.t >= k.last.at;
	if (closing) {
		s.done = true;
		s.hits = {};
	}
	for (const o of m.fighters) {
		if (o.team !== s.team && o.shield && o.hp > 0 && (s.hits[o.id] ?? -1) <= m.tick && absorbs(m, s, o)) {
			if (s.dead) return;
			continue;
		}
		if (o.team === s.team || !(canBeHit(o) || k.lifts && o.state === "lie" && o.hp > 0 && !o.picked) || (s.hits[o.id] ?? -1) > m.tick || (k.vx || k.follow) && slips(o)) continue;
		if (Math.abs(o.z - s.z) > k.z || !overlap(s.x, s.y, s.face, box, o.x, o.y, body(o))) continue;
		if (k.most) {
			if (!REELING.includes(o.state)) o.rep = {};
			if ((o.rep[s.kind] ?? 0) >= k.most) {
				s.dead = true;
				m.events.push({
					kind: "break",
					x: s.x,
					y: s.y + 50,
					z: s.z,
					face: s.face,
					power: 1,
					who: s.owner
				});
				return;
			}
			if (o.state !== "defend") o.rep[s.kind] = (o.rep[s.kind] ?? 0) + 1;
		}
		const lifts = !!k.lifts && o.state === "lie";
		if (lifts) {
			o.picked = 1;
			if (s.kind === "bolt") {
				o.juggle = Math.max(o.juggle, 5);
				o.wall = Math.max(o.wall, 1);
			} else {
				o.juggle = 3;
				o.wall = 1;
			}
			const w = m.fighters.find((f) => f.id === s.owner);
			if (w?.move === "surge") w.t = Math.max(w.t, 25);
		}
		const bullet = s.kind === "bullet", flying = o.state === "fall" || o.state === "wall" || o.y > 0;
		if (bullet && flying && o.shot >= BULLETS) continue;
		const star = s.kind === "star";
		if (star && (o.state === "fall" || o.state === "wall")) continue;
		const crowd = [
			1,
			.75,
			.55,
			.4
		][Math.min(3, Object.keys(s.hits).filter((q) => +q % 1 === 0 && +q !== o.id).length)] * s.power;
		s.hits[o.id] = m.tick + k.every;
		if (k.times) {
			const n = o.id + .5;
			s.hits[n] = (s.hits[n] ?? 0) + 1;
			if (s.hits[n] >= k.times) s.hits[o.id] = 1e9;
		}
		const drops = bullet && s.by === "shoot" && !flying && o.shot >= 1 || star && o.shot >= STARS.most - 1;
		const dir = !k.vx && !k.follow && !k.ahead && k.push > 5 ? o.x === s.x ? s.face : o.x > s.x ? 1 : -1 : s.face, c = closing ? k.last : k;
		strike(m, o, k.vx ? s.x - s.face * 30 : s.x, closing ? s.face : dir, {
			from: 0,
			to: 0,
			box: k.box,
			dmg: Math.round(c.dmg * crowd),
			stagger: closing || drops ? 90 : k.stagger,
			push: lifts ? 2.5 : drops ? 9 : c.push,
			lift: lifts ? k.lifts : drops ? 6 : c.lift || void 0,
			stop: closing ? 9 : k.every < 9 ? 2 : 5
		}, null, s.kind, m.fighters.find((f) => f.id === s.owner) ?? null);
		if (k.chain && o.state !== "defend") {
			let next = null, best = 260;
			for (const q of m.fighters) {
				const d = Math.abs(q.x - o.x) + Math.abs(q.z - o.z);
				if (q !== o && q.team !== s.team && q.hp > 0 && canBeHit(q) && d < best) {
					best = d;
					next = q;
				}
			}
			if (next) {
				m.shots.push({
					id: m.nextId++,
					kind: k.chain,
					owner: s.owner,
					team: s.team,
					x: next.x,
					y: next.y,
					z: next.z,
					vx: 0,
					vy: 0,
					vz: 0,
					off: 0,
					by: s.by,
					face: next.x > o.x ? 1 : -1,
					t: 0,
					hits: {},
					power: s.power,
					dead: false,
					done: false,
					aim: o.id
				});
				emit(m, "bolt", next, 0, 40, .5);
			}
		}
		if (o.state !== "defend" && o.hp > 0) {
			if (k.burn) hurts(o, c.dmg * crowd * k.burn, s.kind.endsWith("2") || s.kind === "karc" ? 2 : 0);
			if (k.chill) o.slow = Math.max(o.slow, k.chill);
			if (k.pays) {
				const w = m.fighters.find((f) => f.id === s.owner);
				if (w) w.mp = Math.min(CHARACTERS[w.char].mp, w.mp + k.pays);
			}
			if (k.jolt && o.state === "hurt" && o.y <= 0) {
				enter(o, "dizzy");
				o.iced = k.jolt;
				o.jolt = 1;
				o.vx = 0;
				emit(m, "jolt", o, 0, 40);
			}
		}
		if (star && o.state === "hurt") {
			o.shot++;
			o.shotUntil = m.tick + 40;
			o.t = 5;
		}
		if (k.cash && !k.vx && Object.keys(s.hits).length === 1) spill(m, o.x, 40, o.z, k.cash, s.owner);
		if (bullet && (o.state === "hurt" || o.state === "fall")) {
			o.shot++;
			o.shotUntil = m.tick + 45;
		}
		if (k.ice && o.state === "hurt" && o.y <= 0) {
			enter(o, "dizzy");
			o.iced = k.ice;
			o.jolt = 0;
			o.vx = 0;
			emit(m, "frozen", o, 0, 40);
		}
		if (k.hook && o.state !== "defend" && o.hp > 0) {
			const by = m.fighters.find((f) => f.id === s.owner);
			if (by && by.state === "move") {
				startMove(m, by, "reel");
				by.hold = o.id;
				enter(o, "held");
				o.freeze = 0;
			}
		}
		if (k.drops) m.shots.push({
			id: m.nextId++,
			kind: k.drops,
			owner: s.owner,
			team: s.team,
			x: o.x,
			y: 230,
			z: o.z,
			vx: 0,
			vy: 0,
			vz: 0,
			off: 0,
			by: "",
			face: s.face,
			t: 0,
			hits: {},
			power: s.power,
			dead: false,
			done: false
		});
		if (k.rebound) {
			loosen(m, s);
			const r = SHOTS[k.rebound];
			m.shots.push({
				id: m.nextId++,
				kind: k.rebound,
				owner: s.owner,
				team: s.team,
				x: s.x,
				y: s.y + 60 * (k.g ? .3 : 1),
				z: s.z,
				vx: -s.face * r.vx,
				vy: r.vy ?? 0,
				vz: 0,
				off: 0,
				by: s.by,
				face: s.face === 1 ? -1 : 1,
				t: 0,
				hits: {},
				power: Math.min(1, s.power),
				dead: false,
				done: false
			});
		}
		if (!k.pierce) {
			s.dead = true;
			return;
		}
	}
}
function clash(m) {
	for (let i = 0; i < m.shots.length; i++) for (let j = i + 1; j < m.shots.length; j++) {
		const a = m.shots[i], b = m.shots[j];
		if (a.team === b.team || a.dead || b.dead || !SHOTS[a.kind].clash || !SHOTS[b.kind].clash || a.vx * b.vx >= 0) continue;
		if (Math.abs(a.x - b.x) < 34 && Math.abs(a.z - b.z) < 30) {
			a.dead = b.dead = true;
			m.events.push({
				kind: "break",
				x: (a.x + b.x) / 2,
				y: 40,
				z: a.z,
				face: 1,
				power: 2,
				who: 0
			});
		}
	}
}
/** Long combos are fine, but what they do wears off: past the damage that counts in full every blow does less, down to a quarter. A wall buys some room again. */
function wear(o, dmg, by) {
	if (!o.combo) o.room = (by && CHARACTERS[by.char].combo) ?? 120;
	const d = Math.round(dmg * Math.max(.25, Math.min(1, 1 - (o.combo - o.room) / 130)));
	o.combo += d;
	return d;
}
function strike(m, o, fromX, dir, h, by, how = by ? `${by.char}:${by.move}` : "", owner = by) {
	const v = moveOf(o);
	if (o.hold && h.dmg > 0) o.hold = 0;
	const stop = h.stop ?? 3;
	if (v?.parry && o.t >= v.parry[0] && o.t <= v.parry[1] && !h.unblockable) {
		if (by) {
			o.face = by.x >= o.x ? 1 : -1;
			by.freeze = 8;
		}
		startMove(m, o, "counter");
		o.invuln = 20;
		emit(m, "parry", o, 20, 46, 2);
		return;
	}
	const facing = (fromX - o.x) * o.face >= 0;
	if (o.state === "defend" && facing && !h.unblockable) {
		o.guard += h.stagger * .4 + 6;
		o.hp = Math.max(1, o.hp - Math.round(h.dmg * .1));
		o.vx = dir * h.push * .7;
		o.freeze = stop;
		if (o.guard > 45) {
			o.guard = 0;
			enter(o, "hurt");
			emit(m, "break", o, 14, 46, 2);
		} else {
			emit(m, "block", o, 18, 46);
			m.events[m.events.length - 1].with = how;
		}
		return;
	}
	if (o.state === "fall" || o.state === "wall") o.juggle++;
	const dmg = wear(o, h.dmg * CHARACTERS[o.char].armor * soft(m, o) * Math.max(.4, 1 - o.juggle * .09), owner);
	if (owner && owner.giftT > 0 && owner.gift === 2 && dmg > 0) hurts(o, dmg * KAOS.shock, 2);
	o.hp = Math.max(m.practice && !o.summon ? 1 : 0, o.hp - dmg);
	score(m, o, dmg, 1);
	o.redHp = Math.max(o.hp, o.redHp - Math.round(dmg / 3));
	const grit = CHARACTERS[o.char].grit;
	if (grit && o.hp > 0) {
		o.gritT = GRIT;
		if (o.grit < grit && o.state === "move") {
			o.grit += dmg;
			if (o.grit < grit) {
				o.freeze = Math.min(stop, 3);
				emit(m, "absorb", o, 0, 48);
				m.events[m.events.length - 1].with = how;
				return;
			}
			emit(m, "crumble", o, 0, 40, .5);
		}
	}
	o.stagger += h.stagger;
	o.freeze = stop;
	o.hurtSide = o.hurtSide ? 0 : 1;
	o.vx = dir * h.push;
	o.vz = 0;
	const down = (h.lift ?? 0) > 0 || o.stagger > 60 || o.y > 0 || o.hp <= 0;
	if (down) {
		o.face = dir > 0 ? -1 : 1;
		enter(o, "fall");
		o.vy = ((h.lift ?? 0) > 0 ? h.lift : 7) * Math.max(.55, 1 - o.juggle * .05);
		if (h.spike) o.vy = -h.spike;
		if (o.juggle >= JUGGLE_MAX) o.invuln = plain(o) ? 20 : 60;
		o.y = Math.max(o.y, .1);
	} else {
		enter(o, "hurt");
		o.t = -(h.stun ?? 0);
	}
	m.events.push({
		kind: down ? "knock" : "hit",
		x: o.x - dir * 8,
		y: o.y + 46,
		z: o.z,
		face: dir,
		power: dmg / 30,
		who: o.id,
		with: how
	});
	if (o.hp <= 0) emit(m, "ko", o, 0, 40, 3);
}
function separate(m) {
	const solid = (f) => f.y <= 0 && (f.state === "idle" || f.state === "walk" || f.state === "defend" || f.state === "hurt");
	for (let i = 0; i < m.fighters.length; i++) for (let j = i + 1; j < m.fighters.length; j++) {
		const a = m.fighters[i], b = m.fighters[j];
		if (!solid(a) || !solid(b) || Math.abs(a.z - b.z) > 9) continue;
		const gap = 26 - Math.abs(a.x - b.x);
		if (gap <= 0) continue;
		const s = a.x < b.x || a.x === b.x && a.id < b.id ? -1 : 1;
		a.x = clamp(a.x + s * Math.min(2, gap / 2), EDGE, wallAt(m, a, EDGE));
		b.x = clamp(b.x - s * Math.min(2, gap / 2), EDGE, wallAt(m, b, EDGE));
	}
}
// src/net/rollback.ts
function checksum(m) {
	let h = 0x811c9dc5;
	const put = (n) => {
		h = Math.imul(h ^ (Math.round(n * 1e3) | 0), 16777619);
	};
	put(m.tick);
	put(m.rng >>> 1);
	put(m.nextId);
	for (const f of m.fighters) {
		put(f.id);
		put(f.x);
		put(f.y);
		put(f.z);
		put(f.hp);
		put(f.mp);
		put(f.t);
	}
	for (const s of m.shots) {
		put(s.id);
		put(s.x);
		put(s.z);
	}
	return h >>> 0;
}
// server/referee/table.ts
/** One ranked match. The browsers send nothing but buttons; the match that counts is played here. */
var Table = class {
	seats;
	seed;
	place;
	ended;
	match;
	frame = 0;
	going = false;
	over = null;
	entries;
	pressed;
	known;
	gone;
	loaded;
	sums = /* @__PURE__ */ new Map();
	fixed;
	moved;
	spent;
	began;
	paced = 0;
	/** ended: called once, when it is known who has won. */
	constructor(seats, seed, place, now, ended) {
		this.seats = seats;
		this.seed = seed;
		this.place = place;
		this.ended = ended;
		this.entries = seats.map((s) => ({
			char: s.char,
			team: s.team,
			cpu: false
		}));
		this.match = createMatch(this.entries, seed);
		this.began = now;
		this.pressed = seats.map(() => new Array(1).fill(0));
		this.known = seats.map(() => 1);
		this.gone = seats.map(() => 1e400);
		this.loaded = seats.map(() => false);
		this.fixed = seats.map(() => 0);
		this.moved = seats.map(() => now);
		this.spent = seats.map(() => 0);
		const players = seats.map((s, i) => ({
			seat: i + 1,
			name: s.name,
			char: s.char,
			team: s.team,
			ping: 0,
			ready: true
		})), order = players.map((p) => p.seat);
		seats.forEach((s, i) => {
			s.send({
				t: "seat",
				seat: i + 1
			});
			s.send({
				t: "lobby",
				players,
				fill: "even",
				stage: -1,
				place
			});
			s.send({
				t: "begin",
				entries: this.entries,
				order,
				seed,
				stage: -1,
				place
			});
		});
	}
	all(m, but = -1) {
		this.seats.forEach((s, i) => {
			if (i !== but && this.gone[i] === 1e400) s.send(m);
		});
	}
	/** What was pressed, for keeping. */
	get tape() {
		return {
			seed: this.seed,
			place: this.place,
			players: this.seats.map((s) => ({
				uid: s.uid,
				name: s.name,
				char: s.char,
				team: s.team
			})),
			gone: this.gone.map((g) => g === 1e400 ? -1 : g),
			pressed: this.pressed
		};
	}
	from(i, m, now) {
		if (this.gone[i] !== 1e400) return;
		if (m.t === "loaded" && !this.loaded[i]) {
			this.loaded[i] = true;
			this.whenLoaded(now);
		} else if (m.t === "b" && this.going) {
			const from = Number(m.f), b = m.b;
			if (!Array.isArray(b) || !Number.isInteger(from) || from < 0 || from > this.known[i] || b.length > 64) return;
			const was = this.known[i];
			b.forEach((v, k) => {
				if (from + k === this.known[i] && Number.isInteger(v)) this.pressed[i][this.known[i]++] = v & 127;
			});
			if (this.known[i] === was) return;
			const quiet = now - this.moved[i];
			if (quiet > 1e3) this.spent[i] += quiet - 1e3;
			this.moved[i] = now;
			this.all({
				t: "b",
				i,
				f: was,
				b: this.pressed[i].slice(was, this.known[i])
			}, i);
			this.play(now);
		} else if (m.t === "sum" && Number.isInteger(m.f)) {
			const own = this.sums.get(m.f);
			if (own !== void 0 && own !== m.s && now - this.fixed[i] > 700) {
				this.fixed[i] = now;
				this.seats[i].send({
					t: "truth",
					f: this.frame,
					m: cloneMatch(this.match)
				});
			}
		}
	}
	whenLoaded(now) {
		if (!this.going && !this.over && this.loaded.every((l, i) => l || this.gone[i] !== 1e400)) {
			this.going = true;
			this.moved.fill(now);
			this.began = now;
			this.all({ t: "go" });
		}
	}
	play(now) {
		const to = Math.min(...this.known.map((k, i) => this.gone[i] !== 1e400 ? 1e400 : k));
		if (to === 1e400) return;
		while (this.frame < to) {
			const inputs = {};
			this.seats.forEach((_, i) => {
				if (this.frame >= this.gone[i]) {
					const o = this.match.fighters.find((f) => f.id === i + 1);
					if (o) o.cpu = true;
				} else inputs[i + 1] = this.pressed[i][this.frame];
			});
			step(this.match, inputs);
			this.frame++;
			if (this.frame % 60 === 0) {
				this.sums.set(this.frame, checksum(this.match));
				this.sums.delete(this.frame - 1200);
			}
			if (this.match.winner !== -1 && !this.over) this.finish(this.match.winner, "fight");
		}
		if (!this.over && now - this.began > 9e5) this.finish(-2, "time");
	}
	/** Somebody's connection has ended, or he gave up. */
	leave(i, now) {
		if (this.gone[i] !== 1e400) return;
		const f = this.gone[i] = this.known[i], from = Math.max(0, f - 40);
		this.all({
			t: "gone",
			i,
			f,
			b: [from, this.pressed[i].slice(from, f)]
		});
		if (this.over) {
			this.play(now);
			return;
		}
		const here = [0, 1].map((t) => this.seats.some((s, k) => s.team === t && this.gone[k] === 1e400));
		if (!here[0] || !here[1]) this.finish(here[0] ? 0 : here[1] ? 1 : -2, "left");
		else {
			this.whenLoaded(now);
			this.play(now);
		}
	}
	finish(winner, why) {
		if (this.over) return;
		this.over = {
			winner,
			why,
			left: this.gone.flatMap((g, i) => g === 1e400 ? [] : [i]),
			frames: this.frame
		};
		this.ended(this.over);
	}
	/** A few times a second. */
	tick(now) {
		if (this.over) return;
		if (!this.going) {
			if (now - this.began > 12e4) this.finish(-2, "off");
			return;
		}
		const last = Math.min(...this.known.filter((_, i) => this.gone[i] === 1e400));
		this.known.forEach((k, i) => {
			if (!this.over && this.gone[i] === 1e400 && k === last && (now - this.moved[i] > 8e3 || this.spent[i] + Math.max(0, now - this.moved[i] - 1e3) > 25e3)) {
				this.seats[i].send({ t: "out" });
				this.leave(i, now);
			}
		});
		if (now - this.paced > 500) {
			this.paced = now;
			this.seats.forEach((s, i) => {
				const o = this.known.filter((_, k) => k !== i && this.gone[k] === 1e400);
				if (o.length && this.gone[i] === 1e400) s.send({
					t: "pace",
					a: (this.known[i] - o.reduce((x, y) => x + y, 0) / o.length) / 2
				});
			});
		}
	}
};
// server/referee/main.ts
var PORT = Number(process.env.PORT ?? 8100);
var DIR = process.env.DATA ?? "/var/lib/dod-referee";
var FILE = `${DIR}/ladder.json`;
var TAPES = `${DIR}/matches`;
var PLACES = [
	"street",
	"arctic",
	"mine",
	"cafe"
];
mkdirSync(TAPES, { recursive: true });
var backup = new Backup(process.env.KEY ?? "/etc/dod-web/firebase.json");
var ladder = book();
{
	const text = existsSync(FILE) ? readFileSync(FILE, "utf8") : await backup.load();
	if (text) ladder = {
		...book(),
		...JSON.parse(text)
	};
}
function keep() {
	const t = JSON.stringify(ladder);
	writeFileSync(FILE + ".new", t);
	renameSync(FILE + ".new", FILE);
	backup.save(t);
}
var guests = /* @__PURE__ */ new Map();
var tables = /* @__PURE__ */ new Set();
var closing = false;
var queue = (mode) => [...guests.values()].filter((g) => g.mode === mode && !g.table);
function seat(sides, mode, now) {
	const all = sides.flatMap((side, team) => side.map((g) => {
		g.team = team;
		return g;
	}));
	const table = new Table(all, randomInt(1, 0xffffffff), PLACES[randomInt(PLACES.length)], now, (r) => {
		const done = r.why === "off" ? null : settle(ladder, mode, all.map((g, i) => ({
			uid: g.uid,
			name: g.name,
			team: g.team,
			left: r.left.includes(i)
		})), r.winner, Date.now());
		if (done) keep();
		const news = {
			t: "result",
			winner: r.winner,
			why: r.why,
			who: all.map((g, i) => ({
				seat: i + 1,
				from: done?.[i].from ?? g.r,
				to: done?.[i].to ?? g.r
			}))
		};
		all.forEach((g, i) => {
			if (!r.left.includes(i)) g.send(news);
		});
		console.log((/* @__PURE__ */ new Date()).toISOString(), mode, all.map((g, i) => `${g.name}/${g.char}/${g.team}${done ? ` ${done[i].from}>${done[i].to}` : ""}`).join(", "), "winner", r.winner, r.why);
		try {
			writeFileSync(`${TAPES}/${Date.now()}.json.gz`, gzipSync(JSON.stringify({
				mode,
				build: "d7c4b72",
				result: r,
				...table.tape
			})));
			const old = readdirSync(TAPES).sort();
			while (old.length > 1e3) unlinkSync(`${TAPES}/${old.shift()}`);
		} catch (e) {
			console.error(e);
		}
		setTimeout(() => {
			tables.delete(table);
			for (const g of all) if (g.table === table) g.link.close();
		}, 6e3);
	});
	for (const g of all) g.table = table;
	tables.add(table);
}
function tell() {
	for (const mode of ["duel", "team"]) {
		const q = queue(mode), now = Date.now();
		for (const g of q) g.send({
			t: "wait",
			n: q.length,
			secs: Math.round((now - g.since) / 1e3),
			r: g.r,
			party: g.party ? q.filter((o) => o.party === g.party).map((o) => o.name) : []
		});
	}
}
setInterval(() => {
	const now = Date.now();
	for (const t of tables) t.tick(now);
	for (const g of guests.values()) if (now - g.heard > 2e4) g.link.terminate();
}, 250);
setInterval(() => {
	const now = Date.now();
	if (closing) {
		if (!tables.size) process.exit(0);
		return;
	}
	for (let p; p = pair(queue("duel"), now);) seat([[p[0]], [p[1]]], "duel", now);
	for (let t; t = teams(queue("team"), now);) seat(t, "team", now);
	tell();
}, 1e3);
setInterval(() => {
	for (const g of guests.values()) g.send({
		t: "ping",
		at: Date.now()
	});
}, 3e3);
var origins = /^(https:\/\/(fighter\.thedodclan\.com|kries-dev\.github\.io)|http:\/\/(127\.0\.0\.1|localhost):\d+)$/;
var web = createServer((q, a) => {
	const url = new URL(q.url ?? "/", "http://x"), o = q.headers.origin ?? "";
	if (origins.test(o)) {
		a.setHeader("access-control-allow-origin", o);
		a.setHeader("access-control-allow-headers", "authorization");
		a.setHeader("access-control-allow-methods", "GET, PUT, DELETE");
		a.setHeader("vary", "origin");
	}
	const say = (code, x) => {
		a.writeHead(code, {
			"content-type": "application/json",
			"cache-control": "no-store"
		});
		a.end(JSON.stringify(x));
	};
	if (q.method === "OPTIONS") {
		a.writeHead(204);
		a.end();
		return;
	}
	if (q.method === "GET" && url.pathname === "/ladder/top") return say(200, {
		duel: top(ladder, "duel"),
		team: top(ladder, "team"),
		waiting: {
			duel: queue("duel").length,
			team: queue("team").length
		}
	});
	if (q.method === "GET" && url.pathname === "/ladder/player") {
		const n = (url.searchParams.get("name") ?? "").toLowerCase(), of = (m) => {
			const all = Object.values(ladder[m]).filter((p) => p.g).sort((x, y) => y.r - x.r || y.w - x.w), i = all.findIndex((p) => p.name.toLowerCase() === n);
			return i < 0 ? null : {
				place: i + 1,
				...all[i]
			};
		};
		return say(200, {
			duel: of("duel"),
			team: of("team")
		});
	}
	if (q.method === "PUT" && url.pathname === "/ladder/me") {
		whois((q.headers.authorization ?? "").replace(/^Bearer /, "")).then(async (uid) => {
			if (!uid) return say(401, {});
			const name = await nameOf(uid);
			if (!name) return say(404, {});
			for (const m of ["duel", "team"]) if (ladder[m][uid]) ladder[m][uid].name = name;
			keep();
			say(200, {});
		}).catch(() => say(500, {}));
		return;
	}
	if (q.method === "DELETE" && url.pathname === "/ladder/me") {
		whois((q.headers.authorization ?? "").replace(/^Bearer /, "")).then((uid) => {
			if (!uid) return say(401, {});
			if (guests.has(uid)) return say(409, {});
			delete ladder.duel[uid];
			delete ladder.team[uid];
			keep();
			say(200, {});
		}).catch(() => say(500, {}));
		return;
	}
	say(404, {});
});
new import_websocket_server.default({
	server: web,
	path: "/ladder/play",
	maxPayload: 8192,
	verifyClient: (i) => origins.test(i.origin ?? "")
}).on("connection", (link) => {
	let me = null, asked = false, count = 0, second = 0;
	const send = (m) => {
		if (link.readyState === 1) link.send(JSON.stringify(m));
	}, no = (why) => {
		send({
			t: "no",
			why
		});
		link.close();
	};
	const early = setTimeout(() => {
		if (!me) link.close();
	}, 15e3);
	link.on("error", () => link.terminate());
	link.on("message", (data) => {
		const now = Date.now();
		if (now - second > 1e3) {
			second = now;
			count = 0;
		}
		if (++count > 150) {
			link.terminate();
			return;
		}
		let m;
		try {
			m = JSON.parse(String(data));
		} catch {
			return;
		}
		if (!m || typeof m !== "object") return;
		if (me) {
			me.heard = now;
			if (me.table) me.table.from(me.at = me.table.seats.indexOf(me), m, now);
			return;
		}
		if (m.t !== "hi" || asked) return;
		asked = true;
		(async () => {
			if (closing) return no("update");
			if (m.build !== "d7c4b72") return no("version");
			const uid = await whois(m.token), name = uid && await nameOf(uid).catch(() => null);
			if (!uid || !name) return no("login");
			if (link.readyState !== 1) return;
			const old = guests.get(uid);
			if (old) {
				if (old.table && !old.table.over) return no("twice");
				old.link.close();
				guests.delete(uid);
			}
			const mode = m.mode === "team" ? "team" : "duel", party = mode === "team" ? String(m.party ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8) : "";
			if (party && queue("team").filter((g) => g.party === party).length >= 3) return no("party");
			me = {
				uid,
				name,
				char: HEROES.includes(String(m.char)) ? String(m.char) : "darthnox",
				mode,
				party,
				r: rank(ladder, mode, uid, name).r,
				since: now,
				team: 0,
				send,
				link,
				table: null,
				at: 0,
				heard: now
			};
			clearTimeout(early);
			guests.set(uid, me);
			tell();
		})().catch((e) => {
			console.error(e);
			no("server");
		});
	});
	link.on("close", () => {
		clearTimeout(early);
		if (!me) return;
		if (guests.get(me.uid) === me) guests.delete(me.uid);
		if (me.table) me.table.leave(me.table.seats.indexOf(me), Date.now());
	});
});
web.listen(PORT, "127.0.0.1", () => console.log(`Referee d7c4b72 on ${PORT}, ${Object.keys(ladder.duel).length} players, copy in Firebase ${backup.on ? "on" : "off"}`));
var self = fileURLToPath(import.meta.url);
var born = statSync(self).mtimeMs;
setInterval(() => {
	try {
		if (statSync(self).mtimeMs !== born) stop();
	} catch {}
}, 1e4);
function stop() {
	if (closing) return;
	closing = true;
	console.log("Closing after", tables.size, "matches");
	for (const g of guests.values()) if (!g.table) {
		g.send({
			t: "no",
			why: "update"
		});
		g.link.close();
	}
}
process.on("SIGTERM", stop);
export {};
