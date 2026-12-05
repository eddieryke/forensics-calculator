/**
 * High school MIFA individual events, checked December 5, 2026.
 *
 * Official list (14), from https://www.themifa.org/individual-events.html
 * The page still says "twelve" in one sentence, then names these 14.
 * The Speech Activities judging section also says judges rank preferences
 * for the fourteen MIFA contest events.
 *
 * Time limits, prep, and platform rules are summarized from the 2025–26
 * Speech Activities: Individual Events text and the MIFA ballots linked
 * from themifa.org (broadcasting, extemp, impromptu, informative, sales).
 * Invitationals can change procedures. This is a practice aid, not the rule book.
 *
 * 2026–27 9/10 sections, from the same MIFA page: Sales and Dramatic Interpretation.
 * 9/10 rotation printed there:
 *   2025–26 Oratory & Prose
 *   2026–27 Sales & Dramatic Interp
 *   2027–28 Impromptu & Story
 *   2028–29 Informative and Duo
 *   2029–30 Extemp & Poetry
 */

export const GROUPS = ["Public address", "Limited preparation", "Interpretation"];

export const SEASON = {
  label: "2026–27",
  nineTen: ["Sales Speaking", "Dramatic Interpretation"],
  statesNote: "The 2026–27 calendar on themifa.org lists IE States on April 23–24, alongside January and March 2027 dates.",
};

export const CATEGORIES = [
  {
    id: "informative",
    name: "Informative Speaking",
    short: "INF",
    group: "Public address",
    performers: "1 speaker",
    timeLabel: "5:00–8:00",
    minMinutes: 5,
    maxMinutes: 8,
    wpm: 145,
    capOnly: false,
    prepInsideClock: false,
    nineTen: false,
    alsoCalled: null,
    blurb: "An original speech that explains, defines, or illustrates. Argument belongs here only when it makes the information clearer.",
    placeholder: "Paste a topic or a draft. Example: how a touchscreen knows where a finger is.",
    sample: "How noise-canceling headphones decide which sounds to erase. I want to explain the microphone, the anti-wave, and why voices still come through.",
    essentials:
      "One speaker. Suggested time is 5:00–8:00. A judge may penalize time, and does not have to. The speech is your own work. Have a manuscript or outline in the round, and credit quotes and paraphrases.",
  },
  {
    id: "oratory",
    name: "Oratory",
    short: "OO",
    group: "Public address",
    performers: "1 speaker",
    timeLabel: "5:00–8:00",
    minMinutes: 5,
    maxMinutes: 8,
    wpm: 140,
    capOnly: false,
    prepInsideClock: false,
    nineTen: false,
    alsoCalled: null,
    blurb: "An original persuasive speech: a warning, a eulogy, a deeper commitment, or a solution.",
    placeholder: "Paste a thesis or a full draft. Example: our school should start an hour later.",
    sample: "Our school should start an hour later. First period is a waste for anyone who rode the early bus, and the research on teen sleep is no longer a secret.",
    essentials:
      "One speaker. Suggested time is 5:00–8:00. A judge may penalize time, and does not have to. An oration is original and persuasive. Have a manuscript or outline with you. Credit quotes and paraphrases. A different speech is required each year.",
  },
  {
    id: "sales",
    name: "Sales Speaking",
    short: "SS",
    group: "Public address",
    performers: "1 speaker",
    timeLabel: "5:00–8:00",
    minMinutes: 5,
    maxMinutes: 8,
    wpm: 145,
    capOnly: false,
    prepInsideClock: false,
    nineTen: true,
    alsoCalled: "Sales",
    blurb: "A real product or service, sold to a real kind of customer. Do not invent either one.",
    placeholder: "Name a real product or service, who it is for, and paste any draft you have.",
    sample: "I want to sell a refillable water bottle to students who buy a plastic one at every Saturday tournament. The buyer is a forensics kid with a backpack and five dollars.",
    essentials:
      "One speaker. Suggested time is 5:00–8:00. A judge may penalize time, and does not have to. Sell an actual product or service to an actual kind of customer. Do not invent the product or the buyer. Have a manuscript or outline, and credit your sources.",
  },
  {
    id: "broadcasting",
    name: "Broadcasting",
    short: "BC",
    group: "Limited preparation",
    performers: "1 speaker",
    timeLabel: "up to 5:00",
    minMinutes: 0,
    maxMinutes: 5,
    wpm: 160,
    capOnly: true,
    prepInsideClock: false,
    nineTen: false,
    alsoCalled: null,
    blurb: "A newscast you prepare ahead, plus an editorial you write in the round.",
    placeholder: "Paste a newscast, the story you would editorialize, or both.",
    sample: "Open with a good evening and a one-line forecast. Story one: the school board vote on late start. Story two: a road closure near the tournament site. I still need the editorial.",
    essentials:
      "One speaker. The time limit is up to 5:00, including about one minute of editorial. That editorial minute does not include the news story you read to set it up. Prep the newscast before the meet. In the round you receive the editorial story and have 15 minutes to write that part. No commercials. A pre-written editorial from home can get you disqualified. Invitationals sometimes change prep.",
  },
  {
    id: "duo-commentary",
    name: "Duo Commentary",
    short: "DC",
    group: "Limited preparation",
    performers: "2 speakers, seated",
    timeLabel: "4:00–7:00",
    minMinutes: 4,
    maxMinutes: 7,
    wpm: 145,
    capOnly: false,
    prepInsideClock: false,
    nineTen: false,
    alsoCalled: null,
    blurb: "Two students, seated, making sense of one prompt together after 30 minutes of prep.",
    placeholder: "Paste the prompt you and your partner would have to discuss.",
    sample: "The prompt is: the map is not the walk. We need a seated conversation that takes a real position, not a definition contest.",
    essentials:
      "Two speakers. You present seated. Prep is 30 minutes, and during the speech you may use only notes made in that prep. Suggested speaking time is 4:00–7:00. Topics are often oddly worded. Stay in the room after you speak. Invitationals sometimes change prep.",
  },
  {
    id: "extemp",
    name: "Extemporaneous Speaking",
    short: "EXT",
    group: "Limited preparation",
    performers: "1 speaker",
    timeLabel: "4:00–7:00",
    minMinutes: 4,
    maxMinutes: 7,
    wpm: 150,
    capOnly: false,
    prepInsideClock: false,
    nineTen: false,
    alsoCalled: "Extemp",
    blurb: "A question on current events, answered with facts and your own thinking after 30 minutes.",
    placeholder: "Paste a current-events question, the kind you might draw.",
    sample: "Should Great Lakes states treat water withdrawals like a national security question?",
    essentials:
      "One speaker. You get 30 minutes to prep, and you may use only notes you make then. Suggested speaking time is 4:00–7:00. State-series topics are questions on current events: state, national, and international. Prelims alternate national and international; semis and finals mix both. Give the judge your question before you speak. Only one person in the section takes each topic. Stay after you speak.",
  },
  {
    id: "impromptu",
    name: "Impromptu Speaking",
    short: "IMP",
    group: "Limited preparation",
    performers: "1 speaker",
    timeLabel: "up to 6:00",
    minMinutes: 0,
    maxMinutes: 6,
    wpm: 150,
    capOnly: true,
    prepInsideClock: true,
    nineTen: false,
    alsoCalled: null,
    blurb: "A position on a shared prompt. Thinking time counts inside the clock.",
    placeholder: "Paste a quote, a short resolution, or another prompt.",
    sample: "The shortest pencil is longer than the longest memory.",
    essentials:
      "One speaker. You have up to 6:00 total. The clock starts when you receive the prompt, not when you start talking. There is no minimum speaking time. Everyone in the section gets the same prompt: a short quote, a resolution, a visual, or a short editorial (state copy is kept around 150 words). Bring blank paper or blank cards only. You may speak from notes you write after you see the prompt. Stay in the room.",
  },
  {
    id: "dramatic",
    name: "Dramatic Interpretation",
    short: "DI",
    group: "Interpretation",
    performers: "1 performer",
    timeLabel: "5:00–8:00",
    minMinutes: 5,
    maxMinutes: 8,
    wpm: 125,
    capOnly: false,
    prepInsideClock: false,
    nineTen: true,
    alsoCalled: null,
    blurb: "A serious or humorous cutting from a play, or a piece adapted for stage, film, TV, or radio.",
    placeholder: "Paste a cutting, or the title, author, and what the scene has to do.",
    sample: "Title still open. I want a two-character scene: a younger sibling trying to tell the truth and an older one who keeps making a joke of it. The turn is when the joke stops working.",
    essentials:
      "One performer. Suggested time is 5:00–8:00. Use a play written for the stage or an electronic medium, or an adaptation made for stage, film, TV, or radio. Multiple characters are allowed. The literature cannot be your own writing. A manuscript is optional. No props, costumes, or scenery. Street clothes may suggest a mood. The intro counts inside the time and cannot take over the piece.",
  },
  {
    id: "duo",
    name: "Duo Interpretation",
    short: "DUO",
    group: "Interpretation",
    performers: "2 performers",
    timeLabel: "7:00–10:00",
    minMinutes: 7,
    maxMinutes: 10,
    wpm: 120,
    capOnly: false,
    prepInsideClock: false,
    nineTen: false,
    alsoCalled: "Dramatic Duo",
    blurb: "Two performers, one selection, any genre. No direct eye contact and no touching.",
    placeholder: "Paste a cutting or describe both characters and the turn in the scene.",
    sample: "Two performers. Character A wants to leave the diner. Character B keeps refilling the coffee so the conversation cannot end. We need the moment the refill is refused.",
    essentials:
      "Two performers. Suggested time is 7:00–10:00. One selection, any genre or a mix, and each of you may play more than one character or narrate. The literature cannot be your own writing. Direct eye contact and touching are prohibited. An accident you correct right away is not supposed to end the round. No props or costumes. A manuscript is optional. The intro counts inside the time.",
  },
  {
    id: "multiple",
    name: "Multiple Interpretation",
    short: "MI",
    group: "Interpretation",
    performers: "3–5 performers",
    timeLabel: "10:00–15:00",
    minMinutes: 10,
    maxMinutes: 15,
    wpm: 110,
    capOnly: false,
    prepInsideClock: false,
    nineTen: false,
    alsoCalled: "Multiple",
    blurb: "Three to five performers, one literary program, facing out toward the audience.",
    placeholder: "Describe the piece, how many of you perform, and the moment the group builds toward.",
    sample: "Four of us. A short story about a neighborhood block party that goes quiet when the power fails. We want the audience to hear four different people describe the same dark street.",
    essentials:
      "Three to five performers. Suggested time is 10:00–15:00. One selection, or a combination of prose, poetry, and drama. Your own words may only introduce or transition, and they cannot take over. Direct eye contact and touching are prohibited. No props or costumes. Musical theater and musical film are allowed when the State Tournament falls in an odd year, and not in an even year. The 2026–27 state weekend listed on themifa.org is April 23–24, 2027, an odd year. Ask your invitational before you lock a song.",
  },
  {
    id: "poetry",
    name: "Poetry Interpretation",
    short: "PO",
    group: "Interpretation",
    performers: "1 performer",
    timeLabel: "5:00–8:00",
    minMinutes: 5,
    maxMinutes: 8,
    wpm: 110,
    capOnly: false,
    prepInsideClock: false,
    nineTen: false,
    alsoCalled: "Poetry Reading",
    blurb: "One poem, or a compilation of poems, serious or humorous.",
    placeholder: "Paste a poem you have rights to perform, or describe it and why you chose it.",
    sample: "A compilation. Three short poems about kitchens at night: one funny, one angry, one almost still. The through-line is a kid who knows the house better after dark.",
    essentials:
      "One performer. Suggested time is 5:00–8:00. A single poem or a compilation. Serious or humorous. Not your own writing. A manuscript is optional. No props, costumes, or scenery. The intro counts inside the time and has to stay smaller than the poetry.",
  },
  {
    id: "poi",
    name: "Program Oral Interpretation",
    short: "POI",
    group: "Interpretation",
    performers: "1 performer",
    timeLabel: "5:00–8:00",
    minMinutes: 5,
    maxMinutes: 8,
    wpm: 120,
    capOnly: false,
    prepInsideClock: false,
    nineTen: false,
    alsoCalled: "POI",
    blurb: "Several pieces, one theme, at least two genres, performed with a binder in your hands.",
    placeholder: "Name the theme and the pieces. You need at least two genres.",
    sample: "Theme: people who translate for their parents. Pieces so far: a poem and a scene from a play. I might add a prose chapter if the theme gets thin.",
    essentials:
      "One performer. Suggested time is 5:00–8:00. At least two pieces, from at least two of prose, poetry, and drama, sharing one theme. A script binder is required and has to stay in your hands the whole time. You may move the binder. You may not put it down. Chairs, stools, and blocks are not used. The literature is not your own, except a short intro and transitions, and those cannot take over.",
  },
  {
    id: "prose",
    name: "Prose Interpretation",
    short: "PR",
    group: "Interpretation",
    performers: "1 performer",
    timeLabel: "5:00–8:00",
    minMinutes: 5,
    maxMinutes: 8,
    wpm: 130,
    capOnly: false,
    prepInsideClock: false,
    nineTen: false,
    alsoCalled: "Prose Reading",
    blurb: "A cutting from a novel or short story, or a compilation of prose.",
    placeholder: "Paste a prose cutting you have rights to perform, or describe the narrator and the arc.",
    sample: "A chapter from a novel. The narrator is a new kid counting the cafeteria tables so they do not have to pick one. The turn is the first time someone else sits down.",
    essentials:
      "One performer. Suggested time is 5:00–8:00. A cutting from a novel or short story, or a compilation. Serious or humorous. Not your own writing. A manuscript is optional. No props, costumes, or scenery. The intro counts inside the time.",
  },
  {
    id: "storytelling",
    name: "Storytelling",
    short: "ST",
    group: "Interpretation",
    performers: "1 performer",
    timeLabel: "5:00–8:00",
    minMinutes: 5,
    maxMinutes: 8,
    wpm: 120,
    capOnly: false,
    prepInsideClock: false,
    nineTen: false,
    alsoCalled: null,
    blurb: "A children's story, told with no book, no notes, and no manuscript.",
    placeholder: "Name a children's story and the moment you want the room to see.",
    sample: "A picture book about a fox who loses a red mitten on the walk to school and meets everyone who found it first. Told to kids, even though the judges are adults.",
    essentials:
      "One performer. Suggested time is 5:00–8:00. The selection has to come from children's literature for any age: contemporary books, myths, legends, fairy tales, folktales. A manuscript, notes, or a book in your hands is not allowed. No props or costumes. A stool is allowed. The intro counts inside the time.",
  },
];

export function getCategory(id) {
  return CATEGORIES.find((category) => category.id === id) || null;
}

export function publicCategories() {
  return CATEGORIES.map((category) => ({
    id: category.id,
    name: category.name,
    short: category.short,
    group: category.group,
    performers: category.performers,
    timeLabel: category.timeLabel,
    nineTen: category.nineTen,
    alsoCalled: category.alsoCalled,
    blurb: category.blurb,
    placeholder: category.placeholder,
    sample: category.sample,
  }));
}
