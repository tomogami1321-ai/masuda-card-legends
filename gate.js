// Password gate for the card game site (casual deterrent, not real security:
// GitHub Pages is static, so assets stay directly reachable by URL).
// Injected into index.html at deploy time by .github/workflows/deploy.yml,
// so game updates keep the gate. Change the password by replacing HASH with
// the SHA-256 hex digest of the new password.
(function () {
  // Embedded use (e.g. むぎの世界 spectating) is not gated.
  if (window.top !== window.self) return;
  var HASH = 'a11bb7cff1f7c8a03a49bbdf19f82f4d00369ff68b724e474111b3136578568f';
  try {
    if (localStorage.getItem('masuda_gate') === HASH) return;
  } catch (e) { /* storage unavailable: gate every visit */ }

  var hide = document.createElement('style');
  hide.textContent = 'html{visibility:hidden!important}';
  document.head.appendChild(hide);

  function sha256(text) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
      .then(function (buf) {
        return Array.from(new Uint8Array(buf))
          .map(function (b) { return b.toString(16).padStart(2, '0'); })
          .join('');
      });
  }

  function show() {
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;visibility:visible;' +
      'background:#05060d;color:#f5eeda;display:flex;flex-direction:column;' +
      'align-items:center;justify-content:center;gap:16px;font-family:sans-serif;padding:24px;box-sizing:border-box';
    box.innerHTML =
      '<div style="font-size:22px;font-weight:700;text-align:center">ますだくうじカードゲーム</div>' +
      '<div style="font-size:14px;opacity:.8;text-align:center">パスワードを入力してください</div>' +
      '<input id="masuda-gate-pw" type="password" autocomplete="current-password" ' +
      'style="font-size:18px;padding:12px 16px;border-radius:10px;border:1px solid #3c4770;' +
      'background:#171c2c;color:#f5eeda;width:min(320px,85vw);box-sizing:border-box;text-align:center">' +
      '<button id="masuda-gate-btn" style="font-size:16px;font-weight:700;padding:12px 36px;' +
      'border-radius:10px;border:none;background:#c9a227;color:#171c2c;cursor:pointer">入る</button>' +
      '<div id="masuda-gate-err" style="font-size:13px;color:#ff8a8a;min-height:18px"></div>';
    document.body.appendChild(box);
    var input = box.querySelector('#masuda-gate-pw');
    var err = box.querySelector('#masuda-gate-err');
    input.focus();
    function tryUnlock() {
      sha256(input.value.trim()).then(function (digest) {
        if (digest === HASH) {
          try { localStorage.setItem('masuda_gate', HASH); } catch (e) {}
          box.remove();
          hide.remove();
        } else {
          err.textContent = 'パスワードが違います';
          input.select();
        }
      });
    }
    box.querySelector('#masuda-gate-btn').addEventListener('click', tryUnlock);
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') tryUnlock();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', show);
  } else {
    show();
  }
})();
