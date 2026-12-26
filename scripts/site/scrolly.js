// scrolly.js — 코드 분석 조작 페이지의 스크롤 엔진. 외부 라이브러리를 쓰지 않는다.
//
// 페이지는 두 가지만 준다.
//   1. panes : 오른쪽 고정 칸의 목록. 칸마다 id · title · kind(code | cards | stack | html) · half(반폭) · pin(굴려도 맨 위에 남음) · empty
//   2. build(opt) : 실험 옵션을 받아 { base, chapters } 를 돌려준다. 화면은 모른다.
//        base     : { 칸id: 데이터 }            모든 걸음이 함께 쓰는 데이터 (코드 줄 등)
//        chapters : [{ title, goal, done, steps: [step] }]
//        step     : { title, body, src, err, focus, hl: {칸id: [키]}, dim: {칸id: [키]}, data: {칸id: 데이터}, meta: {칸id: 글} }
//        focus 는 강조할 카드의 key 다. 둘을 견주는 걸음이면 배열로 준다.
// 엔진은 두 가지를 스스로 견준다. 직전 걸음과 다른 카드 값에는 밑줄을, 실험을 켜면 글이나 호출 스택이 기본과 다른 걸음에는 「기본과 다름」을 붙인다.
// 선택: srcTag 는 근거 뒤에 붙는 태그, srcBase 는 근거를 여는 주소의 앞부분이다 (경로:줄 → srcBase + 경로 + #L줄).
// 엔진은 장 지도, 장 머리, 걸음 문단, 고정 칸을 그린다. 문장 안의 `코드` 만 <code> 로 바꾼다.
(() => {
  const h = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const md = s => h(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  const two = n => String(n).padStart(2, '0');

  // 칸 종류별 그리기. 데이터 → HTML. 상태는 걸음(s)에서 읽는다. was 는 직전 걸음의 데이터다. 첫 걸음이면 없다.
  const KINDS = {
    code(p, d, s) {
      const hl = s.hl?.[p.id] || [], dim = s.dim?.[p.id] || [];
      return '<pre><code>' + (d?.lines || []).map(l => {
        const on = l.k && hl.includes(l.k), off = l.k && dim.includes(l.k);
        return '<span class="l' + (on ? (s.err ? ' bad' : ' on') : off ? ' dim' : '') + '">' + (l.html ?? h(l.t)) + '</span>';
      }).join('') + '</code></pre>';
    },
    cards(p, d, s, was) {
      if (!d?.length) return '<div class="sy-none">' + h(p.empty || '아직 없다') + '</div>';
      const chg = (on, html) => on ? '<span class="chg">' + html + '</span>' : html;
      return '<div class="sy-cards">' + d.map(c => {
        // 새 카드는 이름에만, 있던 카드는 바뀐 태그와 줄에만 표시한다.
        const old = c.key && was?.find(x => x.key === c.key), fresh = c.key && was && !old;
        const newTag = t => old && !(old.tags || []).includes(t);
        const newRow = r => old && !(old.rows || []).some(x => x[0] === r[0] && x[1] === r[1]);
        return '<div class="sy-card' + (c.key && [].concat(s.focus).includes(c.key) ? (s.err ? ' bad' : ' cur') : '') + (c.ghost ? ' ghost' : '') + '">' +
        '<div class="ch"><b>' + chg(fresh, h(c.title)) + '</b>' + (c.tags || []).map(t => '<span class="tag">' + chg(newTag(t), h(t)) + '</span>').join('') + '</div>' +
        (c.rows || []).map(r => '<div class="r"><i>' + h(r[0]) + '</i> ' + chg(newRow(r), h(r[1])) + '</div>').join('') + '</div>';
      }).join('') + '</div>';
    },
    stack(p, d) {
      if (!d?.length) return '<div class="sy-none">' + h(p.empty || '비어 있다') + '</div>';
      return '<div class="sy-stack">' + d.map((f, n) => n === d.length - 1 ? '<b>' + h(f) + '</b>' : h(f)).join(' <span>›</span> ') + '</div>';
    },
    html(p, d) { return d || ''; },
  };

  function mount(root, cfg) {
    const opts = cfg.options || [];
    const opt = Object.fromEntries(opts.map(o => [o.key, false]));
    const tag = cfg.srcTag ? ' ' + cfg.srcTag : '';
    let R, flat, cur = -1, io;
    // 걸음의 지문: 글과 호출 스택. 객체 번호(@1)는 만드는 순서에 따라 바뀌므로 뺀다.
    const stacks = cfg.panes.filter(p => p.kind === 'stack').map(p => p.id);
    const sig = s => [s.title, s.body, ...stacks.map(id => (s.data?.[id] || []).join('>'))].join('|').replace(/@\d+/g, '');
    const srcHtml = src => {
      if (!src) return '';
      const text = h((typeof src === 'string' ? src : src.label + ' — ' + src.path) + tag);
      const at = /^(\S+):(\d+)$/.exec(src.path || '');
      return '<span class="src">' + (cfg.srcBase && at
        ? '<a href="' + h(cfg.srcBase + at[1] + '#L' + at[2]) + '" target="_blank" rel="noopener">' + text + '</a>' : text) + '</span>';
    };

    const paneHtml = p =>
      '<div class="sy-pane' + (p.half ? ' half' : '') + (p.kind === 'code' ? ' code' : '') + '" data-p="' + h(p.id) + '"><div class="pt"><span>' + h(p.title) + '</span><span class="m"></span></div><div class="pb"></div></div>';

    root.classList.add('sy');
    root.innerHTML =
      '<div class="sy-bar">' +
        (opts.length ? '<div class="sy-opts" role="group" aria-label="실험"><span class="lb">실험</span>' +
          opts.map(o => '<label><input type="checkbox" data-k="' + h(o.key) + '"> ' + md(o.label) + '</label>').join('') + '</div>' : '') +
        '<nav class="sy-map" aria-label="장 지도"></nav>' +
      '</div>' +
      '<div class="sy-grid"><div class="sy-flow"></div>' +
      '<aside class="sy-stage"><div class="sy-pin"><div class="sy-sh" aria-live="polite"><span class="sy-where"></span><span class="sy-n"></span></div>' + cfg.panes.filter(p => p.pin).map(paneHtml).join('') + '</div>' +
      '<div class="sy-panes">' + cfg.panes.filter(p => !p.pin).map(paneHtml).join('') +
      '</div></aside></div>';
    const $ = sel => root.querySelector(sel);
    // 고정 막대 높이는 실험 수와 화면 폭에 따라 바뀐다. 재서 CSS 에 넘긴다.
    new ResizeObserver(() => root.style.setProperty('--sy-bar', $('.sy-bar').offsetHeight + 'px')).observe($('.sy-bar'));

    function layout() {
      R = cfg.build({ ...opt });
      flat = [];
      R.chapters.forEach((c, ci) => c.steps.forEach((s, si) => flat.push({ ...s, ci, si })));
      cur = -1;
      // 실험을 켰으면 글이나 호출 스택이 기본 흐름과 다른 걸음을 찾는다.
      const plain = Object.values(opt).some(Boolean) &&
        new Set(cfg.build(Object.fromEntries(opts.map(o => [o.key, false]))).chapters.flatMap(c => c.steps.map(sig)));
      const differs = s => plain && !plain.has(sig(s));

      // 장 지도: 칸 폭 = 걸음 수. 누르면 그 장의 머리로 간다.
      $('.sy-map').innerHTML = R.chapters.map((c, ci) =>
        '<a href="#" data-ci="' + ci + '" title="' + h(two(ci + 1) + ' ' + c.title.replace(/`/g, '')) + '"><span class="no">' + two(ci + 1) + '</span>' +
        '<span class="t">' + md(c.title) + '</span><span class="fill"></span></a>').join('');

      // 장마다: 머리(번호 · 제목 · 목표 · 걸음 목록) → 걸음들 → 끝 상태 한 줄.
      let i = 0;
      $('.sy-flow').innerHTML = R.chapters.map((c, ci) =>
        '<section class="sy-ch" id="' + root.id + '-ch' + (ci + 1) + '">' +
        '<header class="sy-chh" data-first="' + i + '"><div class="lb">' + two(ci + 1) + ' / ' + two(R.chapters.length) + ' · 걸음 ' + c.steps.length + '개</div>' +
        '<h3>' + md(c.title) + '</h3>' + (c.goal ? '<p class="goal">' + md(c.goal) + '</p>' : '') +
        '<ol class="sy-toc">' + c.steps.map((s, si) => '<li data-i="' + (i + si) + '">' + md(s.title) + '</li>').join('') + '</ol></header>' +
        c.steps.map((s, si) => {
          const n = i++;
          return '<div class="sy-step' + (s.err ? ' err' : '') + '" data-i="' + n + '"><div class="lb">' + (ci + 1) + '.' + (si + 1) + (differs(s) ? ' <span class="diff">기본과 다름</span>' : '') + '</div>' +
            '<div class="tt">' + md(s.title) + '</div>' + (s.body ? '<p>' + md(s.body) + '</p>' : '') +
            srcHtml(s.src) + '</div>';
        }).join('') +
        (c.done ? '<div class="sy-done"><span class="lb">이 장의 끝</span>' + md(c.done) + '</div>' : '') +
        '</section>').join('');

      paint(0);
      watch();   // 고정 칸을 채운 뒤에 띠를 잰다
      check(opt);
    }

    // 「읽는 띠」: 현재 걸음을 정하는 가로 띠. 넓은 화면은 화면 높이의 42% 지점,
    // 좁은 화면은 위에 붙은 고정 칸 바로 아래다. 띠에 들어온 걸음이 현재 걸음이다.
    const narrow = matchMedia('(max-width: 900px)');
    const bandTop = () => narrow.matches
      ? $('.sy-bar').offsetHeight + $('.sy-stage').offsetHeight + 12
      : Math.round(innerHeight * 0.42);
    function watch() {
      if (io) io.disconnect();
      const top = bandTop(), bottom = Math.max(0, innerHeight - top - 48);
      io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;
        // 장 머리를 읽는 동안은 앞 장의 끝 상태를 둔다.
        paint(e.target.dataset.i !== undefined ? +e.target.dataset.i : Math.max(0, +e.target.dataset.first - 1));
      }), { rootMargin: -top + 'px 0px ' + -bottom + 'px 0px' });
      root.querySelectorAll('.sy-step, .sy-chh').forEach(el => io.observe(el));
    }
    addEventListener('resize', () => watch());
    narrow.addEventListener('change', () => watch());
    // 좁은 화면에서만 띠가 고정 칸 높이에 달려 있다.
    new ResizeObserver(() => { if (flat && narrow.matches) watch(); }).observe($('.sy-stage'));

    // 작성 규칙 점검: 어기면 콘솔에 경고한다. 화면은 그대로 그린다.
    // 장 수, 걸음 수는 실패로 끝나지 않는 흐름에서만 본다. 실패하면 흐름이 짧아지는 것이 정상이다.
    function check(o, r = R) {
      const tagOpt = Object.keys(o).filter(k => o[k]).join('+') || '기본';
      const w = m => console.warn('[scrolly] ' + tagOpt + ': ' + m);
      const flat = r.chapters.flatMap((c, ci) => c.steps.map((s, si) => ({ ...s, ci, si })));
      const base = !flat[flat.length - 1]?.err, n = r.chapters.length;
      if (base && (n < 3 || n > 6)) w('장이 ' + n + '개다. 3~6개로 맞춘다.');
      const ids = r.chapters.map(c => c.id).filter(Boolean);
      if (ids.length !== new Set(ids).size) w('장 id 가 겹친다.');
      if (opts.length && ids.length < r.chapters.length) w('실험이 있는 페이지는 장마다 id 가 있어야 한다.');
      r.chapters.forEach((c, ci) => {
        if (base && (c.steps.length < 2 || c.steps.length > 8)) w((ci + 1) + '장의 걸음이 ' + c.steps.length + '개다. 2~8개로 맞춘다.');
        if (!c.goal) w((ci + 1) + '장에 goal 이 없다.');
      });
      flat.forEach((s, i) => {
        if (!s.src) w('걸음 ' + (s.ci + 1) + '.' + (s.si + 1) + ' 에 src 가 없다.');
        for (const [pid, keys] of Object.entries(s.hl || {})) {
          const lines = (s.data?.[pid] ?? r.base?.[pid])?.lines;
          if (!lines) { w('걸음 ' + (s.ci + 1) + '.' + (s.si + 1) + ' 의 hl 칸 ' + pid + ' 에 코드가 없다.'); continue; }
          keys.filter(k => !lines.some(l => l.k === k)).forEach(k => w('걸음 ' + (s.ci + 1) + '.' + (s.si + 1) + ' 의 hl 키 ' + k + ' 가 ' + pid + ' 에 없다.'));
        }
      });
    }

    function paint(i) {
      if (i === cur || !flat[i]) return;
      cur = i;
      const s = flat[i], ch = R.chapters[s.ci], was = flat[i - 1];
      root.querySelectorAll('.sy-step').forEach(el => el.classList.toggle('on', +el.dataset.i === i));
      root.querySelectorAll('.sy-toc li').forEach(el => {
        const n = +el.dataset.i; el.classList.toggle('on', n === i); el.classList.toggle('past', n < i);
      });
      root.querySelectorAll('.sy-map a').forEach((a, ci) => {
        const c = R.chapters[ci];
        const before = R.chapters.slice(0, ci).reduce((t, x) => t + x.steps.length, 0);
        const ratio = Math.max(0, Math.min(1, (i - before + 1) / c.steps.length));
        a.classList.toggle('on', ci === s.ci);
        a.classList.toggle('past', ci < s.ci);
        a.querySelector('.fill').style.width = (ci < s.ci ? 100 : ci === s.ci ? ratio * 100 : 0) + '%';
      });
      $('.sy-where').innerHTML = two(s.ci + 1) + ' ' + md(ch.title) + (s.err ? ' <em>실패</em>' : '');
      $('.sy-n').textContent = (s.si + 1) + ' / ' + ch.steps.length;
      for (const p of cfg.panes) {
        const box = root.querySelector('.sy-pane[data-p="' + p.id + '"]');
        const d = s.data?.[p.id] ?? R.base?.[p.id];
        box.querySelector('.pb').innerHTML = KINDS[p.kind](p, d, s, was && (was.data?.[p.id] ?? R.base?.[p.id] ?? []));
        const m = box.querySelector('.m');
        m.textContent = s.meta?.[p.id] ?? '';
        m.classList.toggle('chg', !!was && m.textContent !== (was.meta?.[p.id] ?? ''));
        // 긴 코드는 칸 안에서만 굴려 강조 줄을 보인다. 페이지는 움직이지 않는다.
        const pre = box.querySelector('pre'), on = box.querySelector('.l.on, .l.bad');
        if (pre && on) pre.scrollTop = on.offsetTop - pre.clientHeight / 3;
      }
      // 고정 칸이 화면보다 길면 지금 보는 카드가 보이는 데까지만 굴린다.
      const stage = $('.sy-stage'), card = $('.sy-card.cur, .sy-card.bad');
      stage.scrollTop = card ? Math.min(card.offsetTop - $('.sy-pin').offsetHeight - 8, Math.max(0, card.offsetTop + card.offsetHeight + 8 - stage.clientHeight)) : 0;
    }

    // 걸음 하나씩: j 다음, k 이전. 입력 칸에서는 쓰지 않는다.
    const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const toBand = el => el && scrollTo({ top: scrollY + el.getBoundingClientRect().top - bandTop() + 8, behavior: smooth() });
    const jump = n => toBand(root.querySelector('.sy-step[data-i="' + Math.max(0, Math.min(flat.length - 1, n)) + '"]'));
    // 흐름이 화면에 보일 때만 반응한다. 한글 입력 상태에서도 되도록 물리 키(e.code)로 본다.
    document.addEventListener('keydown', e => {
      if (e.target.matches('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
      const r = root.getBoundingClientRect();
      if (r.bottom < bandTop() || r.top > innerHeight) return;
      if (e.code === 'KeyJ') jump(cur + 1);
      if (e.code === 'KeyK') jump(cur - 1);
    });
    root.addEventListener('click', e => {
      const a = e.target.closest('.sy-map a, .sy-toc li');
      if (!a) return;
      e.preventDefault();
      if (a.dataset.ci) toBand(root.querySelector('#' + root.id + '-ch' + (+a.dataset.ci + 1) + ' .sy-step'));
      else jump(+a.dataset.i);
    });
    root.querySelectorAll('.sy-opts input').forEach(el => {
      el.onchange = () => {
        const old = R.chapters, at = flat[cur]?.ci ?? 0;
        opt[el.dataset.k] = el.checked; layout();
        // 갈 곳: 같은 id 의 장 → 실패 걸음이 있는 장 → 지금보다 앞에 있던 장 중 남아 있는 마지막 장 → 1장.
        const find = id => id ? R.chapters.findIndex(c => c.id === id) : -1;
        let ci = find(old[at]?.id);
        if (ci < 0) ci = R.chapters.findIndex(c => c.steps.some(s => s.err));
        for (let k = at - 1; ci < 0 && k >= 0; k--) ci = find(old[k].id);
        if (ci < 0) ci = 0;
        toBand(root.querySelector('#' + root.id + '-ch' + (ci + 1) + ' .sy-step'));
      };
    });
    layout();
    // 점검: 주소 끝이 #check-all 이면 실험 조합을 모두 만들어 본다 (scripts/check_visual.py 가 쓴다).
    if (location.hash === '#check-all') {
      if (opts.length > 6) console.warn('[scrolly] 실험이 ' + opts.length + '개다. 점검은 앞 6개 조합만 한다. 6개 이하로 줄인다.');
      const keys = opts.map(o => o.key).slice(0, 6);
      for (let m = 0; m < 1 << keys.length; m++) {
        const o = Object.fromEntries(keys.map((k, b) => [k, !!(m & (1 << b))]));
        check(o, cfg.build({ ...o }));
      }
      console.info('[scrolly-done]');
    }
  }

  window.Scrolly = { mount, h, md };
})();
