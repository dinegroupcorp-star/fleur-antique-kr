/* =====================================================================
   Fleur Antique — 2026 Korea First Allocation
   main.js
   ===================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------ config */
  // Supabase project: owhoo2 (ref haoneatvwiliwueuunds) · anon(public) key
  var SUPABASE_URL = 'https://haoneatvwiliwueuunds.supabase.co';
  var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhhb25lYXR2d2lsaXd1ZXV1bmRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNjg5NjksImV4cCI6MjExMTg0NDk2OX0.pKqhfY6Sc-6uV2ARlUKTDjzzR1lUQR0wM_EtRQ3ZpcQ';
  var CONTACT_EMAIL = 'hoyoul@dinegroup.net';
  var SB_ENDPOINT = SUPABASE_URL + '/rest/v1/rpc/fleur_preorder_submit';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* -------------------------------------------------------------- header */
  var header = $('#siteHeader');
  var stickyCta = $('#stickyCta');
  var heroSection = $('.hero');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (stickyCta && heroSection) {
      var past = y > (heroSection.offsetHeight - 120);
      stickyCta.classList.toggle('is-visible', past);
      stickyCta.setAttribute('aria-hidden', past ? 'false' : 'true');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* -------------------------------------------------------------- reveal */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          ro.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { ro.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* --------------------------------------------------------- hero video */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var wideScreen = window.matchMedia('(min-width: 901px)').matches;

  function loadVideo(video, src) {
    if (!video || !src) return;
    video.src = src;
    video.load();
    var attempt = video.play();
    if (attempt && typeof attempt.then === 'function') {
      attempt.then(function () {
        video.classList.add('is-playing');
      }).catch(function () { /* autoplay blocked — poster stays */ });
    }
    video.addEventListener('playing', function () { video.classList.add('is-playing'); }, { once: true });
  }

  if (wideScreen && !reduceMotion && !saveData) {
    loadVideo($('#heroVideo'), 'assets/video/gold-loop.mp4');
    // second video is loaded when its band is close to the viewport
    var ritual = $('#pourVideo');
    if (ritual && 'IntersectionObserver' in window) {
      var vo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            loadVideo(ritual, 'assets/video/pour-loop.mp4');
            vo.disconnect();
          }
        });
      }, { rootMargin: '300px' });
      vo.observe(ritual);
    }
  }

  /* ---------------------------------------------------- cuvée preselect */
  var cuveeSelect = $('#cuvee');
  $$('[data-cuvee]').forEach(function (el) {
    el.addEventListener('click', function () {
      var v = el.getAttribute('data-cuvee');
      if (cuveeSelect && v) {
        cuveeSelect.value = v;
        cuveeSelect.classList.add('is-picked');
      }
    });
  });

  /* ---------------------------------------------------------- quantity */
  $$('.stepper__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = $('#quantity');
      if (!input) return;
      var step = parseInt(btn.getAttribute('data-step'), 10) || 0;
      var next = (parseInt(input.value, 10) || 1) + step;
      next = Math.max(1, Math.min(550, next));
      input.value = next;
      clearError(input);
    });
  });

  /* ------------------------------------------------------------- form */
  var form = $('#reserveForm');
  var success = $('#reserveSuccess');
  var errorBox = $('#formError');
  var submitBtn = $('#submitBtn');
  var submitLabel = submitBtn ? $('.btn__label', submitBtn) : null;

  function fieldOf(input) {
    return input.closest ? input.closest('.field') : null;
  }

  function clearError(input) {
    var field = fieldOf(input);
    if (!field) return;
    field.classList.remove('has-error');
    var msg = $('.field__error', field);
    if (msg) msg.remove();
  }

  function setError(input, message) {
    var field = fieldOf(input);
    if (!field) return;
    field.classList.add('has-error');
    var msg = $('.field__error', field);
    if (!msg) {
      msg = document.createElement('p');
      msg.className = 'field__error';
      field.appendChild(msg);
    }
    msg.textContent = message;
  }

  function validate(data) {
    var problems = [];

    if (!data.name_or_company) {
      setError($('#name_or_company'), '이름 또는 업장명을 입력해 주세요.');
      problems.push('name');
    }
    var digits = (data.phone || '').replace(/[^0-9]/g, '');
    if (digits.length < 9) {
      setError($('#phone'), '연락 가능한 전화번호를 입력해 주세요.');
      problems.push('phone');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email || '')) {
      setError($('#email'), '이메일 주소를 확인해 주세요.');
      problems.push('email');
    }
    if (!data.cuvee) {
      setError($('#cuvee'), '희망 큐베를 선택해 주세요.');
      problems.push('cuvee');
    }
    var qty = parseInt(data.quantity, 10);
    if (!qty || qty < 1 || qty > 550) {
      setError($('#quantity'), '수량은 1병 이상 550병 이하로 입력해 주세요.');
      problems.push('quantity');
    }
    if (!data.consent) {
      setError($('#consent'), '개인정보 수집·이용에 동의해 주세요.');
      problems.push('consent');
    }
    return problems;
  }

  function collect() {
    var typeEl = $('input[name="customer_type"]:checked');
    var qty = $('#quantity');
    return {
      customer_type: typeEl ? typeEl.value : '',
      name_or_company: ($('#name_or_company').value || '').trim(),
      phone: ($('#phone').value || '').trim(),
      email: ($('#email').value || '').trim(),
      cuvee: cuveeSelect ? cuveeSelect.value : '',
      quantity: qty ? (parseInt(qty.value, 10) || 1) : 1,
      message: ($('#message').value || '').trim(),
      consent: $('#consent').checked,
      honeypot: ($('#company_website').value || '').trim()
    };
  }

  function showFormError(html) {
    if (!errorBox) return;
    errorBox.innerHTML = html;
  }

  function fmtDate(iso) {
    try {
      var d = new Date(iso);
      return d.toLocaleString('ko-KR', {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Seoul'
      });
    } catch (e) {
      return iso || '';
    }
  }

  function renderSuccess(ref, iso, data) {
    $('#refNumber').textContent = ref || '—';
    var rows = [
      ['신청 구분', data.customer_type],
      ['이름 / 업장', data.name_or_company],
      ['연락처', data.phone],
      ['이메일', data.email],
      ['희망 큐베', data.cuvee],
      ['희망 수량', data.quantity + '병'],
      ['접수 일시', fmtDate(iso)]
    ];
    if (data.message) rows.push(['남기실 말씀', data.message]);

    var dl = $('#successSummary');
    dl.innerHTML = '';
    rows.forEach(function (row) {
      var wrap = document.createElement('div');
      var dt = document.createElement('dt');
      dt.textContent = row[0];
      var dd = document.createElement('dd');
      dd.textContent = row[1];
      wrap.appendChild(dt);
      wrap.appendChild(dd);
      dl.appendChild(wrap);
    });

    form.hidden = true;
    success.hidden = false;
    success.setAttribute('tabindex', '-1');
    success.focus({ preventScroll: true });
    var top = success.getBoundingClientRect().top + window.pageYOffset - 110;
    window.scrollTo({ top: top, behavior: 'smooth' });
  }

  function submitToSupabase(data) {
    var payload = {
      p_customer_type: data.customer_type,
      p_name_or_company: data.name_or_company,
      p_phone: data.phone,
      p_email: data.email,
      p_cuvee: data.cuvee,
      p_quantity: data.quantity,
      p_message: data.message || null
    };

    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;

    return fetch(SB_ENDPOINT, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': 'Bearer ' + SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      return res.text().then(function (text) {
        if (!res.ok) {
          var err = new Error('HTTP ' + res.status);
          err.detail = text;
          throw err;
        }
        try { return JSON.parse(text); } catch (e) { return null; }
      });
    }, function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  if (form) {
    $$('input,textarea,select', form).forEach(function (el) {
      el.addEventListener('input', function () { clearError(el); });
      el.addEventListener('change', function () { clearError(el); });
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      showFormError('');

      var data = collect();

      // silent bot trap
      if (data.honeypot) {
        renderSuccess('FA-000000-0000', new Date().toISOString(), data);
        return;
      }

      var problems = validate(data);
      if (problems.length) {
        showFormError('입력하지 않았거나 확인이 필요한 항목이 있습니다.');
        var first = form.querySelector('.has-error input, .has-error textarea, .has-error select');
        if (first) first.focus();
        return;
      }

      submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = '접수 중…';

      submitToSupabase(data).then(function (rows) {
        var row = Array.isArray(rows) ? rows[0] : rows;
        var ref = row && row.reference ? row.reference : '';
        var created = row && row.created_at ? row.created_at : new Date().toISOString();
        if (!ref) throw new Error('empty response');
        renderSuccess(ref, created, data);
      }).catch(function (err) {
        var subject = encodeURIComponent('[Fleur Antique] 사전 예약 문의 — ' + data.name_or_company);
        var body = encodeURIComponent(
          '온라인 접수가 지연되어 메일로 신청합니다.\n\n' +
          '신청 구분: ' + data.customer_type + '\n' +
          '이름/업장: ' + data.name_or_company + '\n' +
          '연락처: ' + data.phone + '\n' +
          '이메일: ' + data.email + '\n' +
          '희망 큐베: ' + data.cuvee + '\n' +
          '희망 수량: ' + data.quantity + '병\n' +
          (data.message ? '남기실 말씀: ' + data.message + '\n' : '')
        );
        showFormError(
          '접수가 완료되지 않았습니다. 잠시 후 다시 시도해 주세요.<br>' +
          '계속 문제가 있으면 <a href="mailto:' + CONTACT_EMAIL + '?subject=' + subject + '&body=' + body + '">' +
          CONTACT_EMAIL + '</a> 로 신청 내용을 보내주세요.'
        );
        submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = '사전 예약 접수하기';
      });
    });
  }

  /* ------------------------------------------------------------- success */
  var copyBtn = $('#copyRef');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = $('#refNumber').textContent || '';
      var done = function () {
        var old = copyBtn.textContent;
        copyBtn.textContent = '복사되었습니다';
        setTimeout(function () { copyBtn.textContent = old; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
  }

  var newBtn = $('#newRequest');
  if (newBtn) {
    newBtn.addEventListener('click', function () {
      success.hidden = true;
      form.hidden = false;
      form.reset();
      $('#quantity').value = 1;
      submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = '사전 예약 접수하기';
      showFormError('');
      var top = form.getBoundingClientRect().top + window.pageYOffset - 110;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  }
})();
