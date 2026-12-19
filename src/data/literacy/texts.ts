import type { Lang } from '../../types';
import type { PicWord } from './words';

type L3 = Record<Lang, string>;

/* ---------------- Little sentences built around a picture word ---------------- */

const vowelStart = (w: string) => /^[aeiouhéèêîâ]/i.test(w);

/** Sentence frames: each places one picture word inside a short sentence. */
export function sentenceFrames(lang: Lang, word: PicWord): string[] {
  const w = word.w;
  if (lang === 'en') {
    const a = /^[aeiou]/.test(w) ? 'an' : 'a';
    return [`I see ${a} ${w}.`, `Here is ${a} ${w}.`, `Look at the ${w}.`, `This is my ${w}.`, `Where is the ${w}?`];
  }
  if (lang === 'de') {
    const g = word.g ?? 'n';
    const ein = g === 'f' ? 'eine' : 'ein';
    const einen = g === 'm' ? 'einen' : g === 'f' ? 'eine' : 'ein';
    const der = g === 'm' ? 'der' : g === 'f' ? 'die' : 'das';
    const Der = der.charAt(0).toUpperCase() + der.slice(1);
    return [`Ich sehe ${einen} ${w}.`, `Das ist ${ein} ${w}.`, `Hier ist ${der} ${w}.`, `Wo ist ${der} ${w}?`, `${Der} ${w} ist da.`];
  }
  const g = word.g ?? 'm';
  const un = g === 'f' ? 'une' : 'un';
  const le = vowelStart(w) ? 'l\u2019' : g === 'f' ? 'la ' : 'le ';
  const Le = le.charAt(0).toUpperCase() + le.slice(1);
  return [`Je vois ${un} ${w}.`, `C\u2019est ${un} ${w}.`, `Voici ${le}${w}.`, `Où est ${le}${w} ?`, `${Le}${w} est là.`];
}

/* ---------------- Yes or no? ---------------- */

export interface Statement {
  e: string;
  t: boolean;
  text: L3;
}

export const statements: Statement[] = [
  { e: '🐟', t: true, text: { en: 'A fish can swim.', de: 'Ein Fisch kann schwimmen.', fr: 'Un poisson sait nager.' } },
  { e: '🐱', t: false, text: { en: 'A cat can fly.', de: 'Eine Katze kann fliegen.', fr: 'Un chat sait voler.' } },
  { e: '☀️', t: true, text: { en: 'The sun is hot.', de: 'Die Sonne ist heiss.', fr: 'Le soleil est chaud.' } },
  { e: '❄️', t: false, text: { en: 'Snow is hot.', de: 'Schnee ist heiss.', fr: 'La neige est chaude.' } },
  { e: '🐦', t: true, text: { en: 'A bird has wings.', de: 'Ein Vogel hat Flügel.', fr: 'Un oiseau a des ailes.' } },
  { e: '🐶', t: true, text: { en: 'A dog can bark.', de: 'Ein Hund kann bellen.', fr: 'Un chien sait aboyer.' } },
  { e: '🐮', t: false, text: { en: 'A cow can read.', de: 'Eine Kuh kann lesen.', fr: 'Une vache sait lire.' } },
  { e: '🍎', t: true, text: { en: 'An apple can be red.', de: 'Ein Apfel kann rot sein.', fr: 'Une pomme peut être rouge.' } },
  { e: '🚗', t: true, text: { en: 'A car has four wheels.', de: 'Ein Auto hat vier Räder.', fr: 'Une voiture a quatre roues.' } },
  { e: '🧊', t: true, text: { en: 'Ice is cold.', de: 'Eis ist kalt.', fr: 'La glace est froide.' } },
  { e: '🐭', t: false, text: { en: 'A mouse is bigger than a house.', de: 'Eine Maus ist grösser als ein Haus.', fr: 'Une souris est plus grande qu\u2019une maison.' } },
  { e: '🛏️', t: true, text: { en: 'We sleep in a bed.', de: 'Wir schlafen in einem Bett.', fr: 'On dort dans un lit.' } },
  { e: '🍌', t: false, text: { en: 'A banana is blue.', de: 'Eine Banane ist blau.', fr: 'Une banane est bleue.' } },
  { e: '🦆', t: true, text: { en: 'A duck can swim.', de: 'Eine Ente kann schwimmen.', fr: 'Un canard sait nager.' } },
  { e: '🌙', t: true, text: { en: 'The moon is in the sky.', de: 'Der Mond ist am Himmel.', fr: 'La lune est dans le ciel.' } },
  { e: '🐠', t: false, text: { en: 'A fish has legs.', de: 'Ein Fisch hat Beine.', fr: 'Un poisson a des pattes.' } },
  { e: '🌳', t: false, text: { en: 'A tree can walk.', de: 'Ein Baum kann laufen.', fr: 'Un arbre sait marcher.' } },
  { e: '📖', t: true, text: { en: 'We can read a book.', de: 'Wir können ein Buch lesen.', fr: 'On peut lire un livre.' } },
  { e: '🐘', t: false, text: { en: 'An elephant is very small.', de: 'Ein Elefant ist sehr klein.', fr: 'Un éléphant est tout petit.' } },
  { e: '🌧️', t: true, text: { en: 'Rain is wet.', de: 'Regen ist nass.', fr: 'La pluie mouille.' } },
];

/* ---------------- Short stories ---------------- */

export interface StoryQuestion {
  q: L3;
  /** First choice is correct; choices are shuffled when shown. */
  choices: L3[];
}

export interface Story {
  id: string;
  e: string;
  title: L3;
  sentences: Record<Lang, string[]>;
  questions: StoryQuestion[];
  /** A true and a false statement about the story */
  yes: L3;
  no: L3;
}

const c = (en: string, de: string, fr: string): L3 => ({ en, de, fr });

export const stories: Story[] = [
  {
    id: 'cat',
    e: '🐈‍⬛',
    title: c('The cat', 'Die Katze', 'Le chat'),
    sentences: {
      en: ['Tom has a cat.', 'The cat is black.', 'It sleeps on the bed.'],
      de: ['Tom hat eine Katze.', 'Die Katze ist schwarz.', 'Sie schläft auf dem Bett.'],
      fr: ['Tom a un chat.', 'Le chat est noir.', 'Il dort sur le lit.'],
    },
    questions: [
      { q: c('What colour is the cat?', 'Welche Farbe hat die Katze?', 'De quelle couleur est le chat ?'), choices: [c('black', 'schwarz', 'noir'), c('white', 'weiss', 'blanc'), c('red', 'rot', 'rouge')] },
      { q: c('Where does the cat sleep?', 'Wo schläft die Katze?', 'Où dort le chat ?'), choices: [c('on the bed', 'auf dem Bett', 'sur le lit'), c('in the car', 'im Auto', 'dans la voiture'), c('in a tree', 'auf dem Baum', 'dans un arbre')] },
    ],
    yes: c('Tom has a cat.', 'Tom hat eine Katze.', 'Tom a un chat.'),
    no: c('The cat is white.', 'Die Katze ist weiss.', 'Le chat est blanc.'),
  },
  {
    id: 'lake',
    e: '🦆',
    title: c('At the lake', 'Am See', 'Au lac'),
    sentences: {
      en: ['Mia goes to the lake.', 'She sees a duck.', 'The duck swims.'],
      de: ['Mia geht zum See.', 'Sie sieht eine Ente.', 'Die Ente schwimmt.'],
      fr: ['Mia va au lac.', 'Elle voit un canard.', 'Le canard nage.'],
    },
    questions: [
      { q: c('Where does Mia go?', 'Wohin geht Mia?', 'Où va Mia ?'), choices: [c('to the lake', 'zum See', 'au lac'), c('to school', 'in die Schule', 'à l\u2019école'), c('to the shop', 'in den Laden', 'au magasin')] },
      { q: c('What does Mia see?', 'Was sieht Mia?', 'Que voit Mia ?'), choices: [c('a duck', 'eine Ente', 'un canard'), c('a dog', 'einen Hund', 'un chien'), c('a cow', 'eine Kuh', 'une vache')] },
    ],
    yes: c('The duck swims.', 'Die Ente schwimmt.', 'Le canard nage.'),
    no: c('Mia sees a cow.', 'Mia sieht eine Kuh.', 'Mia voit une vache.'),
  },
  {
    id: 'balloon',
    e: '🎈',
    title: c('The red balloon', 'Der rote Ballon', 'Le ballon rouge'),
    sentences: {
      en: ['Ben has a red balloon.', 'The wind blows.', 'The balloon flies away.'],
      de: ['Ben hat einen roten Ballon.', 'Der Wind bläst.', 'Der Ballon fliegt weg.'],
      fr: ['Ben a un ballon rouge.', 'Le vent souffle.', 'Le ballon s\u2019envole.'],
    },
    questions: [
      { q: c('What colour is the balloon?', 'Welche Farbe hat der Ballon?', 'De quelle couleur est le ballon ?'), choices: [c('red', 'rot', 'rouge'), c('blue', 'blau', 'bleu'), c('green', 'grün', 'vert')] },
      { q: c('What does the balloon do?', 'Was macht der Ballon?', 'Que fait le ballon ?'), choices: [c('It flies away.', 'Er fliegt weg.', 'Il s\u2019envole.'), c('It sleeps.', 'Er schläft.', 'Il dort.'), c('It swims.', 'Er schwimmt.', 'Il nage.')] },
    ],
    yes: c('Ben has a balloon.', 'Ben hat einen Ballon.', 'Ben a un ballon.'),
    no: c('The balloon is blue.', 'Der Ballon ist blau.', 'Le ballon est bleu.'),
  },
  {
    id: 'dog',
    e: '🐕',
    title: c('Max the dog', 'Max, der Hund', 'Max le chien'),
    sentences: {
      en: ['Max is a little dog.', 'He likes his ball.', 'He runs and plays all day.'],
      de: ['Max ist ein kleiner Hund.', 'Er mag seinen Ball.', 'Er rennt und spielt den ganzen Tag.'],
      fr: ['Max est un petit chien.', 'Il aime sa balle.', 'Il court et joue toute la journée.'],
    },
    questions: [
      { q: c('Who is Max?', 'Wer ist Max?', 'Qui est Max ?'), choices: [c('a dog', 'ein Hund', 'un chien'), c('a cat', 'eine Katze', 'un chat'), c('a bird', 'ein Vogel', 'un oiseau')] },
      { q: c('What does Max like?', 'Was mag Max?', 'Qu\u2019est-ce que Max aime ?'), choices: [c('his ball', 'seinen Ball', 'sa balle'), c('his bed', 'sein Bett', 'son lit'), c('the rain', 'den Regen', 'la pluie')] },
    ],
    yes: c('Max likes his ball.', 'Max mag seinen Ball.', 'Max aime sa balle.'),
    no: c('Max is a big cat.', 'Max ist eine grosse Katze.', 'Max est un gros chat.'),
  },
  {
    id: 'apples',
    e: '🍎',
    title: c('Apples', 'Äpfel', 'Les pommes'),
    sentences: {
      en: ['Lea and Dad go to the tree.', 'They pick red apples.', 'Lea eats one apple.'],
      de: ['Lea und Papa gehen zum Baum.', 'Sie pflücken rote Äpfel.', 'Lea isst einen Apfel.'],
      fr: ['Léa et Papa vont à l\u2019arbre.', 'Ils cueillent des pommes rouges.', 'Léa mange une pomme.'],
    },
    questions: [
      { q: c('What do they pick?', 'Was pflücken sie?', 'Qu\u2019est-ce qu\u2019ils cueillent ?'), choices: [c('apples', 'Äpfel', 'des pommes'), c('bananas', 'Bananen', 'des bananes'), c('flowers', 'Blumen', 'des fleurs')] },
      { q: c('Who eats an apple?', 'Wer isst einen Apfel?', 'Qui mange une pomme ?'), choices: [c('Lea', 'Lea', 'Léa'), c('Dad', 'Papa', 'Papa'), c('the dog', 'der Hund', 'le chien')] },
    ],
    yes: c('The apples are red.', 'Die Äpfel sind rot.', 'Les pommes sont rouges.'),
    no: c('Lea eats a banana.', 'Lea isst eine Banane.', 'Léa mange une banane.'),
  },
  {
    id: 'snow',
    e: '⛄',
    title: c('Snow', 'Schnee', 'La neige'),
    sentences: {
      en: ['It is cold.', 'Snow falls on the house.', 'Sam makes a snowman.'],
      de: ['Es ist kalt.', 'Schnee fällt auf das Haus.', 'Sam baut einen Schneemann.'],
      fr: ['Il fait froid.', 'La neige tombe sur la maison.', 'Sam fait un bonhomme de neige.'],
    },
    questions: [
      { q: c('What falls on the house?', 'Was fällt auf das Haus?', 'Qu\u2019est-ce qui tombe sur la maison ?'), choices: [c('snow', 'Schnee', 'la neige'), c('rain', 'Regen', 'la pluie'), c('leaves', 'Blätter', 'des feuilles')] },
      { q: c('What does Sam make?', 'Was baut Sam?', 'Que fait Sam ?'), choices: [c('a snowman', 'einen Schneemann', 'un bonhomme de neige'), c('a cake', 'einen Kuchen', 'un gâteau'), c('a boat', 'ein Boot', 'un bateau')] },
    ],
    yes: c('It is cold.', 'Es ist kalt.', 'Il fait froid.'),
    no: c('It is hot.', 'Es ist heiss.', 'Il fait chaud.'),
  },
  {
    id: 'frog',
    e: '🐸',
    title: c('The frog', 'Der Frosch', 'La grenouille'),
    sentences: {
      en: ['A green frog sits by the pond.', 'It sees a fly.', 'The frog jumps into the water.'],
      de: ['Ein grüner Frosch sitzt am Teich.', 'Er sieht eine Fliege.', 'Der Frosch springt ins Wasser.'],
      fr: ['Une grenouille verte est près de la mare.', 'Elle voit une mouche.', 'La grenouille saute dans l\u2019eau.'],
    },
    questions: [
      { q: c('What colour is the frog?', 'Welche Farbe hat der Frosch?', 'De quelle couleur est la grenouille ?'), choices: [c('green', 'grün', 'verte'), c('red', 'rot', 'rouge'), c('yellow', 'gelb', 'jaune')] },
      { q: c('Where does the frog jump?', 'Wohin springt der Frosch?', 'Où saute la grenouille ?'), choices: [c('into the water', 'ins Wasser', 'dans l\u2019eau'), c('into a car', 'ins Auto', 'dans une voiture'), c('onto the moon', 'auf den Mond', 'sur la lune')] },
    ],
    yes: c('The frog sees a fly.', 'Der Frosch sieht eine Fliege.', 'La grenouille voit une mouche.'),
    no: c('The frog is red.', 'Der Frosch ist rot.', 'La grenouille est rouge.'),
  },
  {
    id: 'birthday',
    e: '🎂',
    title: c('A birthday', 'Ein Geburtstag', 'Un anniversaire'),
    sentences: {
      en: ['Today is Anna\u2019s birthday.', 'She is six.', 'Grandma brings a big cake.'],
      de: ['Heute hat Anna Geburtstag.', 'Sie ist sechs.', 'Oma bringt einen grossen Kuchen.'],
      fr: ['Aujourd\u2019hui, c\u2019est l\u2019anniversaire d\u2019Anna.', 'Elle a six ans.', 'Mamie apporte un grand gâteau.'],
    },
    questions: [
      { q: c('How old is Anna?', 'Wie alt ist Anna?', 'Quel âge a Anna ?'), choices: [c('six', 'sechs', 'six ans'), c('two', 'zwei', 'deux ans'), c('ten', 'zehn', 'dix ans')] },
      { q: c('What does Grandma bring?', 'Was bringt Oma?', 'Qu\u2019apporte Mamie ?'), choices: [c('a cake', 'einen Kuchen', 'un gâteau'), c('a fish', 'einen Fisch', 'un poisson'), c('a bike', 'ein Velo', 'un vélo')] },
    ],
    yes: c('Anna is six.', 'Anna ist sechs.', 'Anna a six ans.'),
    no: c('Grandma brings a fish.', 'Oma bringt einen Fisch.', 'Mamie apporte un poisson.'),
  },
];

/* ---------------- Sentences for writing ---------------- */

export interface WriteSentence {
  e: string;
  text: L3;
  /** The picture word inside the sentence, per language (for "finish the sentence") */
  word: L3;
}

export const writeSentences: WriteSentence[] = [
  { e: '🐱', text: c('I see a cat.', 'Ich sehe eine Katze.', 'Je vois un chat.'), word: c('cat', 'Katze', 'chat') },
  { e: '☀️', text: c('The sun is hot.', 'Die Sonne ist heiss.', 'Le soleil est chaud.'), word: c('sun', 'Sonne', 'soleil') },
  { e: '🐶', text: c('I like my dog.', 'Ich mag meinen Hund.', 'J\u2019aime mon chien.'), word: c('dog', 'Hund', 'chien') },
  { e: '🐟', text: c('The fish can swim.', 'Der Fisch kann schwimmen.', 'Le poisson sait nager.'), word: c('fish', 'Fisch', 'poisson') },
  { e: '📖', text: c('We read a book.', 'Wir lesen ein Buch.', 'On lit un livre.'), word: c('book', 'Buch', 'livre') },
  { e: '🐝', text: c('The bee is small.', 'Die Biene ist klein.', 'L\u2019abeille est petite.'), word: c('bee', 'Biene', 'abeille') },
  { e: '👒', text: c('Mum has a hat.', 'Mama hat einen Hut.', 'Maman a un chapeau.'), word: c('hat', 'Hut', 'chapeau') },
  { e: '🎂', text: c('The cake is big.', 'Der Kuchen ist gross.', 'Le gâteau est grand.'), word: c('cake', 'Kuchen', 'gâteau') },
  { e: '🐸', text: c('A frog can jump.', 'Ein Frosch kann springen.', 'La grenouille saute.'), word: c('frog', 'Frosch', 'grenouille') },
  { e: '🌙', text: c('The moon is up.', 'Der Mond ist oben.', 'La lune brille.'), word: c('moon', 'Mond', 'lune') },
];

/** Very short sentences to trace, letter by letter (plain letters and . ! only). */
export const traceSentences: Record<Lang, { text: string; e: string }[]> = {
  en: [
    { text: 'I see a cat.', e: '🐱' },
    { text: 'I can run.', e: '🏃' },
    { text: 'A big dog.', e: '🐶' },
    { text: 'Hello sun!', e: '☀️' },
    { text: 'I like it.', e: '😊' },
  ],
  de: [
    { text: 'Ich lese.', e: '📖' },
    { text: 'Ein Hut.', e: '👒' },
    { text: 'Der Hund.', e: '🐶' },
    { text: 'Hallo Oma!', e: '👵' },
    { text: 'Ich male.', e: '🎨' },
  ],
  fr: [
    { text: 'Je lis.', e: '📖' },
    { text: 'Un chat.', e: '🐱' },
    { text: 'Le soleil.', e: '☀️' },
    { text: 'Mon ami.', e: '🧒' },
    { text: 'Je joue.', e: '⚽' },
  ],
};
