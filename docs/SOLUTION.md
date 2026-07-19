# StadiumSphere AI — Solution Architecture & FIFA 2026 Problem Alignment

## Persona-to-GenAI Mapping

| Persona | Primary Need | GenAI Capability | Offline Fallback | Module |
|---------|-------------|-----------------|-------------------|--------|
| **Fan** | Match-day itinerary, gate entry guidance, concessions | `llmClient.generateFanItinerary()` — personalized timed itinerary | Heuristic gate congestion routing | `modules/fan.js`, `assistant/assistant.js` |
| **Volunteer** | SOP generation, mission dispatch, crowd control | `volunteerAI.generateVolunteerMissions()` — AI-generated missions with priority, duration, confidence | SOP template selection, scenario-based dispatch | `modules/volunteer.js`, `services/volunteerAI.js` |
| **Operations Staff** | Incident response, gate load balancing, command center | `aiEngine.generateRecommendations()` — deterministic priority recommendations | Scenario-based rule engine | `modules/operations.js`, `services/aiEngine.js` |
| **Accessibility User** | Wheelchair routes, lift status, sensory quiet rooms | `accessibilityAI.generateAccessibilityRoutes()` — wheelchair-friendly route generation | Static accessibility spot map | `modules/accessibility.js`, `services/accessibilityAI.js` |
| **Transport Coordinator** | Shuttle dispatch, parking allocation, delay prediction | `transportAI.generateTransportForecasts()` — deterministic delay & demand forecasts | Congestion-based heuristic | `modules/transport.js`, `services/transportAI.js` |
| **Venue Staff** | Security, emergency evacuation, weather monitoring | `RECOMMENDATION_ENGINE.generate('emergency')` — scenario-adaptive guidance | Keyword-based fallback | `modules/emergency.js`, `assistant/recommendations.js` |

## AI Pipeline Architecture

```
User Query / Module Trigger
        │
        ▼
  ┌─────────────────────────────────────────────────────┐
  │            AI Pipeline (services/aiEngine.js         │
  │                  + services/llmClient.js)            │
  │                                                     │
  │  1. LLM Enabled?                                    │
  │     ├── Yes → services/llmClient.js                 │
  │     │         ├── Rate limit check                  │
  │     │         ├── Cache check (CACHE_TTL_MS)        │
  │     │         ├── Fetch LLM API (OpenAI-compatible) │
  │     │         ├── Sanitize output (sanitizeLLMOutput)│
  │     │         └── Return { source: 'llm', text }    │
  │     │                                               │
  │     └── No  → services/aiEngine.js (deterministic)  │
  │               ├── buildOperationalSnapshot()        │
  │               ├── generateRecommendations()         │
  │               └── Return { source: 'heuristic', .. }│
  │                                                     │
  │  2. Domain AI Services                              │
  │     ├── services/accessibilityAI.js                 │
  │     ├── services/transportAI.js                     │
  │     └── services/volunteerAI.js                     │
  └─────────────────────────────────────────────────────┘
        │
        ▼
  ┌─────────────────────────────────────────────────────┐
  │            Output Consumption                        │
  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
  │  │ Chat     │ │ Dashboard│ │ Module   │ │ Diag-  │ │
  │  │ Widget   │ │ KPIs     │ │ Panels   │ │ nostics│ │
  │  └──────────┘ └──────────┘ └──────────┘ └────────┘ │
  └─────────────────────────────────────────────────────┘
```

## Operational Analytics Flow

```
STATE (reactive store)
  │
  ├── gates[] → congestion, status, spectators
  ├── incidents[] → type, location, time
  ├── transport[] → status, timeMin, emissions
  ├── activeScenario → 'rain' | 'power_outage' | 'crowd_surge' | ...
  └── sustainability → electricity_kwh, recycling
        │
        ▼
  buildOperationalSnapshot() → avgCongestion, highestRiskGate,
                               activeIncidentCount, transportDelayActive
        │
        ▼
  aiEngine.generateRecommendations(snapshot, state)
        │
        ▼
  RECOMMENDATION_ENGINE.generate(role)
   ├── 'dashboard' → analytics + scenario recs
   ├── 'fans' → gate choice + weather recs
   ├── 'volunteers' → dispatch + SOP recs
   ├── 'operations' → incident + gate balancing
   ├── 'transport' → shuttle + parking recs
   ├── 'accessibility' → wheelchair + quiet room
   ├── 'sustainability' → HVAC + recycling
   ├── 'emergency' → evacuation + weather
   ├── 'navigator' → path + VIP routing
   └── 'crowd' → queue + load balancing
```

## Storage & Firebase Fallback

```
STORAGE (localStorage)
  ├── Prefix: 'stadiumsphere_ai_'
  ├── Persists: language, theme, fontSize, motion
  ├── Sync: localStorage → Firebase (when enabled)
  └── Fallback: Full offline mode without Firebase

FIREBASE (optional)
  ├── Config: FIREBASE.ENABLED = false (default)
  ├── When enabled: syncs state to Firestore
  └── When disabled: mock fallback, STATE.connectionStatus = 'offline'
```

## GitHub Pages Deployment

```
1. Push repository to GitHub
2. Settings → Pages → Deploy from branch
3. Select branch (main) and root folder (/)
4. Site publishes at: https://{org}.github.io/stadiumsphere-ai/
5. To enable LLM: inject window.__LLM_KEY__ via browser console or snippet
   OR use a cloudflare worker to inject at runtime
```

## AI Decision Feed / Command Center

The AI Decision Feed provides predictive recommendations visible in the diagnostics module and command dashboard:

- **Confidence Percentages**: Each recommendation includes 0-100% confidence based on signal strength
- **Expected Impact**: Estimated operational impact percentage
- **Priority Levels**: CRITICAL → HIGH → MEDIUM → LOW
- **Reasoning**: Human-readable explanation of the AI's logic

### Example AI Output

```
Recommendation: Open Overflow Gate
  Priority: HIGH
  Confidence: 85%
  Expected Impact: 67%
  Reasoning: Primary cluster congestion at 82% — redistribute ingress.

Recommendation: Incident Response
  Priority: CRITICAL
  Confidence: 96%
  Expected Impact: 75%
  Reasoning: 1 active incident(s); prioritize life-safety and perimeter control.
```

## Security Architecture

- **No API keys in repository**: Keys injected via `window.__LLM_KEY__` at runtime
- **Output sanitization**: `sanitizeLLMOutput()` strips `<script>`, `<iframe>`, `javascript:`, event handlers, prompt injection patterns
- **Rate limiting**: Minimum 2s interval between LLM calls
- **System prompt guardrail**: LLM instructed only to answer stadium operations questions
- **HTML escaping**: `escapeHTML()` prevents XSS in all user-facing output
- **Input validation**: File type/size restrictions, null checks

## Testing Coverage

| Test File | Coverage | Tests |
|-----------|----------|-------|
| tests/aiEngine.test.mjs | Deterministic AI engine | 4 assertions |
| tests/llmClient.test.mjs | LLM fallback, sanitization, caching | 5 tests |
| tests/accessibilityAI.test.mjs | Wheelchair route generation | 3 tests |
| tests/transportAI.test.mjs | Deterministic forecasts | 3 tests |
| tests/volunteerAI.test.mjs | Mission generation | 3 tests |
| tests/functionalWorkflow.test.mjs | End-to-end workflows | 8 tests |
| tests/operationalAnalytics.test.mjs | Analytics pipeline | 3 tests |
| tests/accessibilityAndLocalization.test.mjs | Accessibility & i18n | 2 tests |
| tests/navigationAndRouting.test.mjs | Navigation & routing | 2 tests |
| tests/transportAndSustainability.test.mjs | Transport & sustainability | 2 tests |
| tests/volunteerAndEmergency.test.mjs | Volunteer & emergency | 2 tests |

**Total: 37 tests (32 automated node --test + 5 diagnostics runtime checks)**

## Version History

- **v1.0.0**: Initial release with heuristic AI
- **v1.1.0**: Added Firebase fallback, diagnostics
- **v1.2.0**: Accessibility, multilingual support
- **v1.3.0**: AI engine, transport AI, volunteer AI
- **v1.4.0** (current): LLM client, GenAI pipeline, deterministic AI, expanded tests, 85 diagnostic checks