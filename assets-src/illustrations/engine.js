// Glowing tech-illustration engine: scene spec -> 1200x900 SVG string.
// Layouts: hub, flow, steps, layers, dashboard, device, globe, city, team, compare, checklist.
(function () {
  const W = 1200, H = 900, C30 = 0.866;
  let U = 58, OX = 600, OY = 430;
  const iso = (x, y, z = 0) => [OX + (x - y) * C30 * U, OY + (x + y) * 0.5 * U - z * U];
  const f1 = (v) => (+v).toFixed(1);
  const pt = (p) => f1(p[0]) + "," + f1(p[1]);
  const poly = (pts) => pts.map(pt).join(" ");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  let uid = 0; const nid = (p) => p + (++uid);

  // ---------- icons (lucide-style, 24x24 stroke) ----------
  const I = {
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    server: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01M6 18h.01"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    video: '<path d="m22 8-6 4 6 4V8Z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
    audio: '<path d="M2 10v3M6 6v11M10 3v18M14 8v7M18 5v13M22 10v3"/>',
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
    chart: '<path d="M3 3v18h18M18 17V9M13 17V5M8 17v-3"/>',
    branch: '<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
    headset: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
    grad: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    mobile: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
    bot: '<path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65M22 12.65l-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    network: '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8M12 17.5v-11"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
    bed: '<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>',
    package: '<path d="m7.5 4.27 9 5.15M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
    shuffle: '<path d="m18 14 4 4-4 4M18 2l4 4-4 4M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22M2 6h1.4c1.3 0 2.5.6 3.3 1.7l.5.7M22 18h-6.2c-1.3 0-2.6-.6-3.3-1.7l-.5-.7"/>',
    signal: '<path d="M2 20h.01M7 20v-4M12 20v-8M17 20V8M22 4v16"/>',
    tower: '<path d="M4.9 16.1C1 12.2 1 5.8 4.9 1.9M7.8 4.7a6.14 6.14 0 0 0-.8 7.5"/><circle cx="12" cy="9" r="2"/><path d="M16.2 4.8c2 2 2.26 5.11.8 7.47M19.1 1.9a9.96 9.96 0 0 1 0 14.1M9.5 18h5M8 22l4-11 4 11"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    usercheck: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
    trending: '<path d="m22 7-8.5 8.5-5-5L2 17M16 7h6v6"/>',
    down: '<path d="m22 17-8.5-8.5-5 5L2 7M16 17h6v-6"/>',
    dollar: '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    workflow: '<rect x="3" y="3" width="8" height="8" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
    keypad: '<circle cx="6" cy="5" r="1.4"/><circle cx="12" cy="5" r="1.4"/><circle cx="18" cy="5" r="1.4"/><circle cx="6" cy="11" r="1.4"/><circle cx="12" cy="11" r="1.4"/><circle cx="18" cy="11" r="1.4"/><circle cx="6" cy="17" r="1.4"/><circle cx="12" cy="17" r="1.4"/><circle cx="18" cy="17" r="1.4"/>',
    router: '<rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6.01 18H6M10.01 18H10M15 10v4M17.84 7.17a4 4 0 0 0-5.66 0M20.66 4.34a8 8 0 0 0-11.31 0"/>',
    star: '<path d="M11.5 2.3a.5.5 0 0 1 .9 0l2.3 4.7a2 2 0 0 0 1.6 1.1l5.2.8a.5.5 0 0 1 .3.9l-3.8 3.7a2 2 0 0 0-.6 1.9l.9 5.2a.5.5 0 0 1-.7.5l-4.7-2.4a2 2 0 0 0-1.9 0l-4.7 2.4a.5.5 0 0 1-.7-.5l.9-5.2a2 2 0 0 0-.6-1.9L2.2 9.8a.5.5 0 0 1 .3-.9l5.2-.8a2 2 0 0 0 1.6-1.1z"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5"/>',
    gauge: '<path d="m12 14 4-4M3.34 19a10 10 0 1 1 17.32 0"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    sim: '<path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/><rect x="8" y="11" width="8" height="7" rx="1"/><path d="M12 11v7M8 14.5h8"/>',
    wave: '<path d="M2 12h3l3-8 4 16 3-10 2 4h5"/>',
    puzzle: '<path d="M19.44 7.85c-.23.23-.56.32-.88.27-.47-.07-.8-.48-.97-.92a2.5 2.5 0 1 0-3.21 3.21c.44.17.85.5.92.97.05.32-.04.65-.27.88l-1.6 1.6a2.4 2.4 0 0 1-1.7.71 2.4 2.4 0 0 1-1.7-.71l-1.56-1.56c-.24-.24-.58-.34-.91-.28-.46.07-.79.47-.95.91a2.5 2.5 0 1 1-3.2-3.2c.44-.16.84-.49.91-.95.06-.33-.04-.67-.28-.91L2.71 8.3A2.4 2.4 0 0 1 2 6.6c0-.62.24-1.23.71-1.7l1.6-1.6c.23-.23.56-.32.88-.27.47.07.8.48.97.92a2.5 2.5 0 1 0 3.21-3.21"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
    voicemail: '<circle cx="6" cy="12" r="4"/><circle cx="18" cy="12" r="4"/><path d="M6 16h12"/>',
    record: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
    hospital: '<path d="M12 6v4M14 14h-4M14 18h-4M14 8h-4"/><path d="M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2"/><path d="M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18"/>',
    tooth: '<path d="M12 5.5c-1.5-2-5.5-2.5-6.5.5-1 3 .5 6 1 8 .4 1.7.7 5 2 5.5 1.5.5 1.5-4 3.5-4s2 4.5 3.5 4c1.3-.5 1.6-3.8 2-5.5.5-2 2-5 1-8-1-3-5-2.5-6.5-.5Z"/>',
    brain: '<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/>',
    ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/>',
    luggage: '<path d="M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2"/><path d="M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14M10 20h4"/><circle cx="16" cy="20" r="2"/><circle cx="8" cy="20" r="2"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/>',
    terminal: '<path d="m4 17 6-6-6-6M12 19h8"/>',
    plug: '<path d="M12 22v-5M9 8V2M15 8V2M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    infinity: '<path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z"/>',
    piggy: '<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><path d="M2 9v1c0 1.1.9 2 2 2h1M16 11h.01"/>',
    hand: '<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  };
  const icon = (name, x, y, size, color, sw = 2) =>
    `<g transform="translate(${f1(x - size / 2)},${f1(y - size / 2)}) scale(${(size / 24).toFixed(3)})" fill="none" stroke="${color}" color="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${I[name] || I.zap}</g>`;

  const PAL = {
    blue: ["#3b82f6", "#93c5fd"], cyan: ["#06b6d4", "#67e8f9"], violet: ["#8b5cf6", "#c4b5fd"],
    fuchsia: ["#d946ef", "#f0abfc"], emerald: ["#10b981", "#6ee7b7"], amber: ["#f59e0b", "#fcd34d"],
    rose: ["#f43f5e", "#fda4af"], teal: ["#14b8a6", "#5eead4"], indigo: ["#6366f1", "#a5b4fc"],
    sky: ["#0ea5e9", "#7dd3fc"], orange: ["#f97316", "#fdba74"], lime: ["#84cc16", "#bef264"], slate: ["#64748b", "#cbd5e1"],
  };
  const P = (c) => PAL[c] || PAL.blue;
  const CYC = ["blue", "violet", "cyan", "emerald", "amber", "fuchsia", "rose", "teal", "indigo", "sky", "orange", "lime"];
  const col = (spec, i) => (spec.colors ? spec.colors[i % spec.colors.length] : CYC[(i + (spec.seed || 0)) % CYC.length]);

  // ---------- primitives ----------
  function box(x, y, w, d, h, z, c, o = {}) {
    const [a, b] = P(c);
    const t = [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)];
    const L = [iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x, y + d, z + h)];
    const R = [iso(x + w, y, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x + w, y, z + h)];
    const g = nid("bx");
    let s = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${o.top || "#1e293b"}"/><stop offset="1" stop-color="${o.top2 || "#0f172a"}"/></linearGradient></defs>`;
    s += `<polygon points="${poly(L)}" fill="${o.left || "#0b1222"}" stroke="${a}" stroke-opacity=".35" stroke-width="1" ${o.op ? `fill-opacity="${o.op}"` : ""}/>`;
    s += `<polygon points="${poly(R)}" fill="${o.right || "#0e1830"}" stroke="${a}" stroke-opacity=".35" stroke-width="1" ${o.op ? `fill-opacity="${o.op}"` : ""}/>`;
    s += `<polygon points="${poly(t)}" fill="url(#${g})" stroke="${b}" stroke-opacity="${o.edge ?? 0.8}" stroke-width="1.6" ${o.op ? `fill-opacity="${o.op}"` : ""} ${o.glow ? 'filter="url(#glow)"' : ""}/>`;
    if (o.strip) s += `<polyline points="${poly([iso(x, y + d, z + h * 0.45), iso(x + w, y + d, z + h * 0.45)])}" stroke="${b}" stroke-width="2.4" opacity=".9" filter="url(#glow)"/>`;
    if (o.leds) for (let i = 0; i < Math.max(2, Math.round(w * 2)); i++) { const p = iso(x + 0.25 + i * 0.45, y + d, z + h * 0.45); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="2.4" fill="${i % 3 ? b : "#fff"}" opacity=".85"/>`; }
    if (o.windows) s += windows(x, y, w, d, h, z, c, o.windows);
    return s;
  }
  // window grid on the two visible faces of a building
  function windows(x, y, w, d, h, z, c, dens) {
    const [, b] = P(c); let s = "";
    const rows = Math.max(1, Math.floor(h / 0.42)), cw = Math.max(1, Math.floor(w / 0.45)), cd = Math.max(1, Math.floor(d / 0.45));
    for (let r = 0; r < rows; r++) {
      const zz = z + 0.22 + r * (h - 0.3) / rows;
      for (let i = 0; i < cw; i++) { const lit = ((r * 7 + i * 3) % 5) < (dens || 3); const p = iso(x + 0.15 + (i + 0.5) * (w - 0.3) / cw, y + d, zz); s += `<rect x="${f1(p[0] - 5)}" y="${f1(p[1] - 6)}" width="10" height="9" rx="1.5" fill="${lit ? b : "#1e293b"}" opacity="${lit ? 0.85 : 0.6}" transform="skewY(30) translate(0 ${f1(-p[0] * Math.tan(Math.PI / 6))})"/>`; }
      for (let i = 0; i < cd; i++) { const lit = ((r * 5 + i * 2) % 5) < (dens || 3) - 1; const p = iso(x + w, y + 0.15 + (i + 0.5) * (d - 0.3) / cd, zz); s += `<rect x="${f1(p[0] - 5)}" y="${f1(p[1] - 6)}" width="10" height="9" rx="1.5" fill="${lit ? b : "#1e293b"}" opacity="${lit ? 0.7 : 0.55}" transform="skewY(-30) translate(0 ${f1(p[0] * Math.tan(Math.PI / 6))})"/>`; }
    }
    return s;
  }
  // matrix for drawing 2D content (u right, v down) on the vertical face that runs along iso-x at y=const
  const faceX = (x, y, z) => { const o = iso(x, y, z); return `matrix(${C30 * U / 100} ${0.5 * U / 100} 0 ${U / 100} ${f1(o[0])} ${f1(o[1])})`; };
  const faceY = (x, y, z) => { const o = iso(x, y, z); return `matrix(${-C30 * U / 100} ${0.5 * U / 100} 0 ${U / 100} ${f1(o[0])} ${f1(o[1])})`; };
  const faceTop = (x, y, z) => { const o = iso(x, y, z); return `matrix(${C30 * U / 100} ${0.5 * U / 100} ${-C30 * U / 100} ${0.5 * U / 100} ${f1(o[0])} ${f1(o[1])})`; };

  function glass(x, y, w, h, c, o = {}) {
    const [a, b] = P(c);
    return `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${o.rx ?? 16}" fill="#0f1a33" fill-opacity="${o.fo ?? 0.92}" stroke="${b}" stroke-opacity="${o.so ?? 0.85}" stroke-width="1.6"/>` +
      `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${o.rx ?? 16}" fill="${a}" fill-opacity="${o.tint ?? 0.1}"/>`;
  }
  function text(x, y, s, cls, anchor = "middle", fill) {
    return String(s).split("\n").map((l, i) => `<text x="${f1(x)}" y="${f1(y + i * (cls === "lb" ? 23 : cls === "ht" ? 28 : 19))}" text-anchor="${anchor}" class="${cls}"${fill ? ` fill="${fill}"` : ""}>${esc(l)}</text>`).join("");
  }
  function label(x, y, t, sub, c, anchor = "middle") {
    const n = String(t).split("\n").length;
    return text(x, y, t, "lb", anchor) + (sub ? text(x, y + n * 23 + 1, sub, "sb", anchor, P(c)[1]) : "");
  }
  function viz(kind, x0, y0, x1, y1, c) {
    const [a, b] = P(c);
    if (kind === "bars") { const n = 7, bw = (x1 - x0) / n - 6; return Array.from({ length: n }, (_, i) => { const hh = (y1 - y0) * [0.4, 0.7, 0.5, 0.9, 0.65, 0.8, 0.95][i]; return `<rect x="${f1(x0 + i * (bw + 6))}" y="${f1(y1 - hh)}" width="${f1(bw)}" height="${f1(hh)}" rx="3" fill="${i % 2 ? b : a}" opacity=".85"/>`; }).join(""); }
    if (kind === "wave") { let d = `M${f1(x0)} ${f1((y0 + y1) / 2)}`; const n = 30; for (let i = 0; i <= n; i++) { const xx = x0 + (x1 - x0) * i / n; const amp = (y1 - y0) / 2.2 * Math.sin(i * 1.3) * Math.sin(i / n * Math.PI); d += ` L${f1(xx)} ${f1((y0 + y1) / 2 - amp)}`; } return `<path d="${d}" fill="none" stroke="${b}" stroke-width="2.6" filter="url(#glow)"/>`; }
    if (kind === "line" || kind === "down") { const ys = kind === "down" ? [0.15, 0.25, 0.22, 0.45, 0.5, 0.7, 0.68, 0.88] : [0.8, 0.6, 0.66, 0.42, 0.48, 0.26, 0.3, 0.1]; const X = (i) => x0 + (x1 - x0) * i / (ys.length - 1), Y = (v) => y0 + (y1 - y0) * v; const d = ys.map((v, i) => `${i ? "L" : "M"}${f1(X(i))} ${f1(Y(v))}`).join(" "); return `<path d="${d} L${f1(x1)} ${f1(y1)} L${f1(x0)} ${f1(y1)} Z" fill="${a}" opacity=".18"/><path d="${d}" fill="none" stroke="${b}" stroke-width="3" filter="url(#glow)"/>` + ys.map((v, i) => `<circle cx="${f1(X(i))}" cy="${f1(Y(v))}" r="3" fill="#fff"/>`).join(""); }
    if (kind === "rows") { const n = 4, rh = (y1 - y0) / n; return Array.from({ length: n }, (_, i) => `<rect x="${f1(x0)}" y="${f1(y0 + i * rh + 3)}" width="${f1((x1 - x0) * [0.92, 0.66, 0.8, 0.5][i])}" height="${f1(rh - 8)}" rx="4" fill="${i ? a : b}" opacity="${i ? 0.45 : 0.9}"/>`).join(""); }
    if (kind === "donut") { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.min(x1 - x0, y1 - y0) / 2 - 8, cc = 2 * Math.PI * r; return `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="none" stroke="#1e293b" stroke-width="11"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="none" stroke="${b}" stroke-width="11" stroke-dasharray="${f1(cc * 0.72)} ${f1(cc)}" transform="rotate(-90 ${f1(cx)} ${f1(cy)})" stroke-linecap="round" filter="url(#glow)"/>`; }
    if (kind === "code") { const ws = [[0.3, 0.4], [0.1, 0.55], [0.1, 0.35, 0.2], [0.2, 0.5], [0.1, 0.25, 0.3], [0.3, 0.2]]; const lh = (y1 - y0) / ws.length; const cs = [b, "#f0abfc", "#67e8f9", "#fcd34d", "#cbd5e1"]; return ws.map((row, i) => { let xx = x0; return row.map((wd, j) => { const r = `<rect x="${f1(xx)}" y="${f1(y0 + i * lh + lh * 0.25)}" width="${f1((x1 - x0) * wd - 6)}" height="${f1(lh * 0.42)}" rx="3" fill="${cs[(i + j) % cs.length]}" opacity="${j ? 0.75 : 0.35}"/>`; xx += (x1 - x0) * wd; return r; }).join(""); }).join(""); }
    if (kind === "grid") { let s = ""; const n = 4, m = 3, cw = (x1 - x0) / n, ch = (y1 - y0) / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) s += `<rect x="${f1(x0 + i * cw + 3)}" y="${f1(y0 + j * ch + 3)}" width="${f1(cw - 6)}" height="${f1(ch - 6)}" rx="4" fill="${(i + j) % 3 ? a : b}" opacity="${(i * j) % 2 ? 0.35 : 0.7}"/>`; return s; }
    return "";
  }
  function route(p, q, c, via = "x", o = {}) {
    const [a, b] = P(c);
    const m = via === "x" ? [q[0], p[1]] : [p[0], q[1]];
    const pts = [iso(p[0], p[1], p[2] || 0), iso(m[0], m[1], p[2] || 0), iso(q[0], q[1], q[2] || 0)];
    const d = `M${pt(pts[0])} L${pt(pts[1])} L${pt(pts[2])}`;
    const dots = [0.3, 0.68].map((f) => { const s = f < 0.5 ? [pts[0], pts[1], f * 2] : [pts[1], pts[2], (f - 0.5) * 2]; return `<circle cx="${f1(s[0][0] + (s[1][0] - s[0][0]) * s[2])}" cy="${f1(s[0][1] + (s[1][1] - s[0][1]) * s[2])}" r="4" fill="#fff" filter="url(#glow)"/>`; }).join("");
    return `<path d="${d}" fill="none" stroke="${a}" stroke-width="7" stroke-opacity=".22" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${b}" stroke-width="2.2" stroke-linejoin="round" ${o.dash ? 'stroke-dasharray="8 7"' : ""} filter="url(#glow)"/>${o.nodots ? "" : dots}`;
  }
  function curve(x0, y0, x1, y1, c, bend = 0.25, o = {}) {
    const [a, b] = P(c);
    const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
    const d = `M${f1(x0)} ${f1(y0)} Q${f1(mx)} ${f1(my)} ${f1(x1)} ${f1(y1)}`;
    const t = 0.55, px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1, py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
    return `<path d="${d}" fill="none" stroke="${a}" stroke-width="7" stroke-opacity=".2"/><path d="${d}" fill="none" stroke="${b}" stroke-width="2.2" ${o.dash ? 'stroke-dasharray="7 7"' : ""} filter="url(#glow)"/>` + (o.nodot ? "" : `<circle cx="${f1(px)}" cy="${f1(py)}" r="4.5" fill="#fff" filter="url(#glow)"/>`);
  }
  function chip(x, y, t, c, anchor = "middle", o = {}) {
    const [a, b] = P(c);
    const tw = Math.max(String(t).length * (o.small ? 8.4 : 9.6) + (o.icon ? 58 : 34), 80), hh = o.small ? 34 : 40;
    const x0 = x - (anchor === "end" ? tw : anchor === "middle" ? tw / 2 : 0);
    return `<g><rect x="${f1(x0)}" y="${f1(y - hh / 2)}" width="${f1(tw)}" height="${hh}" rx="${hh / 2 - 6}" fill="#0f1a33" stroke="${b}" stroke-width="1.5"/><rect x="${f1(x0)}" y="${f1(y - hh / 2)}" width="${f1(tw)}" height="${hh}" rx="${hh / 2 - 6}" fill="${a}" fill-opacity=".15"/>` +
      (o.icon ? icon(o.icon, x0 + 24, y, o.small ? 16 : 19, b, 2.2) : "") +
      `<text x="${f1(x0 + (o.icon ? 42 : 17))}" y="${f1(y + (o.small ? 5 : 6))}" class="${o.mono ? "cp" : "ck"}" fill="${b}">${esc(t)}</text></g>`;
  }
  function emblem(cx, cy, R, ic, c, o = {}) {
    const [a, b] = P(c);
    const pts = Array.from({ length: 6 }, (_, i) => { const t = Math.PI / 6 + i * Math.PI / 3; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; });
    const shape = o.circle ? `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${R}" fill="#111b38" stroke="${b}" stroke-width="2.4" filter="url(#glow)"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${R}" fill="${a}" fill-opacity=".22"/>`
      : `<polygon points="${poly(pts)}" fill="#111b38" stroke="${b}" stroke-width="2.4" filter="url(#glow)"/><polygon points="${poly(pts)}" fill="${a}" fill-opacity=".22"/>`;
    return shape + icon(ic, cx, cy, R * 0.95, "#fff", 1.8);
  }
  function slab(x, y, w, d, c, o = {}) { return box(x, y, w, d, o.h || 0.3, o.z || 0, c, { edge: 0.7, ...o }); }
  function halo(cx, cy, rx, ry, c, op = 0.28) { return `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${P(c)[0]}" opacity="${op}" filter="url(#blur)"/>`; }
  // a station = slab + floating icon/panel; returns {g: geometry, l: label}
  function station(n, c) {
    const w = n.w || 2, d = n.d || 2; let g = "";
    const topZ = n.kind === "stack" ? (n.n || 3) * 0.5 : n.h || 0.3;
    if (n.kind === "stack") for (let i = 0; i < (n.n || 3); i++) g += box(n.x, n.y, w, d, 0.42, i * 0.5, c, { strip: true, leds: true, edge: 0.6 });
    else g += slab(n.x, n.y, w, d, c, { h: n.h || 0.3 });
    const ctr = iso(n.x + w / 2, n.y + d / 2, topZ);
    const [a, b] = P(c);
    if (n.panel) {
      const pw = n.pw || 136, ph = n.ph || 98, cy = ctr[1] - 6;
      g += halo(ctr[0], ctr[1], pw * 0.42, pw * 0.14, c, 0.25) + glass(ctr[0] - pw / 2, cy - ph, pw, ph, c);
      if (n.panel === "icon") g += icon(n.icon, ctr[0], cy - ph / 2, Math.min(pw, ph) * 0.5, b, 1.8);
      else { g += viz(n.panel, ctr[0] - pw / 2 + 14, cy - ph + 14, ctr[0] + pw / 2 - 14, cy - 14, c); if (n.icon) g += icon(n.icon, ctr[0] + pw / 2 - 18, cy - ph + 18, 17, "#fff", 2); }
    } else if (n.icon && n.kind !== "stack") {
      const r = n.r || 34;
      g += `<circle cx="${f1(ctr[0])}" cy="${f1(ctr[1] - r - 8)}" r="${r}" fill="#0f1a33" stroke="${b}" stroke-width="1.8"/><circle cx="${f1(ctr[0])}" cy="${f1(ctr[1] - r - 8)}" r="${r}" fill="${a}" fill-opacity=".14"/>` + icon(n.icon, ctr[0], ctr[1] - r - 8, r * 1.05, b, 1.9);
    }
    if (n.num) { const p = iso(n.x, n.y + d, topZ); g += `<circle cx="${f1(p[0] + 6)}" cy="${f1(p[1] - 6)}" r="17" fill="${a}" stroke="#fff" stroke-width="2"/><text x="${f1(p[0] + 6)}" y="${f1(p[1])}" text-anchor="middle" class="nm">${n.num}</text>`; }
    const lp = n.lp || "below", fr = iso(n.x + w, n.y + d, 0);
    const lx = lp === "left" ? iso(n.x, n.y + d, 0)[0] - 14 : lp === "right" ? iso(n.x + w, n.y, 0)[0] + 14 : fr[0];
    const ly = lp === "below" ? fr[1] + 30 : lp === "above" ? ctr[1] - (n.panel ? (n.ph || 98) : 80) - 34 : iso(n.x + w / 2, n.y + d / 2, 0)[1] + 8;
    const l = n.label ? label(lx, ly, n.label, n.sub, c, lp === "left" ? "end" : lp === "right" ? "start" : "middle") : "";
    return { g, l, depth: n.x + n.y + w + d, top: ctr };
  }
  function hubBlock(h, c) {
    const w = h.w || 3.4, d = h.d || 3.4, x = h.x ?? -w / 2, y = h.y ?? -d / 2;
    const ctr0 = iso(x + w / 2, y + d / 2);
    let g = halo(ctr0[0], ctr0[1], w * U * 1.1, d * U * 0.55, c);
    g += box(x, y, w, d, 0.55, 0, c, { glow: true, strip: true, leds: true });
    g += box(x + 0.35, y + 0.35, w - 0.7, d - 0.7, 0.35, 0.55, c, { glow: true, edge: 1 });
    const ctr = iso(x + w / 2, y + d / 2, 0.9), ey = ctr[1] - 92;
    g += `<line x1="${f1(ctr[0])}" y1="${f1(ctr[1])}" x2="${f1(ctr[0])}" y2="${f1(ey + 52)}" stroke="${P(c)[1]}" stroke-width="2" opacity=".6"/>` + emblem(ctr[0], ey, 52, h.icon || "zap", c, { circle: h.circle });
    const tl = String(h.title || "").split("\n"), ty = ctr[1] + 12 - (tl.length - 1) * 13;
    let l = text(ctr[0], ty, h.title || "", "ht");
    if (h.sub) l += text(ctr[0], ty + tl.length * 28 - 4, h.sub, "hs", "middle", P(c)[1]);
    return { g, l, depth: x + y + w + d - 0.5, anchor: [x + w / 2, y + d / 2] };
  }
  const sortDraw = (arr) => { arr.sort((p, q) => p.depth - q.depth); return arr.map((o) => o.g).join("") + arr.map((o) => o.l || "").join(""); };

  // ---------- layouts ----------
  const L = {};
  // radial hub with spokes
  L.hub = (s) => {
    const H0 = hubBlock(s.hub, s.hub.color || s.accent);
    const st = s.nodes.map((n, i) => ({ ...station(n, n.color || col(s, i)), n, c: n.color || col(s, i) }));
    const links = st.map(({ n, c }) => { const w = n.w || 2, d = n.d || 2, [hx, hy] = H0.anchor, cx = n.x + w / 2, cy = n.y + d / 2; return route([hx, hy], [cx, cy], c, n.via || (Math.abs(cx - hx) > Math.abs(cy - hy) ? "y" : "x")); }).join("");
    return links + sortDraw([...st, H0]);
  };
  // isometric pipeline of numbered stations along iso-x
  L.flow = (s) => {
    const n = s.nodes.length; U = s.u || (n > 4 ? 46 : 52); OY = s.oy ?? 500;
    const span = (W - 300) / (C30 * U), step = span / Math.max(1, n - 1);
    const st = s.nodes.map((nd, i) => { const c = nd.color || col(s, i), t = -span / 2 + i * step, wob = (i % 2 ? 0.9 : -0.9) * (s.wobble ?? 1); const cx = t / 2 + wob, cy = -t / 2 + wob; return { ...station({ panel: "icon", num: i + 1, ...nd, x: cx - 1, y: cy - 1 }, c), c, cx, cy }; });
    let links = "";
    if (s.base) { const p0 = iso(st[0].cx, st[0].cy), p1 = iso(st[n - 1].cx, st[n - 1].cy); links += `<path d="M${f1(p0[0])} ${f1(p0[1])} L${f1(p1[0])} ${f1(p1[1])}" stroke="${P(s.accent)[0]}" stroke-width="90" stroke-opacity=".07" stroke-linecap="round"/>`; }
    for (let i = 0; i < n - 1; i++) links += route([st[i].cx, st[i].cy], [st[i + 1].cx, st[i + 1].cy], st[i].c, i % 2 ? "y" : "x");
    return links + sortDraw(st);
  };
  // flat cards along a curved path (screen aligned)
  L.steps = (s) => {
    const n = s.nodes.length, cw = s.cw || (n > 4 ? 200 : 230), ch = s.ch || 150;
    const xs = Array.from({ length: n }, (_, i) => 130 + cw / 2 - 40 + i * ((W - 260 - cw + 80) / Math.max(1, n - 1)));
    const ys = xs.map((_, i) => (s.zig === false ? 470 : i % 2 ? 560 : 360) + (s.dy || 0));
    let g = "", path = `M${f1(xs[0])} ${f1(ys[0])}`;
    for (let i = 1; i < n; i++) { const mx = (xs[i - 1] + xs[i]) / 2; path += ` C${f1(mx)} ${f1(ys[i - 1])} ${f1(mx)} ${f1(ys[i])} ${f1(xs[i])} ${f1(ys[i])}`; }
    const ac = P(s.accent);
    g += `<path d="${path}" fill="none" stroke="${ac[0]}" stroke-width="14" stroke-opacity=".18" stroke-linecap="round"/><path d="${path}" fill="none" stroke="${ac[1]}" stroke-width="2.6" stroke-dasharray="2 10" stroke-linecap="round" filter="url(#glow)"/>`;
    s.nodes.forEach((nd, i) => {
      const c = nd.color || col(s, i), [a, b] = P(c), x = xs[i] - cw / 2, y = ys[i] - ch / 2;
      g += halo(xs[i], ys[i] + ch / 2 + 6, cw * 0.45, 18, c, 0.3) + glass(x, y, cw, ch, c, { rx: 20 });
      g += `<circle cx="${f1(x + 34)}" cy="${f1(y + 36)}" r="22" fill="${a}" fill-opacity=".25" stroke="${b}" stroke-width="1.6"/>` + icon(nd.icon, x + 34, y + 36, 24, b, 2);
      g += `<text x="${f1(x + cw - 18)}" y="${f1(y + 46)}" text-anchor="end" class="bn" fill="${b}">${String(i + 1).padStart(2, "0")}</text>`;
      g += text(x + 18, y + 88, nd.label, "lc", "start") + (nd.sub ? text(x + 18, y + 88 + 23 * String(nd.label).split("\n").length, nd.sub, "sb", "start", b) : "");
      g += `<circle cx="${f1(xs[i])}" cy="${f1(i % 2 && s.zig !== false ? y + ch : y)}" r="7" fill="#fff" filter="url(#glow)"/>`;
    });
    return g;
  };
  // stacked translucent platforms
  L.layers = (s) => {
    const n = s.nodes.length, w = s.w || 5.0, gapZ = s.gapZ || 1.15; U = s.u || 52; OY = s.oy ?? 600 + (n - 3) * 20; OX = s.ox ?? 500;
    let g = halo(OX, OY + 60, 330, 120, s.accent, 0.3), lab = "";
    s.nodes.forEach((nd, i) => {
      const c = nd.color || col(s, i), [a, b] = P(c), z = i * gapZ;
      g += box(-w / 2, -w / 2, w, w, 0.22, z, c, { glow: true, op: 0.85, strip: true });
      // content drawn on top face
      g += `<g transform="${faceTop(-w / 2 + 0.7, -w / 2 + 0.7, z + 0.22)}" opacity=".5">${viz(nd.viz || ["grid", "rows", "bars", "code"][i % 4], 0, 0, (w - 1.4) * 100, (w - 1.4) * 100, c)}</g>`;
      const e = iso(w / 2, w / 2 - 0.2, z + 0.11), lx = Math.max(e[0] + 90, OX + 330);
      lab += `<line x1="${f1(e[0])}" y1="${f1(e[1])}" x2="${f1(lx - 14)}" y2="${f1(e[1])}" stroke="${b}" stroke-width="1.6" stroke-dasharray="4 5"/><circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="5" fill="${b}" filter="url(#glow)"/>`;
      lab += `<circle cx="${f1(lx + 18)}" cy="${f1(e[1] - 6)}" r="22" fill="${a}" fill-opacity=".22" stroke="${b}" stroke-width="1.6"/>` + icon(nd.icon, lx + 18, e[1] - 6, 22, b, 2) + label(lx + 52, e[1] - 6, nd.label, nd.sub, c, "start");
    });
    if (s.hub) { const tp = iso(0, 0, (n - 1) * gapZ + 0.3); g += `<line x1="${f1(tp[0])}" y1="${f1(tp[1])}" x2="${f1(tp[0])}" y2="${f1(tp[1] - 150)}" stroke="${P(s.accent)[1]}" stroke-width="2" opacity=".7"/>` + emblem(tp[0], tp[1] - 198, 46, s.hub.icon, s.accent) + text(tp[0], tp[1] - 262, s.hub.title, "ht"); }
    return g + lab;
  };
  // big isometric monitor with charts and floating KPI cards
  L.dashboard = (s) => {
    const flip = s.flip ?? ((s.seed || 0) % 2 === 1); U = 60; OX = s.ox ?? (flip ? 740 : 460); OY = s.oy ?? 560; const c = s.accent, [a, b] = P(c);
    let g = halo(OX, OY + 40, 380, 140, c, 0.3);
    g += box(-3.4, 0.4, 6.8, 1.6, 0.18, 0, c, { edge: 0.6 });               // desk
    g += box(-0.5, 0.2, 1, 0.6, 1.1, 0.25, c, { edge: 0.4 });             // stand
    g += box(-3.6, 0, 7.2, 0.25, 4.4, 1.2, c, { glow: true, edge: 0.9 });  // screen body
    const sx = -3.4, sz = 5.35;
    g += `<g transform="${faceX(sx, 0.25, sz)}">`;
    // inner screen content in face coords: 1 unit = 100 local px == U screen px; screen is 6.8 x 4.0 units
    const wpx = 680, hpx = 400;
    g += `<rect x="0" y="0" width="${wpx}" height="${hpx}" rx="12" fill="#081026" stroke="${b}" stroke-width="2"/>`;
    g += `<rect x="0" y="0" width="${wpx}" height="44" rx="12" fill="${a}" fill-opacity=".22"/><circle cx="22" cy="22" r="6" fill="#f43f5e"/><circle cx="42" cy="22" r="6" fill="#f59e0b"/><circle cx="62" cy="22" r="6" fill="#10b981"/>`;
    g += `<text x="90" y="30" class="sc" fill="#e2e8f0">${esc(s.screen || "Dashboard")}</text>`;
    const tiles = s.tiles || ["line", "bars", "donut", "rows"];
    const pos = [[20, 60, 400, 200], [440, 60, 660, 200], [20, 220, 230, 385], [250, 220, 660, 385]];
    tiles.slice(0, 4).forEach((t, i) => { const [x0, y0, x1, y1] = pos[i]; g += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="10" fill="#0f1a33" stroke="#1e293b"/>` + viz(t, x0 + 14, y0 + 16, x1 - 14, y1 - 14, s.tileColors ? s.tileColors[i] : CYC[(i * 3 + (s.seed || 0)) % CYC.length]); });
    g += `</g>`;
    // KPI cards
    const cards = s.cards || [];
    const cp = [[790, 210], [860, 390], [800, 570], [70, 250], [90, 600]];
    let l = "";
    cards.forEach((k, i) => {
      const cw = k.w || 270, a0 = k.at || cp[i % cp.length], x = flip ? W - a0[0] - cw : a0[0], y = a0[1], cc = k.color || col(s, i + 2), [ka, kb] = P(cc);
      l += halo(x + cw / 2, y + 100, cw * 0.4, 16, cc, 0.25) + glass(x, y, cw, 96, cc, { rx: 18 }) + `<circle cx="${x + 40}" cy="${y + 48}" r="24" fill="${ka}" fill-opacity=".22" stroke="${kb}" stroke-width="1.5"/>` + icon(k.icon, x + 40, y + 48, 24, kb, 2);
      l += `<text x="${x + 78}" y="${y + 46}" class="kv">${esc(k.value)}</text><text x="${x + 78}" y="${y + 72}" class="sb" fill="${kb}">${esc(k.label)}</text>`;
    });
    return g + l;
  };
  // large phone or browser with UI + callouts
  L.device = (s) => {
    const c = s.accent, [a, b] = P(c), isWeb = s.device === "browser", isLap = s.device === "laptop";
    const dw = isWeb ? 560 : 290, dh = isWeb ? 400 : 560, dx = (s.dx ?? 600) - dw / 2, dy = (s.dy ?? 460) - dh / 2;
    let g = halo(dx + dw / 2, dy + dh + 10, dw * 0.6, 40, c, 0.35);
    if (isWeb) {
      g += glass(dx, dy, dw, dh, c, { rx: 18, fo: 0.97 }) + `<rect x="${dx}" y="${dy}" width="${dw}" height="46" rx="18" fill="${a}" fill-opacity=".25"/><circle cx="${dx + 24}" cy="${dy + 23}" r="6" fill="#f43f5e"/><circle cx="${dx + 44}" cy="${dy + 23}" r="6" fill="#f59e0b"/><circle cx="${dx + 64}" cy="${dy + 23}" r="6" fill="#10b981"/>`;
      g += `<rect x="${dx + 90}" y="${dy + 12}" width="${dw - 120}" height="22" rx="11" fill="#0b1222"/>` + icon("lock", dx + 106, dy + 23, 13, b, 2.4) + `<text x="${dx + 122}" y="${dy + 28}" class="ur">${esc(s.url || "https://app.example.com")}</text>`;
      const tw = (dw - 50) / 2, th = (dh - 150) / 2;
      const tiles = s.tiles || ["user", "user", "user", "user"];
      tiles.forEach((t, i) => { const x = dx + 16 + (i % 2) * (tw + 18), y = dy + 62 + Math.floor(i / 2) * (th + 14), cc = CYC[(i + 1 + (s.seed || 0)) % CYC.length]; g += `<rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="12" fill="${P(cc)[0]}" fill-opacity=".18" stroke="${P(cc)[1]}" stroke-opacity=".6"/>` + icon(t, x + tw / 2, y + th / 2, 46, P(cc)[1], 1.6); });
      const by = dy + dh - 44; ["mic", "video", "message", "phone"].forEach((ic, i) => { const x = dx + dw / 2 - 90 + i * 60; g += `<circle cx="${x}" cy="${by}" r="20" fill="${i === 3 ? "#f43f5e" : "#1e293b"}" stroke="${i === 3 ? "#fda4af" : b}" stroke-width="1.5"/>` + icon(ic, x, by, 18, "#fff", 2); });
    } else {
      g += `<rect x="${dx - 10}" y="${dy - 10}" width="${dw + 20}" height="${dh + 20}" rx="48" fill="#0b1222" stroke="${b}" stroke-width="2" filter="url(#glow)"/>` + `<rect x="${dx}" y="${dy}" width="${dw}" height="${dh}" rx="38" fill="#081026"/><rect x="${dx + dw / 2 - 45}" y="${dy + 10}" width="90" height="20" rx="10" fill="#0b1222"/>`;
      const ui = s.ui || "call";
      if (ui === "call") {
        g += `<circle cx="${dx + dw / 2}" cy="${dy + 150}" r="58" fill="${a}" fill-opacity=".25" stroke="${b}" stroke-width="2"/>` + icon(s.callerIcon || "user", dx + dw / 2, dy + 150, 56, b, 1.6);
        g += text(dx + dw / 2, dy + 246, s.caller || "Incoming call", "lb") + text(dx + dw / 2, dy + 272, s.callerSub || "00:42", "sb", "middle", b);
        g += `<g transform="translate(${dx + 30} ${dy + 300})">${viz("wave", 0, 0, dw - 60, 60, c)}</g>`;
        const kb2 = dy + 400; ["mic", "keypad", "users"].forEach((ic, i) => { const x = dx + dw / 2 - 80 + i * 80; g += `<circle cx="${x}" cy="${kb2}" r="26" fill="#1e293b" stroke="${b}" stroke-opacity=".6"/>` + icon(ic, x, kb2, 22, "#e2e8f0", 2); });
        g += `<circle cx="${dx + dw / 2}" cy="${dy + 490}" r="32" fill="#f43f5e"/>` + icon("phone", dx + dw / 2, dy + 490, 26, "#fff", 2.2);
      } else if (ui === "menu") {
        g += text(dx + dw / 2, dy + 72, s.menuTitle || "Main Menu", "lb") + `<g transform="translate(${dx + dw / 2 - 30} ${dy + 92})">${viz("wave", 0, 0, 60, 26, c)}</g>`;
        (s.menu || []).forEach((m, i) => { const y = dy + 140 + i * 74; const cc = CYC[(i * 2 + 1 + (s.seed || 0)) % CYC.length]; g += `<rect x="${dx + 22}" y="${y}" width="${dw - 44}" height="58" rx="14" fill="${P(cc)[0]}" fill-opacity="${i === (s.active ?? 1) ? 0.35 : 0.14}" stroke="${P(cc)[1]}" stroke-opacity="${i === (s.active ?? 1) ? 1 : 0.4}"/><circle cx="${dx + 54}" cy="${y + 29}" r="17" fill="#0b1222" stroke="${P(cc)[1]}"/><text x="${dx + 54}" y="${y + 35}" text-anchor="middle" class="nm">${i + 1}</text><text x="${dx + 84}" y="${y + 36}" class="mi">${esc(m)}</text>`; });
      } else if (ui === "apps") {
        g += text(dx + dw / 2, dy + 76, s.appTitle || "My Network", "lb") + `<g transform="translate(${dx + 30} ${dy + 96})">${viz("donut", 0, 0, dw - 60, 150, c)}</g>` + text(dx + dw / 2, dy + 180, s.donutText || "8.2 GB", "kv", "middle");
        (s.apps || []).forEach((ap, i) => { const x = dx + 30 + (i % 3) * ((dw - 60) / 3) + (dw - 60) / 6, y = dy + 300 + Math.floor(i / 3) * 110, cc = CYC[(i * 2 + (s.seed || 0)) % CYC.length]; g += `<rect x="${x - 34}" y="${y - 34}" width="68" height="68" rx="18" fill="${P(cc)[0]}" fill-opacity=".25" stroke="${P(cc)[1]}"/>` + icon(ap[0], x, y, 30, P(cc)[1], 1.9) + text(x, y + 56, ap[1], "ap"); });
      } else if (ui === "chat") {
        (s.bubbles || []).forEach((m, i) => { const me = i % 2 === 1, bw = Math.min(dw - 70, m.length * 9.4 + 40), x = me ? dx + dw - 20 - bw : dx + 20, y = dy + 70 + i * 82; g += `<rect x="${x}" y="${y}" width="${bw}" height="58" rx="18" fill="${me ? a : "#1e293b"}" fill-opacity="${me ? 0.55 : 1}"/><text x="${x + 18}" y="${y + 36}" class="mi">${esc(m)}</text>`; });
      }
    }
    // callouts
    const co = s.callouts || [];
    const spots = [[150, 200, "r"], [150, 450, "r"], [150, 700, "r"], [1050, 200, "l"], [1050, 450, "l"], [1050, 700, "l"]];
    let l = "";
    co.forEach((k, i) => {
      const [x, y, side] = k.at || spots[[0, 3, 1, 4, 2, 5][i]], cc = k.color || col(s, i), [ka, kb] = P(cc);
      const cw = 250, cx0 = side === "r" ? x - 100 : x - 150;
      const ax = side === "r" ? dx - 12 : dx + dw + 12, ay = Math.max(dy + 60, Math.min(dy + dh - 60, y));
      l += curve(side === "r" ? cx0 + cw : cx0, y, ax, ay, cc, side === "r" ? 0.12 : -0.12);
      l += glass(cx0, y - 40, cw, 80, cc, { rx: 18 }) + `<circle cx="${cx0 + 38}" cy="${y}" r="22" fill="${ka}" fill-opacity=".22" stroke="${kb}" stroke-width="1.5"/>` + icon(k.icon, cx0 + 38, y, 22, kb, 2);
      l += text(cx0 + 72, y - 3 - (String(k.label).includes("\n") ? 10 : 0), k.label, "lc", "start") + (k.sub ? text(cx0 + 72, y + 20 + (String(k.label).includes("\n") ? 12 : 0), k.sub, "sb", "start", kb) : "");
    });
    return g + l;
  };
  // wireframe globe with arcs and pins
  L.globe = (s) => {
    const cx = s.cx ?? 600, cy = s.cy ?? 450, R = s.r ?? 250, c = s.accent, [a, b] = P(c);
    let g = halo(cx, cy, R * 1.25, R * 1.1, c, 0.32) + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#0b1430" stroke="${b}" stroke-opacity=".7" stroke-width="2"/>`;
        for (const k of [-0.66, -0.33, 0, 0.33, 0.66]) { const yy = cy + R * k, rx = R * Math.sqrt(1 - k * k); g += `<ellipse cx="${cx}" cy="${f1(yy)}" rx="${f1(rx)}" ry="${f1(rx * 0.16)}" fill="none" stroke="${b}" stroke-opacity=".22"/>`; }
    for (const k of [0.25, 0.55, 0.85]) g += `<ellipse cx="${cx}" cy="${cy}" rx="${f1(R * k)}" ry="${R}" fill="none" stroke="${b}" stroke-opacity=".2"/>`;
    // continents as dot clusters (deterministic)
    let dots = ""; for (let i = 0; i < 420; i++) { const r1 = Math.abs(Math.sin(i * 12.9898 + 7) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233 + 3) * 12345.6789) % 1; const lon = r1 * 2 - 1, lat = r2 * 2 - 1; const land = Math.sin(lon * 5.3 + 1) * Math.cos(lat * 4.1) + Math.sin(lon * 2.1 - lat * 3.3) > 0.55; if (!land || lon * lon + lat * lat > 0.92) continue; dots += `<circle cx="${f1(cx + lon * R * 0.95)}" cy="${f1(cy + lat * R * 0.95)}" r="2.6" fill="${b}" opacity=".45"/>`; }
    g += dots;
    const pins = s.pins || [];
    const pp = (p) => [cx + p.u * R, cy + p.v * R];
    (s.arcs || []).forEach(([i, j], k) => { const [x0, y0] = pp(pins[i]), [x1, y1] = pp(pins[j]); const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 60 - Math.hypot(x1 - x0, y1 - y0) * 0.25; const cc = pins[i].color || col(s, k); g += `<path d="M${f1(x0)} ${f1(y0)} Q${f1(mx)} ${f1(my)} ${f1(x1)} ${f1(y1)}" fill="none" stroke="${P(cc)[0]}" stroke-width="7" stroke-opacity=".2"/><path d="M${f1(x0)} ${f1(y0)} Q${f1(mx)} ${f1(my)} ${f1(x1)} ${f1(y1)}" fill="none" stroke="${P(cc)[1]}" stroke-width="2.4" filter="url(#glow)"/><circle cx="${f1((x0 + 2 * mx + x1) / 4)}" cy="${f1((y0 + 2 * my + y1) / 4)}" r="4.5" fill="#fff" filter="url(#glow)"/>`; });
    let l = "";
    pins.forEach((p, i) => { const [x, y] = pp(p), cc = p.color || col(s, i), [pa, pb] = P(cc); g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="16" fill="${pa}" fill-opacity=".3"/><circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="#fff" filter="url(#glow)"/>`; if (p.label) { const lx = x + (p.side === "l" ? -26 : 26), lc = p.side === "l" ? "end" : "start"; l += chip(lx + (p.side === "l" ? 0 : 0), y, p.label, cc, lc, { small: true, icon: p.icon }); } });
    (s.cards || []).forEach((k, i) => { const [x, y] = k.at, cc = k.color || col(s, i + 3), [ka, kb] = P(cc), cw = k.w || 260; l += glass(x, y, cw, 90, cc, { rx: 18 }) + `<circle cx="${x + 40}" cy="${y + 45}" r="24" fill="${ka}" fill-opacity=".22" stroke="${kb}" stroke-width="1.5"/>` + icon(k.icon, x + 40, y + 45, 24, kb, 2) + `<text x="${x + 78}" y="${y + 43}" class="kv">${esc(k.value)}</text><text x="${x + 78}" y="${y + 68}" class="sb" fill="${kb}">${esc(k.label)}</text>`; });
    return g + l;
  };
  // isometric buildings connected to a cloud
  L.city = (s) => {
    U = s.u || 52; OY = s.oy ?? 540; OX = s.ox ?? 600; const c = s.accent, [a, b] = P(c);
    let g = box(-6.2, -6.2, 12.4, 12.4, 0.12, -0.12, c, { edge: 0.25, op: 0.55 });
    const cl = [OX + (s.cloudDx ?? ((s.seed || 0) % 2 ? 330 : -330)), s.cloudY ?? 120];
    const items = (s.nodes || []).map((n, i) => {
      const cc = n.color || col(s, i), w = n.w || 1.8, d = n.d || 1.8, h = n.h || 2; let gg = "";
      if (n.type === "house") { gg += box(n.x, n.y, w, d, h, 0, cc, { edge: 0.6, windows: 2 }); const r0 = iso(n.x, n.y + d / 2, h + 0.9), r1 = iso(n.x + w, n.y + d / 2, h + 0.9); gg += `<polygon points="${poly([iso(n.x, n.y, h), iso(n.x + w, n.y, h), r1, r0])}" fill="#16213d" stroke="${P(cc)[1]}" stroke-opacity=".6"/><polygon points="${poly([iso(n.x, n.y + d, h), iso(n.x + w, n.y + d, h), r1, r0])}" fill="#1e2a4a" stroke="${P(cc)[1]}" stroke-opacity=".7"/><polygon points="${poly([iso(n.x + w, n.y, h), iso(n.x + w, n.y + d, h), r1])}" fill="#0e1830" stroke="${P(cc)[1]}" stroke-opacity=".6"/>`; }
      else gg += box(n.x, n.y, w, d, h, 0, cc, { edge: 0.75, windows: n.win ?? 3 });
      const top = iso(n.x + w / 2, n.y + d / 2, h + (n.type === "house" ? 0.9 : 0));
      if (n.icon) gg += `<circle cx="${f1(top[0])}" cy="${f1(top[1] - 34)}" r="24" fill="#0f1a33" stroke="${P(cc)[1]}" stroke-width="1.8"/>` + icon(n.icon, top[0], top[1] - 34, 24, P(cc)[1], 2);
      const fr = iso(n.x + w, n.y + d, 0);
      const l = n.label ? (n.lb ? label(fr[0], fr[1] + 28, n.label, n.sub, cc) : label(top[0] + (n.left ? -34 : 34), top[1] - 38, n.label, n.sub, cc, n.left ? "end" : "start")) : "";
      return { g: gg, l, depth: n.x + n.y + w + d, top: [top[0], top[1] - 58], cc };
    });
    let links = "";
    items.forEach((it) => { links += `<path d="M${f1(it.top[0])} ${f1(it.top[1])} C${f1(it.top[0])} ${f1(it.top[1] - 80)} ${f1(cl[0])} ${f1(cl[1] + 140)} ${f1(cl[0])} ${f1(cl[1] + 60)}" fill="none" stroke="${P(it.cc)[1]}" stroke-width="2" stroke-dasharray="6 6" opacity=".75" filter="url(#glow)"/>`; });
    const cloud = halo(cl[0], cl[1], 170, 70, c, 0.4) + glass(cl[0] - 150, cl[1] - 52, 300, 104, c, { rx: 52 }) + icon(s.cloudIcon || "cloud", cl[0] - 96, cl[1], 42, b, 1.8) + text(cl[0] + 18, cl[1] - 4, s.cloud || "Cloud VoIP", "lc", "middle") + text(cl[0] + 18, cl[1] + 20, s.cloudSub || "", "sb", "middle", b);
    return g + links + sortDraw(items) + cloud;
  };
  // developers on podiums under a big code window + skill chips
  L.team = (s) => {
    U = 50; OX = 600; OY = 620; const c = s.accent, [a, b] = P(c);
    const cw = s.cw || 560, ch = 270, cx0 = 600 - cw / 2, cy0 = 70;
    let g = halo(600, cy0 + ch / 2, cw * 0.6, ch * 0.6, c, 0.25) + glass(cx0, cy0, cw, ch, c, { rx: 18, fo: 0.96 }) + `<rect x="${cx0}" y="${cy0}" width="${cw}" height="42" rx="18" fill="${a}" fill-opacity=".22"/><circle cx="${cx0 + 22}" cy="${cy0 + 21}" r="6" fill="#f43f5e"/><circle cx="${cx0 + 42}" cy="${cy0 + 21}" r="6" fill="#f59e0b"/><circle cx="${cx0 + 62}" cy="${cy0 + 21}" r="6" fill="#10b981"/><text x="${cx0 + 86}" y="${cy0 + 28}" class="cp" fill="#e2e8f0">${esc(s.file || "main.conf")}</text>`;
    const lines = s.code || [];
    lines.forEach((ln, i) => { g += `<text x="${cx0 + 24}" y="${cy0 + 78 + i * 30}" class="cd"><tspan fill="#64748b">${String(i + 1).padStart(2, " ")}  </tspan>${ln.map(([t, cc]) => `<tspan fill="${P(cc)[1]}">${esc(t)}</tspan>`).join("")}</text>`; });
    const n = (s.people || []).length, gap = 2.9, start = -((n - 1) * gap) / 2;
    const pods = (s.people || []).map((p, i) => { const cc = p.color || col(s, i), x = start + i * gap - 0.9 + i * 0.0, y = -0.9 - (i - (n - 1) / 2) * 0.0; let gg = box(x + (i - (n - 1) / 2) * 0.0, y - (i - (n - 1) / 2) * 1.45, 1.8, 1.8, 0.4, 0, cc, { glow: true, strip: true }); const tp = iso(x + 0.9, y - (i - (n - 1) / 2) * 1.45 + 0.9, 0.4); gg += halo(tp[0], tp[1], 50, 16, cc, 0.4) + `<circle cx="${f1(tp[0])}" cy="${f1(tp[1] - 52)}" r="38" fill="#0f1a33" stroke="${P(cc)[1]}" stroke-width="2" filter="url(#glow)"/><circle cx="${f1(tp[0])}" cy="${f1(tp[1] - 52)}" r="38" fill="${P(cc)[0]}" fill-opacity=".2"/>` + icon("user", tp[0], tp[1] - 52, 40, P(cc)[1], 1.8) + `<line x1="${f1(tp[0])}" y1="${f1(tp[1] - 92)}" x2="${f1(tp[0] * 0.6 + 600 * 0.4)}" y2="${cy0 + ch + 4}" stroke="${P(cc)[1]}" stroke-width="1.6" stroke-dasharray="5 6" opacity=".7"/>`; const l = label(tp[0], tp[1] + 64, p.role, p.sub, cc); return { g: gg, l, depth: i }; });
    let chips = ""; (s.skills || []).forEach((k, i) => { const side = i % 2 ? 1 : -1, row = Math.floor(i / 2); chips += chip(600 + side * (cw / 2 + 30), 110 + row * 66, k, col(s, i + 3), side > 0 ? "start" : "end", { small: true, mono: true }); });
    return g + sortDraw(pods) + chips;
  };
  // legacy vs modern
  L.compare = (s) => {
    U = 50; const c = s.accent; let g = "";
    const side = (cx, data, modern) => {
      OX = cx; OY = 470; const cc = modern ? c : "slate", [a, b] = P(cc); let gg = halo(cx, 520, 230, 90, modern ? c : "rose", modern ? 0.35 : 0.18);
      gg += box(-2.6, -2.6, 5.2, 5.2, 0.25, 0, cc, { edge: 0.5 });
      if (modern) { for (let i = 0; i < 3; i++) gg += box(-1.2, -1.2, 2.4, 2.4, 0.45, 0.25 + i * 0.55, c, { glow: true, strip: true, leds: true }); const t = iso(0, 0, 2.0); gg += halo(t[0], t[1] - 70, 110, 40, c, 0.45) + glass(t[0] - 95, t[1] - 120, 190, 76, c, { rx: 38 }) + icon(data.icon || "cloud", t[0] - 50, t[1] - 82, 34, b, 1.8) + text(t[0] + 18, t[1] - 76, data.badge || "Cloud", "lc"); }
      else { gg += box(-1.3, -1.0, 2.6, 2.0, 1.4, 0.25, "slate", { edge: 0.5, leds: true }); const t = iso(0, 0, 1.65); for (let k = 0; k < 5; k++) { const sx = t[0] - 70 + k * 35; gg += `<path d="M${sx} ${t[1] + 20} C${sx - 30} ${t[1] + 90} ${sx + 40} ${t[1] + 110} ${sx + (k - 2) * 30} ${t[1] + 170}" stroke="#64748b" stroke-width="3" fill="none" opacity=".75"/>`; } gg += emblem(t[0], t[1] - 70, 40, data.icon || "phone", "rose", { circle: true }); }
      gg += text(cx, 110, data.title, "ht", "middle") + text(cx, 140, data.sub || "", "hs", "middle", modern ? b : "#fda4af");
      (data.items || []).forEach((it, i) => { gg += chip(cx, 690 + i * 50, it, modern ? CYC[(i * 2 + (s.seed || 0)) % CYC.length] : "slate", "middle", { small: true, icon: modern ? "check" : "alert" }); });
      return gg;
    };
    g += side(300, s.left, false) + side(900, s.right, true);
    const [a, b] = P(c); g += `<g filter="url(#glow)"><path d="M520 470 H660" stroke="${b}" stroke-width="5" stroke-linecap="round"/><path d="M640 448 L672 470 L640 492" fill="none" stroke="${b}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    if (s.arrow) g += text(596, 440, s.arrow, "sb", "middle", b);
    return g;
  };
  // checklist card + emblem pedestal
  L.checklist = (s) => {
    const c = s.accent, [a, b] = P(c), right = s.emblemSide !== "left";
    const cx0 = right ? 70 : 520, cw = 610, items = s.items || [], ch = 120 + items.length * 84;
    const cy0 = 450 - ch / 2;
    let g = halo(cx0 + cw / 2, cy0 + ch + 10, cw * 0.45, 26, c, 0.3) + glass(cx0, cy0, cw, ch, c, { rx: 22, fo: 0.95 });
    g += icon(s.titleIcon || "check", cx0 + 44, cy0 + 52, 28, b, 2.2) + text(cx0 + 74, cy0 + 61, s.cardTitle || "", "lb", "start");
    items.forEach((it, i) => { const y = cy0 + 110 + i * 84, cc = it.color || col(s, i), [ka, kb] = P(cc); g += `<rect x="${cx0 + 24}" y="${y}" width="${cw - 48}" height="68" rx="14" fill="${ka}" fill-opacity=".1" stroke="${kb}" stroke-opacity=".35"/><circle cx="${cx0 + 60}" cy="${y + 34}" r="20" fill="${ka}" fill-opacity=".3" stroke="${kb}" stroke-width="1.5"/>` + icon(it.icon || "check", cx0 + 60, y + 34, 20, kb, 2.2) + text(cx0 + 96, y + 32, it.label, "lc", "start") + (it.sub ? text(cx0 + 96, y + 54, it.sub, "sb", "start", kb) : "") + `<g>${icon("check", cx0 + cw - 56, y + 34, 22, "#6ee7b7", 2.8)}</g>`; });
    U = 52; OX = right ? 960 : 260; OY = 560;
    g += halo(OX, OY + 30, 200, 70, c, 0.4) + box(-1.9, -1.9, 3.8, 3.8, 0.4, 0, c, { glow: true, strip: true, leds: true }) + box(-1.4, -1.4, 2.8, 2.8, 0.35, 0.4, c, { glow: true, edge: 1 });
    const t = iso(0, 0, 0.75); g += `<line x1="${f1(t[0])}" y1="${f1(t[1])}" x2="${f1(t[0])}" y2="${f1(t[1] - 80)}" stroke="${b}" stroke-width="2"/>` + emblem(t[0], t[1] - 150, 74, s.emblem || "shield", c) + text(t[0], t[1] + 78, s.badge || "", "lb") + (s.badgeSub ? text(t[0], t[1] + 102, s.badgeSub, "sb", "middle", b) : "");
    return g;
  };

  function render(spec) {
    uid = 0; U = 58; OX = spec.ox ?? 600; OY = spec.oy ?? 430;
    const acc = P(spec.accent || "violet");
    const body = (L[spec.layout || "hub"] || L.hub)(spec);
    let grid = "";
    if (spec.grid !== false) { const sU = 58, gx = 600, gy = 470; const g2 = (x, y) => [gx + (x - y) * C30 * sU, gy + (x + y) * 0.5 * sU]; for (let i = -9; i <= 9; i++) { const p = g2(i, -9), q = g2(i, 9), r = g2(-9, i), t = g2(9, i); grid += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}"/><line x1="${f1(r[0])}" y1="${f1(r[1])}" x2="${f1(t[0])}" y2="${f1(t[1])}"/>`; } }
    const stars = Array.from({ length: 70 }, (_, i) => { const r = Math.sin(i * 91.7 + (spec.seed || 1)) * 43758.5; const fx = r - Math.floor(r); const r2 = Math.sin(i * 12.9 + (spec.seed || 1) * 3) * 24634.6; const fy = r2 - Math.floor(r2); return `<circle cx="${(fx * W).toFixed(0)}" cy="${(fy * H).toFixed(0)}" r="${(fx * 1.6 + 0.4).toFixed(1)}" fill="${i % 4 ? "#94a3b8" : acc[1]}" opacity="${(0.12 + fy * 0.3).toFixed(2)}"/>`; }).join("");
    const bg = spec.bg || ["#111a3a", "#0a1128", "#050816"];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<radialGradient id="bg" cx="${spec.bgx || "50%"}" cy="${spec.bgy || "45%"}" r="75%"><stop offset="0" stop-color="${bg[0]}"/><stop offset=".55" stop-color="${bg[1]}"/><stop offset="1" stop-color="${bg[2]}"/></radialGradient>
<radialGradient id="vig" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${acc[0]}" stop-opacity=".16"/><stop offset="1" stop-color="${acc[0]}" stop-opacity="0"/></radialGradient>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>
<style>
text{font-family:"Segoe UI",Arial,sans-serif}
.lb,.ht,.sb,.hs,.lc,.kv{paint-order:stroke;stroke:#070c1d;stroke-width:5px;stroke-linejoin:round}
.lb{font-weight:700;font-size:21px;fill:#e2e8f0}
.lc{font-weight:700;font-size:19px;fill:#f1f5f9}
.sb{font-weight:500;font-size:15px}
.ht{font-weight:800;font-size:25px;fill:#fff;letter-spacing:.3px}
.hs{font-weight:600;font-size:16px}
.kv{font-weight:800;font-size:26px;fill:#fff}
.ck{font-weight:700;font-size:15px}
.cp{font:700 15px "Cascadia Mono",Consolas,monospace}
.cd{font:500 17px "Cascadia Mono",Consolas,monospace}
.sc{font-weight:700;font-size:20px}
.bn{font-weight:800;font-size:30px;opacity:.55}
.nm{font-weight:800;font-size:16px;fill:#fff}
.mi{font-weight:600;font-size:17px;fill:#e2e8f0}
.ap{font-weight:600;font-size:13px;fill:#cbd5e1}
.ur{font:500 13px "Cascadia Mono",Consolas,monospace;fill:#94a3b8}
</style>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<ellipse cx="600" cy="470" rx="580" ry="380" fill="url(#vig)"/>
<g stroke="${acc[1]}" stroke-opacity=".055" stroke-width="1">${grid}</g>
${stars}
${body}
${(spec.chips || []).map((k) => chip(k.x, k.y, k.text, k.color || "emerald", k.anchor || "middle", { icon: k.icon, mono: k.mono })).join("")}
</svg>`;
  }
  (typeof window !== "undefined" ? window : globalThis).DQIllustration = { render, icons: Object.keys(I) };
})();
