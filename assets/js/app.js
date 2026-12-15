(function () {
  const KEY = "GV_FULL_DEMO_V1";
  const DECK = ["10♥", "Q♦", "10♥", "Q♦", "K♣", "K♣", "10♠", "10♥", "10♥", "A♠"];
  const REEL_SYMS = ["777", "WILD", "5x", "10x", "GOLD", "STAR"];
  const INITIAL_CHIPS = ["1.79x", "6.02x", "2.95x", "1.11x", "2.17x", "1.08x", "3.92x"];

  const defaults = {
    points: 10000,
    bet: 20,
    win: 0,
    mode: "cards",
    turbo: false,
    sound: true,
    mult: "1.31x",
    cards: DECK.slice(),
    reels: ["777", "WILD", "5x"],
    chips: INITIAL_CHIPS.slice()
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? Object.assign({}, defaults, JSON.parse(raw)) : Object.assign({}, defaults);
    } catch (_) {
      return Object.assign({}, defaults);
    }
  }

  function save(st) {
    try {
      localStorage.setItem(KEY, JSON.stringify(st));
    } catch (_) {}
  }

  function stepRound(st) {
    const shuffled = DECK.slice().sort(() => Math.random() - 0.5);
    const nextMult = Number((1.08 + Math.random() * 4.8).toFixed(2));
    const multLabel = nextMult.toFixed(2) + "x";
    const gain = Math.round(Number(st.bet || 20) * 0.5) * (st.turbo ? 2 : 1);

    st.cards = shuffled;
    st.reels = [
      REEL_SYMS[Math.floor(Math.random() * REEL_SYMS.length)],
      REEL_SYMS[Math.floor(Math.random() * REEL_SYMS.length)],
      REEL_SYMS[Math.floor(Math.random() * REEL_SYMS.length)]
    ];
    st.mult = multLabel;
    st.win = gain;
    st.points = Number(st.points || 0) + gain;
    st.chips = [multLabel].concat((st.chips || INITIAL_CHIPS).slice(0, 7));

    save(st);
    render(st);
  }

  function render(st) {
    document.getElementById("demoBalance").textContent = "ডেমো: " + Number(st.points).toLocaleString();
    document.getElementById("betVal").textContent = String(st.bet);
    document.getElementById("winPoints").textContent = String(st.win);
    document.getElementById("soundBtn").textContent = st.sound ? "শব্দ চালু" : "শব্দ বন্ধ";
    document.getElementById("turboBtn").textContent = st.turbo ? "টার্বো: চালু" : "টার্বো: বন্ধ";

    document.querySelectorAll(".q-btn").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.bet) === Number(st.bet));
    });

    document.querySelectorAll(".mode-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.mode === st.mode);
    });

    const bar = document.getElementById("historyBar");
    bar.innerHTML = (st.chips || INITIAL_CHIPS)
      .map((c, i) => `<span class="chip ${parseFloat(c) >= 5 ? "hi" : ""}">${c}</span>`)
      .join("");

    const stage = document.getElementById("stageCard");
    if (st.mode === "curve") {
      stage.innerHTML =
        `<div class="curve-view">` +
          `<div style="font-size:12px;color:#facc15;margin-bottom:4px;">জয়: ${st.win} ডেমো পয়েন্ট</div>` +
          `<div class="mult-txt">${st.mult}</div>` +
          `<div style="font-size:11px;color:#86efac;margin-top:6px;">ফ্রি খেলা, আসল টাকা নেই</div>` +
        `</div>`;
    } else if (st.mode === "reels") {
      stage.innerHTML =
        `<div style="font-size:12px;color:#fef08a;text-align:center;margin-bottom:8px;">রিল ডেমো ভিউ • গুণক ${st.mult}</div>` +
        `<div class="reels-grid">` +
          (st.reels || ["777", "WILD", "5x"]).map((r) => `<div class="reel-col">${r}</div>`).join("") +
        `</div>`;
    } else {
      stage.innerHTML =
        `<div class="card-grid">` +
          (st.cards || DECK).map((c, idx) => {
            const isRed = c.includes("♥") || c.includes("♦");
            const isPick = idx === 1 || idx === 6;
            return `<div class="card-tile ${isRed ? "red" : ""} ${isPick ? "pick" : ""}">${c}</div>`;
          }).join("") +
        `</div>`;
    }
  }

  let state = load();
  render(state);

  document.getElementById("minusBtn").addEventListener("click", () => {
    state.bet = Math.max(10, Number(state.bet) - 10);
    save(state);
    render(state);
  });

  document.getElementById("plusBtn").addEventListener("click", () => {
    state.bet = Math.min(500, Number(state.bet) + 10);
    save(state);
    render(state);
  });

  document.querySelectorAll(".q-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.bet = Number(btn.dataset.bet);
      save(state);
      render(state);
    });
  });

  document.querySelectorAll(".mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.mode = tab.dataset.mode;
      save(state);
      render(state);
    });
  });

  document.getElementById("lobbyTabBtn").addEventListener("click", () => {
    state.mode = "cards";
    save(state);
    render(state);
  });

  document.getElementById("soundBtn").addEventListener("click", () => {
    state.sound = !state.sound;
    save(state);
    render(state);
  });

  document.getElementById("turboBtn").addEventListener("click", () => {
    state.turbo = !state.turbo;
    save(state);
    render(state);
  });

  document.getElementById("topBonusBtn").addEventListener("click", () => {
    state.points = Number(state.points || 0) + 500;
    state.win = 500;
    save(state);
    render(state);
  });

  document.getElementById("spinBtn").addEventListener("click", () => stepRound(state));

  document.getElementById("autoBtn").addEventListener("click", () => {
    let count = 0;
    const delay = state.turbo ? 90 : 180;
    const timer = setInterval(() => {
      stepRound(state);
      count += 1;
      if (count >= 10) clearInterval(timer);
    }, delay);
  });
})();
