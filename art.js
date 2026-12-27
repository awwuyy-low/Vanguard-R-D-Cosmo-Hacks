/* School Tycoon • hand-drawn interface sprites */
const art = (() => {
const sprites = {
  coin:'<circle cx="24" cy="25" r="20" fill="#ed9129"/><circle cx="24" cy="22" r="19" fill="#ffdb46"/><circle cx="24" cy="22" r="14" fill="#ffb329" stroke="#d78120" stroke-width="2"/><path d="m24 10 3.8 7.6 8.2 1.3-6 6 1.5 8.1-7.5-4-7.5 4 1.5-8.1-6-6 8.2-1.3z" fill="#fff28a" stroke="none"/><path d="M10 15q4-7 11-8" stroke="white"/>',
  calendar:'<rect x="5" y="9" width="38" height="34" rx="6" fill="#c4d8f3"/><rect x="5" y="7" width="38" height="33" rx="6" fill="#fff"/><path d="M5 18v-6q0-5 6-5h26q6 0 6 5v6z" fill="#ff6853"/><path d="M15 4v7M33 4v7" stroke-width="4"/><path stroke="#4774a2" stroke-width="4" d="M14 24h2m7 0h2m7 0h2M14 32h2m7 0h2"/><path d="M32 32h2" stroke="#ff6853" stroke-width="4"/>',
  clock:'<circle cx="24" cy="24" r="20" fill="#60ccfe"/><circle cx="24" cy="24" r="15" fill="white" stroke-width="2"/><path d="M24 13v11l8 4" stroke-width="3.8"/>',
  bell:'<circle cx="23" cy="8" r="5" fill="#ffba28"/><circle cx="24" cy="38" r="6" fill="#fe8d27"/><path d="M6 34C16 23 5 10 23 8 42 8 32 25 42 34Z" fill="#ffca30"/><path d="M26 12q2 11 6 20h6q-4-5-4-11-1-7-8-9" stroke="none" fill="#ff9023"/><rect x="4" y="31" width="40" height="6" rx="3" fill="#ffe762"/><path d="M16 21q0-5 5-7" stroke="#fff4ae" stroke-width="4"/>',
  food:'<circle cx="24" cy="24" r="16" fill="white"/><circle cx="24" cy="24" r="10.5" stroke="#b1c7de" stroke-width="2"/><path d="M4 6v34M1.5 7v9q2.5 5 5 0V7M44 40V7q-5 4-5 15h5" fill="#c5dcff" stroke-width="2.6"/><path d="M16 27a8 8 0 0 1 16 0z" fill="#ffaf35" stroke-width="2"/><path d="M19 19q-3-4 2-4l3 2q4-7 6 1l-2 4z" fill="#8ed840" stroke-width="2"/>',
  people:'<path d="M2 39V29q0-7 10-7t10 8v9z" fill="#60c0ff"/><circle cx="12" cy="16" r="7" fill="#ffcd8a"/><path d="M26 39V29q0-7 10-7t10 8v9z" fill="#fd8b63"/><circle cx="36" cy="16" r="7" fill="#ffddba"/><path d="M12 42V31q0-10 12-10t12 10v11z" fill="#65dca0"/><circle cx="24" cy="14" r="9" fill="#ffce93"/><path d="M15 14q6 0 11-6l7 5Q30 3 23 5q-8 0-8 9" fill="#835035"/>',
  chair:'<path d="M11 26v16m24-16v16M10 29V9q0-5 6-5h16q6 0 6 5v20" stroke-width="4"/><rect x="8" y="4" width="32" height="17" rx="5" fill="#ffaf54"/><rect x="5" y="26" width="38" height="9" rx="3" fill="#ffbf5c"/><path d="M13 9h18" stroke="#ffe08f"/>',
  tray:'<rect x="3" y="31" width="42" height="8" rx="4" fill="#4bb2d9"/><path d="M8 30a16 16 0 0 1 32 0z" fill="#b0e3ff"/><circle cx="24" cy="10" r="4" fill="#ffbb31"/><path d="M14 24q1-4 6-5" stroke="white"/>',
  sound:'<path d="M6 17h8L26 7v34L14 31H6Z" fill="#57bcff"/><path d="M32 17q6 7 0 14M38 11q11 13 0 26" stroke-width="4"/>',
  muted:'<path d="M6 17h8L26 7v34L14 31H6Z" fill="#aebed4"/><path d="M33 19l10 10m0-10L33 29" stroke="#f34e30" stroke-width="5"/>',
  gear:'<path fill="#a4c6e4" d="M19 4h10l1 5 5 3 5-2 5 9-4 3v5l4 3-5 9-6-2-4 2-1 5H19l-1-5-5-3-5 2-5-9 4-3v-5l-4-3 5-9 6 2 4-2z"/><circle cx="24" cy="24" r="8" fill="white"/>',
  play:'<path fill="currentColor" stroke="currentColor" d="M13 7q-2-1-2 3v28q0 4 3 2l24-14q4-2 0-4z"/>',
  pause:'<path d="M16 11v26M32 11v26" stroke="currentColor" stroke-width="10"/>',
  again:'<path d="M9 20a16 16 0 1 1 1 12M7 8l1 13 13-1" stroke="currentColor" stroke-width="5"/>',
  arrow:'<path d="M9 24h30M26 11l13 13-13 13" stroke="currentColor" stroke-width="6"/>',
  close:'<path d="m12 12 24 24m0-24L12 36" stroke="currentColor" stroke-width="6"/>',
  cash:'<g transform="rotate(-7 24 24)" stroke-width="2.2"><path d="M12 22V9h25v14" fill="#4a87a7"/><rect x="8" y="4" width="31" height="14" rx="3" fill="#d9f2ff"/><rect x="12" y="7" width="23" height="8" rx="1" fill="#224653" stroke="none"/><path d="M24 10v2m4-2v2m4-2v2" stroke="#79ffae"/><path d="M4 31l6-12h28l6 12v8H4z" fill="#8eddf4"/><rect x="3" y="31" width="42" height="12" rx="3" fill="#5c96cc"/><path d="M9 36h30v5H9z" fill="#cdeeff"/><path d="M21 38h6M14 23h2m4 0h2m4 0h2m-16 4h2m5 0h2m5 0h2"/><path d="M33 23l2 4h-3z" fill="#ff7e4e" stroke="#e35c44"/></g>',
  tables:'<g stroke-width="2.1"><path d="M12 20v17m24-17v17M23 29v15" stroke-width="4"/><path d="M4 20v5l19 10 21-10v-5" fill="#cf6b31"/><path d="M4 20 23 9l21 11-21 11z" fill="#ffcb68"/><path d="m12 19 11-6 10 5" stroke="#ffecae"/><path d="M3 33v6m11-6v6m20-6v6m10-6v6" stroke-width="3"/><ellipse cx="9" cy="31.5" rx="8" ry="5" fill="#55d5c8"/><ellipse cx="39" cy="31.5" rx="8" ry="5" fill="#55d5c8"/></g>',
  early:'<g transform="rotate(9 22 22)" stroke-width="2.4"><path fill="#ff6a54" d="m5 19 14-12Q4-1 5 19ZM29 7l14 12Q45 0 29 7Z"/><path d="M10 41l5-6m23 6-5-6" stroke-width="5"/><circle cx="24" cy="25" r="17" fill="#ff705d"/><circle cx="24" cy="25" r="13" fill="#fff8e3"/><path d="M24 16v9l-6 4" stroke-width="3.5"/></g>',
  plus:'<path d="M9 24h30M24 9v30" stroke-width="5"/>',
  minus:'<path d="M9 24h30" stroke-width="5"/>'
};
return (name)=>'<svg class="icon '+name+'" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="#1b324c" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">'+sprites[name]+'</svg>';
})();
