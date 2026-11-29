import type {
  ActivityItem,
  CouncilMember,
  GalleryPhoto,
  InstitutionalSettings,
  NewsItem,
  PollItem,
  ProjectItem,
} from '../types/municipio';

export const ASSETS = {
  heroLeadership: '/src/assets/images/hero_student_leadership_1795921639204.jpg',
  assemblyNews: '/src/assets/images/news_assembly_campaign_1795921638688.jpg',
  ecoCampaign: '/src/assets/images/campaign_eco_school_1795921639412.jpg',
  sportsFestival: '/src/assets/images/gallery_sports_festival_1795921639250.jpg',
  culturalDebate: '/src/assets/images/gallery_cultural_debate_1795921640204.jpg',
  councilCrest: '/src/assets/images/council_emblem_crest_1795921640229.jpg',
};

export const DEMO_SETTINGS: InstitutionalSettings = {
  institutionalEmail: 'municipio.escolar@feyalegria32.edu.pe',
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://facebook.com',
  tiktokUrl: 'https://tiktok.com',
  officeLocation: 'Oficina del Municipio Escolar · Pabellón Central (Editable)',
  officeHours: 'Lunes a viernes · Recreos y salida escolar (Editable)',
  announcementBanner:
    'Contenido de demostración activo: los representantes autorizados pueden reemplazar estos textos con comunicados oficiales desde el Panel Administrativo.',
};

export const DEMO_NEWS: NewsItem[] = [
  {
    id: 'demo_news_1',
    title: '[Demostración] Instalación y plan de trabajo del Municipio Escolar',
    category: 'comunicado',
    summary:
      'Ejemplo editable de comunicado institucional para presentar las líneas de acción, canales de escucha y fechas clave del año escolar.',
    content:
      'Este espacio está preparado para publicar el comunicado oficial de apertura del Municipio Escolar del Colegio Fe y Alegría 32.\n\nDesde el Panel Administrativo privado, los representantes autorizados pueden editar el título, categoría, fecha, fotografía y texto completo para mantener informada a toda la comunidad educativa sobre acuerdos, jornadas estudiantiles y convocatorias.',
    imageUrl: ASSETS.assemblyNews,
    publishedDate: '2026-11-24',
    authorRole: 'Alcaldía Escolar · Plantilla editable',
    isFeatured: true,
    isDemo: true,
  },
  {
    id: 'demo_news_2',
    title: '[Demostración] Convocatoria a brigadas ecológicas y patios limpios',
    category: 'campana',
    summary:
      'Modelo de anuncio de campaña ambiental para invitar a delegados y estudiantes de todas las secciones a sumarse al cuidado del colegio.',
    content:
      'Ejemplo de publicación de campaña impulsada por la Regiduría de Salud y Ambiente.\n\nPermite detallar horarios de inscripción, metas por aula, puntos de reciclaje y resultados alcanzados. Reemplaza este contenido desde el panel privado con la convocatoria oficial de tu gestión.',
    imageUrl: ASSETS.ecoCampaign,
    publishedDate: '2026-11-20',
    authorRole: 'Regiduría de Salud y Ambiente · Plantilla editable',
    isFeatured: false,
    isDemo: true,
  },
  {
    id: 'demo_news_3',
    title: '[Demostración] Aviso sobre recepción de propuestas en el buzón digital',
    category: 'aviso',
    summary:
      'Comunicado ilustrativo sobre cómo utilizar el buzón de sugerencias privado y el código de seguimiento de iniciativas estudiantiles.',
    content:
      'Todos los estudiantes pueden enviar propuestas de mejora o consultas sobre la vida escolar de manera confidencial.\n\nAl enviar el formulario, el sistema genera un código de seguimiento único para revisar el estado de atención sin exponer datos personales públicamente.',
    imageUrl: ASSETS.culturalDebate,
    publishedDate: '2026-11-16',
    authorRole: 'Secretaría de Actas y Comunicación · Plantilla editable',
    isFeatured: false,
    isDemo: true,
  },
  {
    id: 'demo_news_4',
    title: '[Demostración] Crónica de jornada deportiva y convivencia entre secciones',
    category: 'noticia',
    summary:
      'Ejemplo de noticia escolar para destacar logros estudiantiles, integración deportiva y participación respetuosa en el patio central.',
    content:
      'Espacio diseñado para difundir crónicas y reconocimientos tras eventos deportivos, concursos académicos y jornadas culturales en Fe y Alegría 32.\n\nPuede editarse o reemplazarse en cualquier momento desde el Panel Administrativo.',
    imageUrl: ASSETS.sportsFestival,
    publishedDate: '2026-11-11',
    authorRole: 'Regiduría de Cultura y Deporte · Plantilla editable',
    isFeatured: false,
    isDemo: true,
  },
];

export const DEMO_ACTIVITIES: ActivityItem[] = [
  {
    id: 'demo_act_1',
    title: '[Demostración] Asamblea general de delegados de aula',
    category: 'reunion',
    date: '2026-11-30',
    time: '10:30 h',
    location: 'Auditorio institucional (Espacio editable)',
    description:
      'Sesión demostrativa para revisar propuestas recibidas en el buzón estudiantil y coordinar actividades del mes.',
    isFeatured: true,
    isDemo: true,
  },
  {
    id: 'demo_act_2',
    title: '[Demostración] Jornada ambiental y clasificación de residuos',
    category: 'evento',
    date: '2026-12-03',
    time: '09:00 h',
    location: 'Patio principal y áreas verdes (Espacio editable)',
    description:
      'Actividad demostrativa orientada a fortalecer hábitos ecológicos y trabajo en equipo entre grados.',
    isFeatured: true,
    isDemo: true,
  },
  {
    id: 'demo_act_3',
    title: '[Demostración] Concurso interescolar de oratoria y debate juvenil',
    category: 'concurso',
    date: '2026-12-07',
    time: '11:15 h',
    location: 'Biblioteca / Sala de usos múltiples (Espacio editable)',
    description:
      'Ejemplo de certamen estudiantil para fomentar la expresión oral, argumentación respetuosa y liderazgo.',
    isFeatured: false,
    isDemo: true,
  },
  {
    id: 'demo_act_4',
    title: '[Demostración] Encuentro deportivo de integración estudiantil',
    category: 'deportiva',
    date: '2026-12-11',
    time: '14:30 h',
    location: 'Losa deportiva del colegio (Espacio editable)',
    description:
      'Torneo demostrativo de integración y juego limpio organizado junto a las delegaciones deportivas.',
    isFeatured: true,
    isDemo: true,
  },
  {
    id: 'demo_act_5',
    title: '[Demostración] Festival artístico y feria de talentos Fe y Alegría 32',
    category: 'cultural',
    date: '2026-12-16',
    time: '15:00 h',
    location: 'Patio central (Espacio editable)',
    description:
      'Muestra cultural demostrativa con música, danza y artes visuales elaboradas por los estudiantes.',
    isFeatured: false,
    isDemo: true,
  },
];

export const DEMO_MEMBERS: CouncilMember[] = [
  {
    id: 'demo_member_1',
    fullName: 'Nombre del Alcalde o Alcaldesa (Editable)',
    role: 'Alcalde / Alcaldesa Escolar',
    responsibilities:
      'Representar al estudiantado ante la dirección y comunidad educativa, coordinar el plan de trabajo y presidir las sesiones del Municipio Escolar.',
    photoUrl: '',
    displayOrder: 1,
    isDemo: true,
  },
  {
    id: 'demo_member_2',
    fullName: 'Nombre del Teniente Alcalde (Editable)',
    role: 'Teniente Alcalde / Alcaldesa',
    responsibilities:
      'Acompañar la gestión general, supervisar el cumplimiento de acuerdos con delegados de aula y reemplazar a la alcaldía cuando corresponda.',
    photoUrl: '',
    displayOrder: 2,
    isDemo: true,
  },
  {
    id: 'demo_member_3',
    fullName: 'Nombre del Regidor(a) (Editable)',
    role: 'Regiduría de Educación, Cultura y Deporte',
    responsibilities:
      'Promover concursos académicos, clubes de lectura, festivales artísticos y torneos deportivos de sana integración.',
    photoUrl: '',
    displayOrder: 3,
    isDemo: true,
  },
  {
    id: 'demo_member_4',
    fullName: 'Nombre del Regidor(a) (Editable)',
    role: 'Regiduría de Salud y Ambiente',
    responsibilities:
      'Impulsar campañas de cuidado ambiental, áreas verdes, higiene escolar y prevención para el bienestar estudiantil.',
    photoUrl: '',
    displayOrder: 4,
    isDemo: true,
  },
  {
    id: 'demo_member_5',
    fullName: 'Nombre del Regidor(a) (Editable)',
    role: 'Regiduría de Emprendimiento y Actividades Productivas',
    responsibilities:
      'Organizar ferias de creatividad estudiantil, talleres de innovación y proyectos solidarios sostenibles.',
    photoUrl: '',
    displayOrder: 5,
    isDemo: true,
  },
  {
    id: 'demo_member_6',
    fullName: 'Nombre del Regidor(a) (Editable)',
    role: 'Regiduría de Derechos del Niño, Niña y Adolescente',
    responsibilities:
      'Fomentar el respeto, la convivencia escolar pacífica, el diálogo formativo y la defensa de los derechos estudiantiles.',
    photoUrl: '',
    displayOrder: 6,
    isDemo: true,
  },
];

export const DEMO_PROJECTS: ProjectItem[] = [
  {
    id: 'demo_proj_1',
    title: '[Demostración] Campaña Solidaria "Manos que Acompañan"',
    category: 'solidaria',
    description:
      'Iniciativa demostrativa de recolección solidaria de útiles escolares y libros para compartir con estudiantes y familias que lo necesiten.',
    status: 'en_ejecucion',
    progress: 70,
    impactSummary: 'Ejemplo de avance: 14 aulas participantes y 3 puntos de acopio habilitados (Editable).',
    imageUrl: ASSETS.assemblyNews,
    isCampaign: true,
    isDemo: true,
  },
  {
    id: 'demo_proj_2',
    title: '[Demostración] Colegio Verde y Puntos de Reciclaje',
    category: 'ambiental',
    description:
      'Proyecto demostrativo para implementar estaciones de segregación de residuos y jornadas de biohuerto escolar.',
    status: 'en_ejecucion',
    progress: 55,
    impactSummary: 'Ejemplo de avance: 6 estaciones instaladas en patios y pasillos principales (Editable).',
    imageUrl: ASSETS.ecoCampaign,
    isCampaign: true,
    isDemo: true,
  },
  {
    id: 'demo_proj_3',
    title: '[Demostración] Semana de la Convivencia y Diálogo Escolar',
    category: 'convivencia',
    description:
      'Campaña demostrativa de prevención del acoso escolar, círculos de diálogo y acuerdos de respeto mutuo.',
    status: 'completado',
    progress: 100,
    impactSummary: 'Ejemplo de resultado: talleres ejecutados en secundaria y decálogo visible por aula (Editable).',
    imageUrl: ASSETS.culturalDebate,
    isCampaign: true,
    isDemo: true,
  },
  {
    id: 'demo_proj_4',
    title: '[Demostración] Olimpiadas de Integración Estudiantil',
    category: 'integracion',
    description:
      'Proyecto demostrativo de integración recreativa y deportiva que promueve el compañerismo entre todos los grados.',
    status: 'planificado',
    progress: 30,
    impactSummary: 'Ejemplo de avance: bases en revisión junto a delegados de educación física (Editable).',
    imageUrl: ASSETS.sportsFestival,
    isCampaign: true,
    isDemo: true,
  },
];

export const DEMO_GALLERY: GalleryPhoto[] = [
  {
    id: 'demo_gal_1',
    title: '[Demostración] Mesa de trabajo del consejo estudiantil',
    category: 'actividades',
    caption: 'Fotografía ilustrativa editable de planificación de proyectos juveniles.',
    imageUrl: ASSETS.heroLeadership,
    dateLabel: 'Noviembre 2026',
    isDemo: true,
  },
  {
    id: 'demo_gal_2',
    title: '[Demostración] Asamblea y presentación de metas',
    category: 'eventos',
    caption: 'Fotografía ilustrativa editable de diálogo abierto con delegados.',
    imageUrl: ASSETS.assemblyNews,
    dateLabel: 'Noviembre 2026',
    isDemo: true,
  },
  {
    id: 'demo_gal_3',
    title: '[Demostración] Brigada ambiental y biohuerto',
    category: 'campanas',
    caption: 'Fotografía ilustrativa editable de participación ecológica escolar.',
    imageUrl: ASSETS.ecoCampaign,
    dateLabel: 'Noviembre 2026',
    isDemo: true,
  },
  {
    id: 'demo_gal_4',
    title: '[Demostración] Festival deportivo de integración',
    category: 'concursos',
    caption: 'Fotografía ilustrativa editable de actividades deportivas interaulas.',
    imageUrl: ASSETS.sportsFestival,
    dateLabel: 'Noviembre 2026',
    isDemo: true,
  },
  {
    id: 'demo_gal_5',
    title: '[Demostración] Foro estudiantil y oratoria',
    category: 'momentos',
    caption: 'Fotografía ilustrativa editable de participación cultural en auditorio.',
    imageUrl: ASSETS.culturalDebate,
    dateLabel: 'Noviembre 2026',
    isDemo: true,
  },
];

export const DEMO_POLLS: PollItem[] = [
  {
    id: 'demo_poll_1',
    question: '[Demostración] ¿Qué actividad te gustaría priorizar para la próxima jornada estudiantil?',
    description:
      'Encuesta demostrativa para conocer las preferencias del estudiantado antes de publicar la programación oficial.',
    options: [
      'Torneo relámpago deportivo mixto',
      'Feria de ciencia, arte y emprendimiento',
      'Campaña ecológica y mejoramiento de áreas verdes',
      'Concurso de debate, lectura y música',
    ],
    isActive: true,
    resultsPublished: true,
    isDemo: true,
  },
  {
    id: 'demo_poll_2',
    question: '[Demostración] ¿Qué espacio del colegio consideras prioritario mejorar primero?',
    description:
      'Modelo de consulta rápida sobre necesidades de convivencia e infraestructura escolar.',
    options: [
      'Zonas de sombra y bancas en el patio',
      'Equipamiento deportivo y recreativo',
      'Rincón de lectura y biblioteca escolar',
      'Estaciones de reciclaje y áreas verdes',
    ],
    isActive: true,
    resultsPublished: true,
    isDemo: true,
  },
];

export const MOTIVATIONAL_MESSAGES = [
  {
    title: 'Liderazgo con servicio',
    quote:
      'Representar a nuestros compañeros significa escuchar con respeto, cumplir acuerdos con honestidad y actuar por el bien común.',
  },
  {
    title: 'Participación que transforma',
    quote:
      'Cada idea compartida en el aula o en el buzón estudiantil abre la puerta a una escuela más justa, alegre y solidaria.',
  },
  {
    title: 'Trabajo en equipo',
    quote:
      'Cuando estudiantes, delegados y docentes caminamos juntos, nuestras metas colectivas se convierten en logros reales.',
  },
];

export const STUDENT_RESOURCES = [
  {
    id: 'derechos-deberes',
    title: 'Derechos y deberes estudiantiles',
    summary: 'Marco formativo para convivir con respeto, igualdad y responsabilidad en Fe y Alegría 32.',
    items: [
      'Derecho a expresar tus opiniones y propuestas de manera respetuosa y ser escuchado.',
      'Derecho a recibir una educación integral en un ambiente seguro, inclusivo y libre de violencia.',
      'Derecho a participar en el Municipio Escolar, elegir representantes y postular iniciativas.',
      'Deber de cuidar la infraestructura, áreas verdes y materiales compartidos de la institución.',
      'Deber de tratar con empatía, honestidad y solidaridad a compañeros, docentes y personal.',
    ],
  },
  {
    id: 'buena-convivencia',
    title: 'Consejos para una buena convivencia',
    summary: 'Prácticas cotidianas para fortalecer la amistad, el diálogo y el respeto en aulas y patios.',
    items: [
      'Practica la escucha activa antes de responder durante un desacuerdo.',
      'Rechaza cualquier forma de burla, exclusión o ciberacoso y busca apoyo oportuno en tutoría o el Municipio Escolar.',
      'Respeta los turnos, horarios y acuerdos de aula construidos al inicio del año.',
      'Promueve la inclusión integrando a todos tus compañeros en trabajos grupales y juegos.',
    ],
  },
  {
    id: 'participacion',
    title: 'Guía de participación estudiantil',
    summary: 'Cómo presentar una propuesta sólida ante tu delegado de aula o el Municipio Escolar.',
    items: [
      'Identifica una necesidad concreta de tu sección o de todo el colegio.',
      'Propón una solución viable indicando qué recursos se necesitan y quiénes pueden colaborar.',
      'Registra tu idea en el Buzón de Sugerencias y guarda tu código de seguimiento.',
      'Participa en las asambleas de delegados y en las encuestas estudiantiles periódicas.',
    ],
  },
  {
    id: 'materiales-educativos',
    title: 'Materiales y recomendaciones educativas',
    summary: 'Orientaciones prácticas para mejorar tus hábitos de estudio y liderazgo juvenil.',
    items: [
      'Organiza un horario semanal equilibrando tareas académicas, descanso y actividades culturales.',
      'Forma grupos de estudio solidarios dentro de tu sección para reforzar aprendizajes.',
      'Utiliza fuentes confiables al preparar exposiciones, debates y proyectos escolares.',
      'Consulta en biblioteca y con tus tutores sobre talleres extracurriculares disponibles.',
    ],
  },
];
