export const projects = [
  {
    slug: "pharmacy",
    name: "Intelligent Pharmacy",
    category: "DATA SYSTEMS / 2026",
    description:
      "Batch-level inventory, expiry monitoring, and demand forecasting.",
    stack: "Python · FastAPI · PostgreSQL",
    repo: "intelligent-pharmacy-platform",
    number: "01",
    kind: "shelf",
    problem:
      "Stock shortages and expiry risks are difficult to spot in a manual inventory workflow.",
    decision:
      "Train on earlier sales and test on later sales. Chronological validation reflects the real forecasting task and helps prevent future information leaking into training.",
    evidence:
      "The repository documents 500,000 synthetic sales transactions across 500 medicines, with chronological 80/20 validation and held-out MAE, RMSE, and MAPE.",
  },
  {
    slug: "artisan",
    name: "Artisan Story Platform",
    category: "FULL-STACK / 2026",
    description: "Connecting handmade objects to the people behind them.",
    stack: "React · Flask · MongoDB · Groq",
    repo: "ngo_qrcode_scanner",
    number: "02",
    kind: "tag",
    problem:
      "A handmade product rarely has enough space to tell its maker’s story.",
    decision:
      "Connect a physical tag to a structured artisan profile so the story can travel with the object.",
    evidence:
      "Team project at Amarswarup Foundation, January–April 2026. QR-based profile access and AI-assisted storytelling.",
  },
  {
    slug: "tokenizer",
    name: "Byte Pair Encoding",
    category: "LANGUAGE TOOLS / 2026",
    description: "From characters to tokens. No black boxes involved.",
    stack: "Python · Streamlit · JSON",
    repo: "bpe_tokenizer",
    number: "03",
    kind: "tokens",
    problem: "Tokenization is easier to understand when each merge is visible.",
    decision:
      "Represent vocabulary construction, ordered merge rules, encoding, and decoding as separate steps.",
    evidence:
      "A tokenizer implemented from scratch. The playground uses 50 merge rules trained by the repository’s actual Python implementation on its bundled corpus.",
  },
  {
    slug: "flights",
    name: "Flight Price Prediction",
    category: "MACHINE LEARNING",
    description: "Turning flight data into practical price estimates.",
    stack: "Pandas · Scikit-learn · Matplotlib",
    repo: "flight-price-prediction-dashboard",
    number: "04",
    kind: "flight",
    problem: "Flight prices depend on several interacting features.",
    decision:
      "Clean the data, engineer features, and compare regression models on a held-out test set.",
    evidence:
      "Reported project result: Random Forest achieved R² = 0.9822 on a held-out 20% test set. Extra Trees powered the dashboard. The current repository compares both model families; scores depend on the data and evaluation version.",
  },
] as const;
export const github = "https://github.com/saikirankotichintala";

export const services = [
  {
    topic: "pharmacy" as const,
    title: "Inventory and internal tools",
    deliverable:
      "A batch-level stock tracker, expiry alerts, or an internal tool that replaces a manual spreadsheet workflow.",
    example: "Example: pharmacy inventory workflow",
  },
  {
    topic: "artisan" as const,
    title: "QR-linked websites",
    deliverable:
      "A responsive website where scanning a physical tag opens a product profile, maker’s story, or customer information.",
    example: "Example: artisan profiles and QR tags",
  },
  {
    topic: "flights" as const,
    title: "Dashboards and Python APIs",
    deliverable:
      "An interactive dashboard for your data, or a FastAPI or Flask service connecting an application to its workflows.",
    example: "Example: flight-price dashboard",
  },
];
