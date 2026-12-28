/**
 * Homepage copy (Dec 2026 content update). Used by scripts/update-homepage-content.mjs.
 */

export const HERO = {
  title: "Build Your Own AI-Powered VoIP & Telecom Platform Without Vendor Lock-in",
  subtitle:
    "From sub-300ms AI voice agent development to carrier-grade FreeSWITCH, Asterisk, Kamailio, and OpenSIPS engineering\u2014we build custom communication infrastructure for global enterprises across India, the USA, and the UAE.",
  primaryCta: "Book a Technical Architecture Call",
  secondaryCta: "Explore Solutions",
  // Trust strip (replaces the VoIP / WebRTC / SIP / Voice AI / Mobile / 24/7 chips)
  trust: [
    { value: "20+", label: "Years Experience" },
    { value: "50+", label: "VoIP & AI Engineers" },
    { value: "57+", label: "Carrier-Grade Deployments" },
    { value: "Sub-300ms", label: "Voice AI Latency" },
  ],
};

// "Our Services" section: six cards, in order. `icon` = existing card icon to use.
export const SERVICES = {
  title: "End-to-End VoIP Software & Voice AI Development Services",
  items: [
    {
      title: "Custom VoIP Platform Development & Telecom Infrastructure",
      desc: "We don\u2019t just deploy off-the-shelf scripts. As a custom VoIP development company, we engineer high-volume SIP trunking software, custom SBC development, Class 4/5 softswitches, and telecom BSS/OSS software development built to handle thousands of concurrent calls with zero downtime.",
      href: "/services/voip-development",
      icon: "phone",
    },
    {
      title: "Conversational Voice AI & AI Agent Development",
      desc: "Automate inbound and outbound calling with human-like clarity. Our AI voicebot development services combine custom ASR/TTS engines, speech-to-speech AI, real-time voice AI APIs, and LLM/RAG integration to build multilingual AI receptionists, AI calling agents, and AI voice agents for contact centers.",
      href: "/services/ai-voicebot-connector",
      icon: "mic",
    },
    {
      title: "AI-Powered Contact Center & Omnichannel Solutions",
      desc: "Replace rigid legacy dialers with custom contact center software. We build cloud contact center platforms, predictive dialer software, custom IVR & AI IVR development, and deep call center CRM integrations across voice, chat, WhatsApp, and email.",
      href: "/products/contact-center-solutions",
      icon: "network",
    },
    {
      title: "WebRTC, Mobile VoIP & Telecom API Integration",
      desc: "Launch browser-based calling and cross-platform softphones with HD audio. Our team delivers WebRTC SIP integration, Flutter VoIP application development, custom SIP softphones, and telecom API integration services that connect cleanly with your existing ERP or CRM.",
      href: "/voip-solution/webrtc-solutions",
      icon: "radio",
    },
    {
      title: "MVNO, eSIM & VoIP Billing Software Development",
      desc: "Monetize telecom services at scale. We engineer real-time VoIP billing platforms, telecom charging systems, MVNO software, telecom provisioning tools, and eSIM aggregator/MVNE platforms designed for modern telecom operators.",
      href: "/voip-solution/mvno-billing-solution",
      icon: "cloud",
    },
    {
      title: "Private LLM, RAG Chatbots & Business Process Automation",
      desc: "Keep sensitive enterprise data off public clouds. We offer private LLM deployment, local LLM integration, RAG chatbot development, and enterprise AI agent development to automate complex workflows safely inside your own infrastructure.",
      href: "/services/ai-ml-development-services/chatbot-services",
      icon: "code-xml",
    },
  ],
};

// New section, placed right after "Our Services".
export const WHY = {
  title: "Why Global Companies Choose Dialiqo Technologies LLP",
  subtitle: "Why Enterprises in India, the USA & the UAE Partner With Dialiqo",
  items: [
    {
      icon: "code-xml",
      title: "You Own 100% of the Source Code",
      desc: "No per-seat SaaS taxes or hidden minute markups. Once built, your custom VoIP platform and AI voice agent stack belong completely to you.",
    },
    {
      icon: "gauge",
      title: "Sub-300ms Latency Architecture",
      desc: "Real conversations break when AI lags. We tune our SIP routing, WebRTC media bridges, and streaming ASR/TTS pipelines so callers never feel like they are talking to a slow bot.",
    },
    {
      icon: "globe",
      title: "Global Delivery, Local Presence",
      desc: "With engineering headquarters in Ahmedabad, India and client presence in Fremont, California (USA), we deliver enterprise VoIP software solutions across the USA, UAE, UK, and India with 24/7 DevOps and QA testing support.",
    },
    {
      icon: "shield-check",
      title: "Security & QA Baked In",
      desc: "Automated SIP load testing, API security audits, DoS protection on custom SBCs, and private LLM deployment keep your customer data locked down.",
    },
  ],
};

// New FAQ section, placed right before "Ready To Get Started?" (also emitted as FAQPage JSON-LD).
export const FAQS = [
  {
    question: "What does Dialiqo Technologies LLP specialize in?",
    answer:
      "Dialiqo Technologies LLP is a VoIP software development company and AI voice agent development company specializing in custom telecom platforms, sub-300ms Voice AI, WebRTC applications, contact center software, and MVNO billing systems built on FreeSWITCH, Asterisk, Kamailio, and OpenSIPS.",
  },
  {
    question: "Can you integrate AI voice agents with my existing Asterisk or FreeSWITCH PBX?",
    answer:
      "Yes. We specialize in AI voice agent integration and Asterisk/FreeSWITCH API development. We connect low-latency streaming speech-to-text, LLM/RAG workflows, and text-to-speech engines directly to your existing SIP trunks, PBX, or CRM without ripping out your current phone infrastructure.",
  },
  {
    question: "Do you provide dedicated VoIP developers for outsourcing?",
    answer:
      "Yes. Companies looking for VoIP software development outsourcing can hire dedicated VoIP developers, WebRTC engineers, AI/ML specialists, and QA automation experts from Dialiqo on flexible monthly or project-based models.",
  },
  {
    question: "Where are Dialiqo\u2019s VoIP and AI development services available?",
    answer:
      "Dialiqo serves startups, SMBs, and global enterprises as a VoIP development company in India, the USA, and the UAE, delivering carrier-grade telecom and conversational AI platforms worldwide.",
  },
  {
    question: "How is a custom VoIP platform better than using third-party SaaS calling tools?",
    answer:
      "A custom VoIP platform eliminates recurring per-agent licensing fees, gives you full ownership of call data and private LLM deployments, supports high-volume carrier routing, and lets you customize every layer of IVR, billing, and CRM automation.",
  },
];
