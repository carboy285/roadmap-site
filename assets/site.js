(() => {
  const menu = document.querySelector(".menu");
  const toggle = open => {
    menu.setAttribute("aria-expanded", String(open));
    document.querySelector("#links").classList.toggle("open", open);
  };
  menu.onclick = () => toggle(menu.getAttribute("aria-expanded") !== "true");
  document.addEventListener("click", e => { if (!menu.contains(e.target)) toggle(false); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      toggle(false);
      menu.focus();
    }
  });

  const trail = document.querySelector("#trail");
  if (!trail) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const length = trail.getTotalLength();
  const covered = document.querySelector(".covered");
  const pin = document.querySelector("#pin");
  const done = document.querySelector("#done");
  const tasks = [
    ["Solve equations 4–6", "Algebra II · 20 min"],
    ["Outline your argument", "U.S. History · 25 min"],
    ["Organize lab notes", "Biology · 15 min"],
    ["Summit reached!", "That’s an hour of work done."]
  ];
  let step = 0, distance = 0, frame;
  covered.style.strokeDasharray = length;
  function draw(value) {
    distance = value;
    const point = trail.getPointAtLength(value);
    covered.style.strokeDashoffset = length - value;
    pin.setAttribute("transform", "translate(" + point.x + " " + point.y + ")");
  }
  draw(0);
  done.onclick = () => {
    step = (step + 1) % tasks.length;
    document.querySelector("#progress").textContent = "Today · " + step + " of 3 complete";
    document.querySelector("#task").textContent = tasks[step][0];
    document.querySelector("#course").textContent = tasks[step][1];
    done.firstChild.textContent = step === 3 ? "Replay " : "Check off ";
    done.lastElementChild.textContent = step === 3 ? "↺" : "✓";
    cancelAnimationFrame(frame);
    const start = performance.now(), from = distance, to = length * step / 3;
    function climb(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 1050));
      draw(from + (to - from) * (1 - Math.cos(Math.PI * t)) / 2);
      if (t < 1) frame = requestAnimationFrame(climb);
    }
    if (calm.matches || !step) draw(to);
    else frame = requestAnimationFrame(climb);
  };
  document.querySelector(".try").onclick = e => {
    e.preventDefault();
    done.focus({preventScroll:true});
    document.querySelector("#demo").scrollIntoView({block:"nearest"});
    if (!calm.matches) done.animate([{transform:"scale(1)"},{transform:"scale(1.1)"},{transform:"scale(1)"}],500);
  };

  // Apple-style sticky scroll tours: crossfade crisp full-bleed screenshots without zooming or black borders.
  const motion = matchMedia("(min-width:901px) and (min-height:685px) and (prefers-reduced-motion:no-preference)");
  const tours = [...document.querySelectorAll(".tour-scroll")].map(story => {
    const chapters = [...story.querySelectorAll(".chapters button")];
    const photos = [...story.querySelectorAll(".device img")];
    const phone = story.querySelector(".device");
    const count = Math.max(1, chapters.length - 1);
    let last = -1;
    function show(index) {
      chapters.forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
      photos.forEach((img, i) => {
        img.classList.toggle("active", i === index);
        img.setAttribute("aria-hidden", String(i !== index));
      });
      last = index;
    }
    chapters.forEach((button, index) => button.onclick = () => {
      show(index);
      if (motion.matches && count > 0) {
        const span = story.offsetHeight - innerHeight;
        if (span > 0) window.scrollTo({ top: story.offsetTop + span * (index / count), behavior: "instant" });
      }
    });
    show(0);
    return {
      update() {
        story.classList.toggle("motion", motion.matches);
        const span = story.offsetHeight - innerHeight;
        if (!motion.matches || span <= 0 || count === 0) {
          if (phone) phone.style.transform = "";
          return;
        }
        const p = Math.max(0, Math.min(1, -story.getBoundingClientRect().top / span));
        const index = Math.round(p * count);
        if (index !== last) show(index);
        if (phone) phone.style.transform = "";
      }
    };
  });

  let queued = false;
  function render() {
    queued = false;
    tours.forEach(t => t.update());
  }
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(render); } }, { passive: true });
  addEventListener("resize", render);
  motion.addEventListener("change", render);
  render();
})();
