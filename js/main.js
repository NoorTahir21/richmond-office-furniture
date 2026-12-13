// Entry point for every template: renders shared header/footer, then the template module named in <body data-template>.
import { getSettings, getNavigation, applySeo } from "./lib/data.js";
import { renderHeader } from "./components/header.js";
import { renderFooter } from "./components/footer.js";
import { renderChat } from "./components/chat.js";
import { bindForms } from "./components/forms.js";
import { bindCardActions } from "./components/card-actions.js";

const templates = import.meta.glob("./templates/*.js");

async function boot() {
  const [settings, nav] = await Promise.all([getSettings(), getNavigation()]);
  const ctx = { settings, nav };
  renderHeader(document.getElementById("site-header"), ctx);
  renderFooter(document.getElementById("site-footer"), ctx);
  renderChat(document.body);
  bindCardActions();
  const name = document.body.dataset.template;
  const load = templates[`./templates/${name}.js`];
  if (load) await (await load()).default(document.getElementById("main"), ctx);
  applySeo({});
  bindForms(document);
}

boot().catch((e) => {
  console.error(e);
});
