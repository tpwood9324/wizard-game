// ============================================================ WEAPONS: every class remembers its own
// A look code is one letter for each part in SKIN, then _ and one letter for each kind of weapon, in the order of WEAPONS.
// All of them travel together, so a change of class in the middle of a match already knows what to put in the hands.
// save.arms keeps the picks by name, so new classes can be added anywhere without mixing them up
const WEAPONS = ['staff', ...Object.keys(SKIN.staff.own)];
const weaponKind = school => SKIN.staff.own[school] ? school : 'staff';   // a class with nothing of its own carries a staff
const weaponList = kind => kind === 'staff' ? SKIN.staff : SKIN.staff.own[kind];
// what a class carries in this look. A code without weapons, as computer wizards have, uses its staff number for whatever they carry
function weaponIn(code, school) {
  const kind = weaponKind(school), picks = String(code || '').split('_')[1] || '';
  const n = parseInt(picks[WEAPONS.indexOf(kind)], 36);
  return (n >= 0 ? n : parseSkin(code).staff) % weaponList(kind).o.length;
}
const withArms = code => code.split('_')[0] + '_' + WEAPONS.map(kind => save.arms[kind].toString(36)).join('');
// an older save had one number for every class: each keeps what that gave it
{
  const old = save.arms && typeof save.arms === 'object' ? save.arms : {}, was = parseSkin(save.skin).staff;
  save.arms = {};
  for (const kind of WEAPONS) {
    const n = weaponList(kind).o.length;
    save.arms[kind] = Number.isInteger(old[kind]) && old[kind] >= 0 && old[kind] < n ? old[kind] : kind === 'glass' ? 0 : was % n;   // the Glassblade starts with the black handle and smoked glass
  }
  save.skin = withArms(save.skin);
}
