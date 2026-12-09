export const proyectos = [
  {
    slug: 'riego-iot',
    anio: '2025 – 2026',
    estado: { es: 'En producción', en: 'In production' },
    enlace: null,
    destacado: true,
    titulo: {
      es: 'Sistema web IoT de monitoreo y riego automático',
      en: 'IoT monitoring and automatic irrigation system',
    },
    resumen: {
      es: 'Nodos en campo que miden humedad y temperatura, y accionan el riego sin intervención humana.',
      en: 'Field nodes that measure humidity and temperature, and trigger irrigation with no human input.',
    },
    descripcion: {
      es: 'Desarrollo completo del sistema: el firmware de los nodos y del gateway sobre ESP32 con radio LoRa, la API REST que recibe la telemetría, y la aplicación web donde se consulta el estado del cultivo y se programan los riegos. Hoy está desplegado en la nube y en operación con usuarios reales.',
      en: 'End-to-end development: node and gateway firmware on ESP32 with LoRa radio, the REST API that ingests telemetry, and the web application where crop status is monitored and irrigation is scheduled. It is deployed in the cloud and running with real users.',
    },
    reconocimiento: {
      es: '1.er lugar · Expo Ciencia Emprende UAGRM 2026',
      en: '1st place · Expo Ciencia Emprende UAGRM 2026',
    },
    stack: ['Laravel', 'PHP', 'PostgreSQL', 'API REST', 'ESP32', 'LoRa', 'AWS'],
    capturas: [],
  },
  {
    slug: 'camiplace',
    anio: '2025 – 2026',
    estado: { es: 'En producción', en: 'In production' },
    enlace: 'https://camiplace.servepics.com/',
    destacado: false,
    titulo: {
      es: 'CamiPlace — marketplace para emprendimientos locales',
      en: 'CamiPlace — marketplace for local businesses',
    },
    resumen: {
      es: 'Los emprendimientos de Camiri publican sus productos y el comprador escribe directo al vendedor.',
      en: 'Local businesses in Camiri list their products and buyers message the seller directly.',
    },
    descripcion: {
      es: 'Desarrollo full-stack de punta a punta: análisis y diseño, frontend, backend, despliegue y mantenimiento. Catálogo por categorías, búsqueda, panel para cada emprendimiento y contacto por WhatsApp. Desplegado con Docker y actualizado en producción con respaldo previo y migraciones reversibles.',
      en: 'End-to-end full-stack development: analysis and design, frontend, backend, deployment and maintenance. Category catalogue, search, a dashboard per business and WhatsApp contact. Deployed with Docker and updated in production with prior backups and reversible migrations.',
    },
    reconocimiento: null,
    stack: ['Laravel', 'React', 'Inertia.js', 'PostgreSQL', 'Docker', 'nginx', 'Oracle Cloud'],
    capturas: [],
  },
  {
    slug: 'destinocamiri',
    anio: '2026',
    estado: { es: 'En producción', en: 'In production' },
    enlace: 'https://destinocamiri.pages.dev/',
    destacado: false,
    titulo: {
      es: 'DestinoCamiri — turismo y hospedaje',
      en: 'DestinoCamiri — tourism and lodging',
    },
    resumen: {
      es: 'Un recorrido 3D que conecta los lugares turísticos de Camiri con los hospedajes de la ciudad.',
      en: 'A 3D tour connecting Camiri tourist spots with the city lodging options.',
    },
    descripcion: {
      es: 'Proyecto propio, en español e inglés. Recorrido interactivo sobre un globo terráqueo con relieve real que aterriza en cada lugar, mapa de la ciudad y fichas de hospedaje. Sitio estático orientado a rendimiento y posicionamiento, con puntuaciones de Lighthouse entre 92 y 100.',
      en: 'Personal project, in Spanish and English. Interactive globe tour with real terrain that lands on each spot, a city map and lodging listings. Static site built for performance and SEO, scoring 92 to 100 on Lighthouse.',
    },
    reconocimiento: null,
    stack: ['Astro', 'TypeScript', 'Three.js', 'MapLibre GL', 'GSAP', 'Cloudflare Pages'],
    capturas: [],
  },
];
