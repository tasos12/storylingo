import type { Lang } from '../types.ts';

/**
 * Words a complete beginner meets first (CEFR A1 core), each with an English
 * gloss shown when the word is tapped in a chapter. Chapter text may only use
 * these, the story's vocab so far, names, and a few declared cognates, so
 * every word in a chapter can always be looked up.
 *
 * Format: "word gloss; word gloss; …" with lowercase words.
 */
const glossary = (entries: string): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const entry of entries.split(';')) {
    const trimmed = entry.trim();
    if (!trimmed) continue;
    const space = trimmed.indexOf(' ');
    out[trimmed.slice(0, space)] = trimmed.slice(space + 1).trim();
  }
  return out;
};

export const CORE_GLOSS: Record<Lang, Record<string, string>> = {
  es: glossary(`
    el the; la the (or: her / it); los the; las the; un a; una a; unos some; unas some; lo it; al to the; del of the;
    yo I; tú you; él he; ella she; usted you; nosotros we; vosotros you all; ellos they; ellas they;
    me me; te you; se himself / herself; le him / her; les them; nos us;
    mi my; mis my; tu your; tus your; su her / his; sus her / his; nuestro our; nuestra our;
    este this; esta this; esto this; ese that; esa that; eso that;
    y and; o or; pero but; no not / no; sí yes; también also; muy very; más more; menos less;
    mucho a lot; mucha a lot; poco a little; ya already; hoy today; mañana tomorrow; ahora now;
    aquí here; allí there; tarde late; pronto soon; bien well; mal badly; siempre always; nunca never;
    en in / on; de of / from; a to; con with; sin without; por for / through; para for / stops; sobre on;
    bajo under; entre between; hasta until; desde since; junto next to;
    qué what; quién who; dónde where; cuándo when; cómo how; porque because;
    dos two; tres three; cuatro four; cinco five; seis six; siete seven; ocho eight; nueve nine; diez ten;
    azul blue; rojo red; roja red; blanco white; blanca white; negro black; negra black; verde green;
    amarillo yellow; grande big; pequeño small; pequeña small; nuevo new; nueva new; bueno good; buena good;
    ser to be; soy I am; eres you are; es is; somos we are; son they are;
    estar to be; estoy I am; estás you are; está is; estamos we are; están they are;
    tener to have; tengo I have; tienes you have; tiene has; tenemos we have; tienen they have;
    hay there is; ir to go; voy I go; vas you go; va goes; vamos we go; van they go;
    venir to come; viene comes; vienen they come; llegar to arrive; llega arrives; llegan they arrive;
    decir to say; dice says; dicen they say; ver to see; ve sees; mirar to look; mira looks;
    querer to want; quiero I want; quiere wants; quieren they want;
    poder can; puedo I can; puede can; pueden they can; saber to know; sé I know; sabe knows;
    hablar to speak; habla speaks; abrir to open; abre opens; buscar to look for; busca looks for;
    oír to hear; oye hears;
    casa house; hombre man; mujer woman; niño boy; niña girl; día day; noche night; agua water;
    mano hand; calle street; ciudad city; amigo friend; amiga friend; señor sir; señora madam;
    puedes you can; ti you; arriba up / at the top; debajo under; luego then; cada every;
    hace makes; hacen they make; toma takes; veo I see; pone puts; todos everyone;
    muchos many; muchas many; buen good; nada nothing;
    hola hello; adiós goodbye; gracias thank you
  `),
  fr: glossary(`
    le the (or: him / it); la the (or: her / it); l the (or: it); les the; un a; une a; des some; du of the; au to the; aux to the; de of / from; d of;
    je I; j I; tu you; il he / it; elle she / it; on we / one; nous we; vous you; ils they; elles they;
    me me; m me; te you; t you; se himself / herself; s himself / herself; lui him / her; leur them;
    mon my; ma my; mes my; ton your; ta your; tes your; son his / her; sa his / her; ses his / her; notre our;
    ce this / it; c it / this; cet this; cette this; ces these; ça that;
    et and; ou or; mais but; ne not; n not; pas not; non no; oui yes; aussi also; très very;
    plus more; moins less; beaucoup a lot; peu a little; déjà already; demain tomorrow; maintenant now;
    ici here; là there; retard delay (en retard = late); tôt early; bien well; mal badly; toujours always; jamais never;
    en in; à to / at; dans in; sur on; sous under; avec with; sans without; pour for; par by;
    chez at the home of; entre between; vers towards; devant in front of; derrière behind;
    que that / what; qu that / what; qui who; où where; quand when; comment how; pourquoi why; parce because;
    deux two; trois three; quatre four; cinq five; six six; sept seven; huit eight; neuf nine; dix ten;
    bleu blue; bleue blue; rouge red; blanc white; blanche white; noir black; noire black; vert green; verte green;
    jaune yellow; grand big; grande big; petit small; petite small; nouveau new; nouvelle new; bon good; bonne good;
    être to be; suis am; es are; est is; sommes are; êtes are; sont are;
    avoir to have; ai have; as have; a has; avons have; avez have; ont have; y there (il y a = there is);
    aller to go; vais go; vas go; va goes; allons go; vont go;
    venir to come; vient comes; viennent come; arriver to arrive; arrive arrives; arrivent arrive;
    dire to say; dit says; voir to see; voit sees; regarder to look at; regarde looks at;
    vouloir to want; veux want; veut wants; veulent want; pouvoir can; peux can; peut can; peuvent can;
    savoir to know; sais know; sait knows; parler to speak; parle speaks; ouvrir to open; ouvre opens;
    chercher to look for; cherche looks for; entendre to hear; entend hears;
    maison house; homme man; femme woman; enfant child; jour day; nuit night; eau water; main hand;
    rue street; ville city; ami friend; amie friend; monsieur sir; madame madam;
    toi you; quoi what; haut top (en haut = upstairs); fait makes; font make; chaque every;
    puis then; prend takes; vois see; arrête stops; met puts; tout all (tout le monde = everyone);
    monde world (tout le monde = everyone); tard late;
    bonjour hello; salut hi; merci thank you
  `),
  de: glossary(`
    der the; die the; das the; den the; dem the; des of the; ein a; eine a; einen a; einem a; einer a;
    ich I; du you; er he; sie she / they; es it; wir we; ihr her / you all; mich me; dich you; ihn him / it;
    uns us; euch you; mir me; dir you; ihm him;
    mein my; meine my; meinen my; dein your; deine your; sein his / to be; seine his; ihre her; ihren her;
    unser our; dies this; diese this; dieser this;
    und and; oder or; aber but; nicht not; kein no; keine no; ja yes; nein no; auch also; sehr very;
    mehr more; weniger less; viel a lot; wenig a little; schon already; heute today; morgen tomorrow;
    jetzt now; hier here; da there; dort there; spät late; früh early; gut good; schlecht bad;
    immer always; nie never;
    in in; im in the; an at; am at the; auf on; zu to; zum to the; zur to the; mit with; ohne without;
    für for; von of / from; vom from the; bei at; aus out of; nach after / to; neben next to;
    vor in front of; hinter behind;
    was what; wer who; wo where; wann when; wie how; warum why; weil because;
    eins one; zwei two; drei three; vier four; fünf five; sechs six; sieben seven; acht eight; neun nine; zehn ten;
    blau blue; blaue blue; blauen blue; rot red; rote red; weiß white / knows; weiße white; schwarz black;
    grün green; gelb yellow; groß big; große big; klein small; kleine small; neu new; neue new; gute good;
    bin am; bist are; ist is; sind are; seid are;
    haben to have; habe have; hast have; hat has; habt have;
    gibt gives (es gibt = there is); gehen go; gehe go; geht goes; kommen come; kommt comes;
    sagen to say; sagt says; sehen to see; sieht sees; schauen to look; schaut looks;
    wollen to want; will wants; willst want; können can; kann can; kannst can;
    wissen to know; sprechen to speak; spricht speaks; öffnen to open; öffnet opens;
    suchen to look for; sucht looks for; hören to hear; hört hears;
    steht stands (is); stehen stand; liegt lies (is); liegen lie;
    haus house; mann man; frau woman; kind child; tag day; nacht night; wasser water; hand hand;
    straße street; stadt city; freund friend; freundin friend; herr sir;
    kleines small; deinen your; deinem your; ihrer her; oben up / at the top; hoch up;
    kleinen small; kleiner small; großer big; großen big; macht makes; machen make; jeden every;
    ins into the; unter under; meinem my; dann then; nimmt takes; sehe see; hält stops;
    viele many; bisschen a little (ein bisschen = a bit); stellt puts; alle everyone; guten good;
    hause home (zu Hause = at home);
    hallo hello; tschüss bye; danke thank you
  `),
};

export const CORE: Record<Lang, ReadonlySet<string>> = {
  es: new Set(Object.keys(CORE_GLOSS.es)),
  fr: new Set(Object.keys(CORE_GLOSS.fr)),
  de: new Set(Object.keys(CORE_GLOSS.de)),
};

/** Story characters: always readable, never counted toward sentence length. */
export const NAMES: ReadonlySet<string> = new Set([
  'mia',
  'leo',
  'léo',
  'ana',
  'lena',
  'tom',
  'nora',
  'bo',
  'sara',
  'eva',
]);
