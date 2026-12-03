window.DPRO_FLOWER_CONFIG = Object.freeze({
  APP_NAME: "DPRO フラワーショップ",
  APP_SUBTITLE: "注文・制作・配達・記念日フォローをLINEで一元管理",
  API_BASE_URL: "https://cbknucemarcpbscirzyv.supabase.co/functions/v1/flower-product-ready-v2",
  SHOP_CODE: "dpro_flower_demo",
  DEMO_ADMIN_CODE: "1234",
  DEMO_LINE_USER_ID: "U_DEMO_FLOWER_001",
  VERSION: "FLOWER-PRODUCT-READY-R2-20260825"
});

/* DPRO FLOWER PRODUCT READY R2 browser compatibility layer */
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const DPRO = window.DPRO;
  const cfg = window.DPRO_FLOWER_CONFIG;
  if (!DPRO || !cfg) return;

  const path = String(location.pathname || "").toLowerCase();
  const isStaffPage = path.endsWith("/staff.html") || path.endsWith("/staff");
  const isOwnerPage = path.endsWith("/owner.html") || path.endsWith("/owner");
  const STAFF_CODE_KEY = "dpro_flower_staff_code";
  const STAFF_TOKEN_KEY = "dpro_flower_staff_token";
  const OWNER_TOKEN_KEY = "dpro_flower_owner_token";
  const productionStaff = isStaffPage && !DPRO.isDemo() && /^[A-Za-z0-9_-]{1,100}$/.test(cfg.SHOP_CODE) && !/_demo$/i.test(cfg.SHOP_CODE);
  const demoStaff = isStaffPage && DPRO.isDemo() && cfg.SHOP_CODE === "dpro_flower_demo";
  let productionStaffToken = "";
  DPRO.isProductionStaffCandidate = () => productionStaff;
  DPRO.revokeProductionStaff = async () => {
    const token=productionStaffToken;productionStaffToken="";
    sessionStorage.removeItem(STAFF_TOKEN_KEY);sessionStorage.removeItem(STAFF_CODE_KEY);
    if(!token)return;
    return originalApi("/api/staff/session?"+new URLSearchParams({shop_code:cfg.SHOP_CODE}),{method:"DELETE",headers:{"x-staff-token":token}});
  };

  const originalApi = DPRO.api.bind(DPRO);
  const originalGetAdminCode = DPRO.getAdminCode.bind(DPRO);
  const originalSaveAdminCode = DPRO.saveAdminCode.bind(DPRO);
  const originalClearAdminCode = DPRO.clearAdminCode.bind(DPRO);

  DPRO.normalizePhone = function normalizePhoneR2(value) {
    const map = {"０":"0","１":"1","２":"2","３":"3","４":"4","５":"5","６":"6","７":"7","８":"8","９":"9"};
    let text = String(value || "").replace(/[０-９]/g, c => map[c]);
    text = text.replace(/\D/g, "");
    if (/^0081[1-9]/.test(text)) text = `0${text.slice(4)}`;
    else if (/^81[1-9]/.test(text)) text = `0${text.slice(2)}`;
    return text;
  };

  DPRO.getAdminCode = function getAdminCodeR2() {
    if (isStaffPage) {
      return demoStaff ? (sessionStorage.getItem(STAFF_CODE_KEY) || "DESIGNER01") : "";
    }
    if (!DPRO.isDemo()) return "";
    return originalGetAdminCode();
  };

  DPRO.saveAdminCode = function saveAdminCodeR2(code) {
    if (isStaffPage) {
      if (demoStaff) sessionStorage.setItem(STAFF_CODE_KEY, String(code || ""));
      return;
    }
    if (!DPRO.isDemo()) return;
    originalSaveAdminCode(code);
  };

  DPRO.clearAdminCode = function clearAdminCodeR2() {
    if (isStaffPage) {
      sessionStorage.removeItem(STAFF_CODE_KEY);
      sessionStorage.removeItem(STAFF_TOKEN_KEY);
      return;
    }
    sessionStorage.removeItem(OWNER_TOKEN_KEY);
    originalClearAdminCode();
  };

  DPRO.api = async function apiR2(requestPath, options = {}) {
    if (options.admin && isStaffPage) {
      if (!productionStaff && !demoStaff) throw new Error("店舗の接続設定を確認してください。");
      if (productionStaff) {
        if (requestPath !== "/api/admin/login") throw new Error("本番業務APIは契約前準備中です。");
        const staffCode=String(options.adminCode||"").trim();
        const keyInput=document.querySelector("#staffAccessKey");
        const accessKey=String(keyInput?.value||"").trim();
        if(!/^[A-Za-z0-9_-]{1,32}$/.test(staffCode)||!/^[0-9a-f]{32}$/.test(accessKey))throw new Error("スタッフコードと32文字の認証キーを入力してください。");
        keyInput.value="";productionStaffToken="";
        const data=await originalApi("/api/staff/session?"+new URLSearchParams({shop_code:cfg.SHOP_CODE}),{method:"POST",body:{shop_code:cfg.SHOP_CODE,staff_code:staffCode,access_key:accessKey,ttl_minutes:480}});
        if(data.ok!==true||data.demo!==false||data.shop_code!==cfg.SHOP_CODE||typeof data.token!=="string"||!/^[0-9a-f]{64}$/.test(data.token))throw new Error("スタッフ認証を確認できませんでした。");
        productionStaffToken=data.token;
        return data;
      }
      if (requestPath === "/api/admin/login") {
        const staffCode = String(options.adminCode || DPRO.getAdminCode() || "").trim();
        if (!staffCode) throw new Error("スタッフコードを入力してください。");
        const data = await originalApi("/api/staff/session", {
          method: "POST",
          body: { shop_code: cfg.SHOP_CODE, staff_code: staffCode, ttl_minutes: 480 }
        });
        if (!data?.token) throw new Error("スタッフセッションを開始できませんでした。");
        sessionStorage.setItem(STAFF_TOKEN_KEY, data.token);
        sessionStorage.setItem(STAFF_CODE_KEY, staffCode);
        return data;
      }

      const token = sessionStorage.getItem(STAFF_TOKEN_KEY) || "";
      if (!token) throw new Error("スタッフ認証が必要です。");
      return originalApi(requestPath, {
        ...options,
        admin: false,
        headers: { ...(options.headers || {}), "x-staff-token": token }
      });
    }

    if (options.admin && !DPRO.isDemo()) {
      if (requestPath === "/api/admin/login") {
        const code = String(options.adminCode || "").trim();
        if (!code) throw new Error("管理コードを入力してください。");
        const data = await originalApi("/api/owner/session", {
          method: "POST",
          body: { shop_code: cfg.SHOP_CODE, code, ttl_minutes: 480 }
        });
        if (!data?.token) throw new Error("オーナーセッションを開始できませんでした。");
        sessionStorage.setItem(OWNER_TOKEN_KEY, data.token);
        return data;
      }

      const token = sessionStorage.getItem(OWNER_TOKEN_KEY) || "";
      if (!token) throw new Error("オーナー認証が必要です。");
      return originalApi(requestPath, {
        ...options,
        admin: false,
        headers: { ...(options.headers || {}), "authorization": `Bearer ${token}` }
      });
    }

    return originalApi(requestPath, options);
  };

  if (isStaffPage) {
    const input = document.querySelector("#adminCode");
    if (input) {
      input.type = "text";
      input.inputMode = "text";
      input.autocomplete = "username";
      input.placeholder = "スタッフコード";
      input.setAttribute("aria-label", "スタッフコード");
    }

    const keyInput=document.querySelector("#staffAccessKey");
    if(keyInput)keyInput.classList.toggle("hidden",!productionStaff);
    if(productionStaff){sessionStorage.removeItem(STAFF_TOKEN_KEY);sessionStorage.removeItem(STAFF_CODE_KEY);}
    const loginCard = document.querySelector(".staff-login-card");
    if (loginCard && DPRO.isDemo() && !loginCard.querySelector("[data-r2-staff-help]")) {
      const help = document.createElement("div");
      help.dataset.r2StaffHelp = "1";
      help.className = "help";
      help.textContent = "デモ用スタッフコード：DESIGNER01 / DELIVERY01 / OWNER（個別セッションで権限を分離）";
      const alert = loginCard.querySelector("#loginAlert");
      loginCard.insertBefore(help, alert || null);
    }

    const revokeStaff = () => {
      if(productionStaff){DPRO.revokeProductionStaff().catch(()=>{});return;}
      const token = sessionStorage.getItem(STAFF_TOKEN_KEY) || "";
      sessionStorage.removeItem(STAFF_TOKEN_KEY);
      if (!token) return;
      originalApi("/api/staff/session", { method: "DELETE", headers: { "x-staff-token": token } }).catch(() => {});
    };
    document.querySelector("#logoutButton")?.addEventListener("click", revokeStaff, { capture: true });
    document.querySelector("#clearCodeButton")?.addEventListener("click", revokeStaff, { capture: true });
  }

  if (isOwnerPage && !DPRO.isDemo()) {
    const revokeOwner = () => {
      const token = sessionStorage.getItem(OWNER_TOKEN_KEY) || "";
      sessionStorage.removeItem(OWNER_TOKEN_KEY);
      if (!token) return;
      originalApi("/api/owner/session", { method: "DELETE", headers: { "authorization": `Bearer ${token}` } }).catch(() => {});
    };
    document.querySelector("#logoutButton")?.addEventListener("click", revokeOwner, { capture: true });
    document.querySelector("#clearCodeButton")?.addEventListener("click", revokeOwner, { capture: true });
  }
});

/* DPRO TUTORIAL STANDARD V1.1 / FLOWER R3 additive loader */
(() => {
  "use strict";
  const route = String(location.pathname || "").split("/").pop() || "index.html";
  const enabledRoutes = new Set(["catalog.html", "index.html", "member.html", "owner.html", "system-check.html"]);
  if (!enabledRoutes.has(route)) return;
  if (!document.querySelector('link[data-dpro-tutorial="flower"]')) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "tutorial.css?v=FLOWER-TUTORIAL-R3.1-20260827";
    link.dataset.dproTutorial = "flower";
    document.head.appendChild(link);
  }
  if (!document.querySelector('script[data-dpro-tutorial="flower"]')) {
    const script = document.createElement("script");
    script.src = "tutorial.js?v=FLOWER-TUTORIAL-R3.1-20260827";
    script.dataset.dproTutorial = "flower";
    document.head.appendChild(script);
  }
})();
