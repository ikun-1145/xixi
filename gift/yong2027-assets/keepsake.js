(function () {
  "use strict";

  const title = document.getElementById("clock-title");
  const midnight = Date.parse(title.querySelector("time").dateTime);
  const digits = document.getElementById("clock-digits");
  const values = digits.querySelectorAll("strong");
  const zone = document.getElementById("clock-zone");
  const tap = document.querySelector(".gift-tap");
  const sparkles = document.querySelector(".sparkles");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let timeout;
  let countedDown = false;

  function updateMotion() {
    tap.hidden = motion.matches || typeof tap.animate !== "function";
    if (tap.hidden) sparkles.replaceChildren();
  }

  function celebrate() {
    if (tap.hidden || sparkles.firstChild) return;

    for (let index = 0; index < 6; index++) {
      const star = document.createElement("span");
      star.className = "particle";
      star.textContent = index % 2 ? "✧" : "✦";
      sparkles.append(star);
      const angle = index * Math.PI / 3;
      const across = Math.cos(angle) * 99;
      const down = Math.sin(angle) * 75 - 9;
      const animation = star.animate([
        { transform: "scale(.5)", opacity: 0 },
        { transform: `translate(${across * .7}px, ${down * .7}px)`, opacity: .9, offset: .52 },
        { transform: `translate(${across}px, ${down}px) scale(.65)`, opacity: 0 },
      ], { duration: 620, easing: "ease-out" });
      animation.onfinish = () => star.remove();
    }
  }

  function updateClock() {
    clearTimeout(timeout);
    const remaining = midnight - Date.now();
    if (remaining <= 0) {
      title.textContent = "2027，新年快乐！";
      digits.hidden = true;
      zone.hidden = true;
      document.removeEventListener("visibilitychange", updateClock);
      if (countedDown && !document.hidden && remaining > -5000) celebrate();
      return;
    }

    if (!countedDown) {
      title.textContent = "距新年还有";
      digits.hidden = false;
      countedDown = true;
    }
    const seconds = Math.ceil(remaining / 1000);
    const parts = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
    values.forEach((value, index) => {
      const text = String(parts[index]).padStart(index === 0 ? 1 : 2, "0");
      if (value.textContent !== text) value.textContent = text;
    });
    if (!document.hidden) timeout = setTimeout(updateClock, remaining % 1000 || 1000);
  }

  updateMotion();
  if (motion.addEventListener) motion.addEventListener("change", updateMotion);
  else if (motion.addListener) motion.addListener(updateMotion);
  tap.addEventListener("click", celebrate);
  document.addEventListener("visibilitychange", updateClock);
  updateClock();
}());
