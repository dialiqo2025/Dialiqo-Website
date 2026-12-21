#!/usr/bin/env node
/**
 * Applies the Dialiqo website audit fixes (Dec 2026) to the static export in
 * public_html. Run once: node scripts/patch-audit.mjs [public_html]
 *
 * Not included (need owner input): social profile URLs, DevOps page copy,
 * per-page description review beyond the drafts below.
 */
import { Site, htmlEsc } from "./lib/next-export.mjs";

const s = new Site(process.argv[2] || "public_html");

// Thank-you page: remove the random "Transmission Ticket" (a fake reference that
// differed on every render and caused a hydration error). Runs on its own.
if ([...s.chunks.values()].some((c) => c.src.includes('children:"Transmission Ticket:"'))) {
  s.js(
    '(0,a.jsxs)("div",{className:"flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800",children:[(0,a.jsx)("span",{className:"text-slate-500",children:"Transmission Ticket:"}),(0,a.jsx)("span",{className:"font-bold text-blue-600 dark:text-blue-400",children:s})]}),',
    "",
    { chunks: /^app\/thank-you\//, expect: (c) => c.js === 1, label: "thank-you: drop fake ticket (js)" }
  );
  s.html(/<div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800"><span class="text-slate-500">Transmission Ticket:<\/span><span class="font-bold text-blue-600 dark:text-blue-400">#DLQ-\d+<\/span><\/div>/, "", {
    pages: "/thank-you/", expect: (c) => c.html === 1, label: "thank-you: drop fake ticket (html)",
  });
}

if ([...s.chunks.values()].some((c) => c.src.includes("dqFooterDir"))) {
  s.report();
  s.save();
  console.log("Main audit patch already applied; only standalone fixes (if any) were saved.");
  process.exit(0);
}

const ARTICLES = /^\/resources\/[^/]+\/$/;
const BLOG = /^\/resources\//;
const LINK = "text-slate-400 hover:text-white transition-colors"; // footer link class (z)

// =====================================================================
// 1. Company name: one legal entity everywhere
// =====================================================================
s.text("Dialiqo Ultimate Solutions Inc.", "Dialiqo Technologies LLP", { label: "company: Inc. → LLP" });
s.text("Dialiqo Ultimate Solutions", "Dialiqo", { label: "company: logo alt" });

// =====================================================================
// 2. Footer: H5 → H2, site directory links, policy links
// =====================================================================
const footerDir = [
  ["VoIP Solutions", [
    ["IVR Solutions", "/voip-solution/interactive-voice-response-solutions"],
    ["Unified Communications", "/voip-solution/unified-communications-solutions"],
    ["WebRTC Solutions", "/voip-solution/webrtc-solutions"],
    ["Session Border Controller", "/voip-solution/session-border-controller"],
    ["MVNO Solution", "/voip-solution/mobile-virtual-network-operator-solution"],
    ["MVNO Billing", "/voip-solution/mvno-billing-solution"],
    ["Class 5 Softswitch", "/voip-solution/class-5-softswitch-solutions"],
    ["Class 4 Softswitch", "/voip-solution/class-4-softswitch-solution"],
    ["VoIP Consulting", "/voip-consulting"],
    ["VoIP Migration", "/voip-migration"],
  ]],
  ["Industries", [
    ["Call Centers", "/voip-solutions-for-call-centers"],
    ["Ecommerce", "/voip-solutions-for-ecommerce"],
    ["Education", "/voip-solutions-for-education"],
    ["Enterprises", "/voip-solutions-for-enterprises"],
    ["Fintech", "/voip-solutions-for-fintech"],
    ["Healthcare", "/voip-solutions-for-healthcare"],
    ["Hotels", "/voip-solutions-for-hotels"],
    ["Insurance", "/voip-solutions-for-insurance"],
    ["Logistics", "/voip-solutions-for-logistics"],
    ["Real Estate", "/voip-solutions-for-real-estate"],
    ["Recruitment", "/voip-solutions-for-recruitment"],
    ["SaaS Companies", "/voip-solutions-for-saas-companies"],
    ["Telecom", "/voip-solutions-for-telecom"],
    ["Travel Agencies", "/voip-solutions-for-travel-agencies"],
  ]],
  ["Hire Developers", [
    ["Hire VoIP Developers", "/hire-voip-developers"],
    ["Hire WebRTC Developers", "/hire-webrtc-developers"],
    ["Hire FreeSWITCH Developers", "/hire-freeswitch-developers"],
    ["Hire Asterisk Developers", "/hire-asterisk-developers"],
    ["Hire Kamailio Developers", "/hire-kamailio-developers"],
    ["Hire OpenSIPS Developers", "/hire-open-sips-developers"],
    ["Staff Augmentation", "/services/staff-augmentation"],
  ]],
  ["Specialized Services", [
    ["FreeSWITCH Development", "/services/voip/freeswitch-development"],
    ["Asterisk Development", "/services/voip/asterisk"],
    ["Kamailio Development", "/services/voip/kamailio-development-services"],
    ["OpenSIPS Development", "/services/voip/opensips"],
    ["VoIP Testing", "/services/qa-testing-services/voip-testing-services"],
    ["QA Automation", "/services/qa-testing-services/qa-automation"],
    ["API Testing", "/services/qa-testing-services/api-testing-services"],
    ["Chatbot Development", "/services/ai-ml-development-services/chatbot-services"],
    ["Sentiment Analysis", "/services/ai-ml-development-services/sentiment-analysis"],
  ]],
];
const policyLinks = [
  ["Privacy Policy", "/privacy-policy"],
  ["Terms & Conditions", "/terms-conditions"],
  ["Cookie Policy", "/cookie-policy"],
];
const DIR_NAV_CLASS = "mt-12 pt-8 border-t border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-8";
const DIR_UL_CLASS = "space-y-2 text-sm";
const POLICY_UL_CLASS = "mt-8 flex flex-wrap justify-center gap-6 text-xs list-none m-0 p-0";
const H2 = "text-sm font-bold text-white mb-4";

const footerDirJs =
  `(0,l.jsx)("nav",{"aria-label":"Site directory",className:${JSON.stringify(DIR_NAV_CLASS)},children:${JSON.stringify(
    footerDir.map(([t, l]) => ({ t, l }))
  )}.map(function dqFooterDir(e){return(0,l.jsxs)("div",{children:[(0,l.jsx)("h2",{className:${JSON.stringify(H2)},children:e.t}),(0,l.jsx)("ul",{className:${JSON.stringify(
    DIR_UL_CLASS
  )},children:e.l.map(e=>(0,l.jsx)("li",{children:(0,l.jsx)(o(),{href:e[1],className:z,children:e[0]})},e[1]))})]},e.t)})}),`;
const footerDirHtml =
  `<nav aria-label="Site directory" class="${DIR_NAV_CLASS}">` +
  footerDir
    .map(
      ([t, l]) =>
        `<div><h2 class="${H2}">${htmlEsc(t)}</h2><ul class="${DIR_UL_CLASS}">` +
        l.map(([label, href]) => `<li><a class="${LINK}" href="${href}/">${htmlEsc(label)}</a></li>`).join("") +
        `</ul></div>`
    )
    .join("") +
  `</nav>`;
const policyJs = `(0,l.jsx)("ul",{className:${JSON.stringify(POLICY_UL_CLASS)},children:${JSON.stringify(
  policyLinks
)}.map(e=>(0,l.jsx)("li",{children:(0,l.jsx)(o(),{href:e[1],className:z,children:e[0]})},e[1]))}),`;
const policyHtml =
  `<ul class="${POLICY_UL_CLASS}">` +
  policyLinks.map(([label, href]) => `<li><a class="${LINK}" href="${href}/">${htmlEsc(label)}</a></li>`).join("") +
  `</ul>`;

s.js('(0,l.jsx)("h5",{className:"text-sm font-bold text-white mb-4"', '(0,l.jsx)("h2",{className:"text-sm font-bold text-white mb-4"', {
  chunks: /^app\/layout-/, expect: (c) => c.js === 4, label: "footer: h5 → h2 (js)",
});
s.html(/<h5 class="text-sm font-bold text-white mb-4">([^<]*)<\/h5>/g, '<h2 class="text-sm font-bold text-white mb-4">$1</h2>', {
  expect: (c) => c.html >= 4 * 64, label: "footer: h5 → h2 (html)",
});
s.js('(0,l.jsx)("div",{className:"mt-10 flex flex-wrap items-center gap-4",children:D.map(', footerDirJs + '(0,l.jsx)("div",{className:"mt-10 flex flex-wrap items-center gap-4",children:D.map(', {
  chunks: /^app\/layout-/, expect: (c) => c.js === 1, label: "footer: directory (js)",
});
s.html('<div class="mt-10 flex flex-wrap items-center gap-4">', footerDirHtml + '<div class="mt-10 flex flex-wrap items-center gap-4">', {
  expect: (c) => c.html >= 64, label: "footer: directory (html)",
});
s.js('(0,l.jsxs)("div",{className:"mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-500",children:["Made with "', policyJs + '(0,l.jsxs)("div",{className:"mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-500",children:["Made with "', {
  chunks: /^app\/layout-/, expect: (c) => c.js === 1, label: "footer: policy links (js)",
});
s.html('<div class="mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">Made with ', policyHtml + '<div class="mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">Made with ', {
  expect: (c) => c.html >= 64, label: "footer: policy links (html)",
});

// =====================================================================
// 3. Mobile navigation: VoIP Solution dropdown (menu is client-only)
// =====================================================================
s.js(
  '(0,l.jsx)(o(),{href:"/voip-solution",onClick:P,className:"block w-full text-left font-bold text-slate-900 dark:text-white py-2",children:"VoIP Solution"})',
  '(0,l.jsxs)("div",{children:[(0,l.jsxs)("button",{type:"button","aria-expanded":"solutions"===M,onClick:()=>I("solutions"),className:"flex w-full items-center justify-between font-bold text-slate-900 dark:text-white py-2 cursor-pointer",children:["VoIP Solution",(0,l.jsx)(c.A,{className:"w-4 h-4 opacity-70 transition-transform ".concat("solutions"===M?"rotate-180":"")})]}),"solutions"===M&&(0,l.jsx)("ul",{className:"pl-3 pb-2 space-y-1 list-none m-0",children:[{label:"All VoIP Solutions",href:"/voip-solution"},...y.v2.items].map(e=>(0,l.jsx)("li",{children:(0,l.jsx)(o(),{href:e.href,onClick:P,className:"block py-1.5 text-sm text-slate-600 dark:text-slate-400",children:e.label})},e.href))})]})',
  { chunks: /^app\/layout-/, expect: (c) => c.js === 1, label: "mobile nav: VoIP Solution dropdown" }
);
s.js('{label:"Centers",href:"/voip-solutions-for-call-centers"}', '{label:"Call Centers",href:"/voip-solutions-for-call-centers"}', {
  expect: (c) => c.js >= 1, label: "nav: 'Centers' → 'Call Centers'",
});

// =====================================================================
// 4. Enquiry buttons that jumped to page sections → /contact
// =====================================================================
for (const [route, anchor] of [
  ["/services/voip/opensips/", "os-capabilities"],
  ["/services/mobile-web/web-development/", "wd-process"],
  ["/services/mobile-web/mobile-development/", "md-pillars"],
  ["/services/qa-testing-services/qa-automation/", "qa-auto-process"],
  ["/services/staff-augmentation/", "sa-why"],
]) {
  s.flight(`"href":"#${anchor}"`, '"href":"/contact"', { pages: route, expect: (c) => c.txt === 1, label: `contact button ${anchor} (flight)` });
  s.html(`href="#${anchor}"`, 'href="/contact/"', { pages: route, expect: (c) => c.html === 1, label: `contact button ${anchor} (html)` });
}

// =====================================================================
// 5. Contact page: broken banner image (404) removed; required-field note
// =====================================================================
s.flight(
  '["$","$Ld",null,{"src":"https://dialiqo.com/wp-content/uploads/2025/01/Contact-us-banner.jpg","alt":"","fill":true,"className":"object-cover object-center","sizes":"100vw","priority":true}],',
  "null,",
  { pages: "/contact/", expect: (c) => c.txt === 1, label: "contact banner (flight)" }
);
s.html(/<img alt="" decoding="async" data-nimg="fill" class="object-cover object-center" style="[^"]*" src="https:\/\/dialiqo\.com\/wp-content\/uploads\/2025\/01\/Contact-us-banner\.jpg"\/>/, "", {
  pages: "/contact/", expect: (c) => c.html === 1, label: "contact banner img (html)",
});
s.html('<link rel="preload" as="image" href="https://dialiqo.com/wp-content/uploads/2025/01/Contact-us-banner.jpg"/>', "", {
  pages: "/contact/", expect: (c) => c.html === 1, label: "contact banner preload (html)",
});
s.text("Your email address will not be published. Required fields are marked *", "We only use your details to reply to your enquiry. Fields marked * are required.", {
  pages: "/contact/", label: "contact: required-field note",
});

// =====================================================================
// 6. Enquiry form labels: required marker in the label, optional phone
// =====================================================================
for (const [rel, ch] of s.chunks) {
  if (!ch.src.includes('htmlFor:"home-name"')) continue;
  const m = ch.src.match(/placeholder:(\w+)\?"Your Number \*":"Your Number"/);
  if (!m) throw new Error("phone placeholder not found in " + rel);
  const req = m[1];
  const lbl = (id, from, to) =>
    s.js(`htmlFor:"${id}",className:"block text-xs font-semibold text-slate-400 mb-1.5",children:${from}`, `htmlFor:"${id}",className:"block text-xs font-semibold text-slate-400 mb-1.5",children:${to}`, {
      chunks: rel, expect: (c) => c.js === 1, label: `form label ${id} (${rel})`,
    });
  lbl("home-name", '"Name"', '"Name *"');
  lbl("home-email", '"Email"', '"Email *"');
  lbl("home-message", '"Message"', '"Message *"');
  lbl("home-phone", '"Phone Number"', `${req}?"Phone Number *":"Phone Number (optional)"`);
  s.js(m[0], 'placeholder:"Your phone number"', { chunks: rel, expect: (c) => c.js === 1, label: `form phone placeholder (${rel})` });
  s.js('placeholder:"Your Name *"', 'placeholder:"Your name"', { chunks: rel, expect: (c) => c.js === 1, label: `form name placeholder (${rel})` });
  s.js('placeholder:"Your Email *"', 'placeholder:"you@company.com"', { chunks: rel, expect: (c) => c.js === 1, label: `form email placeholder (${rel})` });
  // Privacy link under the submit button.
  s.js(/(\(0,(\w+)\.jsx\)\("button",\{type:"submit",disabled:\w+,className:"w-full rounded-xl bg-white text-slate-950[^}]*children:\w+\?"Sending\.\.\.":"SEND MESSAGE"\}\))/, (_m, btn, jsx) =>
    `${btn},(0,${jsx}.jsx)("p",{className:"text-xs text-slate-500",children:["By sending this form you agree to our ",(0,${jsx}.jsx)("a",{href:"/privacy-policy/",className:"underline hover:text-white",children:"Privacy Policy"}),"."]})`, {
    chunks: rel, expect: (c) => c.js === 1, label: `form privacy link (${rel})`,
  });
}
const lblHtml = (id, from, to) =>
  s.html(`<label for="${id}" class="block text-xs font-semibold text-slate-400 mb-1.5">${from}</label>`, `<label for="${id}" class="block text-xs font-semibold text-slate-400 mb-1.5">${to}</label>`, {
    expect: (c) => c.html >= 40, label: `form label ${id} (html)`,
  });
lblHtml("home-name", "Name", "Name *");
lblHtml("home-email", "Email", "Email *");
lblHtml("home-message", "Message", "Message *");
s.html('<label for="home-phone" class="block text-xs font-semibold text-slate-400 mb-1.5">Phone Number</label>', '<label for="home-phone" class="block text-xs font-semibold text-slate-400 mb-1.5">Phone Number *</label>', {
  pages: "/contact/", expect: (c) => c.html === 1, label: "form phone label (contact html)",
});
s.html('<label for="home-phone" class="block text-xs font-semibold text-slate-400 mb-1.5">Phone Number</label>', '<label for="home-phone" class="block text-xs font-semibold text-slate-400 mb-1.5">Phone Number (optional)</label>', {
  pages: (r) => r !== "/contact/", expect: (c) => c.html >= 40, label: "form phone label (html)",
});
s.html(/placeholder="Your Number(?: \*)?"/, 'placeholder="Your phone number"', { expect: (c) => c.html >= 40, label: "form phone placeholder (html)" });
s.html('placeholder="Your Name *"', 'placeholder="Your name"', { expect: (c) => c.html >= 40, label: "form name placeholder (html)" });
s.html('placeholder="Your Email *"', 'placeholder="you@company.com"', { expect: (c) => c.html >= 40, label: "form email placeholder (html)" });
s.html(/(<button type="submit"(?: disabled="")? class="w-full rounded-xl bg-white text-slate-950[^"]*">(?:SEND MESSAGE|Sending\.\.\.)<\/button>)/, '$1<p class="text-xs text-slate-500">By sending this form you agree to our <a href="/privacy-policy/" class="underline hover:text-white">Privacy Policy</a>.</p>', {
  expect: (c) => c.html >= 40, label: "form privacy link (html)",
});

// =====================================================================
// 7. Structured data: canonical (trailing-slash) URLs, ISO dates,
//    single LocalBusiness on Contact
// =====================================================================
const MONTHS = { January: 1, February: 2, March: 3, April: 4, May: 5, June: 6, July: 7, August: 8, September: 9, October: 10, November: 11, December: 12 };
const fixUrl = (u) =>
  typeof u === "string" && /^https:\/\/dialiqo\.com(\/[A-Za-z0-9\-/]*)?$/.test(u) && !u.endsWith("/") ? u + "/" : u;
const walkLd = (v) => {
  if (Array.isArray(v)) return v.map(walkLd);
  if (v && typeof v === "object") {
    for (const k of Object.keys(v)) {
      if (k === "datePublished" || k === "dateModified") {
        const m = typeof v[k] === "string" && v[k].match(/^([A-Z][a-z]+) (\d{1,2}), (\d{4})$/);
        if (m) v[k] = `${m[3]}-${String(MONTHS[m[1]]).padStart(2, "0")}-${m[2].padStart(2, "0")}`;
      } else if (typeof v[k] === "string") v[k] = fixUrl(v[k]);
      else v[k] = walkLd(v[k]);
    }
  }
  return v;
};
s.jsonld((d) => walkLd(d), { expect: (c) => c.html >= 90 && c.txt >= 90, label: "JSON-LD: trailing slashes + ISO dates" });
s.jsonld(
  (d) => (Array.isArray(d) && d.some((x) => x["@type"] === "BreadcrumbList") ? d.filter((x) => x["@type"] !== "LocalBusiness") : d),
  { pages: "/contact/", expect: (c) => c.html === 1 && c.txt === 1, label: "JSON-LD: drop duplicate LocalBusiness on Contact" }
);

// =====================================================================
// 8. Headings & landmarks
// =====================================================================
// Architecture diagram label is not a heading (it preceded the H1).
s.js('(0,l.jsx)("h4",{className:"font-bold text-base text-white",children:"Carrier SIP Telephony Fabric"})', '(0,l.jsx)("p",{className:"font-bold text-base text-white",children:"Carrier SIP Telephony Fabric"})', {
  expect: (c) => c.js === 1, label: "diagram h4 → p (js)",
});
s.html('<h4 class="font-bold text-base text-white">Carrier SIP Telephony Fabric</h4>', '<p class="font-bold text-base text-white">Carrier SIP Telephony Fabric</p>', {
  expect: (c) => c.html >= 35, label: "diagram h4 → p (html)",
});
// Articles: inner <main> becomes <article> (one main landmark per page).
s.js('(0,s.jsxs)("main",{className:"lg:col-span-9 space-y-12 order-1 lg:order-2"', '(0,s.jsxs)("article",{className:"lg:col-span-9 space-y-12 order-1 lg:order-2"', {
  chunks: /^6295-/, expect: (c) => c.js === 1, label: "article main → article (js)",
});
s.html(/<main class="lg:col-span-9 space-y-12 order-1 lg:order-2">([\s\S]*?)<\/main>/, '<article class="lg:col-span-9 space-y-12 order-1 lg:order-2">$1</article>', {
  pages: ARTICLES, expect: (c) => c.html === 6, label: "article main → article (html)",
});
// Blog index: visible H1, and content visible without JavaScript.
s.js("(0,s.jsx)(l.PY1.h2,{id:c,initial:{opacity:0,y:12}", '(0,s.jsx)("h1"===e.level?l.PY1.h1:l.PY1.h2,{id:c,initial:{opacity:0,y:12}', {
  chunks: /^6295-/, expect: (c) => c.js === 1, label: "section heading: level prop",
});
s.js('(0,s.jsx)(E.X,{eyebrow:"Research & Benchmarks",title:"Engineering Insights & Telecom Architecture"', '(0,s.jsx)(E.X,{level:"h1",eyebrow:"Research & Benchmarks",title:"Engineering Insights & Telecom Architecture"', {
  chunks: /^6295-/, expect: (c) => c.js === 1, label: "blog index: h1",
});
s.html(/<h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white"( style="[^"]*")?>Engineering Insights &amp; Telecom Architecture<\/h2>/, '<h1 class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white"$1>Engineering Insights &amp; Telecom Architecture</h1>', {
  pages: "/resources/", expect: (c) => c.html === 1, label: "blog index: h1 (html)",
});
s.js(/initial:\{opacity:0,y:\d+\}/g, "initial:!1", { chunks: /^6295-/, expect: (c) => c.js === 10, label: "blog: no hidden-until-JS entrance (js)" });
s.html(/ style="opacity:0;transform:translateY\(\d+px\)"/g, "", { pages: BLOG, expect: (c) => c.html >= 14 + 6 * 7, label: "blog: no hidden-until-JS entrance (html)" });

// =====================================================================
// 9. Articles: Markdown markers, fake comments, figure caption, read time,
//    links to related service pages
// =====================================================================
s.js(
  'e.paragraphs.map((e,t)=>(0,s.jsx)("p",{className:"text-base sm:text-lg leading-relaxed text-slate-700 dark:text-slate-300",children:e},t))',
  'e.paragraphs.map((e,t)=>(0,s.jsx)("p",{className:"text-base sm:text-lg leading-relaxed text-slate-700 dark:text-slate-300",children:e.split(/(\\*\\*[^*]+\\*\\*|`[^`]+`)/).filter(Boolean).map((e,t)=>e.startsWith("**")&&e.endsWith("**")&&e.length>4?(0,s.jsx)("strong",{children:e.slice(2,-2)},t):e.startsWith("`")&&e.endsWith("`")&&e.length>2?(0,s.jsx)("code",{className:"px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-sm font-mono",children:e.slice(1,-1)},t):e)},t))',
  { chunks: /^6295-/, expect: (c) => c.js === 1, label: "articles: render **bold** and `code` (js)" }
);
s.html(/(<p class="text-base sm:text-lg leading-relaxed text-slate-700 dark:text-slate-300">)([\s\S]*?)(<\/p>)/g, (_m, a, body, c) =>
  a +
  body
    .replace(/\*\*([^*<]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`<]+)`/g, '<code class="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-sm font-mono">$1</code>') +
  c, { pages: ARTICLES, expect: (c) => c.html >= 6, label: "articles: render **bold** and `code` (html)" });

const RELATED = {
  "architecting-sub-300ms-voice-ai": [["To connect FreeSWITCH or your SIP platform to real-time speech models, see our ", "AI Voicebot Connector", "/services/ai-voicebot-connector"]],
  "webrtc-opus-codec-tuning-low-bandwidth": [["Need help with browser or mobile calling quality? Explore our ", "WebRTC development services", "/voip-solution/webrtc-solutions"]],
  "building-multi-tenant-telecom-saas-kubernetes": [["Planning a multi-tenant voice platform? See our ", "custom VoIP development services", "/services/voip-development"]],
  "carrier-grade-sip-ddos-mitigation-ebpf": [["To protect your SIP edge in production, explore our ", "Session Border Controller development", "/voip-solution/session-border-controller"]],
  "kamailio-vs-opensips-enterprise-sbc": [
    ["Choosing Kamailio? See our ", "Kamailio development services", "/services/voip/kamailio-development-services"],
    ["Prefer OpenSIPS? Explore our ", "OpenSIPS development services", "/services/voip/opensips"],
  ],
  "securing-enterprise-llm-rag-pipelines": [["To build a secure, private AI assistant, see our ", "AI chatbot development services", "/services/ai-ml-development-services/chatbot-services"]],
};
const REL_SECTION = "p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3";
const REL_H2 = "text-lg font-bold text-slate-900 dark:text-white";
const REL_P = "text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed";
const REL_A = "font-semibold text-blue-600 dark:text-blue-400 hover:underline";
const relatedJs =
  `(e=>{let t=${JSON.stringify(RELATED)}[e];return t?(0,s.jsxs)("section",{className:${JSON.stringify(REL_SECTION)},children:[(0,s.jsx)("h2",{className:${JSON.stringify(REL_H2)},children:"Put this into practice"}),t.map(e=>(0,s.jsxs)("p",{className:${JSON.stringify(REL_P)},children:[e[0],(0,s.jsx)(q(),{href:e[2],className:${JSON.stringify(REL_A)},children:e[1]}),"."]},e[2]))]}):null})(Z.slug),`;
// Example discussion + header count are hidden (no comment backend); related links take their place.
s.js('(0,s.jsxs)("section",{id:"comments",', relatedJs + '!1&&(0,s.jsxs)("section",{id:"comments",', {
  chunks: /^6295-/, expect: (c) => c.js === 1, label: "articles: hide example comments, add service links (js)",
});
s.js('(0,s.jsxs)("span",{className:"flex items-center gap-1.5",children:[(0,s.jsx)(c.A,{className:"w-3.5 h-3.5 text-emerald-400"})," ",Z.commentsCount||4," Comments"]})', "!1", {
  chunks: /^6295-/, expect: (c) => c.js === 1, label: "articles: hide comment count (js)",
});
for (const [slug, lines] of Object.entries(RELATED)) {
  const html =
    `<section class="${REL_SECTION}"><h2 class="${REL_H2}">Put this into practice</h2>` +
    lines.map(([pre, label, href]) => `<p class="${REL_P}">${htmlEsc(pre)}<a class="${REL_A}" href="${href}/">${htmlEsc(label)}</a>.</p>`).join("") +
    `</section>`;
  s.html(/<section id="comments"[\s\S]*?<\/section>/, html, { pages: `/resources/${slug}/`, expect: (c) => c.html === 1, label: `articles: comments → service links (${slug})` });
}
s.html(/<span class="flex items-center gap-1\.5"><svg[^>]*text-emerald-400[^>]*>[\s\S]*?<\/svg> <!-- -->\d+<!-- --> Comments<\/span>/, "", {
  pages: ARTICLES, expect: (c) => c.html === 6, label: "articles: hide comment count (html)",
});
// Cover photos are decorative, not technical figures.
s.js('(0,s.jsx)("div",{className:"absolute bottom-4 left-4 right-4 text-xs font-mono text-cyan-300 bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-800",children:"Figure 1: Production Architecture Blueprint & Telemetry Pipeline"})', "null", {
  chunks: /^6295-/, expect: (c) => c.js === 1, label: "articles: drop 'Figure 1' caption (js)",
});
s.html('<div class="absolute bottom-4 left-4 right-4 text-xs font-mono text-cyan-300 bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-800">Figure 1: Production Architecture Blueprint &amp; Telemetry Pipeline</div>', "", {
  pages: ARTICLES, expect: (c) => c.html === 6, label: "articles: drop 'Figure 1' caption (html)",
});
s.js('(0,s.jsx)("img",{src:Z.coverImage,alt:Z.title,className:"w-full h-64 sm:h-[420px]', '(0,s.jsx)("img",{src:Z.coverImage,alt:"",className:"w-full h-64 sm:h-[420px]', {
  chunks: /^6295-/, expect: (c) => c.js === 1, label: "articles: decorative cover alt (js)",
});
s.html(/(<img src="[^"]*" )alt="[^"]*"( class="w-full h-64 sm:h-\[420px\])/, '$1alt=""$2', { pages: ARTICLES, expect: (c) => c.html === 6, label: "articles: decorative cover alt (html)" });
// Reading time from body word count (~200 wpm).
for (const [from, to] of [["12 min read", "3 min read"], ["11 min read", "1 min read"], ["10 min read", "1 min read"], ["9 min read", "1 min read"], ["8 min read", "1 min read"], ["7 min read", "1 min read"]]) {
  s.text(from, to, { label: `read time: ${from} → ${to}` });
}

// =====================================================================
// 10. Images: smaller shared background photo; 1200×630 social previews
// =====================================================================
s.text("photo-1556761175-4b46a572b786?auto=format&fit=crop&w=2000&q=80", "photo-1556761175-4b46a572b786?auto=format&fit=crop&w=1200&q=70", {
  expect: (c) => c.html >= 37, label: "background photo: 2000px → 1200px",
});
const ogFix = (u) => (/^https:\/\/images\.unsplash\.com\//.test(u) && !/[?&]h=\d/.test(u) ? u.replace(/([?&])w=1200/, "$1w=1200&h=630") : u);
s.flight(/("(?:og:image|twitter:image)","content":")([^"]+)(")/g, (_m, a, u, b) => a + ogFix(u) + b, { expect: (c) => c.txt >= 60, label: "og/twitter image 1200×630 (flight)" });
s.html(/(<meta (?:property="og:image"|name="twitter:image") content=")([^"]+)(")/g, (_m, a, u, b) => a + ogFix(u.replace(/&amp;/g, "&")).replace(/&/g, "&amp;") + b, {
  expect: (c) => c.html >= 60, label: "og/twitter image 1200×630 (html)",
});

// =====================================================================
// 11. Terms: SLA "attached" claim
// =====================================================================
s.text("Last Modified: January 10, 2026 | Enterprise SLA Terms Attached", "Last Modified: January 10, 2026 | Enterprise SLA available on request", { label: "terms: SLA header" });
s.text(
  "In the event of an SLA breach, customers receive service credits calculated according to our SLA schedule.",
  "In the event of an SLA breach, customers receive service credits under the SLA schedule in their signed service agreement. To request the current SLA schedule, email info@dialiqo.com.",
  { label: "terms: SLA schedule" }
);

// =====================================================================
// 12. Copy, grammar and terminology
// =====================================================================
const copy = [
  // Homepage
  ["Sessions Border Controller (SBC)", "Session Border Controller (SBC)"],
  ["WHAT WE DO?", "What We Do"],
  ["Build a high-skilled team with our comprehensive Staff Augmentation Services that ensure you achieve your business goals on time and keep you ahead of the innovation.", "Build a highly skilled team with our Staff Augmentation Services and meet your business goals on time."],
  ["QA Services That Ensure Highest Quality. Our performance oriented services make sure that your software delivers in an efficient, reliable and secure manner for your business needs.", "We test performance, reliability and security before release."],
  // About
  ["We are more than software programmers; we aim to achieve the desired solutions with our expertize. We help businesses", "Our engineers build VoIP software for businesses of all sizes. We help businesses"],
  ["Real Time Updates", "Real-Time Updates"],
  ["We ensure real time updates to your technology stack, to keep you stay ahead of the digital trends.", "We keep your software up to date as technology changes."],
  // Chatbot / VoIP development
  ["Don’t let unsatisfactory user interaction or unachieved salestargets harm your business. Learn how our progressive technological tools over complicate the customer space and analytically untangle them to reveal valuable opportunities to grow your business further.", "Don’t let poor customer interactions or missed sales targets hold your business back. Our chatbots answer common questions and route complex requests to your team."],
  ["We highly skilled developers have expertise in building customized VoIP solutions that exceed expectations and meet unique business needs.", "Our developers build VoIP software around your call flows and integrations."],
  ["FreeSWITCH,a leading", "FreeSWITCH, a leading"],
  ["high- performance", "high-performance"],
  ["our professionals can Integrate WebRTC", "our professionals can integrate WebRTC"],
  // FreeSWITCH / Asterisk
  ["Dialiqo’s FreeSWITCH Development empower businesses to create flexible and scalable VoIP solutions that meet diverse communication needs.", "Our FreeSWITCH services help businesses build flexible phone systems that meet diverse communication needs."],
  ["our Custom FreeSWITCH Solutions ensures a robust and reliable platform.", "our custom FreeSWITCH solutions provide a robust and reliable platform."],
  ["Our Asterisk development are used by businesses to operate as a standalone PBX system, or to bridge between traditional Time Division Multiplexing (TDM) PBXs and modern IP networks.", "We build standalone Asterisk systems and connect existing Time Division Multiplexing (TDM) PBXs to IP networks."],
  ["What is VoIP Asterisk development?", "Which Asterisk development services do you offer?"],
  // Technical terms
  ["Systerm Integration", "System Integration"],
  ["Stratrgic Expertise", "Strategic Expertise"],
  ["What is Kamailo?", "What is Kamailio?"],
  ["Where can we use Kamailo?", "Where can we use Kamailio?"],
  ["Can Kamailo integrate", "Can Kamailio integrate"],
  ["NAT Traversel", "NAT Traversal"],
  ["Softwitch", "Softswitch"],
  ["Smartswitch", "Softswitch"],
  ["ensuring compatibility and inoperability without", "ensuring compatibility and interoperability without"],
  ["Does VoIP Class 4 Softswitch needs regular maintenance?", "Does a VoIP Class 4 Softswitch need regular maintenance?"],
  // Headings
  ["Empower your business with more secured and reliable telecom network", "Give Your Business a More Secure, Reliable Telecom Network"],
  ["How Our Cloud-based VoIP Billing Works For Telecom Users And ISPs?", "How Does Cloud VoIP Billing Work for Telecom Providers and ISPs?"],
  ["How We Work?", "How We Work"],
  ["8 key pillars that define Us a strong Mobile App Design Agency", "Eight Principles That Guide Our Mobile App Design"],
  ["Get Reliability, Functionality, And Performance, With Our Trusted API Testing Services", "API Testing Services for Reliability, Functionality and Performance"],
  // US spelling (site declares en-US)
  ["dialling", "dialing"],
  ["routeing", "routing"],
  ["Routeing", "Routing"],
  ["travelling", "traveling"],
  ["synchronised", "synchronized"],
  ["organisations", "organizations"],
  ["organisation", "organization"],
  ["authorised", "authorized"],
  ["analysing", "analyzing"],
  ["enrolment", "enrollment"],
  ["Customisable", "Customizable"],
];
for (const [from, to] of copy) s.text(from, to, { label: `copy: ${from.slice(0, 50)}` });

// =====================================================================
// 13. Page titles and meta descriptions (shorter, topic first)
// =====================================================================
const META = {
  "/": ["Voice AI & Custom VoIP Development Company | Dialiqo", "Dialiqo builds custom VoIP platforms, AI voice agents and contact center software on FreeSWITCH, Asterisk, Kamailio and OpenSIPS."],
  "/about-us/": ["About Dialiqo | VoIP & AI Software Development Partner", "Meet Dialiqo, a VoIP and AI software development company in India and the USA building scalable telecom platforms for businesses worldwide."],
  "/contact/": ["Contact Dialiqo | Talk to a VoIP & Voice AI Expert", "Talk to Dialiqo’s VoIP and AI architects about your SIP platform, contact center or AI voice agent project. We reply within 24 hours."],
  "/cookie-policy/": ["Cookie Policy | Dialiqo", "How Dialiqo uses cookies and local storage, and how to change your preferences under GDPR, CCPA and other privacy laws."],
  "/privacy-policy/": ["Privacy Policy | Dialiqo", "How Dialiqo Technologies LLP collects, protects and uses personal data, including voice and AI data, and the rights you have over it."],
  "/terms-conditions/": ["Terms & Conditions | Dialiqo", "The terms and conditions that govern Dialiqo Technologies LLP’s AI software, custom VoIP development and telecom services."],
  "/hire-asterisk-developers/": ["Hire Asterisk Developers | Dialiqo", "Hire Asterisk developers for PJSIP migration, custom dialplans, WebRTC and CRM integrations, and upgrades of legacy Asterisk systems."],
  "/hire-freeswitch-developers/": ["Hire FreeSWITCH Developers | Dialiqo", "Hire FreeSWITCH developers to build custom call flows, conferencing, IVR and SIP integrations for your contact center or CPaaS platform."],
  "/hire-kamailio-developers/": ["Hire Kamailio Developers | Dialiqo", "Hire Kamailio developers for custom SIP routing scripts, load balancing, failover, WebSocket/TLS security and SBC integration."],
  "/hire-open-sips-developers/": ["Hire OpenSIPS Developers | Dialiqo", "Hire OpenSIPS developers for carrier-grade SIP routing, Class 4/5 softswitches, SIP trunking and MVNO platforms."],
  "/hire-voip-developers/": ["Hire VoIP Developers | SIP, WebRTC & Voice AI | Dialiqo", "Hire VoIP developers to build SIP and WebRTC platforms, AI IVR and real-time voice AI agents, as a dedicated or project-based team."],
  "/hire-webrtc-developers/": ["Hire WebRTC Developers | Dialiqo", "Hire WebRTC developers for browser calling, softphone apps, SFUs such as mediasoup and Janus, TURN/STUN setup and CRM call center desktops."],
  "/products/contact-center-solutions/": ["Contact Center Software & AI Call Center Solutions | Dialiqo", "Omnichannel contact center software with AI voice agents, predictive dialers and WebRTC softphones, without per-seat lock-in."],
  "/products/voip-billing-solution/": ["VoIP Billing Software for Telecoms & ISPs | Dialiqo", "Custom VoIP billing for calls, SMS and data with real-time rating and invoicing. Integrates with FreeSWITCH, Kamailio, OpenSIPS and Asterisk."],
  "/resources/": ["Voice AI & Telecom Engineering Blog | Dialiqo", "Engineering guides on real-time voice AI, private LLM pipelines, Kamailio and OpenSIPS routing, and telecom platforms on Kubernetes."],
  "/resources/architecting-sub-300ms-voice-ai/": ["How to Build Sub-300ms Voice AI Agents Over SIP | Dialiqo", "How to keep AI voice agents under 300ms latency, from G.711 and Opus audio handling to FreeSWITCH WebSocket streaming and live speech models."],
  "/resources/building-multi-tenant-telecom-saas-kubernetes/": ["Multi-Tenant Telecom SaaS on Kubernetes | Dialiqo", "How to run multi-tenant UCaaS, MVNO and voice AI platforms on Kubernetes with stateful media proxies, tenant namespaces and SIP telemetry."],
  "/resources/carrier-grade-sip-ddos-mitigation-ebpf/": ["SIP DDoS Mitigation with eBPF and XDP | Dialiqo", "How to keep SIP servers and voice AI gateways online during flood attacks by combining XDP kernel filtering with Kamailio, OpenSIPS and FreeSWITCH."],
  "/resources/kamailio-vs-opensips-enterprise-sbc/": ["Kamailio vs OpenSIPS for Enterprise SBCs | Dialiqo", "Kamailio or OpenSIPS for your SBC, SIP proxy or softswitch? A comparison of routing throughput, failover, scripting and WebRTC support."],
  "/resources/securing-enterprise-llm-rag-pipelines/": ["Securing Enterprise LLM RAG Pipelines | Dialiqo", "How to stop prompt injection in emails, tickets and documents from hijacking AI agents, with input sanitization, metadata ACLs and human review."],
  "/resources/webrtc-opus-codec-tuning-low-bandwidth/": ["WebRTC Opus Tuning for Low-Bandwidth Networks | Dialiqo", "How to tune WebRTC and the Opus codec for clear calls on weak mobile networks in telehealth, contact center and UCaaS apps."],
  "/services/ai-ml-development-services/": ["AI & Machine Learning Development Services | Dialiqo", "Private LLMs, enterprise RAG systems, predictive ML models and AI workflow automation, built for data privacy and measurable ROI."],
  "/services/ai-ml-development-services/chatbot-services/": ["AI Chatbot Development Services | Dialiqo", "Custom RAG chatbots and AI agents for web and WhatsApp, connected to your CRM and databases to automate support and lead qualification."],
  "/services/ai-ml-development-services/sentiment-analysis/": ["AI Sentiment Analysis Development | Dialiqo", "Custom NLP and speech-to-text sentiment models that turn calls, chats, emails and reviews into customer insights inside your CRM."],
  "/services/ai-voicebot-connector/": ["AI Voicebot Connector for SIP & FreeSWITCH | Dialiqo", "Connect your softswitch to real-time speech-to-speech AI models. Our SIP-to-WebSocket connector streams Opus/PCM audio with under 300ms latency."],
  "/services/mobile-web/": ["Web & Mobile App Development for Telecom | Dialiqo", "Custom SIP softphones, WebRTC calling apps, MVNO self-care portals and web consoles for telecom operators and startups."],
  "/services/mobile-web/mobile-development/": ["Mobile App Development Company | Dialiqo", "Secure iOS, Android and Flutter apps with real-time WebRTC calling, offline sync and AI features, built by Dialiqo’s mobile team."],
  "/services/mobile-web/web-development/": ["Web Development Services | Dialiqo", "Full-stack web development for SaaS platforms, CRM and LLM integrations, and fast, scalable web applications."],
  "/services/qa-testing-services/": ["VoIP & Software QA Testing Services | Dialiqo", "QA testing for VoIP platforms, APIs and applications: SIP load testing, call quality (MOS) checks, test automation and failover tests."],
  "/services/qa-testing-services/api-testing-services/": ["API Testing Services | Dialiqo", "API testing for security, functionality and performance, covering OAuth 2.0/JWT, rate limiting, schema validation and peak load."],
  "/services/qa-testing-services/qa-automation/": ["QA Automation Services | Dialiqo", "Automated regression testing for web, mobile, WebRTC and AI applications, integrated into your CI/CD pipeline."],
  "/services/qa-testing-services/voip-testing-services/": ["VoIP Testing Services | Dialiqo", "VoIP testing for FreeSWITCH, Kamailio, OpenSIPS and Asterisk systems: load and concurrency, TLS/SRTP security and CDR billing accuracy."],
  "/services/staff-augmentation/": ["Telecom & VoIP Staff Augmentation | Dialiqo", "Add vetted VoIP, SIP, SBC, DevOps and software engineers to your team, working to your schedule and roadmap."],
  "/services/voip-development/": ["Custom VoIP Software Development | Dialiqo", "Custom VoIP software development with FreeSWITCH, Asterisk, Kamailio, OpenSIPS and WebRTC, from SIP applications to mobile softphones."],
  "/services/voip/asterisk/": ["Asterisk Development & Consulting Services | Dialiqo", "Asterisk development for custom dialplans, FreePBX and VICIdial customization, SIP trunking, CRM integration and high-availability clusters."],
  "/services/voip/freeswitch-development/": ["FreeSWITCH Development Services | Dialiqo", "FreeSWITCH development for cloud PBX, contact center and CPaaS platforms: ESL automation, SIP trunking, ASR/TTS streaming and support."],
  "/services/voip/kamailio-development-services/": ["Kamailio Development Services | Dialiqo", "Custom Kamailio SIP development, RTPEngine SBCs, Class 4 softswitches and WebRTC gateways for high-volume SIP traffic."],
  "/services/voip/opensips/": ["OpenSIPS Development Services | Dialiqo", "OpenSIPS development for SIP proxies, multi-tenant SBCs, STIR/SHAKEN authentication and real-time billing APIs."],
  "/voip-consulting/": ["VoIP Consulting Services | Dialiqo", "VoIP consulting for architecture reviews, performance tuning, SIP security and choosing between Asterisk, FreeSWITCH, Kamailio and OpenSIPS."],
  "/voip-migration/": ["VoIP Migration Services | Dialiqo", "Move legacy phone systems to cloud VoIP and WebRTC with a low-risk migration plan, rollback options and post-cutover support."],
  "/voip-solution/": ["Custom VoIP Solutions | Dialiqo", "Custom VoIP platforms that unify voice, video, messaging and AI phone agents, with secure TLS/SRTP calling, IVR and real-time analytics."],
  "/voip-solution/class-4-softswitch-solution/": ["Class 4 Softswitch Development | Dialiqo", "Carrier-grade Class 4 softswitches on Kamailio, OpenSIPS and RTPEngine, with dynamic LCR, real-time billing and fraud protection."],
  "/voip-solution/class-5-softswitch-solutions/": ["Class 5 Softswitch Development | Dialiqo", "Multi-tenant Class 5 softswitches for retail VoIP and hosted PBX, with real-time billing, WebRTC softphones and AI IVR."],
  "/voip-solution/interactive-voice-response-solutions/": ["AI IVR Development & IVR Solutions | Dialiqo", "Custom AI IVR and DTMF phone menus with speech recognition, CRM self-service and smart call routing."],
  "/voip-solution/mobile-virtual-network-operator-solution/": ["MVNO Software Development | Dialiqo", "MVNO software for travel eSIMs, IoT and niche mobile brands, with QR activation, multi-IMSI switching, real-time rating and APIs."],
  "/voip-solution/mvno-billing-solution/": ["MVNO Billing Software | Dialiqo", "Convergent MVNO billing for voice, SMS, data and eSIM plans, with prepaid and postpaid rating, multi-currency invoicing and CRM sync."],
  "/voip-solution/session-border-controller/": ["Session Border Controller (SBC) Development | Dialiqo", "Custom SBCs that connect WebRTC softphones, Microsoft Teams Direct Routing and SIP trunks, with transcoding, header normalization and load balancing."],
  "/voip-solution/unified-communications-solutions/": ["Unified Communications (UCaaS) Solutions | Dialiqo", "A cloud UCaaS platform with HD calling, video meetings, presence, SSO provisioning, AI call summaries and global SIP trunking."],
  "/voip-solution/webrtc-solutions/": ["WebRTC Development Services | Dialiqo", "WebRTC development that connects browser clients to SIP trunks, with Kamailio/OpenSIPS WSS gateways, RTPEngine and FreeSWITCH."],
  "/voip-solutions-for-call-centers/": ["Call Center Software & AI Voicebots | Dialiqo", "Cloud contact center software with AI IVR, omnichannel routing, agent assist, call recording and CRM integration for high-volume teams."],
  "/voip-solutions-for-ecommerce/": ["VoIP & AI Voice Agents for Ecommerce | Dialiqo", "Ecommerce VoIP and AI voice agents that handle order updates, COD confirmations, VIP routing and seasonal call spikes."],
  "/voip-solutions-for-education/": ["VoIP and AI Voice Agents for Education | Dialiqo", "Cloud VoIP, AI admissions voice agents, emergency paging and WebRTC apps with SIS/CRM sync for schools, universities and EdTech."],
  "/voip-solutions-for-enterprises/": ["Enterprise VoIP & AI Communication Software | Dialiqo", "Unify voice, video, messaging and contact centers across global offices, with SSO provisioning, Teams Direct Routing and a 99.999% SLA."],
  "/voip-solutions-for-fintech/": ["VoIP & AI Voice Agents for FinTech | Dialiqo", "PCI-ready cloud VoIP, private LLM voice agents, DTMF masking and compliant call recording for FinTechs and neobanks."],
  "/voip-solutions-for-healthcare/": ["Healthcare VoIP & AI Patient Scheduling | Dialiqo", "BAA-backed VoIP for clinics, dental offices and urgent care, with on-call routing, automated reminders and EHR screen pops."],
  "/voip-solutions-for-hotels/": ["Hotel VoIP & AI Receptionist Software | Dialiqo", "Hotel phone systems and multilingual AI voice agents that handle room requests, concierge questions and front-desk queues 24/7."],
  "/voip-solutions-for-insurance/": ["VoIP & AI Voice Agents for Insurance | Dialiqo", "Encrypted WebRTC calling, AI claims intake and private LLM voice workflows for insurance carriers and brokerages."],
  "/voip-solutions-for-logistics/": ["VoIP & AI Dispatch Software for Logistics | Dialiqo", "Custom VoIP, AI dispatch voice agents, number masking and WebRTC driver apps with TMS sync for 3PLs, carriers and brokers."],
  "/voip-solutions-for-real-estate/": ["Real Estate VoIP & AI Receptionist Software | Dialiqo", "Local presence dialing, 24/7 AI voice agents, call recording and CRM sync with Follow Up Boss or HubSpot for real estate brokerages."],
  "/voip-solutions-for-recruitment/": ["VoIP & AI Phone Screening for Recruitment | Dialiqo", "Cloud VoIP, AI phone-screening agents, power dialers and softphones with Bullhorn, Greenhouse and Workday sync for staffing agencies."],
  "/voip-solutions-for-saas-companies/": ["VoIP & AI Voice Agents for SaaS Companies | Dialiqo", "Sales calling for SaaS teams with local presence dialing, voicemail drop, AI transcription and automatic Salesforce, Pipedrive and Zendesk logging."],
  "/voip-solutions-for-telecom/": ["Telecom & ISP Software | Cloud VoIP | Dialiqo", "Voice AI, white-label UCaaS, SIP trunking and contact center software that helps ISPs and carriers cut support costs."],
  "/voip-solutions-for-travel-agencies/": ["VoIP & AI Voice Agents for Travel Agencies | Dialiqo", "Lower international calling costs and automate bookings and 24/7 traveler support with VoIP and voice AI for agencies and tour operators."],
};
const readMeta = (route) => {
  const flight = s.page(route).rows.map((r) => r.text).join("");
  const t = flight.match(/\["\$","title","0",\{"children":("(?:[^"\\]|\\.)*")\}\]/);
  const d = flight.match(/\{"name":"description","content":("(?:[^"\\]|\\.)*")\}/);
  if (!t || !d) throw new Error("metadata not found for " + route);
  return [JSON.parse(t[1]), JSON.parse(d[1])];
};
for (const [route, [title, desc]] of Object.entries(META)) {
  if (title.length > 60) throw new Error(`title too long (${title.length}) for ${route}`);
  if (desc.length > 160) throw new Error(`description too long (${desc.length}) for ${route}`);
  const [oldTitle, oldDesc] = readMeta(route);
  s.text(oldTitle, title, { pages: route, js: false, label: `title ${route}` });
  s.text(oldDesc, desc, { pages: route, js: false, label: `description ${route}` });
}

s.report();
s.save();
