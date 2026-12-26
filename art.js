// Original vector artwork. No remote assets or emoji fonts.
function artwork(name) {
  const icons = {
    leaf: '<path fill="#74aa54" d="M21 37Q-1 30 8 12Q21 10 26 29Q22 5 42 4Q47 26 28 36Z"/><path stroke="#25604b" d="M20 43L36 13M25 34L13 20"/>',
    tomato: '<path fill="#e96242" d="M24 13C4 5-3 39 22 43C45 46 50 7 24 13"/><path fill="#39815e" d="M23 12L25 3L28 4L26 12L37 10L29 16L32 21L23 17L17 22L19 15L10 11Z"/><path d="M11 27Q12 22 15 21" stroke="#ffb28e"/>',
    yogurt: '<path fill="#fffaf1" stroke="#337582" d="M10 13L14 41H34L38 13Z"/><path fill="#83c4cc" d="M11 20H37L35 34H13Z"/><rect fill="#347787" x="6" y="8" width="36" height="7" rx="3"/><path d="M23 21Q15 29 23 32Q32 32 23 21" fill="white"/>',
    bread: '<path fill="#ce833a" d="M9 21Q-2 6 21 5Q48 4 39 20V39Q39 43 34 43H12Q8 43 9 39Z"/><path fill="#ffdc94" d="M12 21Q4 9 21 9Q42 9 34 21V38H12Z"/><path stroke="#d09554" d="M19 20h1M26 26h1M20 31h1"/>',
    carrot: '<path fill="#3d8c59" d="M29 17L23 4L31 6L32 12L39 2L43 7L36 14L46 14L43 21Z"/><path fill="#f48e36" d="M6 44Q2 42 17 15Q22 5 34 18Q40 25 30 30Z"/><path stroke="#bd562b" d="M15 21l5 4M10 31l4 3M28 31l-3-3"/>',
    apple: '<path fill="#ee9744" d="M24 14C8 3 0 26 13 40Q17 45 24 41Q31 45 36 39C50 17 36 8 24 14"/><path stroke="#795832" d="M24 16Q24 7 18 5"/><path fill="#488856" d="M25 12Q26 2 39 4Q37 12 25 12"/>',
    jar: '<rect x="10" y="11" width="28" height="32" rx="7" fill="#dea457"/><rect x="11" y="6" width="26" height="8" rx="2" fill="#366853"/><path fill="#fff1c9" d="M10 20H38V34H10Z"/><path stroke="#be8644" d="M19 27h10"/>'
  };
  const key = /spinach|herb|mint|coriander|lettuce|greens/i.test(name) ? 'leaf' :
    /tomato/i.test(name) ? 'tomato' : /curd|yogurt|milk|paneer|cheese/i.test(name) ? 'yogurt' :
    /loaf|bread|toast|roti/i.test(name) ? 'bread' : /carrot|radish/i.test(name) ? 'carrot' :
    /fruit|apple|orange|mango/i.test(name) ? 'apple' : 'jar';
  return '<svg viewBox="0 0 48 48" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">' + icons[key] + '</svg>';
}
