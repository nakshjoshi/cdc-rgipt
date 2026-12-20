const el = (s) => document.querySelector(s),
  login = el("#login"),
  control = el("#control"),
  menu = el("select"),
  statusBox = el("[role=status]");
let auth = "",
  items = [];
async function send(path, body) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: auth },
    body: JSON.stringify(body),
  });
  if (!res.ok)
    throw Error(
      res.status === 401
        ? "Check your operator ID and password."
        : "Unable to confirm. Check active withdrawals before retrying.",
    );
  return res.json();
}
async function load() {
  const state = await send("/status", {});
  login.hidden = true;
  login.reset();
  control.hidden = false;
  control.reset();
  items = state.items;
  menu.replaceChildren(
    new Option("Choose an item", ""),
    ...items.map((v, i) => new Option(v.label, i)),
  );
  el("output").textContent = "";
  el("h2").hidden = !state.active.length;
  el("ul").replaceChildren(
    ...state.active.map((v) => {
      const li = document.createElement("li");
      li.textContent = [v.group, v.key, v.field, v.at]
        .filter(Boolean)
        .join(" · ");
      return li;
    }),
  );
}
menu.onchange = () => {
  el("output").textContent =
    items[menu.value]?.links.map((key) => "/media/" + key).join(" · ") || "";
  el("[type=checkbox]").checked = false;
};
login.onsubmit = async (e) => {
  e.preventDefault();
  const input = new FormData(login);
  auth = "Basic " + btoa(input.get("user") + ":" + input.get("password"));
  try {
    await load();
    statusBox.textContent = "";
  } catch (e) {
    statusBox.textContent = e.message;
  }
};
control.onsubmit = async (e) => {
  e.preventDefault();
  const { group, key, field } = items[menu.value];
  const input = {
    group,
    key,
    field,
    reason: new FormData(control).get("reason"),
  };
  const start = Date.now();
  el(".danger").disabled = true;
  try {
    statusBox.textContent = "Checking the public site…";
    let result = await send("/withdrawals", input);
    while (!result.verified && Date.now() - start < 55000) {
      statusBox.textContent = "Withdrawal recorded. Verification pending.";
      await new Promise((r) => setTimeout(r, 3000));
      result = await send("/withdrawals", input);
    }
    statusBox.textContent = result.verified
      ? "Verified on the public site. Accepted at " + result.at
      : "Withdrawal recorded. Verification failed. Alert the CDC administrator immediately.";
    await load();
  } catch (e) {
    statusBox.textContent = e.message;
  } finally {
    el(".danger").disabled = false;
  }
};
el("#exit").onclick = () => location.reload();
