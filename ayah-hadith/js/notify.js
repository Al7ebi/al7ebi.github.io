/* الإشعارات والنغمات. النغمات تُولَّد بـ Web Audio بدون أي ملف صوتي */
"use strict";
const Notify = (() => {
  let ctx;
  const TONES = {
    calm:  { wave: "sine",     notes: [[440, 0, 1.8], [554.37, .35, 1.8], [659.25, .7, 2.4]] },
    chime: { wave: "triangle", notes: [[1318.5, 0, .7], [1760, .16, .9]] },
  };

  function audio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx ??= new AC();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function play(name) {
    const tone = TONES[name], ac = tone && audio();
    if (!ac) return;
    for (const [freq, at, len] of tone.notes) {
      const osc = ac.createOscillator(), gain = ac.createGain(), t = ac.currentTime + .05 + at;
      osc.type = tone.wave; osc.frequency.value = freq;
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(.22, t + .03);
      gain.gain.exponentialRampToValueAtTime(.0001, t + len);
      osc.connect(gain).connect(ac.destination);
      osc.start(t); osc.stop(t + len + .05);
    }
  }

  const supported = () => "Notification" in window;

  async function ask() {
    if (!supported()) return "unsupported";
    if (Notification.permission !== "default") return Notification.permission;
    try { return await Notification.requestPermission(); } catch { return "denied"; }
  }

  /* النغمة نشغّلها بأنفسنا، فنطلب من النظام إشعاراً بلا صوت حتى لا يتكرر */
  async function show(title, body) {
    if (!supported() || Notification.permission !== "granted") return false;
    const opt = { body, icon: "icons/icon-192.png", badge: "icons/badge.png", tag: "ayah-hadith", lang: "ar", dir: "rtl", silent: true };
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) await reg.showNotification(title, opt); else new Notification(title, opt);
      return true;
    } catch { return false; }
  }

  return { play, ask, show, supported, unlock: audio };
})();
