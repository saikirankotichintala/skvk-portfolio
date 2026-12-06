const { JSDOM } = require("jsdom");
const React = require("react");
const { act } = React;
const assert = require("assert/strict");
const ts = require("typescript");
const fs = require("fs");
const path = require("path");
const Module = require("module");
const dom = new JSDOM('<!doctype html><div id="root"></div>', {
  url: "http://localhost:3000",
});
Object.assign(global, {
  window: dom.window,
  requestAnimationFrame: (callback) => setTimeout(callback, 0),
  cancelAnimationFrame: clearTimeout,
  document: dom.window.document,
  HTMLElement: dom.window.HTMLElement,
  HTMLInputElement: dom.window.HTMLInputElement,
  sessionStorage: dom.window.sessionStorage,
  IS_REACT_ACT_ENVIRONMENT: true,
});
Object.defineProperty(global, "navigator", {
  value: dom.window.navigator,
  configurable: true,
});
let copied = "",
  pathname = "/",
  mobile = false;
Object.defineProperty(navigator, "clipboard", {
  value: {
    writeText: async (text) => {
      copied = text;
    },
  },
});
window.matchMedia = () => ({
  matches: mobile,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
});
window.visualViewport = {
  height: 640,
  offsetTop: 0,
  addEventListener() {},
  removeEventListener() {},
};
window.HTMLElement.prototype.scrollTo = function () {};
window.HTMLCanvasElement.prototype.getContext = () => null;
global.IntersectionObserver = class {
  observe() {}
  disconnect() {}
};
const { createRoot } = require("react-dom/client");
const TestUtils = require("react-dom/test-utils");
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...args) {
  if (request.startsWith("@/"))
    request = path.join(process.cwd(), "src", request.slice(2));
  return originalResolve.call(this, request, parent, ...args);
};
for (const ext of [".ts", ".tsx"])
  require.extensions[ext] = (module, filename) =>
    module._compile(
      ts.transpileModule(fs.readFileSync(filename, "utf8"), {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true,
          resolveJsonModule: true,
        },
      }).outputText,
      filename,
    );
const originalLoad = Module._load;
const motion = new Proxy(
  {},
  {
    get: (_, tag) =>
      React.forwardRef(function Motion(
        { children, initial, animate, exit, transition, layout, ...props },
        ref,
      ) {
        return React.createElement(tag, { ...props, ref }, children);
      }),
  },
);
Module._load = function (request, parent, ...args) {
  if (request === "next/navigation")
    return {
      usePathname: () => pathname,
      useRouter: () => ({
        push: (target) => {
          pathname = target.split("#")[0];
        },
      }),
    };
  if (request === "next/dynamic") return () => () => null;
  if (request === "next/link")
    return function Link({ children, href, ...props }) {
      return React.createElement(
        "a",
        {
          ...props,
          href,
          onClick: (event) => {
            event.preventDefault();
            props.onClick?.(event);
            if (href.startsWith("/")) pathname = href.split("#")[0];
          },
        },
        children,
      );
    };
  if (request === "next/image")
    return function Image({ fill, priority, unoptimized, sizes, ...props }) {
      return React.createElement("img", props);
    };
  if (request === "framer-motion")
    return {
      useReducedMotion: () => true,
      useMotionValue: () => ({ set() {} }),
      useScroll: () => ({ scrollYProgress: 0 }),
      useTransform: () => 0,
      useSpring: (value) => value,
      motion,
      AnimatePresence: ({ children }) => children,
    };
  return originalLoad.call(this, request, parent, ...args);
};
const Guide = require("../src/components/StudioGuide.tsx");
const Inventory = require("../src/components/InventoryShelf.tsx").default;
const Workbench = require("../src/components/StudioWorkbench.tsx").default;
const root = createRoot(document.getElementById("root"));
const find = (selector, text) =>
  [...document.querySelectorAll(selector)].find((el) =>
    el.textContent.includes(text),
  );
async function click(el) {
  assert(el, "Expected control");
  await act(async () => {
    el.dispatchEvent(
      new window.MouseEvent("click", { bubbles: true, cancelable: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 5));
  });
}
async function send(text) {
  const input = document.querySelector("#guide-input");
  assert(input);
  await act(async () => {
    input.value = text;
    TestUtils.Simulate.change(input, { target: { value: text } });
  });
  await act(async () => {
    TestUtils.Simulate.submit(document.querySelector(".chat-composer"));
  });
}
function render() {
  root.render(
    React.createElement(
      Guide.default,
      null,
      React.createElement(
        React.Fragment,
        null,
        React.createElement(Guide.DiscussButton),
        React.createElement(Inventory),
        React.createElement(Workbench),
      ),
    ),
  );
}
(async () => {
  await act(async () => render());
  assert(
    !document.querySelector("[role=dialog]"),
    "chat must be closed on arrival",
  );
  await click(find("button", "Discuss a project"));
  assert(document.querySelector("[role=dialog]"));
  await send("I manage a shop and track expiry dates in Excel.");
  assert(find(".message.guide", "stock by batch"));
  await click(find(".chat-actions a", "Try inventory demo"));
  assert(!document.querySelector("[role=dialog]"));
  await click(find("button", "Sell one unit"));
  assert(find(".receipt", "Sold from A"));
  assert(find(".batch-selectors button", "1 unit"));
  await click(document.querySelector(".chat-launcher"));
  assert(
    find(".message.user", "Excel"),
    "conversation survives demo navigation",
  );
  await click(find(".chat-actions button", "Draft a brief"));
  await send("Our shop staff");
  await send("Receive alerts before a batch expires");
  assert(document.querySelectorAll(".brief-editor textarea").length === 4);
  await click(find(".brief-editor button", "Copy brief"));
  assert(
    copied.includes("Our shop staff") &&
      copied.includes("Excel") &&
      copied.includes("Receive alerts"),
  );
  const email = find(".brief-editor a", "Email Sai");
  assert(email.href.startsWith("mailto:saikirankotichintala@gmail.com"));
  assert(decodeURIComponent(email.href).includes("Our shop staff"));
  assert(find(".brief-editor", "Brief copied"));
  await click(find(".chat-footer button", "Start over"));
  await send("I’m a developer. Show me the tokenizer code.");
  assert(
    [...document.querySelectorAll(".chat-actions a")].some(
      (a) => a.href === "https://github.com/saikirankotichintala/bpe_tokenizer",
    ),
  );
  assert(
    [...document.querySelectorAll(".chat-actions a")].some((a) =>
      a.href.endsWith("/work/tokenizer#demo"),
    ),
  );
  await click(document.querySelector('[aria-label="Close conversation"]'));
  assert(!document.querySelector("[role=dialog]"));
  // Mobile + WebGL unavailable: accessible object controls and a working full-height conversation.
  mobile = true;
  pathname = "/work/artisan";
  await act(async () => render());
  assert(find(".desk-objects button", "Artisan stories"));
  assert(document.querySelector(".sequence-poster"));
  await click(document.querySelector(".chat-launcher"));
  assert.equal(document.querySelector(".chat-panel").style.height, "640px");
  await click(find(".chat-footer button", "Start over"));
  await send("Show me a demo");
  assert(
    [...document.querySelectorAll(".chat-actions a")].some((a) =>
      a.href.endsWith("/work/artisan#demo"),
    ),
  );
  await send("Email contact please");
  assert(
    [...document.querySelectorAll("a")].some((a) =>
      a.href.startsWith("mailto:"),
    ),
  );
  await click(document.querySelector('[aria-label="Close conversation"]'));
  pathname = "/";
  const Home = require("../src/components/Notebook.tsx").default;
  await act(async () => {
    root.render(
      React.createElement(Guide.default, null, React.createElement(Home)),
    );
  });
  assert.equal(
    document.querySelector("h1").textContent,
    "SaikiranKotichintala.",
  );
  assert(
    document
      .querySelector(".wordmark")
      .textContent.includes("Saikiran Kotichintala"),
  );
  assert(!document.body.textContent.includes("Sai’s Studio"));
  assert(
    !document.querySelector(".chat-launcher img"),
    "launcher must not contain a raster avatar",
  );
  assert(
    document.querySelector(".guide-model"),
    "model viewport is separate from the accessible button",
  );
  const covers = [
    ...document.querySelectorAll(".project-index .generated-cover img"),
  ];
  assert.equal(covers.length, 4);
  assert(covers.every((image) => image.alt.startsWith("AI-generated")));
  assert(covers.some((image) => image.src.endsWith("/pharmacy-cover.webp")));
  assert(covers.some((image) => image.src.endsWith("/tokenizer-cover.webp")));
  assert(covers.some((image) => image.src.endsWith("/flight-cover.webp")));
  const sectionIds = [...document.querySelectorAll("main > section")].map(
    (section) => section.id || "hero",
  );
  assert.deepEqual(sectionIds, [
    "hero",
    "work",
    "services",
    "about",
    "contact",
  ]);
  assert(!document.querySelector(".process-notes"));
  assert(!document.querySelector("#source"));
  assert(!find(".desk-objects button", "Meet Saikiran"));
  assert.equal(document.querySelectorAll(".desk-objects button").length, 3);
  assert.equal(
    document.querySelectorAll(".project-actions .project-source").length,
    4,
  );
  assert.equal(
    document.querySelectorAll(".project-actions .project-action").length,
    4,
  );
  assert.equal(
    document.querySelectorAll(".project-row a a").length,
    0,
    "project actions must not nest anchors",
  );
  assert(
    !document.querySelector(
      ".tokenizer-row-demo, .inline-inventory, .artisan-compact",
    ),
  );
  assert(
    !document.querySelector(
      '[data-workbench-slot="work"], [data-workbench-slot="contact"]',
    ),
  );
  assert(document.querySelector(".polished-projects"));
  assert(document.querySelector(".contact-guide"));
  assert(document.querySelector(".compact-guide-dock"));
  assert(
    find(".hero-copy", "I build inventory tools, web apps, and dashboards."),
  );
  assert(
    find(
      ".hero-copy",
      "Try a working demo or tell my studio guide what you’d like to build.",
    ),
  );
  assert.deepEqual(
    [...document.querySelectorAll(".service-grid h3")].map(
      (title) => title.textContent,
    ),
    [
      "Inventory and internal tools",
      "QR-linked websites",
      "Dashboards and Python APIs",
    ],
  );
  // Expanded view reuses its viewport, supports fallback fullscreen and Escape.
  const sceneViewport = document.querySelector(".studio-viewport");
  await click(document.querySelector('[aria-label="Expand workbench"]'));
  assert(document.querySelector('.workbench-expanded[role="dialog"]'));
  assert.equal(document.querySelector(".studio-viewport"), sceneViewport);
  assert.equal(document.body.style.overflow, "hidden");
  await act(async () =>
    document.dispatchEvent(
      new window.KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert(!document.querySelector(".workbench-expanded"));
  assert.equal(
    document.activeElement,
    document.querySelector('[aria-label="Expand workbench"]'),
  );
  // Detailed demos remain on case-study views, outside the homepage grid.
  const Tokenizer = require("../src/components/TokenizerDemo.tsx").default;
  await act(async () => root.render(React.createElement(Tokenizer)));
  await act(async () => {
    const next = find(".tokenizer button", "Next merge");
    next.click();
    next.click();
  });
  assert(
    document.querySelector(".token-info").textContent.includes("STEP 2 /"),
  );
  await click(find(".tokenizer button", "Previous"));
  assert(
    document.querySelector(".token-info").textContent.includes("STEP 1 /"),
  );
  await click(document.querySelector('[aria-label="Reset tokenizer"]'));
  assert(
    document.querySelector(".token-info").textContent.includes("STEP 0 /"),
  );
  // Route arrivals remount page-local state without resetting the conversation.
  const PageTransition =
    require("../src/components/PageTransition.tsx").default;
  let routeMounts = 0,
    routeUnmounts = 0;
  function RouteProbe() {
    React.useEffect(() => {
      routeMounts++;
      return () => {
        routeUnmounts++;
      };
    }, []);
    return React.createElement("p", null, "Route content");
  }
  function renderRoute() {
    root.render(
      React.createElement(
        Guide.default,
        null,
        React.createElement(
          PageTransition,
          null,
          React.createElement(RouteProbe),
        ),
      ),
    );
  }
  pathname = "/";
  await act(async () => renderRoute());
  assert.equal(routeMounts, 1);
  await click(document.querySelector(".chat-launcher"));
  await send("I am a developer. Show me the tokenizer code.");
  const previousMessages = document.querySelectorAll(".message").length;
  await click(document.querySelector('[aria-label="Close conversation"]'));
  pathname = "/work/tokenizer";
  await act(async () => renderRoute());
  assert.equal(routeMounts, 2);
  assert.equal(routeUnmounts, 1);
  assert.equal(
    document.querySelector(".page-transition").dataset.pagePath,
    "/work/tokenizer",
  );
  await click(document.querySelector(".chat-launcher"));
  assert.equal(
    document.querySelectorAll(".message").length,
    previousMessages,
    "page arrivals must preserve the guide conversation",
  );
  await click(document.querySelector('[aria-label="Close conversation"]'));
  // Return from a case study restores position and keyboard focus to its card.
  let restoredY;
  window.scrollTo = (options) => {
    restoredY = options.top;
  };
  sessionStorage.setItem(
    "sai-restore-work",
    JSON.stringify({ slug: "artisan", y: 1450 }),
  );
  pathname = "/";
  const viewportEvents = {};
  window.visualViewport.addEventListener = (name, callback) => {
    viewportEvents[name] = callback;
  };
  window.visualViewport.removeEventListener = () => {};
  await act(async () => {
    root.render(
      React.createElement(Guide.default, null, React.createElement(Home)),
    );
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
  assert.equal(restoredY, 1450);
  assert.equal(document.activeElement.id, "project-artisan");
  const launcher = document.querySelector(".chat-launcher");
  await act(async () => launcher.focus());
  await click(launcher);
  assert.equal(document.activeElement.id, "guide-input");
  window.visualViewport.height = 350;
  window.visualViewport.offsetTop = 12;
  await act(async () => viewportEvents.resize());
  assert.equal(document.querySelector(".chat-panel").style.height, "350px");
  assert.equal(document.querySelector(".chat-panel").style.top, "12px");
  const controls = [
    ...document
      .querySelector(".chat-panel")
      .querySelectorAll("button:not([disabled]), a[href], input, textarea"),
  ];
  controls.at(-1).focus();
  await act(async () =>
    document.dispatchEvent(
      new window.KeyboardEvent("keydown", {
        key: "Tab",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.equal(document.activeElement, controls[0]);
  await act(async () =>
    document.dispatchEvent(
      new window.KeyboardEvent("keydown", {
        key: "Tab",
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.equal(document.activeElement, controls.at(-1));
  await act(async () =>
    document.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    ),
  );
  assert(!document.querySelector("[role=dialog]"));
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
  assert.equal(
    document.activeElement,
    document.querySelector(".chat-launcher"),
  );
  console.log(
    "PASS: project return restores scroll/focus; keyboard chat trap, Escape, opener focus, and mobile keyboard viewport resize.",
  );
  await act(async () => root.unmount());
  // Scroll reveals activate once, leave above-fold content alone, and respect focus/reduced motion.
  const { installScrollReveals } = require("../src/lib/scrollMotion.ts");
  const revealRoot = document.createElement("div");
  revealRoot.innerHTML =
    '<div class="section-heading">Visible heading</div><div class="project-row"><button>First project</button></div><div class="repo-row"><button>Second project</button></div>';
  document.body.appendChild(revealRoot);
  const [visible, revealed, focused] = revealRoot.children;
  revealed.getBoundingClientRect = focused.getBoundingClientRect = () => ({
    top: 2000,
  });
  let enter,
    observed = 0,
    unobserved = 0,
    disconnected = 0,
    animated = 0;
  const previousObserver = global.IntersectionObserver;
  global.IntersectionObserver = class {
    constructor(callback) {
      enter = callback;
    }
    observe() {
      observed++;
    }
    unobserve() {
      unobserved++;
    }
    disconnect() {
      disconnected++;
    }
  };
  let revealFrames, revealTiming;
  revealed.animate = (frames, timing) => {
    animated++;
    revealFrames = frames;
    revealTiming = timing;
    return { finished: Promise.resolve(), cancel() {} };
  };
  const disposeReveals = installScrollReveals(revealRoot, false);
  assert.equal(observed, 2);
  assert.equal(visible.dataset.scrollState, undefined);
  enter([{ target: revealed, isIntersecting: true }]);
  assert.equal(animated, 1);
  assert(revealTiming.duration >= 300 && revealTiming.duration <= 500);
  assert.equal(revealFrames[0].scale, undefined);
  assert.equal(revealFrames[0].translate, "0 12px");
  assert(revealFrames[0].opacity >= 0.9);
  assert.equal(revealFrames.at(-1).opacity, 1);
  enter([{ target: revealed, isIntersecting: true }]);
  assert.equal(animated, 1, "do not repeat motion on every scroll pass");
  focused.querySelector("button").focus();
  assert.equal(focused.dataset.scrollState, "revealed");
  assert.equal(unobserved, 2, "focus immediately reveals offscreen controls");
  disposeReveals();
  assert.equal(disconnected, 1);
  assert.equal(revealed.dataset.scrollState, undefined);
  installScrollReveals(revealRoot, true)();
  assert.equal(observed, 2, "reduced motion registers no reveals");
  global.IntersectionObserver = previousObserver;
  revealRoot.remove();
  console.log(
    "PASS: scroll reveal entry, one-shot behavior, keyboard focus, cleanup, above-fold readability, and reduced motion.",
  );
  console.log(
    "PASS: actual React components — shared launcher, shop inquiry, demo navigation, FIFO sale, conversation preservation, four-field brief, successful clipboard result, reviewable email, one-reply developer source, mobile visual viewport, no-WebGL object access, contextual demo, contact.",
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
