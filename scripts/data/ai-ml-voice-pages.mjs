/**
 * Copy for the AI-ML "Text to Speech" and "Speech to Text" service pages.
 * Same shape as the chatbot page data (_archive/next-src/lib/chatbotPageData.ts),
 * because both pages are cloned from /services/ai-ml-development-services/chatbot-services/.
 *
 * Fixed-length lists (must match the chatbot layout): features.items = 8,
 * whyHire.items = 6, best.steps = 5, pillars.items = 4. FAQ count and bullets are free.
 */

export const TTS_PAGE = {
  slug: "text-to-speech-services",
  // intro "Learn More" button: opens the matching EBMA AI product page in a new tab
  learnMoreUrl: "https://ebma.ai/products/text-to-speech.html",
  crumb: "Text to Speech",
  navLabel: "Text to Speech",
  serviceName: "Text to Speech Development Services",
  seo: {
    title: "Text to Speech (TTS) Development Services | Dialiqo",
    description:
      "Natural-sounding text to speech for IVR, voicebots and apps. Dialiqo builds custom TTS voices, SSML pipelines and low-latency streaming for Asterisk, FreeSWITCH and the web.",
  },
  hero: {
    title: "Give Your Business a Voice with Natural, Human-Like Text to Speech",
    description:
      "Robotic IVR prompts and flat, synthetic voices push callers away. Dialiqo builds text to speech solutions that turn any text into clear, expressive speech in the languages and accents your customers use, ready for phone systems, voicebots, mobile apps and websites. Update a prompt in seconds instead of booking a studio, and let every customer hear a voice that sounds like your brand.",
  },
  intro: {
    title: "Text to Speech Services Built for Real-Time Customer Conversations",
    paragraphs: [
      "Most businesses still rely on pre-recorded audio files for IVR menus, announcements and notifications. Every change means a new recording session, and personalised messages such as account balances, order updates or appointment times are close to impossible to record in advance.",
      "Neural text to speech removes that limit. At Dialiqo we combine modern neural voice models with our deep telephony experience to generate speech on demand, stream it with low latency and play it directly into calls on Asterisk, FreeSWITCH or your cloud contact center. The result is dynamic, personalised audio that stays consistent across every channel, without a recording studio.",
    ],
  },
  features: {
    title: "8 essential features of our Text to Speech solutions",
    description:
      "Text to speech has moved far beyond the monotone voices of early speech synthesis. Today\u2019s neural models capture rhythm, emphasis and emotion, and can be tuned to match your brand. We do not just plug in a voice API; we design the full pipeline around it, from text normalisation and pronunciation rules to caching, streaming and audio delivery, so the speech your customers hear is accurate, fast and dependable at scale.",
    items: [
      "Neural, Human-Like Voices",
      "Multilingual and Regional Accent Support",
      "SSML Control for Pitch, Pace and Pauses",
      "Custom Brand Voice and Voice Cloning",
      "Low-Latency Streaming Synthesis",
      "Telephony-Ready Audio (8 kHz / 16 kHz)",
      "Custom Pronunciation Lexicons",
      "Cloud, On-Premise or Hybrid Deployment",
    ],
  },
  whyHire: {
    title: "Why should you hire a Text to Speech development company?",
    items: [
      {
        title: "Dynamic IVR and Voice Prompts",
        desc: "Replace static recordings with prompts generated on the fly. Menus, holiday messages and personalised details such as names, amounts and dates are synthesised in real time, so your IVR can change as fast as your business does, without re-recording a single file.",
      },
      {
        title: "Voices That Match Your Brand",
        desc: "We help you choose, fine-tune or build a voice that reflects your brand personality, whether that is warm and reassuring for healthcare or crisp and confident for finance. With the speaker\u2019s documented consent, we can also create a custom voice from your own voice talent.",
      },
      {
        title: "Natural Voicebot Responses",
        desc: "A voicebot is only as good as its voice. We pair TTS with your conversational AI so answers are spoken naturally, with the right pauses and emphasis, and with streaming playback that starts speaking in a fraction of a second instead of after an awkward silence.",
      },
      {
        title: "Accessibility and Content Narration",
        desc: "Make websites, e-learning courses, documents and mobile apps accessible to users with visual impairments or reading difficulties by converting written content into clear, listenable audio on demand.",
      },
      {
        title: "Seamless Telephony Integration",
        desc: "With our background in VoIP, we connect TTS directly to Asterisk, FreeSWITCH, Kamailio-based platforms, contact center suites and WebRTC apps, delivering audio in the codecs and sample rates your network expects.",
      },
      {
        title: "Multilingual Customer Reach",
        desc: "Serve customers in English, Hindi, Spanish, Arabic and many other languages from a single platform. We handle language selection, mixed-language text and regional pronunciation so every caller hears speech that sounds local.",
      },
    ],
  },
  best: {
    title: "What makes Dialiqo the right Text to Speech development partner?",
    description:
      "We sit at the intersection of speech AI and real-time communications. Our team understands both neural voice models and the realities of production telephony, such as codecs, jitter, latency budgets and concurrent call volumes, so the TTS solutions we deliver sound great in a demo and keep performing on thousands of live calls.",
    steps: [
      "Deep VoIP and telephony expertise",
      "Vendor-neutral choice of TTS engines",
      "Custom voice and pronunciation tuning",
      "Secure, compliant data handling",
      "Ongoing monitoring and support",
    ],
  },
  ctaBand: {
    title: "Turn Every Word Into a Natural Voice Experience Your Customers Will Trust.",
  },
  pillars: {
    title: "Our 4 Pillars of Text to Speech Services",
    items: [
      {
        title: "Work Transparency",
        paragraphs: [
          "From voice selection to go-live, you see every step. We share voice samples early, agree on pronunciation and quality benchmarks together, and give you regular demos and progress reports, so there are no surprises about how your application will sound.",
        ],
      },
      {
        title: "Source Code Authorization",
        paragraphs: [
          "You own what we build for you. The integration code, SSML templates, pronunciation lexicons and deployment scripts are handed over in full, giving you the freedom to change engines, extend features or bring development in-house whenever you choose.",
        ],
      },
      {
        title: "Agile Development Process",
        paragraphs: [
          "We work in short, focused iterations. Starting with a working prototype built on your real prompts and content, we gather feedback from your team and callers, tune voices and pronunciations, and expand features step by step until the solution fits your business precisely.",
        ],
      },
      {
        title: "Post Deployment Services",
        paragraphs: [
          "After launch we monitor latency, availability and audio quality, keep voices and language models up to date, and refine pronunciation as new product names and terms appear. Our support team stays on hand to scale capacity as your call and content volumes grow.",
        ],
      },
    ],
  },
  automated: {
    title: "Automated Voice Communication with Text to Speech",
    description:
      "Text to speech lets businesses automate a large share of their spoken communication without losing the human touch. Appointment reminders, payment alerts, delivery updates, OTP calls and outbound campaigns can all be generated from your existing data and delivered as natural speech, at any time of day and in the caller\u2019s preferred language. Inside the contact center, TTS powers self-service IVR flows and voicebots that resolve routine requests instantly and free agents to focus on complex conversations. Because every message is generated from text, updates take minutes instead of days, content stays consistent across channels, and costs remain predictable as volumes grow.",
  },
  faqs: [
    {
      question: "What is text to speech and how does it work?",
      answer: "Text to speech (TTS) converts written text into spoken audio. A modern neural TTS system works in a few stages:",
      bullets: [
        "Text Normalisation: Expanding numbers, dates, currencies and abbreviations into words",
        "Linguistic Analysis: Working out pronunciation, stress and sentence structure",
        "Acoustic Modelling: A neural network predicts how the speech should sound",
        "Vocoder: Generating the final audio waveform from that prediction",
        "Delivery: Streaming or saving the audio in the format your application needs",
      ],
    },
    {
      question: "Which business use cases benefit most from text to speech?",
      answer: "Common use cases include:",
      bullets: [
        "IVR Menus and Announcements: Dynamic prompts without studio recordings",
        "Voicebots and AI Agents: Natural spoken responses in real time",
        "Outbound Notifications: Reminders, alerts, OTPs and payment calls",
        "E-Learning and Training: Narrated courses and content in many languages",
        "Accessibility: Reading websites, apps and documents aloud",
        "Media and Publishing: Audio versions of articles, news and product content",
      ],
    },
    {
      question: "Can you create a custom voice for our brand?",
      answer: "Yes. Depending on your goals and budget, we can:",
      bullets: [
        "Select and Tune a Stock Voice: Adjust pitch, speed and style to suit your brand",
        "Build a Custom Neural Voice: Train a unique voice from recordings of your chosen voice talent",
        "Clone a Voice With Consent: Only with explicit, documented permission from the speaker",
        "Define Pronunciation Rules: Get brand names, product codes and local terms right every time",
      ],
    },
    {
      question: "Do you support multiple languages and accents?",
      answer: "Yes. Our TTS solutions support:",
      bullets: [
        "Major Global Languages: English, Spanish, French, German, Arabic and more",
        "Indian Languages: Hindi, Gujarati, Tamil, Marathi and more, depending on the chosen engine",
        "Regional Accents: Such as US, UK, Australian and Indian English",
        "Mixed-Language Content: Text that combines languages, such as Hinglish",
        "Automatic Voice Selection: Choosing the right voice based on the caller or content",
      ],
    },
    {
      question: "Can text to speech be integrated with our existing phone system?",
      answer: "Absolutely. With our VoIP background, we integrate TTS with:",
      bullets: [
        "Asterisk and FreeSWITCH: Real-time playback inside dialplans and call flows",
        "Contact Center Platforms: IVR, queues and outbound dialers",
        "Voicebots and Conversational AI: Streaming speech for natural, low-latency replies",
        "WebRTC and Mobile Apps: In-browser and in-app voice experiences",
        "CRMs and Business Systems: Personalised messages generated from your own data",
      ],
    },
    {
      question: "How do you ensure quality, security and data privacy?",
      answer: "We follow a structured approach to quality and security:",
      bullets: [
        "Pronunciation Testing: Reviewing output against your real content before launch",
        "Latency Benchmarks: Measuring time-to-first-audio under realistic call loads",
        "Encrypted Data Handling: Protecting text and audio in transit and at rest",
        "On-Premise Options: Keeping sensitive content inside your own infrastructure",
        "Compliance Support: Aligning with GDPR, HIPAA and industry requirements where applicable",
      ],
    },
  ],
};

export const STT_PAGE = {
  slug: "speech-to-text-services",
  // intro "Learn More" button: opens the matching EBMA AI product page in a new tab
  learnMoreUrl: "https://ebma.ai/products/speech-to-text.html",
  crumb: "Speech to Text",
  navLabel: "Speech to Text",
  serviceName: "Speech to Text Development Services",
  seo: {
    title: "Speech to Text (STT) Development Services | Dialiqo",
    description:
      "Accurate, real-time speech to text for calls, meetings and voice apps. Dialiqo builds custom ASR, call transcription and voice analytics integrated with your VoIP stack.",
  },
  hero: {
    title: "Turn Every Conversation Into Accurate, Searchable and Actionable Text",
    description:
      "Thousands of hours of customer calls, meetings and voice notes hold insights your business never sees. Dialiqo builds speech to text solutions that transcribe audio accurately and in real time, across languages, accents and noisy phone lines, so you can search, analyse and act on every word. From live captions to call analytics and voicebots, we turn spoken conversations into data that drives better decisions.",
  },
  intro: {
    title: "Speech to Text Services That Unlock the Value Hidden in Your Calls",
    paragraphs: [
      "Voice is still the channel customers choose for their most important conversations, yet most of what is said on calls is never captured. Manual note-taking is slow and incomplete, and quality teams can only review a small sample of recordings.",
      "Modern automatic speech recognition (ASR) changes that. At Dialiqo we combine state-of-the-art speech recognition models with our long experience in VoIP and contact center systems to transcribe calls as they happen, label who said what, and feed the text into your CRM, analytics and AI tools. Every conversation becomes a searchable record that helps you improve service, ensure compliance and understand your customers.",
    ],
  },
  features: {
    title: "8 essential features of our Speech to Text solutions",
    description:
      "Speech recognition has improved dramatically, but getting dependable results in production is still a challenge. Phone audio is compressed, callers talk over each other, and every industry has its own vocabulary. We design STT pipelines end to end, from audio capture and noise handling to model selection, custom vocabulary and post-processing, so the transcripts you receive are accurate, well formatted and ready for the systems that depend on them.",
    items: [
      "Real-Time Streaming Transcription",
      "High-Accuracy Batch Transcription",
      "Speaker Diarization and Labelling",
      "Multilingual and Accent-Robust Recognition",
      "Custom Vocabulary and Domain Adaptation",
      "Optimised for Telephony and Noisy Audio",
      "Automatic Punctuation and Formatting",
      "PII Redaction and Secure Processing",
    ],
  },
  whyHire: {
    title: "Why should you hire a Speech to Text development company?",
    items: [
      {
        title: "Complete Call Transcription",
        desc: "Capture every inbound and outbound call as an accurate, timestamped transcript. Supervisors can search conversations in seconds, review calls without listening end to end, and resolve disputes with a clear written record of what was said.",
      },
      {
        title: "Conversation Intelligence",
        desc: "Transcripts become the foundation for deeper insight. We connect STT with summarisation, sentiment analysis, keyword spotting and topic detection, so you can spot trends, coach agents and understand why customers call.",
      },
      {
        title: "Voice-Driven Experiences",
        desc: "Speech recognition powers voicebots, voice-enabled IVRs and voice commands in apps. Callers simply say what they need instead of pressing buttons, and low-latency streaming recognition keeps the conversation natural.",
      },
      {
        title: "Live Captions and Meeting Notes",
        desc: "Add real-time captions to video calls, webinars and WebRTC applications, and generate meeting notes automatically. This improves accessibility for people who are deaf or hard of hearing and saves teams hours of manual note-taking.",
      },
      {
        title: "Seamless VoIP Integration",
        desc: "We capture audio directly from Asterisk, FreeSWITCH, SIP trunks and contact center platforms using media forking, call recordings or WebRTC streams, then push transcripts into your CRM, helpdesk or data warehouse through clean APIs.",
      },
      {
        title: "Accurate in Every Language",
        desc: "We select and tune models for the languages and accents your customers actually speak, including Indian English and regional Indian languages, and handle code-switched conversations where callers mix languages in a single sentence.",
      },
    ],
  },
  best: {
    title: "What makes Dialiqo the right Speech to Text development partner?",
    description:
      "Accurate transcription starts with good audio, and good audio starts with the network. Because we have built and run VoIP platforms for years, we know how to capture clean audio from live calls, handle codecs and packet loss, and scale recognition across thousands of concurrent channels. We combine that telephony depth with hands-on experience of modern ASR engines to deliver speech to text that works reliably in the real world, not just in the lab.",
    steps: [
      "Proven VoIP and call-audio expertise",
      "Vendor-neutral selection of ASR engines",
      "Domain tuning for higher accuracy",
      "Privacy-first, compliant architecture",
      "Continuous accuracy monitoring",
    ],
  },
  ctaBand: {
    title: "Stop Losing Insights in Unheard Calls. Make Every Conversation Count.",
  },
  pillars: {
    title: "Our 4 Pillars of Speech to Text Services",
    items: [
      {
        title: "Work Transparency",
        paragraphs: [
          "We measure what matters and share it openly. Before and after launch you get clear accuracy reports, such as word error rate on your own sample calls, along with regular demos and milestone updates, so you always know how the system performs and where it is improving.",
        ],
      },
      {
        title: "Source Code Authorization",
        paragraphs: [
          "Everything we build for you is yours. You receive full ownership of the integration code, audio pipelines, custom vocabularies and deployment configuration, giving you the freedom to switch engines, extend the platform or manage it with your own team.",
        ],
      },
      {
        title: "Agile Development Process",
        paragraphs: [
          "We start with a pilot on a representative set of your real recordings, measure baseline accuracy and improve in short iterations: adding domain vocabulary, tuning audio processing and refining formatting until the transcripts meet your business targets.",
        ],
      },
      {
        title: "Post Deployment Services",
        paragraphs: [
          "Language evolves, and so do your products and customers. After go-live we monitor accuracy, latency and uptime, update vocabularies as new terms appear, apply security updates and scale infrastructure with your call volumes, so transcription quality stays high over time.",
        ],
      },
    ],
  },
  automated: {
    title: "Automated Call Analytics with Speech to Text",
    description:
      "Speech to text turns your contact center from a sampling operation into a fully measured one. Instead of reviewing a small fraction of calls, quality teams can automatically analyse every conversation for script adherence, compliance phrases, customer sentiment and escalation risk. Transcripts can be summarised and logged in the CRM without agents typing notes, cutting after-call work and keeping records consistent. Sensitive details such as card numbers can be redacted automatically to support compliance requirements. The outcome is faster service, better coaching, lower operating cost and a clear view of what your customers are really saying.",
  },
  faqs: [
    {
      question: "What is speech to text and how does it work?",
      answer: "Speech to text, also called automatic speech recognition (ASR), converts spoken audio into written text. A typical pipeline includes:",
      bullets: [
        "Audio Capture: Receiving audio from calls, recordings, microphones or streams",
        "Pre-Processing: Reducing noise and normalising audio levels",
        "Acoustic and Language Modelling: Neural models map sounds to the most likely words",
        "Post-Processing: Adding punctuation, capitalisation and number formatting",
        "Delivery: Returning transcripts in real time or in batches through APIs",
      ],
    },
    {
      question: "How accurate is your speech to text?",
      answer: "Accuracy depends on audio quality, language and vocabulary. We improve it by:",
      bullets: [
        "Benchmarking Engines: Testing several ASR engines on your own sample audio",
        "Custom Vocabulary: Teaching the system product names, jargon and local terms",
        "Audio Optimisation: Capturing cleaner audio directly from your VoIP platform",
        "Domain Adaptation: Tuning models for your industry where the engine supports it",
        "Ongoing Measurement: Tracking word error rate and fixing recurring mistakes",
      ],
    },
    {
      question: "Do you support real-time transcription?",
      answer: "Yes. We build both real-time and batch solutions:",
      bullets: [
        "Streaming Recognition: Live transcripts with low latency during the call",
        "Live Agent Assist: Real-time prompts and knowledge suggestions for agents",
        "Live Captions: Subtitles for meetings, webinars and WebRTC apps",
        "Batch Processing: High-accuracy transcription of recorded calls and media files",
      ],
    },
    {
      question: "Which languages and accents can you transcribe?",
      answer: "We support a wide range of languages, including:",
      bullets: [
        "Global Languages: English, Spanish, French, German, Arabic and many more",
        "Indian Languages: Hindi, Gujarati, Tamil, Marathi and more, depending on the chosen engine",
        "Regional Accents: Including Indian, US, UK and Australian English",
        "Code-Switched Speech: Conversations that mix languages, such as Hinglish",
        "Automatic Language Detection: Identifying the spoken language without manual setup",
      ],
    },
    {
      question: "Can speech to text be integrated with our phone system and CRM?",
      answer: "Absolutely. We regularly integrate STT with:",
      bullets: [
        "Asterisk and FreeSWITCH: Real-time media forking and call recording pipelines",
        "SIP Trunks and SBCs: Capturing audio at the network edge",
        "Contact Center Platforms: Transcripts linked to agents, queues and call records",
        "CRMs and Helpdesks: Automatic call notes in tools such as Salesforce, HubSpot and Zoho",
        "AI and Analytics Tools: Feeding summaries, sentiment and insights into your dashboards",
      ],
    },
    {
      question: "How do you keep call audio and transcripts secure?",
      answer: "Security and privacy are built into every solution:",
      bullets: [
        "PII Redaction: Automatically masking card numbers and personal details",
        "Encryption: Protecting audio and text in transit and at rest",
        "On-Premise and Private Cloud: Keeping data inside your own infrastructure",
        "Access Controls: Role-based access and audit trails for transcripts",
        "Compliance Support: Aligning with GDPR, HIPAA and PCI DSS where applicable",
      ],
    },
  ],
};
