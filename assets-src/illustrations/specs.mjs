// Scene specs: output name -> spec for engine.js. Output names follow the page slot scheme:
// <page-key> (1st image), <page-key>-b, -c, -d. See scripts/hero-images.json for alt text.
// Node shorthand for hub/flow: [label, sub, icon, extra-props]
const HUBPOS = {
  4: [[-5.6, -1, "left"], [-1, -5.6, "right"], [-0.2, 2.9], [2.9, -0.2]],
  5: [[-6, -1, "left"], [-1, -6, "right"], [-4.4, 2.8], [2.8, -4.4], [1.8, 1.8]],
  6: [[-6, -1, "left"], [-1, -6, "right"], [-4.6, 3.0], [3.0, -4.6], [0.6, 3.4], [3.4, 0.6]],
};
const hub = (accent, seed, h, nodes, extra = {}) => ({
  layout: "hub", accent, seed, hub: { color: accent, ...h, w: h.w || 3.6, d: h.d || 3.6 },
  nodes: nodes.map(([label, sub, icon, o = {}], i) => { const [x, y, lp] = HUBPOS[nodes.length][i]; return { x, y, lp, label, sub, icon, panel: (nodes.length === 6 && (i === 2 || i === 3)) || (nodes.length === 5 && (i === 2 || i === 3)) ? undefined : "icon", ...o }; }),
  ...extra,
});
const flow = (accent, seed, nodes, extra = {}) => ({ layout: "flow", accent, seed, base: true, nodes: nodes.map(([label, sub, icon, o = {}]) => ({ label, sub, icon, ...o })), ...extra });
const steps = (accent, seed, nodes, extra = {}) => ({ layout: "steps", accent, seed, grid: false, nodes: nodes.map(([label, sub, icon]) => ({ label, sub, icon })), ...extra });
const layers = (accent, seed, hubIcon, hubTitle, nodes, extra = {}) => ({ layout: "layers", accent, seed, hub: { icon: hubIcon, title: hubTitle }, nodes: nodes.map(([label, sub, icon, viz]) => ({ label, sub, icon, viz })), ...extra });
const checklist = (accent, seed, cardTitle, emblem, badge, badgeSub, items, extra = {}) => ({ layout: "checklist", accent, seed, grid: false, cardTitle, emblem, badge, badgeSub, items: items.map(([label, sub, icon]) => ({ label, sub, icon })), ...extra });
const kpi = (icon, value, label, o = {}) => ({ icon, value, label, ...o });
const co = (icon, label, sub) => ({ icon, label, sub });
const c = (t, k) => [t, k];

export const SPECS = {
  // ---------------- company ----------------
  "about-us": checklist("indigo", 2, "What makes us stand apart", "award", "Dialiqo", "Ultimate Solutions", [
    ["Real-time updates", "Progress you can see daily", "refresh"],
    ["Fast onboarding", "Productive from week one", "rocket"],
    ["Expert & certified team", "Telecom & VoIP specialists", "usercheck"],
  ], { emblemSide: "right" }),

  // ---------------- hire pages ----------------
  "hire-asterisk-developers": {
    layout: "team", accent: "orange", seed: 1, grid: false, file: "extensions.conf",
    code: [[c("[from-internal]", "orange")], [c("exten => ", "slate"), c("_1XXX", "cyan"), c(",1,", "slate"), c("Answer()", "emerald")], [c(" same => n,", "slate"), c("Queue(", "violet"), c("support", "amber"), c(")", "violet")], [c(" same => n,", "slate"), c("VoiceMail(", "violet"), c("${EXTEN}", "cyan"), c(")", "violet")], [c(" same => n,", "slate"), c("Hangup()", "rose")]],
    people: [{ role: "Dialplan Expert", sub: "AGI · AMI · ARI" }, { role: "PBX Architect", sub: "Queues · IVR" }, { role: "Integration Dev", sub: "CRM · WebRTC" }],
    skills: ["PJSIP", "AGI/AMI", "ARI", "Queues", "IVR", "Voicemail"],
  },
  "hire-asterisk-developers-b": checklist("orange", 4, "Why hire Asterisk developers from Dialiqo?", "star", "Certified Asterisk", "Dedicated developers", [
    ["Deep Asterisk expertise", "PJSIP, dialplans, AGI/ARI", "cpu"],
    ["Custom VoIP solutions", "Built around your workflow", "puzzle"],
    ["Scalable architecture", "Clusters & failover", "layers"],
    ["Advanced features", "IVR, queues, recording", "sliders"],
    ["Flexible hiring models", "Hourly · monthly · project", "calendar"],
  ], { emblemSide: "left" }),

  "hire-freeswitch-developers": layers("violet", 2, "code", "FreeSWITCH Experts", [
    ["Core & Modules", "mod_sofia · mod_conference", "cpu", "grid"],
    ["Dialplan & XML", "Routing, contexts, IVR", "workflow", "rows"],
    ["ESL & Lua Scripting", "Event Socket automation", "terminal", "code"],
    ["Apps & Integrations", "CRM, WebRTC, AI bots", "puzzle", "bars"],
  ]),
  "hire-freeswitch-developers-b": {
    layout: "team", accent: "fuchsia", seed: 5, grid: false, file: "dialplan/default.xml",
    code: [[c("<extension ", "fuchsia"), c("name=", "slate"), c("\"support_queue\"", "amber"), c(">", "fuchsia")], [c("  <condition ", "fuchsia"), c("field=", "slate"), c("\"destination_number\"", "amber")], [c("    expression=", "slate"), c("\"^(2000)$\"", "emerald"), c(">", "fuchsia")], [c("    <action ", "fuchsia"), c("application=", "slate"), c("\"callcenter\"", "cyan"), c("/>", "fuchsia")], [c("  </condition>", "fuchsia")], [c("</extension>", "fuchsia")]],
    people: [{ role: "Core Developer", sub: "C · modules" }, { role: "Scaling Engineer", sub: "Clusters · HA" }, { role: "App Developer", sub: "ESL · Lua · APIs" }, { role: "QA Engineer", sub: "SIPp load tests" }],
    skills: ["mod_sofia", "ESL", "Lua", "Verto", "Conferencing", "Call Center"],
  },

  "hire-kamailio-developers": hub("emerald", 3, { title: "Kamailio\nSIP Proxy", sub: "Carrier-grade routing", icon: "shuffle" }, [
    ["Load Balancing", "dispatcher module", "network", { panel: "rows" }],
    ["Registrar", "Millions of users", "users", { kind: "stack", n: 3, panel: undefined }],
    ["SIP Security", "pike · ACLs · TLS", "shield"],
    ["LCR Routing", "Least-cost routes", "branch"],
    ["Presence", "BLF · SIMPLE", "eye", { panel: "icon" }],
    ["Monitoring", "Homer · Prometheus", "chart", { panel: "line" }],
  ]),
  "hire-kamailio-developers-b": steps("teal", 6, [
    ["Share your\nrequirements", "SIP scope & scale", "file"],
    ["Meet vetted\ndevelopers", "Kamailio specialists", "usercheck"],
    ["Pick a hiring\nmodel", "Hourly · monthly", "calendar"],
    ["Onboard in\ndays", "Your tools, your time", "rocket"],
    ["Scale the\nteam", "Add engineers anytime", "trending"],
  ]),

  "hire-open-sips-developers": {
    layout: "team", accent: "sky", seed: 7, grid: false, file: "opensips.cfg",
    code: [[c("route {", "sky")], [c("  if (", "slate"), c("is_method(", "violet"), c("\"REGISTER\"", "amber"), c("))", "slate")], [c("    save(", "emerald"), c("\"location\"", "amber"), c(");", "slate")], [c("  if (!", "slate"), c("lookup(", "emerald"), c("\"location\"", "amber"), c("))", "slate")], [c("    sl_send_reply(", "rose"), c("404", "cyan"), c(");", "slate")], [c("  t_relay();", "violet")], [c("}", "sky")]],
    people: [{ role: "Routing Engineer", sub: "Dynamic routing" }, { role: "Carrier Specialist", sub: "Peering · LCR" }],
    skills: ["dialog", "drouting", "load_balancer", "rtpengine", "TLS", "HA cluster"], cw: 600,
  },
  "hire-open-sips-developers-b": {
    layout: "dashboard", accent: "sky", seed: 2, screen: "OpenSIPS · Carrier cluster", tiles: ["line", "bars", "donut", "rows"],
    cards: [kpi("zap", "12,000 CPS", "Calls per second"), kpi("users", "2.4M", "Active registrations"), kpi("shield", "99.999%", "Uptime, HA cluster")],
  },

  "hire-voip-developers": {
    layout: "globe", accent: "blue", seed: 3, grid: false,
    pins: [{ u: -0.55, v: -0.32, label: "Product team · USA", side: "l", icon: "briefcase" }, { u: 0.05, v: -0.5, label: "Europe", icon: "users" }, { u: 0.42, v: -0.05, label: "Dialiqo devs · India", icon: "code" }, { u: 0.62, v: 0.38, label: "APAC", icon: "users" }, { u: -0.3, v: 0.45, label: "LATAM", side: "l", icon: "users" }],
    arcs: [[2, 0], [2, 1], [2, 3], [2, 4]],
    cards: [{ at: [60, 70], icon: "clock", value: "24/7", label: "Overlap with your time zone", w: 330 }, { at: [800, 740], icon: "usercheck", value: "Dedicated", label: "VoIP developers on your team", w: 340 }],
  },
  "hire-voip-developers-b": {
    layout: "compare", accent: "emerald", seed: 1, grid: false, arrow: "Upgrade",
    left: { title: "Ad-hoc freelancers", sub: "Risky & slow", icon: "user", items: ["No VoIP depth", "No security review", "Unclear availability"] },
    right: { title: "Dialiqo VoIP team", sub: "Secure & scalable", icon: "shield", badge: "Dedicated", items: ["Deep VoIP expertise", "Security-focused code", "Flexible hiring models"] },
  },

  "hire-webrtc-developers": {
    layout: "device", device: "browser", accent: "cyan", seed: 2, url: "https://meet.yourapp.com/room/42", tiles: ["user", "users", "user", "monitor"],
    callouts: [co("video", "HD video", "VP8 · VP9 · AV1"), co("monitor", "Screen sharing", "getDisplayMedia"), co("zap", "Low latency", "< 150 ms glass-to-glass"), co("globe", "STUN / TURN", "NAT traversal"), co("lock", "DTLS-SRTP", "Encrypted media"), co("mobile", "Cross-platform", "Web · iOS · Android")],
  },
  "hire-webrtc-developers-b": {
    layout: "team", accent: "lime", seed: 4, grid: false, file: "call.js",
    code: [[c("const ", "violet"), c("stream", "cyan"), c(" = await ", "slate"), c("navigator.mediaDevices", "lime")], [c("  .getUserMedia(", "emerald"), c("{ audio: true, video: true }", "amber"), c(");", "slate")], [c("const ", "violet"), c("pc", "cyan"), c(" = new ", "slate"), c("RTCPeerConnection", "lime"), c("(cfg);", "slate")], [c("stream.getTracks()", "cyan"), c(".forEach(t => ", "slate"), c("pc.addTrack", "emerald"), c("(t));", "slate")], [c("await ", "violet"), c("signal", "amber"), c("(await pc.createOffer());", "slate")]],
    people: [{ role: "Frontend RTC Dev", sub: "React · JS" }, { role: "Media Engineer", sub: "SFU · TURN" }, { role: "Mobile Dev", sub: "iOS · Android" }],
    skills: ["getUserMedia", "SFU", "TURN", "Simulcast", "DataChannel", "React Native"],
  },

  // ---------------- products ----------------
  "contact-center-solutions": hub("cyan", 4, { title: "Omnichannel\nContact Center", sub: "One agent desktop", icon: "headset" }, [
    ["Voice", "Inbound & outbound", "phone"],
    ["Live Chat", "Website & app", "message", { panel: "rows" }],
    ["Email", "Shared inbox", "mail"],
    ["SMS & WhatsApp", "Two-way messaging", "mobile"],
    ["CRM", "Screen pops", "database", { kind: "stack", n: 3, panel: undefined }],
    ["Analytics", "Real-time KPIs", "chart", { panel: "bars" }],
  ]),
  "contact-center-solutions-b": {
    layout: "dashboard", accent: "teal", seed: 6, screen: "Supervisor wallboard", tiles: ["bars", "line", "rows", "donut"],
    cards: [kpi("headset", "48 agents", "Online now"), kpi("clock", "00:18", "Avg. speed of answer"), kpi("phone", "126", "Calls in queue", { at: [790, 590] }), kpi("star", "4.8 / 5", "CSAT today", { at: [60, 610] })],
  },
  "voip-billing-solution": flow("amber", 2, [
    ["Call Records", "CDR capture", "phone", { panel: "rows" }],
    ["Rating Engine", "Rates & plans", "sliders", { panel: "bars" }],
    ["Invoicing", "Auto-generated", "receipt", { panel: "icon" }],
    ["Payments", "Cards · wallets", "card", { panel: "icon" }],
  ], { chips: [{ x: 600, y: 830, text: "Zero manual errors", icon: "check", color: "emerald" }] }),
  "voip-billing-solution-b": {
    layout: "dashboard", accent: "orange", seed: 3, screen: "Billing · Telecom & ISP", tiles: ["line", "donut", "rows", "bars"],
    cards: [kpi("dollar", "$184,920", "Revenue this month"), kpi("phone", "3.2M", "Minutes rated"), kpi("receipt", "4,812", "Invoices sent", { at: [790, 590] })],
  },

  // ---------------- VoIP services ----------------
  "asterisk": {
    layout: "compare", accent: "orange", seed: 2, grid: false, arrow: "Bridge",
    left: { title: "TDM / Legacy PBX", sub: "Hardware lines", icon: "phone", items: ["Fixed E1/T1 lines", "Costly hardware", "Limited features"] },
    right: { title: "Asterisk IP-PBX", sub: "Open-source & custom", icon: "server", badge: "Asterisk", items: ["SIP trunks & IP phones", "Custom dialplans", "IVR, queues, voicemail"] },
  },
  "kamailio-development-services": hub("teal", 1, { title: "Kamailio\nSIP Server", sub: "Fast · secure · scalable", icon: "zap" }, [
    ["SIP Trunks", "Carrier interconnect", "globe"],
    ["Media Servers", "Asterisk · FreeSWITCH", "server", { kind: "stack", n: 3, panel: undefined }],
    ["Anti-fraud", "Flood & scan block", "shield"],
    ["Endpoints", "Phones · softphones", "mobile"],
    ["Call Routing", "Dispatcher · LCR", "shuffle", { panel: "rows" }],
  ]),
  "opensips": flow("indigo", 4, [
    ["Voice · Video · Chat", "All conversations", "message", { panel: "icon" }],
    ["OpenSIPS Router", "The maestro", "shuffle", { panel: "rows", kind: "stack", n: 2 }],
    ["Policies", "Routing & security", "shield", { panel: "icon" }],
    ["Destinations", "Agents · PBX · apps", "users", { panel: "icon" }],
  ], { chips: [{ x: 600, y: 830, text: "Precision call orchestration", icon: "target", color: "indigo" }] }),
  "voip-development": hub("blue", 6, { title: "Custom VoIP\nSoftware", sub: "Built by Dialiqo", icon: "code" }, [
    ["Softphones", "Desktop & mobile", "mobile"],
    ["IP-PBX", "Asterisk · FreeSWITCH", "server", { kind: "stack", n: 3, panel: undefined }],
    ["Billing", "Rating & invoicing", "receipt"],
    ["IVR & AI Voice", "Self-service", "bot"],
    ["WebRTC Apps", "Browser calling", "video", { panel: "icon" }],
    ["Analytics", "Call insights", "chart", { panel: "bars" }],
  ]),

  // ---------------- consulting & migration ----------------
  "voip-consulting": steps("violet", 3, [
    ["Assess", "Current systems & costs", "search"],
    ["Plan", "Roadmap & budget", "file"],
    ["Design", "Secure architecture", "layers"],
    ["Deploy", "Rollout & training", "rocket"],
    ["Optimize", "Monitor & scale", "gauge"],
  ]),
  "voip-consulting-b": checklist("indigo", 1, "Why your business needs VoIP consulting", "target", "Future-proof", "Scalable · secure", [
    ["Strategic planning", "The right solution for your needs", "target"],
    ["Cost management", "Lower infrastructure spend", "piggy"],
    ["Scalability & performance", "Grow without call issues", "trending"],
    ["Security & compliance", "Protected communications", "shield"],
  ], { emblemSide: "left" }),
  "voip-consulting-c": hub("sky", 8, { title: "Dialiqo\nConsulting", sub: "Full-cycle VoIP expertise", icon: "award" }, [
    ["Expert specialists", "Years in telecom", "usercheck"],
    ["Tailored solutions", "Fit to your business", "puzzle"],
    ["Full cycle", "Plan to support", "refresh"],
    ["Latest tech", "Cloud · AI · WebRTC", "rocket"],
  ]),
  "voip-migration": {
    layout: "compare", accent: "cyan", seed: 4, grid: false, arrow: "Migrate",
    left: { title: "Legacy PBX", sub: "On-premise hardware", icon: "phone", items: ["High maintenance", "Single location", "Limited features"] },
    right: { title: "Cloud VoIP", sub: "Seamless & secure", icon: "cloud", badge: "Cloud", items: ["Zero-downtime cutover", "Work from anywhere", "IVR, analytics, CRM"] },
  },
  "voip-migration-b": {
    layout: "dashboard", accent: "emerald", seed: 5, screen: "Migration status · Live", tiles: ["rows", "line", "donut", "bars"],
    cards: [kpi("check", "99.99%", "Uptime during cutover"), kpi("piggy", "-40%", "Communication costs"), kpi("phone", "1,240", "Numbers ported", { at: [790, 590] })],
  },
  "voip-migration-c": steps("teal", 2, [
    ["Planning", "Audit & roadmap", "file"],
    ["Migration", "Number porting", "refresh"],
    ["Testing", "Call quality checks", "search"],
    ["Deployment", "Phased go-live", "rocket"],
    ["Monitoring", "24/7 support", "eye"],
  ], { zig: false }),

  // ---------------- VoIP solutions ----------------
  "voip-solution": {
    layout: "city", accent: "blue", seed: 2, cloudY: 110, cloud: "Dialiqo VoIP Cloud", cloudSub: "Secure · scalable", 
    nodes: [
      { x: -4.4, y: -4.4, w: 1.8, d: 1.8, h: 3.2, icon: "building", label: "Head office", sub: "Hosted PBX" },
      { x: -5.6, y: 0.8, left: true, w: 1.6, d: 1.6, h: 2.2, icon: "headset", label: "Call center", sub: "Queues · IVR" },
      { x: 0.8, y: -5.6, w: 1.6, d: 1.6, h: 1.6, icon: "briefcase", label: "Branch office", sub: "SIP trunks" },
      { x: 1.0, y: 1.0, type: "house", w: 1.6, d: 1.6, h: 1.0, icon: "home", label: "Remote staff", sub: "Softphones" },
    ],
  },
  "voip-solution-b": {
    layout: "globe", accent: "sky", seed: 8, grid: false,
    pins: [{ u: -0.6, v: -0.2, label: "New York", side: "l", icon: "building" }, { u: 0.0, v: -0.55, label: "London", icon: "building" }, { u: 0.45, v: -0.25, label: "Dubai", icon: "building" }, { u: 0.6, v: 0.25, label: "Mumbai", icon: "building" }, { u: -0.25, v: 0.5, label: "São Paulo", side: "l", icon: "building" }],
    arcs: [[0, 1], [1, 2], [2, 3], [0, 4], [1, 3]],
    cards: [{ at: [60, 70], icon: "piggy", value: "-60%", label: "vs. traditional telephony", w: 320 }, { at: [820, 740], icon: "mobile", value: "Anywhere", label: "Desk, mobile or browser", w: 320 }],
  },
  "voip-solution-c": checklist("violet", 3, "Why choose Dialiqo for VoIP solutions?", "star", "Dialiqo", "End-to-end VoIP partner", [
    ["Professional team", "Reliable VoIP engineering", "usercheck"],
    ["Customization", "Adapted to your company", "sliders"],
    ["End-to-end services", "Consulting, deployment, support", "refresh"],
    ["Latest technologies", "Modern & scalable", "rocket"],
  ], { emblemSide: "right" }),
  "class-4-softswitch-solution": {
    layout: "globe", accent: "violet", seed: 1, grid: false,
    pins: [{ u: -0.55, v: -0.3, label: "Carrier · US", side: "l", icon: "tower" }, { u: 0.05, v: -0.55, label: "Carrier · EU", icon: "tower" }, { u: 0.55, v: -0.1, label: "Carrier · Asia", icon: "tower" }, { u: 0.3, v: 0.5, label: "Wholesale route", icon: "shuffle" }, { u: -0.5, v: 0.35, label: "Carrier · Africa", side: "l", icon: "tower" }],
    arcs: [[0, 1], [1, 2], [2, 3], [0, 4], [4, 3], [0, 2]],
    cards: [{ at: [60, 720], icon: "phone", value: "10M+", label: "wholesale minutes / day", w: 320 }, { at: [830, 80], icon: "shuffle", value: "LCR", label: "Least-cost routing", w: 290 }],
  },
  "class-4-softswitch-solution-b": {
    layout: "dashboard", accent: "indigo", seed: 7, screen: "Class 4 · Route analytics", tiles: ["bars", "line", "donut", "rows"],
    cards: [kpi("gauge", "ASR 62%", "Answer-seizure ratio"), kpi("clock", "ACD 4.3 min", "Avg. call duration", { w: 300 }), kpi("alert", "0 fraud", "Blocked attempts flagged", { at: [790, 590] })],
  },
  "class-5-softswitch-solutions": hub("fuchsia", 2, { title: "Class 5\nSoftswitch", sub: "Subscriber services", icon: "phone" }, [
    ["Voicemail", "To email & app", "voicemail"],
    ["Conferencing", "Audio bridges", "users", { panel: "icon" }],
    ["Call Forwarding", "Follow-me", "shuffle"],
    ["IVR", "Auto attendant", "keypad"],
    ["Billing & CDR", "Per-subscriber", "receipt", { kind: "stack", n: 2, panel: undefined }],
    ["Call Quality", "HD voice", "audio", { panel: "wave" }],
  ]),
  "class-5-softswitch-solutions-b": flow("violet", 5, [
    ["Register device", "Phone · softphone", "mobile"],
    ["Authenticate", "Secure SIP", "key"],
    ["Route & control", "Traffic-aware", "shuffle", { panel: "rows" }],
    ["Connected call", "Crystal-clear voice", "phone", { panel: "wave" }],
  ]),
  "interactive-voice-response-solutions": {
    layout: "device", accent: "violet", seed: 3, ui: "menu", menuTitle: "Thanks for calling", menu: ["Sales", "Support", "Billing", "Order status", "Speak to an agent"], active: 1,
    callouts: [co("mic", "Speech recognition", "Say it, don't press it"), co("workflow", "Visual call flows", "Drag-and-drop IVR"), co("database", "CRM lookups", "Personalised menus"), co("clock", "24/7 self-service", "Even after hours"), co("bot", "AI voice agent", "Natural language"), co("chart", "IVR analytics", "Drop-off insights")],
  },
  "interactive-voice-response-solutions-b": flow("cyan", 6, [
    ["Caller dials in", "Any device", "phone"],
    ["IVR greeting", "Menu & speech", "keypad", { panel: "wave" }],
    ["Smart routing", "Skills & priority", "shuffle", { panel: "rows" }],
    ["Agent or self-serve", "Resolved fast", "headset"],
  ]),
  "mobile-virtual-network-operator-solution": {
    layout: "device", accent: "emerald", seed: 4, ui: "apps", appTitle: "YourBrand Mobile", donutText: "8.2 GB",
    apps: [["sim", "eSIM"], ["wallet", "Top-up"], ["phone", "Calls"], ["message", "SMS"], ["globe", "Roaming"], ["receipt", "Bills"]],
    callouts: [co("tower", "Host MNO network", "No towers to build"), co("sim", "SIM & eSIM", "Instant activation"), co("receipt", "Real-time billing", "Prepaid & postpaid"), co("users", "Subscriber portal", "Self-care app")],
  },
  "mobile-virtual-network-operator-solution-b": steps("emerald", 3, [
    ["MNO network", "Towers & spectrum", "tower"],
    ["Wholesale deal", "Capacity agreement", "handshake"],
    ["MVNO platform", "Core, OSS & BSS", "layers"],
    ["Your brand", "Plans & pricing", "star"],
    ["Subscribers", "Calls, data, SMS", "mobile"],
  ]),
  "mvno-billing-solution": hub("amber", 5, { title: "MVNO\nBilling Engine", sub: "Real-time charging", icon: "receipt" }, [
    ["Usage tracking", "Voice · data · SMS", "signal", { panel: "bars" }],
    ["Plans & bundles", "Prepaid & postpaid", "package"],
    ["Invoices", "Auto-generated", "file"],
    ["Payments", "Cards & wallets", "card"],
    ["Partner settlement", "MNO & resellers", "handshake"],
  ]),
  "mvno-billing-solution-b": checklist("lime", 2, "How our MVNO billing reduces stress", "piggy", "Automated", "Accurate & on time", [
    ["Usage tracked in real time", "No missed charges", "signal"],
    ["Invoices generated automatically", "Every cycle, on time", "receipt"],
    ["Fraud & threshold alerts", "Stop revenue leakage", "alert"],
    ["Multi-currency & tax", "Launch in new markets", "globe"],
  ], { emblemSide: "left" }),
  "session-border-controller": hub("violet", 3, { title: "Session Border\nController", sub: "SIP edge security", icon: "shield" }, [
    ["Untrusted SIP", "Carriers · Internet", "globe", { color: "rose" }],
    ["Core Network", "PBX · Media servers", "server", { kind: "stack", n: 3, panel: undefined, color: "blue" }],
    ["DoS & Fraud Filter", "Rate limits · ACLs", "alert", { color: "amber", panel: undefined }],
    ["SRTP / TLS", "Encrypted signalling", "lock", { color: "emerald", panel: undefined }],
    ["Topology Hiding", "Header rewrite", "layers", { panel: "rows", color: "cyan" }],
    ["Transcoding", "G.711 · G.729 · Opus", "audio", { panel: "wave", color: "fuchsia" }],
  ], { chips: [{ x: 600, y: 850, text: "10,000+ concurrent sessions", color: "emerald" }] }),
  "session-border-controller-b": flow("rose", 2, [
    ["External call", "Untrusted network", "globe", { color: "rose" }],
    ["Inspect & filter", "Block attacks", "search", { color: "amber", panel: "rows" }],
    ["Encrypt & normalise", "TLS · SRTP · interop", "lock", { color: "violet" }],
    ["Core network", "Safe delivery", "server", { color: "emerald", kind: "stack", n: 2 }],
  ]),
  "unified-communications-solutions": layers("indigo", 4, "layers", "Unified Communications", [
    ["Voice", "Calls & conferencing", "phone", "rows"],
    ["Video", "Meetings & webinars", "video", "grid"],
    ["Messaging", "Chat & presence", "message", "rows"],
    ["File sharing", "Docs & screens", "file", "code"],
  ]),
  "unified-communications-solutions-b": hub("sky", 7, { title: "One UC\nPlatform", sub: "Every channel, one app", icon: "message" }, [
    ["Voice", "Desk & mobile", "phone"],
    ["Video", "HD meetings", "video", { panel: "icon" }],
    ["Chat", "Teams & DMs", "message", { panel: "rows" }],
    ["Presence", "See who's free", "eye"],
  ]),
  "webrtc-solutions": {
    layout: "device", device: "browser", accent: "sky", seed: 6, url: "https://yourapp.com/call", tiles: ["user", "user", "users", "file"],
    callouts: [co("globe", "No plugins", "Runs in the browser"), co("video", "Voice & video", "Real-time HD"), co("file", "Data sharing", "DataChannel"), co("lock", "Encrypted", "DTLS-SRTP")],
  },
  "webrtc-solutions-b": flow("teal", 3, [
    ["Browser A", "getUserMedia", "monitor"],
    ["Signaling", "WebSocket · SIP", "message", { panel: "rows" }],
    ["STUN / TURN", "NAT traversal", "router"],
    ["Browser B", "Peer connected", "video", { panel: "wave" }],
  ]),

  // ---------------- industries ----------------
  "voip-solutions-for-call-centers": {
    layout: "compare", accent: "sky", seed: 1, grid: false, arrow: "Modernise",
    left: { title: "Old PBX & landlines", sub: "Lost revenue", icon: "phone", items: ["Slow manual dialling", "No live metrics", "Hard to scale"] },
    right: { title: "Cloud call center", sub: "Faster agents", icon: "headset", badge: "Cloud", items: ["Predictive dialer", "Built-in IVR", "Real-time dashboards"] },
  },
  "voip-solutions-for-call-centers-b": {
    layout: "dashboard", accent: "violet", seed: 4, screen: "Live queues · Dialer", tiles: ["rows", "bars", "line", "donut"],
    cards: [kpi("zap", "3.4x", "More talk time with dialer"), kpi("users", "212", "Agents logged in"), kpi("keypad", "38%", "Handled by IVR", { at: [790, 590] })],
  },
  "voip-solutions-for-ecommerce": {
    layout: "device", accent: "orange", seed: 2, ui: "call", caller: "Customer · Order #48213", callerSub: "Where is my parcel?", callerIcon: "package",
    callouts: [co("cart", "Order history", "On screen instantly"), co("truck", "Delivery tracking", "Live status"), co("headset", "Phone support", "Builds trust"), co("star", "Higher conversion", "Buyers who call, buy")],
  },
  "voip-solutions-for-ecommerce-b": layers("amber", 6, "cart", "Retail-ready VoIP", [
    ["Phone & IVR", "Calls routed by order", "phone", "rows"],
    ["Order system", "Shopify · Magento", "cart", "grid"],
    ["Delivery tracking", "Carriers & ETAs", "truck", "bars"],
    ["CRM & helpdesk", "Full customer context", "database", "code"],
  ]),
  "voip-solutions-for-ecommerce-c": {
    layout: "globe", accent: "fuchsia", seed: 3, grid: false,
    pins: [{ u: -0.55, v: -0.25, label: "Support · US shift", side: "l", icon: "headset" }, { u: 0.05, v: -0.55, label: "Support · EU shift", icon: "headset" }, { u: 0.55, v: 0.05, label: "Support · APAC shift", icon: "headset" }, { u: -0.1, v: 0.45, label: "Customers", icon: "cart" }],
    arcs: [[0, 3], [1, 3], [2, 3], [0, 1], [1, 2]],
    cards: [{ at: [60, 70], icon: "clock", value: "24/7", label: "Follow-the-sun support", w: 310 }, { at: [830, 740], icon: "home", value: "Remote", label: "Agents work from anywhere", w: 320 }],
  },
  "voip-solutions-for-ecommerce-d": steps("rose", 4, [
    ["Order status", "Real-time updates", "package"],
    ["Returns", "No transfers", "undo"],
    ["Credits & billing", "Resolved on the spot", "gift"],
    ["Notes on order", "Every call logged", "file"],
  ]),
  "voip-solutions-for-education": {
    layout: "city", accent: "indigo", seed: 5, cloudY: 110, cloud: "Campus Cloud VoIP", cloudSub: "One system, every site", cloudIcon: "grad",
    nodes: [
      { x: -4.4, y: -4.4, w: 2.2, d: 1.8, h: 2.4, icon: "grad", label: "University", sub: "Departments" },
      { x: -5.6, y: 0.8, left: true, w: 1.8, d: 1.6, h: 1.6, icon: "building", label: "District office", sub: "Admin lines" },
      { x: 0.8, y: -5.6, w: 1.7, d: 1.7, h: 1.4, icon: "file", label: "K-12 school", sub: "Classroom phones" },
      { x: 1.0, y: 1.0, w: 1.6, d: 1.6, h: 1.2, icon: "alert", label: "Emergency alerts", sub: "Campus-wide paging" },
    ],
  },
  "voip-solutions-for-education-b": {
    layout: "compare", accent: "emerald", seed: 6, grid: false, arrow: "Save",
    left: { title: "On-site PBX", sub: "Per-line hardware", icon: "phone", items: ["Hardware maintenance", "Long-distance fees", "Costly upgrades"] },
    right: { title: "Cloud VoIP", sub: "Budget friendly", icon: "piggy", badge: "Savings", items: ["No PBX hardware", "Free inter-campus calls", "Grows with enrolment"] },
  },
  "voip-solutions-for-education-c": {
    layout: "device", device: "browser", accent: "violet", seed: 5, url: "https://learn.yourplatform.com/session", tiles: ["user", "file", "users", "grad"],
    callouts: [co("grad", "Live tutoring", "Voice & video"), co("calendar", "Scheduling", "Booked sessions"), co("globe", "Global learners", "Local numbers"), co("chart", "Session analytics", "Engagement data")],
  },
  "voip-solutions-for-enterprises": {
    layout: "globe", accent: "blue", seed: 4, grid: false,
    pins: [{ u: -0.6, v: -0.25, label: "HQ · Chicago", side: "l", icon: "building" }, { u: 0.0, v: -0.52, label: "Frankfurt", icon: "building" }, { u: 0.5, v: -0.2, label: "Singapore", icon: "building" }, { u: 0.55, v: 0.38, label: "Sydney", icon: "building" }, { u: -0.35, v: 0.45, label: "Mexico City", side: "l", icon: "building" }],
    arcs: [[0, 1], [0, 2], [0, 4], [1, 2], [2, 3]],
    cards: [{ at: [60, 70], icon: "users", value: "10,000+", label: "Users on one platform", w: 320 }, { at: [830, 740], icon: "shield", value: "SSO · SOC 2", label: "Enterprise-grade security", w: 330 }],
  },
  "voip-solutions-for-enterprises-b": steps("sky", 1, [
    ["Discovery", "Sites & users", "search"],
    ["Phased rollout", "By location", "building"],
    ["Number porting", "Minimal disruption", "refresh"],
    ["Training", "Change management", "users"],
    ["Optimisation", "Usage data", "chart"],
  ]),
  "voip-solutions-for-fintech": checklist("emerald", 6, "Built for regulated finance", "shield", "Compliant", "PCI DSS · MiFID II", [
    ["Call recording & retention", "Every regulated conversation", "record"],
    ["End-to-end encryption", "TLS & SRTP", "lock"],
    ["Role-based access", "Only authorised staff", "key"],
    ["Full audit trails", "Who accessed what, when", "file"],
  ], { emblemSide: "right" }),
  "voip-solutions-for-fintech-b": {
    layout: "device", accent: "teal", seed: 7, ui: "call", caller: "Account •••• 4821", callerSub: "Verified caller · VIP", callerIcon: "wallet",
    callouts: [co("monitor", "Screen pops", "Account before hello"), co("clock", "Virtual queue", "Callback, no hold"), co("users", "Workforce mgmt", "Staffed for peaks"), co("shield", "Secure IVR", "PCI-safe payments")],
  },
  "voip-solutions-for-healthcare": hub("teal", 2, { title: "Practice\nPhone System", sub: "HIPAA-ready VoIP", icon: "heart" }, [
    ["Patient calls", "Queues & routing", "phone"],
    ["Scheduling", "Appointment lines", "calendar", { panel: "rows" }],
    ["On-call doctor", "After-hours routing", "hospital"],
    ["EHR integration", "Patient record pops", "database", { kind: "stack", n: 2, panel: undefined }],
    ["Voicemail to email", "Transcribed", "voicemail"],
    ["Telemedicine", "Video visits", "video", { panel: "icon" }],
  ]),
  "voip-solutions-for-healthcare-b": checklist("emerald", 3, "HIPAA-compliant VoIP includes", "lock", "HIPAA", "BAA available", [
    ["Encrypted calls & voicemail", "TLS & SRTP", "lock"],
    ["Protected recordings", "PHI kept safe", "record"],
    ["Access control", "Recordings & call logs", "key"],
    ["Audit trails", "Every access logged", "file"],
    ["Signed BAA", "Business associate agreement", "handshake"],
  ], { emblemSide: "left" }),
  "voip-solutions-for-healthcare-c": {
    layout: "city", accent: "cyan", seed: 4, cloudY: 110, cloud: "Healthcare VoIP", cloudSub: "One system, every location", cloudIcon: "heart",
    nodes: [
      { x: -4.4, y: -4.4, w: 2.0, d: 1.8, h: 2.6, icon: "hospital", label: "Multi-location group", sub: "Unified extensions" },
      { x: -5.6, y: 0.8, left: true, w: 1.6, d: 1.6, h: 1.4, icon: "heart", label: "Primary care", sub: "High call volume" },
      { x: 0.8, y: -5.6, w: 1.6, d: 1.6, h: 1.2, icon: "tooth", label: "Dental office", sub: "Reminders & billing" },
      { x: 1.0, y: 1.0, type: "house", w: 1.6, d: 1.6, h: 1.0, icon: "brain", label: "Mental health", sub: "Private lines" },
    ],
  },
  "voip-solutions-for-healthcare-d": {
    layout: "dashboard", accent: "teal", seed: 1, screen: "Clinic phone system", tiles: ["donut", "rows", "line", "bars"],
    cards: [kpi("piggy", "-45%", "Phone bill vs. landlines"), kpi("users", "+3 lines", "Added in minutes"), kpi("building", "4 clinics", "One patient experience", { at: [790, 590] })],
  },
  "voip-solutions-for-hotels": {
    layout: "city", accent: "amber", seed: 6, cloudY: 110, cloud: "Hotel Cloud PBX", cloudSub: "PMS-integrated", cloudIcon: "bed",
    nodes: [
      { x: -4.4, y: -4.4, w: 2.4, d: 2.0, h: 3.6, icon: "bed", label: "Guest rooms", sub: "Wake-up calls" },
      { x: -5.6, y: 0.8, left: true, w: 1.8, d: 1.6, h: 1.4, icon: "headset", label: "Front desk", sub: "Reservations" },
      { x: 0.8, y: -5.6, w: 1.6, d: 1.6, h: 1.2, icon: "star", label: "Concierge & spa", sub: "Guest services" },
      { x: 1.0, y: 1.0, w: 1.6, d: 1.6, h: 1.0, icon: "wrench", label: "Housekeeping", sub: "Room status" },
    ],
  },
  "voip-solutions-for-hotels-b": {
    layout: "compare", accent: "amber", seed: 2, grid: false, arrow: "Switch",
    left: { title: "Traditional hotel PBX", sub: "Big upfront cost", icon: "phone", items: ["Hardware investment", "PBX technician needed", "High call charges"] },
    right: { title: "Hotel cloud VoIP", sub: "Predictable pricing", icon: "bed", badge: "Per room", items: ["No upfront hardware", "Per-room monthly price", "Updates via software"] },
  },
  "voip-solutions-for-insurance": hub("blue", 1, { title: "Insurance\nCommunications", sub: "Relationships first", icon: "shield" }, [
    ["Policyholders", "Quotes & renewals", "users"],
    ["Agents & brokers", "One number", "briefcase"],
    ["Claims team", "Fast first notice", "file", { panel: "rows" }],
    ["Call recording", "Compliance", "record"],
  ]),
  "voip-solutions-for-insurance-b": {
    layout: "device", accent: "indigo", seed: 3, ui: "chat", bubbles: ["New voicemail · J. Carter", "Transcribed: renewal quote", "Auto-receptionist answered", "Callback booked 3:30 pm"],
    callouts: [co("phone", "Business number", "Separate from personal"), co("bot", "Auto receptionist", "Always professional"), co("mail", "Voicemail to email", "Transcribed"), co("mobile", "Mobile app", "Work from anywhere")],
  },
  "voip-solutions-for-logistics": {
    layout: "city", accent: "orange", seed: 7, cloudY: 110, cloud: "Logistics VoIP", cloudSub: "Dispatch to doorstep", cloudIcon: "truck",
    nodes: [
      { x: -4.4, y: -4.4, w: 2.8, d: 2.2, h: 1.4, win: 2, icon: "package", label: "Warehouse", sub: "Pick & pack" },
      { x: -5.6, y: 0.8, left: true, w: 1.6, d: 1.6, h: 2.0, icon: "headset", label: "Dispatch", sub: "Driver lines" },
      { x: 0.8, y: -5.6, w: 1.6, d: 1.6, h: 1.0, icon: "truck", label: "Fleet", sub: "On the road" },
      { x: 1.0, y: 1.0, type: "house", w: 1.6, d: 1.6, h: 1.0, icon: "home", label: "Customers", sub: "Delivery updates" },
    ],
  },
  "voip-solutions-for-logistics-b": {
    layout: "device", accent: "orange", seed: 5, ui: "call", caller: "Driver · Route 14", callerSub: "Arriving in 8 min", callerIcon: "truck",
    callouts: [co("shield", "Masked caller ID", "Company number shown"), co("message", "Pre-delivery SMS", "Delivery window"), co("alert", "Exception alerts", "Real-time"), co("star", "Post-delivery survey", "Rate the driver")],
  },
  "voip-solutions-for-logistics-c": hub("amber", 4, { title: "Freight\nBroker Desk", sub: "Every deal is a call", icon: "handshake" }, [
    ["Shippers", "Load requests", "package"],
    ["Carriers", "Capacity & rates", "truck", { panel: "rows" }],
    ["Rate negotiation", "Recorded calls", "dollar"],
    ["Pickup & delivery", "Windows confirmed", "calendar"],
    ["TMS integration", "Click-to-call", "database", { kind: "stack", n: 2, panel: undefined }],
  ]),
  "voip-solutions-for-real-estate": {
    layout: "device", accent: "emerald", seed: 1, ui: "chat", bubbles: ["New lead · 3BR on Oak St", "Is it still available?", "Yes! Tour today at 5 pm?", "Booked · see you there"],
    callouts: [co("zap", "Instant lead routing", "Before leads go cold"), co("mobile", "Mobile app", "Calls from showings"), co("message", "Business texting", "Follow up fast"), co("record", "Call recording", "Never miss details")],
  },
  "voip-solutions-for-real-estate-b": {
    layout: "dashboard", accent: "lime", seed: 2, screen: "Brokerage · Agent activity", tiles: ["bars", "rows", "donut", "line"],
    cards: [kpi("users", "24 agents", "Live call status"), kpi("phone", "318", "Lead calls this week"), kpi("clock", "1m 12s", "Avg. lead response", { at: [790, 590] })],
  },
  "voip-solutions-for-real-estate-c": {
    layout: "city", accent: "teal", seed: 8, cloudY: 110, cloud: "Property Phone Hub", cloudSub: "Line per property", cloudIcon: "key",
    nodes: [
      { x: -4.4, y: -4.4, w: 2.0, d: 2.0, h: 3.4, icon: "building", label: "Apartment block", sub: "Dedicated line" },
      { x: -5.6, y: 0.8, left: true, type: "house", w: 1.6, d: 1.6, h: 1.0, icon: "home", label: "Rental homes", sub: "Portfolio lines" },
      { x: 0.8, y: -5.6, w: 1.6, d: 1.6, h: 1.2, icon: "wrench", label: "Maintenance", sub: "After-hours routing" },
      { x: 1.0, y: 1.0, w: 1.6, d: 1.6, h: 1.6, icon: "users", label: "Tenants", sub: "Documented calls" },
    ],
  },
  "voip-solutions-for-recruitment": flow("violet", 1, [
    ["Source", "Job boards & ads", "search"],
    ["Screen call", "Click-to-call", "phone", { panel: "wave" }],
    ["Interview", "Video & phone", "video"],
    ["Offer", "First to call wins", "handshake"],
  ], { chips: [{ x: 600, y: 830, text: "Reach top candidates first", icon: "zap", color: "violet" }] }),
  "voip-solutions-for-recruitment-b": {
    layout: "dashboard", accent: "fuchsia", seed: 3, screen: "Staffing agency · Branch view", tiles: ["rows", "bars", "line", "donut"],
    cards: [kpi("users", "36 recruiters", "Activity by branch"), kpi("phone", "1,904", "Candidate calls today"), kpi("message", "742", "Auto status SMS", { at: [790, 590] })],
  },
  "voip-solutions-for-recruitment-c": checklist("indigo", 5, "Private, documented HR communication", "lock", "Confidential", "HR-only access", [
    ["Selective call recording", "With safeguards", "record"],
    ["Restricted storage", "Authorised HR only", "key"],
    ["Private lines", "Sensitive conversations", "phone"],
    ["Access audit trails", "Who listened, when", "eye"],
  ], { emblemSide: "right" }),
  "voip-solutions-for-saas-companies": hub("indigo", 6, { title: "SaaS Revenue\nCommunications", sub: "Sales to success", icon: "rocket" }, [
    ["Sales demos", "Click-to-call", "video", { panel: "icon" }],
    ["Customer success", "Account calls", "star"],
    ["Support", "Queues & IVR", "headset"],
    ["CRM sync", "HubSpot · Salesforce", "database", { kind: "stack", n: 2, panel: undefined }],
    ["Call analytics", "Pipeline insights", "chart", { panel: "line" }],
  ]),
  "voip-solutions-for-saas-companies-b": steps("blue", 5, [
    ["5 seats", "Startup", "user"],
    ["50 seats", "Series A team", "users"],
    ["500 seats", "Global sales & support", "building"],
    ["New regions", "Local numbers", "globe"],
  ], { zig: true }),
  "voip-solutions-for-telecom": layers("violet", 7, "tower", "Telecom VoIP Stack", [
    ["Network & towers", "Your infrastructure", "tower", "grid"],
    ["SIP core", "Softswitch & SBC", "server", "rows"],
    ["Services", "Voice, SMS, UCaaS", "layers", "bars"],
    ["Business customers", "SMB to enterprise", "building", "code"],
  ]),
  "voip-solutions-for-telecom-b": hub("cyan", 3, { title: "VoIP as a\nProduct", sub: "Sell under your brand", icon: "package" }, [
    ["White-label VoIP", "For ISPs & resellers", "star"],
    ["SIP trunking", "Business customers", "plug", { panel: "rows" }],
    ["UCaaS platform", "SMB & mid-market", "layers"],
    ["Billing & portal", "Self-service", "receipt"],
  ]),
  "voip-solutions-for-travel-agencies": {
    layout: "globe", accent: "sky", seed: 2, grid: false,
    pins: [{ u: -0.55, v: -0.3, label: "Agency · London", side: "l", icon: "briefcase" }, { u: 0.1, v: -0.5, label: "Paris", icon: "plane" }, { u: 0.55, v: -0.05, label: "Dubai", icon: "plane" }, { u: 0.5, v: 0.42, label: "Bali", icon: "luggage" }, { u: -0.35, v: 0.42, label: "Cancún", side: "l", icon: "luggage" }],
    arcs: [[0, 1], [0, 2], [2, 3], [0, 4]],
    cards: [{ at: [60, 70], icon: "plane", value: "Inquiry → trip", label: "Every call builds loyalty", w: 340 }, { at: [830, 740], icon: "phone", value: "Toll-free", label: "Numbers in 100+ countries", w: 320 }],
  },
  "voip-solutions-for-travel-agencies-b": {
    layout: "device", accent: "sky", seed: 4, ui: "apps", appTitle: "Advisor Business Line", donutText: "38 calls", apps: [["phone", "Business"], ["voicemail", "Greeting"], ["calendar", "Bookings"], ["globe", "Toll-free"], ["message", "Texts"], ["users", "Clients"]],
    callouts: [co("phone", "Business number", "Not your personal mobile"), co("voicemail", "Pro greeting", "When you're with a client"), co("mobile", "Any device", "Phone or laptop"), co("globe", "Local & toll-free", "Clients trust it")],
  },
  "voip-solutions-for-travel-agencies-c": flow("fuchsia", 6, [
    ["Booking system", "Reservations & PNRs", "ticket", { panel: "rows" }],
    ["Disruption alerts", "Auto outbound calls", "alert"],
    ["Multi-language IVR", "Global customers", "globe", { panel: "wave" }],
    ["Analytics", "Live dashboards", "chart", { panel: "bars" }],
  ]),
};
