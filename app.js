/* FULLLAND APP – Tra hàng & Tra kết quả · MVP 1.0 (06/12/2026) */
(function () {
  'use strict';

  var CFG = window.FULLLAND_CONFIG || {};
  var LOAI = [
    { k: 'thueCC', l1: 'CHO THUÊ', l2: 'CHUNG CƯ', ico: 'cc', ngan: 'Cho thuê chung cư' },
    { k: 'cnCC', l1: 'CHUYỂN NHƯỢNG', l2: 'CHUNG CƯ', ico: 'cc', ngan: 'Chuyển nhượng chung cư' },
    { k: 'thueTT', l1: 'CHO THUÊ', l2: 'THẤP TẦNG', ico: 'tt', ngan: 'Cho thuê thấp tầng' },
    { k: 'cnTT', l1: 'CHUYỂN NHƯỢNG', l2: 'THẤP TẦNG', ico: 'tt', ngan: 'Chuyển nhượng thấp tầng' }
  ];
  var THU_TU_HUONG = ['Đông Nam', 'Tây Nam', 'Đông Bắc', 'Tây Bắc', 'Chính Đông', 'Chính Tây', 'Chính Nam', 'Chính Bắc', 'Đông', 'Tây', 'Nam', 'Bắc'];
  var THU_TU_LOAI = ['STU', '1PN', '2PN', '3PN', '4PN', '5PN', 'DUPLEX', 'PENTHOUSE'];
  var DU_LIEU_GIAY = 60;

  var S = {
    token: localStorage.getItem('fl_token') || '',
    user: docJSON('fl_user'),
    duAn: null,          // danh sách dự án + trạng thái 4 bảng
    data: {},            // dữ liệu bảng theo khoá
    anh: {},             // danh sách ảnh theo căn
    img: {},             // ảnh đã tải (promise)
    f: {},               // bộ lọc theo màn
    ct: { tab: 'can', idx: 0 },
    tc: null
  };

  // ============================ BIỂU TƯỢNG ============================
  function svg(d, s, w) { return '<svg width="' + (s || 24) + '" height="' + (s || 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var IC = {
    back: svg('<path d="M15 18l-6-6 6-6"/>'),
    user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', 18),
    cc: svg('<rect x="4" y="2" width="16" height="20" rx="1"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>'),
    tt: svg('<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>'),
    chev: svg('<path d="M9 18l6-6-6-6"/>', 22),
    down: svg('<path d="M6 9l6 6 6-6"/>', 16, 2.6),
    mail: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>', 22),
    lock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 16),
    chat: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>', 18),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 18),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', 20),
    refresh: svg('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>', 16),
    image: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>', 26, 1.8),
    doc: svg('<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M9 7h6M9 11h6M9 15h3"/>', 26, 1.8),
    table: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16"/>', 28)
  };

  // ============================ TIỆN ÍCH ============================
  function docJSON(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function luuJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function so(n, d) { return Number(n || 0).toFixed(d).replace('.', ','); }
  function soGon(n) { return String(Math.round(Number(n || 0) * 100) / 100).replace('.', ','); }
  function chuan(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().trim(); }
  function giaText(g, dv) { if (!g) return 'Liên hệ'; return dv === 'ty' ? so(g / 1000, 2) + ' tỷ' : soGon(g) + ' triệu'; }
  function giaSo(g, dv) { if (!g) return '—'; return dv === 'ty' ? so(g / 1000, 2) : soGon(g); }
  function donGia(r, dv) { if (dv !== 'ty') return 0; if (r.giaTB) return Number(r.giaTB); return r.dienTich ? r.gia / r.dienTich : 0; }
  function loaiInfo(k) { return LOAI.filter(function (x) { return x.k === k; })[0] || LOAI[1]; }
  function laQT() { return S.user && S.user.vaiTro === 'Quản trị'; }
  function tenDuAn(ma) { var d = (S.duAn || []).filter(function (x) { return x.ma === ma; })[0]; return d ? d.ten : ma; }
  function ganTen(ma) { return tenDuAn(ma).replace(/^Vinhomes\s+/, ''); }
  function go(h, thay) { if (thay) location.replace(h); else location.hash = h; }
  function toast(t, ms) {
    var el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, ms || 1800);
  }
  function chep(text, bao, ms) {
    bao = bao || 'Đã chép thông tin căn';
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { toast(bao, ms); }, function () { chepCu(text, bao, ms); });
    chepCu(text, bao, ms);
  }
  function chepCu(text, bao, ms) {
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast(bao || 'Đã chép thông tin căn', ms); } catch (e) { toast('Không chép được'); }
    ta.remove();
  }

  // ============================ API ============================
  function chuaCauHinh(v) { return !v || /DAN_|PASTE/i.test(v); }
  function api(action, data) {
    if (chuaCauHinh(CFG.API_URL)) return Promise.reject(loi('CHUA_CAU_HINH', 'Chưa dán địa chỉ API vào file config.js.'));
    var body = Object.assign({ action: action, token: S.token }, data || {});
    return fetch(CFG.API_URL, { method: 'POST', body: JSON.stringify(body), redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .catch(function () { throw loi('MANG', 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'); })
      .then(function (j) {
        if (j && j.ok) return j;
        var e = loi(j && j.ma, (j && j.thongBao) || 'Có lỗi xảy ra.');
        if (action !== 'login' && (e.ma === 'HET_PHIEN' || e.ma === 'KHONG_CO_QUYEN')) dangXuat(e.message);
        throw e;
      });
  }
  function loi(ma, msg) { var e = new Error(msg); e.ma = ma; return e; }

  function layDuAn(lamMoi) {
    if (S.duAn && !lamMoi) return Promise.resolve(S.duAn);
    return api('duAn').then(function (j) {
      S.duAn = j.duAn; if (j.nguoiDung) { S.user = j.nguoiDung; luuJSON('fl_user', S.user); }
      return S.duAn;
    });
  }
  function layBang(action, duAn, loai, lamMoi) {
    var k = action + '|' + duAn + '|' + loai, c = S.data[k];
    if (c && !lamMoi && Date.now() - c.t < DU_LIEU_GIAY * 1000) return Promise.resolve(c.d);
    return api(action, { duAn: duAn, loai: loai, lamMoi: !!lamMoi }).then(function (j) {
      S.data[k] = { t: Date.now(), d: j };
      if (j.cu) lamMoiNen(action, duAn, loai); // máy chủ trả bản cũ để hiện ngay → lấy bản mới ở nền
      return j;
    });
  }
  // Đọc bản mới nhất ở nền; chỉ vẽ lại danh sách khi dữ liệu thật sự thay đổi.
  function lamMoiNen(action, duAn, loai) {
    var k = action + '|' + duAn + '|' + loai;
    S.nen = S.nen || {};
    if (S.nen[k]) return;
    S.nen[k] = true;
    api(action, { duAn: duAn, loai: loai, lamMoi: true }).then(function (j) {
      var cu = S.data[k];
      S.data[k] = { t: Date.now(), d: j };
      if (cu && JSON.stringify(cu.d.rows) === JSON.stringify(j.rows)) return;
      var h = location.hash, duoi = '/' + encodeURIComponent(duAn) + '/' + loai;
      if (action === 'traKQ' && h === '#/kq' + duoi && document.getElementById('kqList')) veDsKQ(duAn, loai);
      if (action === 'traHang' && h === '#/hang' + duoi && document.getElementById('hgTbl')) veBangHang(duAn, loai);
    }).catch(function () { /* giữ bản đang hiện */ }).then(function () { delete S.nen[k]; });
  }
  function layDsAnh(duAn, loai, key) {
    var k = duAn + '|' + loai + '|' + key;
    if (!S.anh[k]) S.anh[k] = api('dsAnh', { duAn: duAn, loai: loai, key: key }).catch(function (e) { delete S.anh[k]; throw e; });
    return S.anh[k];
  }
  // Tải ảnh tối đa 3 ảnh cùng lúc.
  var hangDoi = [], dangTai = 0;
  function layAnh(id, w) {
    var k = id + '_' + w;
    if (!S.img[k]) S.img[k] = new Promise(function (ok, hong) { hangDoi.push({ id: id, w: w, ok: ok, hong: hong }); chayHang(); })
      .catch(function (e) { delete S.img[k]; throw e; });
    return S.img[k];
  }
  function chayHang() {
    while (dangTai < 3 && hangDoi.length) {
      var x = hangDoi.shift(); dangTai++;
      api('anh', { fileId: x.id, w: x.w }).then(function (j) { this.ok(j.dataUrl); }.bind(x), function (e) { this.hong(e); }.bind(x))
        .then(function () { dangTai--; chayHang(); });
    }
  }

  // ============================ ĐĂNG NHẬP ============================
  function dangXuat(thongBao) {
    S.token = ''; S.user = null; S.duAn = null; S.data = {}; S.anh = {}; S.img = {};
    localStorage.removeItem('fl_token'); localStorage.removeItem('fl_user');
    S.thongBaoDangNhap = thongBao || '';
    go('#/login', true); route();
  }
  function batDauDangNhap() {
    var btn = document.getElementById('btnLogin');
    if (chuaCauHinh(CFG.CLIENT_ID)) return baoDangNhap('Chưa dán CLIENT_ID vào file config.js.', true);
    if (!window.google || !google.accounts || !google.accounts.oauth2) return baoDangNhap('Đang tải dịch vụ đăng nhập Google, thử lại sau vài giây.');
    if (!S.tc) {
      S.tc = google.accounts.oauth2.initTokenClient({
        client_id: CFG.CLIENT_ID, scope: 'openid email profile', callback: nhanToken,
        error_callback: function (e) { if (btn) btn.disabled = false; baoDangNhap(e && e.type === 'popup_closed' ? 'Bạn đã đóng cửa sổ đăng nhập.' : 'Không mở được cửa sổ đăng nhập Google. Cho phép cửa sổ bật lên rồi thử lại.'); }
      });
    }
    if (btn) btn.disabled = true;
    S.tc.requestAccessToken({ prompt: 'select_account' });
  }
  function nhanToken(resp) {
    var btn = document.getElementById('btnLogin');
    if (!resp || resp.error) { if (btn) btn.disabled = false; return baoDangNhap('Đăng nhập Google không thành công.'); }
    baoDangNhap('Đang kiểm tra quyền truy cập…', false, true);
    api('login', { accessToken: resp.access_token }).then(function (j) {
      S.token = j.token; S.user = j.nguoiDung;
      localStorage.setItem('fl_token', S.token); luuJSON('fl_user', S.user);
      if (window.google && google.accounts.oauth2.revoke) google.accounts.oauth2.revoke(resp.access_token, function () {});
      go('#/du-an', true); route();
    }, function (e) { if (btn) btn.disabled = false; baoDangNhap(e.message, true); });
  }
  function baoDangNhap(msg, laLoi, laTin) {
    var el = document.getElementById('loginMsg'); if (!el) return;
    el.innerHTML = msg ? '<p class="' + (laTin ? 'msg-info' : 'msg-err') + '">' + esc(msg) + '</p>' : '';
  }

  // ============================ KHUNG GIAO DIỆN ============================
  function nutTaiKhoan() { return '<button type="button" class="icon-btn" data-act="acct" aria-label="Tài khoản"><span class="avatar">' + IC.user + '</span></button>'; }
  function nutLui(h) { return '<a class="icon-btn" href="' + esc(h) + '" aria-label="Quay lại">' + IC.back + '</a>'; }
  function hdLon(o) {
    var trai = o.lui ? nutLui(o.lui) : '<span class="brand-row"><span class="brand-mark">' + svg('<rect x="4" y="2" width="16" height="20" rx="1"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>', 20) + '</span><span class="brand" style="font-size:16px">FULLLAND</span></span>';
    return '<header class="hd"><div class="hd-row">' + trai + (o.lui ? '<span class="brand">FULLLAND</span>' : '') + nutTaiKhoan() + '</div>' +
      '<div class="hd-title"><span class="sub">' + esc(o.sub) + '</span>' + (o.h1 ? '<h1>' + esc(o.h1) + '</h1>' : '<h1 class="sr">' + esc(o.h1an) + '</h1>') + '</div></header>';
  }
  function tabs(duAn, loai, man) {
    var d = (S.duAn || []).filter(function (x) { return x.ma === duAn; })[0] || { bang: {} };
    return '<div class="tabs" role="group" aria-label="Chọn bảng hàng">' + LOAI.map(function (x) {
      var mo = d.bang[x.k] === 'mo';
      return '<button type="button" class="tab" data-tab="' + x.k + '" data-man="' + man + '" aria-pressed="' + (x.k === loai) + '"' + (mo ? '' : ' disabled') + '>' + x.l1 + ' ' + x.l2 + '</button>';
    }).join('') + '</div>';
  }
  function hdGon(o) {
    return '<header class="hd compact"><div class="hd-row" style="justify-content:flex-start">' + nutLui(o.lui) + '<h1>' + esc(o.h1) + '</h1>' + (o.phai || nutTaiKhoan()) + '</div>' + (o.duoi || '') + '</header>';
  }
  function ve(html, rong) {
    document.body.classList.toggle('wide', !!rong);
    document.getElementById('app').innerHTML = html;
    window.scrollTo(0, 0);
  }
  function veLoi(e, thuLai) {
    return '<div class="empty">' + esc(e.message || 'Có lỗi xảy ra') + (thuLai ? '<br><br><button type="button" class="btn-out" style="margin:0 auto;padding:0 16px" data-act="retry">Thử lại</button>' : '') + '</div>';
  }

  // ============================ MÀN 0: ĐĂNG NHẬP ============================
  // ===== Cài app: nhận biết trình duyệt trong Zalo/Facebook (Google chặn đăng nhập Gmail ở đó) và hướng dẫn thêm vào màn hình chính =====
  var UA = navigator.userAgent || '';
  var LA_IOS = /iPhone|iPad|iPod/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var LA_ANDROID = /Android/i.test(UA);
  function trongApp() {
    var m = UA.match(/Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|musical_ly|BytedanceWebview|Line\//i);
    if (m) return /zalo/i.test(m[0]) ? 'Zalo' : /line/i.test(m[0]) ? 'Line' : /instagram/i.test(m[0]) ? 'Instagram' : /musical|byte/i.test(m[0]) ? 'TikTok' : 'Facebook';
    return LA_ANDROID && /; wv\)/.test(UA) ? 'ứng dụng khác' : '';
  }
  function daCai() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  var moiCai = null; // sự kiện cài app của Chrome Android
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); moiCai = e; var o = document.getElementById('caiApp'); if (o) o.outerHTML = khungCaiApp(); });
  window.addEventListener('appinstalled', function () { moiCai = null; var o = document.getElementById('caiApp'); if (o) o.remove(); });
  function linkGoc() { return location.origin + location.pathname; }
  function khungCaiApp() {
    var app = trongApp();
    if (app) {
      var nut = LA_ANDROID
        ? '<a class="btn-out cai-btn" href="intent://' + esc(location.host + location.pathname) + '#Intent;scheme=https;package=com.android.chrome;end">Mở bằng Chrome</a>'
        : '<button type="button" class="btn-out cai-btn" data-act="chepLinkApp">Chép link app</button>';
      return '<div class="cai-app canh" id="caiApp"><strong>Đang mở trong ' + esc(app) + '</strong>' +
        '<span>Google không cho đăng nhập Gmail trong trình duyệt của ' + esc(app) + '. ' +
        (LA_ANDROID ? 'Bấm nút dưới để mở bằng Chrome.' : 'Bấm ⋯ ở góc phải trên → <b>Mở bằng trình duyệt</b>, hoặc chép link rồi dán vào Safari.') + '</span>' + nut + '</div>';
    }
    if (daCai()) return '';
    if (moiCai) return '<div class="cai-app" id="caiApp"><strong>Cài FULLLAND APP lên màn hình chính</strong><span>Mở nhanh như app thật, không cần vào trình duyệt.</span>' +
      '<button type="button" class="btn-out cai-btn" data-act="caiApp">Cài app</button></div>';
    if (LA_IOS) return '<div class="cai-app" id="caiApp"><strong>Cài FULLLAND APP lên màn hình chính</strong>' +
      '<span>Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên) → <b>Thêm vào MH chính</b> → <b>Thêm</b>. Sau đó mở app từ biểu tượng FULLLAND và đăng nhập.</span></div>';
    if (LA_ANDROID) return '<div class="cai-app" id="caiApp"><strong>Cài FULLLAND APP lên màn hình chính</strong>' +
      '<span>Mở bằng Chrome → menu <b>⋮</b> → <b>Thêm vào màn hình chính</b>.</span></div>';
    return '';
  }

  function manDangNhap() {
    ve('<div class="scr login"><div class="login-top"><h1 style="margin:0"><span class="logo-wrap"><img src="logo.png" alt="Logo FULLLAND – Property Search Assistant"></span></h1></div>' +
      '<div class="login-sheet">' + khungCaiApp() + '<h2>Đăng nhập để tiếp tục</h2><div id="loginMsg"></div>' +
      '<button type="button" class="btn-primary" id="btnLogin" data-act="login">' + IC.mail + 'Đăng nhập bằng Gmail</button>' +
      '<div class="copyright">' + IC.lock + '<span>Một sản phẩm bản quyền của FULLLAND</span></div></div></div>');
    if (S.thongBaoDangNhap) { baoDangNhap(S.thongBaoDangNhap, true); S.thongBaoDangNhap = ''; }
    if (chuaCauHinh(CFG.API_URL) || chuaCauHinh(CFG.CLIENT_ID)) baoDangNhap('Bản cài đặt chưa hoàn tất: cần dán API_URL và CLIENT_ID vào config.js.', true);
  }

  // ============================ MÀN 1: CHỌN DỰ ÁN ============================
  function manDuAn() {
    ve('<div class="scr">' + hdLon({ sub: 'Đã đăng nhập · Tài khoản ' + (S.user ? S.user.vaiTro : ''), h1: 'Chọn dự án' }) +
      '<main class="body" id="dsDuAn"><div class="loading">Đang tải dự án…</div></main></div>');
    layDuAn(true).then(function (ds) {
      var html = ds.map(function (d) {
        return '<a class="card-link" href="#/bang/' + encodeURIComponent(d.ma) + '"><span class="ico-tile">' + IC.cc + '</span>' +
          '<span class="card-text"><span class="t">' + esc(d.ten) + '</span><span class="code-chip">' + esc(d.ma) + '</span></span>' +
          '<span style="color:#8A94A8">' + IC.chev + '</span></a>';
      }).join('');
      html += '<div class="dashed">Dự án mới hiện ở đây khi có bảng hàng</div>';
      var gan = (docJSON('fl_recent') || []).filter(function (x) { return ds.some(function (d) { return d.ma === x.duAn && d.bang[x.loai] === 'mo'; }); });
      if (gan.length) {
        html += '<span class="section-label">TRA NHANH GẦN ĐÂY</span>' + gan.map(function (x) {
          var h = x.man === 'hang' && laQT() ? '#/hang/' : '#/kq/';
          return '<a class="quick" href="' + h + encodeURIComponent(x.duAn) + '/' + x.loai + '"><span style="color:#0B3A82">' + IC.clock + '</span>' +
            '<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:1px"><span class="l1">' + esc(tenDuAn(x.duAn)) + '</span><span class="l2">' + esc(loaiInfo(x.loai).ngan) + (x.man === 'hang' ? ' · Tra hàng' : '') + '</span></span></a>';
        }).join('');
      }
      document.getElementById('dsDuAn').innerHTML = html;
    }, function (e) { var el = document.getElementById('dsDuAn'); if (el) el.innerHTML = veLoi(e, true); });
  }
  function ghiGanDay(duAn, loai, man) {
    var ds = (docJSON('fl_recent') || []).filter(function (x) { return !(x.duAn === duAn && x.loai === loai && x.man === man); });
    ds.unshift({ duAn: duAn, loai: loai, man: man }); luuJSON('fl_recent', ds.slice(0, 2));
  }

  // ============================ MÀN 2: CHỌN BẢNG HÀNG ============================
  function manBang(duAn) {
    layDuAn().then(function (ds) {
      var d = ds.filter(function (x) { return x.ma === duAn; })[0];
      if (!d) return go('#/du-an', true);
      var opts = ds.map(function (x) { return '<option value="' + esc(x.ma) + '"' + (x.ma === duAn ? ' selected' : '') + '>' + esc(x.ten) + '</option>'; }).join('');
      var o = LOAI.map(function (x) {
        var tt = d.bang[x.k], mo = tt === 'mo';
        var duoi = mo ? esc(d.ten) : (tt === 'chuanBi' ? 'Đang chuẩn bị' : 'Chưa có bảng hàng');
        return '<button type="button" class="tile" data-bang="' + x.k + '"' + (mo ? '' : ' disabled') + '><span class="ti">' + IC[x.ico] + '</span>' +
          '<span style="display:flex;flex-direction:column;gap:6px"><span class="tt">' + x.l1 + '<br>' + x.l2 + '</span><span class="tp">' + duoi + '</span></span></button>';
      }).join('');
      ve('<div class="scr">' + hdLon({ lui: '#/du-an', sub: 'Tài khoản ' + S.user.vaiTro, h1: 'Chọn bảng hàng' }) +
        '<main class="body" style="gap:16px"><span class="proj-select"><select aria-label="Chọn dự án" data-act="proj">' + opts + '</select>' + IC.down + '</span>' +
        '<div class="tiles" data-duan="' + esc(duAn) + '">' + o + '</div>' +
        '<div class="note-live">' + IC.refresh + '<span>Quỹ Hàng cập nhật theo thời gian thực</span></div></main></div>');
    }, function (e) { ve('<div class="scr">' + hdLon({ lui: '#/du-an', sub: '', h1: 'Chọn bảng hàng' }) + '<main class="body">' + veLoi(e, true) + '</main></div>'); });
  }

  // ============================ MÀN 3 (Quản trị): TRA HÀNG HAY TRA KẾT QUẢ ============================
  function manCheDo(duAn, loai) {
    if (!laQT()) return go('#/kq/' + encodeURIComponent(duAn) + '/' + loai, true);
    layDuAn().then(function () {
      var li = loaiInfo(loai), b = encodeURIComponent(duAn) + '/' + loai;
      ve('<div class="scr">' + hdLon({ lui: '#/bang/' + encodeURIComponent(duAn), sub: 'Tài khoản Quản trị', h1an: 'Tra hàng hay tra kết quả' }) +
        '<main class="body" style="gap:16px"><div class="chips"><a class="chip" href="#/bang/' + encodeURIComponent(duAn) + '">' + esc(li.ngan + ' ' + tenDuAn(duAn)) + '</a></div>' +
        '<a class="card-link" style="padding:26px 20px;gap:16px;border-radius:20px" href="#/hang/' + b + '"><span class="ico-tile big">' + IC.table + '</span>' +
        '<span class="card-text"><span class="t big">Tra hàng</span><span class="d">Xem dạng bảng tính, so sánh nhiều căn cùng lúc</span></span><span style="color:#8A94A8">' + IC.chev + '</span></a>' +
        '<a class="card-link" style="padding:26px 20px;gap:16px;border-radius:20px" href="#/kq/' + b + '"><span class="ico-tile big orange">' + svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>', 28) + '</span>' +
        '<span class="card-text"><span class="t big">Tra kết quả</span><span class="d">Xem từng căn kèm ảnh căn và ảnh Canva</span></span><span style="color:#8A94A8">' + IC.chev + '</span></a></main></div>');
    });
  }

  // ============================ BỘ LỌC CHUNG ============================
  function boLoc(man, rows, dv, mocGia) {
    var f = S.f[man] || (S.f[man] = {});
    var pk = {}, lc = {}, hg = {};
    rows.forEach(function (r) {
      if (r.phanKhu) pk[r.phanKhu] = 1;
      if (r.loaiCan) lc[String(r.loaiCan).trim()] = 1;
      String(r.huong || '').split(/\s*[-–\/,]\s*/).forEach(function (h) { h = h.trim(); if (h) hg[h] = 1; });
    });
    var dsPk = Object.keys(pk).sort(function (a, b) { return a.localeCompare(b, 'vi'); });
    var dsLc = Object.keys(lc).sort(function (a, b) {
      var ia = THU_TU_LOAI.indexOf(a.toUpperCase()), ib = THU_TU_LOAI.indexOf(b.toUpperCase());
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, 'vi');
    });
    var dsHg = Object.keys(hg).sort(function (a, b) {
      var ia = THU_TU_HUONG.indexOf(a), ib = THU_TU_HUONG.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    function sel(k, nhan, ds, fmt, tat) {
      return '<select aria-label="' + nhan + '" data-f="' + k + '" data-man="' + man + '"' + (tat ? ' disabled' : '') + '><option value="">' + (tat ? nhan + ' (chưa có)' : nhan) + '</option>' +
        ds.map(function (v) { var val = String(v); return '<option value="' + esc(val) + '"' + (String(f[k] || '') === val ? ' selected' : '') + '>' + esc(fmt ? fmt(v) : v) + '</option>'; }).join('') + '</select>';
    }
    return '<div class="filters">' + sel('pk', 'Phân khu', dsPk, null, !dsPk.length) + sel('loai', 'Loại căn', dsLc, null, !dsLc.length) +
      sel('huong', 'Hướng', dsHg, null, !dsHg.length) +
      sel('gia', 'Giá thấp nhất', mocGia || [], function (m) { return 'Từ ' + soGon(m) + (dv === 'ty' ? ' tỷ' : ' triệu'); }, !(mocGia || []).length) + '</div>';
  }
  function locRows(man, rows, dv, coTim) {
    var f = S.f[man] || {}, q = chuan(f.q || '').toUpperCase();
    var moc = Number(f.gia || 0);
    return rows.filter(function (r) {
      if (coTim && q && chuan(r.maCheck).toUpperCase().indexOf(q) < 0) return false;
      if (f.pk && r.phanKhu !== f.pk) return false;
      if (f.loai && String(r.loaiCan).trim() !== f.loai) return false;
      if (f.huong && String(r.huong || '').split(/\s*[-–\/,]\s*/).map(function (x) { return x.trim(); }).indexOf(f.huong) < 0) return false;
      if (moc) { var g = dv === 'ty' ? r.gia / 1000 : r.gia; if (!r.gia || g < moc) return false; }
      return true;
    }).sort(function (a, b) { return (a.gia || 9e12) - (b.gia || 9e12); }); // luôn giá thấp → cao
  }

  // ============================ MÀN TRA KẾT QUẢ ============================
  function manKQ(duAn, loai) {
    layDuAn().then(function () {
      var man = 'kq|' + duAn + '|' + loai;
      ve('<div class="scr">' + hdGon({ lui: laQT() ? '#/che-do/' + encodeURIComponent(duAn) + '/' + loai : '#/bang/' + encodeURIComponent(duAn), h1: 'Tra kết quả', duoi: tabs(duAn, loai, 'kq') }) +
        '<div id="kqBody"><div class="loading">Đang tải quỹ căn…</div></div></div>');
      ghiGanDay(duAn, loai, 'kq');
      layBang('traKQ', duAn, loai).then(function (j) {
        var f = S.f[man] || (S.f[man] = {});
        document.getElementById('kqBody').innerHTML =
          '<div class="tools"><span class="search">' + svg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', 20).replace('currentColor', '#55617A') +
          '<input type="search" id="q" data-man="' + esc(man) + '" aria-label="Mã check căn" placeholder="Nhập mã check căn, vd 7HQ2" autocomplete="off" value="' + esc(f.q || '') + '"></span>' +
          boLoc(man, j.rows, j.donVi, j.mocGia) + '</div>' +
          '<div class="count-row"><span class="c" id="kqCount"></span><span class="n">Liên hệ Admin để có quỹ căn đầy đủ</span></div>' +
          '<main class="list" id="kqList"></main>';
        veDsKQ(duAn, loai);
      }, function (e) { var el = document.getElementById('kqBody'); if (el) el.innerHTML = '<div class="list" style="padding-top:16px">' + veLoi(e, true) + '</div>'; });
    });
  }
  function veDsKQ(duAn, loai) {
    var man = 'kq|' + duAn + '|' + loai, c = S.data['traKQ|' + duAn + '|' + loai];
    if (!c) return;
    var j = c.d, rows = locRows(man, j.rows, j.donVi, true), chiAnhCan = !coCanva(j, loai);
    document.getElementById('kqCount').textContent = rows.length + ' căn';
    var html = rows.length ? rows.map(function (r) {
      var ma = laQT() && r.maCan ? r.maCan : r.maCanMG;
      return '<article class="unit"><button type="button" class="unit-imgs" data-ct="' + esc(r.key) + '" data-anh="' + esc(r.key) + '" aria-label="Xem ảnh căn ' + esc(r.maCheck || ma) + '">' +
        '<span class="img-ph can' + (chiAnhCan ? ' full' : '') + (r.coAnh ? '' : ' none') + '" data-slot="can">' + IC.image + '<span>' + (r.coAnh ? 'Ảnh căn' : 'Ảnh đang cập nhật') + '</span></span>' +
        (chiAnhCan ? '' : '<span class="img-ph cv' + (r.coCanva ? '' : ' none') + '" data-slot="cv">' + IC.doc + '<span>' + (r.coCanva ? 'Ảnh Canva' : 'Ảnh đang cập nhật') + '</span></span>') +
        '</button><div class="unit-body"><div class="row-sb"><span class="mcheck">Mã check <strong>' + esc(r.maCheck || '—') + '</strong></span><span class="price">' + giaText(r.gia, j.donVi) + '</span></div>' +
        '<div class="tags">' + (ma ? '<span class="tag grey">' + esc(ma) + '</span>' : '') + (r.loaiCan ? '<span class="tag">' + esc(r.loaiCan) + '</span>' : '') +
        (r.dienTich ? '<span class="tag">' + soGon(r.dienTich) + ' m²</span>' : '') + (r.phi ? '<span class="tag or">' + esc(r.phi) + '</span>' : '') + '</div>' +
        '<span class="desc">' + esc([r.phanKhu, r.huong ? 'Hướng ' + r.huong : '', r.view].filter(Boolean).join(' · ')) + '</span>' +
        '<div class="two-btn"><button type="button" class="btn-out" data-ct="' + esc(r.key) + '">Chi tiết căn</button><button type="button" class="btn-fill" data-copy="' + esc(r.key) + '">Chép thông tin</button></div></div></article>';
    }).join('') : '<div class="empty">Không tìm thấy căn phù hợp.</div>';
    var list = document.getElementById('kqList'); list.innerHTML = html;
    quanSatAnh(duAn, loai, list);
  }

  // Tải ảnh khi thẻ căn hiện ra trên màn hình.
  var io = null;
  function quanSatAnh(duAn, loai, goc) {
    if (io) io.disconnect();
    var nut = goc.querySelectorAll('[data-anh]');
    var xuLy = function (el) {
      var key = el.getAttribute('data-anh');
      var can = el.querySelector('[data-slot="can"]'), cv = el.querySelector('[data-slot="cv"]');
      var canCan = can && !can.classList.contains('none'), canCv = cv && !cv.classList.contains('none');
      if (!canCan && !canCv) return;
      layDsAnh(duAn, loai, key).then(function (ds) {
        if (canCan) datAnh(can, ds.can[0], 600);
        if (canCv) datAnh(cv, ds.canva[0], 500);
      }, function () { /* lỗi ảnh không chặn màn hình */ });
    };
    if (!('IntersectionObserver' in window)) { Array.prototype.forEach.call(nut, xuLy); return; }
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); xuLy(e.target); } });
    }, { rootMargin: '200px' });
    Array.prototype.forEach.call(nut, function (el) { io.observe(el); });
  }
  function datAnh(o, id, w) {
    if (!id) { o.classList.add('none'); o.lastElementChild.textContent = 'Ảnh đang cập nhật'; return; }
    o.lastElementChild.textContent = 'Đang tải ảnh…';
    layAnh(id, w).then(function (src) {
      var img = new Image(); img.alt = ''; img.src = src; o.appendChild(img);
    }, function () { o.lastElementChild.textContent = 'Ảnh đang cập nhật'; });
  }

  function vanBanCan(r, dv, duAn) {
    return [r.maCheck ? 'Mã check: ' + r.maCheck : '', 'Mã căn: ' + (r.maCanMG || ''), tenDuAn(duAn) + (r.phanKhu ? ' · ' + r.phanKhu : ''),
      [r.loaiCan, r.dienTich ? soGon(r.dienTich) + ' m²' : '', r.huong ? 'Hướng ' + r.huong : ''].filter(Boolean).join(' | '),
      r.view ? 'View: ' + r.view : '', r.noiThat ? 'Nội thất: ' + r.noiThat : '', 'Giá: ' + giaText(r.gia, dv) + (r.phi ? ' (' + r.phi + ')' : '')
    ].filter(Boolean).join('\n');
  }
  // SĐT admin của bảng hàng = số điện thoại trong ô "Liên hệ admin" (tab BẢNG HÀNG, cột F) → mỗi bảng một admin.
  function sdtAdmin(j) { return (String(j && j.lienHe || '').match(/0\d{9,10}/) || [''])[0]; }
  function vanBanLienHeAd() {
    return 'Sale bán hàng cần hỗ trợ thông tin căn hộ\n' + vanBanCan(S.ct.r, S.ct.j.donVi, S.ct.duAn) + (S.user && S.user.ten ? '\nSale: ' + S.user.ten : '');
  }

  // Ảnh Canva có mã căn thật: chỉ hiện khi máy chủ cho phép (Sale không xem). Thuê chung cư không có ảnh Canva.
  function coCanva(j, loai) { return loai !== 'thueCC' && j.xemCanva !== false; }

  // ============================ MÀN CHI TIẾT CĂN ============================
  function timCan(duAn, loai, key) {
    var nguon = key.charAt(0) === 'h' ? 'traHang' : 'traKQ';
    return layBang(nguon, duAn, loai).then(function (j) { return { j: j, r: j.rows.filter(function (x) { return x.key === key; })[0] }; });
  }
  function manChiTiet(duAn, loai, key) {
    layDuAn().then(function () { return timCan(duAn, loai, key); }).then(function (o) {
      var r = o.r, j = o.j;
      if (!r) return go('#/kq/' + encodeURIComponent(duAn) + '/' + loai, true);
      // Khung mặc định: Ảnh căn (trái, mở sẵn) · Ảnh Canva (phải, trừ Thuê chung cư). Sale bấm Canva → lời nhắn liên hệ admin.
      // Riêng Quản trị: căn chưa có ảnh căn mà có Canva thì mở sẵn Canva.
      var coTabCv = loai !== 'thueCC', moCanva = coTabCv && coCanva(j, loai) && r.coCanva && !r.coAnh;
      if (!coTabCv || S.ct.key !== key) S.ct = { key: key, tab: moCanva ? 'canva' : 'can', idx: 0 };
      var nh = j.nhan || {};
      function dong(k, v) { return v ? '<span class="k">' + esc(k) + '</span><span class="v">' + esc(v) + '</span>' : ''; }
      var info = dong('Mã căn', laQT() && r.maCan ? r.maCan : r.maCanMG) + dong(nh.phanKhu || 'Phân khu', r.phanKhu) + dong(nh.loaiCan || 'Loại căn', r.loaiCan) +
        dong(nh.dienTich || 'Diện tích', r.dienTich ? soGon(r.dienTich) + ' m²' : '') + dong(nh.huong || 'Hướng', r.huong) + dong(nh.view || 'View', r.view) +
        dong(nh.gia || 'Giá', giaText(r.gia, j.donVi)) + dong(nh.giaFull || 'Giá full', r.giaFull ? giaText(r.giaFull, j.donVi) : '') + dong(nh.phi || 'Phí', r.phi) +
        dong(nh.noiThat || 'Nội thất', r.noiThat) + dong(nh.tinhTrang || 'Tình trạng', r.tinhTrang) +
        (r.them || []).map(function (x) { return dong(x.nhan, x.giaTri); }).join('') +
        (laQT() ? dong('Tên chủ', r.tenChu) + dong('SĐT', r.sdt) + dong('Nội dung trao đổi', r.noiDung) : '');
      var lock = laQT() ? '<strong>Mã căn thật</strong> · ' + esc(r.maCan || '—') : '<strong>Mã căn thật</strong> · ' + esc(j.lienHe || 'Liên hệ Admin');
      ve('<div class="scr" style="min-height:100dvh">' + hdGon({ lui: (key.charAt(0) === 'h' ? '#/hang/' : '#/kq/') + encodeURIComponent(duAn) + '/' + loai, h1: 'Chi tiết căn', phai: '<span style="font-size:13px;color:#C9D7F2;white-space:nowrap">' + esc(ganTen(duAn)) + '</span>' }) +
        '<main class="dt-body"><div class="row-sb" style="align-items:flex-end"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:13px;color:#55617A">Mã check</span>' +
        '<span style="font-size:26px;font-weight:800;letter-spacing:.1em;color:#0B3A82">' + esc(r.maCheck || '—') + '</span></div>' +
        '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:2px"><span style="font-size:22px;font-weight:800;color:#0B3A82">' + giaText(r.gia, j.donVi) + '</span>' + (r.phi ? '<span class="tag or" style="font-size:12px;font-weight:700">' + esc(r.phi) + '</span>' : '') + '</div></div>' +
        '<div class="seg' + (coTabCv ? '' : ' one') + '" role="group" aria-label="Chọn loại ảnh"><button type="button" data-seg="can" aria-pressed="' + (S.ct.tab === 'can') + '">Ảnh căn</button>' +
        (coTabCv ? '<button type="button" data-seg="canva" aria-pressed="' + (S.ct.tab === 'canva') + '">Ảnh Canva</button>' : '') + '</div>' +
        '<div id="ctAnh"></div><div class="info">' + info + '</div><div class="lockline">' + IC.lock + '<span>' + lock + '</span></div>' +
        '<a class="btn-out btn-zalo" data-act="lienHeAd" href="' + (sdtAdmin(j) ? 'https://zalo.me/' + sdtAdmin(j) : '#') + '" target="_blank" rel="noopener">' + IC.chat + '<span>Liên hệ Admin quản lý sản phẩm</span></a>' +
        '<span style="font-size:12px;color:#55617A;text-align:center">Cập nhật lúc ' + esc(new Date(j.capNhat || Date.now()).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })) + '</span></main>' +
        '<div class="bottom-bar"><button type="button" class="btn-out" data-act="copyCt">Chép thông tin</button><button type="button" class="btn-fill" data-act="share">Chia sẻ ảnh</button></div></div>');
      S.ct.r = r; S.ct.j = j; S.ct.duAn = duAn; S.ct.loai = loai;
      veAnhChiTiet();
    }, function (e) { ve('<div class="scr">' + hdGon({ lui: '#/du-an', h1: 'Chi tiết căn' }) + '<main class="dt-body">' + veLoi(e, true) + '</main></div>'); });
  }
  function veAnhChiTiet() {
    var el = document.getElementById('ctAnh'); if (!el) return;
    var r = S.ct.r, co = S.ct.tab === 'canva' ? r.coCanva : r.coAnh;
    var oTrong = function (t) { return '<div class="big-img img-ph none" style="height:340px">' + (S.ct.tab === 'canva' ? IC.doc : IC.image) + '<span>' + t + '</span></div>'; };
    if (S.ct.tab === 'canva' && !coCanva(S.ct.j, S.ct.loai)) { // Sale: ảnh Canva có mã căn thật → nhắn liên hệ admin
      var lh = String(S.ct.j.lienHe || ''), sdt = sdtAdmin(S.ct.j);
      S.ct.src = '';
      el.innerHTML = oTrong('Liên hệ admin ' + (sdt ? '<a href="tel:' + sdt + '" style="color:#0B3A82;font-weight:700">' + sdt + '</a>' : esc(lh)) + ' cung cấp ảnh chỉ căn');
      return;
    }
    if (!co) { el.innerHTML = oTrong('Ảnh đang cập nhật'); return; }
    el.innerHTML = oTrong('Đang tải ảnh…');
    layDsAnh(S.ct.duAn, S.ct.loai, r.key).then(function (ds) {
      var list = S.ct.tab === 'canva' ? ds.canva : ds.can;
      if (!list.length) { el.innerHTML = oTrong('Ảnh đang cập nhật'); return; }
      var idx = Math.min(S.ct.idx, list.length - 1);
      el.innerHTML = '<div class="big-img" id="ctBig" style="background:' + (S.ct.tab === 'canva' ? '#FBE7D3' : '#DFE6F1') + ';color:#55617A">Đang tải ảnh…</div>' +
        (S.ct.tab === 'can' && list.length > 1 ? '<div class="thumbs" style="margin-top:8px">' + list.map(function (id, i) {
          return '<button type="button" class="thumb" data-thumb="' + i + '" aria-label="Ảnh ' + (i + 1) + '" aria-pressed="' + (i === idx) + '" data-id="' + esc(id) + '"></button>';
        }).join('') + '</div>' : '');
      layAnh(list[idx], 1200).then(function (src) {
        var big = document.getElementById('ctBig'); if (!big) return;
        big.innerHTML = '<img alt="' + (S.ct.tab === 'canva' ? 'Ảnh Canva chỉ căn' : 'Ảnh căn ' + (idx + 1)) + '" src="' + src + '">';
        S.ct.src = src;
      }, function () { var big = document.getElementById('ctBig'); if (big) big.textContent = 'Ảnh đang cập nhật'; });
      Array.prototype.forEach.call(el.querySelectorAll('.thumb'), function (b) {
        layAnh(b.getAttribute('data-id'), 300).then(function (src) { b.innerHTML = '<img alt="" src="' + src + '">'; }, function () {});
      });
    }, function () { el.innerHTML = oTrong('Ảnh đang cập nhật'); });
  }
  function chiaSeAnh() {
    var src = S.ct.src;
    if (!src) return toast('Ảnh chưa tải xong');
    fetch(src).then(function (r) { return r.blob(); }).then(function (b) {
      var ten = 'FULLLAND-' + (S.ct.r.maCheck || 'can') + '.' + ((b.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg'));
      var file = new File([b], ten, { type: b.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title: 'FULLLAND', text: vanBanCan(S.ct.r, S.ct.j.donVi, S.ct.duAn) }).catch(function () {});
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = ten; document.body.appendChild(a); a.click(); a.remove();
      toast('Đã tải ảnh về máy');
    });
  }

  // ============================ MÀN TRA HÀNG (Quản trị) ============================
  function manHang(duAn, loai) {
    if (!laQT()) return go('#/kq/' + encodeURIComponent(duAn) + '/' + loai, true);
    layDuAn().then(function () {
      var man = 'hang|' + duAn + '|' + loai;
      ve('<div class="scr">' + hdGon({ lui: '#/che-do/' + encodeURIComponent(duAn) + '/' + loai, h1: 'Tra hàng', phai: '<span class="badge-qt">Quản trị</span>', duoi: tabs(duAn, loai, 'hang') }) +
        '<div id="hgBody" style="display:flex;flex-direction:column;flex:1"><div class="loading">Đang tải bảng hàng…</div></div></div>', true);
      ghiGanDay(duAn, loai, 'hang');
      layBang('traHang', duAn, loai).then(function (j) {
        document.getElementById('hgBody').innerHTML = '<div class="tools">' + boLoc(man, j.rows, j.donVi, j.mocGia) + '</div><div class="stats" id="hgStats"></div>' +
          '<div class="hint"><span>Sắp xếp theo giá: thấp → cao</span><span>Xoay ngang xem đủ cột</span></div><div class="tbl-wrap" id="hgTbl"></div>' +
          '<div class="legend"><i></i><span>Đơn giá thấp nhất trong danh sách đang lọc</span></div>';
        veBangHang(duAn, loai);
      }, function (e) { var el = document.getElementById('hgBody'); if (el) el.innerHTML = '<div class="list" style="padding-top:16px">' + veLoi(e, true) + '</div>'; });
    });
  }
  function veBangHang(duAn, loai) {
    var man = 'hang|' + duAn + '|' + loai, c = S.data['traHang|' + duAn + '|' + loai];
    if (!c) return;
    var j = c.d, dv = j.donVi, rows = locRows(man, j.rows, dv, false);
    var dgs = rows.map(function (r) { return donGia(r, dv); }).filter(function (x) { return x > 0; });
    var minDg = dgs.length ? Math.min.apply(null, dgs) : -1;
    var gias = rows.map(function (r) { return r.gia; }).filter(Boolean);
    var tb = dgs.length ? dgs.reduce(function (a, b) { return a + b; }, 0) / dgs.length : 0;
    document.getElementById('hgStats').innerHTML =
      '<div class="stat"><span class="k">SỐ CĂN</span><span class="v">' + rows.length + '</span></div>' +
      '<div class="stat"><span class="k">GIÁ (' + (dv === 'ty' ? 'TỶ' : 'TRIỆU') + ')</span><span class="v" style="font-size:15px">' + (gias.length ? giaSo(Math.min.apply(null, gias), dv) + '–' + giaSo(Math.max.apply(null, gias), dv) : '–') + '</span></div>' +
      '<div class="stat"><span class="k">ĐƠN GIÁ TB</span><span class="v">' + (tb ? so(tb, 1) + ' <span style="font-size:12px;font-weight:600;color:#55617A">tr/m²</span>' : '–') + '</span></div>';
    var th = ['MÃ CĂN', 'LOẠI', 'DT m²', (dv === 'ty' ? 'GIÁ tỷ' : 'GIÁ triệu') + ' ↑', 'ĐƠN GIÁ tr/m²', 'HƯỚNG', 'VIEW', 'PHÂN KHU', 'PHÍ', 'MÃ CHECK', 'TÊN CHỦ', 'SĐT', 'NỘI DUNG TRAO ĐỔI'];
    var body = rows.map(function (r) {
      var dg = donGia(r, dv);
      return '<tr' + (dg && dg === minDg ? ' class="best"' : '') + '><td><a class="ma" href="#/ct/' + encodeURIComponent(duAn) + '/' + loai + '/' + encodeURIComponent(r.key) + '">' + esc(r.maCan) + '</a></td>' +
        '<td class="b">' + esc(r.loaiCan) + '</td><td class="num">' + (r.dienTich ? soGon(r.dienTich) : '') + '</td><td class="num b">' + giaSo(r.gia, dv) + '</td>' +
        '<td class="num b" style="color:#0B3A82">' + (dg ? so(dg, 1) : '') + '</td><td>' + esc(r.huong) + '</td><td class="nd" style="min-width:140px">' + esc(r.view) + '</td><td>' + esc(r.phanKhu) + '</td>' +
        '<td style="color:#9A4A00;font-weight:600">' + esc(r.phi) + '</td><td class="b" style="letter-spacing:.06em">' + esc(r.maCheck) + '</td><td>' + esc(r.tenChu) + '</td>' +
        '<td>' + (r.sdt ? '<a href="tel:' + esc(r.sdt) + '">' + esc(r.sdt) + '</a>' : '') + '</td><td class="nd">' + esc(r.noiDung) + '</td></tr>';
    }).join('');
    document.getElementById('hgTbl').innerHTML = rows.length ? '<table class="sheet"><thead><tr>' + th.map(function (t, i) { return '<th' + (i >= 2 && i <= 4 ? ' class="num"' : '') + '>' + t + '</th>'; }).join('') + '</tr></thead><tbody>' + body + '</tbody></table>'
      : '<div class="empty" style="margin:16px;border:0">Không có căn phù hợp. Thử nới bộ lọc.</div>';
  }

  // ============================ TÀI KHOẢN ============================
  function moTaiKhoan() {
    var el = document.createElement('div'); el.className = 'sheet-overlay';
    el.innerHTML = '<div class="sheet-panel" role="dialog" aria-label="Tài khoản"><span class="em">' + esc(S.user ? S.user.ten || S.user.email : '') + '</span>' +
      '<span style="font-size:14px;color:#55617A">' + esc(S.user ? S.user.email + ' · ' + S.user.vaiTro : '') + '</span>' +
      '<button type="button" class="btn-primary" data-act="logout">Đăng xuất</button><button type="button" class="btn-out" data-act="closeSheet" style="height:48px">Đóng</button></div>';
    el.addEventListener('click', function (e) { if (e.target === el) el.remove(); });
    document.body.appendChild(el);
  }

  // ============================ ĐIỀU HƯỚNG ============================
  function route() {
    var p = location.hash.replace(/^#\/?/, '').split('/').map(function (x) { return decodeURIComponent(x); });
    var m = p[0] || '';
    if (!S.token) { if (m !== 'login') go('#/login', true); return manDangNhap(); }
    if (m === 'login' || m === '') return go('#/du-an', true);
    if (m === 'du-an') return manDuAn();
    if (m === 'bang' && p[1]) return manBang(p[1]);
    if (m === 'che-do' && p[2]) return manCheDo(p[1], p[2]);
    if (m === 'kq' && p[2]) return manKQ(p[1], p[2]);
    if (m === 'hang' && p[2]) return manHang(p[1], p[2]);
    if (m === 'ct' && p[3]) return manChiTiet(p[1], p[2], p[3]);
    go('#/du-an', true);
  }
  window.addEventListener('hashchange', route);

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act],[data-bang],[data-tab],[data-ct],[data-copy],[data-seg],[data-thumb]');
    if (!t || t.disabled) return;
    var act = t.getAttribute('data-act');
    var p = location.hash.replace(/^#\/?/, '').split('/').map(function (x) { return decodeURIComponent(x); });
    if (act === 'login') return batDauDangNhap();
    if (act === 'acct') return moTaiKhoan();
    if (act === 'logout') { var o = document.querySelector('.sheet-overlay'); if (o) o.remove(); return dangXuat(''); }
    if (act === 'closeSheet') { t.closest('.sheet-overlay').remove(); return; }
    if (act === 'retry') { S.data = {}; return route(); }
    if (act === 'copyCt') return chep(vanBanCan(S.ct.r, S.ct.j.donVi, S.ct.duAn));
    if (act === 'share') return chiaSeAnh();
    if (act === 'chepLinkApp') return chep(linkGoc(), 'Đã chép link. Mở Safari, dán vào ô địa chỉ', 4000);
    if (act === 'caiApp') { if (moiCai) { moiCai.prompt(); moiCai.userChoice.then(function () { moiCai = null; var o = document.getElementById('caiApp'); if (o) o.remove(); }); } return; }
    if (act === 'lienHeAd') { // chép sẵn nội dung rồi để link mở khung chat Zalo của admin
      if (!sdtAdmin(S.ct.j)) { e.preventDefault(); return toast('Bảng hàng này chưa có SĐT admin'); }
      return chep(vanBanLienHeAd(), 'Đã chép nội dung. Trong Zalo: nhấn giữ ô chat → Dán → Gửi', 4500);
    }
    if (t.hasAttribute('data-bang')) {
      var duAn = t.closest('.tiles').getAttribute('data-duan'), loai = t.getAttribute('data-bang');
      return go((laQT() ? '#/che-do/' : '#/kq/') + encodeURIComponent(duAn) + '/' + loai);
    }
    if (t.hasAttribute('data-tab')) return go('#/' + t.getAttribute('data-man') + '/' + encodeURIComponent(p[1]) + '/' + t.getAttribute('data-tab'), true);
    if (t.hasAttribute('data-ct')) return go('#/ct/' + encodeURIComponent(p[1]) + '/' + p[2] + '/' + encodeURIComponent(t.getAttribute('data-ct')));
    if (t.hasAttribute('data-copy')) {
      var c = S.data['traKQ|' + p[1] + '|' + p[2]];
      var r = c && c.d.rows.filter(function (x) { return x.key === t.getAttribute('data-copy'); })[0];
      if (r) chep(vanBanCan(r, c.d.donVi, p[1]));
      return;
    }
    if (t.hasAttribute('data-seg')) { S.ct.tab = t.getAttribute('data-seg'); S.ct.idx = 0; S.ct.src = '';
      Array.prototype.forEach.call(document.querySelectorAll('[data-seg]'), function (b) { b.setAttribute('aria-pressed', String(b === t)); });
      return veAnhChiTiet(); }
    if (t.hasAttribute('data-thumb')) { S.ct.idx = Number(t.getAttribute('data-thumb')); S.ct.src = ''; return veAnhChiTiet(); }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.getAttribute('data-act') === 'proj') return go('#/bang/' + encodeURIComponent(t.value), true);
    var k = t.getAttribute('data-f'); if (!k) return;
    var man = t.getAttribute('data-man'); (S.f[man] = S.f[man] || {})[k] = t.value;
    var q = man.split('|');
    if (q[0] === 'kq') veDsKQ(q[1], q[2]); else veBangHang(q[1], q[2]);
  });
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'q') return;
    var man = e.target.getAttribute('data-man'); (S.f[man] = S.f[man] || {}).q = e.target.value;
    var q = man.split('|'); veDsKQ(q[1], q[2]);
  });

  // Kiểm tra phiên khi mở app (đã đăng nhập thì vào thẳng danh sách dự án).
  if (S.token) api('me').then(function (j) { S.user = j.nguoiDung; luuJSON('fl_user', S.user); }, function () {});
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
  route();
})();
