export const en = {
  locale: 'en-US',
  /** `v` is the number itself, for languages in which the word depends on it. A language without a word for a thousand million sets `billion` to null. */
  money: { plain: (s: string) => `$${s}`, million: (s: string, _v: number) => `$${s}\u00a0million`, billion: ((s: string, _v: number) => `$${s}\u00a0billion`) as ((s: string, v: number) => string) | null, to: '–' },
  /** The three forms in which museums give an uncertain date. Plain years stay as they are. */
  date: { circa: (y: string) => `c. ${y}`, mid: (decade: string) => `mid ${decade}s`, reworked: (y: string, then: string) => `${y}, reworked in ${then}` },
  title: 'Before They Were Masterpieces',
  opening: {
    narrative: 'Merchants along the Seine sell paintings without names or prices. Choose the ones history will remember.',
    begin: 'Begin your journey', resume: 'Continue journey', restart: 'Start a new journey',
    damaged: 'Your saved journey could not be read, so a new one will begin.',
    confirmTitle: 'Start a new journey?', confirmBody: (n: number) => (n === 1 ? 'The painting you have collected will be replaced.' : n ? `The ${n} paintings you have collected will be replaced.` : 'Your current journey will be replaced.'),
    confirmYes: 'Start a new journey', confirmNo: 'Keep my journey',
  },
  intro: { place: (year: number) => `Quai de Montebello, ${year}`, walk: 'Start walking' },
  hud: { choice: (n: number, of: number) => `${n} of ${of}`, progress: (n: number, of: number) => `Painting choice ${n} of ${of}`, collection: (n: number) => `Collection (${n})`, sound: 'Sound', soundOn: 'Turn sound on', soundOff: 'Turn sound off', settings: 'Settings' },
  choose: { question: 'Which painting will stand the test of time?', painting: (n: number, of: number) => `Painting ${n} of ${of}`, selected: (n: number) => `Painting ${n} selected`, look: 'Look closer', take: 'Take it home' },
  inspect: { zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'Fit to screen', previous: 'Previous painting', next: 'Next painting', close: 'Back to the paintings', closeCollection: 'Back to your collection', help: 'Scroll, pinch, tap twice or use the plus and minus keys to zoom. Drag or use the arrow keys to move. Swipe for another painting.', loading: 'Loading the detailed image' },
  image: { failed: 'This painting did not load.', retry: 'Try again' },
  reveal: { found: 'You spotted a masterpiece.', other: 'History made a different choice.', added: 'Your painting has been added to your collection.', yours: 'Your painting', history: "History's choice", both: "Your painting, and history's choice", rest: 'Also on the stall', onward: 'Continue along the Seine', chapterEnd: 'Next era', finish: 'See your collection', source: 'View at the museum' },
  summary: { score: (n: number, of: number) => `${n} of ${of} recognized by history`, onward: (year: number) => `Walk on to ${year}` },
  results: {
    title: 'Your Collection', recognized: 'recognized by history', chance: (n: string) => `Choosing at random would find about\u00a0${n}.`,
    value: 'Estimated value', coverage: (n: number, of: number) => (n === of ? `Based on all ${of} paintings` : `Based on ${n} of your ${of} paintings`), noValue: 'There is not enough market evidence to estimate a total.', valueInfo: 'About this estimate',
    valueNote: 'This is a hypothetical educational estimate based on available auction records and comparable artworks. Museum-held paintings may never enter the market. These figures are not professional appraisals.',
    best: 'Highest estimated value', artists: 'Artists', often: 'Chosen most often', eras: 'By period', eraScore: (n: number, of: number) => `${n} of ${of}`,
    share: 'Share your result', again: 'Start a new journey', credits: 'Credits', reflection: 'History remembers, markets price and museums preserve. None of them can decide which painting means the most to you.',
    titles: ['The Curious Observer', 'The Independent Collector', 'The Discerning Eye', 'The Masterpiece Hunter', 'The Visionary Collector'],
  },
  share: {
    title: 'Share your result', portrait: 'Post', story: 'Story', landscape: 'Wide', picture: 'Send picture', download: 'Download image', native: 'Share', link: 'Copy link', text: 'Copy text', copied: 'Copied', failed: 'That did not work. Please try again.', close: 'Close', alt: 'Your result card',
    score: (n: number, of: number) => `${n} of ${of} masterpieces`, value: (v: string) => `Estimated collection value: ${v}`, coverage: (n: number, of: number) => `based on ${n} of ${of} paintings`, invite: 'Could you recognize a masterpiece before the world did?',
  },
  collection: {
    title: 'Your collection', empty: 'The first painting you take home will hang here.', recognised: 'Recognized by history', close: 'Return to the walk', look: 'Look closer', unknownValue: 'Value not reliably estimable',
    show: 'Show', all: 'All paintings', found: 'Recognized by history', others: 'Other paintings', sort: 'Sort by', order: 'Order chosen', date: 'Date', artist: 'Artist', value: 'Estimated value', none: 'No paintings here.',
  },
  settings: { title: 'Settings', language: 'Language', sound: 'Sound', volume: 'Volume', motion: 'Walking animation', motionSystem: 'Follow my device', motionFull: 'Full walk', motionReduced: 'Reduced motion', restart: 'Start a new journey', credits: 'Credits', close: 'Close', analytics: 'Share anonymous play statistics', opening: 'Return to the opening page' },
  consent: { text: 'May this game send anonymous play statistics? No names, locations or device details are collected.', yes: 'Allow', no: 'No, thank you' },
  privacy: { title: 'Privacy', body: ['Your journey is saved only in this browser.', 'The game does not collect names, email addresses, locations or device fingerprints.'], none: 'This copy of the game sends no statistics.', remote: 'This copy of the game can send anonymous play statistics, but only if you agree. You can change your answer in Settings.' },
  credits: {
    title: 'Credits', by: 'Created by', author: 'Alex Shlykov', site: 'https://buildtounderstand.dev/', siteName: 'buildtounderstand.dev',
    museums: 'Paintings', count: (n: number) => (n === 1 ? '1 painting' : `${n} paintings`), policy: 'Image policy', collection: 'Museum collection', via: (r: string) => `Image files from ${r}`, show: 'Show every painting (reveals the answers)',
    endorse: 'The museums did not take part in making this game and do not endorse it.',
    methodTitle: 'About the game',
    method: [
      'Every painting is real. "Recognized by history" means documented exhibitions, criticism or influence, not quality or price.',
      'The merchants and their sales are fiction. The quay, the river and Notre-Dame follow maps and period images; people, trees and stalls are interpretation.',
      'Values are rough estimates from public auction records, not appraisals.',
    ],
    otherTitle: 'Other credits',
    other: ['Map geometry: © OpenStreetMap contributors, Open Database License.', 'Typeface: PT Sans by ParaType, SIL Open Font License.', 'Scenery and sound were made for this game.'],
    close: 'Close',
  },
  loading: 'Setting the scene',
};
export type Strings = typeof en;
