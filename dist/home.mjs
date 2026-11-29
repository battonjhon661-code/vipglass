export function mountHome(root) {
  const home = root.matches?.(".vg-home")
    ? root
    : root.querySelector(".vg-home");
  if (!home) return;
  const lifetime = new AbortController();
  const options = { signal: lifetime.signal };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const cover = home.querySelector(".vg-cover-figure");
  const zoom = cover.querySelector(".vg-detail-toggle");
  zoom.hidden = false;
  zoom.addEventListener(
    "click",
    () => {
      const close = zoom.getAttribute("aria-pressed") !== "true";
      cover.classList.toggle("is-close", close);
      zoom.setAttribute("aria-pressed", String(close));
      zoom.querySelector(".vg-zoom-label").textContent = close
        ? "Общий план"
        : "Деталь стекла";
    },
    options,
  );
  const glass = [...home.querySelectorAll("[data-material]")];
  const stage = home.querySelector(".vg-stage");
  const caption = home.querySelector(".vg-reading");
  const configure = home.querySelector(".vg-configure");
  let selected = glass.find(
    (button) => button.getAttribute("aria-current") === "true",
  );
  function showChoice(link) {
    selected = link;
    glass.forEach((item) =>
      item.setAttribute("aria-current", String(item === link)),
    );
    configure.setAttribute("href", link.getAttribute("href"));
    caption.textContent = link.dataset.description;
  }
  const restored = glass.find(
    (link) => link.dataset.material === history.state?.vipGlassSample,
  );
  if (restored && restored !== selected) {
    showChoice(restored);
    const still = stage.querySelector(".vg-still");
    still.setAttribute("src", restored.dataset.image);
    still.alt =
      "Прямой душевой экран. Стекло — " +
      restored.querySelector("span").textContent.toLowerCase() +
      ".";
  }
  let painting = null;
  let sequence = 0;
  const cache = new Map();
  const requestImage = (url) => {
    if (!cache.has(url)) {
      const image = new Image();
      image.src = url;
      const promise = image.decode().catch((error) => {
        cache.delete(url);
        throw error;
      });
      cache.set(url, promise);
    }
    return cache.get(url);
  };
  const simpleClick = (event) =>
    event.button === 0 &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey;
  async function choose(link) {
    if (selected === link) return;
    const turn = ++sequence;
    showChoice(link);
    try {
      history.replaceState(
        { ...history.state, vipGlassSample: link.dataset.material },
        "",
      );
    } catch {}
    const url = link.dataset.image;
    try {
      await requestImage(url);
    } catch {
      if (turn === sequence) location.assign(link.href);
      return;
    }
    if (turn !== sequence || lifetime.signal.aborted) return;
    const base = stage.querySelector(".vg-still");
    const alt =
      "Прямой душевой экран. Стекло — " +
      link.querySelector("span").textContent.toLowerCase() +
      ".";
    if (painting) {
      painting.finish();
      painting = null;
    }
    stage.querySelector(".vg-reveal")?.remove();
    if (base.getAttribute("src") === url) return;
    if (reduced.matches || !base.animate) {
      base.src = url;
      base.alt = alt;
      return;
    }
    const layer = new Image();
    layer.src = url;
    layer.alt = "";
    layer.className = "vg-reveal";
    stage.append(layer);
    const animation = layer.animate(
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }],
      { duration: 530, easing: "cubic-bezier(.2,.7,.2,1)", fill: "both" },
    );
    painting = animation;
    animation.onfinish = () => {
      if (painting !== animation) return;
      base.src = url;
      base.alt = alt;
      layer.remove();
      painting = null;
    };
  }
  glass.forEach((link, index) => {
    link.addEventListener(
      "pointerenter",
      () => {
        requestImage(link.dataset.image).catch(() => {});
      },
      options,
    );
    link.addEventListener(
      "click",
      (event) => {
        if (!simpleClick(event)) return;
        event.preventDefault();
        event.stopPropagation();
        choose(link);
      },
      options,
    );
    link.addEventListener(
      "keydown",
      (event) => {
        const direction = {
          ArrowRight: 1,
          ArrowDown: 1,
          ArrowLeft: -1,
          ArrowUp: -1,
        }[event.key];
        if (!direction) return;
        event.preventDefault();
        const next = glass[(index + direction + glass.length) % glass.length];
        next.focus({ preventScroll: true });
        choose(next);
      },
      options,
    );
  });

  const preview = home.querySelector(".vg-directory-shot");
  const image = preview.querySelector("img");
  const links = [...home.querySelectorAll("[data-preview]")];
  let selectedPreview = links[0],
    revision = 0;
  async function showPreview(link) {
    if (link === selectedPreview || !preview.offsetWidth) return;
    selectedPreview = link;
    const turn = ++revision;
    try {
      await requestImage(link.dataset.preview);
    } catch {
      if (turn === revision) selectedPreview = null;
      return;
    }
    if (turn !== revision || lifetime.signal.aborted) return;
    links.forEach((item) => item.classList.toggle("is-preview", item === link));
    image.src = link.dataset.preview;
    image.alt = link.dataset.caption;
    preview.href = link.href;
    preview.setAttribute(
      "aria-label",
      "Открыть раздел «" + link.querySelector("span").textContent + "»",
    );
    if (!reduced.matches && image.animate)
      image.animate(
        [
          { opacity: 0.77, transform: "scale(1.025)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: 320, easing: "ease-out" },
      );
  }
  links.forEach((link) => {
    link.addEventListener("pointerenter", () => showPreview(link), options);
    link.addEventListener("focus", () => showPreview(link), options);
  });
  return () => {
    lifetime.abort();
    ++sequence;
    ++revision;
    painting?.cancel();
  };
}
