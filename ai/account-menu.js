// ===== 用户菜单功能 =====
const settingsBtn = document.getElementById("settingsBtn");
const logoutBtn = document.getElementById("logoutBtn");

if (settingsBtn) {
  settingsBtn.onclick = () => {
    window.location.href = "ai_settings.html";
  };
}

if (logoutBtn) {
  logoutBtn.onclick = async () => {
    if (!confirm("确定退出登录？")) return;

    const sessions = window.SunlandWebSession;
    const token = localStorage.getItem("token");
    if (sessions) {
      logoutBtn.disabled = true;
      try {
        const result = await sessions.logout(token);
        if (!result.cleared) return;
        if (!result.revoked) alert(window.SunlandWebDevices.text('logoutError'));
      } finally { logoutBtn.disabled = false; }
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    window.clearVerifiedSession?.();

    location.reload();
  };
}
window.addEventListener("error", hideLoadingFromClassic);
window.addEventListener("unhandledrejection", hideLoadingFromClassic);
window.addEventListener("load", () => {
  document.body.classList.remove("preload");
});
