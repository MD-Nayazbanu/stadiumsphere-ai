/**
 * @fileoverview Application-wide constants, multi-lingual dictionaries, and simulated static metadata.
 */

export const CONSTANTS = {
  LANGUAGES: {
    en: 'English',
    es: 'Español',
    fr: 'Français',
    ar: 'العربية',
    hi: 'हिन्दी',
    pt: 'Português'
  },

  // Localization Dictionary
  TRANSLATIONS: {
    en: {
      title: 'StadiumSphere AI',
      subtitle: 'Smart Stadium & Tournament Operations Platform',
      match_center: 'Match Center',
      crowd_intel: 'Crowd Intelligence',
      command_center: 'Command Center',
      navigator: 'AI Navigator',
      accessibility: 'Accessibility Companion',
      volunteer: 'Volunteer Assistant',
      transport: 'Transport Planner',
      sustainability: 'Sustainability',
      emergency: 'Emergency Decision Center',
      diagnostics: 'Diagnostics & Health',
      fan_planner: 'Fan Itinerary',
      chat_title: 'AI Decision Assistant',
      active_scenario: 'Active Scenario',
      apply_scenario: 'Trigger Scenario',
      status_online: 'Connected',
      status_offline: 'Offline Mode',
      sync_success: 'Synced with Cloud',
      emergency_alert: 'EMERGENCY ACTION REQUIRED',
      carbon_emissions: 'Carbon footprint (CO2)',
      walking: 'Walking',
      metro: 'Metro Line 1',
      bus: 'Shuttle Bus B',
      taxi: 'Taxi / Rideshare',
      gates: 'Gates',
      seats: 'Seats',
      capacity: 'Capacity',
      risk_score: 'Crowd Risk Score',
      sop_title: 'Standard Operating Procedure (SOP)',
      system_health: 'System Health',
      diagnostics_run: 'Run 40-Check Audit',
      risk_low: 'Low Risk',
      risk_medium: 'Moderate Risk',
      risk_high: 'Critical Congestion'
    },
    es: {
      title: 'StadiumSphere AI',
      subtitle: 'Plataforma Inteligente de Operaciones y Estadios',
      match_center: 'Centro de Partido',
      crowd_intel: 'Inteligencia de Multitudes',
      command_center: 'Centro de Comando',
      navigator: 'Navegador IA',
      accessibility: 'Compañero de Accesibilidad',
      volunteer: 'Asistente de Voluntarios',
      transport: 'Planificador de Transporte',
      sustainability: 'Sostenibilidad',
      emergency: 'Centro de Decisiones de Emergencia',
      diagnostics: 'Diagnóstico y Salud',
      fan_planner: 'Itinerario del Fan',
      chat_title: 'Asistente de Decisiones IA',
      active_scenario: 'Escenario Activo',
      apply_scenario: 'Activar Escenario',
      status_online: 'Conectado',
      status_offline: 'Modo Offline',
      sync_success: 'Sincronizado con la Nube',
      emergency_alert: 'ACCION DE EMERGENCIA REQUERIDA',
      carbon_emissions: 'Huella de carbono (CO2)',
      walking: 'Caminando',
      metro: 'Línea 1 del Metro',
      bus: 'Autobús Lanzadera B',
      taxi: 'Taxi / Auto compartido',
      gates: 'Puertas',
      seats: 'Asientos',
      capacity: 'Capacidad',
      risk_score: 'Puntuación de Riesgo',
      sop_title: 'Procedimiento Operativo Estándar (SOP)',
      system_health: 'Salud del Sistema',
      diagnostics_run: 'Ejecutar Auditoría de 40 Puntos',
      risk_low: 'Riesgo Bajo',
      risk_medium: 'Riesgo Moderado',
      risk_high: 'Congestión Crítica'
    },
    fr: {
      title: 'StadiumSphere AI',
      subtitle: 'Plateforme Intelligente d\'Opérations du Stade',
      match_center: 'Centre de Match',
      crowd_intel: 'Intelligence de Foule',
      command_center: 'Centre de Commandement',
      navigator: 'Navigateur IA',
      accessibility: 'Compagnon d\'Accessibilité',
      volunteer: 'Assistant Volontaire',
      transport: 'Planificateur de Transport',
      sustainability: 'Durabilité',
      emergency: 'Centre de Décision d\'Urgence',
      diagnostics: 'Diagnostics et Santé',
      fan_planner: 'Itinéraire du Supporter',
      chat_title: 'Assistant Décisionnel IA',
      active_scenario: 'Scénario Actif',
      apply_scenario: 'Déclencher le Scénario',
      status_online: 'Connecté',
      status_offline: 'Mode Hors-ligne',
      sync_success: 'Synchronisé avec Cloud',
      emergency_alert: 'ACTION D\'URGENCE REQUISE',
      carbon_emissions: 'Empreinte carbone (CO2)',
      walking: 'Marche',
      metro: 'Métro Ligne 1',
      bus: 'Navette B',
      taxi: 'Taxi / Covoiturage',
      gates: 'Portes',
      seats: 'Sièges',
      capacity: 'Capacité',
      risk_score: 'Score de Risque de Foule',
      sop_title: 'Procédure Opérationnelle Normalisée (SOP)',
      system_health: 'Santé Système',
      diagnostics_run: 'Exécuter l\'audit de 40 points',
      risk_low: 'Risque Faible',
      risk_medium: 'Risque Modéré',
      risk_high: 'Congestion Critique'
    },
    ar: {
      title: 'StadiumSphere AI',
      subtitle: 'منصة الذكاء الاصطناعي لإدارة الملاعب والبطولات',
      match_center: 'مركز المباراة',
      crowd_intel: 'ذكاء الحشود',
      command_center: 'مركز العمليات',
      navigator: 'ملاحة الذكاء الاصطناعي',
      accessibility: 'مساعد ذوي الاحتياجات',
      volunteer: 'مساعد المتطوعين',
      transport: 'مخطط النقل',
      sustainability: 'الاستدامة',
      emergency: 'مركز قرارات الطوارئ',
      diagnostics: 'التشخيص والصحة',
      fan_planner: 'مسار المشجع',
      chat_title: 'مساعد اتخاذ القرار بالذكاء الاصطناعي',
      active_scenario: 'السيناريو النشط',
      apply_scenario: 'تفعيل السيناريو',
      status_online: 'متصل بالشبكة',
      status_offline: 'وضع العمل دون اتصال',
      sync_success: 'تمت المزامنة السحابية',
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
      diagnostics_run: 'تشغيل تدقيق ٤٠ نقطة',
      risk_low: 'خطر منخفض',
      risk_medium: 'خطر متوسط',
      risk_high: 'ازدحام حرج'
    },
    hi: {
      title: 'StadiumSphere AI',
      subtitle: 'स्मार्ट स्टेडियम और टूर्नामेंट ऑपरेशंस प्लेटफॉर्म',
      match_center: 'मैच सेंटर',
      crowd_intel: 'भीड़ खुफिया',
      command_center: 'कमांड सेंटर',
      navigator: 'एआई नेविगेटर',
      accessibility: 'सुगमता साथी',
      volunteer: 'स्वयंसेवक सहायक',
      transport: 'परिवहन योजनाकार',
      sustainability: 'सस्टेनेबिलिटी',
      emergency: 'आपातकालीन निर्णय केंद्र',
      diagnostics: 'सिस्टम डायग्नोस्टिक्स',
      fan_planner: 'प्रशंसक यात्रा कार्यक्रम',
      chat_title: 'एआई निर्णय सहायक',
      active_scenario: 'सक्रिय परिदृश्य',
      apply_scenario: 'परिदृश्य सक्रिय करें',
      status_online: 'ऑनलाइन कनेक्टेड',
      status_offline: 'ऑफ़लाइन मोड',
      sync_success: 'क्लाउड सिंक पूरा हुआ',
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
      diagnostics_run: '40-जांच ऑडिट चलाएं',
      risk_low: 'कम जोखिम',
      risk_medium: 'मध्यम जोखिम',
      risk_high: 'गंभीर भीड़'
    },
    pt: {
      title: 'StadiumSphere AI',
      subtitle: 'Plataforma Inteligente de Operações e Estádios GenAI',
      match_center: 'Central da Partida',
      crowd_intel: 'Inteligência de Público',
      command_center: 'Centro de Operações',
      navigator: 'Navegador IA',
      accessibility: 'Assistente de Acessibilidade',
      volunteer: 'Ajudante Voluntário',
      transport: 'Planejador de Transporte',
      sustainability: 'Sustentabilidade',
      emergency: 'Centro de Emergências',
      diagnostics: 'Diagnósticos e Saúde',
      fan_planner: 'Itinerário do Torcedor',
      chat_title: 'Assistente de Decisão IA',
      active_scenario: 'Cenário Ativo',
      apply_scenario: 'Disparar Cenário',
      status_online: 'Conectado',
      status_offline: 'Modo Offline',
      sync_success: 'Sincronizado com a Nuvem',
      emergency_alert: 'AÇÃO DE EMERGÊNCIA NECESSÁRIA',
      carbon_emissions: 'Pegada de carbono (CO2)',
      walking: 'A pé',
      metro: 'Metrô Linha 1',
      bus: 'Ônibus Circular B',
      taxi: 'Táxi / Rideshare',
      gates: 'Portões',
      seats: 'Assentos',
      capacity: 'Capacidade',
      risk_score: 'Score de Risco de Público',
      sop_title: 'Procedimento Operacional Padrão (SOP)',
      system_health: 'Saúde do Sistema',
      diagnostics_run: 'Executar Auditoria de 40 Pontos',
      risk_low: 'Baixo Risco',
      risk_medium: 'Risco Moderado',
      risk_high: 'Congestionamento Crítico'
    }
  },

  // Static Data lists
  STADIUM_GATES: [
    { id: 'A', status: 'open', congestion: 0.25, name: 'Gate A - North Access', coords: { x: 300, y: 70 }, accessible: true },
    { id: 'B', status: 'open', congestion: 0.45, name: 'Gate B - East Access', coords: { x: 530, y: 220 }, accessible: true },
    { id: 'C', status: 'open', congestion: 0.85, name: 'Gate C - South Access', coords: { x: 300, y: 370 }, accessible: false },
    { id: 'D', status: 'open', congestion: 0.15, name: 'Gate D - West Access', coords: { x: 70, y: 220 }, accessible: true }
  ],

  SEAT_SECTORS: [
    { id: 'N', name: 'North Stand', startGate: 'A', capacity: 18000, occupancy: 12400 },
    { id: 'E', name: 'East Stand', startGate: 'B', capacity: 22000, occupancy: 18500 },
    { id: 'S', name: 'South Stand', startGate: 'C', capacity: 20000, occupancy: 19800 },
    { id: 'W', name: 'West Stand', startGate: 'D', capacity: 15000, occupancy: 8700 }
  ],

  TRANSPORT_OPTIONS: [
    { type: 'metro', name: 'Metro Line 1 (Stadium Central)', timeMin: 12, costUsd: 2.50, emissionsKg: 0.12, status: 'normal' },
    { type: 'bus', name: 'Shuttle Bus B (Downtown Link)', timeMin: 22, costUsd: 1.00, emissionsKg: 0.35, status: 'normal' },
    { type: 'taxi', name: 'Official Rideshare Zone E', timeMin: 18, costUsd: 18.00, emissionsKg: 1.80, status: 'normal' },
    { type: 'walking', name: 'Green Path Pedestrian Route', timeMin: 35, costUsd: 0.00, emissionsKg: 0.00, status: 'normal' }
  ],

  ACCESSIBILITY_SPOTS: [
    { type: 'elevator', name: 'North Lift Tower', coords: { x: 270, y: 90 } },
    { type: 'toilet', name: 'Accessible Restroom Section E', coords: { x: 450, y: 210 } },
    { type: 'quiet', name: 'Quiet sensory room Sector W', coords: { x: 120, y: 220 } },
    { type: 'medical', name: 'First Aid Station Gate A', coords: { x: 320, y: 90 } }
  ],

  SUSTAINABILITY_KPI: {
    electricity_kwh: 84300,
    electricity_saved_pct: 18.4,
    water_liters: 124000,
    water_saved_pct: 22.1,
    plastic_bottles_recycled: 62450,
    food_waste_kg: 340,
    carbon_offset_kg: 8400
  },

  MOCK_MATCH: {
    home: 'USA',
    away: 'England',
    date: 'July 18, 2026',
    time: '20:00 EST',
    venue: 'MetLife Stadium, East Rutherford',
    attendance: 78400,
    status: 'Upcoming'
  },

  SOP_TEMPLATES: {
    lost_child: {
      title: 'Lost Child (SOP-011)',
      priority: 'HIGH',
      steps: [
        '1. Secure the immediate area and obtain description (age, clothing, name).',
        '2. Report details to Operations Command Center and Area Supervisor.',
        '3. Broadcast description secretly to all stewards in the matching sector.',
        '4. Station a volunteer at nearby gates (A-D) to monitor exits.',
        '5. Accompany parent to the Information Center at Gate A. Do NOT make public announcements immediately unless directed.'
      ]
    },
    medical_emergency: {
      title: 'Medical Emergency (SOP-024)',
      priority: 'CRITICAL',
      steps: [
        '1. Stay calm. Check scene safety, approach the individual.',
        '2. Signal nearest Red Cross volunteer or deploy First-aid staff immediately.',
        '3. Contact Command Center with exact quadrant details (e.g. Sector N, Row 14, Seat 22).',
        '4. Clear space around patient to allow medical access and maintain privacy.',
        '5. Guide the stretcher team along the designated mobility/accessible route.'
      ]
    },
    power_failure: {
      title: 'Partial Power Failure (SOP-044)',
      priority: 'CRITICAL',
      steps: [
        '1. Keep crowd calm. Direct fans to stay in their seats.',
        '2. Check emergency generator triggers. Direct volunteers to exit gates.',
        '3. Turn on backup torches/lanterns. Activate secondary emergency routing maps.',
        '4. Deploy additional security elements to dark areas or tunnels.'
      ]
    },
    crowd_surge: {
      title: 'Crowd Surge at Gates (SOP-072)',
      priority: 'HIGH',
      steps: [
        '1. Immediately slow down entry turnstiles to throttle incoming flow.',
        '2. Deploy barrier controls (zebra queues) to split crowds.',
        '3. Instruct volunteers to redirect arrivals to adjacent lower-congestion gates.',
        '4. Play audio broadcasts asking fans to step back and proceed patiently.'
      ]
    },
    fire: {
      title: 'Fire/Smoke Incident (SOP-099)',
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
      title: 'Security Incident / Altercation (SOP-031)',
      priority: 'HIGH',
      steps: [
        '1. Do NOT physically intervene alone. Maintain safe distance.',
        '2. Summon Stadium Security using the radio or rapid emergency link.',
        '3. Keep surrounding fans clear of the incident zone.',
        '4. Record brief timestamps, descriptions, and witness details for reporting.'
      ]
    },
    suspicious_activity: {
      title: 'Suspicious Package or Activity (SOP-053)',
      priority: 'HIGH',
      steps: [
        '1. Under no circumstances touch or move any unattended bags/packages.',
        '2. Establish a 20-meter safety boundary buffer.',
        '3. Alert Operations Command Center (mention exact gate, seat, or toilet ID).',
        '4. Stand by to direct crowd flow if sector evacuations are initialized.'
      ]
    }
  }
};
