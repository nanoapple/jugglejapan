// Original, hand-drawn kawaii icons for JuggleJapan.
// Every icon shares a 48×48 viewBox and the same soft palette, so they can be
// dropped anywhere at any size. They are purely decorative (aria-hidden).

const ink = '#5B4048';
const line = `stroke="${ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;
const blush = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="2.4" ry="1.4" fill="#FFB3BF"/><ellipse cx="${x2}" cy="${y}" rx="2.4" ry="1.4" fill="#FFB3BF"/>`;
const petal = 'M24 24C18 18 17 9.5 21.5 7L24 9.6L26.5 7C31 9.5 30 18 24 24Z';

const shapes = {
  sakura: `<g fill="#F7B6C8" ${line}>${[0, 72, 144, 216, 288].map(r => `<path d="${petal}" transform="rotate(${r} 24 24)"/>`).join('')}</g>
    <circle cx="24" cy="24" r="3.4" fill="#F6CF6B" ${line}/>`,

  onigiri: `<path d="M24 6C27 6 29 8 31 11L41 29C44 35 41 41 34 41H14C7 41 4 35 7 29L17 11C19 8 21 6 24 6Z" fill="#FFFFFF" ${line}/>
    <path d="M16 31H32V41H16Z" fill="#3F4A4E"/>
    <path d="M14 41H34" ${line}/>
    <circle cx="19.5" cy="23.5" r="1.7" fill="${ink}"/><circle cx="28.5" cy="23.5" r="1.7" fill="${ink}"/>
    <path d="M22 26.5Q24 28.6 26 26.5" fill="none" ${line}/>${blush(16.2, 31.8, 27)}`,

  // The brand mascot: an onigiri juggling three balls (sakura, matcha and yuzu).
  juggler: `<path d="M10 16Q24 -3 38 16" fill="none" stroke="#F7B6C8" stroke-width="1.6" stroke-dasharray="1.5 3" stroke-linecap="round"/>
    <g transform="translate(5.3 10.6) scale(.78)">
      <path d="M24 6C27 6 29 8 31 11L41 29C44 35 41 41 34 41H14C7 41 4 35 7 29L17 11C19 8 21 6 24 6Z" fill="#FFFFFF" ${line}/>
      <path d="M16 31H32V41H16Z" fill="#3F4A4E"/>
      <path d="M14 41H34" ${line}/>
      <circle cx="19.5" cy="23.5" r="1.7" fill="${ink}"/><circle cx="28.5" cy="23.5" r="1.7" fill="${ink}"/>
      <path d="M22 26.5Q24 28.6 26 26.5" fill="none" ${line}/>${blush(16.2, 31.8, 27)}
    </g>
    <path d="M12.6 31Q8 27 8.6 20.5M35.4 31Q40 27 39.4 20.5" fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round"/>
    <circle class="ball ball-1" cx="8.4" cy="15.6" r="3.9" fill="#F7B6C8" stroke="${ink}" stroke-width="1.5"/>
    <circle class="ball ball-2" cx="24" cy="5.8" r="3.9" fill="#A9CF8F" stroke="${ink}" stroke-width="1.5"/>
    <circle class="ball ball-3" cx="39.6" cy="15.6" r="3.9" fill="#F6CF6B" stroke="${ink}" stroke-width="1.5"/>`,

  torii: `<path d="M4.5 11.5Q24 16 43.5 11.5L42.5 17Q24 20.5 5.5 17Z" fill="#EE6E6E" ${line}/>
    <rect x="9" y="22" width="30" height="4" rx="1.4" fill="#EE6E6E" ${line}/>
    <rect x="13" y="17.5" width="4.4" height="23" rx="1.2" fill="#EE6E6E" ${line}/>
    <rect x="30.6" y="17.5" width="4.4" height="23" rx="1.2" fill="#EE6E6E" ${line}/>
    <rect x="21.8" y="17.6" width="4.4" height="4.4" rx="1" fill="#F6CF6B" ${line}/>
    <rect x="11.4" y="39.5" width="7.6" height="3.6" rx="1.2" fill="${ink}"/><rect x="29" y="39.5" width="7.6" height="3.6" rx="1.2" fill="${ink}"/>`,

  cat: `<path d="M10 20L9.5 7.5L18.5 13.6Q24 11.8 29.5 13.6L38.5 7.5L38 20Q42 26 39.4 32Q35 41 24 41Q13 41 8.6 32Q6 26 10 20Z" fill="#FFF8EE" ${line}/>
    <path d="M12 11.6L12.4 16.8L16.2 14.4Z" fill="#F7B6C8"/><path d="M36 11.6L35.6 16.8L31.8 14.4Z" fill="#F7B6C8"/>
    <path d="M30.5 14Q35 15.5 36.5 20Q32 20 29.6 17Z" fill="#F6B66B"/>
    <path d="M15.8 25Q18 22.8 20.2 25M27.8 25Q30 22.8 32.2 25" fill="none" ${line}/>
    <path d="M22.8 28H25.2L24 29.5Z" fill="#E98AA6" ${line}/>
    <path d="M21 31.3Q22.5 32.8 24 31.3Q25.5 32.8 27 31.3" fill="none" ${line}/>
    <path d="M7.5 28L13.5 29M7.5 32.5L13.5 31.4M40.5 28L34.5 29M40.5 32.5L34.5 31.4" fill="none" ${line} stroke-width="1.6"/>${blush(15.6, 32.4, 29.4)}`,

  moon: `<circle cx="22" cy="22" r="14.5" fill="#F9DB7E" ${line}/>
    <path d="M14.8 21Q17 23.2 19.2 21M24.8 21Q27 23.2 29.2 21" fill="none" ${line}/>
    <path d="M20.4 26Q22 27.6 23.6 26" fill="none" ${line}/>${blush(13.6, 30.4, 25)}
    <path d="M25 41Q23 34.5 29.5 34.3Q31 29 36.2 31Q41.4 29.2 42.4 34.4Q46.4 35.6 44.4 41Z" fill="#FFFFFF" ${line}/>
    <path d="M40.5 4.5L41.6 8.4L45.5 9.5L41.6 10.6L40.5 14.5L39.4 10.6L35.5 9.5L39.4 8.4Z" fill="#F7B6C8"/>`,

  daruma: `<path d="M24 5.5C35.5 5.5 41.5 15 41.5 26C41.5 36.5 34 42.5 24 42.5C14 42.5 6.5 36.5 6.5 26C6.5 15 12.5 5.5 24 5.5Z" fill="#EE6E6E" ${line}/>
    <ellipse cx="24" cy="21.5" rx="10.5" ry="8.6" fill="#FFF8EE" ${line}/>
    <circle cx="20" cy="21" r="2.5" fill="${ink}"/><circle cx="28" cy="21" r="2.5" fill="#FFFFFF" ${line} stroke-width="1.6"/>
    <path d="M16.6 16.4Q19 14.8 21.4 16.4M26.6 16.4Q29 14.8 31.4 16.4" fill="none" ${line}/>
    <path d="M21 26Q24 28.2 27 26" fill="none" ${line}/>
    <path d="M17 36Q24 31.5 31 36" fill="none" stroke="#F6CF6B" stroke-width="2.8" stroke-linecap="round"/>`,

  scroll: `<rect x="10" y="9" width="28" height="30" rx="2" fill="#FFF8EE" ${line}/>
    <path d="M30 15.5V31M24 15.5V27M18 15.5V29.5" fill="none" ${line}/>
    <rect x="12.4" y="31.5" width="4" height="4" rx=".8" fill="#EE6E6E"/>
    <rect x="6.5" y="6" width="35" height="5.4" rx="2.7" fill="#E98AA6" ${line}/>
    <rect x="6.5" y="36.6" width="35" height="5.4" rx="2.7" fill="#E98AA6" ${line}/>`,

  dango: `<path d="M24 3.5V44.5" stroke="#B08968" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="24" cy="12" r="6.6" fill="#F7B6C8" ${line}/><circle cx="24" cy="23.6" r="6.6" fill="#FFFFFF" ${line}/><circle cx="24" cy="35.2" r="6.6" fill="#A9CF8F" ${line}/>
    ${[12, 23.6, 35.2].map(y => `<circle cx="21.6" cy="${y}" r="1" fill="${ink}"/><circle cx="26.4" cy="${y}" r="1" fill="${ink}"/>`).join('')}`,

  bento: `<rect x="5" y="11" width="38" height="28" rx="6" fill="#F28B82" ${line}/>
    <rect x="8.6" y="14.6" width="30.8" height="20.8" rx="3.4" fill="#FFF8EE" ${line}/>
    <path d="M22 14.6V35.4M22 25H39.4" fill="none" ${line}/>
    <circle cx="15.3" cy="25" r="2.8" fill="#EE6E6E"/>
    <rect x="25" y="17.4" width="11.6" height="5" rx="1.6" fill="#F6CF6B" ${line} stroke-width="1.6"/>
    <circle cx="27.8" cy="30.2" r="2.6" fill="#A9CF8F" ${line} stroke-width="1.6"/><circle cx="33.6" cy="30.2" r="2.6" fill="#A9CF8F" ${line} stroke-width="1.6"/>`,

  fan: `<path d="M24 41L6 21A27 27 0 0 1 42 21Z" fill="#F7B6C8" ${line}/>
    <path d="M24 41L15 31A13.5 13.5 0 0 1 33 31Z" fill="#FFF8EE" ${line}/>
    <path d="M24 41L14.4 15.2M24 41V14M24 41L33.6 15.2" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round" opacity=".45"/>
    <circle cx="33" cy="20" r="2.2" fill="#FFFFFF"/><circle cx="16" cy="22" r="1.6" fill="#FFFFFF"/>
    <circle cx="24" cy="41" r="2.4" fill="#F6CF6B" ${line} stroke-width="1.6"/>`,

  lantern: `<path d="M24 3.5V8.5M24 40.5V45" fill="none" ${line}/>
    <ellipse cx="24" cy="24.5" rx="13.5" ry="14.5" fill="#EE6E6E" ${line}/>
    <path d="M12 19Q24 21.6 36 19M10.8 25Q24 27.6 37.2 25M12 31Q24 33.6 36 31" fill="none" stroke="${ink}" stroke-width="1.4" opacity=".35"/>
    <rect x="16.5" y="7.5" width="15" height="4.4" rx="1.6" fill="${ink}"/><rect x="16.5" y="37.1" width="15" height="4.4" rx="1.6" fill="${ink}"/>
    <ellipse cx="18.5" cy="19" rx="2.2" ry="4" fill="#FFFFFF" opacity=".55"/>`,

  brush: `<g transform="rotate(45 24 24)"><rect x="21" y="3.5" width="6" height="23" rx="3" fill="#E2B57A" ${line}/>
    <rect x="20.4" y="25.4" width="7.2" height="3.6" rx="1" fill="${ink}"/><path d="M20.6 29Q24 45 27.4 29Z" fill="${ink}"/></g>
    <path d="M5 42.5Q13 36.5 22 41.5" fill="none" stroke="#E98AA6" stroke-width="3" stroke-linecap="round"/>`,

  furin: `<path d="M24 3.5V10" fill="none" ${line}/>
    <path d="M13.5 23Q13.5 10 24 10Q34.5 10 34.5 23V24.5H13.5Z" fill="#DDF0FA" ${line}/>
    <path d="M18 18.6Q20.4 15 23.6 17.6" fill="none" stroke="#EE6E6E" stroke-width="2" stroke-linecap="round"/>
    <path d="M24 24.5V30" fill="none" ${line}/>
    <rect x="20" y="30" width="8" height="13.5" rx="1.4" fill="#F7B6C8" ${line}/>`,

  search: `<circle cx="20" cy="20" r="11.5" fill="#FFFFFF" ${line} stroke-width="3"/>
    <path d="M29 29L40.5 40.5" stroke="#E98AA6" stroke-width="5.2" stroke-linecap="round"/>
    <path d="M14.5 17.5Q16 13.8 20 13.5" fill="none" stroke="#F7B6C8" stroke-width="2.4" stroke-linecap="round"/>`,

  sparkle: `<path d="M24 5L27.4 20.6L43 24L27.4 27.4L24 43L20.6 27.4L5 24L20.6 20.6Z" fill="#F6CF6B" ${line}/>`,
};

export const iconNames = Object.keys(shapes);

/** Returns a decorative <svg> element for one of the named icons. */
export function icon(name, { size = 24, className = '' } = {}) {
  const template = document.createElement('template');
  template.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${size}" height="${size}" class="icon icon-${name} ${className}" aria-hidden="true" focusable="false">${shapes[name] || shapes.sakura}</svg>`;
  return template.content.firstElementChild;
}

/** Prepends an icon to every element in root that carries data-icon="name". */
export function hydrateIcons(root = document) {
  for (const node of root.querySelectorAll('[data-icon]')) {
    if (node.querySelector(':scope > svg.icon')) continue;
    node.prepend(icon(node.dataset.icon, { size: Number(node.dataset.iconSize) || 22 }));
  }
}
