/**
 * CookBook Web — Correspondances SF Symbols vers SVG inline.
 * Inclut les icônes de navigation ainsi que les 36 icônes d'appareils de cuisine
 * (dédoublonnées depuis AddApplianceView.swift / EditApplianceView.swift).
 */
const SF_ICONS = {
  // Navigation & actions
  "book": '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M4 19.5V5.5M8 7h8M8 11h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  "book.fill": '<path d="M6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15A2.5 2.5 0 0 1 6.5 3z" fill="currentColor"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  "calendar": '<rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M8 3v4M16 3v4M3 10h18" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  "gear": '<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 2.8l1.2 2.2a7.2 7.2 0 0 1 2.1.9l2.4-.7 1.7 3-1.8 1.8c.1.7.1 1.4 0 2.1l1.8 1.8-1.7 3-2.4-.7a7.2 7.2 0 0 1-2.1.9L12 21.2l-1.2-2.2a7.2 7.2 0 0 1-2.1-.9l-2.4.7-1.7-3 1.8-1.8a7.4 7.4 0 0 1 0-2.1L4.6 10l1.7-3 2.4.7a7.2 7.2 0 0 1 2.1-.9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  "magnifyingglass": '<circle cx="11" cy="11" r="6.8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16.2 16.2L20.5 20.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
  "plus": '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  "plus.circle.fill": '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 7.5v9M7.5 12h9" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>',
  "chevron.right": '<path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  "chevron.left": '<path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  "xmark": '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
  "checkmark": '<path d="M5 12.5l4.8 4.8L19 7" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
  "trash": '<path d="M4 7h16M9 7V4.5h6V7M7 7l1 13h8l1-13M10 11v5M14 11v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  "pencil": '<path d="M15.5 4.5l4 4L8 20H4v-4L15.5 4.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 7l4 4" stroke="currentColor" stroke-width="1.8"/>',
  "photo.badge.plus.fill": '<rect x="3" y="5" width="16" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.5" cy="9.5" r="1.4" fill="currentColor"/><path d="M3 16l4.5-4 4 3.5 3-2.5 4.5 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="19" cy="6" r="4.2" fill="currentColor"/><path d="M19 4v4M17 6h4" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>',
  "person.crop.circle.fill": '<circle cx="12" cy="12" r="10" fill="currentColor"/><circle cx="12" cy="9.2" r="3.2" fill="#ffffff"/><path d="M6.3 18.2a6.4 6.4 0 0 1 11.4 0" fill="#ffffff"/>',
  "square.and.arrow.up": '<path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  "questionmark.app.dashed": '<rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-dasharray="3 2.5"/><path d="M9.6 9.5a2.4 2.4 0 1 1 3.7 2c-.8.5-1.3 1-1.3 1.9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1" fill="currentColor"/>',
  "xmark.app": '<rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 9l6 6M15 9l-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  "grip": '<path d="M6 8h12M6 12h12M6 16h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  "arrow.up": '<path d="M12 19V6M7 11l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  "arrow.down": '<path d="M12 5v13M7 13l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',

  // Appareils de base supplémentaires (DataContainer.swift)
  "drop.degreesign": '<path d="M12 3.5c3.5 4.8 6 8.1 6 11.2a6 6 0 1 1-12 0c0-3.1 2.5-6.4 6-11.2z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="18.5" cy="5.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  "wind": '<path d="M3 9h11.5a2.5 2.5 0 1 0-2.5-2.5M3 13h15a2.5 2.5 0 1 1-2.5 2.5M3 17h8a2 2 0 1 1-2 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',

  // Les 36 icônes de cuisine (kitchenIcons)
  "space": '<path d="M4 13v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  "togglepower": '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5v9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  "timelapse": '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-dasharray="3 2"/><path d="M12 6.5V12l3.8 2.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  "humidity": '<path d="M12 3.5c3.6 4.7 6 7.8 6 10.9a6 6 0 1 1-12 0c0-3.1 2.4-6.2 6-10.9z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9.5 16.5l5-5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  "flame": '<path d="M12.5 3c1.5 3.2 5.5 5.4 5.5 10.2a6 6 0 1 1-12 0c0-2.6 1.5-4.7 3-6-.2 1.8.8 2.7 1.8 2.7 0-2.5.4-4.7 1.7-6.9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  "bolt.square": '<rect x="4" y="4" width="16" height="16" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M13 6.8l-4 5.7h3l-1 4.7 4-5.7h-3z" fill="currentColor"/>',
  "scissors": '<circle cx="6.5" cy="7.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="6.5" cy="16.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.6 9l11.2 9M8.6 15l11.2-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  "barometer": '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 12l4-4M7.5 16.5a6.5 6.5 0 1 1 9 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  "scanner": '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  "fan": '<circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 10c0-3.5 1-6.5 3.3-6.5 1.8 0 2.2 2.2.7 4.2M14 12c3.5 0 6.5 1 6.5 3.3 0 1.8-2.2 2.2-4.2.7M12 14c0 3.5-1 6.5-3.3 6.5-1.8 0-2.2-2.2-.7-4.2M10 12c-3.5 0-6.5-1-6.5-3.3 0-1.8 2.2-2.2 4.2-.7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  "frying.pan": '<circle cx="9.5" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M15.5 12H21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="8" cy="10.5" r="1.4" fill="currentColor"/>',
  "dryer": '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="13.5" r="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7.5 6.5h2M14.5 6.5h2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  "dishwasher": '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 8h16M8 5.5h.5M11.5 5.5h.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M8.5 16.5c0-2 1.6-3.5 3.5-3.5s3.5 1.5 3.5 3.5z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  "oven": '<rect x="3.5" y="4" width="17" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 8.5h17M7 6.3h.5M10 6.3h.5M17 6.3h.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="6.5" y="11" width="11" height="6.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  "stove": '<rect x="3.5" y="4" width="17" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17" stroke="currentColor" stroke-width="1.8"/><circle cx="8" cy="7" r="1.4" fill="currentColor"/><circle cx="16" cy="7" r="1.4" fill="currentColor"/><rect x="6.5" y="12.5" width="11" height="5" rx="1" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  "cooktop": '<rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.2" cy="9.2" r="2.1" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="15.8" cy="9.2" r="2.1" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="8.2" cy="14.8" r="1.6" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="15.8" cy="14.8" r="2.1" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  "microwave": '<rect x="2.5" y="6" width="19" height="12" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="5.2" y="8.6" width="10.5" height="6.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M18.5 9.2v.5M18.5 12v.5M18.5 14.8v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  "refrigerator": '<rect x="5.5" y="2.5" width="13" height="19" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 9.5h13M9 5.5v2M9 12.5v3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  "sink": '<path d="M4 12h16v2.5a5.5 5.5 0 0 1-5.5 5.5h-5A5.5 5.5 0 0 1 4 14.5z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 12V6a2.5 2.5 0 0 1 5 0v1.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  "rectangle.dashed": '<rect x="3.5" y="5.5" width="17" height="13" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2.5"/>',
  "waterbottle": '<path d="M9.5 3h5v2.5l2 2.5v11.5A2 2 0 0 1 14.5 21h-5A2 2 0 0 1 7.5 19.5V8l2-2.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.5 12h9" stroke="currentColor" stroke-width="1.6"/>',
  "spoon.serving": '<path d="M4 14h10a5 5 0 0 1-10 0zM14 14l6-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  "fork.knife": '<path d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 3v18M17 3v18M17 3c2.2 1 3 3.4 3 6.5h-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  "mug": '<path d="M4 6h12v10a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM16 8h2.5a2.5 2.5 0 0 1 0 5H16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  "cup.and.saucer": '<path d="M4 8h11.5v5.5a4.5 4.5 0 0 1-4.5 4.5H8.5A4.5 4.5 0 0 1 4 13.5zM15.5 9.5H18a2 2 0 0 1 0 4h-2.5M3 20h15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  "cylinder": '<ellipse cx="12" cy="6" rx="7" ry="2.8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 6v12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8V6" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  "character.circle": '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9.2 15.8L12 8.2l2.8 7.6M10.2 13.5h3.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  "ellipsis.curlybraces": '<path d="M7.5 5C6 5 5.5 6 5.5 7.5v2.2C5.5 11 4.5 12 3.5 12c1 0 2 1 2 2.3v2.2C5.5 18 6 19 7.5 19M16.5 5c1.5 0 2 1 2 2.5v2.2c0 1.3 1 2.3 2 2.3-1 0-2 1-2 2.3v2.2c0 1.5-.5 2.5-2 2.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="9.2" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="14.8" cy="12" r="1" fill="currentColor"/>',
  "gearshape.2": '<circle cx="9" cy="13.5" r="3" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="16" cy="8.5" r="2.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M9 8.5v2M9 16.5v2M4 13.5h2M12 13.5h2M16 4.5v1.8M16 10.7v1.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  "fireplace": '<rect x="3.5" y="4" width="17" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7.5 20v-5.5a4.5 4.5 0 0 1 9 0V20" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 18.5c1.6 0 2.5-1.1 2.5-2.3 0-1.4-1.3-2.3-2-3.7-1.1 1-2.5 2.1-2.5 3.7 0 1.2.9 2.3 2 2.3z" fill="currentColor"/>',
  "snowflake": '<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  "thermometer.snowflake": '<path d="M9 13.8V5.5a2 2 0 1 1 4 0v8.3a3.5 3.5 0 1 1-4 0z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M17.5 6v6M14.8 7.5l5.4 3M20.2 7.5l-5.4 3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  "rectangle.and.hand.point.up.left": '<rect x="3" y="4" width="15" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 11.5v7.5a2 2 0 0 0 4 0v-3.5l2 1v-2.5l-3.5-2.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  "hourglass": '<path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 5 4.5 6.5 4.5 8.5s-4.5 3.5-4.5 8.5M16.5 3.5c0 5-4.5 6.5-4.5 8.5s4.5 3.5 4.5 8.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  "timer": '<circle cx="12" cy="13.5" r="7.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 9.5v4l2.8 1.8M9.5 3h5M12 3v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  "arrow.trianglehead.2.clockwise": '<path d="M18.5 9A7 7 0 0 0 6 7.5M5.5 15A7 7 0 0 0 18 16.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M18.5 4.5V9H14M5.5 19.5V15H10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
};

const KITCHEN_ICONS = [
  "space", "togglepower", "timelapse", "humidity",
  "flame", "bolt.square", "scissors", "barometer",
  "scanner", "fan", "frying.pan", "dryer",
  "dishwasher", "oven", "stove", "cooktop",
  "microwave", "refrigerator", "sink", "rectangle.dashed",
  "waterbottle", "spoon.serving", "fork.knife", "mug",
  "cup.and.saucer", "cylinder", "character.circle", "ellipsis.curlybraces",
  "gearshape.2", "fireplace", "snowflake", "thermometer.snowflake",
  "rectangle.and.hand.point.up.left", "hourglass", "timer", "arrow.trianglehead.2.clockwise"
];

function renderIcon(name, className = "") {
  const path = SF_ICONS[name] || SF_ICONS["xmark.app"];
  return `<span class="svg-icon ${className}" aria-hidden="true"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">${path}</svg></span>`;
}
