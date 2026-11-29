const paths = {
 grid:'<rect x="3" y="3" width="7.3" height="7.3" rx="1.4"/><rect x="13.7" y="3" width="7.3" height="7.3" rx="1.4"/><rect x="3" y="13.7" width="7.3" height="7.3" rx="1.4"/><rect x="13.7" y="13.7" width="7.3" height="7.3" rx="1.4"/>',
 history:'<path d="M3 10a9 9 0 1 1 2.3 8.3M3 4v6h6m3-4v6l4 2"/>',
 tools:'<path d="M14 5a5 5 0 0 0-6 6L3.5 16a2.7 2.7 0 0 0 4 4l5-5a5.2 5.2 0 0 0 6.4-6.5l-3.2 3.1-3.1-3.1L16 5z"/>',
 wallet:'<path d="M20 7V4H6a2 2 0 0 0 0 4h15v12H5a2 2 0 0 1-2-2V6m18 5h-5v5h5"/><path d="M18.2 13.5h.1"/>',
 gauge:'<path d="M4.2 18a9 9 0 1 1 15.6 0H4.2Z"/><path d="m12 14 4.5-5M7 10l1 1m4-5v2"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18"/>',
 doc:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', right:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',
 drop:'<path d="M12 2s-7 8.3-7 13a7 7 0 0 0 14 0c0-4.7-7-13-7-13Z"/><path d="M8 15a4 4 0 0 0 3 4"/>',
 belt:'<path d="M4 8a5 5 0 0 1 8-4l7.2 7.3a5.3 5.3 0 0 1-7.5 7.4l-7-7A5 5 0 0 1 4 8Z"/><circle cx="8.5" cy="8.3" r="1.8"/><circle cx="15.5" cy="15.5" r="2.2"/>',
 brakes:'<circle cx="12" cy="12" r="8.7"/><circle cx="12" cy="12" r="3"/><path d="m16 4 3 2 2 4-3 1-2-3z"/>',
 filter:'<path d="M3 5h18l-7 8v5l-4 2v-7z"/>', wheel:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5 5 2 2m10 10 2 2m0-14-2 2M5 19l2-2"/>',
 battery:'<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M6 6V3h3v3m6 0V3h3v3M5 13h4m6 0h4m-2-2v4"/>',
 edit:'<path d="m4 15-1 6 6-1L20 9l-5-5Zm8-8 5 5"/>',book:'<path d="M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 6v15"/>',
 check:'<path d="m4 12 5 5L20 6"/>',leaf:'<path d="M12 3v18m-4-5H5v-5h14v5h-3M7 11l2-5h6l2 5"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',external:'<path d="M13 4h7v7m0-7L10 14m0-10H4v16h16v-6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.5"/>',receipt:'<path d="m5 3 2 1.5L9 3l3 1.5L15 3l2 1.5L19 3v18l-2-1.5-2 1.5-3-1.5L9 21l-2-1.5L5 21zM8.5 9h7m-7 4h7"/>',
 money:'<path d="M17 5a6 6 0 0 0-4-1c-4 0-6 4-6 8s2 8 6 8a7 7 0 0 0 4-1M4 10h11M4 14h10"/>',
 list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1"/>'
};
export const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||paths.tools)+'</svg>';
