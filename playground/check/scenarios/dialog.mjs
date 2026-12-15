// 中に置く部品、重ねた Dialog、制御、開いたまま外すときなど。画面は react/pages/dialog.tsx（起動は react/serve.sh）
const b = (p, n) => p.getByRole("button", { name: n, exact: true });
export const scenarios = {};
export const snapshot = () => {
  const n = (e) =>
    !e
      ? "-"
      : e === document.body
        ? "body"
        : e.getAttribute("aria-label") ||
          (e.dataset.scope ? e.dataset.scope + "/" + e.dataset.part : "") +
            ":" +
            (e.textContent || "").trim().slice(0, 12);
  const ds = [...document.querySelectorAll("dialog[data-scope=dialog]")]
    .map((d) => (d.open ? "O" : "c") + (d.matches(":modal") ? "M" : ""))
    .join("");
  const pops = [
    ...document.querySelectorAll("[data-part=content]:not([data-scope=dialog])"),
  ]
    .filter(
      (e) =>
        e.dataset.state === "open" ||
        e.matches(":popover-open, dialog[data-scope=drawer][open]"),
    )
    .map((e) => {
      const r = e.getBoundingClientRect();
      const x = document.elementFromPoint(
        r.x + r.width / 2,
        r.y + Math.min(r.height / 2, 20),
      );
      return (
        e.dataset.scope +
        (r.width > 0 && x && e.contains(x) ? "+top" : "+HIDDEN") +
        (e.closest("dialog[data-scope=dialog]") ? "+inDialog" : "+body")
      );
    })
    .join();
  const t = [...document.querySelectorAll("[data-scope=toast][data-part=root]")]
    .map((e) => {
      const r = e.getBoundingClientRect();
      const x = document.elementFromPoint(r.x + 20, r.y + r.height / 2);
      const d = e.closest("dialog");
      return (
        (x && e.contains(x) ? "top" : "HIDDEN") +
        "@" +
        (d ? [...document.querySelectorAll("dialog")].indexOf(d) : "body")
      );
    })
    .join();
  return [
    ds || "none",
    n(document.activeElement),
    pops,
    t && "toast:" + t,
    "log:" + (window.log ?? []).join(),
    getComputedStyle(document.documentElement).overflowY,
  ].join(" | ");
};
const openSub = {
  select: (p) => p.locator("[data-scope=select][data-part=trigger]").click(),
  combobox: (p) => p.locator("[data-scope=combobox][data-part=input]").click(),
  menu: (p) => b(p, "Actions").click(),
  popover: (p) => b(p, "Display").click(),
  date: (p) => p.locator("[data-scope=date-picker][data-part=trigger]").click(),
  color: (p) =>
    p.locator("[data-scope=color-picker][data-part=trigger]").click(),
  drawer: (p) => b(p, "Edit profile").click(),
  tooltip: (p) => p.getByRole("button", { name: "Notifications" }).hover(),
  tags: (p) => p.locator("[data-scope=tags-input][data-part=input]").click(),
};
const pick = {
  select: (p) => p.getByRole("option", { name: "Vue" }).click(),
  combobox: (p) => p.getByRole("option", { name: "Vue" }).click(),
  menu: (p) => p.getByRole("menuitem", { name: "Settings" }).click(),
  date: (p) =>
    p
      .locator("[data-scope=date-picker][data-part=table-cell-trigger]")
      .nth(15)
      .click(),
  drawer: (p) => b(p, "Save").click(),
  tags: async (p) => {
    await p.keyboard.type("abc");
    await p.keyboard.press("Enter");
  },
};
const esc = (p) => p.keyboard.press("Escape");
const out = (p) => p.mouse.click(5, 700);
const tab = (p) => p.keyboard.press("Tab");
for (const k in openSub)
  for (const nm of ["", "&nonmodal"]) {
    scenarios[k + nm + " esc"] = {
      path: `/?page=dialog&case=${k}${nm}`,
      steps: [
        ["open", (p) => b(p, "open").click()],
        ["sub", openSub[k]],
        ["esc", esc],
        ["esc2", esc],
        ["esc3", esc],
      ],
    };
    if (pick[k])
      scenarios[k + nm + " pick"] = {
        path: `/?page=dialog&case=${k}${nm}`,
        steps: [
          ["open", (p) => b(p, "open").click()],
          ["sub", openSub[k]],
          ["pick", pick[k]],
          ["esc", esc],
          ["esc2", esc],
        ],
      };
    scenarios[k + nm + " outside"] = {
      path: `/?page=dialog&case=${k}${nm}`,
      steps: [
        ["open", (p) => b(p, "open").click()],
        ["sub", openSub[k]],
        ["out", out],
        ["out2", out],
        [
          "reopen",
          async (p) => {
            if ((await p.locator("dialog[open]").count()) === 0)
              await b(p, "open").click();
          },
        ],
      ],
    };
  }
const key = (n) => async (p) => {
    await b(p, n).focus();
    await p.keyboard.press("Enter");
  },
  clk = (n) => (p) => b(p, n).click();
for (const [m, a] of [
  ["mouse", clk],
  ["key", key],
]) {
  scenarios["toast inside " + m] = {
    path: "/?page=dialog&case=toast",
    steps: [
      ["o", a("open")],
      ["t", a("toast inside")],
      ["o2", a("open2")],
      ["t2", a("toast inner")],
      ["c2", a("close2")],
      ["esc", esc],
      ["o", a("open")],
      ["esc", esc],
    ],
  };
  scenarios["toast outside " + m] = {
    path: "/?page=dialog&case=toast",
    steps: [
      ["t", a("toast outside")],
      ["o", a("open")],
      ["o2", a("open2")],
      ["esc", esc],
      ["esc", esc],
    ],
  };
  scenarios["toast with close " + m] = {
    path: "/?page=dialog&case=toast",
    steps: [
      ["o", a("open")],
      ["c", a("close")],
    ],
  };
  scenarios["nested " + m] = {
    path: "/?page=dialog&case=toast",
    steps: [
      ["o", a("open")],
      ["o2", a("open2")],
      ["out", out],
      ["out", out],
    ],
  };
  scenarios["controlled " + m] = {
    path: "/?page=dialog&case=controlled",
    steps: [
      ["o", a("open")],
      ["lock", a("lock")],
      ["esc", esc],
      ["close", a("close")],
      ["unlock", a("lock")],
      ["close", a("close")],
      ["o", a("open")],
      ["set", a("set false")],
    ],
  };
  scenarios["controlled remove " + m] = {
    path: "/?page=dialog&case=controlled",
    steps: [
      ["o", a("open")],
      ["rm", a("remove")],
    ],
  };
  scenarios["mounted " + m] = {
    path: "/?page=dialog&case=mounted",
    steps: [
      ["o", a("open")],
      ["rm", a("remove")],
      ["o", a("open")],
      ["esc", esc],
    ],
  };
  scenarios["alert " + m] = {
    path: "/?page=dialog&case=alert",
    steps: [
      ["o", a("open")],
      ["out", out],
      ["tab", tab],
      ["esc", esc],
      ["o", a("open")],
      ["close", a("close")],
    ],
  };
  scenarios["form " + m] = {
    path: "/?page=dialog&case=form",
    steps: [
      ["o", a("open")],
      ["save", a("save")],
      ["o", a("open")],
      ["close", a("close")],
      ["o", a("open")],
      ["esc", esc],
    ],
  };
  scenarios["formre " + m] = {
    path: "/?page=dialog&case=formre",
    steps: [
      ["o", a("open")],
      ["save", a("save")],
      ["re", a("rerender")],
      ["o", a("open")],
      ["refuse", a("refuse")],
      ["save", a("save")],
      ["re", a("rerender")],
    ],
  };
  scenarios["dyn " + m] = {
    path: "/?page=dialog&case=dyn",
    steps: [
      ["o", a("open")],
      ["none", a("toggle closedby")],
      ["esc", esc],
      ["out", out],
      ["any", a("toggle closedby")],
      ["veto", a("toggle veto")],
      ["esc", esc],
      ["veto", a("toggle veto")],
      ["esc", esc],
      ["o", a("open")],
      ["out", out],
    ],
  };
}
// 中の Dialog を開いたまま、外側だけを閉じる
for (const [name, ...steps] of [
  ["set", "open", "open2", "close outer", "after", "open", "open2"],
  ["form", "open", "open2", "submit outer", "after", "open", "open2"],
  ["3 つ", "open", "open2", "open3", "close all", "after", "open"],
])
  scenarios["outer only " + name] = {
    path: "/?page=dialog&case=outerOnly",
    steps: steps.map((n) => [n, clk(n)]),
  };
// 中の Dialog の open を true のままにする。after が押せれば、ページは操作できる
for (const [name, page, ...steps] of [
  ["kept", "innerKept", "open", "open2", "submit outer", "after", "open", "allow", "close2", "open2"],
  ["first", "innerFirst", "after", "open", "allow", "close2", "open2"],
  ["removed", "nestedRemoved", "open", "open2", "remove"],
])
  scenarios["inner " + name] = {
    path: "/?page=dialog&case=" + page,
    steps: steps.map((n) => [n, clk(n)]),
  };
// 閉じるのを断っているとき。Chromium は、間に操作の無い 2 回目の Esc を止めさせず、<dialog> を閉じる。
// 手順を分けると、間の page.evaluate が操作と見なされて起きないので、1 つの手順で続けて押す
const escTwice = async (p) => {
  await esc(p);
  await esc(p);
};
scenarios["controlled esc twice"] = {
  path: "/?page=dialog&case=controlled",
  steps: [["o", clk("open")], ["lock", clk("lock")], ["esc2", escTwice], ["esc2", escTwice], ["unlock", clk("lock")], ["esc", esc], ["o", clk("open")]],
};
scenarios["form enter"] = {
  path: "/?page=dialog&case=form",
  steps: [
    ["o", clk("open")],
    [
      "enter",
      async (p) => {
        await p.getByLabel("name").focus();
        await p.keyboard.press("Enter");
      },
    ],
  ],
};
scenarios["form file cancel"] = {
  path: "/?page=dialog&case=form",
  steps: [
    ["o", clk("open")],
    [
      "cancel",
      (p) =>
        p
          .getByLabel("file")
          .dispatchEvent("cancel", { bubbles: true, cancelable: true }),
    ],
  ],
};
scenarios["command"] = {
  path: "/?page=dialog&case=command",
  steps: [
    ["k", (p) => p.locator("main button").first().click()],
    ["type", (p) => p.keyboard.type("doc")],
    ["down", (p) => p.keyboard.press("ArrowDown")],
    ["esc", esc],
    ["k", (p) => p.locator("main button").first().click()],
    ["out", out],
  ],
};
scenarios["initial"] = { path: "/?page=dialog&case=initial", steps: [["esc", esc]] };
// command と closedby が無いブラウザの代わり。属性を別の名前で付け、API を消す
const removeInvoker = () => {
  const sa = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (n, v) {
    if (["command", "commandfor", "closedby"].includes(n.toLowerCase()))
      return sa.call(
        this,
        n === "command" || n === "commandfor" ? "data-x-" + n : "data-x-" + n,
        v,
      );
    return sa.call(this, n, v);
  };
  delete HTMLButtonElement.prototype.commandForElement;
  delete HTMLButtonElement.prototype.command;
  delete HTMLDialogElement.prototype.closedBy;
};

export const modes = {
  normal: {},
  strict: { query: "&strict" },
  "command と closedby なし": { init: removeInvoker },
};
