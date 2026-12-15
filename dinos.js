// Custom animated SVG dinosaurs (30 collectible species) and progressive cracking egg artwork
(function () {
  const DINO_ROSTER = [
    // --- MEADOW (200 pts) ---
    {
      id: "chomp", name: "Chomp", species: "Sunny T-Rex", rarity: "Meadow", eggCost: 200,
      fact: "Chomp loves tiny arms, big chomps, and crunchy spelling words!",
      body: "#4ade80", belly: "#dcfce7", accent: "#16a34a", spots: "#22c55e",
      shape: "trex", eggBg: "#dcfce7", eggSpot: "#22c55e",
    },
    {
      id: "trike", name: "Trike", species: "Sky Triceratops", rarity: "Meadow", eggCost: 200,
      fact: "Trike has three shiny horns — one for every awesome try!",
      body: "#38bdf8", belly: "#e0f2fe", accent: "#0284c7", spots: "#bae6fd",
      shape: "trike", eggBg: "#e0f2fe", eggSpot: "#0ea5e9",
    },
    {
      id: "spike", name: "Spike", species: "Coral Stegosaurus", rarity: "Meadow", eggCost: 200,
      fact: "Spike's sunny yellow back plates glow brighter whenever you spell!",
      body: "#fb923c", belly: "#ffedd5", accent: "#facc15", spots: "#ea580c",
      shape: "stego", eggBg: "#ffedd5", eggSpot: "#f97316",
    },
    {
      id: "stretch", name: "Stretch", species: "Lavender Brontosaurus", rarity: "Meadow", eggCost: 200,
      fact: "Stretch reaches high into treetops to snack on sweet leaves.",
      body: "#c084fc", belly: "#f3e8ff", accent: "#9333ea", spots: "#a855f7",
      shape: "longneck", eggBg: "#f3e8ff", eggSpot: "#a855f7",
    },
    {
      id: "zoom", name: "Zoom", species: "Golden Pterodactyl", rarity: "Meadow", eggCost: 200,
      fact: "Zoom glides high above Dino Valley at supersonic speed!",
      body: "#fbbf24", belly: "#fef3c7", accent: "#d97706", spots: "#f59e0b",
      shape: "ptero", eggBg: "#fef3c7", eggSpot: "#d97706",
    },

    // --- JUNGLE (350 pts) ---
    {
      id: "tank", name: "Tank", species: "Teal Ankylosaurus", rarity: "Jungle", eggCost: 350,
      fact: "Tank wears super-cool armor plates and a cozy tail club!",
      body: "#2dd4bf", belly: "#ccfbf1", accent: "#0f766e", spots: "#14b8a6",
      shape: "ankylo", eggBg: "#ccfbf1", eggSpot: "#0d9488",
    },
    {
      id: "splash", name: "Splash", species: "Aqua Plesiosaur", rarity: "Jungle", eggCost: 350,
      fact: "Splash loves doing belly flops into warm tropical lagoons.",
      body: "#22d3ee", belly: "#cffafe", accent: "#0891b2", spots: "#67e8f9",
      shape: "plesio", eggBg: "#cffafe", eggSpot: "#06b6d4",
    },
    {
      id: "dash", name: "Dash", species: "Mint Velociraptor", rarity: "Jungle", eggCost: 350,
      fact: "Dash has fancy head feathers and races butterflies for fun.",
      body: "#34d399", belly: "#d1fae5", accent: "#059669", spots: "#10b981",
      shape: "raptor", eggBg: "#d1fae5", eggSpot: "#10b981",
    },
    {
      id: "toot", name: "Toot", species: "Berry Parasaurolophus", rarity: "Jungle", eggCost: 350,
      fact: "Toot's cool head crest sounds like a cheerful trumpet!",
      body: "#f472b6", belly: "#fce7f3", accent: "#db2777", spots: "#ec4899",
      shape: "para", eggBg: "#fce7f3", eggSpot: "#ec4899",
    },
    {
      id: "pebble", name: "Pebble", species: "Amber Pachycephalosaurus", rarity: "Jungle", eggCost: 350,
      fact: "Pebble wears a built-in rainbow helmet for safe adventures.",
      body: "#fbbf24", belly: "#fef9c3", accent: "#b45309", spots: "#f59e0b",
      shape: "pachy", eggBg: "#fef9c3", eggSpot: "#d97706",
    },
    {
      id: "finny", name: "Finny", species: "Sunset Spinosaurus", rarity: "Jungle", eggCost: 350,
      fact: "Finny's colorful back sail catches warm sunshine all afternoon.",
      body: "#fb7185", belly: "#ffe4e6", accent: "#facc15", spots: "#e11d48",
      shape: "spino", eggBg: "#ffe4e6", eggSpot: "#f43f5e",
    },
    {
      id: "nugget", name: "Nugget", species: "Peach Diplodocus", rarity: "Jungle", eggCost: 350,
      fact: "Nugget always wears a dapper bow tie to spelling bees!",
      body: "#fdba74", belly: "#fff7ed", accent: "#ef4444", spots: "#f97316",
      shape: "diplodocus", eggBg: "#ffedd5", eggSpot: "#ea580c",
    },

    // --- RARE (500 pts) ---
    {
      id: "spark", name: "Spark", species: "Electric Carnotaurus", rarity: "Rare", eggCost: 500,
      fact: "Spark's tiny horns buzz with excitement on big spelling streaks!",
      body: "#60a5fa", belly: "#dbeafe", accent: "#1d4ed8", spots: "#3b82f6",
      shape: "carno", eggBg: "#dbeafe", eggSpot: "#2563eb",
    },
    {
      id: "blossom", name: "Blossom", species: "Pink-Gold Iguanodon", rarity: "Rare", eggCost: 500,
      fact: "Blossom gives two big thumbs-up every time you spell a word!",
      body: "#f9a8d4", belly: "#fdf2f8", accent: "#eab308", spots: "#ec4899",
      shape: "iguana", eggBg: "#fdf2f8", eggSpot: "#db2777",
    },
    {
      id: "crunch", name: "Crunch", species: "Emerald Allosaurus", rarity: "Rare", eggCost: 500,
      fact: "Crunch loves cracking tough Two-Bee words right down the middle!",
      body: "#10b981", belly: "#d1fae5", accent: "#f59e0b", spots: "#047857",
      shape: "carno", eggBg: "#d1fae5", eggSpot: "#059669",
    },
    {
      id: "glider", name: "Glider", species: "Rainbow Archaeopteryx", rarity: "Rare", eggCost: 500,
      fact: "Glider is half dino, half bird, with dazzling rainbow wing feathers!",
      body: "#a855f7", belly: "#f3e8ff", accent: "#f43f5e", spots: "#38bdf8",
      shape: "glider", eggBg: "#f3e8ff", eggSpot: "#ec4899",
    },
    {
      id: "stomp", name: "Stomp", species: "Sunburst Styracosaurus", rarity: "Rare", eggCost: 500,
      fact: "Stomp's spiky sun-frill looks like a bright yellow crown!",
      body: "#f97316", belly: "#ffedd5", accent: "#facc15", spots: "#c2410c",
      shape: "stomp", eggBg: "#ffedd5", eggSpot: "#eab308",
    },
    {
      id: "bubbles", name: "Bubbles", species: "Ocean Mosasaurus", rarity: "Rare", eggCost: 500,
      fact: "Bubbles blows giant underwater bubbles whenever you get a streak!",
      body: "#06b6d4", belly: "#ecfeff", accent: "#0284c7", spots: "#67e8f9",
      shape: "bubbles", eggBg: "#cffafe", eggSpot: "#0891b2",
    },
    {
      id: "leafy", name: "Leafy", species: "Forest Therizinosaurus", rarity: "Rare", eggCost: 500,
      fact: "Leafy uses giant gentle claws to garden sweet berries in Dino Park.",
      body: "#84cc16", belly: "#f7fee7", accent: "#15803d", spots: "#65a30d",
      shape: "raptor", eggBg: "#ecfccb", eggSpot: "#4d7c0f",
    },
    {
      id: "zippy", name: "Zippy", species: "Lime Gallimimus", rarity: "Rare", eggCost: 500,
      fact: "Zippy can sprint across the whole savanna before you finish counting!",
      body: "#a3e635", belly: "#ecfccb", accent: "#eab308", spots: "#65a30d",
      shape: "longneck", eggBg: "#f7fee7", eggSpot: "#84cc16",
    },

    // --- EPIC (700 pts) ---
    {
      id: "ember", name: "Ember", species: "Volcano Baryonyx", rarity: "Epic", eggCost: 700,
      fact: "Ember's warm fiery scales glow cozy orange like a campfire.",
      body: "#ef4444", belly: "#fee2e2", accent: "#f59e0b", spots: "#b91c1c",
      shape: "spino", eggBg: "#fee2e2", eggSpot: "#ef4444",
    },
    {
      id: "frosty", name: "Frosty", species: "Ice Cryolophosaurus", rarity: "Epic", eggCost: 700,
      fact: "Frosty sports an icy-blue pompadour crest from the snowy peaks!",
      body: "#7dd3fc", belly: "#f0f9ff", accent: "#0369a1", spots: "#38bdf8",
      shape: "frosty", eggBg: "#e0f2fe", eggSpot: "#0284c7",
    },
    {
      id: "atlas", name: "Atlas", species: "Cobalt Argentinosaurus", rarity: "Epic", eggCost: 700,
      fact: "Atlas is the biggest gentle giant in Dino Park — and loves tiny bugs!",
      body: "#3b82f6", belly: "#eff6ff", accent: "#1e40af", spots: "#93c5fd",
      shape: "longneck", eggBg: "#dbeafe", eggSpot: "#1d4ed8",
    },
    {
      id: "comet", name: "Comet", species: "Starry Quetzalcoatlus", rarity: "Epic", eggCost: 700,
      fact: "Comet soars among shooting stars with giant golden wings!",
      body: "#6366f1", belly: "#e0e7ff", accent: "#facc15", spots: "#818cf8",
      shape: "ptero", eggBg: "#e0e7ff", eggSpot: "#facc15",
    },
    {
      id: "jade", name: "Jade", species: "Crystal Kentrosaurus", rarity: "Epic", eggCost: 700,
      fact: "Jade has sparkling crystal back plates that chime when you spell!",
      body: "#14b8a6", belly: "#ccfbf1", accent: "#f472b6", spots: "#0d9488",
      shape: "stego", eggBg: "#ccfbf1", eggSpot: "#ec4899",
    },
    {
      id: "amber", name: "Amber", species: "Honey Oviraptor", rarity: "Epic", eggCost: 700,
      fact: "Amber protects every egg in the hatchery with warm golden feathers.",
      body: "#f59e0b", belly: "#fef3c7", accent: "#b45309", spots: "#fde047",
      shape: "frosty", eggBg: "#fef3c7", eggSpot: "#d97706",
    },

    // --- LEGENDARY (1,000 pts) ---
    {
      id: "titan", name: "Titan", species: "Ruby Giganotosaurus", rarity: "Legendary", eggCost: 1000,
      fact: "Titan is a legendary champion who celebrates every Three-Bee word!",
      body: "#e11d48", belly: "#ffe4e6", accent: "#facc15", spots: "#9f1239",
      shape: "titan", eggBg: "#ffe4e6", eggSpot: "#facc15",
    },
    {
      id: "aurora", name: "Aurora", species: "Prism Amargasaurus", rarity: "Legendary", eggCost: 1000,
      fact: "Aurora's twin neck sails shimmer with every color of the northern lights!",
      body: "#ec4899", belly: "#fdf2f8", accent: "#38bdf8", spots: "#a855f7",
      shape: "aurora", eggBg: "#fae8ff", eggSpot: "#38bdf8",
    },
    {
      id: "nova", name: "Nova", species: "Starlight Sea King", rarity: "Legendary", eggCost: 1000,
      fact: "Nova rules the deep Starlight Sea and wears a shimmering crown!",
      body: "#4f46e5", belly: "#e0e7ff", accent: "#facc15", spots: "#22d3ee",
      shape: "nova", eggBg: "#e0e7ff", eggSpot: "#facc15",
    },
    {
      id: "king", name: "King Roar", species: "Royal Mega-Rex", rarity: "Legendary", eggCost: 1000,
      fact: "King Roar rules all of Dino Park with kindness, giggles, and gold crowns!",
      body: "#a78bfa", belly: "#ede9fe", accent: "#facc15", spots: "#7c3aed",
      shape: "king", eggBg: "#ede9fe", eggSpot: "#facc15",
    },
  ];

  const STARTER_BUDDY = {
    id: "sprout",
    name: "Sprout",
    species: "Hatchery Helper",
    rarity: "Starter",
    eggCost: 0,
    fact: "Sprout cheers you on while your dino eggs crack and hatch!",
    body: "#84cc16",
    belly: "#ecfccb",
    accent: "#4d7c0f",
    spots: "#65a30d",
    shape: "sprout",
    eggBg: "#ecfccb",
    eggSpot: "#65a30d",
  };

  function getDinoById(id) {
    if (id === "sprout") return STARTER_BUDDY;
    return DINO_ROSTER.find((d) => d.id === id) || STARTER_BUDDY;
  }

  function renderEyesAndMouth(mood, cx, cy) {
    if (mood === "happy") {
      return `
        <path d="M ${cx - 14} ${cy} Q ${cx - 9} ${cy - 7} ${cx - 4} ${cy}" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M ${cx + 5} ${cy} Q ${cx + 10} ${cy - 7} ${cx + 15} ${cy}" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="${cx - 16}" cy="${cy + 6}" r="4.5" fill="#fb7185" opacity="0.55"/>
        <circle cx="${cx + 17}" cy="${cy + 6}" r="4.5" fill="#fb7185" opacity="0.55"/>
        <path d="M ${cx - 6} ${cy + 9} Q ${cx + 1} ${cy + 19} ${cx + 9} ${cy + 9} Z" fill="#ef4444" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
      `;
    }
    if (mood === "encourage") {
      return `
        <circle cx="${cx - 8}" cy="${cy}" r="5.2" fill="#1e293b"/>
        <circle cx="${cx - 6.5}" cy="${cy - 1.8}" r="1.9" fill="#ffffff"/>
        <circle cx="${cx + 10}" cy="${cy}" r="5.2" fill="#1e293b"/>
        <circle cx="${cx + 11.5}" cy="${cy - 1.8}" r="1.9" fill="#ffffff"/>
        <circle cx="${cx - 15}" cy="${cy + 7}" r="4" fill="#fb7185" opacity="0.45"/>
        <circle cx="${cx + 16}" cy="${cy + 7}" r="4" fill="#fb7185" opacity="0.45"/>
        <path d="M ${cx - 4} ${cy + 11} Q ${cx + 1} ${cy + 15} ${cx + 7} ${cy + 11}" fill="none" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round"/>
      `;
    }
    return `
      <circle cx="${cx - 8}" cy="${cy}" r="5.5" fill="#1e293b"/>
      <circle cx="${cx - 6}" cy="${cy - 2}" r="2.2" fill="#ffffff"/>
      <circle cx="${cx + 10}" cy="${cy}" r="5.5" fill="#1e293b"/>
      <circle cx="${cx + 12}" cy="${cy - 2}" r="2.2" fill="#ffffff"/>
      <circle cx="${cx - 15}" cy="${cy + 6}" r="4.2" fill="#fb7185" opacity="0.5"/>
      <circle cx="${cx + 16}" cy="${cy + 6}" r="4.2" fill="#fb7185" opacity="0.5"/>
      <path d="M ${cx - 5} ${cy + 9} Q ${cx + 1} ${cy + 16} ${cx + 8} ${cy + 9}" fill="none" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round"/>
    `;
  }

  function renderDinoSVG(dinoId, mood = "idle", golden = false) {
    const d = getDinoById(dinoId);
    const s = d.shape;
    const stroke = "#1e293b";

    let backExtras = "";
    let headExtras = "";
    let frontExtras = "";

    if (s === "stego" || s === "sprout") {
      backExtras = `
        <polygon points="48,54 58,34 68,52" fill="${d.accent}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="36,68 42,48 54,60" fill="${d.accent}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="28,84 30,66 44,74" fill="${d.accent}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      `;
    }
    if (s === "spino") {
      backExtras = `
        <path d="M 32 82 Q 22 42 54 44 Q 68 48 64 78 Z" fill="${d.accent}" stroke="${stroke}" stroke-width="2.8"/>
        <path d="M 42 78 L 46 50 M 52 76 L 56 50" stroke="${d.spots}" stroke-width="3" stroke-linecap="round"/>
      `;
    }
    if (s === "ptero" || s === "glider") {
      const w2 = s === "glider" ? "#facc15" : d.accent;
      backExtras = `
        <path d="M 48 66 Q 10 38 14 72 Q 26 84 50 82 Z" fill="${d.accent}" stroke="${stroke}" stroke-width="2.8"/>
        <path d="M 88 66 Q 128 38 124 72 Q 112 84 86 82 Z" fill="${w2}" stroke="${stroke}" stroke-width="2.8"/>
      `;
      if (s === "glider") {
        headExtras = `<path d="M 68 24 Q 56 8 50 18 Q 60 26 66 29 Z" fill="#facc15" stroke="${stroke}" stroke-width="2.2"/>`;
      } else {
        headExtras = `<polygon points="72,30 50,18 66,42" fill="${d.accent}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>`;
      }
    }
    if (s === "trike" || s === "stomp") {
      backExtras = `
        <path d="M 52 34 C 42 16, 62 10, 72 24 C 82 10, 102 18, 94 36 Z" fill="${d.accent}" stroke="${stroke}" stroke-width="2.8"/>
      `;
      if (s === "stomp") {
        backExtras += `
          <polygon points="52,20 44,6 60,16" fill="#fef3c7" stroke="${stroke}" stroke-width="2"/>
          <polygon points="72,15 72,3 80,15" fill="#fef3c7" stroke="${stroke}" stroke-width="2"/>
          <polygon points="94,20 104,7 90,26" fill="#fef3c7" stroke="${stroke}" stroke-width="2"/>
        `;
      }
      headExtras = `
        <polygon points="94,28 112,16 100,36" fill="#fef3c7" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="78,24 90,10 88,30" fill="#fef3c7" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="104,42 117,37 106,49" fill="#fef3c7" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
      `;
    }
    if (s === "para") {
      headExtras = `<path d="M 66 30 Q 40 12 36 24 Q 44 34 64 38 Z" fill="${d.accent}" stroke="${stroke}" stroke-width="2.5"/>`;
    }
    if (s === "frosty") {
      headExtras = `
        <path d="M 66 25 Q 76 6 94 14 Q 88 26 78 27 Z" fill="${d.accent}" stroke="${stroke}" stroke-width="2.4"/>
      `;
    }
    if (s === "raptor") {
      headExtras = `
        <path d="M 68 24 Q 54 10 48 20 Q 58 26 64 30 Z" fill="${d.accent}" stroke="${stroke}" stroke-width="2.2"/>
        <path d="M 74 22 Q 62 6 58 16 Q 66 24 70 28 Z" fill="#fde047" stroke="${stroke}" stroke-width="2.2"/>
      `;
    }
    if (s === "carno" || s === "titan") {
      headExtras = `
        <polygon points="68,26 60,12 75,23" fill="#fef3c7" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="88,26 96,12 83,23" fill="#fef3c7" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
      `;
    }
    if (s === "pachy") {
      headExtras = `<path d="M 59 32 Q 78 10 98 32 Z" fill="${d.accent}" stroke="${stroke}" stroke-width="2.6"/>`;
    }
    if (s === "ankylo") {
      backExtras = `
        <ellipse cx="32" cy="96" rx="11" ry="9" fill="${d.accent}" stroke="${stroke}" stroke-width="2.6"/>
        <circle cx="48" cy="60" r="6" fill="${d.accent}" stroke="${stroke}" stroke-width="2.2"/>
        <circle cx="38" cy="74" r="6" fill="${d.accent}" stroke="${stroke}" stroke-width="2.2"/>
      `;
    }
    if (s === "aurora") {
      backExtras = `
        <path d="M 68 68 Q 52 44 62 34 Q 72 48 74 68 Z" fill="${d.accent}" stroke="${stroke}" stroke-width="2.4"/>
        <path d="M 74 56 Q 58 32 68 24 Q 78 36 80 56 Z" fill="#facc15" stroke="${stroke}" stroke-width="2.4"/>
      `;
    }
    if (s === "bubbles" || s === "nova") {
      backExtras = `
        <path d="M 42 92 Q 16 90 12 72 Q 24 76 30 82 Q 20 96 14 100 Q 28 100 44 96 Z" fill="${d.accent}" stroke="${stroke}" stroke-width="2.4"/>
      `;
    }
    if (s === "nugget" || s === "diplodocus") {
      frontExtras = `
        <polygon points="70,64 60,58 60,70" fill="${d.accent}" stroke="${stroke}" stroke-width="2"/>
        <polygon points="74,64 84,58 84,70" fill="${d.accent}" stroke="${stroke}" stroke-width="2"/>
        <circle cx="72" cy="64" r="3.5" fill="#fde047" stroke="${stroke}" stroke-width="1.8"/>
      `;
    }
    if (s === "king" || s === "titan" || s === "nova" || golden) {
      headExtras += `
        <polygon points="66,24 62,8 73,16 80,5 87,16 98,8 94,24" fill="#facc15" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="80" cy="17" r="2.6" fill="#ef4444"/>
      `;
    }
    if (s === "sprout") {
      headExtras += `
        <path d="M 78 24 Q 76 12 68 10 Q 74 6 80 16 Q 86 6 92 10 Q 84 12 80 24" fill="#22c55e" stroke="${stroke}" stroke-width="2"/>
      `;
    }

    const isLongNeck = s === "longneck" || s === "plesio" || s === "diplodocus" || s === "aurora";
    const isAquatic = s === "plesio" || s === "bubbles" || s === "nova";
    const headY = isLongNeck ? 30 : 42;
    const headX = isLongNeck ? 82 : 78;

    const bodySvg = isLongNeck
      ? `
        <path d="M 46 95 Q 20 96 18 82 Q 26 84 44 82 Z" fill="${d.body}" stroke="${stroke}" stroke-width="2.8" stroke-linejoin="round"/>
        <ellipse cx="64" cy="86" rx="26" ry="20" fill="${d.body}" stroke="${stroke}" stroke-width="2.8"/>
        <ellipse cx="66" cy="90" rx="16" ry="12" fill="${d.belly}"/>
        <path d="M 70 72 Q 74 44 76 34 L 90 36 Q 88 58 84 78 Z" fill="${d.body}" stroke="${stroke}" stroke-width="2.8"/>
        <ellipse cx="${headX}" cy="${headY}" rx="20" ry="16" fill="${d.body}" stroke="${stroke}" stroke-width="2.8"/>
        <ellipse cx="${headX - 3}" cy="${headY + 5}" rx="12" ry="8" fill="${d.belly}" opacity="0.6"/>
      `
      : `
        <path d="M 44 96 Q 16 98 14 80 Q 26 84 44 80 Z" fill="${d.body}" stroke="${stroke}" stroke-width="2.8" stroke-linejoin="round"/>
        <ellipse cx="66" cy="84" rx="26" ry="22" fill="${d.body}" stroke="${stroke}" stroke-width="2.8"/>
        <ellipse cx="70" cy="88" rx="16" ry="15" fill="${d.belly}"/>
        <ellipse cx="${headX}" cy="${headY}" rx="23" ry="19" fill="${d.body}" stroke="${stroke}" stroke-width="2.8"/>
        <circle cx="52" cy="76" r="4" fill="${d.spots}" opacity="0.7"/>
        <circle cx="46" cy="88" r="3" fill="${d.spots}" opacity="0.7"/>
        <path d="M 80 76 Q 92 78 90 84 Q 82 86 76 82" fill="${d.body}" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>
      `;

    const legsSvg = isAquatic
      ? `
        <ellipse cx="52" cy="104" rx="10" ry="5" fill="${d.accent}" stroke="${stroke}" stroke-width="2.4"/>
        <ellipse cx="78" cy="104" rx="10" ry="5" fill="${d.accent}" stroke="${stroke}" stroke-width="2.4"/>
      `
      : `
        <rect x="50" y="100" width="12" height="12" rx="5" fill="${d.body}" stroke="${stroke}" stroke-width="2.6"/>
        <rect x="72" y="100" width="12" height="12" rx="5" fill="${d.body}" stroke="${stroke}" stroke-width="2.6"/>
      `;

    const goldenGlow = golden
      ? `<circle cx="70" cy="64" r="56" fill="none" stroke="#facc15" stroke-width="3" stroke-dasharray="6 5" opacity="0.85"/>
         <text x="16" y="24" font-size="18">✨</text>
         <text x="110" y="26" font-size="16">⭐</text>`
      : "";

    return `
      <svg viewBox="0 0 140 122" class="dino-svg ${mood === "happy" ? "mood-happy" : mood === "encourage" ? "mood-encourage" : "mood-idle"}" aria-label="${d.name}">
        ${goldenGlow}
        <ellipse cx="66" cy="112" rx="34" ry="5.5" fill="rgba(15,23,42,0.12)"/>
        ${backExtras}
        ${legsSvg}
        ${bodySvg}
        ${headExtras}
        ${renderEyesAndMouth(mood, headX - 1, headY - 2)}
        ${frontExtras}
      </svg>
    `;
  }

  const EGG_STAGE_LABELS = [
    "Warm & cozy",
    "Tiny crack!",
    "Branching crack!",
    "Side crack!",
    "Glowing cracks!",
    "Eyes peeking!",
    "Shell flaking!",
    "Shining bright!",
    "Wiggling hard!",
    "Almost hatching!",
    "Hatching now!",
  ];

  function getEggStage(progress, total) {
    const safeProgress = Math.max(0, Number(progress) || 0);
    const ratio = total > 0 ? safeProgress / total : 0;
    let stage = 0;
    if (ratio >= 1) stage = 10;
    else if (ratio >= 0.93) stage = 9;
    else if (ratio >= 0.85) stage = 8;
    else if (ratio >= 0.74) stage = 7;
    else if (ratio >= 0.62) stage = 6;
    else if (ratio >= 0.50) stage = 5;
    else if (ratio >= 0.40) stage = 4;
    else if (ratio >= 0.28) stage = 3;
    else if (ratio >= 0.15) stage = 2;
    else if (safeProgress > 0) stage = 1;
    return { stage, label: EGG_STAGE_LABELS[stage] };
  }

  function renderEggSVG(progress, total, dinoId) {
    const d = getDinoById(dinoId);
    const { stage, label } = getEggStage(progress, total);
    const stroke = "#1e293b";

    if (stage >= 10) {
      return `
        <svg viewBox="0 0 140 128" class="egg-svg egg-hatched" data-egg-stage="10" aria-label="${label}">
          <circle cx="70" cy="60" r="52" fill="#fef08a" opacity="0.5"/>
          <ellipse cx="70" cy="110" rx="44" ry="10" fill="#a16207" stroke="${stroke}" stroke-width="2.5"/>
          <path d="M 36 86 Q 70 108 104 86 L 96 66 L 84 74 L 70 62 L 56 74 L 44 66 Z" fill="${d.eggBg}" stroke="${stroke}" stroke-width="2.8" stroke-linejoin="round"/>
          <text x="20" y="34" font-size="22">✨</text>
          <text x="102" y="34" font-size="22">⭐</text>
          <text x="60" y="24" font-size="22">🎉</text>
        </svg>
      `;
    }

    let aura = "";
    let lightRays = "";
    let shellExtras = "";
    let peekEyes = "";
    let crackPaths = "";
    let flyingChips = "";
    let stateClass = "egg-bob";

    if (stage >= 8) {
      stateClass = "egg-urgent";
    } else if (stage >= 2) {
      stateClass = "egg-wobble";
    }

    if (stage >= 1) {
      // Stage 1: Initial hairline crack on left side
      crackPaths += `<path d="M 52 52 L 58 58 L 54 65" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    if (stage >= 2) {
      // Stage 2: Forked crack + first fallen shell chip in nest
      crackPaths += `<path d="M 58 58 L 67 62 M 54 65 L 62 72" fill="none" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      shellExtras += `<polygon points="44,104 51,101 50,108" fill="${d.eggBg}" stroke="${stroke}" stroke-width="1.5"/>`;
    }
    if (stage >= 3) {
      // Stage 3: Right side crack
      crackPaths += `<path d="M 89 48 L 79 56 L 86 64 L 75 71" fill="none" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    if (stage >= 4) {
      // Stage 4: Top dome crack + warm underglow
      aura = `<circle cx="70" cy="64" r="44" fill="#fde047" opacity="0.22"/>`;
      crackPaths += `<path d="M 70 18 L 66 29 L 74 37 L 68 46" fill="none" stroke="${stroke}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>`;
      crackPaths += `<path d="M 66 29 L 74 37" fill="none" stroke="#f59e0b" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    if (stage >= 5) {
      // Stage 5: Center horizontal split with glowing eyes peeking out
      peekEyes = `
        <ellipse cx="70" cy="60" rx="22" ry="9" fill="#0f172a"/>
        <circle cx="62" cy="60" r="4" fill="#fde047"/>
        <circle cx="63" cy="59" r="1.5" fill="#ffffff"/>
        <circle cx="78" cy="60" r="4" fill="#fde047"/>
        <circle cx="79" cy="59" r="1.5" fill="#ffffff"/>
      `;
    }
    if (stage >= 6) {
      // Stage 6: Lower flaking cracks + more nest shell fragments
      crackPaths += `<path d="M 42 78 L 54 84 L 49 93 M 98 76 L 86 83 L 92 92" fill="none" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      shellExtras += `
        <polygon points="88,105 96,102 94,109" fill="${d.eggBg}" stroke="${stroke}" stroke-width="1.5"/>
        <polygon points="64,109 71,106 72,112" fill="${d.eggBg}" stroke="${stroke}" stroke-width="1.5"/>
      `;
    }
    if (stage >= 7) {
      // Stage 7: Golden light beams radiating from cracks + sparkles
      aura = `<circle cx="70" cy="62" r="48" fill="#fde047" opacity="0.34"/>`;
      lightRays = `
        <line x1="22" y1="54" x2="31" y2="57" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
        <line x1="118" y1="54" x2="109" y2="57" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
        <line x1="26" y1="36" x2="36" y2="42" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>
        <line x1="114" y1="36" x2="104" y2="42" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>
      `;
      crackPaths += `<path d="M 44 74 L 58 78 L 70 72 L 82 79 L 96 74" fill="none" stroke="#f59e0b" stroke-width="2.8" stroke-linecap="round"/>`;
    }
    if (stage >= 8) {
      // Stage 8: Crest peeking at top crack + tilted mini cap feel
      shellExtras += `
        <path d="M 63 22 L 70 11 L 77 22 Z" fill="${d.body}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M 52 24 Q 70 17 88 24" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round"/>
      `;
    }
    if (stage >= 9) {
      // Stage 9: Intense golden aura + flying shell chips ready to pop
      aura = `<circle cx="70" cy="60" r="53" fill="#fde047" opacity="0.48"/>`;
      flyingChips = `
        <polygon points="24,68 31,64 29,72" fill="${d.eggBg}" stroke="${stroke}" stroke-width="1.6"/>
        <polygon points="111,64 118,69 110,72" fill="${d.eggBg}" stroke="${stroke}" stroke-width="1.6"/>
        <polygon points="66,6 73,4 71,10" fill="${d.eggBg}" stroke="${stroke}" stroke-width="1.5"/>
        <text x="16" y="28" font-size="14">✨</text>
        <text x="108" y="28" font-size="14">✨</text>
      `;
    }

    return `
      <svg viewBox="0 0 140 128" class="egg-svg ${stateClass}" data-egg-stage="${stage}" aria-label="Mystery Dinosaur Egg — ${label}">
        ${aura}
        ${lightRays}
        <ellipse cx="70" cy="112" rx="46" ry="11" fill="#92400e" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M 26 108 Q 70 122 114 108" fill="none" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>
        <path d="M 70 16 C 95 16, 108 52, 106 80 C 104 100, 88 108, 70 108 C 52 108, 36 100, 34 80 C 32 52, 45 16, 70 16 Z"
              fill="${d.eggBg}" stroke="${stroke}" stroke-width="3"/>
        <ellipse cx="52" cy="40" rx="7" ry="10" fill="${d.eggSpot}" opacity="0.55" transform="rotate(-18 52 40)"/>
        <circle cx="88" cy="36" r="6" fill="${d.eggSpot}" opacity="0.55"/>
        <circle cx="46" cy="84" r="7" fill="${d.eggSpot}" opacity="0.55"/>
        <ellipse cx="90" cy="86" rx="8" ry="6" fill="${d.eggSpot}" opacity="0.55" transform="rotate(20 90 86)"/>
        <path d="M 55 24 Q 44 36 42 54" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
        ${peekEyes}
        ${crackPaths}
        ${shellExtras}
        ${flyingChips}
      </svg>
    `;
  }

  window.DINO_ROSTER = DINO_ROSTER;
  window.STARTER_BUDDY = STARTER_BUDDY;
  window.getDinoById = getDinoById;
  window.getEggStage = getEggStage;
  window.renderDinoSVG = renderDinoSVG;
  window.renderEggSVG = renderEggSVG;
})();
