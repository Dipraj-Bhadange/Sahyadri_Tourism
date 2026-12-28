/* ==========================================================================
   SAHYADRI — Discover Beyond Destinations
   Single source of truth for destinations, journey stops, heritage stories,
   categories, regions, and honest visitor guidance.
   No fabricated live schedules, entry fees, or customer reviews.

   HOW TO CUSTOMIZE:
   - Add a destination: copy an object inside DESTINATIONS with a unique `id`.
   - Edit paper-plane stops / sub-branches: update JOURNEY_STOPS & STOP_BRANCHES.
   - Update Heritage chapters, seasons, guides, or FAQs: edit HERITAGE_STORIES,
     SEASONS, VISITOR_GUIDES, or FAQS below. Put local images in public/assets/.
   ========================================================================== */

export const CATEGORIES = [
  "All",
  "Historical places",
  "Religious heritage",
  "Nature and landscapes",
  "Forts and architecture",
  "Cultural destinations",
  "Hidden gems"
];

export const REGIONS = [
  "All Regions",
  "Sangamner & Akole",
  "Ahilyanagar",
  "Marathwada",
  "Konkan & Sahyadri",
  "Broader Discovery"
];

export const DESTINATIONS = [
  {
    id: "sangamner",
    journeyOrder: 1,
    featured: true,
    hiddenGem: false,
    name: "Sangamner",
    shortName: "Sangamner",
    location: "Ahilyanagar District, Maharashtra",
    region: "Sangamner & Akole",
    category: "Cultural destinations",
    era: "Historic river-confluence town",
    season: "Oct – Feb",
    elevation: "548 m",
    distanceLabel: "Origin · 0 km",
    duration: "Half to 1 day",
    image: "assets/sangamner-valley.webp",
    imageAlt: "Golden hour light over the Pravara river valley, stone ghats, and Sahyadri hills near Sangamner",
    gallery: ["assets/sangamner-valley.webp", "assets/amruteshwar.webp", "assets/ratanwadi-temple.webp"],
    brief: "Explore regional heritage, stone river ghats, and local identity where three rivers meet at the Sahyadri gateway.",
    overview:
      "Sangamner anchors the Sahyadri discovery trail. Set where the Pravara, Mhalungi, and Adhala rivers converge, the town bridges agrarian Deccan plains and the western mountain wall. Early mornings show old wada rooftops, riverside ghats, and lively jaggery and spice markets.",
    history:
      "Positioned along the historic Pune–Nashik corridor, Sangamner grew as a regional market and river-crossing town. Its name reflects the confluence (sangam) of rivers that shaped trade, settlement patterns, and seasonal pilgrimages across Ahilyanagar district.",
    significance:
      "Cultural gateway linking western Ahilyanagar's Sahyadri foothills with Marathwada and the Konkan escarpment.",
    geography: "548 m elevation in the upper Pravara basin along NH-60, roughly 72 km south of Nashik and 148 km north of Pune.",
    thingsToExplore: [
      "Pravara–Mhalungi–Adhala river confluence and morning stone ghats",
      "Historic timber-framed wadas and lanes of the old market quarter",
      "Local sugarcane jaggery presses and regional spice stalls",
      "Driveway departure west toward Akole, Bhandardara, and Ratanwadi"
    ],
    visitorInfo:
      "Open public town setting; no entry fee applies to river ghats or market lanes. Respect private homes when photographing traditional wadas. Verify current MSRTC bus timings locally before travel.",
    tips: [
      "Walk the riverfront before 8:00 AM for cool weather and soft light.",
      "Sample jowar bhakri with pithla, misal pav, and seasonal jaggery sweets."
    ],
    nearby: ["bhandardara", "ratanwadi", "ahilyanagar"]
  },
  {
    id: "bhandardara",
    journeyOrder: 2,
    featured: true,
    hiddenGem: false,
    name: "Bhandardara",
    shortName: "Bhandardara",
    location: "Akole Taluka, Ahilyanagar",
    region: "Sangamner & Akole",
    category: "Nature and landscapes",
    era: "Wilson Dam (1910)",
    season: "Jun – Nov",
    elevation: "750 m",
    distanceLabel: "Approx. 75 km west",
    duration: "1 to 2 days",
    image: "assets/amruteshwar.webp",
    imageAlt: "Calm waters of Arthur Lake and historic Wilson Dam wall framed by green Sahyadri slopes at Bhandardara",
    gallery: ["assets/amruteshwar.webp", "assets/sangamner-valley.webp", "assets/ratanwadi-temple.webp"],
    brief: "Discover mirror-calm lakes, basalt slopes, and roaring seasonal waterfalls in the high Sahyadri region.",
    overview:
      "Bhandardara unfolds around Arthur Lake, impounded by the historic stone masonry of Wilson Dam in 1910. Surrounded by the highest ridge lines of Maharashtra including Mount Kalsubai, the valley shifts dramatically from emerald monsoon cascades to crisp star-lit winter nights.",
    history:
      "Wilson Dam was constructed across the Pravara River in the early 20th century, transforming upper Akole into one of the Western Ghats' best-known hill reservoirs while preserving neighbouring agricultural hamlets.",
    significance:
      "Watershed heart of the Pravara river and gateway to Sahyadri ridge trails, Randha Falls, and rural homestays.",
    geography: "Perched near 750 m in Akole taluka, Ahilyanagar district, nestled within the Kalsubai–Harishchandragad belt.",
    thingsToExplore: [
      "Wilson Dam (1910) stone embankment and Umbrella Falls during overflow",
      "Arthur Lake perimeter loop and quiet sunrise reflections",
      "Randha Falls canyon viewpoint downriver along the Pravara",
      "Pre-monsoon twilight firefly habitats in nearby village groves (May–Jun)"
    ],
    visitorInfo:
      "Public viewpoints stay accessible during daylight. Seasonal boating or local forest checkpost fees may apply — confirm locally on arrival.",
    tips: [
      "Pack a rain layer during monsoon months; hillside roads turn misty.",
      "Avoid approaching slippery rock edges near overflowing waterfalls."
    ],
    nearby: ["ratanwadi", "harishchandragad", "sangamner"]
  },
  {
    id: "ratanwadi",
    journeyOrder: 3,
    featured: false,
    hiddenGem: true,
    name: "Ratanwadi",
    shortName: "Ratanwadi",
    location: "Akole Taluka, Ahilyanagar",
    region: "Sangamner & Akole",
    category: "Religious heritage",
    era: "9th c. Hemadpanti style",
    season: "Oct – Feb",
    elevation: "790 m",
    distanceLabel: "Approx. 92 km west",
    duration: "Half day",
    image: "assets/ratanwadi-temple.webp",
    imageAlt: "Ancient dark-basalt Amruteshwar Temple at Ratanwadi surrounded by Sahyadri slopes",
    gallery: ["assets/ratanwadi-temple.webp", "assets/amruteshwar.webp", "assets/harishchandragad.webp"],
    brief: "Explore the tranquil 9th-century Amruteshwar Temple resting beside Sahyadri hills and the Pravara headwaters.",
    overview:
      "Tucked on the far edge of Arthur Lake, Ratanwadi is home to the finely proportioned Amruteshwar Shiva Temple. Built in dark carved basalt with dry-masonry joinery, the shrine anchors a quiet village surrounded by Ratangad's dramatic cliffs.",
    history:
      "Attributed to the Shilahara dynasty around the 9th century CE, the temple follows the classic Hemadpanti architectural tradition using interlocking dressed stone blocks rather than lime mortar.",
    significance:
      "Rare surviving early medieval basalt temple of the upper Sahyadris, combining devotional continuity with intricate sculptural craft.",
    geography: "Located beside the upper basin of Arthur Lake near the base of Ratangad fort in Akole taluka.",
    thingsToExplore: [
      "Amruteshwar Temple sanctum, carved pillars, and stepwell tank (pushkarani)",
      "Quiet riverside hamlet paths looking up toward Ratangad's rock needle",
      "Early-morning birdlife along the upper Pravara stream"
    ],
    visitorInfo:
      "Active place of worship — dress modestly and remove footwear before entering the inner pavilion. Hours vary with local rituals; no live schedule published.",
    tips: [
      "In dry months, crossing Arthur Lake by boat saves road travel time; ask locally for boats.",
      "Carry drinking water and cash for small village stalls, as connectivity is patchy."
    ],
    nearby: ["bhandardara", "harishchandragad", "sangamner"]
  },
  {
    id: "harishchandragad",
    journeyOrder: 4,
    featured: true,
    hiddenGem: false,
    name: "Harishchandragad",
    shortName: "Harishchandragad",
    location: "Kalsubai–Harishchandragad Range",
    region: "Konkan & Sahyadri",
    category: "Forts and architecture",
    era: "6th c. hill fort & caves",
    season: "Oct – Feb",
    elevation: "1,424 m",
    distanceLabel: "Approx. 112 km southwest",
    duration: "1 to 2 days",
    image: "assets/harishchandragad.webp",
    imageAlt: "Harishchandreshwar temple and steep Sahyadri cliff edges overlooking Kokan Kada",
    gallery: ["assets/harishchandragad.webp", "assets/ratanwadi-temple.webp", "assets/sangamner-valley.webp"],
    brief: "Discover soaring mountain heritage, ancient cave shrines, and the sweeping volcanic rim of Kokan Kada.",
    overview:
      "Harishchandragad rises above dense Western Ghats forest as a broad plateau fort famous for Kokan Kada — a vast concave cliff plunging toward the Konkan plains. Stone temples, rock-cut tanks, and ancient cave sanctuaries reward steady hikers.",
    history:
      "Historical records connect the site with the Kalachuri period (6th century CE) and later medieval dynasties before it formed part of the Maratha hill-fort network guarding passes between the Deccan and Konkan.",
    significance:
      "One of Maharashtra's most storied trekking and heritage plateaus, uniting sacred stone architecture with dramatic geology.",
    geography: "1,424 m crest spanning the borderlands of Ahilyanagar, Pune, and Thane districts.",
    thingsToExplore: [
      "Kokan Kada semicircular cliff ledge and cloud-inversion sunrises",
      "Harishchandreshwar stone temple and carved Saptatirtha Pushkarani tank",
      "Kedareshwar Cave housing a monolithic Shiva lingam surrounded by cold water",
      "Taramati Peak ridge hike for panoramic Sahyadri views"
    ],
    visitorInfo:
      "Forest checkpost entry applies at trailheads (e.g., Pachnai, Khireshwar). Verify current weather and trail safety advisories locally before trekking, especially during monsoon.",
    tips: [
      "Pachnai offers the gentler family-friendly climb; Khireshwar is longer and steeper.",
      "Stay well back from wet cliff edges and carry a headlamp and extra water."
    ],
    nearby: ["bhandardara", "ratanwadi", "raigad"]
  },
  {
    id: "ahilyanagar",
    journeyOrder: 5,
    featured: false,
    hiddenGem: true,
    name: "Ahilyanagar",
    shortName: "Ahilyanagar",
    location: "Ahilyanagar District, Maharashtra",
    region: "Ahilyanagar",
    category: "Historical places",
    era: "15th–16th c. Nizam Shahi",
    season: "Oct – Mar",
    elevation: "649 m",
    distanceLabel: "Approx. 105 km southeast",
    duration: "1 day",
    image: "assets/ahilyanagar-fort.webp",
    imageAlt: "Massive circular stone gate and historic bastions of Ahmednagar Fort in Ahilyanagar",
    gallery: ["assets/ahilyanagar-fort.webp", "assets/sangamner-valley.webp", "assets/bibi-ka-maqbara.webp"],
    brief: "Explore Deccan Sultanate fortifications, Chand Bibi's legacy, and centuries of regional history.",
    overview:
      "The historic district headquarters preserves a deep architectural legacy from the Nizam Shahi Sultanate through the Maratha and colonial eras. Massive basalt walls, quiet hilltop tombs, and archival museums tell layered stories of the Deccan plateau.",
    history:
      "Founded in the late 15th century under Malik Ahmad Nizam Shah I, the fortified city became famous for Chand Bibi's steadfast defence of the fort in the 1590s. The fort also later housed Indian independence leaders during the 1940s.",
    significance:
      "Anchor of regional administration and Deccan military architecture linking Sangamner with eastern Maharashtra.",
    geography: "649 m elevation on the central Maharashtra plateau along the Sina River basin.",
    thingsToExplore: [
      "Exterior bastions and historic gateway of Ahmednagar Fort",
      "Salabat Khan's octagonal hilltop tomb overlooking the plains",
      "Farah Bakhsh Bagh water palace remains from the Nizam Shahi era",
      "Regional heritage museums documenting local archaeology and Maratha history"
    ],
    visitorInfo:
      "Parts of Ahmednagar Fort remain under military jurisdiction with restricted public access — verify permitted visiting areas and timings locally before planning entry.",
    tips: [
      "Pair Salabat Khan's tomb with late afternoon light for cooler climbs and broad views.",
      "Allow extra time for local markets and regional sweets."
    ],
    nearby: ["sangamner", "sambhajinagar", "ellora"]
  },
  {
    id: "sambhajinagar",
    journeyOrder: 6,
    featured: true,
    hiddenGem: false,
    name: "Chhatrapati Sambhajinagar",
    shortName: "Sambhajinagar",
    location: "Marathwada, Maharashtra",
    region: "Marathwada",
    category: "Cultural destinations",
    era: "17th c. Deccan Mughal",
    season: "Oct – Mar",
    elevation: "568 m",
    distanceLabel: "Approx. 160 km northeast",
    duration: "1 to 2 days",
    image: "assets/bibi-ka-maqbara.webp",
    imageAlt: "White marble domes, minarets, and reflection gardens of Bibi Ka Maqbara in Chhatrapati Sambhajinagar",
    gallery: ["assets/bibi-ka-maqbara.webp", "assets/ellora-kailasa.webp", "assets/ahilyanagar-fort.webp"],
    brief: "Discover Deccan-Mughal marble gardens, medieval city gates, and living weaving traditions.",
    overview:
      "Chhatrapati Sambhajinagar blends monumental architecture with living textile craft. Its Charbagh gardens, towering Panchakki water-mill, and graceful Bibi Ka Maqbara make it the cultural launchpad for Ellora and Ajanta.",
    history:
      "Established as Khirki in the early 17th century by Malik Ambar, the city flourished as a major Deccan centre known for ingenious underground aqueducts (nahar) and the 1660s construction of Bibi Ka Maqbara by Prince Azam Shah in memory of Dilras Banu Begum.",
    significance:
      "Major heritage hub of Marathwada uniting medieval water engineering, Mughal mausoleums, and Himroo/Paithani textile heritage.",
    geography: "568 m elevation in the Kham river valley, well linked by rail, highway, and air.",
    thingsToExplore: [
      "Bibi Ka Maqbara reflection pools, central dome, and four corner minarets",
      "Historic Panchakki water-mill engineering complex",
      "Daulatabad (Devagiri) hill fort en route to Ellora",
      "Traditional Himroo shawl and Paithani silk weaving workshops"
    ],
    visitorInfo:
      "Protected monuments follow standard sunrise-to-sunset guidance; confirm current ticket rates and weekly closure days through official ASI notices.",
    tips: [
      "Visit Bibi Ka Maqbara near late afternoon when warm light softens the stucco and marble.",
      "Ask artisans about handwoven Himroo silk-cotton patterns before buying."
    ],
    nearby: ["ellora", "ahilyanagar", "sangamner"]
  },
  {
    id: "ellora",
    journeyOrder: 7,
    featured: true,
    hiddenGem: false,
    name: "Ellora Caves",
    shortName: "Ellora Caves",
    location: "Near Chhatrapati Sambhajinagar",
    region: "Marathwada",
    category: "Historical places",
    era: "6th–10th c. UNESCO",
    season: "Oct – Mar",
    elevation: "710 m",
    distanceLabel: "Approx. 168 km northeast",
    duration: "1 full day",
    image: "assets/ellora-kailasa.webp",
    imageAlt: "Monumental carved basalt Kailasa Temple at Ellora Caves in warm late-afternoon light",
    gallery: ["assets/ellora-kailasa.webp", "assets/bibi-ka-maqbara.webp", "assets/ratanwadi-temple.webp"],
    brief: "Step inside extraordinary monolithic rock-cut temples carved top-down from a single volcanic basalt cliff.",
    overview:
      "Ellora gathers 34 monumental Buddhist, Hindu, and Jain rock-cut sanctuaries carved side by side along the Charanandri hills. At its centre rises Cave 16 — the Kailasa Temple — sculpted entirely out of solid living rock.",
    history:
      "Excavated between the 6th and 10th centuries CE, Ellora reached its sculptural peak under Rashtrakuta King Krishna I in the 8th century, when artisans removed roughly 200,000 tonnes of basalt from top to bottom without laying a single mortar block.",
    significance:
      "UNESCO World Heritage Site celebrating religious coexistence and one of the boldest architectural excavations in human history.",
    geography: "Positioned along the basaltic Charanandri scarp about 29 km northwest of Chhatrapati Sambhajinagar.",
    thingsToExplore: [
      "Kailasa Temple (Cave 16) courtyard, monolith pillars, and elephant frieze",
      "Multi-storey Buddhist viharas and vaulted Vishvakarma Chaitya (Cave 10)",
      "Delicate Jain frescoes and ceilings inside Indra Sabha (Cave 32)"
    ],
    visitorInfo:
      "ASI-protected UNESCO site. Historically closed on Tuesdays — confirm current hours, battery-shuttle details, and official entry tariffs before visiting.",
    tips: [
      "Arrive early in the morning for quieter chambers and gentle angled light.",
      "Wear breathable walking shoes and pause at the upper cliff ledge looking over Cave 16."
    ],
    nearby: ["sambhajinagar", "ahilyanagar", "sangamner"]
  },
  {
    id: "raigad",
    journeyOrder: 8,
    featured: true,
    hiddenGem: false,
    name: "Raigad Fort",
    shortName: "Raigad Fort",
    location: "Raigad District, Sahyadri Range",
    region: "Konkan & Sahyadri",
    category: "Forts and architecture",
    era: "1674 Maratha capital",
    season: "Oct – Mar",
    elevation: "820 m",
    distanceLabel: "Approx. 285 km southwest",
    duration: "1 full day",
    image: "assets/raigad-fort.webp",
    imageAlt: "Fortified stone ramparts, sweeping mountain drop, and plateau ruins of Raigad Fort in the Sahyadris",
    gallery: ["assets/raigad-fort.webp", "assets/harishchandragad.webp", "assets/sangamner-valley.webp"],
    brief: "Ascend the crowning capital of the Maratha Empire overlooking deep forested valleys of the Konkan.",
    overview:
      "Rising cleanly on an isolated wedge of the Sahyadris, Raigad Fort served as the seat of Chhatrapati Shivaji Maharaj's coronation in 1674. Its stone bazaar street, royal court ruins, and dramatic Takmak Tok cliff evoke enduring historical presence.",
    history:
      "Fortified under the supervision of architect Hiroji Indulkar, Raigad became the political and administrative capital of Hindavi Swarajya. Today its well-preserved stone layout displays medieval civic planning, water cisterns, and defensive gateways.",
    significance:
      "Enduring symbol of Maharashtra's Maratha heritage, statecraft, and mountain-fort engineering.",
    geography: "820 m summit near Mahad in Raigad district, flanked by deep valleys and monsoon cloud ridges.",
    thingsToExplore: [
      "Maha Darwaza entrance gate and stepped stone stairway",
      "Rajya Sabha throne enclosure and Jagdishwar Temple",
      "Ruined double-row royal market (Bazar Peth) and Gangasagar Lake",
      "Takmak Tok cliff viewpoint looking far across the Konkan valleys"
    ],
    visitorInfo:
      "Accessible on foot via the historic stone steps or via the Raigad Ropeway. Confirm ropeway operational timings and weather closures locally before travel.",
    tips: [
      "Start the ascent early to explore the wide plateau before afternoon heat.",
      "Carry water, sun protection, and comfortable grippy footwear."
    ],
    nearby: ["harishchandragad", "bhandardara", "sangamner"]
  },
  {
    id: "mukundgarh-haveli",
    journeyOrder: null,
    featured: false,
    hiddenGem: true,
    name: "Mukundgarh Haveli",
    shortName: "Mukundgarh",
    location: "Shekhawati, Rajasthan",
    region: "Broader Discovery",
    category: "Cultural destinations",
    era: "1860s Fresco Mansions",
    season: "Oct – Mar",
    elevation: "340 m",
    distanceLabel: "Broader India extension",
    duration: "1 to 2 days",
    image: "assets/mukundgarh-haveli.webp",
    imageAlt: "Warm diya-lit twilight courtyard of a restored 1860s Shekhawati heritage haveli with frescoes and lotus pool",
    gallery: ["assets/mukundgarh-haveli.webp", "assets/humayuns-tomb-hero.webp", "assets/qutub-minar.webp"],
    brief: "Experience candlelit painted merchant courtyards preserved along Rajasthan's historic Shekhawati trail.",
    overview:
      "Part of our broader India heritage discovery, Mukundgarh's restored 1860s havelis hold intricate mineral-pigment frescoes, carved jharokha balconies, and intimate courtyard evenings illuminated by brass oil lamps.",
    history:
      "Commissioned by Marwari trading families along desert caravan routes, Shekhawati mansions turned domestic architecture into an open-air gallery of regional art, folklore, and global motifs.",
    significance:
      "Living example of adaptive heritage reuse turning historic private residences into cultural hospitality stays.",
    geography: "Located in Jhunjhunu district, Rajasthan, within the Shekhawati heritage triangle.",
    thingsToExplore: [
      "Mineral-pigment courtyard frescoes and carved timber jharokhas",
      "Evening storytelling around scalloped lotus reflection pools",
      "Nearby historic havelis across Mandawa and Nawalgarh"
    ],
    visitorInfo:
      "Many havelis operate as private heritage stays or guided-visit mansions; verify visiting access directly with property hosts.",
    tips: [
      "Walk the outer lanes late afternoon when low winter sun warms the lime plaster."
    ],
    nearby: ["delhi-heritage"]
  },
  {
    id: "delhi-heritage",
    journeyOrder: null,
    featured: false,
    hiddenGem: false,
    name: "Humayun's Tomb & Qutub Minar",
    shortName: "New Delhi",
    region: "Broader Discovery",
    location: "New Delhi · UNESCO Extension",
    category: "Historical places",
    era: "1199–1570 CE",
    season: "Nov – Feb",
    elevation: "216 m",
    distanceLabel: "Broader India extension",
    duration: "1 to 2 days",
    image: "assets/humayuns-tomb-hero.webp",
    imageAlt: "Symmetrical red sandstone dome and marble arches of Humayun's Tomb framed by palm tree and clear blue sky",
    gallery: ["assets/humayuns-tomb-hero.webp", "assets/qutub-minar.webp", "assets/mukundgarh-haveli.webp"],
    brief: "Broader Indian architectural finale uniting red-sandstone Charbagh gardens with the fluted Qutub Minar.",
    overview:
      "Linking Maharashtra's rock-cut and fort heritage with North India's sandstone traditions, New Delhi showcases the soaring 12th-century flutes of Qutub Minar and the serene garden-tomb symmetry of Humayun's Tomb.",
    history:
      "Qutub Minar began around 1199 CE as a landmark of Sultanate stonecraft, while Humayun's Tomb (completed 1570 CE) established the Persian-inspired Charbagh garden-tomb grammar later echoed in the Taj Mahal.",
    significance:
      "Twin UNESCO World Heritage landmarks charting four centuries of Indo-Islamic geometry and stone inlay.",
    geography: "Central and South Delhi, connected directly by Delhi Metro lines.",
    thingsToExplore: [
      "Humayun's Tomb symmetrical double dome and Charbagh water channels",
      "Qutub Minar sandstone arches and Alai Darwaza masonry",
      "Isa Khan's quieter octagonal garden enclosure"
    ],
    visitorInfo:
      "Open daily per official ASI sunrise-to-sunset guidance; check official portals for current ticket tariffs and photography rules.",
    tips: [
      "Use the Metro to move swiftly between South and Central Delhi landmarks."
    ],
    nearby: ["mukundgarh-haveli"]
  }
];

export const JOURNEY_STOPS = DESTINATIONS.filter((d) => d.journeyOrder !== null).sort(
  (a, b) => a.journeyOrder - b.journeyOrder
);

/* Curated sub-place branches for the default Maharashtra paper-plane journey
   (no fabricated ratings, fees, or live schedules). */
export const STOP_BRANCHES = {
  sangamner: [
    { kind: "stop", title: "Pravara–Mhalungi–Adhala Sangam", note: "River confluence & morning ghats" },
    { kind: "food", title: "Bhakri, Pithla & Jaggery Lanes", note: "Local regional staples in old town" },
    { kind: "stay", title: "Town Stays & NH-60 Lodges", note: "Gateway base toward Akole" }
  ],
  bhandardara: [
    { kind: "stop", title: "Wilson Dam & Umbrella Falls", note: "1910 stone wall & seasonal cascade" },
    { kind: "food", title: "Lakeside Rural Kitchens", note: "Home-cooked Maharashtrian thalis" },
    { kind: "stay", title: "Arthur Lake Homestays", note: "Quiet shoreline stays (verify locally)" }
  ],
  ratanwadi: [
    { kind: "stop", title: "Amruteshwar Pushkarani Tank", note: "Carved basalt stepwell beside sanctum" },
    { kind: "food", title: "Village Tea & Poha Stalls", note: "Simple trailhead refreshments" },
    { kind: "stay", title: "Ratanwadi Village Homestays", note: "Early base for Ratangad trail" }
  ],
  harishchandragad: [
    { kind: "stop", title: "Kokan Kada & Kedareshwar Cave", note: "Curving cliff rim & water shrine" },
    { kind: "food", title: "Trailhead Zhunka Bhakri Stops", note: "Hot meals at Pachnai & Khireshwar" },
    { kind: "stay", title: "Plateau & Base-Village Stays", note: "Check local forest rules before camping" }
  ],
  ahilyanagar: [
    { kind: "stop", title: "Salabat Khan Tomb & Farah Bagh", note: "Hilltop octagonal tomb & ruins" },
    { kind: "food", title: "Old City Sweet & Snack Shops", note: "Traditional Deccan street fare" },
    { kind: "stay", title: "Central Ahilyanagar Hotels", note: "Well-connected city stays" }
  ],
  sambhajinagar: [
    { kind: "stop", title: "Bibi Ka Maqbara & Panchakki", note: "Reflection gardens & water-mill" },
    { kind: "food", title: "Naan Qalia & Marathwada Fare", note: "Signature historic city dishes" },
    { kind: "stay", title: "City Heritage & Railhead Hotels", note: "Base for Ellora & Daulatabad" }
  ],
  ellora: [
    { kind: "stop", title: "Kailasa Cave 16 & Indra Sabha", note: "Monolithic temple & Jain halls" },
    { kind: "food", title: "Khuldabad & Verul Cafes", note: "Refreshments near cave entrance" },
    { kind: "stay", title: "Verul & Sambhajinagar Stays", note: "Stay overnight for sunrise light" }
  ],
  raigad: [
    { kind: "stop", title: "Maha Darwaza & Takmak Tok", note: "Stone gate & sweeping cliff edge" },
    { kind: "food", title: "Pachad & Plateau Refreshments", note: "Local konkani & ghat meals" },
    { kind: "stay", title: "Pachad & Mahad Base Stays", note: "Convenient for early ropeway/climb" }
  ]
};

export const HERITAGE_STORIES = [
  {
    id: "hemadpanti",
    label: "Architecture",
    title: "Dry-Masonry Basalt: The Hemadpanti Craft",
    body: "Across Akole and Ahilyanagar, temples like Ratanwadi's Amruteshwar rely on interlocking dressed basalt blocks rather than mortar. Precision gravity joints allowed roofs and spires to endure centuries of heavy Western Ghats monsoons.",
    image: "assets/ratanwadi-temple.webp",
    alt: "Carved black basalt pillars and spire of Amruteshwar Temple at Ratanwadi"
  },
  {
    id: "wadas-and-gates",
    label: "Living Towns",
    title: "Timber Courtyards & Stone River Ghats",
    body: "Traditional Maratha-era wadas around Sangamner turned inward around shaded courtyards built for ventilation, rainwater harvest, and shared family life — echoing the calm geometry of stone ghats along the Pravara river.",
    image: "assets/sangamner-valley.webp",
    alt: "River ghat steps and aged ochre rooftops in the Pravara valley"
  },
  {
    id: "monoliths",
    label: "Sculpture",
    title: "Carving Downward Into Living Cliff",
    body: "At Ellora's Cave 16, rashtrakuta stonecutters did not assemble a building upward — they liberated an entire sanctuary by excavating downward from a single hillside, turning volcanic basalt into colonnades, elephants, and soaring spires.",
    image: "assets/ellora-kailasa.webp",
    alt: "Excavated rock-cut courtyard of Kailasa Temple at Ellora Caves"
  },
  {
    id: "festivals-food",
    label: "Culture & Cuisine",
    title: "Festivals, Textiles & Pravara Table Traditions",
    body: "From Gudi Padwa and Ganeshotsav processions to Diwali lamps across old lanes, cultural rhythms remain woven into local craft — handloom Himroo and Paithani silk in Marathwada, and earthy meals of jowar bhakri, pithla, misal pav, and sugarcane jaggery in Sangamner.",
    image: "assets/bibi-ka-maqbara.webp",
    alt: "Bibi Ka Maqbara reflection pool and marble domes in Marathwada"
  }
];

export const SEASONS = [
  {
    season: "Monsoon",
    months: "Jun – Sep",
    stops: "Bhandardara, Pravara Valley",
    note: "Lush slopes and seasonal waterfalls. Exercise extra caution on steep fort climbs and check local weather advisories."
  },
  {
    season: "Post-Monsoon",
    months: "Oct – Nov",
    stops: "Sahyadri forts, Ratanwadi, Ellora",
    note: "Clear skies, fresh greenery, and comfortable morning walks across hills and rock-cut caves."
  },
  {
    season: "Winter",
    months: "Dec – Feb",
    stops: "All Maharashtra & broader stops",
    note: "Cool pleasant days across Ahilyanagar, Marathwada, Raigad, and northern heritage cities."
  },
  {
    season: "Summer",
    months: "Mar – May",
    stops: "Early mornings & twilight groves",
    note: "Start fort and temple visits near sunrise. Late May brings brief firefly viewing near Bhandardara villages."
  }
];

export const VISITOR_GUIDES = [
  {
    title: "Travel Preparation",
    points: [
      "Carry reusable water bottles, sun protection, and supportive shoes with grip for stone steps.",
      "Download offline maps before entering remote Akole or Sahyadri valley roads."
    ]
  },
  {
    title: "Transportation Guidance",
    points: [
      "Sangamner sits along NH-60 connecting Nashik and Pune with regular MSRTC regional buses.",
      "Verify live train, bus, and ropeway timings directly with official operators before departure."
    ]
  },
  {
    title: "Accommodation Guidance",
    points: [
      "Stay in local homestays around Bhandardara or Ratanwadi to support rural hospitality.",
      "Book heritage hotels or town stays early during winter weekends and festival holidays."
    ]
  },
  {
    title: "Visitor Etiquette & Safety",
    points: [
      "Respect living shrines: dress modestly, remove footwear where requested, and keep noise low.",
      "Leave no plastic on forts, stay behind cliff safety edges, and never trek solo in dense fog."
    ]
  }
];

export const FAQS = [
  {
    q: "Are the distances and journey stops an exact flight route?",
    a: "No. 'Follow the Journey — Discover Maharashtra' is an illustrative editorial storytelling path connecting heritage stops across the state. Verify driving routes and distances on your navigation app when planning."
  },
  {
    q: "Does this website provide live entry fees or bus/train schedules?",
    a: "No. To avoid fabricated data, this platform never publishes invented live schedules or real-time ticket availability. Always confirm current ASI fees, timings, and transport schedules officially before travel."
  },
  {
    q: "Are my saved favourites and custom itineraries stored privately?",
    a: "Yes. Everything is saved locally inside your browser's localStorage — there is no backend, no account login, and no personal data leaves your device."
  }
];
