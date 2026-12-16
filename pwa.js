(() => {
  if (location.protocol === "file:" || !window.isSecureContext) return;
  const panel = document.querySelector("#appPanel");
  const install = document.querySelector("#installApp");
  const hint = document.querySelector("#installHint");
  const status = document.querySelector("#offlineState");
  panel.hidden = false;
  const standalone = matchMedia("(display-mode: standalone)");
  const installed = () => {
    install.hidden = true;
    hint.hidden = true;
  };
  if (standalone.matches || navigator.standalone) installed();
  let pending;
  window.addEventListener("appinstalled", installed);
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    pending = event;
    hint.hidden = true;
  });
  install.onclick = async () => {
    if (pending) {
      const request = pending;
      pending = null;
      try {
        await request.prompt();
        if ((await request.userChoice).outcome === "accepted") installed();
        return;
      } catch {}
    }
    hint.hidden = !hint.hidden;
    if (!hint.hidden) hint.scrollIntoView({ block: "nearest" });
  };
  const unavailable = () => (status.textContent = "Offline belum tersedia");
  if (!("serviceWorker" in navigator)) return unavailable();
  const workers = navigator.serviceWorker;
  const check = async () => {
    const registration = await workers.ready;
    const channel = new MessageChannel();
    channel.port1.onmessage = ({ data }) => {
      if (data) status.textContent = "Siap offline";
      else unavailable();
      channel.port1.close();
    };
    registration.active?.postMessage("offline-check", [channel.port2]);
  };
  workers.addEventListener("controllerchange", check);
  workers
    .register("./sw.js", { updateViaCache: "none" })
    .then(check)
    .catch(unavailable);
})();
