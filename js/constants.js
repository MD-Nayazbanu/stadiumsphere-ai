/**
 * @fileoverview Application-wide constants, multi-lingual dictionaries, and simulated static metadata for FIFA World Cup 2026.
 */

export const CONSTANTS = {
  /** @type {Object<string, string>} */
  LANGUAGES: {
    en: 'English',
    es: 'Español',
    fr: 'Français',
    ar: 'العربية',
    hi: 'हिन्दी',
    pt: 'Português'
  },

  /** @type {Object<string, Object<string, string>>} */
  TRANSLATIONS: {
    en: {
      title: 'StadiumSphere AI',
      subtitle: 'Smart Stadium & Tournament Operations Platform',
      match_center: 'Dashboard',
      navigator: 'AI Navigator',
      crowd_intel: 'Crowd Intel',
      transport: 'Transport Control',
      volunteer: 'Volunteer Ops',
      accessibility: 'Accessibility',
      sustainability: 'Sustainability',
      fan_planner: 'Fan Experience',
      emergency: 'Emergency Response',
      diagnostics: 'Diagnostics',
      chat_title: 'AI Decision Assistant',
      active_scenario: 'Active Scenario',
      apply_scenario: 'Trigger Scenario',
      status_online: 'Connected',
      status_offline: 'Offline Mode',
      sync_success: 'Synced with Cloud',
      emergency_alert: 'EMERGENCY ACTION REQUIRED',
      carbon_emissions: 'Carbon footprint (CO2)',
      walking: 'Walking Path',
      metro: 'Metro Line 1',
      bus: 'Shuttle Bus B',
      taxi: 'Taxi / Rideshare',
      gates: 'Gates',
      seats: 'Seats',
      capacity: 'Capacity',
      risk_score: 'Crowd Risk Score',
      sop_title: 'Standard Operating Procedure (SOP)',
      system_health: 'System Health',
      diagnostics_run: 'Run 100-Check Audit',
      risk_low: 'Low Risk',
      risk_medium: 'Moderate Risk',
      risk_high: 'Critical Congestion'
    },
    es: {
      title: 'StadiumSphere AI',
      subtitle: 'Plataforma Inteligente de Operaciones y Estadios',
      match_center: 'Panel',
      navigator: 'Navegador IA',
      crowd_intel: 'Multitudes',
      transport: 'Transporte',
      volunteer: 'Voluntarios',
      accessibility: 'Accesibilidad',
      sustainability: 'Sostenibilidad',
      fan_planner: 'Supporter',
      emergency: 'Emergencias',
      diagnostics: 'Diagnóstico',
      chat_title: 'Asistente IA',
      active_scenario: 'Escenario Activo',
      apply_scenario: 'Activar Escenario',
      status_online: 'Conectado',
      status_offline: 'Modo Offline',
      sync_success: 'Sincronizado',
      emergency_alert: 'ACCION DE EMERGENCIA REQUERIDA',
      carbon_emissions: 'Huella de carbono (CO2)',
      walking: 'Caminando',
      metro: 'Línea 1 del Metro',
      bus: 'Autobús B',
      taxi: 'Taxi / Rideshare',
      gates: 'Puertas',
      seats: 'Asientos',
      capacity: 'Capacidad',
      risk_score: 'Riesgo de Multitudes',
      sop_title: 'Procedimiento Operativo (SOP)',
      system_health: 'Salud del Sistema',
      diagnostics_run: 'Auditoría de 100 Puntos',
      risk_low: 'Riesgo Bajo',
      risk_medium: 'Riesgo Moderado',
      risk_high: 'Congestión Crítica'
    },
    fr: {
      title: 'StadiumSphere AI',
      subtitle: 'Plateforme Intelligente d\'Opérations du Stade',
      match_center: 'Tableau',
      navigator: 'Navigateur IA',
      crowd_intel: 'Foules',
      transport: 'Transports',
      volunteer: 'Volontaires',
      accessibility: 'Accessibilité',
      sustainability: 'Durabilité',
      fan_planner: 'Supporter',
      emergency: 'Urgences',
      diagnostics: 'Diagnostics',
      chat_title: 'Assistant IA',
      active_scenario: 'Scénario Actif',
      apply_scenario: 'Déclencher Scénario',
      status_online: 'Connecté',
      status_offline: 'Hors-ligne',
      sync_success: 'Synchronisé',
      emergency_alert: 'ACTION D\'URGENCE REQUISE',
      carbon_emissions: 'Empreinte carbone (CO2)',
      walking: 'Marche',
      metro: 'Métro Ligne 1',
      bus: 'Navette B',
      taxi: 'Taxi / Covoiturage',
      gates: 'Portes',
      seats: 'Sièges',
      capacity: 'Capacité',
      risk_score: 'Risque de Foule',
      sop_title: 'Procédure (SOP)',
      system_health: 'Santé Système',
      diagnostics_run: 'Audit de 100 points',
      risk_low: 'Risque Faible',
      risk_medium: 'Risque Modéré',
      risk_high: 'Congestion Critique'
    },
    ar: {
      title: 'StadiumSphere AI',
      subtitle: 'منصة الذكاء الاصطناعي لإدارة الملاعب والبطولات',
      match_center: 'اللوحة الرئيسي',
      navigator: 'ملاحة الذكاء الاصطناعي',
      crowd_intel: 'إدارة الحشود',
      transport: 'التحكم في النقل',
      volunteer: 'شؤون المتطوعين',
      accessibility: 'سهولة الوصول',
      sustainability: 'الاستدامة',
      fan_planner: 'منطقة المشجعين',
      emergency: 'الاستجابة للطوارئ',
      diagnostics: 'نظام التشخيص',
      chat_title: 'مساعد القرار بالذكاء الاصطناعي',
      active_scenario: 'السيناريو النشط',
      apply_scenario: 'تفعيل السيناريو',
      status_online: 'متصل بالشبكة',
      status_offline: 'وضع العمل دون اتصال',
      sync_success: 'تمت المزامنة',
      emergency_alert: 'مطلوب اتخاذ إجراء طارئ',
      carbon_emissions: 'البصمة الكربونية (CO2)',
      walking: 'مشياً على الأقدام',
      metro: 'خط المترو ١',
      bus: 'حافلة النقل ب',
      taxi: 'تاكسي / مشاركة الركوب',
      gates: 'البوابات',
      seats: 'المقاعد',
      capacity: 'السعة الاستيعابية',
      risk_score: 'مؤشر خطر الازدحام',
      sop_title: 'إجراءات التشغيل القياسية (SOP)',
      system_health: 'صحة النظام',
      diagnostics_run: 'تشغيل تدقيق ١٠٠ نقطة',
      risk_low: 'خطر منخفض',
      risk_medium: 'خطر متوسط',
      risk_high: 'ازدحam حرج'
    },
    hi: {
      title: 'StadiumSphere AI',
      subtitle: 'स्मार्ट स्टेडियम और टूर्नामेंट ऑपरेशंस प्लेटफॉर्म',
      match_center: 'डैशबोर्ड',
      navigator: 'एआई नेविगेटर',
      crowd_intel: 'भीड़ नियंत्रण',
      transport: 'परिवहन नियंत्रण',
      volunteer: 'स्वयंसेवक कार्य',
      accessibility: 'सुगमता सेवाएँ',
      sustainability: 'सस्टेनेबिलिटी',
      fan_planner: 'प्रशंसक कॉर्नर',
      emergency: 'आपातकालीन प्रतिक्रिया',
      diagnostics: 'डायग्नोस्टिक्स',
      chat_title: 'एआई निर्णय सहायक',
      active_scenario: 'सक्रिय परिदृश्य',
      apply_scenario: 'परिदृश्य सक्रिय करें',
      status_online: 'ऑनलाइन कनेक्टेड',
      status_offline: 'ऑफ़लाइन मोड',
      sync_success: 'सिंक पूरा हुआ',
      emergency_alert: 'तत्काल आपातकालीन कार्रवाई आवश्यक',
      carbon_emissions: 'कार्बन पदचिह्न (CO2)',
      walking: 'पैदल मार्ग',
      metro: 'मेट्रो लाइन 1',
      bus: 'शटल बस B',
      taxi: 'टैक्सी / राइड शेयर',
      gates: 'गेट',
      seats: 'सीटें',
      capacity: 'क्षमता',
      risk_score: 'भीड़ जोखिम स्कोर',
      sop_title: 'मानक संचालन प्रक्रिया (SOP)',
      system_health: 'सिस्टम स्वास्थ्य',
      diagnostics_run: '100-जांच ऑडिट चलाएं',
      risk_low: 'कम जोखिम',
      risk_medium: 'मध्यम जोखिम',
      risk_high: 'गंभीर भीड़'
    },
    pt: {
      title: 'StadiumSphere AI',
      subtitle: 'Plataforma Inteligente de Operações e Estádios GenAI',
      match_center: 'Dashboard',
      navigator: 'Navegador IA',
      crowd_intel: 'Controle de Público',
      transport: 'Controle de Trânsito',
      volunteer: 'Voluntários',
      accessibility: 'Acessibilidade',
      sustainability: 'Sustentabilidade',
      fan_planner: 'Área do Torcedor',
      emergency: 'Emergências',
      diagnostics: 'Diagnósticos',
      chat_title: 'Assistente IA',
      active_scenario: 'Cenário Ativo',
      apply_scenario: 'Disparar Cenário',
      status_online: 'Conectado',
      status_offline: 'Modo Offline',
      sync_success: 'Sincronizado',
      emergency_alert: 'AÇÃO DE EMERGÊNCIA NECESSÁRIA',
      carbon_emissions: 'Pegada de carbono (CO2)',
      walking: 'A pé',
      metro: 'Metrô Linha 1',
      bus: 'Ônibus B',
      taxi: 'Táxi / Rideshare',
      gates: 'Portões',
      seats: 'Assentos',
      capacity: 'Capacidade',
      risk_score: 'Score de Público',
      sop_title: 'Procedimento Padrão (SOP)',
      system_health: 'Saúde do Sistema',
      diagnostics_run: 'Executar Auditoria de 100 Pontos',
      risk_low: 'Baixo Risco',
      risk_medium: 'Risco Moderado',
      risk_high: 'Congestionamento Crítico'
    }
  },

  /** @type {Array<Object>} */
  STADIUM_GATES: [
    { id: 'A', status: 'open', congestion: 0.25, name: 'Gate A - North Ingress', coords: { x: 300, y: 70 }, accessible: true, spectators: 18245 },
    { id: 'B', status: 'open', congestion: 0.45, name: 'Gate B - East Concourse', coords: { x: 530, y: 200 }, accessible: true, spectators: 22430 },
    { id: 'C', status: 'open', congestion: 0.85, name: 'Gate C - South Ingress', coords: { x: 300, y: 330 }, accessible: false, spectators: 26800 },
    { id: 'D', status: 'open', congestion: 0.15, name: 'Gate D - West Access', coords: { x: 70, y: 200 }, accessible: true, spectators: 12150 },
    { id: 'E', status: 'open', congestion: 0.30, name: 'Gate E - VIP & Media', coords: { x: 450, y: 70 }, accessible: true, spectators: 3420 }
  ],

  /** @type {Array<Object>} */
  SEAT_SECTORS: [
    { id: 'N', name: 'North Stand', startGate: 'A', capacity: 18000, occupancy: 12400 },
    { id: 'E', name: 'East Stand', startGate: 'B', capacity: 22000, occupancy: 18500 },
    { id: 'S', name: 'South Stand', startGate: 'C', capacity: 20000, occupancy: 19800 },
    { id: 'W', name: 'West Stand', startGate: 'D', capacity: 15000, occupancy: 8700 }
  ],

  /** @type {Array<Object>} */
  TRANSPORT_OPTIONS: [
    { type: 'metro', name: 'Metro Line 1 (Stadium Central)', timeMin: 12, costUsd: 2.50, emissionsKg: 0.12, status: 'normal' },
    { type: 'bus', name: 'Shuttle Bus B (Downtown Link)', timeMin: 22, costUsd: 1.00, emissionsKg: 0.35, status: 'normal' },
    { type: 'taxi', name: 'Official Rideshare Zone E', timeMin: 18, costUsd: 18.00, emissionsKg: 1.80, status: 'normal' },
    { type: 'walking', name: 'Green Path Pedestrian Route', timeMin: 35, costUsd: 0.00, emissionsKg: 0.00, status: 'normal' }
  ],

  /** @type {Array<Object>} */
  ACCESSIBILITY_SPOTS: [
    { type: 'elevator', name: 'North Lift Tower', coords: { x: 270, y: 90 } },
    { type: 'toilet', name: 'Accessible Restroom Section E', coords: { x: 450, y: 210 } },
    { type: 'quiet', name: 'Quiet sensory room Sector W', coords: { x: 120, y: 220 } },
    { type: 'medical', name: 'First Aid Station Gate A', coords: { x: 320, y: 90 } }
  ],

  /** @type {Object} */
  SUSTAINABILITY_KPI: {
    electricity_kwh: 84300,
    electricity_saved_pct: 18.4,
    water_liters: 124000,
    water_saved_pct: 22.1,
    plastic_bottles_recycled: 62450,
    food_waste_kg: 340,
    carbon_offset_kg: 8400
  },

  /** @type {Object} */
  MOCK_MATCH: {
    home: 'USA',
    away: 'England',
    date: 'July 18, 2026',
    time: '20:00 EST',
    venue: 'MetLife Stadium, East Rutherford',
    attendance: 78400,
    status: 'Upcoming'
  },

  /** @type {Object<string, Object>} */
  SOP_TEMPLATES: {
    lost_child: {
      title: 'Lost Child Protocol (SOP-011)',
      priority: 'HIGH',
      steps: [
        '1. Secure the immediate area and obtain physical description (age, clothing, name).',
        '2. Report details to Operations Command Center and Area Supervisor.',
        '3. Broadcast description securely to all stewards in the matching sector.',
        '4. Station a volunteer at nearby gates (A-E) to monitor exits.',
        '5. Accompany parent to the Information Center at Gate A. Do NOT make public announcements immediately.'
      ]
    },
    medical_emergency: {
      title: 'Medical Emergency Protocol (SOP-024)',
      priority: 'CRITICAL',
      steps: [
        '1. Stay calm. Check scene safety, approach the individual.',
        '2. Signal nearest Red Cross volunteer or deploy First-aid staff immediately.',
        '3. Contact Command Center with quadrant details (e.g. Sector N, Row 12, Seat 15).',
        '4. Clear space around patient to allow medical access and maintain privacy.',
        '5. Guide the stretcher team along the designated mobility/accessible route.'
      ]
    },
    power_failure: {
      title: 'Partial Power Failure Protocol (SOP-044)',
      priority: 'CRITICAL',
      steps: [
        '1. Keep crowd calm. Direct fans to stay in their seats.',
        '2. Check emergency generator triggers. Direct volunteers to exit gates.',
        '3. Turn on backup torches/lanterns. Activate secondary emergency routing maps.',
        '4. Deploy additional security elements to dark areas or tunnels.'
      ]
    },
    crowd_surge: {
      title: 'Crowd Surge at Gates Protocol (SOP-072)',
      priority: 'HIGH',
      steps: [
        '1. Immediately slow down entry turnstiles to throttle incoming flow.',
        '2. Deploy barrier controls (zebra queues) to split crowds.',
        '3. Instruct volunteers to redirect arrivals to adjacent lower-congestion gates.',
        '4. Play audio broadcasts asking fans to step back and proceed transitionally.'
      ]
    },
    fire: {
      title: 'Fire/Smoke Incident Protocol (SOP-099)',
      priority: 'CRITICAL',
      steps: [
        '1. Locate the nearest fire extinguisher for minor containment if safe.',
        '2. Trigger manual fire alarms. Inform Command Center.',
        '3. Open all emergency evacuation gates immediately.',
        '4. Direct crowds away from smoke in an orderly, brisk-walk manner.',
        '5. Give priority to wheelchair-users via accessible lifts and ramps.'
      ]
    },
    security_incident: {
      title: 'Security Incident / Altercation Protocol (SOP-031)',
      priority: 'HIGH',
      steps: [
        '1. Do NOT physically intervene alone. Maintain safe distance.',
        '2. Summon Stadium Security using the radio or rapid emergency link.',
        '3. Keep surrounding fans clear of the incident zone.',
        '4. Record brief timestamps, descriptions, and witness details for reporting.'
      ]
    },
    suspicious_activity: {
      title: 'Suspicious Package Protocol (SOP-053)',
      priority: 'HIGH',
      steps: [
        '1. Under no circumstances touch or move any unattended bags/packages.',
        '2. Establish a 20-meter safety boundary buffer.',
        '3. Alert Operations Command Center (mention exact gate, seat, or toilet ID).',
        '4. Stand by to direct crowd flow if sector evacuations are initialized.'
      ]
    }
  },

  /** @type {Array<Object>} */
  OPERATIONS_WORKFLOWS: [
    { title: 'AI Volunteer Dispatch', detail: 'Roster density adjusted at Gate A and Gate C.', priority: 'HIGH' },
    { title: 'Lost & Found Assistant', detail: 'Mobile scanning of RFID-tagged guest items.', priority: 'MEDIUM' },
    { title: 'VIP Route Planner', detail: 'Dedicated ingress lanes active on Gate E.', priority: 'HIGH' },
    { title: 'Weather Response Center', detail: 'Adjusting structural drainage and roof status.', priority: 'MEDIUM' }
  ],

  /** @type {Object} */
  WEATHER_FORECAST: {
    summary: 'High humidity with potential storm cells',
    tempC: 24,
    humidity: 71,
    windKph: 28,
    rainProbability: 0.32
  },

  /** @type {Object} */
  STAFFING_SUMMARY: {
    volunteersAvailable: 42,
    volunteersAssigned: 118,
    medicalTeamsActive: 7,
    securityTeamsActive: 11
  },

  /** @type {Array<string>} */
  AI_COMMAND_INSIGHTS: [
    'AI predicts Gate C will exceed safe density within 14 minutes.',
    'Recommend redirecting spectators toward Gate D to minimize bottleneck wait times.',
    'Heavy rain expected after 8:15 PM; increase metro shuttle frequency by 20%.',
    'Deploy 4 additional volunteers to the West stand concourse entrance.',
    'Restroom N-1 at 85% capacity. Redirect fans to North Concourse block N-3.'
  ],

  /** @type {Array<Object>} */
  MATCH_TIMELINE: [
    { time: '17:00', title: 'Stadium Gates Open for Public Ingress', badgeText: 'Ingress Started', badgeClass: 'online' },
    { time: '18:30', title: 'Team Warm-ups & Pitch Inspection', badgeText: 'On Schedule', badgeClass: 'success' },
    { time: '19:40', title: 'Opening Flag Ceremony & Anthems', badgeText: 'Ceremonial', badgeClass: 'online' },
    { time: '20:00', title: 'Match Kickoff: USA vs England', badgeText: 'LIVE MATCH', badgeClass: 'emergency' },
    { time: '20:45', title: 'Halftime Show & Concession Peak', badgeText: 'High Demand', badgeClass: 'warning' },
    { time: '21:00', title: 'Second Half Starts', badgeText: 'Second Half', badgeClass: 'emergency' },
    { time: '21:50', title: 'Final Whistle & Egress Operations', badgeText: 'Egress Phase', badgeClass: 'warning' }
  ],

  /** @type {Array<Object>} */
  LOST_FOUND_ITEMS: [
    { id: 'LF-302', item: 'RFID Fan Pass Wallet', lostLoc: 'Sector E - Row 21', status: 'Claimed', volunteerId: 'VOL-421' },
    { id: 'LF-303', item: 'iPhone 15 Pro Max', lostLoc: 'Stand N - Concourse Kiosk', status: 'Located', volunteerId: 'VOL-084' },
    { id: 'LF-304', item: 'England Supporter Scarf', lostLoc: 'Gate C Turnstiles', status: 'Pending', volunteerId: 'VOL-117' }
  ],

  /** @type {Array<Object>} */
  CONCESSION_WAIT_TIMES: [
    { name: 'Stand N-12 (North)', queueLength: 32, avgWaitMin: 14, items: 'Burgers, Sodas', risk: 'Medium' },
    { name: 'Stand E-4 (East)', queueLength: 48, avgWaitMin: 22, items: 'Tacos, Nachos', risk: 'High' },
    { name: 'Stand W-8 (West)', queueLength: 12, avgWaitMin: 5, items: 'Hot Dogs, Beer', risk: 'Low' },
    { name: 'Stand S-2 (South)', queueLength: 54, avgWaitMin: 26, items: 'Pizza, Soft Drinks', risk: 'High' },
    { name: 'VIP Lounge (Club)', queueLength: 4, avgWaitMin: 2, items: 'Premium Selection', risk: 'Low' }
  ],

  /** @type {Array<Object>} */
  RESTROOM_OCCUPANCIES: [
    { id: 'WC-N1', location: 'North Concourse 1', gender: 'All-Gender', capacity: 15, currentOccupants: 12, loadPct: 80, status: 'warning' },
    { id: 'WC-E2', location: 'East Concourse 2', gender: 'Female', capacity: 20, currentOccupants: 19, loadPct: 95, status: 'emergency' },
    { id: 'WC-S1', location: 'South Concourse 1', gender: 'Male', capacity: 20, currentOccupants: 16, loadPct: 80, status: 'warning' },
    { id: 'WC-W3', location: 'West Concourse 3', gender: 'All-Gender', capacity: 15, currentOccupants: 3, loadPct: 20, status: 'success' }
  ],

  /** @type {Array<Object>} */
  PARKING_DECK_STATUS: [
    { lot: 'Deck A (North)', capacity: 4500, occupied: 4320, loadPct: 96, waitTimeMin: 18, status: 'emergency' },
    { lot: 'Deck B (East)', capacity: 5000, occupied: 4100, loadPct: 82, waitTimeMin: 11, status: 'warning' },
    { lot: 'Deck C (South)', capacity: 3500, occupied: 1200, loadPct: 34, waitTimeMin: 2, status: 'success' },
    { lot: 'Deck D (West)', capacity: 4000, occupied: 3600, loadPct: 90, waitTimeMin: 14, status: 'emergency' }
  ]
};

export default CONSTANTS;
