# StadiumSphere AI
### GenAI-Powered Smart Stadium & Tournament Operations Platform
**Designed for FIFA World Cup 2026**

---

## 1. Executive Overview
StadiumSphere AI is a production-style tournament operations console for FIFA World Cup 2026. The experience combines a premium command dashboard, AI-guided operational recommendations, multilingual support, accessibility tooling, and live scenario simulation into a single client-side application for fans, organizers, volunteers, security teams, emergency staff, transport coordinators, and venue operators.

The platform remains GitHub Pages compatible while presenting the feel of an enterprise-grade operations center. It features a real Generative AI (LLM) client with offline deterministic fallback, ensuring 100% uptime even without API access.

---

## 2. Architecture

```mermaid
graph TD
    A[index.html] --> B[app.js bootstrap]
    B --> C[js/router.js]
    B --> D[js/state.js]
    D --> E[services/storage.js]
    D --> F[services/firebase.js]
    D --> G[services/analytics.js]
    D -.-> H[modules/*]
    H --> I[Dashboard]
    H --> J[AI Navigator]
    H --> K[Crowd Intelligence]
    H --> L[Operations & Emergency]
    H --> M[Volunteer SOPs]
    H --> N[Accessibility]
    H --> O[Transport & Sustainability]
    C --> H
    D --> P[assistant/decisionEngine.js]
    P --> Q[assistant/recommendations.js]
    Q --> R[assistant/assistant.js]
    Q --> S[services/aiEngine.js]
    S --> T[services/llmClient.js]
    T --> U[LLM API (OpenAI/Gemini)]
    S --> V[services/accessibilityAI.js]
    S --> W[services/transportAI.js]
    S --> X[services/volunteerAI.js]
```

### AI Pipeline

```
User Query → assistant/assistant.js
  ├── LLM Enabled? → services/llmClient.js → OpenAI/Gemini API
  │                    ├── Rate limit check
  │                    ├── Cache check (CACHE_TTL_MS)
  │                    ├── Fetch LLM API
  │                    ├── sanitizeLLMOutput()
  │                    └── Return GenAI response
  └── LLM Disabled → services/aiEngine.js (deterministic)
                      ├── buildOperationalSnapshot()
                      ├── generateRecommendations()
                      └── Return heuristic response
```

---

## 3. Solution Alignment to the Challenge

| Platform Module | FIFA World Cup Alignment | Operational Intelligence |
| :--- | :--- | :--- |
| Dashboard | Tournament command surface | AI-generated tactical summaries and live scenario framing |
| AI Navigator | Ingress routing and crowd flow | Dynamic detours for congested or closed gates |
| Crowd Intelligence | Queue prediction and density risk | Heatmap visuals, wait-time forecasting, and redirection guidance |
| Operations Command Center | Staff, security, and incident dispatch | Active incident monitoring and workflow prioritization |
| Volunteer Hub | Resource deployment | SOP-driven action cards and AI mission dispatch |
| Accessibility Companion | Inclusive fan and staff experience | Contrast control, font scaling, audio guidance, and AI wheelchair routing |
| Transport & Sustainability | Transit planning and carbon efficiency | Shuttle optimization, emissions tracking, and AI transport forecasts |
| Emergency Module | Medical, safety, and evacuation support | Rapid dispatch guidance and route management |
| Multilingual Engine | Global fan experience | Live DOM translation across 6 languages |
| Diagnostics Test Center | Platform integrity | 85 automated runtime validations with pass/fail reporting |

---

## 4. Features
- Enterprise-inspired dashboard cards, KPIs, professional badges, and operational chips
- **Real GenAI client** with OpenAI-compatible API support and offline deterministic fallback
- Contextual AI recommendations for operations, volunteers, transport, accessibility, crowd flow, and sustainability
- AI-generated fan match-day itineraries, volunteer missions, transport forecasts, and accessibility routes
- Realistic scenario simulation for metro delay, gate closure, heavy rain, power outage, crowd surge, and medical emergencies
- Multilingual support for English, Spanish, French, Arabic, Hindi, and Portuguese
- Accessibility enhancements including contrast themes, font scaling, reduced motion, and assistive guidance
- Local storage persistence with Firebase fallback integration
- Diagnostics center with **85 automated checks** for configuration, routing, storage, AI logic, accessibility, and UI rendering
- Shared operational analytics layer for queue prediction and command-center intelligence
- Response caching, rate limiting, and output sanitization for LLM calls
- System prompt guardrails preventing off-topic or unsafe AI responses

---

## 5. Folder Structure
```
/
├── index.html
├── README.md
├── app.js
├── package.json
├── .env.example
├── docs/
│   └── SOLUTION.md
├── css/
│   ├── style.css
│   ├── themes.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── config.js
│   ├── constants.js
│   ├── utils.js
│   ├── router.js
│   ├── state.js
│   ├── components.js
│   └── operationalAnalytics.js
├── services/
│   ├── aiEngine.js          # Centralized deterministic AI engine
│   ├── llmClient.js         # Generative AI client with fallback
│   ├── accessibilityAI.js   # Wheelchair route generation
│   ├── transportAI.js       # Transport forecast generation
│   ├── volunteerAI.js       # Volunteer mission generation
│   ├── firebase.js
│   ├── storage.js
│   └── analytics.js
├── modules/
│   ├── dashboard.js
│   ├── navigator.js
│   ├── crowd.js
│   ├── transport.js
│   ├── accessibility.js
│   ├── volunteer.js
│   ├── operations.js
│   ├── emergency.js
│   ├── sustainability.js
│   ├── fan.js
│   ├── multilingual.js
│   ├── notifications.js
│   └── diagnostics.js
├── assistant/
│   ├── assistant.js          # Conversational AI assistant
│   ├── recommendations.js    # Role-based recommendation facade
│   └── decisionEngine.js     # Scenario simulation engine
└── tests/
    ├── aiEngine.test.mjs
    ├── llmClient.test.mjs
    ├── accessibilityAI.test.mjs
    ├── transportAI.test.mjs
    ├── volunteerAI.test.mjs
    ├── functionalWorkflow.test.mjs
    ├── operationalAnalytics.test.mjs
    ├── accessibilityAndLocalization.test.mjs
    ├── navigationAndRouting.test.mjs
    ├── transportAndSustainability.test.mjs
    └── volunteerAndEmergency.test.mjs
```

---

## 6. Security, Accessibility, and Reliability

### Security
- HTML content is sanitized through centralized escaping helpers (`escapeHTML`).
- LLM output is sanitized via `sanitizeLLMOutput()` — strips script/iframe tags, javascript: URIs, event handlers, and prompt injection patterns.
- File validation enforces size and MIME constraints before simulated uploads proceed.
- Sensitive configuration remains centralized and safe for static hosting.
- **No API keys in repository** — keys injected at runtime via `window.__LLM_KEY__`.
- Rate limiting (2s minimum interval) prevents abuse of LLM API calls.
- System prompt guardrail restricts AI to stadium operations topics only.

### Accessibility
- Skip-link navigation and screen-reader-friendly structure are included.
- Contrast themes, large-text modes, and reduced-motion settings are available.
- Interactive controls maintain accessible labels and focus-friendly behavior.
- Chat widget includes `aria-busy`, `aria-live="polite"`, and `#screen-reader-announcer` for AI responses.
- Keyboard support: Escape closes chat, Enter/Space opens launcher, proper focus management.

### Testing & Diagnostics
- **32 automated tests** via `node --test tests/*.test.mjs` covering AI engine, LLM client, accessibility AI, transport AI, volunteer AI, functional workflows, operational analytics, navigation, transport, and volunteer modules.
- The diagnostics center runs **85 automated checks** across configuration, routing, state, services, AI logic, accessibility, scenarios, and UI containers.
- Each test reports PASS/FAIL and summary counts for rapid validation.

---

## 7. Deployment

### GitHub Pages
1. Commit the workspace files to the repository.
2. Open the repository settings and navigate to Pages.
3. Set the deployment source to the branch used by the repo.
4. Publish the site and access it through the provided GitHub Pages URL.
5. To enable LLM: inject `window.__LLM_KEY__ = 'your-key'` via browser console or a Cloudflare Worker snippet.

### Firebase
If a real Firebase project is available, enable the Firestore integration by updating the configuration in the config module. When unavailable, the app falls back gracefully to local storage and simulated services.

### Running Tests
```bash
node --test tests/*.test.mjs
```

---

## 8. Performance and Future Scope
- The app remains lightweight and fully client-side, making it fast to host and run.
- LLM responses are cached in-memory with configurable TTL (default 60s) to reduce API calls.
- Deterministic offline fallback ensures 100% functionality without API access.
- Future enhancements can include real-time telemetry feeds, official weather APIs, live geospatial routing, and deeper volunteer and operations integrations.

---

## 9. Persona-to-GenAI Mapping

See [docs/SOLUTION.md](docs/SOLUTION.md) for a detailed persona-to-GenAI mapping table, AI pipeline architecture diagram, operational analytics flow, storage/Firebase fallback strategy, GitHub Pages deployment guide, AI Decision Feed details, security architecture, and testing coverage matrix.

---

**StadiumSphere AI is licensed under the MIT License.**