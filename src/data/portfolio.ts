export interface GroundRule {
  num: string;
  rule: string;
  title: string;
  description: string;
}

export type WorkCategory = 'structural' | 'gis' | 'bim' | 'parametric';

export interface WorkItem {
  doc: string;
  title: string;
  cat: WorkCategory;
  catLabel: string;
  year: string;
  metric: string;
  tagline: string;
  summary: string;
  challenge: string;
  outcome: string;
  stack: string;
  liveUrl: string;
  blueprintId: 'struxflow' | 'towercore' | 'terragrid' | 'shellform';
  ratio: 'wide' | 'tall' | 'square' | 'cinema';
  src: string;
  alt: string;
  role: string;
}

export interface DisciplinePillar {
  num: string;
  title: string;
  track: SkillCategory;
  lead: string;
  deliverables: string;
  tolerance: string;
  linkedDoc: string;
}

export interface MethodologyStep {
  num: string;
  phase: string;
  title: string;
  scope: string;
  note: string;
}

export interface LabLedgerItem {
  doc: string;
  year: string;
  title: string;
  focus: string;
  note: string;
  stack: string;
}

export type SkillCategory = 'civil' | 'software' | 'computational';

export interface SkillItem {
  name: string;
  tools: string;
  cat: SkillCategory;
}

export interface JourneyItem {
  year: string;
  track: string;
  role: string;
  org: string;
  note: string;
}

export const HERO_QUOTE = {
  text: 'Structure comes before decoration — in concrete and in code, clarity of load paths decides what lasts.',
  author: 'Godlift Farrelio · GODDEV',
};

export const GROUND_RULES: GroundRule[] = [
  {
    num: '001',
    rule: 'STRUCTURE COMES BEFORE DECORATION.',
    title: 'Load Paths First',
    description:
      'In both concrete and TypeScript architecture, clarity of force and data flow decides whether a system lasts.',
  },
  {
    num: '002',
    rule: 'EVERY SYSTEM MUST STAND UNDER REAL LOADS.',
    title: 'Field Reality',
    description:
      'Edge cases, seismic drift, slow mobile networks — build for real behavior, not ideal diagrams.',
  },
  {
    num: '003',
    rule: 'SIMPLICITY IS THE HARDEST STANDARD.',
    title: 'Reduce Noise',
    description:
      'Removing one unnecessary beam or abstraction takes more rigor than adding three more.',
  },
  {
    num: '004',
    rule: 'PERFORMANCE IS PART OF THE DESIGN.',
    title: '60 FPS Budget',
    description:
      'Smooth frame timing, Web Worker math, and lean payloads are qualities users feel immediately.',
  },
  {
    num: '005',
    rule: 'AUTOMATE REPETITION. KEEP CRAFT HUMAN.',
    title: 'BIM × Code',
    description:
      'Let Python, C#, and APIs handle tedious tables so engineering judgment stays focused.',
  },
  {
    num: '006',
    rule: 'PRECISION IN MILLIMETERS. CLARITY IN MS.',
    title: 'Dual Tolerance',
    description:
      'Civil engineering trains patience for physical tolerance; software trains speed and crisp feedback.',
  },
  {
    num: '007',
    rule: 'BUILD FOR HUMANS AND FOR AGENTS.',
    title: 'Two Front Doors',
    description:
      'Tactile visual craft for people, clean structured markdown and data paths for AI systems.',
  },
];

export const WORKS: WorkItem[] = [
  {
    doc: 'GD-01',
    title: 'STRUXFLOW SPAN',
    cat: 'structural',
    catLabel: 'Structural & WebGL',
    year: '2026',
    metric: '68% FASTER',
    tagline: 'WebGL Cable-Stayed Bridge & Structural Telemetry',
    summary:
      'Three.js + GLSL point-cloud twin backed by FastAPI. 60 FPS across 120+ live sensor nodes, cutting engineering review time by 68%.',
    challenge:
      'Bridge inspection engineers had to cross-reference static ETABS tables with disconnected CSV strain gauges during review meetings.',
    outcome:
      'Unified 120+ live sensor nodes onto a 60 FPS WebGL2 digital twin with instanced deck shaders, reducing structural review cycles by 68%.',
    stack: 'Next.js / Three.js / GLSL / Python / ETABS API',
    liveUrl: 'https://portfolio-goddev-final.vercel.app/works/struxflow',
    blueprintId: 'struxflow',
    ratio: 'wide',
    src: '/assets/works/struxflow.jpg',
    alt: 'Modern cable-stayed suspension bridge spanning dark water at twilight',
    role: 'Structural Telemetry & WebGL2 Lead',
  },
  {
    doc: 'GD-03',
    title: 'TOWERCORE SEISMIC',
    cat: 'bim',
    catLabel: 'Computational BIM',
    year: '2025',
    metric: '3D → 8 MIN',
    tagline: 'High-Rise Diagrid Drift Auditor & BIM Pipeline',
    summary:
      'Python/C# Revit add-in & 3D diagrid portal automating 36 SNI 1726 seismic load combos from 3 days down to 8 minutes.',
    challenge:
      'Checking 36 governing SNI 1726 seismic load combinations and story-drift ratios across high-rise cores manually took up to 3 engineering days.',
    outcome:
      'Engineered a C#/Python Revit-to-ETABS bridge with interactive 3D diagrid drift playback, compressing full compliance audits to 8 minutes.',
    stack: 'Revit API / Python / React 19 / Three.js / ETABS',
    liveUrl: 'https://portfolio-goddev-final.vercel.app/works/towercore',
    blueprintId: 'towercore',
    ratio: 'tall',
    src: '/assets/works/towercore.jpg',
    alt: 'Upward architectural view of a dark steel diagrid high-rise facade',
    role: 'BIM Automation & Seismic Engineer',
  },
  {
    doc: 'GD-02',
    title: 'TERRAGRID LIDAR',
    cat: 'gis',
    catLabel: 'Software & GIS',
    year: '2026',
    metric: '< 1.2 SEC',
    tagline: 'Real-Time Cut/Fill Grading & LiDAR Point Clouds',
    summary:
      'Browser earthwork integration across 72K+ points with ±0.8% Civil 3D parity, computing 12-hectare deltas in under 1.2 seconds.',
    challenge:
      'Site earthwork feasibility required heavy desktop Civil 3D rebuilds every time a client requested a grading elevation shift.',
    outcome:
      'Built a browser WebGL2 + Web Worker TIN integrator over 72K+ LiDAR points delivering ±0.8% Civil 3D volume parity in under 1.2 seconds.',
    stack: 'TypeScript / WebGL2 / Civil 3D / PostGIS / Tailwind v4',
    liveUrl: 'https://portfolio-goddev-final.vercel.app/works/terragrid',
    blueprintId: 'terragrid',
    ratio: 'square',
    src: '/assets/works/terragrid.jpg',
    alt: 'Sculpted topographic terrain elevation relief model in warm clay and olive slate',
    role: 'Geospatial & WebGL2 Systems Architect',
  },
  {
    doc: 'GD-04',
    title: 'SHELLFORM PARAMETRIC',
    cat: 'parametric',
    catLabel: 'Civil × Software',
    year: '2025',
    metric: '-19% VOL',
    tagline: 'Thin-Shell Concrete Geometry & FE Explorer',
    summary:
      'Sub-16ms parametric sandbox exporting rationalized DXF/IFC centerlines with 19% concrete volume reduction.',
    challenge:
      'Curved thin-shell canopies often over-specify concrete thickness because early-stage geometric iteration is decoupled from membrane stress checks.',
    outcome:
      'Created a sub-16ms GLSL parametric shell sandbox exporting rationalized DXF/IFC formwork curves while cutting concrete volume by 19%.',
    stack: 'TypeScript / GLSL / Next.js / Grasshopper / AutoCAD',
    liveUrl: 'https://portfolio-goddev-final.vercel.app/works/archshell',
    blueprintId: 'shellform',
    ratio: 'cinema',
    src: '/assets/works/shellform.jpg',
    alt: 'Brutalist thin-shell hyperbolic paraboloid raw concrete pavilion in soft daylight',
    role: 'Parametric Geometry & FE Developer',
  },
];

export interface CarouselWorkItem {
  src: string;
  alt: string;
  title: string;
  subtitle: string;
  doc: string;
  metric: string;
  summary: string;
  stack: string;
  route: string;
}

export const WORK_CAROUSEL_ITEMS: CarouselWorkItem[] = [
  {
    src: '/assets/works/struxflow.jpg',
    alt: 'Modern cable-stayed suspension bridge spanning dark water at twilight',
    title: 'STRUXFLOW SPAN',
    subtitle: 'Structural & WebGL · 2026',
    doc: 'GD-01',
    metric: '68% FASTER',
    summary:
      'Three.js + GLSL point-cloud twin backed by FastAPI. 60 FPS across 120+ live sensor nodes, cutting engineering review time by 68%.',
    stack: 'Next.js / Three.js / GLSL / Python / ETABS API',
    route: '/works',
  },
  {
    src: '/assets/works/towercore.jpg',
    alt: 'Upward architectural view of a dark steel diagrid high-rise facade',
    title: 'TOWERCORE SEISMIC',
    subtitle: 'Computational BIM · 2025',
    doc: 'GD-03',
    metric: '3D → 8 MIN',
    summary:
      'Python/C# Revit add-in & 3D diagrid portal automating 36 SNI 1726 seismic load combos from 3 days down to 8 minutes.',
    stack: 'Revit API / Python / React 19 / Three.js / ETABS',
    route: '/works',
  },
  {
    src: '/assets/works/terragrid.jpg',
    alt: 'Sculpted topographic terrain elevation relief model in warm clay and olive slate',
    title: 'TERRAGRID LIDAR',
    subtitle: 'Software & GIS · 2026',
    doc: 'GD-02',
    metric: '< 1.2 SEC',
    summary:
      'Browser earthwork integration across 72K+ points with ±0.8% Civil 3D parity, computing 12-hectare deltas in under 1.2 seconds.',
    stack: 'TypeScript / WebGL2 / Civil 3D / PostGIS / Tailwind v4',
    route: '/works',
  },
  {
    src: '/assets/works/shellform.jpg',
    alt: 'Brutalist thin-shell hyperbolic paraboloid raw concrete pavilion in soft daylight',
    title: 'SHELLFORM PARAMETRIC',
    subtitle: 'Civil × Software · 2025',
    doc: 'GD-04',
    metric: '-19% VOL',
    summary:
      'Sub-16ms parametric sandbox exporting rationalized DXF/IFC centerlines with 19% concrete volume reduction.',
    stack: 'TypeScript / GLSL / Next.js / Grasshopper / AutoCAD',
    route: '/works',
  },
  {
    src: '/assets/works/bim-twin.jpg',
    alt: 'Precision structural scale model of concrete frames and steel columns on a drafting table',
    title: 'BIM AUTOMATION LAB',
    subtitle: 'Revit API & ISO 19650 · 2025',
    doc: 'LAB-01',
    metric: 'ZERO DRIFT',
    summary:
      'Internal C# and Python scripts automating rebar schedules, analytical node QA, and IFC model verification.',
    stack: 'C# / Revit API / Python / IFC / AutoCAD',
    route: '/disciplines',
  },
  {
    src: '/assets/works/webgl-field.jpg',
    alt: 'Frosted architectural glass prisms with fine tension wires and soft electric-rose refraction',
    title: 'GLSL OPTICS STUDY',
    subtitle: 'Creative 3D & Shaders · 2026',
    doc: 'LAB-02',
    metric: '60 FPS',
    summary:
      'Real-time WebGL2 refraction lenses, point-cloud shaders, and kinetic editorial typography running smoothly on desktop and mobile.',
    stack: 'OGL / Three.js / WebGL2 / GLSL / GSAP',
    route: '/disciplines',
  },
];

export const ABOUT_METRICS = [
  { value: '04+', label: 'Years shipping', detail: 'Web, mobile & BIM tooling' },
  { value: '04', label: 'Flagship systems', detail: 'Production case studies' },
  { value: '15', label: 'Core capabilities', detail: 'Civil × Software × 3D' },
  { value: '60 FPS', label: 'Frame budget', detail: 'WebGL2 & smooth motion' },
];

export const DISCIPLINE_SUMMARY = [
  {
    num: '01',
    label: 'Structural & Seismic',
    tools: 'ETABS · SNI 1726 · ACI 318',
    marquee: 'ETABS · SAP2000 · SNI 1726 · ACI 318 · SEISMIC DRIFT · AISC 360',
  },
  {
    num: '02',
    label: 'BIM & Geospatial',
    tools: 'Revit API · Civil 3D · PostGIS',
    marquee: 'REVIT API · ISO 19650 · CIVIL 3D · POSTGIS · LIDAR · LANDXML',
  },
  {
    num: '03',
    label: 'Full-Stack Web',
    tools: 'Next.js · React · TypeScript',
    marquee: 'REACT 19 · NEXT.JS · TYPESCRIPT · NODE · FASTAPI · POSTGRESQL',
  },
  {
    num: '04',
    label: 'Mobile & Cloud',
    tools: 'Flutter · React Native · AWS',
    marquee: 'FLUTTER · REACT NATIVE · SWIFTUI · DOCKER · AWS · SUPABASE',
  },
  {
    num: '05',
    label: 'Creative 3D & Media',
    tools: 'Three.js · GLSL · WebGL2',
    marquee: 'THREE.JS · WEBGL2 · GLSL SHADERS · GSAP · LENIS · POINT CLOUDS',
  },
];

export const SKILLS: SkillItem[] = [
  { name: 'Structural & Seismic Analysis', tools: 'ETABS · SAP2000 · SNI 1726 · ACI 318', cat: 'civil' },
  { name: 'BIM & 3D Modeling', tools: 'Revit · AutoCAD · SketchUp · ISO 19650', cat: 'civil' },
  { name: 'Terrain, Grading & Surfacing', tools: 'Civil 3D · Surfer · LandXML · WGS84', cat: 'civil' },
  { name: 'RC & Steel Member Design', tools: 'SNI 2847 · AISC 360 · Excel Calc', cat: 'civil' },
  { name: 'Engineering Docs & BOQ', tools: 'Calculation Sheets · Technical Reports', cat: 'civil' },

  { name: 'Core Languages', tools: 'TS · JS · Python · C# · Go · Dart · Swift', cat: 'software' },
  { name: 'Full-Stack Web Systems', tools: 'Next.js · React · Vue · Node · Django · Laravel', cat: 'software' },
  { name: 'Mobile Platforms', tools: 'Flutter · React Native · SwiftUI · Compose', cat: 'software' },
  { name: 'Databases & Cloud', tools: 'PostgreSQL · MongoDB · Supabase · AWS · GCP', cat: 'software' },
  { name: 'DevOps & Tooling', tools: 'Docker · Kubernetes · GraphQL · JWT · Git', cat: 'software' },

  { name: '3D WebGL & LiDAR', tools: 'Three.js · WebGL2 · GLSL · Point Clouds', cat: 'computational' },
  { name: 'BIM Automation', tools: 'Revit API · ETABS API · C# · Python · IFC', cat: 'computational' },
  { name: 'Geospatial Tooling', tools: 'PostGIS · DEM Meshes · REST API', cat: 'computational' },
  { name: 'Interactive Motion', tools: 'Lenis · GSAP · CSS Motion · Tailwind v4', cat: 'computational' },
  { name: 'Visual Media & Music', tools: 'Photography · Video · Ableton Live', cat: 'computational' },
];

export const JOURNEY: JourneyItem[] = [
  {
    year: '2024 — NOW',
    track: '01 / CIVIL',
    role: 'Civil Engineering Student',
    org: 'Bosowa University · Makassar',
    note: 'Studying structural analysis, concrete & steel design, and construction systems merged with computational software.',
  },
  {
    year: '2024 — 2025',
    track: '02 / SOFTWARE',
    role: 'Full-Stack Developer',
    org: 'PT. Liny Jaya Informatika',
    note: 'Engineered production web applications, backend APIs, and database-driven platforms across frontend and server infrastructure.',
  },
  {
    year: '2021 — 2025',
    track: '02 / SOFTWARE',
    role: 'Freelance Software Developer',
    org: 'Independent',
    note: 'Built custom full-stack web apps, cross-platform mobile interfaces, and interactive visual experiences for clients.',
  },
  {
    year: '2021 — 2024',
    track: '02 / SOFTWARE',
    role: 'Software Engineering (RPL)',
    org: 'Telkom Vocational School',
    note: 'Grounded in polyglot programming, web & mobile frameworks, SQL/NoSQL databases, and collaborative delivery.',
  },
];

export const CODES_STACK = [
  'SNI 1726', 'ACI 318 & AISC 360', 'ETABS / SAP2000', 'Revit API', 'Civil 3D',
  'TypeScript', 'Next.js', 'Python & C#', 'PostGIS', 'Three.js / GLSL', 'Flutter',
];

export const MARQUEE_ITEMS = [
  'BOSOWA UNIV.', 'PT. LINY JAYA', 'TELKOM SCHOOL', 'ETABS', 'REVIT API',
  'CIVIL 3D', 'ISO 19650', 'SNI 1726', 'NEXT.JS', 'TYPESCRIPT', 'THREE.JS',
  'POSTGIS', 'FLUTTER',
];

export const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/hyegod' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/godlift-farrelio' },
  { label: 'Instagram', href: 'https://instagram.com/godliftfarrelio' },
];

export const DISCIPLINE_PILLARS: DisciplinePillar[] = [
  {
    num: '01',
    title: 'STRUCTURAL & SEISMIC ENGINEERING',
    track: 'civil',
    lead: 'Modeling lateral force-resisting frames, concrete shells, and steel connections under real Indonesian & international building codes.',
    deliverables: 'ETABS / SAP2000 models · Seismic drift audits · RC & steel member calc sheets · BOQ verification',
    tolerance: 'SNI 1726 · SNI 2847 · ACI 318 · AISC 360',
    linkedDoc: 'GD-03',
  },
  {
    num: '02',
    title: 'COMPUTATIONAL BIM & GEOSPATIAL',
    track: 'computational',
    lead: 'Eliminating manual model-checking overhead through Python & C# add-ins, ISO 19650 schemas, and live browser LiDAR terrain computation.',
    deliverables: 'Revit API & ETABS automation · IFC / LandXML pipelines · Cut/fill TIN volume engines · PostGIS APIs',
    tolerance: '±0.8% CIVIL 3D PARITY · ISO 19650',
    linkedDoc: 'GD-02',
  },
  {
    num: '03',
    title: 'FULL-STACK WEB ARCHITECTURE',
    track: 'software',
    lead: 'Shipping fast, strictly typed web platforms and real-time engineering dashboards from PostgreSQL schemas up to editorial interfaces.',
    deliverables: 'React 19 / Next.js apps · TypeScript APIs · FastAPI / Node services · PostgreSQL & Supabase',
    tolerance: 'STRICT TS · SUB-100MS API RESPONSE',
    linkedDoc: 'GD-01',
  },
  {
    num: '04',
    title: 'MOBILE & CLOUD INFRASTRUCTURE',
    track: 'software',
    lead: 'Building cross-platform field & consumer apps paired with resilient containerized backends, auth flows, and repeatable CI pipelines.',
    deliverables: 'Flutter & React Native apps · SwiftUI / Compose · Docker & Kubernetes · AWS / GCP deployments',
    tolerance: 'OFFLINE-READY · ZERO-DOWNTIME DEPLOYS',
    linkedDoc: 'GD-01',
  },
  {
    num: '05',
    title: 'CREATIVE 3D, WEBGL2 & MOTION',
    track: 'computational',
    lead: 'Turning dense engineering models and brand stories into tactile, 60 FPS interactive browser experiences using custom GLSL and GSAP.',
    deliverables: 'Three.js / OGL twins · Custom GLSL shaders · Scroll-scrubbed GSAP choreography · Audio/visual craft',
    tolerance: '60 FPS BUDGET · REDUCED-MOTION SAFE',
    linkedDoc: 'GD-04',
  },
];

export const METHODOLOGY_STEPS: MethodologyStep[] = [
  {
    num: '01',
    phase: 'PHASE 01 · AUDIT',
    title: 'LOAD PATHS & DOMAIN CONSTRAINTS',
    scope: 'Codes · Edge Cases · Telemetry',
    note: 'Every engagement starts with governing realities — seismic drift limits, terrain noise, latency budgets, or user bottlenecks — before writing a line of code.',
  },
  {
    num: '02',
    phase: 'PHASE 02 · ARCHITECTURE',
    title: 'DETERMINISTIC SCHEMAS & MODELS',
    scope: 'TypeScript · BIM · PostGIS',
    note: 'Structure comes before decoration: clear analytical hierarchies, clean REST/IFC data contracts, and zero unnecessary abstractions.',
  },
  {
    num: '03',
    phase: 'PHASE 03 · EXECUTION',
    title: '60 FPS CRAFT & AUTOMATION',
    scope: 'WebGL2 · Python / C# · GSAP',
    note: 'Automate repetitive engineering tables in Python and C#, while hand-tuning GPU shaders, typography, and scroll choreography for tactile clarity.',
  },
  {
    num: '04',
    phase: 'PHASE 04 · VERIFICATION',
    title: 'FIELD PARITY & HANDOFF',
    scope: 'QA · Docs · Agent-Ready',
    note: 'Validate outputs against desktop engineering suites (ETABS, Civil 3D) and ship resilient interfaces alongside structured markdown for human and AI workflows.',
  },
];

export const EXTRA_LAB_NOTES: LabLedgerItem[] = [
  {
    doc: 'LAB-03',
    year: '2026',
    title: 'SNI 1726 DRIFT AUDITOR CLI',
    focus: 'Seismic QA Utility',
    note: 'Command-line parser validating story drift ratios, soft-story irregularities, and P-Delta limits straight from exported ETABS tables in under 2 seconds.',
    stack: 'Python · Pandas · SNI 1726 · JSON Report',
  },
  {
    doc: 'LAB-04',
    year: '2025',
    title: 'LANDXML SURFACE DIFF ENGINE',
    focus: 'Geospatial Web Worker',
    note: 'Zero-dependency Delaunay triangle comparator running off-main-thread to highlight cut/fill elevation deltas live inside browser grading previews.',
    stack: 'TypeScript · Web Workers · LandXML · WebGL2',
  },
];

export const WORKS_MARQUEE_ITEMS = [
  'STRUXFLOW SPAN · 68% FASTER',
  'TOWERCORE SEISMIC · 3D → 8 MIN',
  'TERRAGRID LIDAR · < 1.2 SEC',
  'SHELLFORM PARAMETRIC · -19% VOL',
  'BIM AUTOMATION LAB · ZERO DRIFT',
  'GLSL OPTICS STUDY · 60 FPS',
];
