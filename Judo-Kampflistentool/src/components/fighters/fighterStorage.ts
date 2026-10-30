export interface Fighter {
  firstname: string;
  lastname: string;
  verein: string;
  gewichtsklasse: string;
  altersklasse: string;
}

export interface Fight {
  left: Fighter;
  right: Fighter;
  altersklasse?: string;
  gewichtsklasse?: string;
}

export const FIGHTERS_STORAGE_KEY = "judo-kampflistentool-fighters";
export const FIGHTS_STORAGE_KEY = "judo-kampflistentool-fights";
export const FIGHTERS_UPDATED_EVENT = "judo-kampflistentool-fighters-updated";

function isFighter(value: unknown): value is Fighter {
  if (typeof value !== "object" || value === null) return false;

  const fighter = value as Record<string, unknown>;
  return (
    typeof fighter.firstname === "string" &&
    typeof fighter.lastname === "string" &&
    typeof fighter.verein === "string" &&
    typeof fighter.gewichtsklasse === "string" &&
    typeof fighter.altersklasse === "string"
  );
}

function readArray<T>(
  storageKey: string,
  isItem: (value: unknown) => value is T,
): T[] {
  const serialized = window.localStorage.getItem(storageKey);
  if (serialized === null) return [];

  const parsed: unknown = JSON.parse(serialized);
  if (!Array.isArray(parsed) || !parsed.every(isItem)) {
    throw new Error(`Ungültige Daten im localStorage unter "${storageKey}".`);
  }
  return parsed;
}

export function loadFighters(): Fighter[] {
  try {
    return readArray(FIGHTERS_STORAGE_KEY, isFighter);
  } catch (error) {
    console.error("Die Kämpferliste konnte nicht geladen werden.", error);
    return [];
  }
}

export function saveFighters(fighters: Fighter[]): void {
  try {
    window.localStorage.setItem(FIGHTERS_STORAGE_KEY, JSON.stringify(fighters));
    window.dispatchEvent(new Event(FIGHTERS_UPDATED_EVENT));
  } catch (error) {
    console.error("Die Kämpferliste konnte nicht gespeichert werden.", error);
  }
}

function isFight(value: unknown): value is Fight {
  if (typeof value !== "object" || value === null) return false;
  const fight = value as Record<string, unknown>;
  return (
    isFighter(fight.left) &&
    isFighter(fight.right) &&
    (fight.altersklasse === undefined || typeof fight.altersklasse === "string") &&
    (fight.gewichtsklasse === undefined ||
      typeof fight.gewichtsklasse === "string")
  );
}

export function loadFights(): Fight[] {
  try {
    return readArray(FIGHTS_STORAGE_KEY, isFight);
  } catch (error) {
    console.error("Die gespeicherten Kämpfe konnten nicht geladen werden.", error);
    return [];
  }
}

export function saveFights(fights: Fight[]): void {
  try {
    window.localStorage.setItem(FIGHTS_STORAGE_KEY, JSON.stringify(fights));
  } catch (error) {
    console.error("Die Kämpfe konnten nicht gespeichert werden.", error);
  }
}
