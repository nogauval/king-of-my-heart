import type { Game } from '../types';

export const STARTER_GAMES: Game[] = [
  {
    id: 'categories',
    nogaRecommended: true,
    category: 'speed',
    isShort: true,
    minPlayers: 3,
    maxPlayers: 8,
    durationHe: '~10 דקות',
    durationEn: '~10 mins',
    winMode: 'single_winner',
    nameHe: 'קטגוריות',
    nameEn: 'Categories',
    shortSummaryHe:
      'משחק מהיר ומלחיץ שבו כששני קלפים תואמים, צריך לשלוף מילה מהקטגוריה של השני לפניו.',
    shortSummaryEn:
      "A fast-paced reflex game: when two cards match, shout a word from the other player's category first!",
    playersNoteHe: '3–8 שחקנים (יותר כיף עם יותר אנשים)',
    playersNoteEn: '3–8 players (more fun with a bigger group)',
    objectiveHe: 'להיפטר מכל הקלפים.',
    objectiveEn: 'Be the first player to get rid of all your cards.',
    setupHe: 'מחלקים שווה בשווה את כל הקלפים, עם ג׳וקרים (לא חובה).',
    setupEn: 'Deal the entire deck evenly among all players. Jokers are optional.',
    gameplayHe:
      '• **בחירת קטגוריות:** כל שחקן בוחר קטגוריה רנדומלית (צבעים, ארצות וכו׳) ומכריז עליה פעם אחת ויחידה. אחרי סבב הקטגוריות הראשון אסור לחזור על שם של קטגוריה של אף אחד.\n• **שליפה מהירה:** כל שחקן בתורו פותח מולו קלף מהחפיסה שלו בקצב מהיר אחד אחרי השני.\n• **דו-קרב בהתאמה:** כשלשני שחקנים נפתח אותו ערך קלף, שניהם חייבים לשלוף מהר מילה מהקטגוריה של האדם השני. **הראשון שעונה נכון** נותן לשני את כל הקלפים שפתח מולו.\n• **מילים שרופות וטעויות:** כל מילה שנאמרה - גם אם לא ניצחה את התור - **שרופה** ואסור להשתמש בה שוב. מי שאומר מילה שרופה או מקטגוריה לא נכונה **לוקח את הקלפים של כולם**.\n• **ניצחון:** המשחק מסתיים ברגע שהשחקן הראשון נפטר מכל הקלפים שלו.',
    gameplayEn:
      "Each player chooses a random category (colors, countries, etc.) and announces it once at the start. After the first round, nobody is allowed to repeat the name of anyone's category.\n\nPlayers take turns rapidly flipping a card face-up in front of themselves one after another. Whenever two players have matching card values, both must quickly shout a word from the other player's category. Whoever says a valid word first gives all of their face-up cards to the other player.\n\nAny word spoken from a category - even if it didn't win the turn - is 'burned' and cannot be used again. If someone says a burned word or a word from the wrong category, they must take everyone's face-up cards.\n\nThe game ends as soon as someone runs out of all their cards.",
  },
  {
    id: 'cheat',
    nogaRecommended: false,
    category: 'strategy',
    isShort: false,
    minPlayers: 2,
    maxPlayers: 6,
    durationHe: '~10–15 דקות',
    durationEn: '~10–15 mins',
    winMode: 'single_winner',
    nameHe: 'צ׳יט',
    nameEn: 'Cheat (BS)',
    shortSummaryHe:
      'משחק של בלופים ואינטואיציה: שמים קלף עם הפנים מטה ומכריזים מה הוא - אבל האם אתם משקרים?',
    shortSummaryEn:
      "A bluffing game: play a card face-down and call its value - just don't get caught lying!",
    playersNoteHe: '2–6 שחקנים',
    playersNoteEn: '2–6 players',
    objectiveHe: 'להיפטר מכל הקלפים.',
    objectiveEn: 'Be the first player to get rid of all your cards.',
    setupHe: 'מחלקים לכל שחקן 8 קלפים ואת שאר הקלפים מניחים בתור קופה.',
    setupEn: 'Deal 8 cards to each player and place the remaining cards as a draw pile.',
    gameplayHe:
      '• **פתיחת סבב:** פותחים קלף ראשון מהקופה למרכז השולחן.\n• **הנחת קלף והכרזה:** כל שחקן בתורו מניח **עם הפנים מטה** קלף בעל ערך גבוה באחד או נמוך באחד מהקלף העליון, ומכריז את ערכו בלי להראות אותו.\n• **אין קלף מתאים?** אפשר **לקחת קלף מהקופה** או להניח קלף אחר ו**לשקר** לגבי הערך שלו.\n• **הכרזת ״צ׳יט״:** אם השחקן הבא בתור חושד בשקר, הוא מכריז **״צ׳יט״** וחושף את הקלף העליון:\n  - **אכן היה שקר:** השקרן לוקח את כל הקלפים בערימה.\n  - **הייתה אמת:** מי שהכריז ״צ׳יט״ לוקח את כל הערימה.\n• **ניצחון:** מנצח מי שנפטר ראשון מכל הקלפים שלו.',
    gameplayEn:
      "Each round starts by flipping a card from the draw pile.\n\nOn your turn, play a card face-down onto the pile that is either one rank higher or one rank lower than the previous card, announcing its value without showing it.\n\nIf you don't have a valid card, you can either draw one from the pile or place a different card face-down and bluff about its value.\n\nIf the next player thinks the previous card was a lie, they shout 'Cheat!' and flip the top card. If it was a lie, the liar takes the entire pile. If it was the truth, the accuser takes the entire pile.\n\nThe first player to empty their hand wins.",
  },
  {
    id: 'slap',
    nogaRecommended: true,
    category: 'memory',
    isShort: false,
    powerCards: [
      { rank: '7', suit: 'black', descHe: 'סופרים הפוך', descEn: 'Count backwards' },
      { rank: '8', suit: 'red', descHe: 'סופרים בלב', descEn: 'Count silently' },
      { rank: 'Q', suit: 'gold', descHe: 'סופרים באנגלית', descEn: 'Count in English' },
    ],
    minPlayers: 2,
    maxPlayers: 6,
    durationHe: '~10–15 דקות',
    durationEn: '~10–15 mins',
    winMode: 'single_winner',
    nameHe: 'סלאפ (או שש)',
    nameEn: 'Slap (Shes)',
    shortSummaryHe:
      'משחק מהירות, ריכוז ותגובות חדות - סופרים יחד ומחכים לרגע שבו המספר תואם לקלף.',
    shortSummaryEn:
      'A fast-paced reflex game - count together and slap the pile whenever the spoken number matches the card!',
    playersNoteHe: '2–6 שחקנים (עדיף 2 חפיסות מעל 4 שחקנים)',
    playersNoteEn: '2–6 players (use 2 decks for more than 4 players)',
    objectiveHe: 'להיפטר מכל הקלפים בחפיסה.',
    objectiveEn: 'Be the first player to get rid of all your cards.',
    setupHe:
      'עדיף לשחק עם שתי חפיסות מעל 4 שחקנים. מחלקים את כל הקלפים שווה בשווה בין כל השחקנים, כל שחקן מחזיק את החפיסה שלו עם הפנים למטה (לא מסתכל).',
    setupEn:
      'Use two decks when playing with more than 4 players. Deal all cards evenly. Players keep their decks face-down without looking.',
    gameplayHe:
      '• **שליפה וספירה:** כל אחד בתורו שולף קלף החוצה למרכז השולחן במהירות ואומר מספר לפי הסדר - מתחילים ב-**1**, עולים עד **13**, וחוזרים שוב ל-1.\n• **הסלאפ!** כשהמספר שנאמר **זהה לערך הקלף**, כולם מניחים מהר יד על הערימה. **האחרון ששם יד** לוקח את כל הערימה.\n• **טעויות:** מי שמתבלבל בספירה, אומר מספר לא נכון או שם יד כשלא צריך - **לוקח את כל הקלפים**. מי שלקח את הערימה מתחיל את הסבב הבא ב-1.\n• **קלפים מיוחדים** (החוק פעיל עד שהקלף מופיע שוב או שמישהו לוקח את הערימה; חוקים יכולים להצטבר יחד):\n  - **7:** סופרים הפוך.\n  - **8:** סופרים בלב (אסור לדבר).\n  - **מלכה (Q):** סופרים באנגלית.',
    gameplayEn:
      "Players quickly flip the top card of their deck outward into the center pile while counting aloud in order (1, 2, 3... up to 13, then back to 1).\n\nWhenever the spoken number matches the card's value, everyone must slap the center pile. The last player to put their hand down takes the entire pile.\n\nAnyone who messes up, says the wrong number, or slaps by mistake also takes the pile. Whoever takes the pile starts the next round at 1.\n\nSpecial Cards:\nWhen one of these cards appears, its rule applies until the same card appears again or someone takes the pile. Multiple rules can stack:\n• 7 - Count backwards\n• 8 - Count silently in your head (no talking)\n• Queen - Count in English",
  },
  {
    id: 'joker-juha',
    nogaRecommended: false,
    category: 'strategy',
    isShort: true,
    minPlayers: 3,
    maxPlayers: 13,
    durationHe: '~5–10 דקות',
    durationEn: '~5–10 mins',
    winMode: 'single_loser',
    nameHe: 'ג׳וקר / ג׳וחה',
    nameEn: 'Joker / Juha',
    shortSummaryHe:
      'נסו להרכיב רביעייה ולהימנע מלהיתקע עם הג׳וקר ברגע שהרביעייה נחשפת.',
    shortSummaryEn:
      'Try to collect four of a kind and pass away the Joker before someone reveals their set!',
    playersNoteHe: '3–13 שחקנים',
    playersNoteEn: '3–13 players',
    objectiveHe:
      'שמישהו ישיג רביעיית קלפים מאותו סוג כשאתה לא מחזיק בג׳וקר (מי שמחזיק בג׳וקר כשרביעייה נחשפת - מפסיד).',
    objectiveEn:
      'Have someone collect four of a kind while you are NOT holding the Joker (whoever holds the Joker loses).',
    setupHe:
      'משאירים בחפיסה רביעיית קלפים לכל שחקן (למשל - 3 שחקנים, 3 רביעיות של אותו קלף), וג׳וקר אחד. מערבבים ומחלקים שווה בשווה ככה שכולם מקבלים ארבעה קלפים חוץ מאחד שמקבל חמישה. כל שחקן מסתכל על הקלפים שלו ומסתיר אותם מהאחרים.',
    setupEn:
      'Keep one four-of-a-kind set per player plus a single Joker (e.g., for 3 players, 3 sets of four + 1 Joker). Shuffle and deal evenly so everyone gets 4 cards except one player who gets 5. Keep your cards hidden.',
    gameplayHe:
      '• **תפקידים בתור:** השחקן עם 5 קלפים הוא **הנותן**, והשחקן משמאלו הוא **המבקש**.\n• **הצעה ואמון:** המבקש מבקש קלף והנותן מניח קלף **עם הפנים מטה**. המבקש יכול **להתנגד עד פעמיים** כדי לקבל הצעה אחרת; את הקלף השלישי הוא **חייב לקחת**, והוא הופך לנותן הבא.\n• **מטרת הג׳וקר:** מי שמחזיק בג׳וקר מנסה להעביר אותו הלאה בלי שירגישו; כל השאר מנסים לאסוף **רביעייה זהה**.\n• **דילוג על תור:** אם הנותן מציע קלף שהשחקן משמאל למבקש צריך, הוא יכול לבקש לדלג על המבקש - בהסכמת המבקש הקלף עובר אליו ומדלגים על תור המבקש.\n• **סיום והפסד:** ברגע ששחקן משלים **רביעייה** וחושף אותה, **מי שמחזיק באותו רגע בג׳וקר מפסיד**.',
    gameplayEn:
      "The player with 5 cards is the Giver; the player to their left is the Asker. The Asker requests a card. The Giver places a card face-down on the table, and the Asker decides whether to trust it. They can refuse up to twice to make the Giver offer another face-down card. The third offered card must be taken, ending the turn as the Asker becomes the new Giver.\n\nWhoever holds the Joker tries to pass it along unnoticed, while everyone else tries to collect four identical ranks.\n\nIf the Giver offers a card that the player to the Asker's left wants, they can ask to skip the Asker. If the Asker agrees, the card goes directly to that player and the Asker's turn is skipped.\n\nWhen a player completes four of a kind, they reveal it. Whoever is holding the Joker at that moment loses!",
  },
  {
    id: 'cabo',
    nogaRecommended: true,
    category: 'memory',
    isShort: true,
    powerCards: [
      { rank: '7–8', suit: 'black', descHe: 'הצץ לעצמך', descEn: 'Peek own' },
      { rank: '9–10', suit: 'black', descHe: 'הצץ לאחר', descEn: 'Peek other' },
      { rank: 'J / Q', suit: 'gold', descHe: 'החלפה עיוורת', descEn: 'Blind swap' },
      { rank: 'K♠♣', suit: 'black', descHe: 'החלפה חכמה', descEn: 'Smart swap' },
      { rank: 'K♥♦', suit: 'red', descHe: 'שווה 1-', descEn: 'Worth -1' },
      { rank: '🃏', suit: 'gold', descHe: 'שווה 0', descEn: 'Worth 0' },
    ],
    minPlayers: 2,
    maxPlayers: 6,
    durationHe: '~5–10 דקות',
    durationEn: '~5–10 mins',
    winMode: 'single_winner',
    nameHe: 'קאבו',
    nameEn: 'Cabo',
    shortSummaryHe:
      'משחק זיכרון ואסטרטגיה: מחליפים קלפים, משתמשים ביכולות מיוחדות ומכריזים ״קאבו״ עם הסכום הכי נמוך.',
    shortSummaryEn:
      "A memory & strategy game: swap cards, use special powers, and call 'Cabo' with the lowest total!",
    playersNoteHe: '2–6 שחקנים',
    playersNoteEn: '2–6 players',
    objectiveHe: 'להיות בעל סכום הקלפים הנמוך ביותר בסוף המשחק.',
    objectiveEn: 'Have the lowest total card value at the end of the round.',
    setupHe:
      'כל אדם מקבל ארבעה קלפים ומסדר אותם הפוכים מולו ככה:\n🃏🃏\n🃏🃏\nומציץ בשני הקלפים התחתונים פעם אחת ויחידה למשחק.',
    setupEn:
      'Each player receives 4 cards laid face-down in a 2×2 grid:\n🃏🃏\n🃏🃏\nPlayers may peek at their bottom two cards ONCE at the very start of the game.',
    gameplayHe:
      '• **בתורך:** מושכים קלף מהקופה (או מערימת הזריקה) ובוחרים:\n  1. **החלפה:** זורקים קלף שלך (**בלי להסתכל עליו!**) ושמים במקומו את הקלף שמשכת.\n  2. **זריקה + יכולת:** אם משכת ישירות מהקופה וזרקת מיד, אפשר להפעיל את היכולת של הקלף:\n• **יכולות וערכי קלפים:**\n  - **1–6:** אין יכולת (שווה לערך הקלף).\n  - **7–8:** הצץ לקלף אחד שלך (פעם אחת).\n  - **9–10:** הצץ לקלף אחד של מישהו אחר (פעם אחת).\n  - **נסיך / מלכה:** החלפה עיוורת בין קלף שלך לקלף של אחר בלי להסתכל (לא חובה).\n  - **מלך שחור:** החלפה חכמה - הצצה בקלף שלך ושל אחר והחלטה אם להחליף (לא חובה).\n  - **מלך אדום:** אין יכולת (שווה **מינוס 1**).\n  - **ג׳וקר:** אין יכולת (שווה **0**).\n• **הדבקה (בכל זמן, גם לא בתורך!):** כשנזרק קלף שזהה לקלף שיש לך, מותר להדביק אותו לערימה בלי למשוך חדש ולהיפטר מקלף. אפשר גם להדביק קלף של שחקן אחר ולהעביר לו במקומו קלף שלך.\n• **הכרזת ״קאבו״:** כשחושבים שיש לך את הסכום הנמוך ביותר, קוראים **״קאבו״** במקום התור. לכל השאר יש עוד תור אחד, חושפים קלפים ו**בעל הסכום הנמוך ביותר מנצח**.',
    gameplayEn:
      "On your turn, draw a card from the deck (or discard pile) and choose:\n1. Swap it with one of your face-down cards (discarding your old card WITHOUT looking at it).\n2. Discard it. If drawn from the deck and discarded immediately, you may trigger its ability:\n• 1–6: No power (worth face value)\n• 7–8: Peek at one of your own cards\n• 9–10: Peek at one of another player's cards\n• Jack / Queen: Blind swap between one of your cards and another player's (optional)\n• Black King: Smart swap - peek at one of your cards and one opponent's, then optionally swap (optional)\n• Red King: No power (worth -1)\n• Joker: No power (worth 0)\n\nMatching / Sticking:\nAnytime a card is discarded (even out of turn), if you have a matching rank you may slap/discard it onto the pile to reduce your card count. You can also discard another player's matching card and give them one of yours.\n\nWhen you think you have the lowest score, call 'Cabo!' instead of taking your turn. Everyone else gets one final turn, then all cards are revealed. Lowest total wins!",
  },
  {
    id: 'tongue',
    nogaRecommended: false,
    category: 'speed',
    isShort: true,
    minPlayers: 3,
    maxPlayers: 7,
    durationHe: '~2 דקות',
    durationEn: '~2 mins',
    winMode: 'single_loser',
    nameHe: 'לשון',
    nameEn: 'Tongue',
    shortSummaryHe:
      'משיגים רביעייה, מוציאים לשון בשקט - ושימו לב לא להיות האחרונים שקולטים!',
    shortSummaryEn:
      "Collect four of a kind, stick out your tongue discreetly, and don't be the last to notice!",
    playersNoteHe: '3–7 שחקנים',
    playersNoteEn: '3–7 players',
    objectiveHe: 'להשיג רביעייה ולא להיות האחרון שמוציא לשון.',
    objectiveEn: 'Avoid being the last player to stick out their tongue.',
    setupHe:
      'מחלקים ארבעה קלפים לכל משתתף ומחליטים מי מתחיל, לידו שמים את הקופה שנשארה. כל שחקן מחזיק את הקלפים כך שרק הוא יוכל לראות אותם.',
    setupEn:
      'Deal 4 cards to each player and place the remaining deck next to the starting player. Keep cards hidden.',
    gameplayHe:
      '• **העברה מהירה:** השחקן המתחיל שולף מהקופה, מחליף עם קלף שלו או מעביר הלאה **עם הפנים מטה** וממשיך לשלוף. כולם מעבירים קלפים במקביל ובקצב מהיר.\n• **השגת רביעייה:** הראשון שמשיג רביעייה מאותו סימן (או 2–3 קלפים עם ג׳וקר/שני ג׳וקרים) **מוציא לשון בשקט** וממשיך להעביר קלפים כרגיל.\n• **תגובת שרשרת:** כל שחקן שקולט שמישהו הוציא לשון, **מוציא לשון מיד גם הוא**.\n• **הפסד:** **האחרון שהוציא לשון מפסיד**.\n• **סיום סבב:** השחקן האחרון ששם לב מפסיד את הסבב ומקבל אות מהמילה "לשון" (לפי הסדר: ל\', ש\', ו\', ן\').\n• **סיום משחק:** מי שצובר את כל האותיות מפסיד.',
    gameplayEn:
      "The starting player draws from the deck and quickly swaps a card or passes one face-down to the left. Everyone continuously passes cards around.\n\nThe first player to get four of a kind (Jokers act as wilds) discreetly sticks out their tongue while continuing to pass cards.\n\nEveryone else must watch closely - as soon as you notice someone's tongue out, stick yours out too!\n\nThe last player to stick out their tongue loses.\n\n• **End of round:** The last player to notice loses the round and gets a letter from the word \"לשון\" / \"TONGUE\" (in order: ל, ש, ו, ן).\n• **End of game:** The first player to collect all the letters loses.",
  },
  {
    id: 'durak',
    nogaRecommended: false,
    category: 'strategy',
    isShort: false,
    minPlayers: 2,
    maxPlayers: 6,
    durationHe: '~10–15 דקות',
    durationEn: '~10–15 mins',
    winMode: 'single_loser',
    nameHe: 'דוראק',
    nameEn: 'Durak',
    shortSummaryHe:
      'המשחק הרוסי הקלאסי של התקפה והגנה - העיקר לא להישאר האחרון עם קלפים ביד.',
    shortSummaryEn:
      "The classic attack-and-defense card game - don't be the last player stuck with cards!",
    playersNoteHe: '2–6 שחקנים',
    playersNoteEn: '2–6 players',
    objectiveHe: 'לא להישאר אחרון עם קלפים.',
    objectiveEn: "Avoid being the last player left with cards (the 'Durak').",
    setupHe:
      'עד ארבעה שחקנים משתמשים רק בקלפים בעלי הערך 6 ומעלה (בלי ג׳וקרים); לכל שחקן נוסף מוסיפים רביעייה. מחלקים שישה קלפים לכל שחקן ופותחים קלף במרכז השולחן חצי מתחת לקופה שהוא הקלף החזק (הטראמפ). אס הכי גבוה.',
    setupEn:
      'For up to 4 players, use only ranks 6 and above (no Jokers); add a set of four for each extra player. Deal 6 cards each and place one card face-up sideways under the deck to set the trump suit. Ace is high.',
    gameplayHe:
      '• **התקפה והגנה:** בכל תור יש **תוקף** ומשמאלו **מגן**. התוקף פותח בקלף, והמגן חייב להביס אותו עם קלף **גבוה יותר מאותו סימן** או עם קלף מהסימן החזק (**טראמפ**).\n• **הוספת התקפות:** ברגע שהמגן הגיב, **כל השחקנים** יכולים לזרוק עליו קלפי תקיפה נוספים - רק בערכים שכבר נמצאים על השולחן, ועד **6 תקיפות** בסך הכול.\n• **הצלחה או איסוף:**\n  - **המגן הדף הכול:** הקלפים על השולחן **נשרפים** והמגן הופך לתוקף הבא.\n  - **המגן מוותר ואוסף:** לוקח את כל הקלפים שעל השולחן לידו, ו**מדלגים על תורו כתוקף**.\n• **השלמת קלפים:** בסוף כל תור משלימים ל-6 קלפים מהקופה בסדר: **מגן ← תוקף ← שאר השחקנים**.\n• **הפסד:** כשהקופה נגמרת ממשיכים עד שנשאר רק שחקן אחד עם קלפים - הוא ה**״דוראק״** ומפסיד.',
    gameplayEn:
      "Each round has an Attacker and a Defender to their left. The Attacker leads with a card; the Defender must beat it with a higher card of the same suit or a trump card.\n\nOnce defended, any player can throw in additional attacking cards matching any rank currently on the table (up to 6 attacks total).\n\nIf the Defender beats everything, the cards are discarded and the Defender becomes the next Attacker. At any point, the Defender may choose to pick up all cards on the table and skip their attacking turn.\n\nAt the end of each turn, players refill up to 6 cards in order: Defender, Attacker, then others. Once the deck runs out, play continues until one player remains holding cards - the 'Durak' (loser).",
  },
  {
    id: 'betting',
    nogaRecommended: true,
    category: 'strategy',
    isShort: false,
    scorekeeperType: 'betting',
    minPlayers: 3,
    maxPlayers: 7,
    durationHe: '~30 דקות',
    durationEn: '~30 mins',
    winMode: 'single_winner',
    nameHe: 'הימורים',
    nameEn: 'Betting (Oh Hell)',
    shortSummaryHe:
      'משחק אסטרטגיה ודיוק: מהמרים מראש בדיוק כמה סיבובים תנצחו - ואסור לטעות.',
    shortSummaryEn:
      "A trick-taking strategy game: bid the exact number of tricks you'll win each round!",
    playersNoteHe: '3–7 שחקנים',
    playersNoteEn: '3–7 players',
    objectiveHe: 'להמר נכון על כמות הניצחונות.',
    objectiveEn:
      "Score the most points by accurately predicting how many tricks you'll win.",
    setupHe:
      'משתמשים בכל הקלפים חוץ מג׳וקרים. בכל תור הדילר מתחלף עם כיוון השעון, והוא מחלק כמות קלפים שונה בכל סבב: מתחילים מ-2 קלפים לכל שחקן, עולים עד 7, ואז יורדים חזרה עד 1. אס הכי גבוה.',
    setupEn:
      'Use a standard 52-card deck (no Jokers). The dealer rotates clockwise each round, dealing 2 cards, increasing up to 7, then back down to 1 for the final round. Ace is high.',
    gameplayHe:
      '• **קביעת סימן חזק (טראמפ):** אחרי החלוקה, הדילר פותח קלף אחד מהקופה למרכז - הסימן שלו הוא **הסימן החזק** של הסבב.\n• **שלב ההימורים:** החל מהדילר עם כיוון השעון, כל אחד מהמר בכמה לקיחות יזכה. **חוק ברזל:** אסור שסכום ההימורים יהיה שווה למספר הקלפים שחולקו (חייב להיות ניגוד אינטרסים).\n• **מהלך הלקיחות:** הדילר פותח בקלף וכולם **חייבים לשים מאותו הסימן** אם יש להם. אם אין - אפשר לשים **סימן חזק** (מנצח) או סימן אחר (מפסיד). בעל הקלף החזק ביותר לוקח את הסיבוב.\n• **ניקוד בסוף הסבב:**\n  - **הימור מדויק:** 0 → **10** | 1 → **12** | 2 → **14** | 3 → **16** (נוסחה: **x = 2y + 10**).\n  - **טעות בהימור:** יורדות **2- נקודות**.\n• **סבב אחרון (קלף יחיד):** אף אחד לא מסתכל על הקלף של עצמו - כולם "מדביקים" את הקלף שלהם על המצח ומהמרים לפי הקלפים של השחקנים האחרים.',
    gameplayEn:
      'After dealing, the dealer flips one card from the deck to set the trump suit for the round.\n\nStarting with the dealer clockwise, everyone bids how many tricks they will win. The total sum of bids may NOT equal the number of cards dealt in that round.\n\nThe dealer leads a card, and everyone must follow suit if possible. If unable, they may play a trump card (beats regular suits) or discard another suit.\n\nAt the end of the round, players who hit their exact bid score points:\n0 → 10 | 1 → 12 | 2 → 14 | 3 → 16 (formula: x = 2y + 10).\nPlayers who miss their bid lose 2 points.\n\n• **Final round (1 card):** Nobody looks at their own card - everyone holds their card up to their forehead and bids based on everyone else\'s cards.',
  },
  {
    id: 'yaniv',
    nogaRecommended: false,
    category: 'strategy',
    isShort: false,
    scorekeeperType: 'yaniv',
    minPlayers: 2,
    maxPlayers: 8,
    durationHe: '~15 דקות',
    durationEn: '~15 mins',
    winMode: 'single_winner',
    nameHe: 'יניב',
    nameEn: 'Yaniv',
    shortSummaryHe:
      'נפטרים מקלפים גבוהים, מרכיבים סדרות ומכריזים ״יניב״ כשמגיעים ל-7 ומטה.',
    shortSummaryEn:
      "Drop high cards, build sets or runs, and call 'Yaniv' once your hand totals 7 or less!",
    playersNoteHe: '2–8 שחקנים (מעל 4 להוסיף חפיסה)',
    playersNoteEn: '2–8 players (add a second deck for more than 4)',
    objectiveHe:
      'להיות בעל סכום הקלפים הנמוך ביותר בהכרזת ״יניב״ (האחרון שמגיע ל-100 נקודות מנצח).',
    objectiveEn:
      "Have the lowest hand total when calling 'Yaniv' (last player to reach 100 points wins).",
    setupHe:
      'מחלקים לכל שחקן 5 קלפים, פותחים קלף במרכז השולחן ושאר הקלפים בקופה (כולל ג׳וקרים). אס שווה 1.',
    setupEn:
      'Deal 5 cards to each player, flip one card face-up in the center, and leave the rest as a draw pile (with Jokers). Ace = 1.',
    gameplayHe:
      '• **בתורך (לפי הסדר):**\n  1. **זריקה:** קלף בודד, זוג/שלישייה מאותו ערך, או סדרה עולה מאותו צבע (3+ קלפים).\n  2. **לקיחה:** קלף אחד מהקופה או מהערימה (אם נזרקו כמה קלפים, מותר לקחת רק קצה של סדרה או קלף אחד מזוג).\n  3. **הדבקה (בונוס):** אם משכת מהקופה קלף שתואם למה שהורדת הרגע, אפשר להדביק אותו לפני שהבא בתור שיחק.\n• **הכרזת ״יניב״:** כשסכום הקלפים ביד הוא **7 ומטה**, מכריזים **״יניב״** בתחילת התור וחושפים קלפים:\n  - **הכי נמוך באמת:** מקבל **0 נקודות**, ושאר השחקנים סופרים את היד שלהם (נסיך/מלכה/מלך = **10**).\n  - **״אסף״:** אם למישהו יש סכום נמוך יותר או שווה - הוא מכריז **״אסף״**, מנצח את הסבב, והמכריז סופג את סכום היד + **30 נקודות עונש**.\n• **ניצחון:** האחרון שמגיע ל-**100 נקודות** מנצח את המשחק.',
    gameplayEn:
      "On each turn, do the following in order:\n1. Discard: Play a single card, a pair/set of the same rank, or a same-suit run of 3+ cards.\n2. Draw: Take one card from the deck or the discard pile (if multiple cards were discarded, you may only take one end of a run or one from a set).\n3. Bonus Stick: If you draw a card matching what you just discarded, you may immediately stick it onto the pile before the next player goes.\n\nWhen your hand totals 7 or less, you may call 'Yaniv!' on your turn and everyone reveals their cards.\n\nIf you strictly have the lowest sum, you score 0 points and everyone else adds their hand value (face cards = 10). If someone ties or beats your total, they call 'Assaf!' - they win the round and you take your hand value + a 30-point penalty.\n\nThe last player to hit 100 points wins the game.",
  },
  {
    id: 'speedy',
    nogaRecommended: false,
    category: 'speed',
    isShort: true,
    minPlayers: 2,
    maxPlayers: 2,
    durationHe: "~5–10 דק'",
    durationEn: '~5–10 mins',
    winMode: 'single_winner',
    nameHe: 'ספידי',
    nameEn: 'Speedy (Speed)',
    shortSummaryHe:
      'דו-קרב מהירות בלי תורות: שניהם משחקים במקביל ומנסים להיפטר מכל הקלפים לפני היריב.',
    shortSummaryEn:
      'A no-turns 2-player reflex duel: play simultaneously and empty your hand and personal stack first!',
    playersNoteHe: '2 שחקנים',
    playersNoteEn: '2 players',
    objectiveHe: 'להיפטר מכל הקלפים שביד ובקופה האישית לפני היריב.',
    objectiveEn:
      'Be the first player to get rid of all cards in your hand and personal draw pile.',
    setupHe:
      'חפיסה שלמה ללא ג׳וקרים. מחלקים 20 קלפים לכל שחקן (15 לקופה אישית סגורה + 5 קלפים ליד). במרכז השולחן מניחים 2 קלפים פתוחים זה לצד זה, ולצידם 2 ערימות צדדיות של 5 קלפים סגורים כל אחת.',
    setupEn:
      'Use a standard 52-card deck (no Jokers). Deal 20 cards to each player (15 face-down as a personal draw pile + 5 in hand). Place 2 cards face-up side by side in the center, flanked by 2 side piles of 5 face-down cards each.',
    gameplayHe:
      '• **אין תורות - משחקים במקביל!** בכל רגע מותר להניח קלף מהיד על אחד משני הקלפים במרכז אם הוא **גבוה או נמוך ב-1** מהקלף שעליו (כולל **A על K** או **K על A**).\n• **השלמת יד:** לאחר כל הנחה משלימים מיד ל-**5 קלפים** ביד מהקופה האישית.\n• **נתקעתם?** אם שני השחקנים נתקעים, הופכים במקביל קלף חדש משתי הערימות הצדדיות אל המרכז וממשיכים.\n• **ניצחון:** הראשון שנפטר מכל הקלפים שביד ובקופה האישית מנצח.',
    gameplayEn:
      '• **No turns - both players play simultaneously!** At any time, place a card from your hand onto either center pile if it is **1 rank higher or lower** than the top card (wrapping around: **A on K** or **K on A**).\n• **Refill hand:** Immediately draw back up to **5 cards** from your personal draw pile after playing.\n• **Stuck?** If neither player can play, both simultaneously flip a new card from the two side piles onto the center piles and keep going.\n• **Winning:** The first player to empty both their hand and personal draw pile wins.',
  },
  {
    id: 'president',
    nogaRecommended: false,
    category: 'strategy',
    isShort: false,
    minPlayers: 3,
    maxPlayers: 8,
    durationHe: "~15 דק'",
    durationEn: '~15 mins',
    winMode: 'single_winner',
    nameHe: 'פרזידנט / מלך-עבד',
    nameEn: 'President',
    shortSummaryHe:
      'משחק טיפוס וסטטוס: נפטרים מהקלפים הכי מהר כדי להפוך למלך ולקבל קלפים חזקים בסיבוב הבא.',
    shortSummaryEn:
      'A climbing card game: empty your hand first to become President and claim the strongest cards next round!',
    playersNoteHe: '3–8 שחקנים',
    playersNoteEn: '3–8 players',
    objectiveHe:
      'להיפטר מכל הקלפים ביד הכי מהר כדי להפוך ל"מלך" (פרזידנט) בסיבוב הבא.',
    objectiveEn:
      'Empty your hand as fast as possible to become the President for the next round.',
    setupHe:
      'חפיסה שלמה ללא ג׳וקרים. מחלקים את כל החפיסה שווה בשווה בין כל השחקנים.',
    setupEn:
      'Use a standard 52-card deck (no Jokers). Deal the entire deck evenly among all players.',
    gameplayHe:
      '• **פתיחה:** השחקן עם **תלתן 3 (♣3)** מתחיל.\n• **הנחת קלפים:** בתורו, שחקן יכול להניח קלף בודד, זוג, שלישייה או רביעייה - שחייבים להיות **גבוהים יותר** ובאותה כמות כמו מה שעל השולחן.\n• **סדר הכוח:** **3** הכי נמוך, ואחריו 4 עד A, והקלף החזק ביותר הוא **2** שמנקה את הערימה.\n• **עובר / ניקוי שולחן:** אם אין מה לשים, אומרים **"עובר"**. כולם עוברים? השחקן האחרון שהניח קלף מנקה את השולחן ומתחיל סיבוב חדש.\n• **סיום סיבוב:** הראשון שסיים הוא ה**"מלך"**, והאחרון הוא ה**"עבד"**. בתחילת הסיבוב הבא, העבד חייב לתת למלך את **שני הקלפים הכי חזקים שלו** ולקבל מהמלך בתמורה שני קלפים לבחירתו.',
    gameplayEn:
      '• **Start:** The player holding the **3 of Clubs (♣3)** leads.\n• **Playing sets:** On your turn, play a single card, pair, triple, or four-of-a-kind that is **strictly higher** and matches the exact number of cards currently on the table.\n• **Card ranking:** **3** is lowest, ascending 4 through Ace, and **2** is the highest card (clears the pile immediately).\n• **Pass & clear:** If you cannot or choose not to beat the pile, say **"Pass"**. When everyone passes, the last player who played clears the pile and leads a new trick.\n• **End of round:** First player out becomes **President (King)** and last becomes **Scum (Slave)**. Next round, the Scum must hand their **2 strongest cards** to the President in exchange for any 2 cards of the President\'s choice.',
  },
];

export const DEFAULT_PLAYERS = ['רוי', 'נגה'];
