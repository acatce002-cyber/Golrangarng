/* ==========================================================================
   سیستم مدیریت مرکزی تبلیغات گُـلـهاےِ رَنگـارَنـگـــ
   ۴ جایگاه متحرک، مستقل و مجله‌ای (T-Mobile، CAVA، Verizon، Sky)
   --------------------------------------------------------------------------
   راهنمای سریع ویرایش:
   - برای خاموش کردن هر تبلیغ: active را برابر false قرار دهید.
   - برای تغییر فاصله تبلیغات داخل خبرها: عدد articleParagraphInterval را عوض کنید
     (۳ یعنی بعد از هر ۳ پاراگراف؛ برای خاموش کردن تزریق خودکار: autoArticleAds: false).
   - برای گذاشتن عکس خودتان به جای گرافیک متحرک داخلی: مسیر عکس را در فیلد image
     بنویسید (مثلاً 'products/ad1.jpg').
   ========================================================================== */

window.GR_ADS_LOADED = true;

(function () {
    'use strict';

    var basePrefix = '';
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
        var src = scripts[i].getAttribute('src') || '';
        if (src.indexOf('ads.js') !== -1) {
            basePrefix = src.replace(/ads\.js(\?.*)?$/i, '');
            break;
        }
    }

    var GR_ADS_SETTINGS = {
        autoArticleAds: true,       // تزریق خودکار تبلیغات در تمام صفحه‌های خبر
        articleParagraphInterval: 3 // نمایش یک تبلیغ بعد از هر ۳ پاراگراف تا انتهای خبر
    };

    var GR_ADS_CONFIG = {
        slot1: {
            active: true,
            style: 'nyt-tmobile',
            label: 'آگهی تبلیغاتی',
            brand: 'T-Mobile',
            headline1: 'پوشش بی‌مرز. سرعت 5G.',
            headline2: 'همیشه متصل، هر جا که هستید.',
            ctaText: 'بازدید از سایت',
            url: 'https://www.t-mobile.com/',
            image: ''
        },

        slot2: {
            active: true,
            style: 'nyt-cava',
            label: 'آگهی تبلیغاتی',
            brand: 'CAVA',
            headline1: 'طعم زنده مدیترانه.',
            headline2: 'کاسه‌های تازه، رنگارنگ و دست‌ساز.',
            ctaText: 'بازدید از سایت',
            url: 'https://cava.com/',
            image: ''
        },

        slot3: {
            active: true,
            style: 'nyt-verizon',
            label: 'آگهی تبلیغاتی',
            brand: 'Verizon',
            headline1: 'کیفیت بهتر، اهمیت دارد.',
            headline2: 'سرعت و پایداری در لحظه‌های سرنوشت‌ساز',
            badge: 'نسل پنجم 5G Ultra',
            ctaText: 'بازدید از سایت',
            url: 'https://www.verizon.com/',
            image: ''
        },

        slot4: {
            active: true,
            style: 'nyt-sky',
            label: 'آگهی تبلیغاتی',
            brand: 'Sky',
            headline1: 'به‌سادگی شگفت‌انگیز.',
            headline2: 'فیلم، سریال و تمام ورزش‌های زنده.',
            priceNum: '۳۵',
            priceUnit: 'یورو ماهانه',
            priceNote: 'تعهد ۱۲ ماهه • ویژه زمستان و سال نو',
            ctaText: 'همین حالا فعال کنید',
            url: 'https://www.sky.at/',
            image: ''
        }
    };

    var PAUSE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>';
    var PLAY_SVG  = '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="8,5 19,12 8,19"/></svg>';
    var instanceCounter = 0;

    function injectStyles() {
        if (document.getElementById('gr-nyt-ads-css')) return;
        var st = document.createElement('style');
        st.id = 'gr-nyt-ads-css';
        st.textContent = [
            /* بهینه‌سازی ابعاد فول دسکتاپ برای تمام صفحه‌های خبر */
            '@media (min-width: 1024px) {',
            '  .nyt-header-inner, .nyt-double-rule, .footer-inner, .editorial-discovery-wrap, .article-container {',
            '    max-width: 100% !important;',
            '    padding-left: 34px !important;',
            '    padding-right: 34px !important;',
            '  }',
            '  .article-figure img, .article-inline-figure img {',
            '    max-height: 640px;',
            '  }',
            '}',

            /* ظرف عمومی هر جایگاه تبلیغ */
            '.gr-ad-band {',
            '  width: 100%;',
            '  margin: 26px auto;',
            '  padding: 12px 14px 18px 14px;',
            '  background-color: #f8f8f8;',
            '  border-top: 1px solid #e4e4e4;',
            '  border-bottom: 1px solid #e4e4e4;',
            '  text-align: center;',
            '  box-sizing: border-box;',
            '  font-family: "Vazirmatn", "IRANSans", Tahoma, Arial, sans-serif;',
            '}',
            '.gr-ad-band *, .gr-ad-band *::before, .gr-ad-band *::after {',
            '  box-sizing: border-box;',
            '}',
            '.gr-ad-top-caption {',
            '  display: block;',
            '  font-size: 10.5px;',
            '  font-weight: 700;',
            '  color: #767676;',
            '  letter-spacing: 0.45px;',
            '  margin-bottom: 11px;',
            '  text-align: center;',
            '}',

            /* بوم مربعی موبایل و عریض دسکتاپ (T-Mobile و CAVA) */
            '.gr-nyt-square {',
            '  position: relative;',
            '  display: flex;',
            '  flex-direction: column;',
            '  align-items: center;',
            '  justify-content: space-between;',
            '  max-width: 420px;',
            '  width: 100%;',
            '  min-height: 392px;',
            '  margin: 0 auto;',
            '  padding: 24px 22px 18px 22px;',
            '  text-decoration: none;',
            '  overflow: hidden;',
            '  border: 1px solid rgba(0, 0, 0, 0.08);',
            '  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.055);',
            '  transition: transform 0.28s ease, box-shadow 0.28s ease;',
            '}',
            '.gr-nyt-square:hover {',
            '  transform: translateY(-2px);',
            '  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.1);',
            '}',
            '.gr-sq-copy-col {',
            '  width: 100%;',
            '  display: flex;',
            '  flex-direction: column;',
            '  align-items: center;',
            '  text-align: center;',
            '}',
            '.gr-sq-desktop-actions {',
            '  display: none;',
            '}',

            /* برند بالای کارت */
            '.gr-brand-lockup {',
            '  display: inline-flex;',
            '  align-items: center;',
            '  justify-content: center;',
            '  gap: 7px;',
            '  margin-bottom: 10px;',
            '  direction: ltr;',
            '}',
            '.gr-tm-word {',
            '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;',
            '  font-size: 25px;',
            '  font-weight: 900;',
            '  letter-spacing: -0.6px;',
            '  color: #e20074;',
            '  line-height: 1;',
            '}',
            '.gr-tm-sq {',
            '  width: 7px;',
            '  height: 7px;',
            '  background-color: #e20074;',
            '  display: inline-block;',
            '  animation: grTmBlink 2.6s ease-in-out infinite;',
            '}',
            '.gr-tm-sq.d2 { animation-delay: 0.45s; }',
            '@keyframes grTmBlink {',
            '  0%, 100% { transform: scale(1); opacity: 1; }',
            '  50% { transform: scale(1.38); opacity: 0.45; }',
            '}',

            '.gr-cava-word {',
            '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;',
            '  font-size: 26px;',
            '  font-weight: 900;',
            '  letter-spacing: 5.5px;',
            '  color: #1f1b16;',
            '  line-height: 1;',
            '  padding-left: 5px;',
            '}',
            '.gr-cava-bar {',
            '  display: block;',
            '  width: 34px;',
            '  height: 3px;',
            '  border-radius: 2px;',
            '  background-color: #c85a32;',
            '  margin: 6px auto 8px auto;',
            '}',

            /* تیتر دوخطی خوانا و مجله‌ای */
            '.gr-sq-headline {',
            '  font-family: "Vazirmatn", "IRANSans", Georgia, serif;',
            '  font-size: 22px;',
            '  font-weight: 900;',
            '  line-height: 1.48;',
            '  color: #121212;',
            '  margin: 0 auto 10px auto;',
            '  max-width: 380px;',
            '}',
            '.gr-sq-subline {',
            '  display: block;',
            '  font-size: 16.5px;',
            '  font-weight: 700;',
            '  margin-top: 3px;',
            '  opacity: 0.88;',
            '}',

            /* صحنه میانی انیمیشنی */
            '.gr-sq-stage {',
            '  position: relative;',
            '  width: 100%;',
            '  flex: 1;',
            '  min-height: 170px;',
            '  display: flex;',
            '  align-items: center;',
            '  justify-content: center;',
            '  margin: 4px 0 12px 0;',
            '}',
            '.gr-sq-stage svg {',
            '  width: 100%;',
            '  max-width: 300px;',
            '  height: auto;',
            '  display: block;',
            '  overflow: visible;',
            '}',
            '.gr-custom-img {',
            '  max-width: 100%;',
            '  max-height: 180px;',
            '  object-fit: contain;',
            '  border-radius: 6px;',
            '  display: block;',
            '}',

            /* ردیف پایین بوم */
            '.gr-sq-footer {',
            '  width: 100%;',
            '  display: flex;',
            '  align-items: center;',
            '  justify-content: space-between;',
            '  gap: 12px;',
            '  margin-top: 4px;',
            '}',
            '.gr-cta-solid {',
            '  position: relative;',
            '  overflow: hidden;',
            '  display: inline-flex;',
            '  align-items: center;',
            '  justify-content: center;',
            '  gap: 7px;',
            '  padding: 10px 22px;',
            '  border-radius: 4px;',
            '  background-color: #121212;',
            '  color: #ffffff;',
            '  font-size: 13px;',
            '  font-weight: 800;',
            '  white-space: nowrap;',
            '  transition: background-color 0.22s ease, transform 0.22s ease;',
            '}',
            '.gr-cta-solid::after {',
            '  content: "";',
            '  position: absolute;',
            '  top: 0;',
            '  bottom: 0;',
            '  left: -75%;',
            '  width: 48%;',
            '  background: linear-gradient(110deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.32) 50%, rgba(255,255,255,0) 100%);',
            '  transform: skewX(-20deg);',
            '  animation: grSheenPass 4.2s ease-in-out infinite;',
            '}',
            '@keyframes grSheenPass {',
            '  0%, 62% { left: -75%; }',
            '  100% { left: 145%; }',
            '}',
            '.gr-pause-circle {',
            '  width: 34px;',
            '  height: 34px;',
            '  border-radius: 50%;',
            '  border: 2px solid #ffffff;',
            '  background-color: rgba(40, 40, 46, 0.65);',
            '  color: #ffffff;',
            '  display: inline-flex;',
            '  align-items: center;',
            '  justify-content: center;',
            '  cursor: pointer;',
            '  padding: 0;',
            '  flex-shrink: 0;',
            '  transition: background-color 0.2s ease, transform 0.2s ease;',
            '}',
            '.gr-pause-circle:hover {',
            '  background-color: #121212;',
            '  transform: scale(1.06);',
            '}',
            '.gr-pause-circle svg {',
            '  width: 14px;',
            '  height: 14px;',
            '  fill: #ffffff;',
            '  display: block;',
            '}',

            /* تم اختصاصی T-Mobile */
            '.gr-theme-tmobile {',
            '  background: linear-gradient(162deg, #fdf3f8 0%, #f1e3ec 100%);',
            '  color: #121212;',
            '}',
            '.gr-theme-tmobile:hover .gr-cta-solid { background-color: #e20074; }',

            /* تم اختصاصی CAVA */
            '.gr-theme-cava {',
            '  background: linear-gradient(162deg, #fbf6ec 0%, #efe4d1 100%);',
            '  color: #1c1917;',
            '}',
            '.gr-theme-cava:hover .gr-cta-solid { background-color: #c85a32; }',

            /* انیمیشن‌های SVG */
            '.gr-bob-a { animation: grBobA 4.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }',
            '.gr-bob-b { animation: grBobB 4.8s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }',
            '.gr-bob-c { animation: grBobC 5.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }',
            '.gr-wave-r1 { animation: grWavePulse 2.8s ease-out infinite; transform-box: fill-box; transform-origin: center; }',
            '.gr-wave-r2 { animation: grWavePulse 2.8s ease-out 0.9s infinite; transform-box: fill-box; transform-origin: center; }',
            '.gr-wave-r3 { animation: grWavePulse 2.8s ease-out 1.8s infinite; transform-box: fill-box; transform-origin: center; }',
            '.gr-dot-1 { animation: grDotSeq 1.6s ease-in-out infinite; }',
            '.gr-dot-2 { animation: grDotSeq 1.6s ease-in-out 0.25s infinite; }',
            '.gr-dot-3 { animation: grDotSeq 1.6s ease-in-out 0.5s infinite; }',
            '.gr-bowl-sway { animation: grBowlSway 6.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }',
            '.gr-steam-up { animation: grSteamUp 3.6s ease-in-out infinite; }',
            '.gr-steam-up.s2 { animation-delay: 1.1s; }',
            '.gr-sky-spin { animation: grSkySpin 18s linear infinite; transform-box: fill-box; transform-origin: center; }',
            '.gr-sky-twinkle { animation: grSkyTwinkle 2.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }',
            '.gr-sky-twinkle.d2 { animation-delay: 0.8s; }',
            '.gr-sky-twinkle.d3 { animation-delay: 1.6s; }',

            '@keyframes grBobA { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }',
            '@keyframes grBobB { 0%,100% { transform: translateY(0); } 50% { transform: translateY(5px); } }',
            '@keyframes grBobC { 0%,100% { transform: translate(0, 0); } 50% { transform: translate(3px, -5px); } }',
            '@keyframes grWavePulse { 0% { transform: scale(0.75); opacity: 0.72; } 100% { transform: scale(1.42); opacity: 0; } }',
            '@keyframes grDotSeq { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }',
            '@keyframes grBowlSway { 0%, 100% { transform: rotate(-2deg) scale(1); } 50% { transform: rotate(2.4deg) scale(1.018); } }',
            '@keyframes grSteamUp { 0% { transform: translateY(5px); opacity: 0; } 45% { opacity: 0.75; } 100% { transform: translateY(-10px); opacity: 0; } }',
            '@keyframes grSkySpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }',
            '@keyframes grSkyTwinkle { 0%, 100% { opacity: 0.35; transform: scale(0.85); } 50% { opacity: 1; transform: scale(1.22); } }',

            /* جایگاه ۳: Verizon — الگوی سینمایی تیره */
            '.gr-vz-frame {',
            '  display: block;',
            '  max-width: 440px;',
            '  width: 100%;',
            '  margin: 0 auto;',
            '  background-color: #161920;',
            '  border: 1px solid #d4d4d4;',
            '  overflow: hidden;',
            '  text-decoration: none;',
            '  color: #ffffff;',
            '  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.11);',
            '  transition: transform 0.28s ease, box-shadow 0.28s ease;',
            '}',
            '.gr-vz-frame:hover {',
            '  transform: translateY(-2px);',
            '  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.18);',
            '}',
            '.gr-vz-stage {',
            '  position: relative;',
            '  width: 100%;',
            '  aspect-ratio: 16 / 10;',
            '  background: radial-gradient(circle at 25% 20%, #26161b 0%, #101319 56%, #090b0f 100%);',
            '  overflow: hidden;',
            '  display: flex;',
            '  align-items: center;',
            '  justify-content: center;',
            '}',
            '.gr-vz-stage svg { width: 100%; height: 100%; display: block; }',
            '.gr-vz-stage img { width: 100%; height: 100%; object-fit: cover; display: block; }',
            '.gr-vz-glint {',
            '  position: absolute;',
            '  top: -15%; bottom: -15%; left: -45%; width: 34%;',
            '  background: linear-gradient(108deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0) 100%);',
            '  transform: skewX(-22deg);',
            '  animation: grVzGlint 5.4s ease-in-out infinite;',
            '  pointer-events: none;',
            '}',
            '@keyframes grVzGlint { 0%, 45% { left: -45%; } 100% { left: 135%; } }',
            '.gr-vz-beam { stroke-dasharray: 220; stroke-dashoffset: 220; animation: grBeamRun 3.8s linear infinite; }',
            '.gr-vz-beam.b2 { animation-delay: 1.2s; }',
            '.gr-vz-beam.b3 { animation-delay: 2.4s; }',
            '@keyframes grBeamRun { 0% { stroke-dashoffset: 440; opacity: 0.2; } 50% { opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0.2; } }',
            '.gr-vz-badge-pill {',
            '  position: absolute; top: 12px; right: 12px;',
            '  background: rgba(255, 255, 255, 0.1);',
            '  backdrop-filter: blur(4px);',
            '  border: 1px solid rgba(255, 255, 255, 0.22);',
            '  color: #f4f4f6; font-size: 10.5px; font-weight: 800;',
            '  padding: 4px 10px; border-radius: 20px;',
            '  display: inline-flex; align-items: center; gap: 6px;',
            '}',
            '.gr-vz-live-dot {',
            '  width: 6px; height: 6px; border-radius: 50%; background-color: #ff4500;',
            '  animation: grTmBlink 1.8s ease-in-out infinite;',
            '}',
            '.gr-vz-bar {',
            '  border-top: 3px solid #ee0000;',
            '  background-color: #191d24;',
            '  padding: 15px 16px;',
            '  display: flex;',
            '  align-items: center;',
            '  justify-content: space-between;',
            '  gap: 12px;',
            '  text-align: right;',
            '}',
            '.gr-vz-id-wrap { display: flex; align-items: center; gap: 11px; min-width: 0; flex: 1; }',
            '.gr-vz-emblem {',
            '  width: 44px; height: 44px; border-radius: 50%;',
            '  border: 1.5px solid rgba(255, 255, 255, 0.72);',
            '  background: #0f1116;',
            '  display: flex; align-items: center; justify-content: center; flex-shrink: 0;',
            '}',
            '.gr-vz-title { font-size: 16.5px; font-weight: 900; color: #ffffff; line-height: 1.4; margin-bottom: 2px; }',
            '.gr-vz-sub { font-size: 11.5px; color: #c2c8d4; line-height: 1.55; }',
            '.gr-vz-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }',
            '.gr-vz-cta {',
            '  padding: 8px 15px; border-radius: 4px; background-color: #ffffff; color: #121212;',
            '  font-size: 12px; font-weight: 900; white-space: nowrap;',
            '  transition: background-color 0.2s ease, color 0.2s ease;',
            '}',
            '.gr-vz-frame:hover .gr-vz-cta { background-color: #ee0000; color: #ffffff; }',

            /* ========================================================== */
            /* جایگاه ۴: Sky — گرادیانت رنگارنگ پرانرژی (الهام از ۲۳۹۰۱) */
            /* ========================================================== */
            '.gr-sky-frame {',
            '  position: relative;',
            '  display: flex;',
            '  flex-direction: column;',
            '  align-items: center;',
            '  justify-content: space-between;',
            '  max-width: 440px;',
            '  width: 100%;',
            '  min-height: 360px;',
            '  margin: 0 auto;',
            '  padding: 26px 24px 20px 24px;',
            '  text-decoration: none;',
            '  color: #ffffff;',
            '  overflow: hidden;',
            '  background: linear-gradient(118deg, #ff6a00 0%, #ff0a3c 28%, #e60094 56%, #6a1bff 82%, #0057ff 100%);',
            '  background-size: 200% 200%;',
            '  animation: grSkyGrad 9s ease-in-out infinite alternate;',
            '  box-shadow: 0 10px 28px rgba(106, 27, 255, 0.22);',
            '  transition: transform 0.28s ease, box-shadow 0.28s ease;',
            '}',
            '@keyframes grSkyGrad {',
            '  0% { background-position: 0% 45%; }',
            '  100% { background-position: 100% 55%; }',
            '}',
            '.gr-sky-frame:hover {',
            '  transform: translateY(-2px);',
            '  box-shadow: 0 16px 36px rgba(230, 0, 148, 0.28);',
            '}',
            '.gr-sky-sheen {',
            '  position: absolute;',
            '  top: -20%; bottom: -20%; left: -45%; width: 32%;',
            '  background: linear-gradient(108deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0) 100%);',
            '  transform: skewX(-20deg);',
            '  animation: grVzGlint 5.6s ease-in-out infinite;',
            '  pointer-events: none;',
            '}',
            '.gr-sky-copy {',
            '  position: relative; z-index: 2;',
            '  width: 100%; text-align: center;',
            '}',
            '.gr-sky-headline {',
            '  font-size: 27px; font-weight: 900; line-height: 1.32;',
            '  color: #ffffff; margin-bottom: 6px;',
            '  text-shadow: 0 2px 12px rgba(0,0,0,0.16);',
            '}',
            '.gr-sky-sub {',
            '  font-size: 16px; font-weight: 700; color: rgba(255,255,255,0.96);',
            '  margin-bottom: 12px; line-height: 1.6;',
            '}',
            '.gr-sky-price-wrap {',
            '  display: inline-flex; align-items: baseline; justify-content: center; gap: 8px;',
            '  margin-bottom: 6px;',
            '}',
            '.gr-sky-price-big {',
            '  font-size: 56px; font-weight: 900; line-height: 1; color: #ffffff;',
            '  text-shadow: 0 4px 16px rgba(0,0,0,0.18);',
            '}',
            '.gr-sky-price-unit {',
            '  font-size: 17px; font-weight: 800; color: #fff;',
            '}',
            '.gr-sky-note {',
            '  font-size: 12.5px; font-weight: 700; color: rgba(255,255,255,0.92);',
            '  margin-bottom: 14px;',
            '}',
            '.gr-sky-visual {',
            '  position: relative; z-index: 2;',
            '  width: 100%; display: flex; align-items: center; justify-content: center;',
            '  margin: 2px 0 12px 0;',
            '}',
            '.gr-sky-visual svg { width: 100%; max-width: 175px; height: auto; display: block; overflow: visible; }',
            '.gr-sky-visual img { max-width: 100%; max-height: 160px; object-fit: contain; border-radius: 8px; }',
            '.gr-sky-footer {',
            '  position: relative; z-index: 2;',
            '  width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 12px;',
            '}',
            '.gr-sky-cta {',
            '  display: inline-flex; align-items: center; justify-content: center; gap: 7px;',
            '  padding: 10px 20px; border-radius: 6px;',
            '  border: 2px solid #ffffff;',
            '  background: rgba(255,255,255,0.14);',
            '  color: #ffffff; font-size: 13px; font-weight: 900;',
            '  white-space: nowrap;',
            '  transition: background-color 0.2s, color 0.2s;',
            '}',
            '.gr-sky-frame:hover .gr-sky-cta { background-color: #ffffff; color: #6a1bff; }',
            '.gr-sky-wordmark {',
            '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;',
            '  font-size: 36px; font-weight: 900; letter-spacing: -1.5px;',
            '  color: #ffffff; line-height: 1; direction: ltr;',
            '  text-shadow: 0 2px 10px rgba(0,0,0,0.15);',
            '}',
            '.gr-sky-desk-actions { display: none; }',

            /* ========================================================== */
            /* حالت فول‌عرض دسکتاپ (>= 860px) */
            /* ========================================================== */
            '@media (min-width: 860px) {',
            '  .gr-ad-band { padding: 14px 20px 20px 20px; margin: 28px 0; }',
            '  .gr-nyt-square {',
            '    max-width: 100%; min-height: 224px; display: grid;',
            '    grid-template-columns: 1.15fr 1fr; align-items: center;',
            '    gap: 28px; padding: 24px 40px; text-align: right;',
            '  }',
            '  .gr-sq-copy-col { align-items: flex-start; text-align: right; }',
            '  .gr-cava-bar { margin: 6px 0 10px 0; }',
            '  .gr-sq-headline { margin: 0 0 16px 0; max-width: 100%; font-size: 27px; }',
            '  .gr-sq-subline { font-size: 18px; }',
            '  .gr-sq-stage { margin: 0; min-height: 184px; }',
            '  .gr-sq-stage svg { max-width: 340px; }',
            '  .gr-sq-footer { display: none; }',
            '  .gr-sq-desktop-actions { display: flex; align-items: center; gap: 12px; }',
            '  .gr-vz-frame {',
            '    max-width: 100%; display: grid;',
            '    grid-template-columns: 1.2fr 1fr; min-height: 228px;',
            '  }',
            '  .gr-vz-stage { aspect-ratio: auto; min-height: 228px; }',
            '  .gr-vz-bar {',
            '    border-top: none; border-right: 4px solid #ee0000;',
            '    flex-direction: column; align-items: flex-start; justify-content: center;',
            '    padding: 26px 32px; gap: 18px;',
            '  }',
            '  .gr-vz-title { font-size: 23px; }',
            '  .gr-vz-sub { font-size: 14px; }',
            '  .gr-vz-cta { padding: 10px 20px; font-size: 13px; }',

            /* دسکتاپ Sky تمام‌عرض */
            '  .gr-sky-frame {',
            '    max-width: 100%; min-height: 228px; display: grid;',
            '    grid-template-columns: 1.25fr 0.75fr 0.85fr; align-items: center;',
            '    gap: 24px; padding: 24px 42px; text-align: right;',
            '  }',
            '  .gr-sky-copy { text-align: right; }',
            '  .gr-sky-headline { font-size: 32px; margin-bottom: 6px; }',
            '  .gr-sky-sub { font-size: 18px; margin-bottom: 14px; }',
            '  .gr-sky-price-wrap { justify-content: flex-start; }',
            '  .gr-sky-price-big { font-size: 64px; }',
            '  .gr-sky-note { margin-bottom: 14px; }',
            '  .gr-sky-footer { display: none; }',
            '  .gr-sky-desk-actions { display: flex; align-items: center; gap: 14px; }',
            '  .gr-sky-wordmark-col { display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 10px; position: relative; z-index: 2; }',
            '  .gr-sky-wordmark { font-size: 66px; }',
            '  .gr-sky-visual { margin: 0; }',
            '  .gr-sky-visual svg { max-width: 210px; }',
            '}',

            /* حالت توقف انیمیشن */
            '.gr-ad-paused, .gr-ad-paused * { animation-play-state: paused !important; }',
            '.gr-ad-paused *::after { animation-play-state: paused !important; }',

            /* موبایل */
            '@media (max-width: 520px) {',
            '  .gr-ad-band { padding: 11px 10px 16px 10px; margin: 22px auto; }',
            '  .gr-nyt-square { min-height: 368px; padding: 22px 16px 16px 16px; }',
            '  .gr-sq-headline { font-size: 19.5px; }',
            '  .gr-sq-subline { font-size: 15px; }',
            '  .gr-vz-bar { flex-direction: column; align-items: stretch; gap: 12px; }',
            '  .gr-vz-actions { justify-content: space-between; }',
            '  .gr-sky-headline { font-size: 24px; }',
            '  .gr-sky-price-big { font-size: 48px; }',
            '  .gr-sky-wordmark-col { display: none; }',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .gr-ad-band, .gr-ad-band *, .gr-ad-band *::after { animation: none !important; }',
            '}'
        ].join('\n');
        document.head.appendChild(st);
    }

    function tmobileSvg() {
        return '<svg viewBox="0 0 310 185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="T-Mobile 5G">' +
            '<circle class="gr-wave-r1" cx="155" cy="92" r="46" fill="none" stroke="#e20074" stroke-width="2" opacity="0.5"/>' +
            '<circle class="gr-wave-r2" cx="155" cy="92" r="46" fill="none" stroke="#e20074" stroke-width="1.6" opacity="0.4"/>' +
            '<circle class="gr-wave-r3" cx="155" cy="92" r="46" fill="none" stroke="#ff5ca8" stroke-width="1.4" opacity="0.35"/>' +
            '<g class="gr-bob-c">' +
                '<rect x="218" y="42" width="76" height="34" rx="17" fill="#ffffff" stroke="#ecd9e4" stroke-width="1.2"/>' +
                '<circle class="gr-dot-1" cx="243" cy="59" r="3.6" fill="#e20074"/>' +
                '<circle class="gr-dot-2" cx="256" cy="59" r="3.6" fill="#121212"/>' +
                '<circle class="gr-dot-3" cx="269" cy="59" r="3.6" fill="#e20074"/>' +
            '</g>' +
            '<g class="gr-bob-b">' +
                '<rect x="14" y="96" width="84" height="32" rx="16" fill="#ffffff" stroke="#ecd9e4" stroke-width="1.2"/>' +
                '<rect x="27" y="113" width="4.5" height="6" rx="1.5" fill="#e20074" class="gr-dot-1"/>' +
                '<rect x="34" y="109" width="4.5" height="10" rx="1.5" fill="#e20074" class="gr-dot-2"/>' +
                '<rect x="41" y="104" width="4.5" height="15" rx="1.5" fill="#e20074" class="gr-dot-3"/>' +
                '<text x="72" y="116" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="11.5" fill="#121212">5G UC</text>' +
            '</g>' +
            '<g class="gr-bob-a">' +
                '<circle cx="152" cy="60" r="38" fill="#16161b" stroke="#ffffff" stroke-width="4"/>' +
                '<text x="152" y="69" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-weight="900" font-size="28" fill="#ffffff">5G</text>' +
                '<rect x="128" y="34" width="7" height="7" rx="1" fill="#e20074"/>' +
                '<rect x="169" y="34" width="7" height="7" rx="1" fill="#e20074"/>' +
            '</g>' +
            '<g class="gr-bob-b">' +
                '<circle cx="122" cy="126" r="34" fill="#e20074" stroke="#ffffff" stroke-width="4"/>' +
                '<polygon points="126,105 111,128 121,128 117,147 134,122 124,122" fill="#ffffff"/>' +
            '</g>' +
            '<g class="gr-bob-c">' +
                '<circle cx="192" cy="120" r="35" fill="#d9f0ea" stroke="#ffffff" stroke-width="4"/>' +
                '<circle cx="192" cy="120" r="19" fill="none" stroke="#141418" stroke-width="2.4"/>' +
                '<ellipse cx="192" cy="120" rx="9" ry="19" fill="none" stroke="#141418" stroke-width="2"/>' +
                '<line x1="173" y1="120" x2="211" y2="120" stroke="#141418" stroke-width="2"/>' +
                '<circle cx="206" cy="105" r="4.5" fill="#e20074"/>' +
            '</g>' +
        '</svg>';
    }

    function cavaSvg() {
        return '<svg viewBox="0 0 310 185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="CAVA Mediterranean">' +
            '<path class="gr-steam-up" d="M138 28 Q133 18 140 10" fill="none" stroke="#c85a32" stroke-width="2.2" stroke-linecap="round"/>' +
            '<path class="gr-steam-up s2" d="M168 26 Q174 16 167 8" fill="none" stroke="#3f6a4e" stroke-width="2.2" stroke-linecap="round"/>' +
            '<g class="gr-bob-c">' +
                '<rect x="218" y="34" width="84" height="30" rx="15" fill="#ffffff" stroke="#e5d8c3" stroke-width="1.2"/>' +
                '<circle cx="288" cy="49" r="3.5" fill="#3f6a4e"/>' +
                '<text x="256" y="53" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-weight="800" font-size="10.5" fill="#1c1917">تازه و طبیعی</text>' +
            '</g>' +
            '<g class="gr-bob-b">' +
                '<rect x="10" y="108" width="82" height="30" rx="15" fill="#ffffff" stroke="#e5d8c3" stroke-width="1.2"/>' +
                '<circle cx="78" cy="123" r="3.5" fill="#c85a32"/>' +
                '<text x="46" y="127" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-weight="800" font-size="10.5" fill="#1c1917">مدیترانه‌ای</text>' +
            '</g>' +
            '<g class="gr-bob-a">' +
                '<circle cx="62" cy="56" r="24" fill="#fbe6a2" stroke="#ffffff" stroke-width="3.5"/>' +
                '<circle cx="62" cy="56" r="14" fill="#f3c13a" stroke="#1c1917" stroke-width="1.8"/>' +
                '<line x1="62" y1="42" x2="62" y2="70" stroke="#fff7dc" stroke-width="1.6"/>' +
                '<line x1="48" y1="56" x2="76" y2="56" stroke="#fff7dc" stroke-width="1.6"/>' +
            '</g>' +
            '<g class="gr-bob-b">' +
                '<circle cx="252" cy="128" r="25" fill="#d7e8dc" stroke="#ffffff" stroke-width="3.5"/>' +
                '<path d="M240 139 Q252 128 263 115" fill="none" stroke="#2d543c" stroke-width="2.2" stroke-linecap="round"/>' +
                '<ellipse cx="246" cy="126" rx="5.5" ry="3" transform="rotate(-35 246 126)" fill="#3f6a4e"/>' +
                '<ellipse cx="257" cy="131" rx="5.5" ry="3" transform="rotate(20 257 131)" fill="#3f6a4e"/>' +
                '<circle cx="255" cy="121" r="4" fill="#1c1917"/>' +
            '</g>' +
            '<g class="gr-bowl-sway">' +
                '<circle cx="155" cy="100" r="64" fill="#ffffff" stroke="#1c1917" stroke-width="2.4"/>' +
                '<circle cx="155" cy="100" r="55" fill="#f5ead4"/>' +
                '<path d="M155 100 L155 46 A54 54 0 0 1 207 85 Z" fill="#4f825d"/>' +
                '<circle cx="176" cy="68" r="6" fill="#2d543c"/>' +
                '<circle cx="190" cy="80" r="5" fill="#77ab82"/>' +
                '<path d="M155 100 L102 88 A54 54 0 0 1 155 46 Z" fill="#f2d59b"/>' +
                '<path d="M123 73 Q136 62 145 77" fill="none" stroke="#c85a32" stroke-width="3.5" stroke-linecap="round"/>' +
                '<path d="M155 100 L207 85 A54 54 0 0 1 162 153 Z" fill="#e8b24c"/>' +
                '<circle cx="185" cy="112" r="7.5" fill="#d94e34" stroke="#ffffff" stroke-width="1.5"/>' +
                '<circle cx="170" cy="132" r="6.5" fill="#d94e34" stroke="#ffffff" stroke-width="1.5"/>' +
                '<path d="M155 100 L162 153 A54 54 0 0 1 102 88 Z" fill="#e3cfb2"/>' +
                '<circle cx="131" cy="118" r="10.5" fill="#9a5328" stroke="#1c1917" stroke-width="1.5"/>' +
                '<circle cx="148" cy="133" r="10" fill="#b46331" stroke="#1c1917" stroke-width="1.5"/>' +
                '<circle cx="122" cy="99" r="9.5" fill="#a85a2c" stroke="#1c1917" stroke-width="1.5"/>' +
                '<circle cx="155" cy="100" r="9" fill="#ffffff" stroke="#c85a32" stroke-width="2"/>' +
                '<circle cx="155" cy="100" r="3.5" fill="#c85a32"/>' +
            '</g>' +
        '</svg>';
    }

    function verizonStageSvg(uid) {
        var fw = 'vzFlameWord_' + uid;
        var bg = 'vzBeamG_' + uid;
        var hl = 'vzHalo_' + uid;
        return '<svg viewBox="0 0 440 275" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Verizon 5G Network">' +
            '<defs>' +
                '<linearGradient id="' + fw + '" x1="0%" y1="100%" x2="55%" y2="0%">' +
                    '<stop offset="0%" stop-color="#ffd000"/>' +
                    '<stop offset="38%" stop-color="#ff6b00"/>' +
                    '<stop offset="76%" stop-color="#ee0000"/>' +
                    '<stop offset="100%" stop-color="#d40000"/>' +
                '</linearGradient>' +
                '<linearGradient id="' + bg + '" x1="0%" y1="0%" x2="100%" y2="0%">' +
                    '<stop offset="0%" stop-color="#ee0000" stop-opacity="0"/>' +
                    '<stop offset="50%" stop-color="#ff5500" stop-opacity="0.95"/>' +
                    '<stop offset="100%" stop-color="#ffd000" stop-opacity="0"/>' +
                '</linearGradient>' +
                '<radialGradient id="' + hl + '" cx="50%" cy="52%" r="48%">' +
                    '<stop offset="0%" stop-color="#ee0000" stop-opacity="0.28"/>' +
                    '<stop offset="65%" stop-color="#ff5e00" stop-opacity="0.06"/>' +
                    '<stop offset="100%" stop-color="#000000" stop-opacity="0"/>' +
                '</radialGradient>' +
            '</defs>' +
            '<rect width="440" height="275" fill="url(#' + hl + ')"/>' +
            '<path d="M-10 212 Q120 175 230 198 T450 170" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="1.2"/>' +
            '<path d="M-10 232 Q140 192 250 214 T450 186" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1.2"/>' +
            '<path class="gr-vz-beam" d="M-10 212 Q120 175 230 198 T450 170" fill="none" stroke="url(#' + bg + ')" stroke-width="2.8" stroke-linecap="round"/>' +
            '<path class="gr-vz-beam b2" d="M-10 232 Q140 192 250 214 T450 186" fill="none" stroke="url(#' + bg + ')" stroke-width="2.2" stroke-linecap="round"/>' +
            '<path class="gr-vz-beam b3" d="M-10 92 Q150 64 260 88 T450 62" fill="none" stroke="url(#' + bg + ')" stroke-width="1.8" stroke-linecap="round"/>' +
            '<text x="220" y="148" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-weight="900" font-size="74" letter-spacing="-3" fill="#ffffff">' +
                '<tspan fill="url(#' + fw + ')">v</tspan>erizon' +
            '</text>' +
            '<text x="220" y="177" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-weight="700" font-size="13.5" fill="#d0d5df">شبکه پیشرو ارتباطات و اینترنت فوق‌سریع</text>' +
        '</svg>';
    }

    function skyStageSvg() {
        return '<svg viewBox="0 0 210 175" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sky Movies Series Live Sports">' +
            '<!-- حلقه‌های درخشان چرخان پخش زنده -->' +
            '<circle class="gr-sky-spin" cx="105" cy="88" r="66" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.8" stroke-dasharray="12 10"/>' +
            '<circle cx="105" cy="88" r="52" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.35)" stroke-width="1.2"/>' +
            '<!-- ستاره‌های درخشان زمستانی -->' +
            '<path class="gr-sky-twinkle" d="M36 32 L39 40 L47 43 L39 46 L36 54 L33 46 L25 43 L33 40 Z" fill="#fff7b2"/>' +
            '<path class="gr-sky-twinkle d2" d="M174 28 L176 34 L182 36 L176 38 L174 44 L172 38 L166 36 L172 34 Z" fill="#ffffff"/>' +
            '<path class="gr-sky-twinkle d3" d="M168 128 L171 135 L178 138 L171 141 L168 148 L165 141 L158 138 L165 135 Z" fill="#ffe680"/>' +
            '<!-- نمایشگر پخش فیلم و ورزش -->' +
            '<g class="gr-bob-a">' +
                '<rect x="52" y="54" width="106" height="68" rx="12" fill="rgba(18,16,38,0.68)" stroke="#ffffff" stroke-width="2.6"/>' +
                '<polygon points="96,74 123,88 96,102" fill="#ffffff"/>' +
                '<rect x="64" y="63" width="32" height="14" rx="7" fill="#ff2d55"/>' +
                '<circle class="gr-dot-1" cx="72" cy="70" r="2.8" fill="#ffffff"/>' +
                '<text x="84" y="73.5" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-weight="900" font-size="8.2" fill="#ffffff">زنده</text>' +
            '</g>' +
            '<!-- نشان‌های شناور فیلم و ورزش -->' +
            '<g class="gr-bob-b">' +
                '<circle cx="48" cy="126" r="19" fill="#ffffff" stroke="rgba(255,255,255,0.6)" stroke-width="2"/>' +
                '<circle cx="48" cy="126" r="9.5" fill="none" stroke="#6a1bff" stroke-width="2"/>' +
                '<path d="M40 126 H56 M48 116.5 V135.5" stroke="#e60094" stroke-width="1.6"/>' +
            '</g>' +
            '<g class="gr-bob-c">' +
                '<rect x="132" y="102" width="60" height="24" rx="12" fill="#ffffff"/>' +
                '<text x="162" y="117.5" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-weight="900" font-size="9.5" fill="#d9006c">4K UHD</text>' +
            '</g>' +
        '</svg>';
    }

    function wirePause(wrapper) {
        var btns = wrapper.querySelectorAll('.gr-pause-circle');
        if (!btns.length) return;
        btns.forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                var isPaused = wrapper.classList.toggle('gr-ad-paused');
                btns.forEach(function (b) {
                    b.innerHTML = isPaused ? PLAY_SVG : PAUSE_SVG;
                    b.setAttribute('aria-label', isPaused ? 'ادامه حرکت آگهی' : 'توقف حرکت آگهی');
                });
            });
        });
    }

    function renderSlot(el) {
        var slotId = el.getAttribute('data-ad-slot');
        var ad = GR_ADS_CONFIG[slotId];
        if (!ad || !ad.active) {
            el.style.display = 'none';
            return;
        }
        var uid = ++instanceCounter;
        el.style.display = '';
        el.className = 'gr-ad-band';
        el.setAttribute('aria-label', ad.label + ' - ' + ad.brand);

        var customImgUrl = ad.image ? (/^https?:\/\//i.test(ad.image) ? ad.image : basePrefix + ad.image) : '';

        if (ad.style === 'nyt-tmobile') {
            var tmVisual = customImgUrl
                ? '<img class="gr-custom-img" src="' + customImgUrl + '" alt="T-Mobile">'
                : tmobileSvg();
            el.innerHTML =
                '<span class="gr-ad-top-caption">' + ad.label + '</span>' +
                '<a class="gr-nyt-square gr-theme-tmobile" href="' + ad.url + '" target="_blank" rel="noopener noreferrer sponsored">' +
                    '<div class="gr-sq-copy-col">' +
                        '<div class="gr-brand-lockup">' +
                            '<span class="gr-tm-sq"></span>' +
                            '<span class="gr-tm-word">T-Mobile</span>' +
                            '<span class="gr-tm-sq d2"></span>' +
                        '</div>' +
                        '<h3 class="gr-sq-headline">' +
                            '<span>' + ad.headline1 + '</span>' +
                            '<span class="gr-sq-subline">' + ad.headline2 + '</span>' +
                        '</h3>' +
                        '<div class="gr-sq-desktop-actions">' +
                            '<span class="gr-cta-solid">' + ad.ctaText + ' ←</span>' +
                            '<button type="button" class="gr-pause-circle" aria-label="توقف حرکت آگهی" title="توقف / ادامه">' + PAUSE_SVG + '</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="gr-sq-stage">' + tmVisual + '</div>' +
                    '<div class="gr-sq-footer">' +
                        '<span class="gr-cta-solid">' + ad.ctaText + ' ←</span>' +
                        '<button type="button" class="gr-pause-circle" aria-label="توقف حرکت آگهی" title="توقف / ادامه">' + PAUSE_SVG + '</button>' +
                    '</div>' +
                '</a>';
        } else if (ad.style === 'nyt-cava') {
            var cavaVisual = customImgUrl
                ? '<img class="gr-custom-img" src="' + customImgUrl + '" alt="CAVA">'
                : cavaSvg();
            el.innerHTML =
                '<span class="gr-ad-top-caption">' + ad.label + '</span>' +
                '<a class="gr-nyt-square gr-theme-cava" href="' + ad.url + '" target="_blank" rel="noopener noreferrer sponsored">' +
                    '<div class="gr-sq-copy-col">' +
                        '<div>' +
                            '<div class="gr-brand-lockup"><span class="gr-cava-word">CAVA</span></div>' +
                            '<span class="gr-cava-bar" aria-hidden="true"></span>' +
                        '</div>' +
                        '<h3 class="gr-sq-headline">' +
                            '<span>' + ad.headline1 + '</span>' +
                            '<span class="gr-sq-subline">' + ad.headline2 + '</span>' +
                        '</h3>' +
                        '<div class="gr-sq-desktop-actions">' +
                            '<span class="gr-cta-solid">' + ad.ctaText + ' ←</span>' +
                            '<button type="button" class="gr-pause-circle" aria-label="توقف حرکت آگهی" title="توقف / ادامه">' + PAUSE_SVG + '</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="gr-sq-stage">' + cavaVisual + '</div>' +
                    '<div class="gr-sq-footer">' +
                        '<span class="gr-cta-solid">' + ad.ctaText + ' ←</span>' +
                        '<button type="button" class="gr-pause-circle" aria-label="توقف حرکت آگهی" title="توقف / ادامه">' + PAUSE_SVG + '</button>' +
                    '</div>' +
                '</a>';
        } else if (ad.style === 'nyt-verizon') {
            var emId = 'vzEm_' + uid;
            var vzStage = customImgUrl
                ? '<img src="' + customImgUrl + '" alt="Verizon">'
                : verizonStageSvg(uid);
            el.innerHTML =
                '<span class="gr-ad-top-caption">' + ad.label + '</span>' +
                '<a class="gr-vz-frame" href="' + ad.url + '" target="_blank" rel="noopener noreferrer sponsored">' +
                    '<div class="gr-vz-stage">' +
                        vzStage +
                        '<span class="gr-vz-glint" aria-hidden="true"></span>' +
                        '<span class="gr-vz-badge-pill"><span class="gr-vz-live-dot"></span><span>' + ad.badge + '</span></span>' +
                    '</div>' +
                    '<div class="gr-vz-bar">' +
                        '<div class="gr-vz-id-wrap">' +
                            '<div class="gr-vz-emblem" aria-hidden="true">' +
                                '<svg viewBox="0 0 40 40" width="26" height="26"><defs><linearGradient id="' + emId + '" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#ffd000"/><stop offset="45%" stop-color="#ff6b00"/><stop offset="100%" stop-color="#ee0000"/></linearGradient></defs><text x="20" y="29" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="28" fill="url(#' + emId + ')">v</text></svg>' +
                            '</div>' +
                            '<div>' +
                                '<div class="gr-vz-title">' + ad.headline1 + '</div>' +
                                '<div class="gr-vz-sub">' + ad.headline2 + '</div>' +
                            '</div>' +
                        '</div>' +
                        '<div class="gr-vz-actions">' +
                            '<span class="gr-vz-cta">' + ad.ctaText + '</span>' +
                            '<button type="button" class="gr-pause-circle" aria-label="توقف حرکت آگهی" title="توقف / ادامه">' + PAUSE_SVG + '</button>' +
                        '</div>' +
                    '</div>' +
                '</a>';
        } else if (ad.style === 'nyt-sky') {
            var skyVisual = customImgUrl
                ? '<img src="' + customImgUrl + '" alt="Sky">'
                : skyStageSvg();
            el.innerHTML =
                '<span class="gr-ad-top-caption">' + ad.label + '</span>' +
                '<a class="gr-sky-frame" href="' + ad.url + '" target="_blank" rel="noopener noreferrer sponsored">' +
                    '<span class="gr-sky-sheen" aria-hidden="true"></span>' +
                    '<div class="gr-sky-copy">' +
                        '<div class="gr-sky-headline">' + ad.headline1 + '</div>' +
                        '<div class="gr-sky-sub">' + ad.headline2 + '</div>' +
                        '<div class="gr-sky-price-wrap">' +
                            '<span class="gr-sky-price-big">' + ad.priceNum + '</span>' +
                            '<span class="gr-sky-price-unit">' + ad.priceUnit + '</span>' +
                        '</div>' +
                        '<div class="gr-sky-note">' + ad.priceNote + '</div>' +
                        '<div class="gr-sky-desk-actions">' +
                            '<span class="gr-sky-cta">' + ad.ctaText + ' ←</span>' +
                            '<button type="button" class="gr-pause-circle" aria-label="توقف حرکت آگهی" title="توقف / ادامه">' + PAUSE_SVG + '</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="gr-sky-visual">' + skyVisual + '</div>' +
                    '<div class="gr-sky-wordmark-col">' +
                        '<span class="gr-sky-wordmark">sky</span>' +
                    '</div>' +
                    '<div class="gr-sky-footer">' +
                        '<span class="gr-sky-cta">' + ad.ctaText + ' ←</span>' +
                        '<span class="gr-sky-wordmark" style="font-size:32px;">sky</span>' +
                        '<button type="button" class="gr-pause-circle" aria-label="توقف حرکت آگهی" title="توقف / ادامه">' + PAUSE_SVG + '</button>' +
                    '</div>' +
                '</a>';
        }

        wirePause(el);
    }

    /* تزریق خودکار هر ۴ تبلیغ بعد از هر N پاراگراف تا انتهای خبر */
    function autoInjectArticleAds() {
        if (!GR_ADS_SETTINGS.autoArticleAds) return;
        var defaultInterval = Math.max(1, parseInt(GR_ADS_SETTINGS.articleParagraphInterval || 3, 10));
        var bodies = document.querySelectorAll('.article-body');
        if (!bodies.length) return;

        var activeSlots = ['slot1', 'slot2', 'slot3', 'slot4'].filter(function (k) {
            return GR_ADS_CONFIG[k] && GR_ADS_CONFIG[k].active;
        });
        if (!activeSlots.length) return;

        bodies.forEach(function (body) {
            var customAttr = parseInt(body.getAttribute('data-ad-interval') || '', 10);
            var interval = (!isNaN(customAttr) && customAttr >= 1) ? customAttr : defaultInterval;

            body.querySelectorAll('[data-ad-slot]').forEach(function (oldSlot) {
                oldSlot.parentNode.removeChild(oldSlot);
            });

            var paragraphs = Array.prototype.slice.call(body.children).filter(function (node) {
                return node.tagName === 'P' && node.textContent.trim().length > 0;
            });

            var cycle = 0;
            paragraphs.forEach(function (p, idx) {
                if ((idx + 1) % interval === 0) {
                    var slotName = activeSlots[cycle % activeSlots.length];
                    cycle++;
                    var aside = document.createElement('aside');
                    aside.setAttribute('data-ad-slot', slotName);
                    aside.className = 'ad-slot-placeholder';
                    p.insertAdjacentElement('afterend', aside);
                }
            });
        });
    }

    function boot() {
        injectStyles();
        autoInjectArticleAds();
        document.querySelectorAll('[data-ad-slot]').forEach(renderSlot);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
