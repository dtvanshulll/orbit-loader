/*!
 * TraceLoop — SCENE CONFIGS, part twenty-five: the re-audit harvest from
 * juice-shop — a digital wallet and a passkeys manager.
 *
 * Compositions from the MIT sources in
 * docs/research/TEMPLATE_HARVEST_MASTER_TRACKER.md:
 * wallet.component.html, wallet-web3.component.html and
 * manage-passkeys.component.html (juice-shop/juice-shop). Markup is ours,
 * inline styled, on the palette and the 4px grid. All static.
 */
(function (global) {
  "use strict";
  var list = global.ORBIT_ANIMATIONS = global.ORBIT_ANIMATIONS || [];

  var HEAD = "font-family:var(--pg-font-head,Poppins,Arial,sans-serif)";
  var BODY = "font-family:var(--pg-font-body,Lora,Georgia,serif)";
  var MONO = "font-family:var(--pg-font-mono,ui-monospace,SFMono-Regular,Menlo,monospace)";
  var MUTED = "color:#8f8d84";
  var QUIET = "color:#b0aea5";
  var SOFT = "color:#e8e6dc";
  var INK = "color:#faf9f5";
  var RULE = "border-top:1px solid #33312c";
  var CARD = "border-radius:8px;background:#1c1b19;border:1px solid #33312c";
  var CHIP = "padding:2px 7px;border-radius:4px;background:#262420;border:1px solid #45423a;" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;color:#e8e6dc;white-space:nowrap";

  function icon(d, size, color) {
    return "<svg viewBox='0 0 24 24' width='" + (size || 14) + "' height='" + (size || 14) +
      "' aria-hidden='true' fill='none' stroke='" + (color || "#e8e6dc") +
      "' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='" + d + "'/></svg>";
  }
  var KEY = "m2 21 9.6-9.6m-4.1 4.1 2.3 2.3a1 1 0 0 1 0 1.4l-2.1 2.1a1 1 0 0 1-1.4 0L4 19M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4";
  var TRASH = "M10 11v6m4-6v6m5-11v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2";
  var PLUS = "M5 12h14m-7-7v14";
  var WALLET = "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4";
  var FINGER = "M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4M14 13.12c0 2.38 0 6.38-1 8.88m4.29-.98c.12-.6.43-2.3.5-3.02M2 12a10 10 0 0 1 18-6M2 16h.01m19.79 0c.2-2 .131-5.354 0-6M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2m2.31 12c.21-.66.45-1.32.57-2M9 6.8a6 6 0 0 1 9 5.2v2";
  var CHECK = "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3 3";
  var LOADER = "M21 12a9 9 0 1 1-6.219-8.56";

  list.push(

  /* ---------------- Wallet ---------------- */
  {
    name: "Digital Wallet",
    style: "static",
    category: "Wallet",
    motion: "static",
    note: "A store-of-value panel: the balance stated once, big, then the deposit as an amount field with its real limits and quick amounts — plus the honest link to the newer web3 wallet",
    tags: ['wallet','balance','deposit','money','fintech','stored value','web3'],
    box: {
      width: 400, height: 300, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px'>" +
            "<div style='display:flex;align-items:center;gap:8px'>" +
              "<span style='width:28px;height:28px;border-radius:8px;background:#262420;border:1px solid #45423a;display:inline-flex;align-items:center;justify-content:center'>" + icon(WALLET, 15, "#e8e6dc") + "</span>" +
              "<span style='" + HEAD + ";font-size:14px;font-weight:600;" + INK + "'>Digital wallet</span></div>" +
            "<span style='" + BODY + ";font-size:10.5px;color:#6d6c6a'>Try the crypto wallet →</span></div>" +
          "<div style='padding:14px 16px;" + CARD + "'>" +
            "<div style='" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + ";margin-bottom:2px'>Balance</div>" +
            "<div style='" + MONO + ";font-size:24px;font-weight:600;" + INK + "'>£42.50</div></div>" +
          "<div style='" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + ";margin:14px 0 6px'>Add money</div>" +
          "<div style='display:flex;gap:8px;align-items:stretch'>" +
            "<div style='flex:1;padding:8px 12px;border-radius:6px;background:#262420;border:1px solid #45423a;" + MONO + ";font-size:12.5px;" + INK + "'>£25.00</div>" +
            "<span style='padding:6px 9px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;" + MONO + ";font-size:10px;" + QUIET + "'>+£10</span>" +
            "<span style='padding:6px 9px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;" + MONO + ";font-size:10px;" + QUIET + "'>+£25</span>" +
            "<span style='padding:6px 9px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;" + MONO + ";font-size:10px;color:#45423a'>+£100</span></div>" +
          "<div style='" + BODY + ";font-size:10.5px;" + QUIET + ";margin-top:6px'>Between £5 and £500 per deposit.</div>" +
          "<div style='display:flex;justify-content:flex-end;margin-top:12px'>" +
            "<button type='button' style='padding:8px 16px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:11.5px;font-weight:600;cursor:pointer'>Deposit</button></div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Security ---------------- */
  {
    name: "Passkeys Manager",
    style: "static",
    category: "Security",
    motion: "static",
    note: "The account-security page: each credential named by its real provider, dated, individually removable — and the one whose provider cannot be identified says so instead of guessing",
    tags: ['passkeys','security','account','credentials','webauthn','authentication','settings'],
    box: {
      width: 440, height: 332, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;align-items:center;gap:8px;margin-bottom:4px'>" +
            "<span style='width:28px;height:28px;border-radius:8px;background:#262420;border:1px solid #45423a;display:inline-flex;align-items:center;justify-content:center'>" + icon(FINGER, 15, "#e8e6dc") + "</span>" +
            "<span style='" + HEAD + ";font-size:14px;font-weight:600;" + INK + "'>Manage passkeys</span></div>" +
          "<p style='margin:0 0 12px;" + BODY + ";font-size:11px;line-height:1.5;" + QUIET + "'>Passkeys replace passwords: they stay on your devices and sign in with a fingerprint or face.</p>" +
          "<div style='display:grid;gap:6px'>" +
            "<div style='display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
              "<span style='display:inline-flex'>" + icon(KEY, 15, "#e8e6dc") + "</span>" +
              "<div style='flex:1'><div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + "'>Google Password Manager</div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + QUIET + "'>Added 12 Aug 2026</div></div>" +
              "<span style='display:inline-flex;padding:6px;border-radius:6px;border:1px solid #33312c;cursor:pointer'>" + icon(TRASH, 13, "#8f8d84") + "</span></div>" +
            "<div style='display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
              "<span style='display:inline-flex'>" + icon(KEY, 15, "#e8e6dc") + "</span>" +
              "<div style='flex:1'><div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + "'>1Password</div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + QUIET + "'>Added 3 Mar 2026</div></div>" +
              "<span style='display:inline-flex;padding:6px;border-radius:6px;border:1px solid #33312c;cursor:pointer'>" + icon(TRASH, 13, "#8f8d84") + "</span></div>" +
            "<div style='display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:8px;background:#1c1b19;border:1px dashed #45423a'>" +
              "<span style='display:inline-flex'>" + icon(KEY, 15, "#8f8d84") + "</span>" +
              "<div style='flex:1'><div style='display:flex;align-items:center;gap:6px'><span style='" + HEAD + ";font-size:12px;" + SOFT + "'>Unknown provider</span>" +
              "<span style='" + CHIP + "'>d345…53aa</span></div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + QUIET + "'>Added 27 Jan 2026</div></div>" +
              "<span style='display:inline-flex;padding:6px;border-radius:6px;border:1px solid #33312c;cursor:pointer'>" + icon(TRASH, 13, "#8f8d84") + "</span></div>" +
          "</div>" +
          "<div style='display:flex;justify-content:flex-end;margin-top:12px;padding-top:12px;" + RULE + "'>" +
            "<button type='button' style='display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:11.5px;font-weight:600;cursor:pointer'>" +
            icon(PLUS, 13, "#141413") + "Add passkey</button></div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Authentication ---------------- */
  {
    name: "Lock Screen",
    style: "static",
    category: "Authentication",
    motion: "static",
    note: "The in-between state a dashboard owns but rarely designs: you are still signed in, the screen is not yours until the password comes back — and signing out stays one click away",
    tags: ['lock','screenlock','authentication','password','session','idle','security'],
    box: {
      width: 360, height: 328, borderRadius: 8,
      html:
        "<div style='padding:24px;display:flex;flex-direction:column;align-items:center;text-align:center;height:100%;box-sizing:border-box;justify-content:center;gap:0'>" +
          "<div style='width:56px;height:56px;border-radius:50%;background:#262420;border:1px solid #45423a;display:flex;align-items:center;justify-content:center;" + HEAD + ";font-size:18px;font-weight:600;" + SOFT + ";margin-bottom:10px'>AO</div>" +
          "<div style='" + HEAD + ";font-size:14px;font-weight:600;" + INK + "'>Ada Okafor</div>" +
          "<div style='" + BODY + ";font-size:11px;" + QUIET + ";margin-bottom:16px'>ada@studio.co · locked 14 min ago</div>" +
          "<div style='width:100%;padding:9px 12px;border-radius:6px;background:#262420;border:1px solid #45423a;display:flex;align-items:center;gap:8px;margin-bottom:6px'>" +
            "<span style='" + MONO + ";font-size:12px;letter-spacing:0.18em;" + INK + "'>••••••••••</span>" +
            "<span style='flex:1'></span>" +
            "<span style='" + BODY + ";font-size:10px;color:#6d6c6a'>show</span></div>" +
          "<div style='width:100%;text-align:left;margin-bottom:16px'><span style='" + BODY + ";font-size:10.5px;color:#6d6c6a'>Three attempts before the session ends.</span></div>" +
          "<button type='button' style='width:100%;padding:10px 0;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:12px;font-weight:600;cursor:pointer'>Unlock</button>" +
          "<div style='margin-top:12px'><span style='" + BODY + ";font-size:10.5px;color:#6d6c6a'>Not you? <span style='text-decoration:underline;" + QUIET + ";cursor:pointer'>Sign out</span></span></div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- AI Assistant ---------------- */
  {
    name: "Chain of Thought",
    style: "static",
    category: "AI Assistant",
    motion: "static",
    note: "An AI answer that shows its work: the reasoning collapsed into one honest summary line, the steps beneath with their real states — two done, one still running — and the answer only after them",
    tags: ['ai','assistant','reasoning','trace','chain of thought','llm','steps','transparency'],
    box: {
      width: 420, height: 356, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;align-items:center;justify-content:space-between;margin-bottom:10px'>" +
            "<span style='" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + "'>Reasoning</span>" +
            "<span style='" + CHIP + "'>3 steps · 8s</span></div>" +
          "<div style='display:grid;gap:7px;padding:12px 14px;" + CARD + "'>" +
            "<div style='display:flex;align-items:center;gap:9px'>" + icon(CHECK, 14, "#e8e6dc") +
              "<span style='" + HEAD + ";font-size:11.5px;" + SOFT + "'>Read the build log for dpl_8Kx2</span></div>" +
            "<div style='display:flex;align-items:center;gap:9px'>" + icon(CHECK, 14, "#e8e6dc") +
              "<span style='" + HEAD + ";font-size:11.5px;" + SOFT + "'>Searched the web for next.js image cache key</span></div>" +
            "<div style='display:flex;align-items:center;gap:9px'>" + icon(LOADER, 14, "#8f8d84") +
              "<span style='" + HEAD + ";font-size:11.5px;" + QUIET + "'>Searched the code for cacheKey</span>" +
              "<span style='" + MONO + ";font-size:9.5px;color:#45423a'>running</span></div>" +
          "</div>" +
          "<div style='margin:12px 0 10px;" + RULE + "'></div>" +
          "<p style='margin:0;" + BODY + ";font-size:11.5px;line-height:1.55;" + QUIET + "'>The cache key was missing the locale segment, so every locale wrote over the same entry. Key it by locale and the stale images stop.</p>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Form ---------------- */
  {
    name: "Questionnaire",
    style: "static",
    category: "Form",
    motion: "static",
    note: "One question at a time, told honestly: where you are, what is required, a skip for the ones that are not — and the progress bar that never lies about either",
    tags: ['questionnaire','survey','form','quiz','one per screen','progress','skip'],
    box: {
      width: 400, height: 324, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px'>" +
            "<span style='" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + "'>Question 2 of 5</span>" +
            "<span style='" + BODY + ";font-size:10.5px;color:#6d6c6a'>optional</span></div>" +
          "<div style='height:3px;border-radius:2px;background:#262420;margin-bottom:14px;position:relative'>" +
            "<span style='position:absolute;left:0;top:0;bottom:0;width:40%;border-radius:2px;background:#faf9f5'></span></div>" +
          "<div style='" + HEAD + ";font-size:13.5px;font-weight:600;" + INK + ";margin-bottom:10px'>What should the weekly digest lead with?</div>" +
          "<div style='display:grid;gap:6px'>" +
            "<div style='display:flex;align-items:center;gap:9px;padding:8px 12px;border-radius:6px;background:#262420;border:1px solid #faf9f5'>" +
              "<span style='width:14px;height:14px;border-radius:50%;background:#faf9f5;border:4px solid #faf9f5;box-sizing:border-box;box-shadow:0 0 0 1px #45423a'></span>" +
              "<span style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + "'>Progress against last week</span></div>" +
            "<div style='display:flex;align-items:center;gap:9px;padding:8px 12px;border-radius:6px;background:#1c1b19;border:1px solid #33312c'>" +
              "<span style='width:14px;height:14px;border-radius:50%;border:1px solid #45423a;box-sizing:border-box'></span>" +
              "<span style='" + HEAD + ";font-size:12px;" + SOFT + "'>Decisions made</span></div>" +
            "<div style='display:flex;align-items:center;gap:9px;padding:8px 12px;border-radius:6px;background:#1c1b19;border:1px solid #33312c'>" +
              "<span style='width:14px;height:14px;border-radius:50%;border:1px solid #45423a;box-sizing:border-box'></span>" +
              "<span style='" + HEAD + ";font-size:12px;" + SOFT + "'>Risks and blockers</span></div>" +
          "</div>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;" + RULE + "'>" +
            "<span style='" + BODY + ";font-size:10.5px;color:#6d6c6a;cursor:pointer;text-decoration:underline'>Skip question</span>" +
            "<div style='display:flex;gap:8px'>" +
              "<button type='button' style='padding:7px 12px;border-radius:6px;border:1px solid #45423a;background:transparent;color:#e8e6dc;" + HEAD + ";font-size:11px;cursor:pointer'>Back</button>" +
              "<button type='button' style='padding:7px 14px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:11px;font-weight:600;cursor:pointer'>Next</button></div></div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Form (password strength) ---------------- */
  {
    name: "Password Strength",
    style: "static",
    category: "Form",
    motion: "static",
    note: "The meter that argues with you: four segments, the requirement list with each rule honestly ticked or not, and the verdict in words — never a colour alone",
    tags: ['password','strength','meter','signup','form','security','validation'],
    box: {
      width: 380, height: 300, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + ";margin-bottom:6px'>Create password</div>" +
          "<div style='display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:6px;background:#262420;border:1px solid #45423a;margin-bottom:8px'>" +
            "<span style='" + MONO + ";font-size:12.5px;" + INK + "'>harbour-light_9</span>" +
            "<span style='flex:1'></span>" +
            "<span style='" + BODY + ";font-size:10px;color:#6d6c6a'>show</span></div>" +
          "<div style='display:flex;gap:4px;margin-bottom:6px'>" +
            "<span style='flex:1;height:4px;border-radius:2px;background:#faf9f5'></span>" +
            "<span style='flex:1;height:4px;border-radius:2px;background:#faf9f5'></span>" +
            "<span style='flex:1;height:4px;border-radius:2px;background:#faf9f5'></span>" +
            "<span style='flex:1;height:4px;border-radius:2px;background:#45423a'></span></div>" +
          "<div style='display:flex;justify-content:space-between;margin-bottom:12px'>" +
            "<span style='" + HEAD + ";font-size:11.5px;font-weight:600;" + INK + "'>Strong</span>" +
            "<span style='" + BODY + ";font-size:10.5px;" + QUIET + "'>3 of 4 rules met</span></div>" +
          "<div style='display:grid;gap:5px;padding:12px 14px;" + CARD + "'>" +
            "<div style='display:flex;align-items:center;gap:8px'>" + icon(CHECK, 13, "#e8e6dc") +
              "<span style='" + BODY + ";font-size:11px;" + SOFT + "'>At least 12 characters</span></div>" +
            "<div style='display:flex;align-items:center;gap:8px'>" + icon(CHECK, 13, "#e8e6dc") +
              "<span style='" + BODY + ";font-size:11px;" + SOFT + "'>Upper and lower case</span></div>" +
            "<div style='display:flex;align-items:center;gap:8px'>" + icon(CHECK, 13, "#e8e6dc") +
              "<span style='" + BODY + ";font-size:11px;" + SOFT + "'>A number or symbol</span></div>" +
            "<div style='display:flex;align-items:center;gap:8px'>" +
              "<span style='display:inline-flex;width:13px;height:13px;border-radius:50%;border:1px solid #45423a;box-sizing:border-box'></span>" +
              "<span style='" + BODY + ";font-size:11px;" + QUIET + "'>Not used on another site</span></div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  }

  );
})(typeof window !== "undefined" ? window : this);
