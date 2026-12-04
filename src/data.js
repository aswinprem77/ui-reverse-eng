import { aisles, items } from "./catalog.js";
export { aisles };
export const LAUNCH_END = "2027-01-31T18:29:59.000Z";
export const offers = [
  {
    code: "NEXORA10",
    rate: 0.1,
    label: "10% off your first device",
    desc: "Your first order, a little better. Minimum order ₹5,000.",
    min: 5000,
    first: true,
    expires: LAUNCH_END,
  },
  {
    code: "SOUND15",
    rate: 0.15,
    label: "15% off personal audio",
    desc: "Save on eligible headphones.",
    aisle: 2,
    min: 5000,
  },
  {
    code: "BUILD5",
    rate: 0.05,
    label: "5% off PC components",
    desc: "A little more room in your build budget.",
    parts: true,
    min: 5000,
  },
];
export const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
const ratings = [4.8, 4.9, 4.8, 4.6, 4.8, 4.3, 4.7, 4.9, 4.6, 4.8, 4.9, 4.5];
const baseProducts = items.map(([name, aisle, price, spec, fresh], index) => ({
  id: "p" + index,
  name,
  aisle,
  price,
  spec,
  fresh,
  brand: index === 2 ? "Sony" : "Apple",
  image:
    "/assets/" +
    aisles[aisle].toLowerCase() +
    (index >= 6 ? "-2" : "") +
    ".webp",
  rating: ratings[index],
  reviews: [128, 96, 284, 87, 124, 53, 201, 75, 143, 63, 109, 44][index],
  original: Math.round(price * 1.12),
  available: index !== 10,
  description: [
    "A capable camera, a vibrant display, and space for the moments you want to keep.",
    "A remarkably portable workspace. Made for focused work, creative projects, and everything in between.",
    "Get closer to your music with immersive wireless audio and noise cancellation.",
    "An everyday companion for movement, messages, and the essentials on your wrist.",
    "A versatile canvas for ideas, entertainment, and work on the move.",
    "Bring precision and a considered finish to your everyday setup.",
  ][aisle],
}));
const additions = [
  [
    "Samsung Galaxy Z Fold6",
    0,
    139999,
    "256 GB · Silver Shadow",
    "Samsung",
    "fold6",
  ],
  [
    "Samsung Galaxy S24 Ultra",
    0,
    109999,
    "256 GB · Titanium Gray",
    "Samsung",
    "s24-ultra",
  ],
  [
    "MacBook Pro 16-inch M4 Max",
    1,
    349900,
    "36 GB · 1 TB · Space Black",
    "Apple",
    "macbook-pro-m4",
  ],
  ["Sony WH-1000XM6", 2, 39990, "Black · Wireless ANC", "Sony", "sony-xm6"],
  [
    "Sony BRAVIA 8 OLED 55-inch",
    5,
    149990,
    "55-inch · 4K OLED · Google TV",
    "Sony",
    "bravia8",
  ],
  [
    "iPad Pro 13-inch M4",
    4,
    129900,
    "256 GB · Space Black · Wi-Fi",
    "Apple",
    "ipad-pro-m4",
  ],
  [
    "Samsung Galaxy Watch7",
    3,
    29999,
    "44 mm · Bluetooth · Green",
    "Samsung",
    "watch7",
  ],
  [
    "Samsung Galaxy Tab S9",
    4,
    72999,
    "128 GB · Wi-Fi · Graphite",
    "Samsung",
    "tabs9",
  ],
  [
    "Apple MagSafe Charger",
    5,
    4500,
    "USB-C · Magnetic charging",
    "Apple",
    "magsafe",
  ],
  [
    "Apple AirPods Pro 2",
    2,
    24900,
    "USB-C · Active Noise Cancellation",
    "Apple",
    "airpods-pro2",
  ],
  [
    "Samsung T7 Portable SSD",
    5,
    8999,
    "1 TB · USB 3.2 Gen 2",
    "Samsung",
    "samsung-t7",
  ],
  [
    "Anker 735 Nano II Charger",
    5,
    6499,
    "65 W · 2 USB-C + USB-A",
    "Anker",
    "anker-charger",
  ],
].map(([name, aisle, price, spec, brand, file], i) => ({
  id: "p" + (i + 12),
  name,
  aisle,
  price,
  spec,
  brand,
  image: "/assets/nexora/" + file + ".webp",
  rating: [4.7, 4.8, 4.9, 4.8, 4.6, 4.9, 4.5, 4.7, 4.5, 4.8, 4.7, 4.6][i],
  reviews: 42 + i * 7,
  original: Math.round(price * 1.12),
  available: true,
  fresh: i % 2 === 0,
  description:
    "Considered materials and capable technology, brought together for your everyday.",
}));
export const products = [
  ...baseProducts.map((p) => ({
    ...p,
    price: Math.round((p.price * 83) / 100) * 100 - 1,
    original: Math.round((p.original * 83) / 100) * 100 - 1,
  })),
  ...additions,
].map((p, index) => {
  const isDevice = [0, 1, 4].includes(p.aisle);
  const color = p.spec.split(" · ").at(-1);
  const variants = [
    {
      id: "base",
      label: p.spec,
      color: color,
      price: p.price,
      image: p.image,
      available: p.available,
      spec: p.spec,
      stock: p.available ? 12 : 0,
    },
    ...(isDevice
      ? [
          {
            id: "expanded",
            label: p.spec
              .replace(
                /(16|36) GB/,
                (m, n) => (Number(n) === 36 ? 48 : 24) + " GB",
              )
              .replace(/(128|256) GB/, (m, n) => Number(n) * 2 + " GB"),
            color: color,
            price: p.price + (p.aisle === 1 ? 20000 : 10000),
            image: p.image,
            available: true,
            spec: p.spec
              .replace(
                /(16|36) GB/,
                (m, n) => (Number(n) === 36 ? 48 : 24) + " GB",
              )
              .replace(/(128|256) GB/, (m, n) => Number(n) * 2 + " GB"),
            stock: 5,
          },
        ]
      : []),
  ];
  return {
    ...p,
    variants,
    stock: p.available ? 12 : 0,
    popularity: 1000 - index * 21,
    warranty: "Manufacturer warranty · terms by product",
    gallery: [
      p.image,
      ...([12, 13, 14, 15, 17].includes(index)
        ? [p.image.replace(".webp", "-detail.webp")]
        : index === 6
          ? ["/assets/studio-phone.webp"]
          : []),
    ],
    specifications: {
      Configuration: p.spec,
      Category: aisles[p.aisle],
      Connectivity: [0, 1, 3, 4].includes(p.aisle)
        ? "Wi-Fi / Bluetooth"
        : p.aisle === 2
          ? "Bluetooth"
          : "See configuration",
    },
  };
});
export function resolveVariant(id, variant = "base") {
  const p = products.find((p) => p.id === id);
  if (!p) return null;
  const v = p.variants.find((v) => v.id === variant);
  if (!v) return null;
  return {
    ...p,
    ...v,
    original: p.original + (v.price - p.price),
    specifications: { ...p.specifications, Configuration: v.spec },
    id: p.id,
    variantId: v.id,
    cartKey: p.id + ":" + v.id,
  };
}
export const componentGroups = [
  {
    id: "cpu",
    name: "Processor",
    icon: "cpu",
    options: [
      {
        id: "c0-0",
        name: "AMD Ryzen 5 7600",
        price: 199,
        watts: 88,
        spec: "6 cores · 12 threads · AM5",
        socket: "AM5",
        memory: "DDR5",
        maxRam: 128,
      },
      {
        id: "c0-1",
        name: "AMD Ryzen 7 7700",
        price: 289,
        watts: 88,
        spec: "8 cores · 16 threads · AM5",
        socket: "AM5",
        memory: "DDR5",
        maxRam: 128,
      },
    ],
  },
  {
    id: "motherboard",
    name: "Motherboard",
    icon: "board",
    options: [
      {
        id: "c1-0",
        name: "MSI PRO B650M-A WiFi",
        price: 159,
        watts: 42,
        spec: "AM5 · DDR5 · Micro-ATX · Wi-Fi",
        socket: "AM5",
        memory: "DDR5",
        size: "mATX",
        ramSlots: 4,
        maxRam: 256,
        storageInterfaces: ["NVMe"],
        biosVerified: false,
      },
      {
        id: "c1-1",
        name: "ASUS TUF B650-Plus WiFi",
        price: 199,
        watts: 48,
        spec: "AM5 · DDR5 · ATX · Wi-Fi",
        socket: "AM5",
        memory: "DDR5",
        size: "ATX",
        ramSlots: 4,
        maxRam: 256,
        storageInterfaces: ["NVMe"],
        biosVerified: false,
      },
    ],
  },
  {
    id: "ram",
    name: "Memory",
    icon: "ram",
    options: [
      {
        id: "c3-0",
        name: "Corsair Vengeance 16 GB",
        price: 59,
        watts: 7,
        spec: "2 × 8 GB · DDR5 · 5200 MT/s",
        memory: "DDR5",
        capacityGB: 16,
        modules: 2,
      },
      {
        id: "c3-1",
        name: "Corsair Vengeance 32 GB",
        price: 99,
        watts: 10,
        spec: "2 × 16 GB · DDR5 · 5600 MT/s",
        memory: "DDR5",
        capacityGB: 32,
        modules: 2,
      },
    ],
  },
  {
    id: "gpu",
    name: "Graphics card",
    icon: "gpu",
    options: [
      {
        id: "c2-0",
        name: "GeForce RTX 4060",
        price: 299,
        watts: 115,
        spec: "8 GB GDDR6 · PCIe 4.0",
        length: null,
        pciePins: null,
        recommendedSystemPSU: 550,
      },
      {
        id: "c2-1",
        name: "GeForce RTX 4070",
        price: 549,
        watts: 200,
        recommendedSystemPSU: 650,
        spec: "12 GB GDDR6X · PCIe 4.0",
        length: null,
        pciePins: null,
      },
    ],
  },
  {
    id: "storage",
    name: "Storage",
    icon: "storage",
    options: [
      {
        id: "c4-0",
        name: "Samsung 980 1 TB",
        price: 69,
        watts: 6,
        spec: "M.2 2280 · PCIe NVMe · 1 TB",
        interface: "NVMe",
      },
      {
        id: "c4-1",
        name: "Samsung 980 PRO 2 TB",
        price: 119,
        watts: 8,
        spec: "M.2 2280 · PCIe 4.0 · 2 TB",
        interface: "NVMe",
      },
    ],
  },
  {
    id: "cooler",
    name: "CPU cooler",
    icon: "fan",
    options: [
      {
        id: "c5-0",
        name: "Thermalright Assassin X 120",
        price: 25,
        watts: 3,
        spec: "120 mm fan · 148 mm height · AM5",
        socket: "AM5",
        height: 148,
      },
      {
        id: "c5-1",
        name: "DeepCool AK400",
        price: 35,
        watts: 4,
        spec: "120 mm fan · 155 mm height · AM5",
        socket: "AM5",
        height: 155,
      },
    ],
  },
  {
    id: "psu",
    name: "Power supply",
    icon: "power",
    options: [
      {
        id: "c7-0",
        name: "Corsair RM650",
        price: 89,
        watts: 0,
        spec: "650 W · 80 Plus Gold · Modular",
        capacity: 650,
        pciePins: null,
      },
      {
        id: "c7-1",
        name: "Corsair RM750e",
        price: 109,
        watts: 0,
        spec: "750 W · 80 Plus Gold · Modular",
        capacity: 750,
        pciePins: null,
      },
    ],
  },
  {
    id: "case",
    name: "PC cabinet",
    icon: "case",
    options: [
      {
        id: "c6-0",
        name: "Corsair 4000D Airflow",
        price: 95,
        watts: 5,
        spec: "ATX mid tower · Tempered glass · Black",
        gpuMax: 360,
        coolerMax: 170,
        formFactors: ["ATX", "mATX", "ITX"],
      },
      {
        id: "c6-1",
        name: "Fractal Design Pop Air",
        price: 89,
        watts: 7,
        spec: "ATX mid tower · Mesh front · Black",
        gpuMax: 405,
        coolerMax: 170,
        formFactors: ["ATX", "mATX", "ITX"],
      },
    ],
  },
].map((group) => ({
  ...group,
  options: group.options.map((option) => ({
    ...option,
    group: group.id,
    image: "/assets/pc/" + group.id + ".webp",
    available: true,
    brand: group.id === "gpu" ? "NVIDIA" : option.name.split(" ")[0],
    warranty: "Manufacturer warranty · terms by component",
    stock: 30,
    price: Math.round((option.price * 83) / 100) * 100 - 1,
  })),
}));
export const allParts = componentGroups.flatMap((group) => group.options);
export const allProducts = [...products, ...allParts];
export function getBuild(choices) {
  return componentGroups.flatMap((group) => {
    const part = group.options.find(
      (option) => option.id === choices[group.id],
    );
    return part ? [part] : [];
  });
}
export function compatibility(choices) {
  const selected = getBuild(choices),
    get = (id) => selected.find((p) => p.group === id);
  const issues = [],
    unknown = [],
    checks = [];
  function test(label, a, b, pass) {
    if (!a || !b) return;
    if (pass) checks.push(label);
    else issues.push(label);
  }
  const cpu = get("cpu"),
    board = get("motherboard"),
    ram = get("ram"),
    gpu = get("gpu"),
    cooler = get("cooler"),
    cabinet = get("case"),
    psu = get("psu"),
    disk = get("storage");
  test(
    "CPU socket must match motherboard socket.",
    cpu,
    board,
    cpu?.socket === board?.socket,
  );
  test(
    "RAM generation must match motherboard memory.",
    ram,
    board,
    ram?.memory === board?.memory,
  );
  test(
    "RAM capacity exceeds motherboard limit.",
    ram,
    board,
    ram?.capacityGB <=
      Math.min(board?.maxRam || Infinity, cpu?.maxRam || Infinity),
  );
  test(
    "RAM module count exceeds available slots.",
    ram,
    board,
    ram?.modules <= board?.ramSlots,
  );
  test(
    "Motherboard form factor must fit cabinet.",
    board,
    cabinet,
    cabinet?.formFactors?.includes(board?.size),
  );
  test(
    "Cooler mounting must support CPU socket.",
    cooler,
    cpu,
    cooler?.socket === cpu?.socket,
  );
  test(
    "CPU cooler exceeds cabinet clearance.",
    cooler,
    cabinet,
    cooler?.height <= cabinet?.coolerMax,
  );
  test(
    "Storage interface must be supported.",
    disk,
    board,
    board?.storageInterfaces?.includes(disk?.interface),
  );
  if (gpu && cabinet) {
    if (gpu.length == null)
      unknown.push("GPU clearance: exact board model not specified.");
    else
      test(
        "GPU length exceeds cabinet clearance.",
        gpu,
        cabinet,
        gpu.length <= cabinet.gpuMax,
      );
  }
  if (cpu && board && !board.biosVerified)
    unknown.push("CPU BIOS support: installed BIOS version not verified.");
  if (gpu && psu)
    unknown.push(
      "PSU GPU connectors: exact board and PSU revision not verified.",
    );
  const watts = selected.reduce((sum, p) => sum + p.watts, 0),
    recommended = Math.max(
      Math.ceil((watts * 1.25) / 50) * 50,
      gpu?.recommendedSystemPSU || 0,
    );
  test(
    "Power supply needs more wattage headroom.",
    psu,
    selected.length,
    psu?.capacity >= recommended,
  );
  return { issues, unknown, checks, watts, recommended };
}
export function cartTotals(cart, code, options = {}) {
  const subtotal = cart.reduce((sum, row) => sum + row.price * row.qty, 0);
  const offer = offers.find((item) => item.code === code);
  const applicable =
    offer &&
    subtotal >= (offer.min || 0) &&
    (!offer.expires || Date.now() < Date.parse(offer.expires)) &&
    (!offer.first || !options.hasOrdered);
  const eligible = !applicable
    ? 0
    : cart
        .filter(
          (item) =>
            (offer.aisle == null || offer.aisle === item.aisle) &&
            (!offer.parts || !!item.group),
        )
        .reduce((sum, row) => sum + row.price * row.qty, 0);
  const discount = Math.round(eligible * (offer?.rate || 0) * 100) / 100;
  const delivery = options.express && subtotal < 5000 && subtotal > 0 ? 199 : 0;
  return {
    subtotal,
    discount,
    delivery,
    total: subtotal - discount + delivery,
  };
}
