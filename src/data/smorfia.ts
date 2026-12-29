export interface SmorfiaEntry {
  it: string;
  nap?: string;
}

/**
 * Smorfia Napoletana completa (1–90).
 * Adattata in italiano chiaro e adatto anche a scuola e famiglia.
 */
export const SMORFIA: Record<number, SmorfiaEntry> = {
  1: { it: "L'Italia", nap: "L'Italia" },
  2: { it: "La bambina", nap: "'A piccerella" },
  3: { it: "La gatta", nap: "'A jatta" },
  4: { it: "Il maiale", nap: "'O puorco" },
  5: { it: "La mano", nap: "'A mano" },
  6: { it: "Quella che guarda in terra", nap: "Chella ca guarda 'nterra" },
  7: { it: "Il vaso", nap: "'O vasetto" },
  8: { it: "La Madonna", nap: "'A Maronna" },
  9: { it: "La figliolanza", nap: "'A figliata" },
  10: { it: "I fagioli", nap: "'E fasule" },
  11: { it: "I topolini", nap: "'E suricille" },
  12: { it: "Il soldato", nap: "'O surdato" },
  13: { it: "Sant'Antonio", nap: "Sant'Antonio" },
  14: { it: "L'ubriaco", nap: "'O mbriaco" },
  15: { it: "Il ragazzo", nap: "'O guaglione" },
  16: { it: "Il sedere", nap: "'O culo" },
  17: { it: "La disgrazia", nap: "'A disgrazzia" },
  18: { it: "Il sangue", nap: "'O sanghe" },
  19: { it: "La risata", nap: "'A resata" },
  20: { it: "La festa", nap: "'A festa" },
  21: { it: "La donna nuda", nap: "'A femmena annuda" },
  22: { it: "Il pazzo", nap: "'O pazzo" },
  23: { it: "Lo scemo", nap: "'O scemo" },
  24: { it: "Le guardie", nap: "'E gguardie" },
  25: { it: "Natale", nap: "Natale" },
  26: { it: "Nanninella", nap: "Nanninella" },
  27: { it: "Il vaso da notte", nap: "'O càntaro" },
  28: { it: "Il seno", nap: "'E zzizze" },
  29: { it: "Il padre dei bimbi", nap: "'O pate d''e ccriature" },
  30: { it: "Le palle del tenente", nap: "'E ppalle d''o tenente" },
  31: { it: "Il padrone di casa", nap: "'O padrone 'e casa" },
  32: { it: "Il capitone", nap: "'O capitone" },
  33: { it: "Gli anni di Cristo", nap: "Ll'anne 'e Cristo" },
  34: { it: "La testa", nap: "'A capa" },
  35: { it: "L'uccellino", nap: "L'aucelluzzo" },
  36: { it: "Le nacchere", nap: "'E castagnelle" },
  37: { it: "Il monaco", nap: "'O monaco" },
  38: { it: "Le bastonate", nap: "'E mmazzate" },
  39: { it: "La corda al collo", nap: "'A funa 'nganna" },
  40: { it: "La noia / la paposcia", nap: "'A paposcia" },
  41: { it: "Il coltello", nap: "'O curtiello" },
  42: { it: "Il caffè", nap: "'O cafè" },
  43: { it: "Onna pereta al balcone", nap: "Onna pereta fore ô barcone" },
  44: { it: "Le prigioni", nap: "'E ccancelle" },
  45: { it: "Il vino buono", nap: "'O vino bbuono" },
  46: { it: "I soldi", nap: "'E denare" },
  47: { it: "Il morto", nap: "'O muorto" },
  48: { it: "Il morto che parla", nap: "'O muorto ca pparla" },
  49: { it: "La carne", nap: "'O piezzo 'e carne" },
  50: { it: "Il pane", nap: "'O ppane" },
  51: { it: "Il giardino", nap: "'O ciardino" },
  52: { it: "La mamma", nap: "'A mamma" },
  53: { it: "Il vecchio", nap: "'O viecchio" },
  54: { it: "Il cappello", nap: "'O cappiello" },
  55: { it: "La musica", nap: "'A museca" },
  56: { it: "La caduta", nap: "'A caruta" },
  57: { it: "Il gobbo", nap: "'O scartellato" },
  58: { it: "Il pacco", nap: "'O paccotto" },
  59: { it: "I peli", nap: "'E pile" },
  60: { it: "Si lamenta", nap: "Se lamenta" },
  61: { it: "Il cacciatore", nap: "'O cacciatore" },
  62: { it: "Il morto ammazzato", nap: "'O muorto acciso" },
  63: { it: "La sposa", nap: "'A sposa" },
  64: { it: "La marsina", nap: "'A sciammerìa" },
  65: { it: "Il pianto", nap: "'O chianto" },
  66: { it: "Le due zitelle", nap: "'E ddoie zetelle" },
  67: { it: "Il totano nella chitarra", nap: "'O totaro int''a chitarra" },
  68: { it: "La zuppa cotta", nap: "'A zuppa cotta" },
  69: { it: "Sottosopra", nap: "Sott'e 'ncoppa" },
  70: { it: "Il palazzo", nap: "'O palazzo" },
  71: { it: "L'uomo dappoco", nap: "L'ommo 'e merda" },
  72: { it: "La meraviglia", nap: "'A maraviglia" },
  73: { it: "L'ospedale", nap: "'O spitale" },
  74: { it: "La grotta", nap: "'A rotta" },
  75: { it: "Pulcinella", nap: "Pullecenella" },
  76: { it: "La fontana", nap: "'A funtana" },
  77: { it: "I diavoli", nap: "'E riavulille" },
  78: { it: "La bella figlia", nap: "'A bella figliola" },
  79: { it: "Il ladro", nap: "'O mariuolo" },
  80: { it: "La bocca", nap: "'A vocca" },
  81: { it: "I fiori", nap: "'E sciure" },
  82: { it: "La tavola imbandita", nap: "'A tavula 'mbandita" },
  83: { it: "Il maltempo", nap: "'O maletiempo" },
  84: { it: "La chiesa", nap: "'A chiesa" },
  85: { it: "Le anime del Purgatorio", nap: "Ll'aneme d''o priatorio" },
  86: { it: "La bottega", nap: "'A puteca" },
  87: { it: "I pidocchi", nap: "'E perucchie" },
  88: { it: "I caciocavalli", nap: "'E casecavalle" },
  89: { it: "La vecchia", nap: "'A vecchia" },
  90: { it: "La paura", nap: "'A paura" },
};

/**
 * Versione "Scuola / Bambini" per i pochi numeri più maliziosi della Smorfia.
 */
export const SMORFIA_KIDS: Partial<Record<number, string>> = {
  4: "Il maialino",
  6: "Il sorriso",
  14: "L'allegria",
  16: "La sedia",
  21: "La primavera",
  27: "Il castello",
  28: "Le montagne",
  29: "Il papà",
  30: "Il tenente",
  38: "Le stelle cadenti",
  39: "La sciarpa",
  40: "La noia",
  44: "Le chiavi",
  47: "Il fantasma buffo",
  48: "La favola",
  62: "Il drago",
  71: "Il pupazzo di neve",
  77: "Le gambe delle donne",
  87: "I fiocchi di neve",
};

export function getSmorfiaLabel(num: number, kidsMode: boolean): string {
  if (kidsMode && SMORFIA_KIDS[num]) return SMORFIA_KIDS[num]!;
  return SMORFIA[num]?.it ?? '';
}

export function getSmorfiaNap(num: number, kidsMode: boolean): string | undefined {
  if (kidsMode && SMORFIA_KIDS[num]) return undefined;
  return SMORFIA[num]?.nap;
}
