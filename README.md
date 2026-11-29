# CivicLens AI ⚡
### AI-Assisted Citizen Grievance Intelligence & Resolution Platform (Theme: Digital Governance — DG-01)

An AI-powered platform for reporting civic issues through text, images, and location. It categorizes complaints, detects duplicates, prioritizes urgency, and assigns departments. Authorities can track, manage, and resolve grievances through a centralized dashboard.

Inspired by Palantir Foundry, Linear, and Vercel UI, **CivicLens AI** transforms civic issue resolution from clunky bureaucracy into a futuristic, real-time Smart City Command Center.

---

## 🌟 Key Features

1. **Dual-Theme Visual Aesthetic ("WOW" Factor)**
   - **❄️ Cool White Mode**: Icy white canvas (`#F0F4F8`), frosted pearl glass cards, deep slate typography, and daylight Carto/OSM mapping.
   - **🌙 Obsidian Dark Mode**: Deep obsidian dark mode (`#070B14` / `#0F172A`) with subtle glassmorphism cards, hairline borders, and glowing status accents.
   - **Tactile 3D Cards & Watermelon UI**: Pointer-tilt cards with specular glare, 500m Haversine radar sweeps, and bi-chromatic laser animations.
   - **Navbar Demo Pill Switcher**: Seamless 1-click toggle between **Citizen Portal** and **Authority Command Center** without page reload, syncing state in real time.

2. **Citizen Portal**
   - **Smart Grievance Submission Studio**: Drag-and-drop evidence uploader + 3 clickable **"Quick Demo Photos"** (Pothole, Garbage Overflow, Broken Streetlight) for instant judge demos.
   - **Voice-to-Text Speech Recognition**: Web Speech API integration with live dancing equalizer bars and high-contrast feedback.
   - **Citizen Notification Gateway**: Optional Citizen Name, Mobile (SMS / WhatsApp), and Email for automated delivery of official photographic resolution proof upon municipal fixation.
   - **Interactive Mini-Map & GPS**: Pinned coordinates with reverse geocoding and 500m radar boundary.
   - **AI Laser Scanning Modal**: Animated neural watermelon laser beam sweeping across evidence photos with live 5-step terminal triage.
   - **Intelligent 500m Haversine Deduplication**: Detects nearby existing issues; prompts citizens to **"Upvote & Boost Priority (+1)"** or submit separately.
   - **Live Status Tracker**: Step progress tracker (`Lodged → AI Triage → Assigned → Work Dispatched → Resolved`) with before/after resolution proof photos.

3. **Authority Command Center Dashboard**
   - **Top KPI Strip**: Live counters for Ingested Complaints, Critical Pending, Active In-Progress, Resolved, Avg AI Triage Time (1.4s), and Duplicates Prevented.
   - **Geospatial Operations Map**: High-performance Leaflet map with pulsing severity markers and Hotspot Intensity Rings toggle.
   - **Slide-Over Action Drawer**: Complete inspector with AI severity gauge, department reassignment, official notes, and one-click status transitions.
   - **Municipal Fixation & Photographic Proof**: Attaches verifiable remediation proof photos upon closing tickets, with automatic proof dispatch to citizen phone & email.
   - **Department Analytics**: Recharts Bar & Donut charts breakdown.

---

## 🚀 Quickstart

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Add your Gemini API Key
cp .env.example .env.local
# Edit .env.local: GEMINI_API_KEY=your_key
# Note: CivicLens AI includes a deterministic civic simulator, so it runs 100% out-of-the-box even without an API key!

# 3. Start development server
npm run dev
# Or build for production:
npm run build && npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ⚙️ Easy Customization (`src/config/appConfig.ts`)

Branding, city center coordinates, departments list, priority thresholds, and theme accents are centralized in:
`src/config/appConfig.ts`

```ts
export const APP_CONFIG = {
  name: 'CivicLens AI',
  defaultCity: 'Bengaluru Smart Urban Zone',
  centerCoordinates: { lat: 12.9716, lng: 77.5946 },
  duplicateRadiusMeters: 500,
  // ...
};
```
