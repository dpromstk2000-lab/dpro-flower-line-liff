(() => {
  "use strict";

  const STORAGE_KEY = "dpro_tutorial_flower_standard_v1_1_first10";
  const SCHEMA = "DPRO_TUTORIAL_STANDARD_V1.1";
  const SYSTEM = "FLOWER";
  const VERSION = 1;
  const SAFE_GAP = 8;
  const TARGET_GAP = 12;
  const TARGET_TIMEOUT_MS = 8000;
  const TUTORIAL_FILES_VERSION = "FLOWER-TUTORIAL-R3.1-20260827";

  const STEPS = [
    {
      n: 1,
      title: "公開デモから始める",
      copy: "FLOWERの体験は公開デモから始まります。まずお客様向けの商品カタログへ進みます。",
      hint: "「まず体験する」を押してください。ページ移動前にTutorialが進捗だけを保存し、catalog.htmlでSTEP 2を再開します。",
      safety: "画面移動だけです。注文・保存・更新は行いません。",
      route: "demo-guide.html",
      selector: "#primaryDemoLink",
      expectedNavigation: "catalog.html"
    },
    {
      n: 2,
      title: "写真カタログを検索する",
      copy: "商品名・用途・説明・季節名をキーワードで絞り込めます。検索はブラウザ内の表示変更だけです。",
      hint: "検索欄に架空のキーワード（例：誕生日）を入力し、結果が絞られることを確認してから「次へ」。",
      safety: "実在する個人情報は入力しないでください。",
      route: "catalog.html",
      selector: "#catalogSearch",
      action: "search"
    },
    {
      n: 3,
      title: "商品詳細を確認する",
      copy: "写真・価格・説明を確認してから注文判断できます。",
      hint: "商品カードの「詳しく見る」を1つ開いてください。Tutorialは商品ボタンを代理クリックしません。",
      safety: "商品詳細の閲覧は読取のみです。",
      route: "catalog.html",
      selector: "#productGrid [data-detail-slug]",
      fallbackSelector: "#featuredProducts [data-detail-slug]",
      action: "product-detail"
    },
    {
      n: 4,
      title: "詳細から注文準備へ進む",
      copy: "商品詳細から注文画面へ進んでも、この時点では注文は作成されません。",
      hint: "詳細ダイアログ内の「この商品を注文する／相談する」を押してください。",
      safety: "アプリのダイアログが開いている間はEscをTutorialが奪いません。",
      route: "catalog.html",
      selector: ".catalog-dialog-actions a.btn-primary",
      expectedNavigation: "index.html",
      dialogStep: true
    },
    {
      n: 5,
      title: "注文方法を切り替えてみる",
      copy: "カタログ商品とオーダーメイド相談を同じ注文画面で切り替えられます。",
      hint: "「オーダーメイドで相談」を一度選び、入力欄が切り替わることを確認してください。まだ送信しません。",
      safety: "切替は画面状態だけです。#submitButton はFirst10対象外です。",
      route: "index.html",
      selector: "[data-order-mode=\"custom\"]",
      secondarySelector: "#orderModeChooser",
      action: "custom-mode"
    },
    {
      n: 6,
      title: "受取方法・日時を確認する",
      copy: "店頭受取・店舗配達・配送相談と希望日時を注文前に選択できます。",
      hint: "受取方法を確認し、必要なら選択を変更してください。空き枠の読取はできますが、注文送信はしません。",
      safety: "注文登録ボタンは押さず、「次へ」で進みます。",
      route: "index.html",
      selector: "#fulfillmentType",
      action: "fulfillment"
    },
    {
      n: 7,
      title: "マイページへ進む",
      copy: "注文の進捗、完成写真、届け先、記念日を確認するお客様画面です。",
      hint: "「マイページ」を押してください。スマホでは画面下部のナビを使用します。",
      safety: "ページ移動と読取だけです。",
      route: "index.html",
      selectorResolver: "member-link",
      expectedNavigation: "member.html"
    },
    {
      n: 8,
      title: "お客様情報のタブを見る",
      copy: "注文・写真、届け先、記念日は別タブで整理されています。",
      hint: "「届け先」タブを開いて構成だけ確認してください。追加・保存・削除は行いません。",
      safety: "保存・削除ボタンはFirst10の自動操作対象外です。",
      route: "member.html",
      selector: "[data-member-tab=\"addresses\"]",
      action: "member-tab"
    },
    {
      n: 9,
      title: "オーナーのシステム画面を見る",
      copy: "お客様側から店舗管理へ移り、関連画面・検査の場所を確認します。",
      hint: "マイページでは「オーナー」を押します。オーナー画面到着後は「関連画面・検査」を開きます。",
      safety: "注文状態・商品・制作・配達・上限などの保存操作は行いません。",
      routeResolver: "step9",
      selectorResolver: "step9",
      expectedNavigation: "owner.html"
    },
    {
      n: 10,
      title: "読取専用システムチェックで完了",
      copy: "最後に営業前の読取専用検査を確認します。デモ実書込み検査とは別機能です。",
      hint: "オーナー画面では「検査専用画面」へ進み、system-checkで「読取専用の総合検査」を確認します。",
      safety: "#runIntegration と #prepareDemo はFirst10対象外です。Tutorialは実行しません。",
      routeResolver: "step10",
      selectorResolver: "step10",
      expectedNavigation: "system-check.html"
    }
  ];

  const stateRuntime = {
    target: null,
    targetLabel: "",
    targetActionDone: false,
    root: null,
    launcher: null,
    highlight: null,
    body: null,
    title: null,
    copy: null,
    hint: null,
    safety: null,
    status: null,
    progress: null,
    stepLabel: null,
    nextButton: null,
    backButton: null,
    skipButton: null,
    closeButton: null,
    guideLink: null,
    previousFocus: null,
    drag: null,
    targetTimer: 0,
    layoutFrame: 0,
    initialized: false,
    ignoreNextClick: false
  };

  function init() {
    if (stateRuntime.initialized || document.getElementById("dproTutorialRoot")) return;
    stateRuntime.initialized = true;
    mountUI();
    bindGlobalEvents();
    handleCommandFromUrl();
    renderFromState(true);
  }

  function safeParseState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!parsed || parsed.schema !== SCHEMA || parsed.system !== SYSTEM || parsed.version !== VERSION) return null;
      return {
        schema: SCHEMA,
        system: SYSTEM,
        tutorial: "first10",
        version: VERSION,
        step: clampStep(parsed.step),
        phase: ["active", "awaiting_navigation", "paused", "complete"].includes(parsed.phase) ? parsed.phase : "active",
        source_route: sanitizeRoute(parsed.source_route),
        resume_route: sanitizeRoute(parsed.resume_route),
        completed_steps: Array.isArray(parsed.completed_steps) ? parsed.completed_steps.filter(n => Number.isInteger(n) && n >= 1 && n <= 10) : [],
        last_focus_hint: typeof parsed.last_focus_hint === "string" && parsed.last_focus_hint.startsWith("dproTutorial") ? parsed.last_focus_hint.slice(0, 80) : "",
        updated_at: typeof parsed.updated_at === "string" ? parsed.updated_at.slice(0, 40) : ""
      };
    } catch {
      return null;
    }
  }

  function makeState(step = 1, phase = "active") {
    return {
      schema: SCHEMA,
      system: SYSTEM,
      tutorial: "first10",
      version: VERSION,
      step: clampStep(step),
      phase,
      source_route: currentRoute(),
      resume_route: currentRoute(),
      completed_steps: [],
      last_focus_hint: "dproTutorialNext",
      updated_at: new Date().toISOString()
    };
  }

  function saveState(next) {
    const clean = {
      schema: SCHEMA,
      system: SYSTEM,
      tutorial: "first10",
      version: VERSION,
      step: clampStep(next.step),
      phase: ["active", "awaiting_navigation", "paused", "complete"].includes(next.phase) ? next.phase : "active",
      source_route: sanitizeRoute(next.source_route || currentRoute()),
      resume_route: sanitizeRoute(next.resume_route || currentRoute()),
      completed_steps: [...new Set((next.completed_steps || []).filter(n => Number.isInteger(n) && n >= 1 && n <= 10))].sort((a,b) => a-b),
      last_focus_hint: typeof next.last_focus_hint === "string" && next.last_focus_hint.startsWith("dproTutorial") ? next.last_focus_hint.slice(0, 80) : "dproTutorialNext",
      updated_at: new Date().toISOString()
    };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(clean)); } catch {}
    return clean;
  }

  function clearState() {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  }

  function clampStep(value) {
    const n = Number(value || 1);
    return Math.max(1, Math.min(10, Number.isFinite(n) ? Math.round(n) : 1));
  }

  function sanitizeRoute(route) {
    const value = String(route || "").split(/[?#]/)[0].split("/").pop() || "";
    return /^[a-z0-9._-]+\.html$/i.test(value) ? value : "";
  }

  function currentRoute() {
    const clean = String(location.pathname || "").split("/").pop();
    return clean || "index.html";
  }

  function command() {
    return new URLSearchParams(location.search).get("tutorial") || "";
  }

  function handleCommandFromUrl() {
    const cmd = command();
    if (!cmd) return;
    if (cmd === "start") {
      saveState(makeState(1, "active"));
    } else if (cmd === "replay") {
      saveState(makeState(1, "active"));
    } else if (cmd === "resume") {
      const s = safeParseState();
      if (s) saveState({ ...s, phase: "active", source_route: currentRoute(), resume_route: currentRoute() });
    }
    const url = new URL(location.href);
    url.searchParams.delete("tutorial");
    history.replaceState(history.state, "", url);
  }

  function mountUI() {
    const launcher = document.createElement("div");
    launcher.id = "dproTutorialLauncher";
    launcher.innerHTML = `<button id="dproTutorialLaunch" type="button">使い方 First10</button>`;

    const root = document.createElement("aside");
    root.id = "dproTutorialRoot";
    root.hidden = true;
    root.setAttribute("aria-label", "FLOWER First10 チュートリアル");
    root.innerHTML = `
      <div class="dpro-tutorial-drag-handle" id="dproTutorialDragHandle" tabindex="0" aria-label="チュートリアルカード移動ハンドル。ドラッグは任意です">
        <span class="dpro-tutorial-drag-copy">
          <span class="dpro-tutorial-kicker">DPRO TUTORIAL STANDARD V1.1</span>
          <span class="dpro-tutorial-drag-title">FLOWER First10</span>
        </span>
        <span class="dpro-tutorial-drag-icon" aria-hidden="true">↕↔</span>
      </div>
      <div class="dpro-tutorial-body">
        <div class="dpro-tutorial-progress-row">
          <span class="dpro-tutorial-step-label" id="dproTutorialStepLabel">STEP 1 / 10</span>
          <span class="dpro-tutorial-progress-track" aria-hidden="true"><span class="dpro-tutorial-progress-bar" id="dproTutorialProgress"></span></span>
        </div>
        <h2 class="dpro-tutorial-heading" id="dproTutorialHeading" tabindex="-1"></h2>
        <p class="dpro-tutorial-copy" id="dproTutorialCopy"></p>
        <p class="dpro-tutorial-hint" id="dproTutorialHint"></p>
        <p class="dpro-tutorial-state" id="dproTutorialState"></p>
        <div class="dpro-tutorial-safety" id="dproTutorialSafety"></div>
      </div>
      <div class="dpro-tutorial-controls">
        <button id="dproTutorialBack" type="button">戻る</button>
        <button id="dproTutorialNext" type="button" class="is-primary">次へ</button>
        <button id="dproTutorialSkip" type="button">スキップ</button>
        <button id="dproTutorialClose" type="button" class="is-danger">閉じる</button>
        <a id="dproTutorialGuide" href="guide-center.html">Guide</a>
      </div>
    `;

    const highlight = document.createElement("div");
    highlight.id = "dproTutorialHighlight";
    highlight.hidden = true;
    highlight.setAttribute("aria-hidden", "true");

    document.body.append(launcher, highlight, root);

    Object.assign(stateRuntime, {
      launcher,
      root,
      highlight,
      body: root.querySelector(".dpro-tutorial-body"),
      title: root.querySelector("#dproTutorialHeading"),
      copy: root.querySelector("#dproTutorialCopy"),
      hint: root.querySelector("#dproTutorialHint"),
      safety: root.querySelector("#dproTutorialSafety"),
      status: root.querySelector("#dproTutorialState"),
      progress: root.querySelector("#dproTutorialProgress"),
      stepLabel: root.querySelector("#dproTutorialStepLabel"),
      nextButton: root.querySelector("#dproTutorialNext"),
      backButton: root.querySelector("#dproTutorialBack"),
      skipButton: root.querySelector("#dproTutorialSkip"),
      closeButton: root.querySelector("#dproTutorialClose"),
      guideLink: root.querySelector("#dproTutorialGuide")
    });

    launcher.querySelector("#dproTutorialLaunch").addEventListener("click", startOrResume);
    stateRuntime.backButton.addEventListener("click", goBack);
    stateRuntime.nextButton.addEventListener("click", goNext);
    stateRuntime.skipButton.addEventListener("click", skipStep);
    stateRuntime.closeButton.addEventListener("click", pauseTutorial);
    root.querySelector("#dproTutorialDragHandle").addEventListener("pointerdown", startDrag);
  }

  function bindGlobalEvents() {
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("click", onDocumentClick, true);
    document.addEventListener("input", onDocumentInput, true);
    document.addEventListener("change", onDocumentChange, true);
    window.addEventListener("resize", scheduleLayout, { passive: true });
    window.addEventListener("scroll", scheduleLayout, { passive: true, capture: true });
    window.addEventListener("orientationchange", scheduleLayout, { passive: true });
    window.visualViewport?.addEventListener("resize", scheduleLayout, { passive: true });
    window.visualViewport?.addEventListener("scroll", scheduleLayout, { passive: true });
  }

  function startOrResume() {
    stateRuntime.previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    let s = safeParseState();
    if (!s || s.phase === "complete") {
      s = makeState(1, "active");
    } else {
      s.phase = "active";
      s.source_route = currentRoute();
      s.resume_route = currentRoute();
    }
    saveState(s);
    if (s.step === 1 && currentRoute() !== "demo-guide.html") {
      location.href = "demo-guide.html?tutorial=resume";
      return;
    }
    renderFromState(true);
  }

  function pauseTutorial() {
    const s = safeParseState();
    if (!s) return;
    saveState({ ...s, phase: "paused", source_route: currentRoute(), resume_route: currentRoute(), last_focus_hint: "dproTutorialNext" });
    hideTutorial();
    restorePriorFocus();
  }

  function completeTutorial() {
    const s = safeParseState() || makeState(10, "active");
    const completed = [...new Set([...(s.completed_steps || []), 10])];
    saveState({ ...s, step: 10, phase: "complete", completed_steps: completed, source_route: currentRoute(), resume_route: currentRoute() });
    stateRuntime.target = null;
    stateRuntime.highlight.hidden = true;
    stateRuntime.title.textContent = "First10 完了";
    stateRuntime.copy.textContent = "FLOWERの顧客体験から店舗管理、読取専用システムチェックまで確認しました。";
    stateRuntime.hint.textContent = "必要なときは「Replay」で最初からやり直せます。詳しい操作はGuide Centerを確認してください。";
    stateRuntime.status.textContent = "完了しました。Tutorialによる業務データ更新はありません。";
    stateRuntime.status.classList.add("is-ok");
    stateRuntime.safety.textContent = "公開デモでは引き続き架空情報のみを使用してください。";
    stateRuntime.stepLabel.textContent = "COMPLETE / 10";
    stateRuntime.progress.style.width = "100%";
    stateRuntime.backButton.disabled = false;
    stateRuntime.nextButton.textContent = "Replay";
    stateRuntime.nextButton.onclick = replayTutorial;
    stateRuntime.skipButton.textContent = "Guide Center";
    stateRuntime.skipButton.onclick = () => { location.href = "guide-center.html"; };
    stateRuntime.root.hidden = false;
    stateRuntime.launcher.hidden = true;
    clampCard();
    stateRuntime.title.focus({ preventScroll: true });
  }

  function replayTutorial() {
    clearState();
    saveState(makeState(1, "active"));
    location.href = "demo-guide.html?tutorial=resume";
  }

  function hideTutorial() {
    if (stateRuntime.root) stateRuntime.root.hidden = true;
    if (stateRuntime.highlight) stateRuntime.highlight.hidden = true;
    if (stateRuntime.launcher) stateRuntime.launcher.hidden = false;
    clearTargetTimer();
  }

  function renderFromState(focusHeading = false) {
    const s = safeParseState();
    if (!s) {
      hideTutorial();
      return;
    }
    if (s.phase === "paused") {
      hideTutorial();
      return;
    }
    if (s.phase === "complete") {
      completeTutorial();
      return;
    }

    normalizeAwaitingState(s);
    const current = safeParseState();
    if (!current || current.phase === "paused") return;
    const step = STEPS[current.step - 1];
    if (!step) return;

    stateRuntime.root.hidden = false;
    stateRuntime.launcher.hidden = true;
    stateRuntime.status.classList.remove("is-ok");
    stateRuntime.nextButton.onclick = null;
    stateRuntime.skipButton.onclick = null;
    stateRuntime.nextButton.textContent = current.step === 10 && currentRoute() === "system-check.html" ? "完了" : "次へ";
    stateRuntime.skipButton.textContent = "スキップ";
    stateRuntime.backButton.disabled = current.step <= 1;
    stateRuntime.stepLabel.textContent = `STEP ${current.step} / 10`;
    stateRuntime.progress.style.width = `${current.step * 10}%`;
    stateRuntime.title.textContent = step.title;
    stateRuntime.copy.textContent = step.copy;
    stateRuntime.hint.textContent = step.hint;
    stateRuntime.safety.textContent = step.safety;
    stateRuntime.targetActionDone = false;
    stateRuntime.status.textContent = "対象を確認しています…";

    resolveTargetWithTimeout(step, current);
    resetCardPosition();
    clampCard();
    if (focusHeading) stateRuntime.title.focus({ preventScroll: true });
  }

  function normalizeAwaitingState(s) {
    if (s.phase !== "awaiting_navigation") return;
    const step = STEPS[s.step - 1];
    if (!step) return;
    if (routeMatchesStep(step, currentRoute(), s)) {
      saveState({ ...s, phase: "active", source_route: currentRoute(), resume_route: currentRoute() });
    }
  }

  function routeMatchesStep(step, route, s) {
    if (step.route) return route === step.route;
    if (step.routeResolver === "step9") return route === "member.html" || route === "owner.html";
    if (step.routeResolver === "step10") return route === "owner.html" || route === "system-check.html";
    return true;
  }

  function resolveTargetWithTimeout(step, s) {
    clearTargetTimer();
    const started = Date.now();
    const attempt = () => {
      const target = resolveTarget(step, s);
      if (target && isVisible(target)) {
        setTarget(target, step);
        return;
      }
      if (Date.now() - started >= TARGET_TIMEOUT_MS) {
        setMissingTarget(step);
        return;
      }
      stateRuntime.targetTimer = window.setTimeout(attempt, 180);
    };
    attempt();
  }

  function clearTargetTimer() {
    if (stateRuntime.targetTimer) window.clearTimeout(stateRuntime.targetTimer);
    stateRuntime.targetTimer = 0;
  }

  function resolveTarget(step) {
    if (step.selectorResolver === "member-link") return visibleOne('#topnav a[href^="member.html"]', '#mobileNav a[href^="member.html"]');
    if (step.selectorResolver === "step9") {
      if (currentRoute() === "member.html") return visibleOne('#topnav a[href^="owner.html"]', '#mobileNav a[href^="owner.html"]');
      if (currentRoute() === "owner.html") {
        const system = document.querySelector('[data-panel="system"]');
        if (system && isVisible(system)) return system;
        const menu = document.querySelector("#mobileSidebarButton");
        if (menu && isVisible(menu)) return menu;
      }
      return null;
    }
    if (step.selectorResolver === "step10") {
      if (currentRoute() === "owner.html") return document.querySelector('.owner-system-link[href^="system-check.html"]');
      if (currentRoute() === "system-check.html") return document.querySelector("#runCheck");
      return null;
    }
    const primary = step.selector ? document.querySelector(step.selector) : null;
    if (primary && isVisible(primary)) return primary;
    const fallback = step.fallbackSelector ? document.querySelector(step.fallbackSelector) : null;
    if (fallback && isVisible(fallback)) return fallback;
    return primary || fallback;
  }

  function visibleOne(...selectors) {
    for (const selector of selectors) {
      const el = document.querySelector(selector);
      if (el && isVisible(el)) return el;
    }
    return null;
  }

  function isVisible(el) {
    if (!(el instanceof Element)) return false;
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function setTarget(target, step) {
    clearTargetTimer();
    stateRuntime.target = target;
    target.classList.add("dpro-tutorial-target-pulse");
    const r = target.getBoundingClientRect();
    const vp = viewportRect();
    if (r.bottom < vp.top + 70 || r.top > vp.bottom - 90) {
      target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest", inline: "nearest" });
    }
    stateRuntime.status.textContent = targetStatusText(step, target);
    stateRuntime.status.classList.add("is-ok");
    scheduleLayout();
  }

  function targetStatusText(step, target) {
    if (step.n === 9 && currentRoute() === "owner.html" && target.id === "mobileSidebarButton") return "スマホでは先に既存の「メニュー」を開いてください。開いた後に関連画面・検査を案内します。";
    if (step.n === 10 && currentRoute() === "system-check.html") return "読取専用の総合検査を確認できます。デモでは自動実行される場合があります。";
    return "対象を見つけました。実際の画面部品を操作してください。";
  }

  function setMissingTarget(step) {
    stateRuntime.target = null;
    stateRuntime.highlight.hidden = true;
    stateRuntime.status.classList.remove("is-ok");
    stateRuntime.status.textContent = "対象がまだ見つかりません。画面の読込・ログイン・ダイアログ状態を確認し、「次へ」または「スキップ」で回復できます。";
    if (step.n === 3) stateRuntime.status.textContent += " 商品が0件の場合は検索条件をクリアしてください。";
    clampCard();
  }

  function onDocumentClick(event) {
    const s = safeParseState();
    if (!s || s.phase !== "active") return;
    const step = STEPS[s.step - 1];
    if (!step) return;
    const pathTarget = event.target instanceof Element ? event.target : null;

    if (step.n === 1) {
      const link = pathTarget?.closest("#primaryDemoLink");
      if (link) prepareNavigation(s, 2, "catalog.html");
    } else if (step.n === 3) {
      const button = pathTarget?.closest("[data-detail-slug]");
      if (button) {
        markDone(3);
        window.setTimeout(() => {
          const now = safeParseState();
          if (!now || now.step !== 3 || currentRoute() !== "catalog.html") return;
          saveState({ ...now, step: 4, phase: "active", source_route: "catalog.html", resume_route: "catalog.html" });
          renderFromState(true);
        }, 180);
      }
    } else if (step.n === 4) {
      const link = pathTarget?.closest(".catalog-dialog-actions a.btn-primary");
      if (link) prepareNavigation(s, 5, "index.html");
    } else if (step.n === 5) {
      if (pathTarget?.closest('[data-order-mode="custom"]')) markActionDone("注文方法の切替を確認しました。");
    } else if (step.n === 7) {
      const link = pathTarget?.closest('a[href^="member.html"]');
      if (link) prepareNavigation(s, 8, "member.html");
    } else if (step.n === 8) {
      if (pathTarget?.closest('[data-member-tab="addresses"]')) markActionDone("届け先タブを開きました。保存・削除は行わず次へ進めます。");
    } else if (step.n === 9) {
      if (currentRoute() === "member.html") {
        const link = pathTarget?.closest('a[href^="owner.html"]');
        if (link) prepareNavigation(s, 9, "owner.html");
      } else if (currentRoute() === "owner.html") {
        if (pathTarget?.closest("#mobileSidebarButton")) {
          window.setTimeout(() => resolveTargetWithTimeout(step, safeParseState() || s), 220);
        }
        if (pathTarget?.closest('[data-panel="system"]')) {
          markDone(9);
          saveState({ ...s, step: 10, phase: "active", source_route: "owner.html", resume_route: "owner.html", completed_steps: addCompleted(s, 9) });
          window.setTimeout(() => renderFromState(true), 180);
        }
      }
    } else if (step.n === 10) {
      if (currentRoute() === "owner.html") {
        const link = pathTarget?.closest('.owner-system-link[href^="system-check.html"]');
        if (link) prepareNavigation(s, 10, "system-check.html");
      } else if (currentRoute() === "system-check.html") {
        if (pathTarget?.closest("#runCheck")) markActionDone("読取専用検査を実行しました。First10を完了できます。");
        if (pathTarget?.closest("#runIntegration, #prepareDemo")) {
          stateRuntime.status.classList.remove("is-ok");
          stateRuntime.status.textContent = "このボタンは実書込み系です。First10では使用しません。読取専用の総合検査を使ってください。";
        }
      }
    }
  }

  function onDocumentInput(event) {
    const s = safeParseState();
    if (!s || s.phase !== "active") return;
    if (s.step === 2 && event.target instanceof Element && event.target.matches("#catalogSearch")) {
      if (String(event.target.value || "").trim()) markActionDone("検索による絞り込みを確認しました。次へ進めます。");
    }
  }

  function onDocumentChange(event) {
    const s = safeParseState();
    if (!s || s.phase !== "active") return;
    if (s.step === 6 && event.target instanceof Element && event.target.matches("#fulfillmentType")) {
      markActionDone("受取方法を確認しました。注文は送信せず次へ進めます。");
    }
  }

  function markActionDone(message) {
    stateRuntime.targetActionDone = true;
    stateRuntime.status.textContent = message;
    stateRuntime.status.classList.add("is-ok");
  }

  function markDone(stepNumber) {
    const s = safeParseState();
    if (!s) return;
    saveState({ ...s, completed_steps: addCompleted(s, stepNumber) });
  }

  function addCompleted(s, n) {
    return [...new Set([...(s.completed_steps || []), n])].sort((a,b) => a-b);
  }

  function prepareNavigation(s, nextStep, resumeRoute) {
    saveState({
      ...s,
      step: clampStep(nextStep),
      phase: "awaiting_navigation",
      source_route: currentRoute(),
      resume_route: sanitizeRoute(resumeRoute),
      completed_steps: addCompleted(s, s.step),
      last_focus_hint: "dproTutorialNext"
    });
  }

  function goNext() {
    const s = safeParseState();
    if (!s || s.phase !== "active") return;
    if (s.step === 10 && currentRoute() === "system-check.html") {
      completeTutorial();
      return;
    }

    if ([1,3,4,7].includes(s.step)) {
      stateRuntime.status.classList.remove("is-ok");
      stateRuntime.status.textContent = "このSTEPは実画面の強調されたボタン／リンクを操作すると安全に次画面へ進みます。Tutorialは代理クリックしません。";
      return;
    }
    if (s.step === 9 && currentRoute() === "member.html") {
      stateRuntime.status.classList.remove("is-ok");
      stateRuntime.status.textContent = "「オーナー」を実際に開いてください。ページ移動後もSTEP 9を再開します。";
      return;
    }
    if (s.step === 9 && currentRoute() === "owner.html") {
      stateRuntime.status.classList.remove("is-ok");
      stateRuntime.status.textContent = "「関連画面・検査」を実際に開くとSTEP 10へ進みます。";
      return;
    }
    if (s.step === 10 && currentRoute() === "owner.html") {
      stateRuntime.status.classList.remove("is-ok");
      stateRuntime.status.textContent = "「検査専用画面」を実際に開いてください。system-checkでSTEP 10を再開します。";
      return;
    }

    const nextStep = Math.min(10, s.step + 1);
    saveState({ ...s, step: nextStep, phase: "active", completed_steps: addCompleted(s, s.step), source_route: currentRoute(), resume_route: currentRoute() });
    renderFromState(true);
  }

  function goBack() {
    const s = safeParseState();
    if (!s || s.step <= 1) return;
    const previous = s.step - 1;
    const route = canonicalRouteForStep(previous);
    saveState({ ...s, step: previous, phase: "active", source_route: currentRoute(), resume_route: route });
    if (route !== currentRoute()) {
      location.href = `${route}?tutorial=resume`;
      return;
    }
    renderFromState(true);
  }

  function skipStep() {
    const s = safeParseState();
    if (!s) return;
    if (s.step >= 10) {
      completeTutorial();
      return;
    }
    const next = s.step + 1;
    saveState({ ...s, step: next, phase: "active", source_route: currentRoute(), resume_route: currentRoute(), completed_steps: addCompleted(s, s.step) });
    const nextRoute = canonicalRouteForStep(next);
    if (!routeMatchesStep(STEPS[next - 1], currentRoute(), s) && nextRoute !== currentRoute()) {
      location.href = `${nextRoute}?tutorial=resume`;
      return;
    }
    renderFromState(true);
  }

  function canonicalRouteForStep(n) {
    return ({1:"demo-guide.html",2:"catalog.html",3:"catalog.html",4:"catalog.html",5:"index.html",6:"index.html",7:"index.html",8:"member.html",9:"member.html",10:"owner.html"})[n] || "demo-guide.html";
  }

  function onKeyDown(event) {
    const s = safeParseState();
    if (!s || s.phase !== "active" || stateRuntime.root.hidden) return;
    if (event.key !== "Escape") return;
    if (applicationDialogOpen()) return;
    event.preventDefault();
    pauseTutorial();
  }

  function applicationDialogOpen() {
    return Boolean(document.querySelector("dialog[open], [role=dialog][aria-modal=true]:not(#dproTutorialRoot)"));
  }

  function restorePriorFocus() {
    const el = stateRuntime.previousFocus;
    if (el && el.isConnected && typeof el.focus === "function") {
      try { el.focus({ preventScroll: true }); return; } catch {}
    }
    const fallback = document.querySelector("main a, main button, main input, main select, main textarea");
    if (fallback instanceof HTMLElement) fallback.focus({ preventScroll: true });
  }

  function startDrag(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const handle = event.currentTarget;
    if (!(handle instanceof HTMLElement)) return;
    stateRuntime.drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      left: stateRuntime.root.getBoundingClientRect().left,
      top: stateRuntime.root.getBoundingClientRect().top
    };
    try { handle.setPointerCapture(event.pointerId); } catch {}
    handle.addEventListener("pointermove", onDragMove);
    handle.addEventListener("pointerup", endDrag, { once: true });
    handle.addEventListener("pointercancel", endDrag, { once: true });
    event.preventDefault();
  }

  function onDragMove(event) {
    const d = stateRuntime.drag;
    if (!d || event.pointerId !== d.pointerId) return;
    const dx = event.clientX - d.startX;
    const dy = event.clientY - d.startY;
    stateRuntime.root.style.left = `${d.left + dx}px`;
    stateRuntime.root.style.top = `${d.top + dy}px`;
    stateRuntime.root.style.right = "auto";
    stateRuntime.root.style.bottom = "auto";
    clampCard();
  }

  function endDrag(event) {
    const handle = event.currentTarget;
    if (handle instanceof HTMLElement) {
      handle.removeEventListener("pointermove", onDragMove);
      try { handle.releasePointerCapture(event.pointerId); } catch {}
    }
    stateRuntime.drag = null;
    clampCard();
  }

  function resetCardPosition() {
    const root = stateRuntime.root;
    if (!root || root.hidden) return;
    const vp = viewportRect();
    const target = stateRuntime.target;
    const width = Math.min(410, Math.max(280, vp.width - SAFE_GAP * 2));
    root.style.width = `${width}px`;
    root.style.right = "auto";
    root.style.bottom = "auto";
    root.style.left = `${vp.left + vp.width - width - SAFE_GAP}px`;
    root.style.top = `${vp.top + SAFE_GAP}px`;
    if (target && isVisible(target)) {
      const tr = target.getBoundingClientRect();
      const cardRect = root.getBoundingClientRect();
      const below = tr.bottom + TARGET_GAP;
      const above = tr.top - TARGET_GAP - cardRect.height;
      if (below + cardRect.height <= vp.bottom - SAFE_GAP) root.style.top = `${below}px`;
      else if (above >= vp.top + SAFE_GAP) root.style.top = `${above}px`;
    }
  }

  function clampCard() {
    const root = stateRuntime.root;
    if (!root || root.hidden) return;
    const vp = viewportRect();
    const safe = safeViewportRect(vp);
    const compact = Boolean(stateRuntime.target?.closest?.(".owner-sidebar, dialog") && vp.width < 400);
    root.classList.toggle("dpro-tutorial-compact", compact);
    const rect = root.getBoundingClientRect();
    const maxWidth = Math.max(0, safe.width - SAFE_GAP * 2);
    if (rect.width > maxWidth) root.style.width = `${maxWidth}px`;
    const r2 = root.getBoundingClientRect();
    const minLeft = safe.left + SAFE_GAP;
    const maxLeft = Math.max(minLeft, safe.right - r2.width - SAFE_GAP);
    const minTop = safe.top + SAFE_GAP;
    const maxTop = Math.max(minTop, safe.bottom - r2.height - SAFE_GAP);
    const left = Math.min(Math.max(r2.left, minLeft), maxLeft);
    const top = Math.min(Math.max(r2.top, minTop), maxTop);
    root.style.left = `${left}px`;
    root.style.top = `${top}px`;
    root.style.right = "auto";
    root.style.bottom = "auto";
  }

  function safeViewportRect(vp) {
    let top = vp.top;
    let bottom = vp.bottom;
    const topbar = document.querySelector(".topbar");
    if (topbar && isVisible(topbar)) {
      const pos = getComputedStyle(topbar).position;
      if (pos === "fixed" || pos === "sticky") {
        const r = topbar.getBoundingClientRect();
        if (r.top <= vp.top + 4) top = Math.max(top, r.bottom);
      }
    }
    const mobileNav = document.querySelector(".mobile-bottom-nav, .staff-mobile-mode-nav");
    if (mobileNav && isVisible(mobileNav)) {
      const pos = getComputedStyle(mobileNav).position;
      if (pos === "fixed" || pos === "sticky") {
        const r = mobileNav.getBoundingClientRect();
        if (r.bottom >= vp.bottom - 4) bottom = Math.min(bottom, r.top);
      }
    }
    if (bottom - top < 220) { top = vp.top; bottom = vp.bottom; }
    return { left: vp.left, right: vp.right, top, bottom, width: vp.width, height: bottom - top };
  }

  function viewportRect() {
    const vv = window.visualViewport;
    if (vv) {
      return { left: vv.offsetLeft, top: vv.offsetTop, width: vv.width, height: vv.height, right: vv.offsetLeft + vv.width, bottom: vv.offsetTop + vv.height };
    }
    const de = document.documentElement;
    const width = de.clientWidth || window.innerWidth;
    const height = de.clientHeight || window.innerHeight;
    return { left: 0, top: 0, width, height, right: width, bottom: height };
  }

  function scheduleLayout() {
    if (stateRuntime.layoutFrame) cancelAnimationFrame(stateRuntime.layoutFrame);
    stateRuntime.layoutFrame = requestAnimationFrame(() => {
      stateRuntime.layoutFrame = 0;
      updateHighlight();
      clampCard();
    });
  }

  function updateHighlight() {
    const target = stateRuntime.target;
    const highlight = stateRuntime.highlight;
    if (!target || !target.isConnected || !isVisible(target) || stateRuntime.root.hidden) {
      highlight.hidden = true;
      return;
    }
    const r = target.getBoundingClientRect();
    const pad = 5;
    highlight.hidden = false;
    highlight.style.left = `${Math.max(0, r.left - pad)}px`;
    highlight.style.top = `${Math.max(0, r.top - pad)}px`;
    highlight.style.width = `${Math.max(0, r.width + pad * 2)}px`;
    highlight.style.height = `${Math.max(0, r.height + pad * 2)}px`;
    const s = safeParseState();
    highlight.dataset.label = s ? `STEP ${s.step}` : "Tutorial";
  }

  function prefersReducedMotion() {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
  }

  window.DPROFlowerTutorial = Object.freeze({
    start() {
      saveState(makeState(1, "active"));
      if (currentRoute() !== "demo-guide.html") location.href = "demo-guide.html?tutorial=resume";
      else renderFromState(true);
    },
    resume() {
      const s = safeParseState();
      if (!s || s.phase === "complete") return this.start();
      saveState({ ...s, phase: "active" });
      const route = s.resume_route || canonicalRouteForStep(s.step);
      if (route && route !== currentRoute()) location.href = `${route}?tutorial=resume`;
      else renderFromState(true);
    },
    replay: replayTutorial,
    close: pauseTutorial,
    getState: safeParseState,
    steps: STEPS.map(({ n, title }) => ({ n, title })),
    version: TUTORIAL_FILES_VERSION
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
