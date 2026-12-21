/* ==========================================================================
   موتور مرکزی تالار بازی‌های اختصاصی گُـلـهاےِ رَنگـارَنـگـــ
   مدیریت: حالت شب (Dark Mode)، صدا، آمار و امتیاز روزانه، آموزش ۲ مرحله‌ای،
   نکات حرفه‌ای (لامپ)، اشتراک ویژه ($5 ماهانه / $55 سالانه) و قفل کد فعال‌سازی
   ========================================================================== */

(function () {
    'use strict';

    /* =====================================================================
       تنظیمات کد فعال‌سازی اشتراک ویژه (فعلاً خالی گذاشته شده تا قفل بماند)
       هر زمان خواستید کد بگذارید، کدها را داخل آرایه زیر بنویسید؛ مثلاً:
       var UNLOCK_CODES = ['GR-2026-VIP', 'GOLHA-55'];
       ===================================================================== */
    var UNLOCK_CODES = [];

    var WHATSAPP_URL = 'https://chat.whatsapp.com/Ij0qPvO3twGH7AgHeAXwxX?s=cl&p=a&ilr=1';

    var ALL_GAMES = [
        { id: 'vazheyab',      name: 'واژه‌یاب',          file: 'vazheyab.html',      free: true,  tagline: 'کلمه ۵ حرفی فارسی را با ۶ شانس حدس بزنید' },
        { id: 'zarbolmasal',   name: 'ضرب‌المثل‌چین',     file: 'zarbolmasal.html',   free: true,  tagline: 'ضرب‌المثل‌های اصیل ایرانی را کامل کنید' },
        { id: 'esm-famil',     name: 'اسم‌فامیل روزانه',   file: 'esm-famil.html',     free: true,  tagline: 'چالش ۶ دسته‌بندی کلاسیک با حرف روز' },
        { id: 'kandoo',        name: 'کندوی واژه',        file: 'kandoo.html',        free: false, tagline: 'با ۷ حرف کندو ده‌ها واژه فارسی بسازید' },
        { id: 'mini-jadval',   name: 'جدول مینی',         file: 'mini-jadval.html',   free: false, tagline: 'جدول سریع ۴×۴ روزانه در چند دقیقه' },
        { id: 'jadval-bozorg', name: 'جدول بزرگ روزانه',  file: 'jadval-bozorg.html', free: false, tagline: 'جدول کلاسیک ۷×۷ اختصاصی تحریریه' }
    ];

    /* ذخیره و بازیابی تنظیمات و امتیازها در localStorage */
    function getPrefs() {
        try {
            return Object.assign({ dark: false, highContrast: false, sound: true, timer: true }, JSON.parse(localStorage.getItem('gr_game_prefs') || '{}'));
        } catch (e) {
            return { dark: false, highContrast: false, sound: true, timer: true };
        }
    }
    function savePrefs(p) {
        try { localStorage.setItem('gr_game_prefs', JSON.stringify(p)); } catch (e) {}
    }

    function todayKey() {
        var d = new Date();
        return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    }

    function getStats() {
        var def = { day: todayKey(), dailyScore: 0, totalScore: 0, played: 0, wins: 0, streak: 0, maxStreak: 0, perGame: {} };
        try {
            var s = Object.assign(def, JSON.parse(localStorage.getItem('gr_game_stats') || '{}'));
            if (s.day !== todayKey()) {
                s.day = todayKey();
                s.dailyScore = 0;
            }
            return s;
        } catch (e) { return def; }
    }
    function saveStats(s) {
        try { localStorage.setItem('gr_game_stats', JSON.stringify(s)); } catch (e) {}
    }

    function isVipUnlocked() {
        try {
            var savedCode = localStorage.getItem('gr_vip_code') || '';
            if (!savedCode || !UNLOCK_CODES.length) return false;
            return UNLOCK_CODES.map(function (c) { return String(c).trim().toUpperCase(); }).indexOf(savedCode.trim().toUpperCase()) !== -1;
        } catch (e) { return false; }
    }

    function tryUnlockCode(rawInput) {
        var code = (rawInput || '').trim().toUpperCase();
        if (!code) {
            return { ok: false, msg: 'لطفاً ابتدا کد اشتراک خود را وارد کنید.' };
        }
        if (!UNLOCK_CODES.length) {
            return { ok: false, msg: 'این کد معتبر نیست یا هنوز فعال نشده است. برای خرید اشتراک و دریافت کد اختصاصی، از دکمه واتساپ پایین استفاده کنید.' };
        }
        var validList = UNLOCK_CODES.map(function (c) { return String(c).trim().toUpperCase(); });
        if (validList.indexOf(code) !== -1) {
            try { localStorage.setItem('gr_vip_code', code); } catch (e) {}
            return { ok: true, msg: 'تبریک! اشتراک ویژه گلهای رنگارنگ با موفقیت فعال شد و تمام بازی‌ها باز شدند.' };
        }
        return { ok: false, msg: 'کد واردشده نادرست است. برای دریافت کد معتبر از طریق واتساپ رسمی اقدام کنید.' };
    }

    /* سینتی‌سایزر صوتی سبک بدون نیاز به فایل MP3 */
    var audioCtx = null;
    function playTone(type) {
        if (!getPrefs().sound) return;
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            var now = audioCtx.currentTime;
            var osc = audioCtx.createOscillator();
            var gain = audioCtx.createGain();
            osc.connect(gain); gain.connect(audioCtx.destination);
            if (type === 'tap') {
                osc.frequency.setValueAtTime(520, now);
                gain.gain.setValueAtTime(0.05, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
                osc.start(now); osc.stop(now + 0.065);
            } else if (type === 'ok') {
                osc.frequency.setValueAtTime(587, now);
                osc.frequency.setValueAtTime(784, now + 0.09);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
                osc.start(now); osc.stop(now + 0.26);
            } else if (type === 'err') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(220, now);
                osc.frequency.setValueAtTime(175, now + 0.1);
                gain.gain.setValueAtTime(0.07, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
                osc.start(now); osc.stop(now + 0.23);
            } else if (type === 'win') {
                [523, 659, 784, 1046].forEach(function (freq, idx) {
                    var o = audioCtx.createOscillator();
                    var g = audioCtx.createGain();
                    o.connect(g); g.connect(audioCtx.destination);
                    o.frequency.setValueAtTime(freq, now + idx * 0.09);
                    g.gain.setValueAtTime(0.08, now + idx * 0.09);
                    g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.26);
                    o.start(now + idx * 0.09); o.stop(now + idx * 0.09 + 0.28);
                });
            }
        } catch (e) {}
    }

    function applyPrefs() {
        var p = getPrefs();
        document.documentElement.setAttribute('data-theme', p.dark ? 'dark' : 'light');
        document.documentElement.setAttribute('data-contrast', p.highContrast ? 'high' : 'normal');
    }

    function toFaNum(n) {
        return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
    }

    function updateScoreDisplays() {
        var st = getStats();
        document.querySelectorAll('[data-daily-score]').forEach(function (el) {
            el.textContent = toFaNum(st.dailyScore);
        });
        var vip = isVipUnlocked();
        document.querySelectorAll('[data-sub-pill]').forEach(function (btn) {
            if (vip) {
                btn.classList.add('vip-active');
                btn.innerHTML = '<span>👑</span><span>اشتراک فعال</span>';
            } else {
                btn.classList.remove('vip-active');
                btn.innerHTML = '<span>👑</span><span>خرید اشتراک</span>';
            }
        });
    }

    /* محتوای مفصل اشتراک ویژه و مزایای اختصاصی هر بازی */
    function buildSubscriptionMarkup(cfg) {
        var specificPerks = (cfg && cfg.vipPerks && cfg.vipPerks.length)
            ? cfg.vipPerks.map(function (t) { return '<li>' + t + '</li>'; }).join('')
            : '';

        return '' +
            '<div style="font-size:14px; color:var(--text); line-height:1.9; margin-bottom:14px;">' +
                '<strong>اشتراک ویژه تالار بازی‌های اختصاصی گُـلـهاےِ رَنگـارَنـگـــ</strong> دروازه ورود شما به نسخه کامل، بدون محدودیت و حرفه‌ای هر ۶ بازی روزانه فارسی است. تمام بازی‌ها به‌طور اختصاصی برای مخاطبان گلهای رنگارنگ طراحی، ویراستاری و روزانه به‌روزرسانی می‌شوند.' +
            '</div>' +

            '<div class="gr-plans-grid">' +
                '<div class="gr-plan-card">' +
                    '<div class="gr-plan-name">اشتراک ماهانه ویژه</div>' +
                    '<div class="gr-plan-price">۵ دلار <small>/ ماهانه</small></div>' +
                    '<div class="gr-plan-note">دسترسی کامل به هر ۶ بازی (۳ بازی اشتراکی + امکانات VIP در ۳ بازی رایگان) به مدت ۳۰ روز بدون تبلیغات پیش از بازی.</div>' +
                '</div>' +
                '<div class="gr-plan-card best">' +
                    '<span class="gr-plan-ribbon">پیشنهاد ویژه • ۵ دلار صرفه‌جویی</span>' +
                    '<div class="gr-plan-name">اشتراک سالانه طلایی</div>' +
                    '<div class="gr-plan-price">۵۵ دلار <small>/ سالانه</small></div>' +
                    '<div class="gr-plan-note">یک سال کامل دسترسی نامحدود به کل آرشیو هزاران معما، نشان‌های افتخار طلایی و تمام بازی‌های جدید سال ۲۰۲۶ و ۲۰۲۷.</div>' +
                '</div>' +
            '</div>' +

            '<div style="font-size:14.5px; font-weight:900; margin-bottom:8px;">امکانات اختصاصی و مزایای اشتراک ویژه:</div>' +
            '<ul class="gr-benefits-list">' +
                '<li><strong>باز شدن کامل ۳ بازی اشتراکی:</strong> دسترسی نامحدود به «کندوی واژه»، «جدول مینی ۴×۴» و «جدول بزرگ روزانه ۷×۷».</li>' +
                '<li><strong>آرشیو هزاران معمای گذشته:</strong> دسترسی کامل به تقویم آرشیو برای حل معماهای روزها و ماه‌های گذشته در هر زمان.</li>' +
                '<li><strong>بانک کلمات گسترده و ویژه:</strong> بیش از ۲٬۵۰۰ واژه، ضرب‌المثل اصیل، جدول تخصصی و کندوی حرفه‌ای با درجه سختی متنوع.</li>' +
                '<li><strong>تحلیلگر هوشمند و راهنمای پیشرفته:</strong> نمایش بهترین حرکت پیشنهادی، آمار دقیق پیشرفت هفتگی و نشان‌های افتخار اختصاصی.</li>' +
                '<li><strong>محیط کاملاً بدون تبلیغات مزاحم:</strong> تمرکز کامل روی حل معما در هر دو حالت شب (Dark Mode) و روز.</li>' +
                '<li><strong>پشتیبانی مستقیم تحریریه گلهای رنگارنگ:</strong> دریافت فوری کد فعال‌سازی اختصاصی پس از ثبت سفارش در واتساپ.</li>' +
                specificPerks +
            '</ul>' +

            '<div class="gr-code-box">' +
                '<label>کد فعال‌سازی اشتراک ویژه دارید؟ همین‌جا وارد کنید تا بازی باز شود:</label>' +
                '<div class="gr-code-row">' +
                    '<input type="text" class="gr-code-input" data-vip-code-input placeholder="کد فعال‌سازی (مثال: GR-XXXX)">' +
                    '<button type="button" class="gr-code-btn" data-vip-code-submit>فعال‌سازی</button>' +
                '</div>' +
                '<div class="gr-code-msg" data-vip-code-msg></div>' +
            '</div>' +

            '<div style="text-align:center;">' +
                '<a href="' + WHATSAPP_URL + '" target="_blank" rel="noopener" class="gr-whatsapp-buy-btn">' +
                    '<svg viewBox="0 0 448 512"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157z"/></svg>' +
                    '<span>خرید اشتراک و دریافت کد از واتساپ رسمی</span>' +
                '</a>' +
                '<div style="font-size:12px; color:var(--muted); margin-top:8px;">پس از هماهنگی در واتساپ گلهای رنگارنگ، کد فعال‌سازی اختصاصی برای شما ارسال می‌شود.</div>' +
            '</div>';
    }

    function bindCodeBoxes(rootEl, onUnlocked) {
        rootEl.querySelectorAll('.gr-code-box').forEach(function (box) {
            var inp = box.querySelector('[data-vip-code-input]');
            var btn = box.querySelector('[data-vip-code-submit]');
            var msg = box.querySelector('[data-vip-code-msg]');
            if (!inp || !btn || !msg) return;
            function submit() {
                var r = tryUnlockCode(inp.value);
                msg.textContent = r.msg;
                msg.className = 'gr-code-msg ' + (r.ok ? 'ok' : 'err');
                playTone(r.ok ? 'win' : 'err');
                if (r.ok) {
                    updateScoreDisplays();
                    if (typeof onUnlocked === 'function') setTimeout(onUnlocked, 650);
                }
            }
            btn.onclick = submit;
            inp.onkeydown = function (e) { if (e.key === 'Enter') submit(); };
        });
    }

    /* راه‌اندازی پوسته استاندارد برای هر بازی */
    window.GRGames = {
        config: null,
        playTone: playTone,
        toFaNum: toFaNum,
        getPrefs: getPrefs,
        isVipUnlocked: isVipUnlocked,
        WHATSAPP_URL: WHATSAPP_URL,

        addScore: function (gameId, points, won) {
            var st = getStats();
            st.dailyScore += points;
            st.totalScore += points;
            st.played += 1;
            if (won) {
                st.wins += 1;
                st.streak += 1;
                if (st.streak > st.maxStreak) st.maxStreak = st.streak;
            } else {
                st.streak = 0;
            }
            if (!st.perGame[gameId]) st.perGame[gameId] = { played: 0, wins: 0, score: 0 };
            st.perGame[gameId].played += 1;
            if (won) st.perGame[gameId].wins += 1;
            st.perGame[gameId].score += points;
            saveStats(st);
            updateScoreDisplays();
        },

        init: function (cfg) {
            this.config = cfg;
            applyPrefs();

            /* ۱. نوار سبز بالای صفحه + نوار ابزار بازی + منوی کشویی */
            var chromeHost = document.getElementById('grChromeHost');
            if (chromeHost) {
                var drawerLinks = ALL_GAMES.map(function (g) {
                    var isCur = g.id === cfg.id ? ' current' : '';
                    var tag = g.free
                        ? '<span class="gr-tag-free">رایگان</span>'
                        : '<span class="gr-tag-vip">🔒 اشتراکی</span>';
                    return '<a class="gr-drawer-link' + isCur + '" href="' + g.file + '"><span>' + g.name + '</span>' + tag + '</a>';
                }).join('');

                chromeHost.innerHTML = '' +
                    '<div class="gr-promo-ribbon" onclick="GRGames.openModal(\'sub\')">' +
                        '<span class="rib-badge">پیشنهاد ویژه</span>' +
                        '<span>اشتراک سالانه بازی‌های اختصاصی گلهای رنگارنگ فقط ۵۵ دلار • دسترسی به تمام ۶ بازی و آرشیو کامل ←</span>' +
                    '</div>' +
                    '<header class="gr-game-topbar">' +
                        '<div class="gr-topbar-inner">' +
                            '<div class="gr-top-right">' +
                                '<button type="button" class="gr-icon-btn" onclick="GRGames.toggleDrawer()" aria-label="فهرست بازی‌ها" title="فهرست بازی‌ها">' +
                                    '<svg viewBox="0 0 24 24"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>' +
                                '</button>' +
                                '<button type="button" class="gr-sub-pill" data-sub-pill onclick="GRGames.openModal(\'sub\')"><span>👑</span><span>خرید اشتراک</span></button>' +
                                '<button type="button" class="gr-score-pill" onclick="GRGames.openModal(\'stats\')" title="جمع امتیازات روزانه و آمار">' +
                                    '<span class="star">★</span>' +
                                    '<span>امتیاز امروز: <strong data-daily-score>۰</strong></span>' +
                                '</button>' +
                            '</div>' +

                            '<a href="index.html" class="gr-top-center">' +
                                '<img src="../products/logo.png" alt="گلهای رنگارنگ" class="gr-top-logo" onerror="this.style.display=\'none\'">' +
                                '<span class="gr-top-brand">گُـلـهاےِ رَنگـارَنـگـــ</span>' +
                                '<span class="gr-top-sep">|</span>' +
                                '<span class="gr-top-game-name">' + cfg.name + '</span>' +
                            '</a>' +

                            '<div class="gr-top-left">' +
                                '<button type="button" class="gr-icon-btn lamp-btn" onclick="GRGames.openModal(\'tips\')" aria-label="نکات حرفه‌ای بازی" title="نکات و ترفندهای بازی">' +
                                    '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
                                '</button>' +
                                '<button type="button" class="gr-icon-btn" onclick="GRGames.openTutorial(0)" aria-label="آموزش بازی" title="آموزش مرحله‌به‌مرحله">' +
                                    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.7 2.2c-.8.4-1.2 1-1.2 1.8v.5" stroke-linecap="round"/><circle cx="12" cy="17.2" r="0.8" fill="currentColor" stroke="none"/></svg>' +
                                '</button>' +
                                '<button type="button" class="gr-icon-btn" onclick="GRGames.openModal(\'settings\')" aria-label="تنظیمات" title="تنظیمات و حالت شب">' +
                                    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>' +
                                '</button>' +
                            '</div>' +
                        '</div>' +
                    '</header>' +
                    '<div class="gr-drawer-bg" id="grDrawerBg" onclick="GRGames.toggleDrawer(false)"></div>' +
                    '<aside class="gr-drawer" id="grDrawer">' +
                        '<div class="gr-drawer-head">' +
                            '<strong>تالار بازی‌های گلهای رنگارنگ</strong>' +
                            '<button type="button" class="gr-modal-close" onclick="GRGames.toggleDrawer(false)">×</button>' +
                        '</div>' +
                        '<div class="gr-drawer-body">' +
                            '<a class="gr-drawer-link" href="index.html"><span>🏠 همه بازی‌ها (صفحه تالار)</span></a>' +
                            '<a class="gr-drawer-link" href="../index.html"><span>📰 بازگشت به صفحه اصلی سایت</span></a>' +
                            '<hr style="border:none; border-top:1px solid var(--border); margin:6px 0;">' +
                            drawerLinks +
                        '</div>' +
                    '</aside>';
            }

            /* ۲. ساخت مودال‌های مشترک */
            var modalHost = document.getElementById('grModalHost');
            if (modalHost) {
                modalHost.innerHTML = '' +
                    /* مودال آموزش ۲ مرحله‌ای */
                    '<div class="gr-modal-backdrop" id="modal-tutorial">' +
                        '<div class="gr-modal">' +
                            '<div class="gr-modal-head">' +
                                '<div class="gr-modal-title"><span>📘</span><span>آموزش سریع ' + cfg.name + '</span></div>' +
                                '<button type="button" class="gr-modal-close" onclick="GRGames.closeModals()">×</button>' +
                            '</div>' +
                            '<div class="gr-tut-step-dots" id="grTutDots"></div>' +
                            '<div id="grTutBody"></div>' +
                            '<div class="gr-tut-footer">' +
                                '<button type="button" class="gr-btn" id="grTutPrev" onclick="GRGames.stepTut(-1)">مرحله قبل</button>' +
                                '<span id="grTutStepLabel" style="font-size:12.5px; color:var(--muted); font-weight:700;"></span>' +
                                '<button type="button" class="gr-btn primary" id="grTutNext" onclick="GRGames.stepTut(1)">مرحله بعد ←</button>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +

                    /* مودال نکات حرفه‌ای (لامپ) */
                    '<div class="gr-modal-backdrop" id="modal-tips">' +
                        '<div class="gr-modal">' +
                            '<div class="gr-modal-head">' +
                                '<div class="gr-modal-title"><span>💡</span><span>نکات و ترفندهای طلایی ' + cfg.name + '</span></div>' +
                                '<button type="button" class="gr-modal-close" onclick="GRGames.closeModals()">×</button>' +
                            '</div>' +
                            '<div id="grTipsBody"></div>' +
                        '</div>' +
                    '</div>' +

                    /* مودال تنظیمات (دارک مود، کنتراست بالا، صدا، تایمر) */
                    '<div class="gr-modal-backdrop" id="modal-settings">' +
                        '<div class="gr-modal">' +
                            '<div class="gr-modal-head">' +
                                '<div class="gr-modal-title"><span>⚙️</span><span>تنظیمات بازی</span></div>' +
                                '<button type="button" class="gr-modal-close" onclick="GRGames.closeModals()">×</button>' +
                            '</div>' +
                            '<div class="gr-setting-row">' +
                                '<div class="gr-setting-info"><strong>حالت تاریک (Dark Mode)</strong><span>زمینه تیره و آرامش‌بخش برای بازی در شب</span></div>' +
                                '<label class="gr-toggle"><input type="checkbox" id="prefDark"><span class="gr-toggle-slider"></span></label>' +
                            '</div>' +
                            '<div class="gr-setting-row">' +
                                '<div class="gr-setting-info"><strong>حالت کنتراست بالا</strong><span>رنگ‌های آبی و نارنجی با تفکیک بصری قوی‌تر</span></div>' +
                                '<label class="gr-toggle"><input type="checkbox" id="prefContrast"><span class="gr-toggle-slider"></span></label>' +
                            '</div>' +
                            '<div class="gr-setting-row">' +
                                '<div class="gr-setting-info"><strong>جلوه‌های صوتی بازی</strong><span>پخش صدای ملایم هنگام زدن کلیدها و پیروزی</span></div>' +
                                '<label class="gr-toggle"><input type="checkbox" id="prefSound"><span class="gr-toggle-slider"></span></label>' +
                            '</div>' +
                            '<div class="gr-setting-row">' +
                                '<div class="gr-setting-info"><strong>نمایش زمان‌سنج (تایمر)</strong><span>ثبت رکورد سرعت در بازی‌های زمان‌دار</span></div>' +
                                '<label class="gr-toggle"><input type="checkbox" id="prefTimer"><span class="gr-toggle-slider"></span></label>' +
                            '</div>' +
                            '<div class="gr-setting-row">' +
                                '<div class="gr-setting-info"><strong>پاکسازی آمار ذخیره شده</strong><span>شروع مجدد امتیازات روزانه و رکوردها از صفر</span></div>' +
                                '<button type="button" class="gr-btn" onclick="GRGames.resetStats()">بازنشانی آمار</button>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +

                    /* مودال آمار و امتیازات روزانه */
                    '<div class="gr-modal-backdrop" id="modal-stats">' +
                        '<div class="gr-modal">' +
                            '<div class="gr-modal-head">' +
                                '<div class="gr-modal-title"><span>📊</span><span>آمار و جمع امتیازات روزانه</span></div>' +
                                '<button type="button" class="gr-modal-close" onclick="GRGames.closeModals()">×</button>' +
                            '</div>' +
                            '<div id="grStatsBody"></div>' +
                        '</div>' +
                    '</div>' +

                    /* مودال اشتراک ویژه و توضیحات کامل امکانات */
                    '<div class="gr-modal-backdrop" id="modal-sub">' +
                        '<div class="gr-modal wide">' +
                            '<div class="gr-modal-head">' +
                                '<div class="gr-modal-title"><span>👑</span><span>اشتراک ویژه بازی‌های اختصاصی گُـلـهاےِ رَنگـارَنـگـــ</span></div>' +
                                '<button type="button" class="gr-modal-close" onclick="GRGames.closeModals()">×</button>' +
                            '</div>' +
                            '<div id="grSubBody"></div>' +
                        '</div>' +
                    '</div>';

                modalHost.querySelectorAll('.gr-modal-backdrop').forEach(function (bg) {
                    bg.addEventListener('click', function (e) {
                        if (e.target === bg) GRGames.closeModals();
                    });
                });

                /* اتصال نکات لامپ */
                var tipsBody = document.getElementById('grTipsBody');
                if (tipsBody && cfg.tips) {
                    tipsBody.innerHTML = cfg.tips.map(function (t) {
                        return '<div class="gr-tip-card"><strong>' + t.title + '</strong><p>' + t.text + '</p></div>';
                    }).join('');
                }

                /* اتصال اشتراک */
                var subBody = document.getElementById('grSubBody');
                if (subBody) {
                    subBody.innerHTML = buildSubscriptionMarkup(cfg);
                    bindCodeBoxes(subBody, function () {
                        GRGames.closeModals();
                        GRGames.enterGame();
                    });
                }

                /* اتصال تنظیمات */
                var prefs = getPrefs();
                var elD = document.getElementById('prefDark');
                var elC = document.getElementById('prefContrast');
                var elS = document.getElementById('prefSound');
                var elT = document.getElementById('prefTimer');
                elD.checked = prefs.dark; elC.checked = prefs.highContrast;
                elS.checked = prefs.sound; elT.checked = prefs.timer;
                [elD, elC, elS, elT].forEach(function (inp) {
                    inp.addEventListener('change', function () {
                        savePrefs({
                            dark: elD.checked,
                            highContrast: elC.checked,
                            sound: elS.checked,
                            timer: elT.checked
                        });
                        applyPrefs();
                        playTone('tap');
                    });
                });
            }

            /* ۳. پر کردن صفحه قفل برای بازی‌های اشتراکی */
            var pwHost = document.getElementById('grPaywallBody');
            if (pwHost) {
                pwHost.innerHTML = buildSubscriptionMarkup(cfg);
                bindCodeBoxes(pwHost, function () {
                    GRGames.enterGame();
                });
            }

            updateScoreDisplays();

            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') {
                    GRGames.closeModals();
                    GRGames.toggleDrawer(false);
                }
            });
        },

        toggleDrawer: function (force) {
            var d = document.getElementById('grDrawer');
            var b = document.getElementById('grDrawerBg');
            if (!d || !b) return;
            var open = typeof force === 'boolean' ? force : !d.classList.contains('open');
            d.classList.toggle('open', open);
            b.classList.toggle('open', open);
        },

        closeModals: function () {
            document.querySelectorAll('.gr-modal-backdrop.open').forEach(function (m) {
                m.classList.remove('open');
            });
        },

        openModal: function (name) {
            this.closeModals();
            if (name === 'stats') this.renderStatsModal();
            var m = document.getElementById('modal-' + name);
            if (m) m.classList.add('open');
            playTone('tap');
        },

        tutStep: 0,
        openTutorial: function (stepIdx) {
            this.tutStep = stepIdx || 0;
            this.renderTutorial();
            this.openModal('tutorial');
        },
        renderTutorial: function () {
            var steps = (this.config && this.config.tutorial) || [];
            if (!steps.length) return;
            var s = steps[this.tutStep];
            document.getElementById('grTutBody').innerHTML = s.html;
            document.getElementById('grTutStepLabel').textContent = 'مرحله ' + toFaNum(this.tutStep + 1) + ' از ' + toFaNum(steps.length);
            document.getElementById('grTutPrev').style.visibility = this.tutStep === 0 ? 'hidden' : 'visible';
            document.getElementById('grTutNext').textContent = this.tutStep === steps.length - 1 ? 'متوجه شدم، بزن بریم!' : 'مرحله بعد ←';
            document.getElementById('grTutDots').innerHTML = steps.map(function (_, i) {
                return '<span class="gr-tut-dot' + (i === GRGames.tutStep ? ' active' : '') + '"></span>';
            }).join('');
        },
        stepTut: function (dir) {
            var steps = (this.config && this.config.tutorial) || [];
            if (this.tutStep + dir >= steps.length) {
                this.closeModals();
                return;
            }
            this.tutStep = Math.max(0, this.tutStep + dir);
            this.renderTutorial();
            playTone('tap');
        },

        renderStatsModal: function () {
            var st = getStats();
            var winRate = st.played ? Math.round((st.wins / st.played) * 100) : 0;
            var badges = [
                { emoji: '🌱', name: 'نخستین پیروزی', earned: st.wins >= 1 },
                { emoji: '🔥', name: '۳ برد پیاپی', earned: st.maxStreak >= 3 },
                { emoji: '⭐', name: '۱۰۰ امتیاز روزانه', earned: st.dailyScore >= 100 },
                { emoji: '🧠', name: '۵۰۰ امتیاز کل', earned: st.totalScore >= 500 },
                { emoji: '🏆', name: 'استاد معماها', earned: st.wins >= 10 },
                { emoji: '👑', name: 'عضو اشتراک ویژه', earned: isVipUnlocked() }
            ];
            var body = document.getElementById('grStatsBody');
            body.innerHTML = '' +
                '<div class="gr-stats-grid">' +
                    '<div class="gr-stat-card"><div class="gr-stat-num">' + toFaNum(st.dailyScore) + '</div><div class="gr-stat-lbl">امتیاز امروز</div></div>' +
                    '<div class="gr-stat-card"><div class="gr-stat-num">' + toFaNum(st.totalScore) + '</div><div class="gr-stat-lbl">مجموع کل امتیاز</div></div>' +
                    '<div class="gr-stat-card"><div class="gr-stat-num">' + toFaNum(winRate) + '٪</div><div class="gr-stat-lbl">درصد پیروزی</div></div>' +
                    '<div class="gr-stat-card"><div class="gr-stat-num">' + toFaNum(st.streak) + '</div><div class="gr-stat-lbl">رکورد برد پیاپی</div></div>' +
                '</div>' +
                '<div style="font-size:14px; font-weight:900; margin-bottom:6px;">نشان‌های افتخار تالار بازی‌ها:</div>' +
                '<div class="gr-badges-grid">' +
                    badges.map(function (b) {
                        return '<div class="gr-badge-item' + (b.earned ? ' earned' : '') + '"><span class="gr-badge-emoji">' + b.emoji + '</span><div class="gr-badge-name">' + b.name + '</div></div>';
                    }).join('') +
                '</div>';
        },

        resetStats: function () {
            try { localStorage.removeItem('gr_game_stats'); } catch (e) {}
            updateScoreDisplays();
            this.closeModals();
            playTone('tap');
        },

        enterGame: function () {
            var splash = document.getElementById('grSplashScreen');
            var paywall = document.getElementById('grPaywallScreen');
            var work = document.getElementById('grGameWorkspace');
            playTone('tap');

            if (this.config && this.config.premium && !isVipUnlocked()) {
                if (splash) splash.style.display = 'none';
                if (work) work.style.display = 'none';
                if (paywall) paywall.style.display = 'block';
                return;
            }

            if (splash) splash.style.display = 'none';
            if (paywall) paywall.style.display = 'none';
            if (work) work.style.display = 'block';

            /* نمایش خودکار آموزش ۲ مرحله‌ای در اولین ورود به هر بازی */
            var seenKey = 'gr_tut_seen_' + this.config.id;
            try {
                if (!localStorage.getItem(seenKey)) {
                    localStorage.setItem(seenKey, '1');
                    this.openTutorial(0);
                }
            } catch (e) {}

            if (this.config && typeof this.config.onEnter === 'function') {
                this.config.onEnter();
            }
        }
    };
})();
