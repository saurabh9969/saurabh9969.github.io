(() => {
  // src/fake.js
  var S = {};
  var U = null;
  var KEY = "wt-demo";
  try {
    ({ S, U } = JSON.parse(localStorage.getItem(KEY)) || { S: {}, U: null });
  } catch {
  }
  var L = /* @__PURE__ */ new Set();
  var keep = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ S, U }));
    } catch {
    }
    L.forEach((f) => setTimeout(f, 0));
  };
  var c = (x) => JSON.parse(JSON.stringify(x));
  var okAll = (d) => {
    if (window.WT_IN && d) {
      d.okset = { ...Object.fromEntries(Object.keys(S).filter((k) => k.startsWith("slots/")).map((k) => [k.slice(6), 1])), ...d.okset || {} };
    }
    return d;
  };
  var snap = (p) => ({ id: p.split("/")[1], exists: () => p in S, data: () => S[p] && (p === "board/main" ? okAll(c(S[p])) : c(S[p])), metadata: { fromCache: false } });
  var initializeAppCheck = () => ({});
  var ReCaptchaEnterpriseProvider = class {
  };
  var ReCaptchaV3Provider = class {
  };
  var initializeApp = () => ({});
  var getAuth = () => ({});
  var getFirestore = () => ({});
  var onAuthStateChanged = (a, f) => {
    const g = () => f(U);
    L.add(g);
    setTimeout(g, 0);
    return () => L.delete(g);
  };
  var signInAnonymously = async () => {
    const i = "g" + Math.random().toString(36).slice(2, 10);
    U = window.WT_IN ? { uid: i, isAnonymous: false, displayName: "", email: i + "@demo" } : { uid: i, isAnonymous: true };
    keep();
  };
  var GoogleAuthProvider = class {
    static credentialFromError(e) {
      return e.cred;
    }
  };
  var ask = () => window.WT_ASK();
  var linkWithPopup = async (u) => {
    const who = await ask();
    if (S["accounts/" + who.id]) throw Object.assign(Error("used"), { code: "auth/credential-already-in-use", cred: who });
    S["accounts/" + who.id] = { uid: u.uid };
    U = { uid: u.uid, isAnonymous: false, displayName: who.name, email: who.email };
    keep();
    return { user: U };
  };
  var signInWithCredential = async (a, who) => {
    const o9 = S["accounts/" + who.id];
    U = { uid: o9.uid, isAnonymous: false, displayName: who.phone ? o9.name : who.name, email: who.email, ...who.phone ? { phoneNumber: who.phone } : {} };
    keep();
    return { user: U };
  };
  var EmailAuthProvider = class {
    static credential(e, p) {
      return { id: "e:" + e.toLowerCase(), name: e.split("@")[0], email: e };
    }
  };
  var RecaptchaVerifier = class {
    clear() {
    }
  };
  var PhoneAuthProvider = class {
    async verifyPhoneNumber(n) {
      if (/^\+9160000/.test(n)) throw Object.assign(Error("many"), { code: "auth/too-many-requests" });
      return n;
    }
    static credential(n, c2) {
      return { id: "p:" + n, phone: n, code: c2, name: "", email: "" };
    }
    static credentialFromError(e) {
      return e.cred;
    }
  };
  var linkWithCredential = async (u, who) => {
    if (who.phone) {
      if (who.code !== "482916") throw Object.assign(Error("bad"), { code: "auth/invalid-verification-code" });
      if (S["accounts/" + who.id]) throw Object.assign(Error("used"), { code: "auth/credential-already-in-use", cred: who });
      S["accounts/" + who.id] = { uid: u.uid, name: "" };
      U = { uid: u.uid, isAnonymous: false, displayName: "", email: "", phoneNumber: who.phone };
      keep();
      return { user: U };
    }
    if (S["accounts/" + who.id]) throw Object.assign(Error("used"), { code: "auth/email-already-in-use" });
    S["accounts/" + who.id] = { uid: u.uid, name: who.name };
    U = { uid: u.uid, isAnonymous: false, displayName: who.name, email: who.email, emailVerified: false };
    keep();
    return { user: Object.assign(U, { getIdToken: async () => "" }) };
  };
  var signInWithEmailAndPassword = async (a, e) => {
    const k = "accounts/e:" + e.toLowerCase();
    if (!S[k]) throw Object.assign(Error("no"), { code: "auth/invalid-credential" });
    U = { uid: S[k].uid, isAnonymous: false, displayName: S[k].name, email: e, emailVerified: false };
    keep();
    return { user: U };
  };
  var updateProfile = async (u, p) => {
    U.displayName = p.displayName;
    const k = U.phoneNumber ? "accounts/p:" + U.phoneNumber : "accounts/e:" + U.email.toLowerCase();
    if (S[k]) S[k].name = p.displayName;
    keep();
  };
  var sendPasswordResetEmail = async () => {
  };
  var sendEmailVerification = async () => {
  };
  var deleteUser = async () => {
    Object.keys(S).filter((k) => k.startsWith("accounts/") && S[k].uid === U.uid).forEach((k) => delete S[k]);
    U = null;
    keep();
  };
  var signOut = async () => {
    U = null;
    keep();
  };
  var doc = (a, ...p) => a.col ? a.col + "/" + Math.random().toString(36).slice(2, 12) : p.join("/");
  var collection = (d, n) => ({ col: n });
  var where = (f, o, v) => ({ f, o, v });
  var orderBy = (f, dir) => ({ by: f, dir });
  var limit = (n) => ({ n });
  var query = (q, ...w) => ({ ...q, w });
  var hit = (q) => Object.keys(S).filter((p) => p.startsWith(q.col + "/") && (q.w || []).filter((w) => w.o).every((w) => w.o === "==" ? S[p][w.f] === w.v : w.o === ">=" ? S[p][w.f] >= w.v : (S[p][w.f] || []).includes(w.v)));
  var adm = () => U && U.email === "admin@demo";
  var getDoc = async (p) => {
    if (p.startsWith("admin/") && !adm()) throw { code: "permission-denied" };
    return snap(p);
  };
  var getDocs = async (q) => {
    let l = hit(q);
    const b = (q.w || []).find((w) => w.by), n = (q.w || []).find((w) => w.n);
    if (b) l = l.sort((x, y) => (S[y][b.by] || 0) - (S[x][b.by] || 0));
    if (n) l = l.slice(0, n.n);
    return { docs: l.map(snap) };
  };
  var arrayUnion = (...a) => ({ __u: a });
  var setDoc = async (p, d, o) => {
    const old = o?.merge && S[p] || {}, n = { ...old };
    for (const [k, v] of Object.entries(d)) n[k] = v && v.__u ? [.../* @__PURE__ */ new Set([...old[k] || [], ...v.__u])] : v;
    S[p] = c(n);
    if (window.WT_IN && p.startsWith("cm/")) S[p].ok = true;
    keep();
  };
  var deleteDoc = async (p) => {
    delete S[p];
    keep();
  };
  var onSnapshot = (q, f, g2) => {
    if (typeof f !== "function") f = g2;
    let was;
    const g = () => {
      const r = typeof q === "string" ? snap(q) : { docs: hit(q).map(snap), metadata: { fromCache: false } }, k = JSON.stringify(typeof q === "string" ? r.data() : hit(q).map((p) => [p, S[p]]));
      if (k !== was || was === void 0) {
        was = k ?? "";
        f(r);
      }
    };
    L.add(g);
    setTimeout(g, 0);
    return () => L.delete(g);
  };
  var writeBatch = () => {
    const o = [];
    return { set: (p, d) => o.push([p, d]), delete: (p) => o.push([p]), commit: async () => {
      o.forEach(([p, d]) => d ? S[p] = c(d) : delete S[p]);
      keep();
    } };
  };
  var getCountFromServer = async (q) => {
    const n = hit(q).length;
    return { data: () => ({ count: n }) };
  };
  var initializeFirestore = () => ({});
  var persistentLocalCache = () => ({});
  var persistentMultipleTabManager = () => ({});
  var terminate = async () => {
  };
  var clearIndexedDbPersistence = async () => {
  };

  // node_modules/qrcode-generator/dist/qrcode.mjs
  var qrcode = function(typeNumber, errorCorrectionLevel) {
    const PAD0 = 236;
    const PAD1 = 17;
    let _typeNumber = typeNumber;
    const _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    let _modules = null;
    let _moduleCount = 0;
    let _dataCache = null;
    const _dataList = [];
    const _this = {};
    const makeImpl = function(test, maskPattern) {
      _moduleCount = _typeNumber * 4 + 17;
      _modules = (function(moduleCount) {
        const modules = new Array(moduleCount);
        for (let row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (let col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      })(_moduleCount);
      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);
      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }
      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }
      mapData(_dataCache, maskPattern);
    };
    const setupPositionProbePattern = function(row, col) {
      for (let r = -1; r <= 7; r += 1) {
        if (row + r <= -1 || _moduleCount <= row + r) continue;
        for (let c2 = -1; c2 <= 7; c2 += 1) {
          if (col + c2 <= -1 || _moduleCount <= col + c2) continue;
          if (0 <= r && r <= 6 && (c2 == 0 || c2 == 6) || 0 <= c2 && c2 <= 6 && (r == 0 || r == 6) || 2 <= r && r <= 4 && 2 <= c2 && c2 <= 4) {
            _modules[row + r][col + c2] = true;
          } else {
            _modules[row + r][col + c2] = false;
          }
        }
      }
    };
    const getBestMaskPattern = function() {
      let minLostPoint = 0;
      let pattern = 0;
      for (let i = 0; i < 8; i += 1) {
        makeImpl(true, i);
        const lostPoint = QRUtil.getLostPoint(_this);
        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }
      return pattern;
    };
    const setupTimingPattern = function() {
      for (let r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = r % 2 == 0;
      }
      for (let c2 = 8; c2 < _moduleCount - 8; c2 += 1) {
        if (_modules[6][c2] != null) {
          continue;
        }
        _modules[6][c2] = c2 % 2 == 0;
      }
    };
    const setupPositionAdjustPattern = function() {
      const pos = QRUtil.getPatternPosition(_typeNumber);
      for (let i = 0; i < pos.length; i += 1) {
        for (let j = 0; j < pos.length; j += 1) {
          const row = pos[i];
          const col = pos[j];
          if (_modules[row][col] != null) {
            continue;
          }
          for (let r = -2; r <= 2; r += 1) {
            for (let c2 = -2; c2 <= 2; c2 += 1) {
              if (r == -2 || r == 2 || c2 == -2 || c2 == 2 || r == 0 && c2 == 0) {
                _modules[row + r][col + c2] = true;
              } else {
                _modules[row + r][col + c2] = false;
              }
            }
          }
        }
      }
    };
    const setupTypeNumber = function(test) {
      const bits = QRUtil.getBCHTypeNumber(_typeNumber);
      for (let i = 0; i < 18; i += 1) {
        const mod = !test && (bits >> i & 1) == 1;
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }
      for (let i = 0; i < 18; i += 1) {
        const mod = !test && (bits >> i & 1) == 1;
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };
    const setupTypeInfo = function(test, maskPattern) {
      const data = _errorCorrectionLevel << 3 | maskPattern;
      const bits = QRUtil.getBCHTypeInfo(data);
      for (let i = 0; i < 15; i += 1) {
        const mod = !test && (bits >> i & 1) == 1;
        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }
      for (let i = 0; i < 15; i += 1) {
        const mod = !test && (bits >> i & 1) == 1;
        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }
      _modules[_moduleCount - 8][8] = !test;
    };
    const mapData = function(data, maskPattern) {
      let inc = -1;
      let row = _moduleCount - 1;
      let bitIndex = 7;
      let byteIndex = 0;
      const maskFunc = QRUtil.getMaskFunction(maskPattern);
      for (let col = _moduleCount - 1; col > 0; col -= 2) {
        if (col == 6) col -= 1;
        while (true) {
          for (let c2 = 0; c2 < 2; c2 += 1) {
            if (_modules[row][col - c2] == null) {
              let dark = false;
              if (byteIndex < data.length) {
                dark = (data[byteIndex] >>> bitIndex & 1) == 1;
              }
              const mask = maskFunc(row, col - c2);
              if (mask) {
                dark = !dark;
              }
              _modules[row][col - c2] = dark;
              bitIndex -= 1;
              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }
          row += inc;
          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };
    const createBytes = function(buffer, rsBlocks) {
      let offset = 0;
      let maxDcCount = 0;
      let maxEcCount = 0;
      const dcdata = new Array(rsBlocks.length);
      const ecdata = new Array(rsBlocks.length);
      for (let r = 0; r < rsBlocks.length; r += 1) {
        const dcCount = rsBlocks[r].dataCount;
        const ecCount = rsBlocks[r].totalCount - dcCount;
        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);
        dcdata[r] = new Array(dcCount);
        for (let i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 255 & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;
        const rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        const rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);
        const modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (let i = 0; i < ecdata[r].length; i += 1) {
          const modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
        }
      }
      let totalCodeCount = 0;
      for (let i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }
      const data = new Array(totalCodeCount);
      let index = 0;
      for (let i = 0; i < maxDcCount; i += 1) {
        for (let r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }
      for (let i = 0; i < maxEcCount; i += 1) {
        for (let r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }
      return data;
    };
    const createData = function(typeNumber2, errorCorrectionLevel2, dataList) {
      const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, errorCorrectionLevel2);
      const buffer = qrBitBuffer();
      for (let i = 0; i < dataList.length; i += 1) {
        const data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
        data.write(buffer);
      }
      let totalDataCount = 0;
      for (let i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }
      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
      }
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }
      while (true) {
        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);
        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }
      return createBytes(buffer, rsBlocks);
    };
    _this.addData = function(data, mode) {
      mode = mode || "Byte";
      let newData = null;
      switch (mode) {
        case "Numeric":
          newData = qrNumber(data);
          break;
        case "Alphanumeric":
          newData = qrAlphaNum(data);
          break;
        case "Byte":
          newData = qr8BitByte(data);
          break;
        case "Kanji":
          newData = qrKanji(data);
          break;
        default:
          throw "mode:" + mode;
      }
      _dataList.push(newData);
      _dataCache = null;
    };
    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + "," + col;
      }
      return _modules[row][col];
    };
    _this.getModuleCount = function() {
      return _moduleCount;
    };
    _this.make = function() {
      if (_typeNumber < 1) {
        let typeNumber2 = 1;
        for (; typeNumber2 < 40; typeNumber2++) {
          const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, _errorCorrectionLevel);
          const buffer = qrBitBuffer();
          for (let i = 0; i < _dataList.length; i++) {
            const data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
            data.write(buffer);
          }
          let totalDataCount = 0;
          for (let i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }
          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }
        _typeNumber = typeNumber2;
      }
      makeImpl(false, getBestMaskPattern());
    };
    _this.createTableTag = function(cellSize, margin) {
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      let qrHtml = "";
      qrHtml += '<table style="';
      qrHtml += " border-width: 0px; border-style: none;";
      qrHtml += " border-collapse: collapse;";
      qrHtml += " padding: 0px; margin: " + margin + "px;";
      qrHtml += '">';
      qrHtml += "<tbody>";
      for (let r = 0; r < _this.getModuleCount(); r += 1) {
        qrHtml += "<tr>";
        for (let c2 = 0; c2 < _this.getModuleCount(); c2 += 1) {
          qrHtml += '<td style="';
          qrHtml += " border-width: 0px; border-style: none;";
          qrHtml += " border-collapse: collapse;";
          qrHtml += " padding: 0px; margin: 0px;";
          qrHtml += " width: " + cellSize + "px;";
          qrHtml += " height: " + cellSize + "px;";
          qrHtml += " background-color: ";
          qrHtml += _this.isDark(r, c2) ? "#000000" : "#ffffff";
          qrHtml += ";";
          qrHtml += '"/>';
        }
        qrHtml += "</tr>";
      }
      qrHtml += "</tbody>";
      qrHtml += "</table>";
      return qrHtml;
    };
    _this.createSvgTag = function(cellSize, margin, alt, title) {
      let opts = {};
      if (typeof arguments[0] == "object") {
        opts = arguments[0];
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      alt = typeof alt === "string" ? { text: alt } : alt || {};
      alt.text = alt.text || null;
      alt.id = alt.text ? alt.id || "qrcode-description" : null;
      title = typeof title === "string" ? { text: title } : title || {};
      title.text = title.text || null;
      title.id = title.text ? title.id || "qrcode-title" : null;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      let c2, mc, r, mr, qrSvg = "", rect;
      rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : "";
      qrSvg += ' viewBox="0 0 ' + size + " " + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += title.text || alt.text ? ' role="img" aria-labelledby="' + escapeXml([title.id, alt.id].join(" ").trim()) + '"' : "";
      qrSvg += ">";
      qrSvg += title.text ? '<title id="' + escapeXml(title.id) + '">' + escapeXml(title.text) + "</title>" : "";
      qrSvg += alt.text ? '<description id="' + escapeXml(alt.id) + '">' + escapeXml(alt.text) + "</description>" : "";
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';
      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c2 = 0; c2 < _this.getModuleCount(); c2 += 1) {
          if (_this.isDark(r, c2)) {
            mc = c2 * cellSize + margin;
            qrSvg += "M" + mc + "," + mr + rect;
          }
        }
      }
      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += "</svg>";
      return qrSvg;
    };
    _this.createDataURL = function(cellSize, margin) {
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      const min = margin;
      const max = size - margin;
      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          const c2 = Math.floor((x - min) / cellSize);
          const r = Math.floor((y - min) / cellSize);
          return _this.isDark(r, c2) ? 0 : 1;
        } else {
          return 1;
        }
      });
    };
    _this.createImgTag = function(cellSize, margin, alt) {
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      let img = "";
      img += "<img";
      img += ' src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += ' width="';
      img += size;
      img += '"';
      img += ' height="';
      img += size;
      img += '"';
      if (alt) {
        img += ' alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += "/>";
      return img;
    };
    const escapeXml = function(s) {
      let escaped = "";
      for (let i = 0; i < s.length; i += 1) {
        const c2 = s.charAt(i);
        switch (c2) {
          case "<":
            escaped += "&lt;";
            break;
          case ">":
            escaped += "&gt;";
            break;
          case "&":
            escaped += "&amp;";
            break;
          case '"':
            escaped += "&quot;";
            break;
          default:
            escaped += c2;
            break;
        }
      }
      return escaped;
    };
    const _createHalfASCII = function(margin) {
      const cellSize = 1;
      margin = typeof margin == "undefined" ? cellSize * 2 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      const min = margin;
      const max = size - margin;
      let y, x, r1, r2, p;
      const blocks = {
        "\u2588\u2588": "\u2588",
        "\u2588 ": "\u2580",
        " \u2588": "\u2584",
        "  ": " "
      };
      const blocksLastLineNoMargin = {
        "\u2588\u2588": "\u2580",
        "\u2588 ": "\u2580",
        " \u2588": " ",
        "  ": " "
      };
      let ascii = "";
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = "\u2588";
          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = " ";
          }
          if (min <= x && x < max && min <= y + 1 && y + 1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += " ";
          } else {
            p += "\u2588";
          }
          ascii += margin < 1 && y + 1 >= max ? blocksLastLineNoMargin[p] : blocks[p];
        }
        ascii += "\n";
      }
      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size + 1).join("\u2580");
      }
      return ascii.substring(0, ascii.length - 1);
    };
    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;
      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }
      cellSize -= 1;
      margin = typeof margin == "undefined" ? cellSize * 2 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      const min = margin;
      const max = size - margin;
      let y, x, r, p;
      const white = Array(cellSize + 1).join("\u2588\u2588");
      const black = Array(cellSize + 1).join("  ");
      let ascii = "";
      let line = "";
      for (y = 0; y < size; y += 1) {
        r = Math.floor((y - min) / cellSize);
        line = "";
        for (x = 0; x < size; x += 1) {
          p = 1;
          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }
          line += p ? white : black;
        }
        for (r = 0; r < cellSize; r += 1) {
          ascii += line + "\n";
        }
      }
      return ascii.substring(0, ascii.length - 1);
    };
    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      const length = _this.getModuleCount();
      for (let row = 0; row < length; row++) {
        for (let col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? "black" : "white";
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    };
    return _this;
  };
  qrcode.stringToBytes = function(s) {
    const bytes = [];
    for (let i = 0; i < s.length; i += 1) {
      const c2 = s.charCodeAt(i);
      bytes.push(c2 & 255);
    }
    return bytes;
  };
  qrcode.createStringToBytes = function(unicodeData, numChars) {
    const unicodeMap = (function() {
      const bin = base64DecodeInputStream(unicodeData);
      const read = function() {
        const b = bin.read();
        if (b == -1) throw "eof";
        return b;
      };
      let count = 0;
      const unicodeMap2 = {};
      while (true) {
        const b0 = bin.read();
        if (b0 == -1) break;
        const b1 = read();
        const b2 = read();
        const b3 = read();
        const k = String.fromCharCode(b0 << 8 | b1);
        const v = b2 << 8 | b3;
        unicodeMap2[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + " != " + numChars;
      }
      return unicodeMap2;
    })();
    const unknownChar = "?".charCodeAt(0);
    return function(s) {
      const bytes = [];
      for (let i = 0; i < s.length; i += 1) {
        const c2 = s.charCodeAt(i);
        if (c2 < 128) {
          bytes.push(c2);
        } else {
          const b = unicodeMap[s.charAt(i)];
          if (typeof b == "number") {
            if ((b & 255) == b) {
              bytes.push(b);
            } else {
              bytes.push(b >>> 8);
              bytes.push(b & 255);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };
  var QRMode = {
    MODE_NUMBER: 1 << 0,
    MODE_ALPHA_NUM: 1 << 1,
    MODE_8BIT_BYTE: 1 << 2,
    MODE_KANJI: 1 << 3
  };
  var QRErrorCorrectionLevel = {
    L: 1,
    M: 0,
    Q: 3,
    H: 2
  };
  var QRMaskPattern = {
    PATTERN000: 0,
    PATTERN001: 1,
    PATTERN010: 2,
    PATTERN011: 3,
    PATTERN100: 4,
    PATTERN101: 5,
    PATTERN110: 6,
    PATTERN111: 7
  };
  var QRUtil = (function() {
    const PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    const G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
    const G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
    const G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
    const _this = {};
    const getBCHDigit = function(data) {
      let digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };
    _this.getBCHTypeInfo = function(data) {
      let d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= G15 << getBCHDigit(d) - getBCHDigit(G15);
      }
      return (data << 10 | d) ^ G15_MASK;
    };
    _this.getBCHTypeNumber = function(data) {
      let d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= G18 << getBCHDigit(d) - getBCHDigit(G18);
      }
      return data << 12 | d;
    };
    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };
    _this.getMaskFunction = function(maskPattern) {
      switch (maskPattern) {
        case QRMaskPattern.PATTERN000:
          return function(i, j) {
            return (i + j) % 2 == 0;
          };
        case QRMaskPattern.PATTERN001:
          return function(i, j) {
            return i % 2 == 0;
          };
        case QRMaskPattern.PATTERN010:
          return function(i, j) {
            return j % 3 == 0;
          };
        case QRMaskPattern.PATTERN011:
          return function(i, j) {
            return (i + j) % 3 == 0;
          };
        case QRMaskPattern.PATTERN100:
          return function(i, j) {
            return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 == 0;
          };
        case QRMaskPattern.PATTERN101:
          return function(i, j) {
            return i * j % 2 + i * j % 3 == 0;
          };
        case QRMaskPattern.PATTERN110:
          return function(i, j) {
            return (i * j % 2 + i * j % 3) % 2 == 0;
          };
        case QRMaskPattern.PATTERN111:
          return function(i, j) {
            return (i * j % 3 + (i + j) % 2) % 2 == 0;
          };
        default:
          throw "bad maskPattern:" + maskPattern;
      }
    };
    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      let a = qrPolynomial([1], 0);
      for (let i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0));
      }
      return a;
    };
    _this.getLengthInBits = function(mode, type) {
      if (1 <= type && type < 10) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 10;
          case QRMode.MODE_ALPHA_NUM:
            return 9;
          case QRMode.MODE_8BIT_BYTE:
            return 8;
          case QRMode.MODE_KANJI:
            return 8;
          default:
            throw "mode:" + mode;
        }
      } else if (type < 27) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 12;
          case QRMode.MODE_ALPHA_NUM:
            return 11;
          case QRMode.MODE_8BIT_BYTE:
            return 16;
          case QRMode.MODE_KANJI:
            return 10;
          default:
            throw "mode:" + mode;
        }
      } else if (type < 41) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 14;
          case QRMode.MODE_ALPHA_NUM:
            return 13;
          case QRMode.MODE_8BIT_BYTE:
            return 16;
          case QRMode.MODE_KANJI:
            return 12;
          default:
            throw "mode:" + mode;
        }
      } else {
        throw "type:" + type;
      }
    };
    _this.getLostPoint = function(qrcode2) {
      const moduleCount = qrcode2.getModuleCount();
      let lostPoint = 0;
      for (let row = 0; row < moduleCount; row += 1) {
        for (let col = 0; col < moduleCount; col += 1) {
          let sameCount = 0;
          const dark = qrcode2.isDark(row, col);
          for (let r = -1; r <= 1; r += 1) {
            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }
            for (let c2 = -1; c2 <= 1; c2 += 1) {
              if (col + c2 < 0 || moduleCount <= col + c2) {
                continue;
              }
              if (r == 0 && c2 == 0) {
                continue;
              }
              if (dark == qrcode2.isDark(row + r, col + c2)) {
                sameCount += 1;
              }
            }
          }
          if (sameCount > 5) {
            lostPoint += 3 + sameCount - 5;
          }
        }
      }
      ;
      for (let row = 0; row < moduleCount - 1; row += 1) {
        for (let col = 0; col < moduleCount - 1; col += 1) {
          let count = 0;
          if (qrcode2.isDark(row, col)) count += 1;
          if (qrcode2.isDark(row + 1, col)) count += 1;
          if (qrcode2.isDark(row, col + 1)) count += 1;
          if (qrcode2.isDark(row + 1, col + 1)) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }
      for (let row = 0; row < moduleCount; row += 1) {
        for (let col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode2.isDark(row, col) && !qrcode2.isDark(row, col + 1) && qrcode2.isDark(row, col + 2) && qrcode2.isDark(row, col + 3) && qrcode2.isDark(row, col + 4) && !qrcode2.isDark(row, col + 5) && qrcode2.isDark(row, col + 6)) {
            lostPoint += 40;
          }
        }
      }
      for (let col = 0; col < moduleCount; col += 1) {
        for (let row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode2.isDark(row, col) && !qrcode2.isDark(row + 1, col) && qrcode2.isDark(row + 2, col) && qrcode2.isDark(row + 3, col) && qrcode2.isDark(row + 4, col) && !qrcode2.isDark(row + 5, col) && qrcode2.isDark(row + 6, col)) {
            lostPoint += 40;
          }
        }
      }
      let darkCount = 0;
      for (let col = 0; col < moduleCount; col += 1) {
        for (let row = 0; row < moduleCount; row += 1) {
          if (qrcode2.isDark(row, col)) {
            darkCount += 1;
          }
        }
      }
      const ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;
      return lostPoint;
    };
    return _this;
  })();
  var QRMath = (function() {
    const EXP_TABLE = new Array(256);
    const LOG_TABLE = new Array(256);
    for (let i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (let i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
    }
    for (let i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i]] = i;
    }
    const _this = {};
    _this.glog = function(n) {
      if (n < 1) {
        throw "glog(" + n + ")";
      }
      return LOG_TABLE[n];
    };
    _this.gexp = function(n) {
      while (n < 0) {
        n += 255;
      }
      while (n >= 256) {
        n -= 255;
      }
      return EXP_TABLE[n];
    };
    return _this;
  })();
  var qrPolynomial = function(num, shift) {
    if (typeof num.length == "undefined") {
      throw num.length + "/" + shift;
    }
    const _num = (function() {
      let offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      const _num2 = new Array(num.length - offset + shift);
      for (let i = 0; i < num.length - offset; i += 1) {
        _num2[i] = num[i + offset];
      }
      return _num2;
    })();
    const _this = {};
    _this.getAt = function(index) {
      return _num[index];
    };
    _this.getLength = function() {
      return _num.length;
    };
    _this.multiply = function(e) {
      const num2 = new Array(_this.getLength() + e.getLength() - 1);
      for (let i = 0; i < _this.getLength(); i += 1) {
        for (let j = 0; j < e.getLength(); j += 1) {
          num2[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i)) + QRMath.glog(e.getAt(j)));
        }
      }
      return qrPolynomial(num2, 0);
    };
    _this.mod = function(e) {
      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }
      const ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e.getAt(0));
      const num2 = new Array(_this.getLength());
      for (let i = 0; i < _this.getLength(); i += 1) {
        num2[i] = _this.getAt(i);
      }
      for (let i = 0; i < e.getLength(); i += 1) {
        num2[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i)) + ratio);
      }
      return qrPolynomial(num2, 0).mod(e);
    };
    return _this;
  };
  var QRRSBlock = (function() {
    const RS_BLOCK_TABLE = [
      // L
      // M
      // Q
      // H
      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],
      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],
      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],
      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],
      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],
      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],
      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],
      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],
      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],
      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],
      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],
      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],
      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],
      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],
      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],
      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],
      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],
      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],
      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],
      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],
      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],
      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],
      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],
      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],
      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],
      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],
      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],
      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],
      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],
      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],
      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],
      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],
      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],
      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],
      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],
      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],
      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],
      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],
      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],
      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];
    const qrRSBlock = function(totalCount, dataCount) {
      const _this2 = {};
      _this2.totalCount = totalCount;
      _this2.dataCount = dataCount;
      return _this2;
    };
    const _this = {};
    const getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case QRErrorCorrectionLevel.L:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
        case QRErrorCorrectionLevel.M:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
        case QRErrorCorrectionLevel.Q:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
        case QRErrorCorrectionLevel.H:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
      const rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
      if (typeof rsBlock == "undefined") {
        throw "bad rs block @ typeNumber:" + typeNumber + "/errorCorrectionLevel:" + errorCorrectionLevel;
      }
      const length = rsBlock.length / 3;
      const list = [];
      for (let i = 0; i < length; i += 1) {
        const count = rsBlock[i * 3 + 0];
        const totalCount = rsBlock[i * 3 + 1];
        const dataCount = rsBlock[i * 3 + 2];
        for (let j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount));
        }
      }
      return list;
    };
    return _this;
  })();
  var qrBitBuffer = function() {
    const _buffer = [];
    let _length = 0;
    const _this = {};
    _this.getBuffer = function() {
      return _buffer;
    };
    _this.getAt = function(index) {
      const bufIndex = Math.floor(index / 8);
      return (_buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
    };
    _this.put = function(num, length) {
      for (let i = 0; i < length; i += 1) {
        _this.putBit((num >>> length - i - 1 & 1) == 1);
      }
    };
    _this.getLengthInBits = function() {
      return _length;
    };
    _this.putBit = function(bit) {
      const bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }
      if (bit) {
        _buffer[bufIndex] |= 128 >>> _length % 8;
      }
      _length += 1;
    };
    return _this;
  };
  var qrNumber = function(data) {
    const _mode = QRMode.MODE_NUMBER;
    const _data = data;
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _data.length;
    };
    _this.write = function(buffer) {
      const data2 = _data;
      let i = 0;
      while (i + 2 < data2.length) {
        buffer.put(strToNum(data2.substring(i, i + 3)), 10);
        i += 3;
      }
      if (i < data2.length) {
        if (data2.length - i == 1) {
          buffer.put(strToNum(data2.substring(i, i + 1)), 4);
        } else if (data2.length - i == 2) {
          buffer.put(strToNum(data2.substring(i, i + 2)), 7);
        }
      }
    };
    const strToNum = function(s) {
      let num = 0;
      for (let i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i));
      }
      return num;
    };
    const chatToNum = function(c2) {
      if ("0" <= c2 && c2 <= "9") {
        return c2.charCodeAt(0) - "0".charCodeAt(0);
      }
      throw "illegal char :" + c2;
    };
    return _this;
  };
  var qrAlphaNum = function(data) {
    const _mode = QRMode.MODE_ALPHA_NUM;
    const _data = data;
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _data.length;
    };
    _this.write = function(buffer) {
      const s = _data;
      let i = 0;
      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i)) * 45 + getCode(s.charAt(i + 1)),
          11
        );
        i += 2;
      }
      if (i < s.length) {
        buffer.put(getCode(s.charAt(i)), 6);
      }
    };
    const getCode = function(c2) {
      if ("0" <= c2 && c2 <= "9") {
        return c2.charCodeAt(0) - "0".charCodeAt(0);
      } else if ("A" <= c2 && c2 <= "Z") {
        return c2.charCodeAt(0) - "A".charCodeAt(0) + 10;
      } else {
        switch (c2) {
          case " ":
            return 36;
          case "$":
            return 37;
          case "%":
            return 38;
          case "*":
            return 39;
          case "+":
            return 40;
          case "-":
            return 41;
          case ".":
            return 42;
          case "/":
            return 43;
          case ":":
            return 44;
          default:
            throw "illegal char :" + c2;
        }
      }
    };
    return _this;
  };
  var qr8BitByte = function(data) {
    const _mode = QRMode.MODE_8BIT_BYTE;
    const _data = data;
    const _bytes = qrcode.stringToBytes(data);
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _bytes.length;
    };
    _this.write = function(buffer) {
      for (let i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };
    return _this;
  };
  var qrKanji = function(data) {
    const _mode = QRMode.MODE_KANJI;
    const _data = data;
    const stringToBytes2 = qrcode.stringToBytes;
    !(function(c2, code) {
      const test = stringToBytes2(c2);
      if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
        throw "sjis not supported.";
      }
    })("\u53CB", 38726);
    const _bytes = stringToBytes2(data);
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };
    _this.write = function(buffer) {
      const data2 = _bytes;
      let i = 0;
      while (i + 1 < data2.length) {
        let c2 = (255 & data2[i]) << 8 | 255 & data2[i + 1];
        if (33088 <= c2 && c2 <= 40956) {
          c2 -= 33088;
        } else if (57408 <= c2 && c2 <= 60351) {
          c2 -= 49472;
        } else {
          throw "illegal char at " + (i + 1) + "/" + c2;
        }
        c2 = (c2 >>> 8 & 255) * 192 + (c2 & 255);
        buffer.put(c2, 13);
        i += 2;
      }
      if (i < data2.length) {
        throw "illegal char at " + (i + 1);
      }
    };
    return _this;
  };
  var byteArrayOutputStream = function() {
    const _bytes = [];
    const _this = {};
    _this.writeByte = function(b) {
      _bytes.push(b & 255);
    };
    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };
    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (let i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };
    _this.writeString = function(s) {
      for (let i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i));
      }
    };
    _this.toByteArray = function() {
      return _bytes;
    };
    _this.toString = function() {
      let s = "";
      s += "[";
      for (let i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ",";
        }
        s += _bytes[i];
      }
      s += "]";
      return s;
    };
    return _this;
  };
  var base64EncodeOutputStream = function() {
    let _buffer = 0;
    let _buflen = 0;
    let _length = 0;
    let _base64 = "";
    const _this = {};
    const writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 63));
    };
    const encode = function(n) {
      if (n < 0) {
        throw "n:" + n;
      } else if (n < 26) {
        return 65 + n;
      } else if (n < 52) {
        return 97 + (n - 26);
      } else if (n < 62) {
        return 48 + (n - 52);
      } else if (n == 62) {
        return 43;
      } else if (n == 63) {
        return 47;
      } else {
        throw "n:" + n;
      }
    };
    _this.writeByte = function(n) {
      _buffer = _buffer << 8 | n & 255;
      _buflen += 8;
      _length += 1;
      while (_buflen >= 6) {
        writeEncoded(_buffer >>> _buflen - 6);
        _buflen -= 6;
      }
    };
    _this.flush = function() {
      if (_buflen > 0) {
        writeEncoded(_buffer << 6 - _buflen);
        _buffer = 0;
        _buflen = 0;
      }
      if (_length % 3 != 0) {
        const padlen = 3 - _length % 3;
        for (let i = 0; i < padlen; i += 1) {
          _base64 += "=";
        }
      }
    };
    _this.toString = function() {
      return _base64;
    };
    return _this;
  };
  var base64DecodeInputStream = function(str) {
    const _str = str;
    let _pos = 0;
    let _buffer = 0;
    let _buflen = 0;
    const _this = {};
    _this.read = function() {
      while (_buflen < 8) {
        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw "unexpected end of file./" + _buflen;
        }
        const c2 = _str.charAt(_pos);
        _pos += 1;
        if (c2 == "=") {
          _buflen = 0;
          return -1;
        } else if (c2.match(/^\s$/)) {
          continue;
        }
        _buffer = _buffer << 6 | decode(c2.charCodeAt(0));
        _buflen += 6;
      }
      const n = _buffer >>> _buflen - 8 & 255;
      _buflen -= 8;
      return n;
    };
    const decode = function(c2) {
      if (65 <= c2 && c2 <= 90) {
        return c2 - 65;
      } else if (97 <= c2 && c2 <= 122) {
        return c2 - 97 + 26;
      } else if (48 <= c2 && c2 <= 57) {
        return c2 - 48 + 52;
      } else if (c2 == 43) {
        return 62;
      } else if (c2 == 47) {
        return 63;
      } else {
        throw "c:" + c2;
      }
    };
    return _this;
  };
  var gifImage = function(width, height) {
    const _width = width;
    const _height = height;
    const _data = new Array(width * height);
    const _this = {};
    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };
    _this.write = function(out) {
      out.writeString("GIF87a");
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(128);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(255);
      out.writeByte(255);
      out.writeByte(255);
      out.writeString(",");
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);
      const lzwMinCodeSize = 2;
      const raster = getLZWRaster(lzwMinCodeSize);
      out.writeByte(lzwMinCodeSize);
      let offset = 0;
      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }
      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0);
      out.writeString(";");
    };
    const bitOutputStream = function(out) {
      const _out = out;
      let _bitLength = 0;
      let _bitBuffer = 0;
      const _this2 = {};
      _this2.write = function(data, length) {
        if (data >>> length != 0) {
          throw "length over";
        }
        while (_bitLength + length >= 8) {
          _out.writeByte(255 & (data << _bitLength | _bitBuffer));
          length -= 8 - _bitLength;
          data >>>= 8 - _bitLength;
          _bitBuffer = 0;
          _bitLength = 0;
        }
        _bitBuffer = data << _bitLength | _bitBuffer;
        _bitLength = _bitLength + length;
      };
      _this2.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };
      return _this2;
    };
    const getLZWRaster = function(lzwMinCodeSize) {
      const clearCode = 1 << lzwMinCodeSize;
      const endCode = (1 << lzwMinCodeSize) + 1;
      let bitLength = lzwMinCodeSize + 1;
      const table = lzwTable();
      for (let i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i));
      }
      table.add(String.fromCharCode(clearCode));
      table.add(String.fromCharCode(endCode));
      const byteOut = byteArrayOutputStream();
      const bitOut = bitOutputStream(byteOut);
      bitOut.write(clearCode, bitLength);
      let dataIndex = 0;
      let s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;
      while (dataIndex < _data.length) {
        const c2 = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;
        if (table.contains(s + c2)) {
          s = s + c2;
        } else {
          bitOut.write(table.indexOf(s), bitLength);
          if (table.size() < 4095) {
            if (table.size() == 1 << bitLength) {
              bitLength += 1;
            }
            table.add(s + c2);
          }
          s = c2;
        }
      }
      bitOut.write(table.indexOf(s), bitLength);
      bitOut.write(endCode, bitLength);
      bitOut.flush();
      return byteOut.toByteArray();
    };
    const lzwTable = function() {
      const _map = {};
      let _size = 0;
      const _this2 = {};
      _this2.add = function(key) {
        if (_this2.contains(key)) {
          throw "dup key:" + key;
        }
        _map[key] = _size;
        _size += 1;
      };
      _this2.size = function() {
        return _size;
      };
      _this2.indexOf = function(key) {
        return _map[key];
      };
      _this2.contains = function(key) {
        return typeof _map[key] != "undefined";
      };
      return _this2;
    };
    return _this;
  };
  var createDataURL = function(width, height, getPixel) {
    const gif = gifImage(width, height);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y));
      }
    }
    const b = byteArrayOutputStream();
    gif.write(b);
    const base64 = base64EncodeOutputStream();
    const bytes = b.toByteArray();
    for (let i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();
    return "data:image/gif;base64," + base64;
  };
  var qrcode_default = qrcode;
  var stringToBytes = qrcode.stringToBytes;

  // src/cloud.js
  var cfg = window.WT_CONFIG || {};
  window.WTQR = (t) => {
    const q = qrcode_default(0, "M");
    q.addData(t);
    q.make();
    const n = q.getModuleCount();
    let d = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return { n, d };
  };
  var inApp = /Instagram|FBAN|FBAV|FB_IAB|; wv\)/.test(navigator.userAgent);
  if (cfg.apiKey) {
    const app = initializeApp(cfg);
    if (cfg.appCheckKey) try {
      initializeAppCheck(app, { provider: cfg.appCheckType === "v3" ? new ReCaptchaV3Provider(cfg.appCheckKey) : new ReCaptchaEnterpriseProvider(cfg.appCheckKey), isTokenAutoRefreshEnabled: true });
    } catch (e) {
      console.log("app check", e.code || e);
    }
    const auth = getAuth(app);
    let db;
    const safe = (() => {
      try {
        return localStorage.getItem("wt-adm") === "1";
      } catch {
        return true;
      }
    })();
    try {
      db = safe || window.WT_ASK ? getFirestore(app) : initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager(), cacheSizeBytes: 20971520 }) });
    } catch {
      db = getFirestore(app);
    }
    let user = null, admin = false;
    const ready = new Promise((ok, no) => {
      const stop = onAuthStateChanged(auth, async (u) => {
        if (!u) {
          try {
            await signInAnonymously(auth);
          } catch (e) {
            stop();
            no(e);
          }
          return;
        }
        stop();
        user = u;
        if (!u.isAnonymous) try {
          await getDoc(doc(db, "admin", "check"));
          admin = true;
          if (!safe && !window.WT_ASK) {
            try {
              localStorage.setItem("wt-adm", "1");
            } catch {
            }
            location.reload();
            return;
          }
        } catch {
          admin = false;
          if (safe) try {
            localStorage.removeItem("wt-adm");
          } catch {
          }
        }
        ok(u);
      }, no);
    });
    ready.catch((e) => console.log("sign-in", e.code || e));
    const SETL = "villa dj bbq fire mic games dost band rain foam movie magic".split(" "), slotId = (d, l, gs, pc) => {
      const k = SETL.map((e, i) => (l || []).includes(e) ? "abcdefghijkl"[i] : "").join("");
      return k ? (pc ? "p" + pc : "") + (gs ? "gst" : "set") + k + "x" + d : "";
    };
    const slotOf = (v, d) => String(v.sx || "").split(",").find((x) => x.slice(-8) === d) || slotId(d, v.evs, v.gs, v.pc), evsOn = (v, d) => {
      const m = /(?:set|gst)([a-l]+)x/.exec(slotOf(v, d));
      return m ? [...m[1]].map((c2) => SETL["abcdefghijkl".indexOf(c2)]) : v.evs || [];
    };
    const hush = async (t) => /^p[2-9A-Z]{6,12}(set|gst)/.test(t) ? "h" + [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("wt:" + t)))].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("") : t;
    const hidden = async (v) => {
      const H = {};
      for (const d of v.dates) {
        const t = slotOf(v, d);
        H[t] = await hush(t);
      }
      return H;
    }, rnd = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => (b % 36).toString(36)).join("");
    const tokens = (v, k, H = {}) => {
      const tr = v.trips || [], party = !v.only, sex = k < (v.boys || 0) ? "m" : k < (v.boys || 0) + (v.girls || 0) ? "w" : "";
      return [
        "all",
        ...party ? [...v.dates, ...v.dates.map((d) => slotOf(v, d)).filter(Boolean).map((t) => H[t] || t)] : [],
        ...[...new Set(v.dates.flatMap((d) => evsOn(v, d)))].map((e) => "ev:" + e),
        ...v.dates.flatMap((d) => evsOn(v, d).map((e) => d + ":" + e)),
        ...tr.flatMap((t) => ["tr:" + t, ...v.dates.map((d) => d + ":tr:" + t)]),
        ...party && sex ? v.dates.map((d) => d + ":" + sex) : [],
        ...party && k === 0 && v.av ? v.dates.map((d) => d + ":av:" + v.av) : [],
        ...k === 0 && v.ref ? ["ref:" + v.ref] : [],
        ...v.grp ? ["g:" + v.grp, ...v.dates.map((d) => "g:" + v.grp + ":" + d)] : []
      ];
    };
    const unseat = async (n, L2) => {
      while (L2.length > 2) {
        const b = writeBatch(db);
        L2.splice(0, 4).forEach((k) => b.delete(doc(db, "ballots", n + "_" + k)));
        await b.commit();
      }
      return L2;
    }, down = (a, z) => Array.from({ length: Math.max(0, z - a) }, (_, i) => z - 1 - i);
    async function setVote(id, v) {
      const old = await getDoc(doc(db, "votes", id)), o = old.exists() ? old.data() : null, was = o ? o.people || 0 : 0, n0 = o && o.al || id, al = o && o.al || rnd(20), seats = v.old ? 0 : v.people, H = await hidden(v), D = await unseat(n0, down(n0 === al ? seats : 0, was));
      for (let a = 0, n = 2; a < seats || !a; a += n, n = 4) {
        const b = writeBatch(db);
        if (!a) {
          b.set(doc(db, "votes", id), { ...v, al });
          D.forEach((k) => b.delete(doc(db, "ballots", n0 + "_" + k)));
        }
        for (let k = a; k < Math.min(seats, a + n); k++) b.set(doc(db, "ballots", al + "_" + k), { k: tokens(v, k, H) });
        await b.commit();
      }
      {
        const S2 = v.only ? [] : v.dates.map((d) => [d, slotOf(v, d)]).filter((x) => x[1] && x[1][0] !== "p");
        if (seats && S2.length) try {
          const b = writeBatch(db);
          S2.forEach(([d, i]) => b.set(doc(db, "slots", i), { d }));
          await b.commit();
        } catch (e) {
          console.log("slot", e.code || e);
        }
      }
      forgetCounts();
    }
    async function dropVote(id) {
      const old = await getDoc(doc(db, "votes", id));
      if (!old.exists()) return;
      const n0 = old.data().al || id, D = await unseat(n0, down(0, old.data().people || 0)), b = writeBatch(db);
      b.delete(doc(db, "votes", id));
      D.forEach((k) => b.delete(doc(db, "ballots", n0 + "_" + k)));
      await b.commit();
      forgetCounts();
    }
    const KEEP = { ballots: 12e4, likes: 108e5, elike: 3e5, epick: 3e5, holds: 3e5 }, forgetCounts = () => {
      try {
        Object.keys(sessionStorage).filter((k) => /^wtc:(ballots|slots)/.test(k)).forEach((k) => sessionStorage.removeItem(k));
      } catch {
      }
    };
    const count = async (c2, t) => {
      const k = "wtc:" + c2 + ":" + t, ms = window.WT_ASK || admin ? 0 : KEEP[c2] || 0, box = c2 === "likes" ? "localStorage" : "sessionStorage";
      if (ms) try {
        const [a, n2] = JSON.parse(window[box].getItem(k)) || [0];
        if (Date.now() - a < ms) return n2;
      } catch {
      }
      const n = (await getCountFromServer(query(collection(db, c2), where("k", "array-contains", t)))).data().count;
      if (ms) try {
        window[box].setItem(k, JSON.stringify([Date.now(), n]));
      } catch {
      }
      return n;
    };
    const wrap = (s) => ({ exists: s.exists(), id: s.id, data: () => s.data(), metadata: s.metadata });
    const store = {
      doc: (p) => {
        const [c2, ...r] = p.split("/"), id = r.join("/"), ref = doc(db, c2, id);
        return { set: (d) => {
          if (admin && window.WTLOG) try {
            window.WTLOG(c2, id, "set", d);
          } catch {
          }
          return c2 === "votes" ? setVote(id, d) : setDoc(ref, d);
        }, delete: async () => {
          if (admin && window.WTLOG) try {
            window.WTLOG(c2, id, "del");
          } catch {
          }
          if (c2 === "votes") return dropVote(id);
          if (c2 === "plans") {
            await deleteDoc(doc(db, "likes", id));
            await deleteDoc(doc(db, "work", id));
          }
          return deleteDoc(ref);
        }, onSnapshot: (f, e) => onSnapshot(ref, (s) => f(wrap(s)), e) };
      },
      collection: (c2) => ({ onSnapshot: (f, e) => onSnapshot(collection(db, c2), (s) => f({ docs: s.docs.map(wrap), metadata: s.metadata }), e) })
    };
    const dropPlan = async (id) => {
      const b = writeBatch(db);
      b.delete(doc(db, "plans", id));
      b.delete(doc(db, "likes", id));
      await b.commit();
    };
    const myDocs = async (c2) => (await getDocs(query(collection(db, c2), where("uid", "==", user.uid)))).docs;
    const wipe = async (c2) => {
      for (const d of await myDocs(c2)) await deleteDoc(doc(db, c2, d.id));
    };
    const myVote = async () => {
      const s = await getDoc(doc(db, "votes", user.uid));
      return s.exists() ? s.data() : null;
    };
    let seen = /* @__PURE__ */ new Set(), timer, lastP = "", lastW = 0, srcN = "direct";
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          await ready;
          if (admin) return;
          lastW = Date.now();
          const k = [...seen].flatMap((x) => x.startsWith("pg:") ? [x] : [x, srcN + ":" + x]);
          await setDoc(doc(db, "sessions", user.uid + "_" + day()), { k: arrayUnion("d" + day(), ...k), p: lastP, at: (/* @__PURE__ */ new Date()).toISOString() }, { merge: true });
        } catch (e) {
          console.log("track", e.code || e);
        }
      }, 2500);
    };
    setInterval(() => {
      if (!document.hidden && lastW && Date.now() - lastW > 24e4) later();
    }, 6e4);
    ready.then(async () => {
      if (user.isAnonymous || admin) return;
      try {
        const f = doc(db, "users", user.uid), o = await getDoc(f), at = (/* @__PURE__ */ new Date()).toISOString();
        await setDoc(f, { name: (user.displayName || (user.email || "").split("@")[0]).slice(0, 60), email: user.email || "", phone: user.phoneNumber || "", by: user.phoneNumber && !user.email ? "phone" : (user.providerData || []).some((p) => p.providerId === "google.com") ? "google" : user.providerData ? "password" : "google", first: o.exists() && o.data().first || at, seen: at, at, uid: user.uid });
      } catch (e) {
        console.log("user", e.code || e);
      }
    }).catch(() => {
    });
    const day = () => {
      const d = /* @__PURE__ */ new Date();
      return "" + d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    };
    window.WT = {
      live: true,
      inApp,
      ready,
      who: () => ({ guest: !user || user.isAnonymous, name: user?.displayName || "", email: user?.email || "", admin, phone: user?.phoneNumber || "", sure: !!user && !user.isAnonymous && (user.emailVerified !== false || !!user.phoneNumber) }),
      async signIn() {
        await ready;
        const p = new GoogleAuthProvider();
        if (!user.isAnonymous) return;
        try {
          user = (await linkWithPopup(user, p)).user;
        } catch (e) {
          if (e.code !== "auth/credential-already-in-use") throw e;
          const c2 = GoogleAuthProvider.credentialFromError(e);
          await this.swap(() => signInWithCredential(auth, c2));
        }
      },
      async signUp(name, email, pw) {
        await ready;
        if (!user.isAnonymous) return;
        user = (await linkWithCredential(user, EmailAuthProvider.credential(email, pw))).user;
        try {
          await updateProfile(user, { displayName: name });
        } catch (e) {
          console.log("name", e.code || e);
        }
        try {
          await user.getIdToken(true);
        } catch {
        }
        sendEmailVerification(user).catch((e) => console.log("mail", e.code || e));
      },
      async logIn(email, pw) {
        await ready;
        if (!user.isAnonymous) return;
        await this.swap(() => signInWithEmailAndPassword(auth, email, pw));
      },
      // a code by SMS. Google counts every SMS, so this shows only after the owner switched it on
      async busyPlace(i, busy) {
        await ready;
        await setDoc(doc(db, "villas", user.uid + "_" + i), { busy }, { merge: true });
      },
      async unplan(id) {
        await ready;
        await dropPlan(id);
      },
      async codeSend(num) {
        await ready;
        auth.languageCode = "en";
        let h = document.getElementById("rc9");
        if (h) h.remove();
        h = document.createElement("div");
        h.id = "rc9";
        document.body.append(h);
        const v = new RecaptchaVerifier(auth, h, { size: "invisible" });
        try {
          return await new PhoneAuthProvider(auth).verifyPhoneNumber("+91" + num, v);
        } finally {
          try {
            v.clear();
          } catch {
          }
        }
      },
      async codeCheck(id, code) {
        await ready;
        if (!user.isAnonymous) return;
        const c2 = PhoneAuthProvider.credential(id, code);
        try {
          user = (await linkWithCredential(user, c2)).user;
        } catch (e) {
          if (!/credential-already-in-use|account-exists|phone-number-already/.test(e.code || "")) throw e;
          const k = PhoneAuthProvider.credentialFromError(e) || c2;
          await this.swap(() => signInWithCredential(auth, k));
        }
        try {
          await user.getIdToken(true);
        } catch {
        }
      },
      async setName(n) {
        await ready;
        await updateProfile(user, { displayName: n });
      },
      async reset(email) {
        await sendPasswordResetEmail(auth, email).catch((e) => {
          if (e.code !== "auth/user-not-found") throw e;
        });
      },
      async verify() {
        await ready;
        await sendEmailVerification(user);
      },
      // this person already has an account from another phone: carry over what they did here as a guest
      async swap(go) {
        {
          if ((await this.list("paid")).length) throw { code: "wt/paid" };
          if (await this.own("pros")) throw { code: "wt/pro" };
          const v = await myVote(), old = (await this.mine()).plans.filter((p) => p.status === "New"), likes = {};
          for (const p of old) {
            const l = await getDoc(doc(db, "likes", p.id));
            likes[p.id] = l.exists() ? l.data().k : [];
          }
          if (v) {
            await this.leave(v.dates);
            await dropVote(user.uid);
          }
          for (const p of old) await dropPlan(p.id);
          await wipe("daily").catch(() => {
          });
          const back = async () => {
            for (const { id, uid, by, status, ...p } of old) await this.plan({ ...p, likes: likes[id] });
            if (v && !await myVote()) await setVote(user.uid, v);
          };
          try {
            user = (await go()).user;
          } catch (x) {
            await back();
            throw x;
          }
          await back();
        }
      },
      draft(st) {
        clearTimeout(this.dt);
        this.dt = setTimeout(() => this.flush(st), 2500);
      },
      // write the draft now; leave out bulky extras rather than cut the text in half
      async flush(st) {
        clearTimeout(this.dt);
        if (!user || user.isAnonymous) return;
        let x = JSON.stringify(st);
        if (x.length > 8800) {
          const { bill, wheel, teams, pack, ...r } = st;
          x = JSON.stringify(r);
        }
        if (x.length <= 8800) try {
          await setDoc(doc(db, "drafts", user.uid), { x });
        } catch (e) {
          console.log("draft", e.code || e);
        }
      },
      async loadDraft() {
        const s = await getDoc(doc(db, "drafts", user.uid));
        return s.exists() ? JSON.parse(s.data().x) : null;
      },
      async signOut() {
        await signOut(auth);
        if (!window.WT_ASK) try {
          await terminate(db);
          await clearIndexedDbPersistence(db);
        } catch (e) {
          console.log("cache", e.code || e);
        }
      },
      // had = the weekends this page knew about. A weekend that was added on another open page stays
      async vote(v, had) {
        await ready;
        if (had && !v.only) {
          const o = await myVote();
          if (o && !o.only) {
            const x = o.dates.filter((d) => !had.includes(d) && !v.dates.includes(d) && d >= day());
            if (x.length) {
              v.sx = [...v.dates.map((d) => slotOf(v, d)), ...x.map((d) => slotOf(o, d))].filter(Boolean).join(",");
              v.dates = [...v.dates, ...x].sort();
            }
          }
        }
        await setVote(user.uid, { ...v, by: user.isAnonymous ? "guest" : "google" });
      },
      async unvote() {
        await ready;
        await dropVote(user.uid);
      },
      // The plan itself is private. What it asks for (DJ, Bollywood...) is also kept without a name, for the public "most wanted" list.
      async plan({ likes, replace, ...p }) {
        await ready;
        const own = (await myDocs("plans")).map((d) => ({ ...d.data(), id: d.id })), same = own.find((o) => o.status === "New" && o.data === p.data && o.text === p.text && o.phone === p.phone && o.name === p.name);
        if (same) return same.id;
        if (own.length >= 10) throw { code: "wt/many" };
        const id = doc(collection(db, "plans")).id || Date.now().toString(36) + user.uid.slice(0, 6), b = writeBatch(db);
        b.set(doc(db, "plans", id), { ...p, uid: user.uid, by: user.isAnonymous ? "guest" : "google", status: "New" });
        b.set(doc(db, "likes", id), { k: likes });
        await b.commit();
        if (replace) try {
          const o = await getDoc(doc(db, "plans", replace));
          if (o.exists() && o.data().status === "New") await dropPlan(replace);
        } catch (e) {
          console.log("replace", e.code || e);
        }
        return id;
      },
      async list(c2) {
        await ready;
        return (await myDocs(c2)).map((d) => ({ ...d.data(), id: d.id }));
      },
      // not coming on these dates any more: give back the bus seat, the car, the address
      async leave(dates) {
        await ready;
        await Promise.allSettled(dates.flatMap((d) => ["rides", "rideq", "pickv", "alerts", "left", "okay"].map((c2) => deleteDoc(doc(db, c2, user.uid + "_" + d)))));
        try {
          for (const x of await myDocs("seats")) if (dates.includes(x.data().d)) await deleteDoc(doc(db, "seats", x.id));
        } catch (e) {
          console.log("seats", e.code || e);
        }
      },
      async likes(l) {
        await ready;
        const r = {};
        await Promise.all(l.map(async (x) => r[x] = await count("likes", x)));
        return r;
      },
      async mine() {
        await ready;
        const q = await getDocs(query(collection(db, "plans"), where("uid", "==", user.uid)));
        return { vote: await myVote(), plans: q.docs.map((d) => ({ ...d.data(), id: d.id })).sort((a, b) => b.at.localeCompare(a.at)) };
      },
      uid: () => user ? user.uid : "",
      tok: async (t) => {
        await ready;
        return count("ballots", await hush(t));
      },
      // One person's own small records: song, bingo, review, photo... The id always starts with their own id.
      async save(c2, d, tail) {
        await ready;
        const i = user.uid + (tail ? "_" + tail : "");
        await setDoc(doc(db, c2, i), { ...d, uid: user.uid });
        return i;
      },
      async own(c2, tail) {
        await ready;
        try {
          const s = await getDoc(doc(db, c2, user.uid + (tail ? "_" + tail : "")));
          return s.exists() ? s.data() : null;
        } catch (e) {
          console.log(c2, e.code || e);
          return null;
        }
      },
      async remove(c2, tail) {
        await ready;
        await deleteDoc(doc(db, c2, user.uid + (tail ? "_" + tail : "")));
      },
      async get(c2, id) {
        await ready;
        const s = await getDoc(doc(db, c2, id));
        return s.exists() ? { ...s.data(), id } : null;
      },
      tally: async (c2, t) => {
        await ready;
        return count(c2, t);
      },
      // a record whose id is not the person's own, such as one bus seat
      async tick(id, tk) {
        await ready;
        await setDoc(doc(db, "jobs", id), { tk }, { merge: true });
      },
      async oops(t) {
        try {
          await ready;
          if (admin) return;
          await setDoc(doc(db, "errs", user.uid + "_" + day()), { t: String(t).slice(0, 300), ua: navigator.userAgent.slice(0, 160), at: (/* @__PURE__ */ new Date()).toISOString(), uid: user.uid });
        } catch {
        }
      },
      // a pro answers one piece of work, or marks busy days: only that field changes
      async answer(id, st) {
        await ready;
        await setDoc(doc(db, "jobs", id), { st }, { merge: true });
      },
      async busy(busy, free) {
        await ready;
        await setDoc(doc(db, "pros", user.uid), { busy, ...free ? { free } : {}, at: (/* @__PURE__ */ new Date()).toISOString() }, { merge: true });
      },
      async find(c2, k, v) {
        await ready;
        const q = await getDocs(query(collection(db, c2), where(k, "==", v), where("ok", "==", true)));
        return q.docs.map((d) => ({ ...d.data(), id: d.id }));
      },
      async claim(c2, id, d) {
        await ready;
        await setDoc(doc(db, c2, id), { ...d, uid: user.uid });
      },
      // the person at the gate writes about somebody else, so nothing is added here
      async write(c2, id, d) {
        await ready;
        await setDoc(doc(db, c2, id), d);
      },
      async release(c2, id) {
        await ready;
        await deleteDoc(doc(db, c2, id));
      },
      async top(c2, key, n) {
        await ready;
        const q = await getDocs(query(collection(db, c2), orderBy(key, "desc"), limit(n)));
        return q.docs.map((d) => ({ ...d.data(), id: d.id }));
      },
      async of(c2, u) {
        await ready;
        const q = await getDocs(query(collection(db, c2), where("uid", "==", u)));
        return q.docs.map((d) => ({ ...d.data(), id: d.id }));
      },
      watchFrom(c2, f, key, val) {
        let off = () => {
        }, dead = false;
        ready.then(() => {
          if (!dead) off = onSnapshot(query(collection(db, c2), where(key, ">=", val)), (s) => f(s.docs.map((d) => ({ ...d.data(), id: d.id }))), (x) => console.log(c2, x.code || x));
        }).catch(() => {
        });
        return () => {
          dead = true;
          off();
        };
      },
      watchQ(c2, f, W) {
        let off = () => {
        }, dead = false;
        ready.then(() => {
          if (!dead) off = onSnapshot(query(collection(db, c2), ...W.map(([k, v]) => where(k, "==", v))), (s) => f(s.docs.map((d) => ({ ...d.data(), id: d.id }))), (x) => console.log(c2, x.code || x));
        }).catch(() => {
        });
        return () => {
          dead = true;
          off();
        };
      },
      async like(c2, id) {
        await ready;
        await setDoc(doc(db, c2, id), { ups: arrayUnion(user.uid) }, { merge: true });
      },
      // help calls also say whether the server has them yet
      watch(c2, f, key, val, e) {
        let off = () => {
        }, dead = false;
        ready.then(() => {
          if (!dead) off = onSnapshot(key ? query(collection(db, c2), where(key, "==", val)) : collection(db, c2), { includeMetadataChanges: c2 === "sos" }, (s) => f(s.docs.map((d) => ({ ...d.data(), id: d.id, ...c2 === "sos" && d.metadata.hasPendingWrites ? { _p: true } : {} }))), (x) => {
            console.log(c2, x.code || x);
            e && e(x);
          });
        }).catch(() => {
        });
        return () => {
          dead = true;
          off();
        };
      },
      // each kind on its own, so one failure does not leave the rest behind
      async forget() {
        await ready;
        const pm = await this.own("passes");
        if (pm && ["On", "Stop"].includes(pm.st)) throw { code: "wt/pass" };
        const bad = [], go = async (n, f) => {
          try {
            await f();
          } catch (e) {
            console.log("forget", n, e.code || e);
            bad.push(n);
          }
        };
        await go("plans", async () => {
          for (const p of (await this.mine()).plans) await dropPlan(p.id);
        });
        for (const c2 of ["songs", "vibes", "bingo", "reviews", "wall", "home", "orders", "kara", "dress", "dvotes", "lost", "scores", "club", "rides", "rideq", "seats", "pickv", "left", "alerts", "prefs", "daily", "villas", "villapriv", "pros", "propriv", "prorev", "stage", "passes", "invites", "rsvp", "elike", "epick", "cm", "sls", "holds", "errs", "why", "crewq", "shows", "showpriv", "showin", "tripin", "communityAvailability", "communityRequests", "communityPlans", "marketRequests", "marketPartners"]) await go(c2, () => wipe(c2));
        await go("users", () => deleteDoc(doc(db, "users", user.uid)));
        clearTimeout(this.dt);
        await go("rsvps", async () => {
          for (const x of (await getDocs(query(collection(db, "rsvp"), where("host", "==", user.uid)))).docs) await deleteDoc(doc(db, "rsvp", x.id));
        });
        await go("drafts", () => deleteDoc(doc(db, "drafts", user.uid)));
        await go("push", () => deleteDoc(doc(db, "push", user.uid)));
        await go("vote", () => dropVote(user.uid));
        if (bad.length) throw Error("left: " + bad);
        clearTimeout(timer);
        lastW = 0;
        try {
          await deleteUser(user);
        } catch (e) {
          console.log("login", e.code || e);
          await signOut(auth).catch(() => {
          });
        }
      },
      async counts(dates, only) {
        await ready;
        const c2 = {}, all = { _: 0 }, by = {}, slots = {};
        await Promise.all([(async () => all._ = await count("ballots", "all"))(), ...dates.map(async (d) => c2[d] = await count("ballots", d))]);
        let l = null;
        const box = "wtc:slots";
        if (!window.WT_ASK && !admin) try {
          const [a, x] = JSON.parse(sessionStorage.getItem(box)) || [0];
          if (Date.now() - a < 12e4) l = x;
        } catch {
        }
        if (!l) {
          l = (await getDocs(query(collection(db, "slots"), where("d", ">=", [...dates].sort()[0] || "2"), limit(80)))).docs.map((x) => x.id);
          try {
            sessionStorage.setItem(box, JSON.stringify([Date.now(), l]));
          } catch {
          }
        }
        {
          const F = l.filter((x) => /^(set|gst)[a-l]{1,12}x\d{8}$/.test(x) && c2[x.slice(-8)]);
          if (F.length <= 24) only = null;
          l = F;
        }
        await Promise.all(l.filter((x) => !only || only.includes(x.slice(-8))).map(async (x) => {
          const n = await count("ballots", x);
          if (n) slots[x] = n;
        }));
        for (const [x, n] of Object.entries(slots)) {
          const d = x.slice(-8);
          for (const k of x.slice(3, -9)) {
            const e = SETL["abcdefghijkl".indexOf(k)];
            (by[d] ?? (by[d] = {}))[e] = (by[d][e] || 0) + n;
            all[e] = (all[e] || 0) + n;
          }
        }
        return { counts: c2, evAll: all, evs: by, slots, only: only || null };
      },
      // which pages somebody opened today, and that they are still here. New pages are written once, the rest is a sign of life every four minutes
      page(p) {
        lastP = p;
        const t = "pg:" + p;
        if (!seen.has(t) && seen.size < 150) {
          seen.add(t);
          later();
        } else if (Date.now() - lastW > 6e4) later();
      },
      track(t, src) {
        if (src) srcN = src;
        if (seen.has(t)) return;
        seen.add(t);
        later();
      },
      // sets that nobody is in any more
      async emptySlots() {
        await ready;
        let n = 0;
        for (const x of (await getDocs(collection(db, "slots"))).docs) if (x.id.slice(-8) < day() || !await count("ballots", x.id)) {
          await deleteDoc(doc(db, "slots", x.id));
          n++;
        }
        forgetCounts();
        return n;
      },
      async visits(steps, srcs) {
        const r = { steps: {}, src: {} };
        r.today = await count("sessions", "d" + day());
        await Promise.all([...steps.map(async (s) => r.steps[s] = await count("sessions", s)), ...srcs.flatMap((s) => ["open", "sent"].map(async (x) => {
          var _a;
          ((_a = r.src)[s] ?? (_a[s] = {}))[x] = await count("sessions", s + ":" + x);
        }))]);
        return r;
      }
    };
    const MAX = window.WT_WAIT || 2e4;
    for (const n of ["vote", "unvote", "plan", "save", "remove", "claim", "release", "leave", "answer", "tick", "busy", "write"]) {
      const f = window.WT[n];
      window.WT[n] = function(...a) {
        let t;
        return Promise.race([f.apply(this, a), new Promise((_, no) => t = setTimeout(() => no({ code: "wt/slow" }), MAX))]).finally(() => clearTimeout(t));
      };
    }
    const FREE = { save: ["sos", "home", "push"], claim: ["incidents"] };
    for (const n of ["vote", "plan", "save", "claim", "write", "like", "busy", "answer", "tick"]) {
      const f = window.WT[n];
      window.WT[n] = async function(...a) {
        await ready;
        if (user.isAnonymous && !(FREE[n] || []).includes(a[0])) {
          if (!(n === "save" && a[0] === "scores")) dispatchEvent(new Event("wt-login"));
          throw { code: "wt/login" };
        }
        return f.apply(this, a);
      };
    }
    window.claude = { use: async (n) => {
      try {
        await ready;
      } catch {
        return null;
      }
      return n === "db" ? store : n === "user" ? { canEdit: async () => admin } : null;
    } };
  } else {
    const no = async () => {
      throw { code: "wt/off" };
    }, none = async () => null;
    window.WT = { live: false, inApp, ready: Promise.resolve(), who: () => ({ guest: true }), uid: () => "", track() {
    }, own: none, get: none, save: no, signIn: no, claim: no, release: no, remove: no, plan: no, vote: no, unvote: no, like: no, leave: none, find: async () => [], answer: no, busy: no, list: async () => [], top: async () => [], watch: () => () => {
    }, flush: none, draft() {
    }, page() {
    }, signUp: no, logIn: no, reset: no, verify: no, of: async () => [], watchFrom: () => () => {
    }, watchQ: () => () => {
    } };
  }
})();

