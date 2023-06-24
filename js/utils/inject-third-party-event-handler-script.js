export function injectThirdPartyEventHandlerScript ({ target }) {
  const scriptEl = document.createElement("script");
  scriptEl.src = "https://bad-iframe.glitch.me/events.js";
  scriptEl.crossOrigin = "anonymous";
  scriptEl.type = "module";
  
  document.body.append(scriptEl);
  target.setAttribute("disabled", true);
}