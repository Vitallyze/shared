/**
 * Reconhecimento do idioma de uma mensagem sem custo: palavras frequentes e marcas da escrita. Idioma reconhecido
 * não é idioma atendido: quem usa decide o que fazer com ele. Uma lista só para todos os apps; idioma novo entra aqui.
 */

export type RecognizedLanguage = 'pt' | 'en' | 'es' | 'fr' | 'de' | 'it' | 'he' | 'nl';
const RECOGNIZED: RecognizedLanguage[] = ['pt', 'en', 'es', 'fr', 'de', 'it', 'he', 'nl'];
/** Idiomas de maior volume: uma palavra basta. Os outros pedem duas evidências, para "merci" solto não virar a conversa. */
const ONE_WORD: RecognizedLanguage[] = ['pt', 'en', 'es'];

// Só palavras de um idioma (as comuns a dois, como "para", "que", "de", "por favor", ficam de fora).
const WORDS: Record<RecognizedLanguage, Set<string>> = {
  pt: new Set(
    'o os um uma não nao você voce vocês voces obrigado obrigada olá ola oi bom boa gostaria quanto quantos fica estão estao tem têm temos quarto quartos diária diaria café manhã manha com pela pelo muito muita muitos ajuda do da das na nas em eu meu minha sim tudo bem vem mês também tambem até ate então entao pra feriado disponível disponivel incluso noite queria quero aqui onde dia dias amanhã amanha hoje gente chegar chegada valor a as é de para dos que está pode nós nosso nossa ao às são vou'.split(
      ' ',
    ),
  ),
  en: new Set(
    'the is are am was you your hi hello hey thanks thank please room rooms how much what when where does did have has would could like for and with can i we my our booking night nights available per it see tomorrow today so yes good morning evening there any to of in at next weekend breakfast included price stay arrive speak english not a an be from will this'.split(
      ' ',
    ),
  ),
  es: new Set(
    'el los las la es hola gracias muchas muchos habitación habitacion habitaciones cuánto cuanto cuesta qué quiero quería noche noches usted ustedes buenos buenas días día tienen tiene hay sí muy bien y una un del al mi puedo también ayuda desayuno fin con en mes viene cuál dónde donde cómo mañana hoy llegar llegada precio aquí estoy no para de que está puede nosotros nuestro hasta son su'.split(
      ' ',
    ),
  ),
  fr: new Set(
    'bonjour bonsoir merci beaucoup chambre chambres nuit nuits je nous vous avez êtes sommes voudrais aimerais réserver réservation pour avec pas petit déjeuner combien coûte prix arrivée demain oui est une et les des madame monsieur plaît quel quelle'.split(
      ' ',
    ),
  ),
  de: new Set(
    'guten danke bitte zimmer nacht nächte übernachtung ich wir sie haben habe ist und mit für frühstück heute morgen möchte gibt ein eine einen nicht preis verfügbar anreise ankunft kostet wieviel wie viel vielen uns noch auch frei freie'.split(
      ' ',
    ),
  ),
  it: new Set(
    'buongiorno buonasera grazie mille camera camere notte notti vorrei avete siamo sono della dello degli delle colazione domani oggi prezzo disponibile disponibilità arrivo prenotare prenotazione gli anche abbiamo il ho ci'.split(
      ' ',
    ),
  ),
  // Alfabeto próprio: a marca decide, sem lista de palavras.
  he: new Set(),
  nl: new Set(
    'goedemorgen goedemiddag goedenavond goedendag bedankt alstublieft graag kamer kamers nachten ontbijt beschikbaar hebben kunnen wij jullie ik een het voor naar kost prijs vandaag wat hoeveel zijn aankomst wil'.split(
      ' ',
    ),
  ),
};
const NONE = /(?!)/;
const MARKS: Record<RecognizedLanguage, RegExp> = {
  pt: /[ãõçêâô]|ção|ções/,
  en: NONE,
  es: /[ñ¿¡]|ción\b|ciones\b/,
  fr: /[œë]|\b(?:j|qu)'/,
  de: /[äöüß]/,
  it: /[ìò]/,
  he: /\p{Script=Hebrew}/u,
  nl: NONE,
};

/** Idioma do texto. Curto, só número/emoji ou sem palavra própria de um idioma = null. */
export function detectLanguage(text: string): { language: RecognizedLanguage; score: number } | null {
  const lower = text.toLowerCase();
  const tokens = lower.match(/\p{L}+/gu) ?? [];
  if (!tokens.length) return null;
  const score = Object.fromEntries(RECOGNIZED.map((l) => [l, 0])) as Record<RecognizedLanguage, number>;
  for (const t of tokens) for (const l of RECOGNIZED) if (WORDS[l].has(t)) score[l] += 1;
  for (const l of RECOGNIZED) if (MARKS[l].test(lower)) score[l] += 2;
  const [best, second] = [...RECOGNIZED].sort((a, b) => score[b] - score[a]);
  if (score[best!] < (ONE_WORD.includes(best!) ? 1 : 2) || score[best!] === score[second!]) return null;
  return { language: best!, score: score[best!] };
}
