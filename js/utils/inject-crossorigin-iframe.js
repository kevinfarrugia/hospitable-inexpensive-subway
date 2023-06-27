export function injectCrossOriginIframe ({ target }) {
  const iframeEl = document.createElement("iframe");
  iframeEl.src = "https://bad-iframe.glitch.me/";
  iframeEl.crossOrigin = "anonymous";
  
  document.body.append(iframeEl);
  target.setAttribute("disabled", true);
}