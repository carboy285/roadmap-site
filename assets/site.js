(() => {
  const email = window.ROADMAP_SUPPORT_EMAIL?.trim();
  if (email) {
    document.querySelectorAll("[data-support]").forEach(el => {
      const link = document.createElement("a");
      link.href = "mailto:" + email;
      link.textContent = email;
      el.replaceWith(link);
    });
    const request = document.querySelector("#request");
    if (request) request.href = "mailto:" + email + "?subject=" + encodeURIComponent("Roadmap early access") +
      "&body=" + encodeURIComponent("Hi Roadmap, I’d like to try the app. Please let me know when early access opens.");
  }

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

  const chapters = document.querySelectorAll(".chapters button");
  const photos = document.querySelectorAll(".device img");
  function show(index) {
    chapters.forEach((b,i) => {
      b.setAttribute("aria-pressed",String(index === i));
      photos[i].hidden = i !== index;
    });
  }
  const story = document.querySelector("#how");
  const phone = document.querySelector(".device");
  const motion = matchMedia("(min-width:901px) and (min-height:685px) and (prefers-reduced-motion:no-preference)");
  let last = -1, queued = false;
  function render() {
    queued = false;
    story.classList.toggle("motion",motion.matches);
    const span = story.offsetHeight - innerHeight;
    if (!motion.matches || span <= 0) {
      phone.style.transform = "";
      return;
    }
    const p = Math.max(0,Math.min(1,-story.getBoundingClientRect().top/span));
    const index = Math.round(p*2);
    if (index !== last) show(index);
    last = index;
    phone.style.transform = "rotate(" + (p-0.5)*8 + "deg) scale(" + (.94 + .1*Math.sin(Math.PI*p)) + ")";
  }
  chapters.forEach((button,index) => button.onclick = () => {
    show(index);
    if (motion.matches) window.scrollTo({top:story.offsetTop + (story.offsetHeight-innerHeight)*index/2,behavior:"instant"});
  });
  addEventListener("scroll",()=>{if(!queued){queued=true;requestAnimationFrame(render);}}, {passive:true});
  addEventListener("resize",render);
  motion.addEventListener("change",render);
  render();
})();
