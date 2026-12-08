/* ==========================================================================
   PURRPEDIA – CHAPTER 1, KNOWLEDGE CORNER, QUIZZES & TAXONOMY METADATA
   ========================================================================== */
window.PURRPEDIA_DATA = window.PURRPEDIA_DATA || {};

window.PURRPEDIA_DATA.meta = {
  title: "PURRPEDIA: The World of Cats",
  subtitle: "An illustrated encyclopedia of the feline kingdom.",
  dedication: "Specially created for Miss Sneha\nWith friendship, from Siddharth ❤️",
  retrievedDate: "2026-12-08",
  coverImage: {"src": "assets/images/purrpedia-cover-kitten.jpg", "originalUrl": "https://upload.wikimedia.org/wikipedia/commons/a/ab/Cute_kitten%21.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original", "sourcePage": "https://commons.wikimedia.org/wiki/File:Cute_kitten!.jpg", "photographer": "Zaid.irshaid", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"},
  domesticRegistryNote:
    "Primary domestic registry cross-checked across The International Cat Association (TICA, 73 championship/recognized breed divisions), the Cat Fanciers' Association (CFA, 45 breeds), and Fédération Internationale Féline (FIFe, 38 breeds). Different registries group longhair/shorthair pairs or point-color varieties differently — each profile shows its recognition across TICA, CFA, and FIFe.",
  wildTaxonomyNote:
    "Wild cat species follow the ASM Mammal Diversity Database (MDD v2.5, released 2026-07-28; 45 living wild Felidae species + Felis catus) and are cross-checked with the IUCN/SSC Cat Specialist Group (40 wild species in the 2017 Cat Classification Task Force checklist). Scientific counts differ because newer genomic revisions split complexes such as the Pampas cat (5 species in MDD v2.5), Oncilla (3 species), and Sunda/Mainland Leopard Cat (2 species).",
  sources: [
    {
      name: "The International Cat Association (TICA) – Browse All Breeds",
      url: "https://tica.org/ticas-breeds/browse-all-breeds/",
      note: "73 recognized breed divisions (longhair/shorthair pairs often counted individually)"
    },
    {
      name: "Cat Fanciers' Association (CFA) – Recognized Breeds",
      url: "https://cfa.org/breeds/",
      note: "45 recognized breeds (retrieved directly from cfa.org/breeds/)"
    },
    {
      name: "Fédération Internationale Féline (FIFe) – Breeds",
      url: "https://fifeweb.org/cats/breeds/",
      note: "38 recognized breeds (retrieved directly from fifeweb.org/cats/breeds/)"
    },
    {
      name: "ASM Mammal Diversity Database (MDD v2.5, 2026-07-28)",
      url: "https://www.mammaldiversity.org/releases/",
      note: "Zenodo DOI: 10.5281/zenodo.21654811 — 45 living wild Felidae species + Felis catus"
    },
    {
      name: "IUCN/SSC Cat Specialist Group – Living Species",
      url: "https://www.catsg.org/cats/livingspecies",
      note: "8 evolutionary lineages of Felidae & conservation frameworks"
    },
    {
      name: "Wild Cat Family – List by Lineage",
      url: "https://www.wildcatfamily.com/wild-cat-lists/wild-cat-family-list-by-lineage/",
      note: "Lineage-by-lineage biological classification reference"
    },
    {
      name: "Wikimedia Commons – Category:Felidae & Category:Domestic_cats",
      url: "https://commons.wikimedia.org/wiki/Category:Felidae",
      note: "Verified CC0, Public Domain, CC-BY, and CC-BY-SA photographs"
    }
  ]
};

window.PURRPEDIA_DATA.chapter1 = [
  {
    id: "what-is-a-cat",
    number: "1.1",
    title: "What Is a Cat?",
    tag: "Feline Basics",
    paragraphs: [
      "A cat is a small-to-large carnivorous mammal belonging to the biological family Felidae. Whether it is a tiny house kitten curled up on a cushion or a mighty Bengal Tiger roaming a forest, every member of the cat family shares a remarkably agile body built for balance, stealth, and precision.",
      "All cats are obligate carnivores, meaning their bodies are designed to obtain essential nutrients (such as taurine and vitamin A) primarily from meat. Unlike dogs, cats have specialized slicing teeth called carnassials, forward-facing eyes for sharp depth perception, and sensitive whiskers that detect even tiny air currents."
    ],
    callout: "Did You Know? Nearly every cat has retractable claws that stay tucked safely inside fleshy sheaths while walking—keeping them razor-sharp and whisper-quiet! (The cheetah is the famous exception, with semi-retractable claws that act like running cleats.)"
  },
  {
    id: "domestic-vs-wild",
    number: "1.2",
    title: "Domestic Cats vs. Wild Cats",
    tag: "Two Worlds",
    paragraphs: [
      "Domestic cats (Felis catus) live alongside humans as companions. Over thousands of years of living near human settlements, domestic cats developed social flexibility, tolerance for family life, and a surprising vocal habit: adult domestic cats meow primarily to communicate with humans, whereas adult wild cats rarely meow at one another.",
      "Wild cats live independently in forests, savannas, deserts, wetlands, and snowy mountains without human care. Even small wild cats—like the tiny Rusty-spotted Cat or the Sand Cat—have powerful hunting instincts and shy survival behaviours that make them strictly suited to wild habitats, not living rooms."
    ],
    callout: "Important Distinction: A stray or feral house cat is still a domestic species (Felis catus) living outdoors, whereas a Jungle Cat or Leopard Cat is a true wild species."
  },
  {
    id: "breeds-vs-species",
    number: "1.3",
    title: "Cat Breeds vs. Cat Species",
    tag: "Science Check",
    paragraphs: [
      "A species is a distinct biological group shaped by nature over thousands or millions of years—such as the Lion (Panthera leo), Snow Leopard (Panthera uncia), or Fishing Cat (Prionailurus viverrinus). Different species usually cannot interbreed to produce fertile offspring in nature.",
      "By contrast, every domestic cat breed—whether a fluffy Persian, a giant Maine Coon, a curly-coated Cornish Rex, or a hairless Sphynx—belongs to the exact same species: Felis catus! Cat breeds were created through selective breeding by humans (or preserved natural local varieties) to emphasize specific coat textures, ear shapes, body sizes, or temperaments."
    ],
    callout: "Remember: Persian, Siamese, and Ragdoll are BREEDS of one species (Felis catus). Tiger, Caracal, and Rusty-spotted Cat are separate wild SPECIES!"
  },
  {
    id: "breed-vs-coat-pattern",
    number: "1.4",
    title: "Breed vs. Coat Pattern (Myth-Buster!)",
    tag: "Essential Fact",
    paragraphs: [
      "One of the most common misunderstandings in the cat world is calling 'Tabby', 'Calico', 'Tortoiseshell', or 'Tuxedo' a cat breed. In reality, those words describe coat patterns and colours—NOT breeds!",
      "• Tabby refers to striped, swirled, or spotted markings (often with a classic 'M' shape on the forehead). A Maine Coon, an American Shorthair, a Siberian, or a random-bred street kitty can all be tabbies!\n• Calico describes a three-colour coat of white, orange/red, and black/grey patches.\n• Tortoiseshell ('tortie') describes a mottled blend of black/brown and orange/cream without large white patches.\n• Tuxedo describes a bi-colour coat that is mostly black with a white chest, paws, and chin."
    ],
    callout: "Fun Genetics Fact: Because the gene for orange vs. black coat pigment sits on the X chromosome, almost all calico and tortoiseshell cats (over 99%) are female!"
  },
  {
    id: "cat-anatomy",
    number: "1.5",
    title: "Basic Cat Anatomy",
    tag: "Built to Leap",
    paragraphs: [
      "A cat's skeleton is a marvel of flexibility. Cats have around 230–250 bones (humans have 206), with extra vertebrae in their spine and tail. Their shoulder blades are attached to the body by muscle rather than a rigid collarbone, allowing them to squeeze through any gap their head can fit into.",
      "Their tongue is covered in tiny backward-facing keratin hooks called papillae, which act like a built-in hairbrush for grooming and help strip meat cleanly. Inside their eyes sits a mirror-like layer called the tapetum lucidum, which reflects light back through the retina—giving cats remarkable low-light vision and that glowing eye shine in the dark."
    ],
    callout: "Super-Sensitive Whiskers: Cat whiskers (vibrissae) are rooted deep in nerve-rich follicles and act like tactile radar, helping them judge space width and sense nearby movement."
  },
  {
    id: "cat-evolution",
    number: "1.6",
    title: "How Cats Evolved",
    tag: "Deep History",
    paragraphs: [
      "Modern cats trace their ancient roots back ~25–30 million years to early forest carnivores like Proailurus ('dawn cat'), followed by Pseudaelurus around 20 million years ago. Around 10–12 million years ago, ancestral felids diversified across continents into the 8 evolutionary lineages recognized today: Panthera, Bay Cat, Caracal, Ocelot, Lynx, Puma, Leopard Cat, and Domestic Cat lineages.",
      "Archaeological and DNA evidence shows that domestic cats evolved from the African/Near Eastern Wildcat (Felis lybica) roughly 9,000 to 10,000 years ago in the Fertile Crescent. Early farming villages stored grain, which attracted rodents—and bold wildcats that tolerated humans got steady meals and safe shelter, gradually becoming our beloved household companions."
    ],
    callout: "Ancient Companion: A 9,500-year-old human grave discovered in Cyprus contained the skeleton of a tamed cat buried right beside its human—thousands of years before Ancient Egypt!"
  },
  {
    id: "cat-communication",
    number: "1.7",
    title: "How Cats Communicate",
    tag: "Kitty Language",
    paragraphs: [
      "Cats speak through a rich mix of body language, scent, and vocal sounds. A high, upright tail with a curved tip like a question mark means a friendly 'Hello!'. Flattened ears ('airplane ears') signal stress, fear, or overstimulation, while relaxed forward ears show calm curiosity.",
      "When a cat looks at you, slowly closes its eyes, and opens them again—known as a 'slow blink'—scientific behaviour studies confirm it is a genuine feline smile expressing comfort and trust! You can slow-blink back to say 'I'm your friend' in cat language."
    ],
    callout: "Healing Purrs: Domestic cats purr at frequencies roughly between 25 and 150 Hz—not only when happy, but also to self-soothe when resting or recovering."
  },
  {
    id: "cat-behaviour",
    number: "1.8",
    title: "Interesting Facts About Feline Behaviour",
    tag: "Daily Quirks",
    paragraphs: [
      "Ever seen a cat rhythmically push its paws into a soft blanket ('making biscuits')? That behaviour begins in kittenhood to stimulate milk flow from their mother, and adult cats repeat it when feeling deeply safe and cozy.",
      "Cats also sleep 12 to 16 hours a day to conserve energy for short bursts of intense play or hunting—which is why indoor cats often get sudden late-night 'zoomies' (frenetic random activity periods)!"
    ],
    callout: "Catnip Science: Roughly 50–70% of cats carry the inherited gene that makes them delightfully playful around nepetalactone, the natural compound in catnip!"
  }
];

window.PURRPEDIA_DATA.knowledgeCorner = [
  {
    title: "World's Largest Domestic Cat Breeds",
    icon: "🦁",
    summary: "The Maine Coon holds the Guinness World Record for longest domestic cat, while Savannah, Ragdoll, Norwegian Forest Cat, and Siberian are also famous gentle giants often reaching 7–11 kg (15–25 lb)."
  },
  {
    title: "Smallest Wild Cats on Earth",
    icon: "🐾",
    summary: "The Rusty-spotted Cat (Prionailurus rubiginosus, found in India and Sri Lanka!) and the Black-footed Cat (Felis nigripes of southern Africa) tie as the tiniest wild cats, weighing only 1–2.5 kg!"
  },
  {
    title: "Fastest Feline Sprinter",
    icon: "⚡",
    summary: "The Cheetah (Acinonyx jubatus) is the fastest land mammal on Earth, capable of accelerating from 0 to 100 km/h (62 mph) in about 3 seconds during short high-speed chases."
  },
  {
    title: "Cats With Unique Physical Features",
    icon: "✨",
    summary: "Scottish Folds have forward-folded cartilage ears; American Curls have backward-curling ears; Manx and Bobtails have naturally shortened or absent tails; and Polydactyl Maine Coons can have extra toes!"
  },
  {
    title: "Rare & Endangered Felines",
    icon: "🌿",
    summary: "Species like the Iberian Lynx, Andean Mountain Cat, Bay Cat, Flat-headed Cat, and Tiger face habitat loss and fragmentation—making conservation sanctuaries and wildlife corridors vital."
  },
  {
    title: "Cats Found in India",
    icon: "🇮🇳",
    summary: "India is one of the richest wild-cat countries in the world, home to 15 wild felid species—including the only wild population of Asiatic Lions on Earth and the world's smallest wild cat, the Rusty-spotted Cat!"
  },
  {
    title: "Cats With Unusual Coats",
    icon: "🌀",
    summary: "Cornish Rex, Devon Rex, Selkirk Rex, and LaPerm cats boast soft curls or waves; American Wirehair cats have crimped springy fur; Sphynx, Donskoy, and Peterbald can be hairless; and Lykoi have a unique roan 'wolf-cat' coat!"
  }
];

window.PURRPEDIA_DATA.quiz = [
  {
    question: "Which of the following is a COAT PATTERN rather than a cat breed?",
    options: ["Abyssinian", "Calico", "Chartreux", "Singapura"],
    correctIndex: 1,
    explanation: "Correct! Calico (along with Tabby, Tortoiseshell, and Tuxedo) describes coat colour/pattern and can appear in many breeds and mixed-breed cats."
  },
  {
    question: "Which two wild cats are the smallest wild feline species in the world?",
    options: [
      "Rusty-spotted Cat & Black-footed Cat",
      "Fishing Cat & Caracal",
      "Ocelot & Serval",
      "Sand Cat & Lynx"
    ],
    correctIndex: 0,
    explanation: "Spot on! India's Rusty-spotted Cat and southern Africa's Black-footed Cat are the tiniest wild felids, weighing roughly 1 to 2.5 kg."
  },
  {
    question: "Where is the ONLY remaining wild population of the Asiatic Lion (Panthera leo persica) found?",
    options: [
      "Sundarbans Delta, West Bengal",
      "Gir Forest & Saurashtra region, Gujarat, India",
      "Ladakh High Himalayas",
      "Western Ghats, Kerala"
    ],
    correctIndex: 1,
    explanation: "Yes! Gujarat's Gir National Park and surrounding Saurashtra landscape hold the world's only wild Asiatic Lions."
  },
  {
    question: "What does it mean when a cat looks at you and performs a 'slow blink'?",
    options: [
      "It is about to sneeze",
      "It is challenging you",
      "It feels safe and is giving you a friendly kitty smile",
      "It forgot where its bowl is"
    ],
    correctIndex: 2,
    explanation: "Aww yes! Behaviour studies show slow blinking is a friendly expression of trust and affection."
  },
  {
    question: "Why do TICA, CFA, and FIFe list different numbers of recognized domestic cat breeds?",
    options: [
      "They study different planets",
      "Each registry has different rules for counting longhair/shorthair pairs and accepting newer breeds",
      "Some registries only count orange cats",
      "Wild cats are included in CFA"
    ],
    correctIndex: 1,
    explanation: "Exactly right! For instance, TICA counts many shorthair/longhair pairs separately (73 divisions), while CFA recognizes 45 and FIFe recognizes 38."
  },
  {
    question: "How many living wild cat species (plus Felis catus) does the ASM Mammal Diversity Database v2.5 (July 2026) recognize?",
    options: ["12 wild species", "25 wild species", "45 wild species", "90 wild species"],
    correctIndex: 2,
    explanation: "Correct! MDD v2.5 recognizes 45 living wild Felidae species (plus the domestic cat Felis catus), whereas IUCN CatSG's 2017 checklist groups several complexes into 40 wild species."
  }
];
