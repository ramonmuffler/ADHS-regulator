import type { Day } from './model';

export const translation = 'Lutherbibel 1912';
export const verseLicense = 'https://ebible.org/find/details.php?id=deu1912';

export const verses = [
  {
    id: 'psa-34-18', category: 'Traurig', ref: 'Psalm 34,18', chapter: 'PSA034',
    text: 'Der HERR ist nahe bei denen, die zerbrochnes Herzens sind, und hilft denen, die ein zerschlagen Gemüt haben.',
    context: 'Der Psalm gibt Menschen in Not eine Stimme und spricht ihnen Gottes Nähe zu.',
    question: 'Was würde dir heute ein wenig Trost geben?',
  },
  {
    id: 'isa-41-10', category: 'Ängstlich', ref: 'Jesaja 41,10', chapter: 'ISA041',
    text: 'fürchte dich nicht, ich bin mit dir; weiche nicht, denn ich bin dein Gott; ich stärke dich, ich helfe dir auch, ich erhalte dich durch die rechte Hand meiner Gerechtigkeit.',
    context: 'Die Worte richten sich an Israel und sprechen dem Volk in einer bedrohlichen Lage Gottes Beistand zu.',
    question: 'Wen könntest du heute um Unterstützung bitten?',
  },
  {
    id: 'mat-11-28', category: 'Überfordert', ref: 'Matthäus 11,28', chapter: 'MAT011',
    text: 'Kommet her zu mir alle, die ihr mühselig und beladen seid; ich will euch erquicken.',
    context: 'Jesus lädt Menschen ein, die Lasten tragen. In den folgenden Versen spricht er vom Lernen bei ihm und von Ruhe.',
    question: 'Welche Last kannst du für einen Moment ablegen?',
  },
  {
    id: 'psa-23-4', category: 'Einsam', ref: 'Psalm 23,4', chapter: 'PSA023',
    text: 'Und ob ich schon wanderte im finstern Tal, fürchte ich kein Unglück; denn du bist bei mir, dein Stecken und dein Stab trösten mich.',
    context: 'Das Gebet beschreibt Gott als Hirten, der auch durch dunkle Täler mitgeht.',
    question: 'Wer oder was erinnert dich daran, dass du begleitet bist?',
  },
  {
    id: 'psa-103-2', category: 'Dankbar', ref: 'Psalm 103,2', chapter: 'PSA103',
    text: 'Lobe den HERRN, meine Seele, und vergiß nicht, was er dir Gutes getan hat:',
    context: 'Der Psalm beginnt mit einem Aufruf zum Erinnern. Danach zählt er konkrete Gründe für Dankbarkeit auf.',
    question: 'Welche kleine Sache möchtest du in Erinnerung behalten?',
  },
  {
    id: 'rom-15-13', category: 'Hoffnungsvoll', ref: 'Römer 15,13', chapter: 'ROM015',
    text: 'Der Gott aber der Hoffnung erfülle euch mit aller Freude und Frieden im Glauben, daß ihr völlige Hoffnung habet durch die Kraft des heiligen Geistes.',
    context: 'Paulus wünscht der Gemeinde in Rom Freude, Frieden und Hoffnung. Zuvor bittet er sie, einander anzunehmen.',
    question: 'Worauf freust du dich in den nächsten Tagen?',
  },
] as const;

export type Verse = (typeof verses)[number];

export function dailyVerse(day: Day): Verse {
  const ordinal = Math.floor(Date.parse(day) / 86_400_000);
  return verses[((ordinal % verses.length) + verses.length) % verses.length];
}

export function verseSource(verse: Verse) {
  return `https://ebible.org/deu1912/${verse.chapter}.htm`;
}
