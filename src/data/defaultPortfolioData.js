/**
 * Default seed data for the entire portfolio.
 * Every field can be edited, added, or deleted via the hidden #admin panel.
 * Default 3D avatar lives at: public/assets/my-3d-avatar.jpg
 */

export const DEFAULT_PORTFOLIO_DATA = {
  brand: {
    monogram: 'D',
    name: 'Portfolio',
    subtitle: '',
    availability: 'Available for Projects & Roles',
    location: 'Bengaluru, India',
    coordinates: '12.9716° N · 77.5946° E',
    heroPhoto: '/assets/my-3d-avatar-full.jpg',
    heroPhotoLabel: '3D AVATAR',
  },

  home: {
    role: 'Welcome',
    headlineLine1: 'Building Ideas',
    headlineAccent: 'In 3D Space.',
    tagline:
      'I design and engineer interactive WebGL experiences, spatial digital products, and precision interfaces built for clarity, motion, and performance.',
    resumeButtonLabel: 'Resume',
    serviceButtonLabel: 'Service',
    stats: [
      { id: 'st-1', value: '06+', label: 'Years Experience' },
      { id: 'st-2', value: '38', label: 'Shipped Projects' },
      { id: 'st-3', value: '60fps', label: '3D Performance' },
    ],
  },

  resume: {
    title: 'Resume',
    resumeImage: '/assets/resume-preview.svg',
    downloadUrl: '',
    downloadLabel: 'Download',
  },

  services: [
    {
      id: 'srv-1',
      code: 'S-01',
      title: '3D Interactive Websites & Portfolios',
      price: 'Custom Quote',
      delivery: '2 – 4 Weeks',
      description:
        'Bespoke Three.js / WebGL websites featuring custom 3D animation, smooth camera transitions, and mobile-friendly performance.',
      deliverables: ['Custom 3D Scene', 'Responsive UI/UX', 'CMS / Admin Controls'],
    },
    {
      id: 'srv-2',
      code: 'S-02',
      title: 'Spatial Data & Matrix Visualization',
      price: 'Custom Quote',
      delivery: '3 – 6 Weeks',
      description:
        'Interactive 3D maps, node-link networks, elevation terrains, and real-time dashboards built to clarify complex datasets.',
      deliverables: ['WebGL Matrix Engine', 'Raycast Interaction', 'Live Data Integration'],
    },
    {
      id: 'srv-3',
      code: 'S-03',
      title: 'Full-Stack Web Apps & Design Systems',
      price: 'Custom Quote',
      delivery: '3 – 5 Weeks',
      description:
        'Fast React applications paired with clean architectural UI kits, accessible components, and maintainable codebases.',
      deliverables: ['React + Vite Architecture', 'Design Token System', 'Deployment & SEO'],
    },
  ],

  about: {
    eyebrow: '02 / About Me',
    title: 'Precision Engineering Meets 3D Motion',
    lead:
      'I bridge visual direction and low-level graphics engineering so ideas do not just look sharp in mockups — they move smoothly inside any browser.',
    paragraphs: [
      'Over the last six years, I have helped startups, product studios, and engineering teams transform flat interfaces into dimensional, responsive experiences powered by WebGL, modern React, and disciplined design systems.',
      'My approach stays grounded in usability: clear typography, purposeful 3D depth, fast load times, and clean architecture that stays effortless to update.',
    ],
    facts: [
      { id: 'f-1', label: 'Base', value: 'Bengaluru, India' },
      { id: 'f-2', label: 'Focus', value: '3D WebGL & Product UI' },
      { id: 'f-3', label: 'Languages', value: 'English, Tamil, Hindi' },
      { id: 'f-4', label: 'Availability', value: 'Open Worldwide (Remote)' },
    ],
  },

  projectsHeader: {
    eyebrow: '03 / Projects',
    title: 'Selected 3D Work',
    subtitle:
      'Filter by discipline or click any project card to inspect full architecture notes, metrics, and technical stack.',
  },

  experienceHeader: {
    eyebrow: '04 / Experience & Education',
    title: 'Career & Education',
    subtitle:
      'Professional timeline alongside academic background and foundational engineering milestones.',
  },

  skillsHeader: {
    eyebrow: '05 / Skills & Certificates',
    title: 'Skills & Certificates',
    subtitle:
      'Core technical matrix spanning WebGL graphics, frontend architecture, spatial data, and verified credentials.',
  },

  projects: [
    {
      id: 'stratum-city',
      code: 'NODE-01',
      title: 'Stratum City Matrix',
      subtitle: 'WebGL Topographic Urban Digital Twin',
      category: 'Spatial Data',
      year: '2026',
      role: 'Lead 3D Architect',
      image: '/assets/project-terrain.jpg',
      summary:
        'Real-time elevation matrix visualizing urban density, transit telemetry, and heatmaps using custom instanced shaders and progressive spatial tiling.',
      challenge:
        'Planners needed to inspect 120,000+ building footprints and live sensor streams directly in a standard laptop browser without frame drops.',
      solution:
        'Built a GPU-instanced matrix engine with frustum culling, compressed heightmaps, and smooth camera presets across city zones.',
      stack: ['Three.js', 'GLSL', 'React', 'WebWorkers', 'PostGIS'],
      metrics: [
        { label: 'Instances', value: '120K' },
        { label: 'Latency', value: '14ms' },
        { label: 'FPS', value: '60' },
      ],
      liveUrl: '#',
      repoUrl: '#',
    },
    {
      id: 'orbital-atlas',
      code: 'NODE-02',
      title: 'Orbital Atlas Globe',
      subtitle: 'Geodesic Satellite & Route Network Map',
      category: '3D Web',
      year: '2026',
      role: 'Creative Developer',
      image: '/assets/project-globe.jpg',
      summary:
        'Interactive dot-matrix spherical telemetry platform plotting global relay hubs, curved orbital arcs, and live timezone handoffs.',
      challenge:
        'Flat 2D maps failed to communicate multi-hop orbital link distances and latency corridors across global routes.',
      solution:
        'Engineered a Fibonacci-sphere point matrix with animated arc shaders, hover inspection, and smooth inertial dragging.',
      stack: ['Three.js', 'TypeScript', 'WebSockets', 'GLSL'],
      metrics: [
        { label: 'Nodes', value: '8,400' },
        { label: 'Bundle', value: '240KB' },
        { label: 'Uptime', value: '99.9%' },
      ],
      liveUrl: '#',
      repoUrl: '#',
    },
    {
      id: 'voxel-core',
      code: 'NODE-03',
      title: 'Neural Lattice Matrix',
      subtitle: '3D Tensor & Embedding Explorer',
      category: 'AI / Systems',
      year: '2025',
      role: 'Visualization Engineer',
      image: '/assets/project-lattice.jpg',
      summary:
        'Volumetric 3D voxel matrix for inspecting high-dimensional embedding clusters, similarity pathways, and live inference activations.',
      challenge:
        'Researchers struggled to debug outlier drift inside static 2D scatterplots with tens of thousands of overlapping points.',
      solution:
        'Designed an interactive 3D matrix lattice where clusters separate along depth planes and highlight neighbors on click.',
      stack: ['WebGL2', 'Three.js', 'FastAPI', 'UMAP', 'React'],
      metrics: [
        { label: 'Vectors', value: '250K' },
        { label: 'Clusters', value: '48' },
        { label: 'Search', value: '32ms' },
      ],
      liveUrl: '#',
      repoUrl: '#',
    },
    {
      id: 'sonic-field',
      code: 'NODE-04',
      title: 'Harmonic Field Synth',
      subtitle: 'Spatial WebAudio Frequency Ribbon Engine',
      category: '3D Web',
      year: '2025',
      role: 'Interactive Director',
      image: '/assets/project-audio.jpg',
      summary:
        'Audio-reactive 3D wave ribbon synthesizer mapping real-time FFT spectrum magnitudes across translucent matrix ribbons.',
      challenge:
        'Synchronizing 2,048 frequency bins with smooth ribbon normals while staying responsive on mobile devices.',
      solution:
        'Moved FFT displacement into a vertex shader fed by a compact data texture, cutting main-thread CPU usage by 78%.',
      stack: ['Web Audio API', 'Three.js', 'Shaders', 'Vite'],
      metrics: [
        { label: 'FFT Bins', value: '2,048' },
        { label: 'Drift', value: '<2ms' },
        { label: 'Visitors', value: '110K+' },
      ],
      liveUrl: '#',
      repoUrl: '#',
    },
    {
      id: 'twin-arena',
      code: 'NODE-05',
      title: 'Vector Twin Arena',
      subtitle: 'Autonomous Robotics Simulation Grid',
      category: 'AI / Systems',
      year: '2025',
      role: 'Systems Engineer',
      image: '/assets/project-robotics.jpg',
      summary:
        'Browser-native digital twin coordinate arena for replaying autonomous path-planning telemetry, LiDAR sweeps, and collision bounds.',
      challenge:
        'Field engineers needed a shareable URL to diagnose route deadlocks without heavy desktop simulation installs.',
      solution:
        'Built a deterministic coordinate-grid replay canvas with timeline scrubbing, scanline rings, and vector overlays.',
      stack: ['Three.js', 'ROS2 Bridge', 'TypeScript', 'WebSockets'],
      metrics: [
        { label: 'Agents', value: '64' },
        { label: 'Tick Rate', value: '120Hz' },
        { label: 'Replay', value: '16x' },
      ],
      liveUrl: '#',
      repoUrl: '#',
    },
    {
      id: 'prism-ds',
      code: 'NODE-06',
      title: 'Prism Spatial UI Kit',
      subtitle: 'Matrix-Aligned Glass Design System',
      category: 'Design',
      year: '2024',
      role: 'Design Systems Lead',
      image: '/assets/project-prism.jpg',
      summary:
        'Modular design token and UI component library engineered for dark spatial HUDs, telemetry dashboards, and 3D viewports.',
      challenge:
        'Overlay interfaces over animated WebGL scenes frequently suffered from weak contrast and inconsistent spacing.',
      solution:
        'Established a strict coordinate-grid token scale, disciplined contrast tiers, and accessible reduced-motion states.',
      stack: ['React 19', 'Design Tokens', 'Figma', 'Storybook'],
      metrics: [
        { label: 'Components', value: '94' },
        { label: 'Teams', value: '14' },
        { label: 'A11y', value: '100' },
      ],
      liveUrl: '#',
      repoUrl: '#',
    },
  ],

  experience: [
    {
      id: 'exp-1',
      period: '2024 — PRESENT',
      role: 'Principal Creative Technologist',
      company: 'Independent Studio',
      location: 'Bengaluru / Remote',
      summary:
        'Partnering with startups and engineering teams to design and ship bespoke 3D websites, matrix visualizers, and flagship interactive portfolios.',
      highlights: ['14 production WebGL apps delivered', '60fps desktop & mobile target'],
    },
    {
      id: 'exp-2',
      period: '2022 — 2024',
      role: 'Senior 3D Visualization Engineer',
      company: 'Meridian Spatial Labs',
      location: 'Bengaluru, IN',
      summary:
        'Architected the browser-based geospatial matrix engine powering urban twin analytics across 9 enterprise municipalities.',
      highlights: ['Cut initial payload by 62%', 'Led 5-person UI & shader team'],
    },
    {
      id: 'exp-3',
      period: '2020 — 2022',
      role: 'Frontend & Motion Engineer',
      company: 'Helios Telemetry Systems',
      location: 'Hyderabad, IN',
      summary:
        'Built high-frequency operational dashboards, real-time route maps, and modular dark-mode HUD design systems.',
      highlights: ['Authored 94-component UI kit', 'Improved render speed by 4.3x'],
    },
  ],

  education: [
    {
      id: 'edu-1',
      period: '2016 — 2020',
      degree: 'B.E. in Computer Science & Engineering',
      institution: 'Anna University — College of Engineering',
      location: 'Chennai, IN',
      score: 'CGPA: 8.8 / 10',
      summary:
        'Specialized in computer graphics, algorithms, human-computer interaction, and distributed web systems.',
    },
    {
      id: 'edu-2',
      period: '2014 — 2016',
      degree: 'Higher Secondary (Computer Science & Maths)',
      institution: 'National Model Higher Secondary School',
      location: 'Coimbatore, IN',
      score: '94.6%',
      summary:
        'Focused on mathematics, physics, and programming fundamentals with active participation in technical symposiums.',
    },
  ],

  skills: [
    {
      id: 'sk-1',
      axis: 'AXIS-X',
      domain: '3D Graphics & WebGL',
      score: 96,
      description: 'Real-time matrix scenes, custom shaders, instancing, raycasting, and 3D camera choreography.',
      tools: ['Three.js', 'WebGL2', 'GLSL', 'InstancedMesh', 'Blender'],
    },
    {
      id: 'sk-2',
      axis: 'AXIS-Y',
      domain: 'Frontend & Motion UI',
      score: 94,
      description: 'High-frame-rate React interfaces, accessible design systems, responsive layouts, and micro-interactions.',
      tools: ['React 19', 'TypeScript', 'Vite', 'CSS3', 'Canvas API'],
    },
    {
      id: 'sk-3',
      axis: 'AXIS-Z',
      domain: 'Spatial Data & Visualization',
      score: 90,
      description: 'Geodesic mapping, embedding spaces, real-time telemetry streaming, and efficient binary buffers.',
      tools: ['GeoJSON', 'PostGIS', 'WebSockets', 'WebWorkers', 'D3 Math'],
    },
    {
      id: 'sk-4',
      axis: 'AXIS-T',
      domain: 'Full-Stack & Tooling',
      score: 88,
      description: 'End-to-end delivery from architecture and API integration to performance profiling and deployment.',
      tools: ['Node.js', 'Python', 'FastAPI', 'Git', 'CI/CD'],
    },
  ],

  certificates: [
    {
      id: 'cert-1',
      title: 'Three.js Journey — Advanced WebGL & Shaders',
      issuer: 'Bruno Simon Academy',
      year: '2025',
      credentialId: 'TJ-2025-8841',
      companyIcon: '',
      image: '/assets/certificate-preview.svg',
    },
    {
      id: 'cert-2',
      title: 'Meta Front-End Developer Professional Certificate',
      issuer: 'Coursera / Meta',
      year: '2024',
      credentialId: 'META-FE-4920',
      companyIcon: '',
      image: '/assets/certificate-preview.svg',
    },
    {
      id: 'cert-3',
      title: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      year: '2023',
      credentialId: 'AWS-CCP-7392',
      companyIcon: '',
      image: '/assets/certificate-preview.svg',
    },
    {
      id: 'cert-4',
      title: 'Google UX Design Specialization',
      issuer: 'Google Career Certificates',
      year: '2023',
      credentialId: 'GUX-2023-1184',
      companyIcon: '',
      image: '/assets/certificate-preview.svg',
    },
  ],

  contact: {
    eyebrow: '06 / Contact',
    title: 'Let’s Build Something Dimensional',
    subtitle:
      'Reach out for interactive 3D websites, spatial product engineering, custom portfolios, or technical collaborations.',
    email: 'hello@yourportfolio.com',
    phone: '+91 98400 00000',
    location: 'Bengaluru, India',
    socials: [
      { id: 'soc-1', label: 'Instagram', handle: '@yourhandle', url: 'https://instagram.com' },
      { id: 'soc-2', label: 'LinkedIn', handle: 'in/yourprofile', url: 'https://linkedin.com' },
      { id: 'soc-3', label: 'GitHub', handle: '@yourgithub', url: 'https://github.com' },
      { id: 'soc-4', label: 'X / Twitter', handle: '@yourhandle', url: 'https://x.com' },
    ],
  },

  footer: {
    heading: 'Keep in touch',
    email: 'hello@yourportfolio.com',
    findLabel: 'FIND US HERE',
    addressLines: 'Bengaluru,\nKarnataka,\nIndia',
    followLabel: 'FOLLOW US',
    menuLabel: 'MENU',
    note: 'All Rights Reserved',
  },
};
