const wrap = (body, vb = '0 0 24 24') => `<svg class="ic" viewBox="${vb}" aria-hidden="true" fill="none" stroke="#4a2a18" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
export const ICONS = {
  coin: wrap('<circle cx="12" cy="12" r="9" fill="#ffc531"/><circle cx="12" cy="12" r="5.5" fill="#f2a900"/><path d="M12 8.5v7M9.8 10.2h3.2a1.3 1.3 0 010 2.6h-2a1.3 1.3 0 000 2.6h3.2" stroke-width="1.4"/>').replace('class="ic', 'class="ic ic-coin'),
  gift: wrap('<rect x="3.5" y="9" width="17" height="11" rx="2" fill="#e8574a"/><rect x="2.5" y="6.5" width="19" height="4" rx="1.5" fill="#ff7a6b"/><path d="M12 6.5V20" /><path d="M12 6.5C9 2.5 5.5 4.5 8 6.5M12 6.5c3-4 6.5-2 4 0" fill="#ffc531"/>'),
  book: wrap('<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5z" fill="#7bb661"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.500c.8 0 1.500-.7 1.500-1.500z" fill="#a5d48a"/>'),
  hammer: wrap('<path d="M10.600 10.200l-7 7.600a1.900 1.900 0 002.700 2.700l7.400-7.200z" fill="#c98a4b"/><path d="M8.800 6.800l4.400-3.600c2.600-.6 5 .2 6.600 2.200l1.700 2.100-2.600 2.300-1.500-1.200-2.700 2.600-2.900-3.100z" fill="#aab4bd"/>'),
  gear: wrap('<path d="M18.88 9.87L21.86 10.31L21.86 13.69L18.88 14.13L18.37 15.36L20.17 17.77L17.77 20.17L15.36 18.37L14.13 18.88L13.69 21.86L10.31 21.86L9.87 18.88L8.64 18.37L6.23 20.17L3.83 17.77L5.63 15.36L5.12 14.13L2.14 13.69L2.14 10.31L5.12 9.87L5.63 8.64L3.83 6.23L6.23 3.83L8.64 5.63L9.87 5.12L10.31 2.14L13.69 2.14L14.13 5.12L15.36 5.63L17.77 3.83L20.17 6.23L18.37 8.64Z" fill="#f4ead3"/><circle cx="12" cy="12" r="3.2" fill="#c8905a"/>'),
  help: wrap('<circle cx="12" cy="12" r="9" fill="#9cc9f0"/><path d="M9.500 9.500a2.500 2.500 0 114 2c-.9.6-1.500 1.100-1.500 2.200M12 17h.01"/>'),
  levels: wrap('<rect x="4" y="4" width="7" height="7" rx="2" fill="#ffb74d"/><rect x="13" y="4" width="7" height="7" rx="2" fill="#ffd54f"/><rect x="4" y="13" width="7" height="7" rx="2" fill="#ffd54f"/><rect x="13" y="13" width="7" height="7" rx="2" fill="#ffb74d"/>'),
  play: wrap('<path d="M8 5.500v13l11-6.500z" fill="#fff"/>'),
  lock: wrap('<rect x="5" y="10.500" width="14" height="9.500" rx="2" fill="#bba27a"/><path d="M8 10.500V8a4 4 0 018 0v2.500"/>'),
  star: wrap('<path d="M12 3.500l2.700 5.500 6 .9-4.400 4.200 1 6-5.300-2.900-5.300 2.900 1-6L3.300 9.900l6-.9z" fill="#ffc531"/>'),
  back: wrap('<path d="M15 5l-7 7 7 7" stroke-width="2.600"/>'),
};
