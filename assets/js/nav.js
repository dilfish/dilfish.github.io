/* 共享导航 / 公式渲染（仅浅色模式）。
 *
 * 每个系列目录（math/、gpu/）放一个 series.js 声明 window.SERIES：
 *   { brand: '系列名', chapters: [{file, num, title}, ...] }
 * 系列内所有页面共用本脚本；index.html 不写进 chapters，用 data-page="index" 表示。
 *
 * 除面包屑 / 上下章 / KaTeX 外，本脚本还按需启用四项交互（都先判断元素是否存在）：
 *   1. 顶部阅读进度条；
 *   2. 代码块复制按钮（main pre，空块跳过）；
 *   3. 图片灯箱（figure img / div.origin img / a.zoom）；
 *   4. 目录抽屉（系列章名 + 当前页 h2/h3，输入即过滤）。
 */
(function () {
  'use strict';

  var S = window.SERIES || {};
  var CHAPTERS = S.chapters || [];
  var BRAND = S.brand || document.title;

  // 打开抽屉 / 灯箱时锁住背景滚动，关闭后恢复原值
  var scrollLocked = false;
  var prevOverflow = '';
  var prevHtmlOverflow = '';
  function lockScroll(on) {
    if (on && !scrollLocked) {
      prevOverflow = document.body.style.overflow;
      prevHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      scrollLocked = true;
    } else if (!on && scrollLocked) {
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      scrollLocked = false;
    }
  }

  function copyText(text) {
    return new Promise(function (resolve) {
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        var ok = false;
        try {
          ta.select();
          ok = document.execCommand('copy');
        } catch (e) {
          ok = false;
        }
        document.body.removeChild(ta);
        resolve(ok);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          resolve(true);
        }, fallback);
      } else {
        fallback();
      }
    });
  }

  // 把 query 命中的片段包进 <mark>，文本一律走 textNode，不拼 HTML
  function appendHighlighted(parent, text, query) {
    if (!query) {
      parent.appendChild(document.createTextNode(text));
      return;
    }
    var lower = text.toLowerCase();
    var q = query.toLowerCase();
    var pos = 0;
    var hit = lower.indexOf(q);
    while (hit >= 0) {
      if (hit > pos) parent.appendChild(document.createTextNode(text.slice(pos, hit)));
      var mark = document.createElement('mark');
      mark.textContent = text.slice(hit, hit + q.length);
      parent.appendChild(mark);
      pos = hit + q.length;
      hit = lower.indexOf(q, pos);
    }
    if (pos < text.length) parent.appendChild(document.createTextNode(text.slice(pos)));
  }

  // 关闭浮层后把焦点还给打开它的元素；不让 focus 引起额外滚动
  function restoreFocus(el) {
    if (!el || !el.focus) return;
    try {
      el.focus({ preventScroll: true });
    } catch (e) {
      el.focus();
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    // 顶栏 ☰ 回站点首页（../index.html），品牌名回系列目录（./index.html）
    var brandLink = document.querySelector('.topbar .brand');
    if (brandLink && !brandLink.getAttribute('title')) {
      brandLink.setAttribute('title', BRAND + '（回到系列目录）');
    }

    var page = document.body.getAttribute('data-page');
    var idx = -1;
    for (var i = 0; i < CHAPTERS.length; i++) {
      if (CHAPTERS[i].file === page) { idx = i; break; }
    }

    var article = document.querySelector('main article');

    // 面包屑：全部文档 / 第 N 节 · 共 X 篇
    if (idx >= 0 && article && !article.querySelector('.crumb')) {
      var c = CHAPTERS[idx];
      var label = c.label ? c.label
        : c.num === 'A' || c.num === 'B' ? '附录 ' + c.num
        : c.num === 'P' ? '先修' : '第 ' + c.num + ' 节';
      var crumb = document.createElement('p');
      crumb.className = 'crumb';
      crumb.innerHTML = '<a href="../index.html">全部文档</a>' +
        '<span class="sep">/</span><a href="index.html">' + BRAND + '</a>' +
        '<span class="sep">/</span><span>' + label + '</span>' +
        '<span class="sep">·</span><span>共 ' + CHAPTERS.length + ' 篇，这是第 ' + (idx + 1) + ' 篇</span>';
      article.insertBefore(crumb, article.firstChild);
    }

    // 底部：上一章 / 系列目录 / 下一章
    if (idx >= 0 && article && !document.querySelector('.chapnav')) {
      var nav = document.createElement('nav');
      nav.className = 'chapnav';
      nav.setAttribute('aria-label', '章节导航');
      var html = '';
      if (idx > 0) {
        var p = CHAPTERS[idx - 1];
        html += '<a href="' + p.file + '"><span class="dir">上一章</span>' + p.title + '</a>';
      }
      html += '<a href="index.html"><span class="dir">目录</span>' + BRAND + '</a>';
      if (idx + 1 < CHAPTERS.length) {
        var n = CHAPTERS[idx + 1];
        html += '<a class="next" href="' + n.file + '"><span class="dir">下一章</span>' + n.title + '</a>';
      }
      nav.innerHTML = html;
      article.appendChild(nav);
    }

    // 动态插入内容后，重新对齐 URL 里的锚点
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }

    // ---- 1. 阅读进度条 ----
    var pbar = document.createElement('div');
    pbar.className = 'pbar';
    pbar.setAttribute('aria-hidden', 'true');
    var pbarFill = document.createElement('i');
    pbar.appendChild(pbarFill);
    document.body.appendChild(pbar);

    var progressTick = false;
    function updateProgress() {
      progressTick = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? window.scrollY / max : 0;
      pbarFill.style.transform = 'scaleX(' + (p < 0 ? 0 : p > 1 ? 1 : p) + ')';
    }
    function onScroll() {
      if (!progressTick) {
        progressTick = true;
        requestAnimationFrame(updateProgress);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', onScroll);
    updateProgress();

    // ---- 2. 代码复制按钮 ----
    if (article) {
      var pres = article.querySelectorAll('pre');
      for (var pi = 0; pi < pres.length; pi++) {
        (function (pre) {
          if (!pre.textContent || !pre.textContent.trim()) return;
          var parent = pre.parentNode;
          if (!parent) return;
          if (parent.classList && parent.classList.contains('copywrap')) return;
          var wrap = document.createElement('div');
          wrap.className = 'copywrap';
          parent.insertBefore(wrap, pre);
          wrap.appendChild(pre);

          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'copybtn';
          btn.textContent = '复制';
          btn.setAttribute('aria-label', '复制代码');
          var timer = 0;
          btn.addEventListener('click', function () {
            copyText(pre.textContent).then(function (ok) {
              btn.textContent = ok ? '已复制' : '复制失败';
              btn.classList.add('done');
              if (timer) clearTimeout(timer);
              timer = setTimeout(function () {
                btn.textContent = '复制';
                btn.classList.remove('done');
                timer = 0;
              }, 1400);
            });
          });
          wrap.appendChild(btn);
        })(pres[pi]);
      }
    }

    // ---- 3. 图片灯箱 ----
    var lbBox = null;
    var lbImg = null;
    var lbClose = null;
    var lbOpener = null;

    function buildLightbox() {
      lbBox = document.createElement('div');
      lbBox.className = 'lightbox';
      lbBox.setAttribute('role', 'dialog');
      lbBox.setAttribute('aria-modal', 'true');
      lbBox.setAttribute('aria-label', '图片预览');

      var frame = document.createElement('div');
      frame.className = 'lb-frame';
      lbImg = document.createElement('img');
      lbImg.alt = '';
      frame.appendChild(lbImg);

      lbClose = document.createElement('button');
      lbClose.type = 'button';
      lbClose.className = 'btn lb-close';
      lbClose.textContent = '\u2715';
      lbClose.setAttribute('aria-label', '关闭预览');

      lbBox.appendChild(frame);
      lbBox.appendChild(lbClose);
      lbBox.addEventListener('click', function (e) {
        if (e.target === lbBox || e.target === frame || e.target === lbClose) closeLightbox();
      });
      document.body.appendChild(lbBox);
    }

    function openLightbox(src, alt, opener) {
      if (!src) return;
      if (!lbBox) buildLightbox();
      lbOpener = opener || document.activeElement;
      lbImg.src = src;
      lbImg.alt = alt || '';
      lbBox.classList.add('open');
      lockScroll(true);
      lbClose.focus();
    }

    function closeLightbox() {
      if (!lbBox || !lbBox.classList.contains('open')) return;
      lbBox.classList.remove('open');
      lbImg.removeAttribute('src');
      lockScroll(false);
      restoreFocus(lbOpener);
      lbOpener = null;
    }

    if (article) {
      article.addEventListener('click', function (e) {
        var el = e.target;
        if (!el || !el.closest) return;
        var anchor = el.closest('a.zoom');
        if (anchor) {
          e.preventDefault();
          var aimg = anchor.querySelector('img');
          var src = anchor.getAttribute('href') ||
            (aimg ? (aimg.currentSrc || aimg.src) : '');
          openLightbox(src, aimg ? aimg.alt : '', anchor);
          return;
        }
        var im = el.closest('figure img, div.origin img');
        if (im) openLightbox(im.currentSrc || im.src, im.alt, im);
      });
    }

    // ---- 4. 目录抽屉 ----
    var tocBtn = null;
    var drawer = null;
    var tocInput = null;
    var tocList = null;
    var tocOpener = null;

    function makeTocItems() {
      var items = [];
      for (var ci = 0; ci < CHAPTERS.length; ci++) {
        var ch = CHAPTERS[ci];
        items.push({ kind: 'chap', num: ch.num == null ? '' : String(ch.num), text: ch.title, href: ch.file });
      }
      return items;
    }

    function makeHeadItems() {
      var items = [];
      if (idx < 0 || !article) return items;
      var hs = article.querySelectorAll('h2, h3');
      for (var hi = 0; hi < hs.length; hi++) {
        var h = hs[hi];
        if (!h.textContent || !h.textContent.trim()) continue;
        if (!h.id) h.id = 'toc-h-' + (hi + 1);
        items.push({ kind: 'head', num: '\u00a7', text: h.textContent.trim(), href: '#' + h.id });
      }
      return items;
    }

    var chapterItems = makeTocItems();
    var headItems = makeHeadItems();

    function makeTocLink(item, query) {
      var a = document.createElement('a');
      a.className = 'toc-item';
      a.href = item.href;
      var num = document.createElement('span');
      num.className = 'n';
      num.textContent = item.num;
      var txt = document.createElement('span');
      txt.className = 't';
      appendHighlighted(txt, item.text, query);
      a.appendChild(num);
      a.appendChild(txt);
      return a;
    }

    function renderToc(value) {
      if (!tocList) return;
      var query = (value || '').trim();
      var q = query.toLowerCase();
      tocList.textContent = '';

      var groups = [{ title: '', items: chapterItems }];
      if (headItems.length) groups.push({ title: '本页标题', items: headItems });

      var total = 0;
      for (var gi = 0; gi < groups.length; gi++) {
        var group = groups[gi];
        var matched = [];
        for (var ii = 0; ii < group.items.length; ii++) {
          var it = group.items[ii];
          if (!q || it.text.toLowerCase().indexOf(q) >= 0 || it.num.toLowerCase().indexOf(q) >= 0) {
            matched.push(it);
          }
        }
        if (!matched.length) continue;
        if (group.title) {
          var head = document.createElement('p');
          head.className = 'toc-group';
          head.textContent = group.title;
          tocList.appendChild(head);
        }
        for (var mi = 0; mi < matched.length; mi++) {
          tocList.appendChild(makeTocLink(matched[mi], query));
        }
        total += matched.length;
      }

      if (!total) {
        var empty = document.createElement('p');
        empty.className = 'toc-empty';
        empty.textContent = '没有匹配的条目';
        tocList.appendChild(empty);
      }
    }

    function buildToc() {
      drawer = document.createElement('div');
      drawer.className = 'toc-drawer';
      drawer.setAttribute('aria-hidden', 'true');

      var panel = document.createElement('div');
      panel.className = 'toc-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-modal', 'true');
      panel.setAttribute('aria-label', '目录');

      var head = document.createElement('div');
      head.className = 'toc-head';
      tocInput = document.createElement('input');
      tocInput.type = 'search';
      tocInput.className = 'toc-input';
      tocInput.setAttribute('placeholder', '搜索章节标题…');
      tocInput.setAttribute('aria-label', '搜索章节标题');
      var close = document.createElement('button');
      close.type = 'button';
      close.className = 'btn toc-close';
      close.textContent = '\u2715';
      close.setAttribute('aria-label', '关闭目录');
      head.appendChild(tocInput);
      head.appendChild(close);

      tocList = document.createElement('div');
      tocList.className = 'toc-list';

      panel.appendChild(head);
      panel.appendChild(tocList);
      drawer.appendChild(panel);
      document.body.appendChild(drawer);

      tocInput.addEventListener('input', function () {
        renderToc(tocInput.value);
      });
      tocInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          var first = tocList.querySelector('a');
          if (first) first.click();
        }
      });
      close.addEventListener('click', closeToc);
      drawer.addEventListener('click', function (e) {
        if (e.target === drawer) closeToc();
      });
      tocList.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) closeToc();
      });
    }

    function openToc() {
      if (!drawer) buildToc();
      tocOpener = tocBtn;
      tocInput.value = '';
      renderToc('');
      drawer.classList.add('open');
      drawer.removeAttribute('aria-hidden');
      lockScroll(true);
      if (tocBtn) tocBtn.setAttribute('aria-expanded', 'true');
      tocInput.focus();
    }

    function closeToc() {
      if (!drawer || !drawer.classList.contains('open')) return;
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
      lockScroll(false);
      if (tocBtn) tocBtn.setAttribute('aria-expanded', 'false');
      restoreFocus(tocOpener);
      tocOpener = null;
    }

    var topbar = document.querySelector('.topbar');
    if (topbar && CHAPTERS.length) {
      tocBtn = document.createElement('button');
      tocBtn.type = 'button';
      tocBtn.className = 'btn toc-open';
      tocBtn.textContent = '目录';
      tocBtn.setAttribute('aria-label', '目录');
      tocBtn.setAttribute('aria-haspopup', 'dialog');
      tocBtn.setAttribute('aria-expanded', 'false');
      tocBtn.addEventListener('click', openToc);
      topbar.appendChild(tocBtn);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' && e.key !== 'Esc') return;
      if (lbBox && lbBox.classList.contains('open')) {
        closeLightbox();
      } else if (drawer && drawer.classList.contains('open')) {
        closeToc();
      }
    });

    // KaTeX：等 deferred 脚本加载完再渲染
    function render() {
      if (!window.renderMathInElement) { return false; }
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false }
        ],
        throwOnError: false
      });
      return true;
    }
    if (!render()) {
      window.addEventListener('load', render);
    }
  });
})();
