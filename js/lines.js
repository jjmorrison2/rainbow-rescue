/* Every spoken line. Slots: {name} = the baby's name (or "Baby Jaguar"), {Baby}/{baby} = the name or
   "The/the baby jaguar", {animal}, {place}, {n}, {color}, {wrong}, {num}, {food}.
   Rule: 12 words or fewer, one instruction per line, warm and simple, never negative. */
export const LINES = {
  /* title + map */
  hi: "Hi! I'm Princess Rainbow, and this is Magical, my alicorn.",
  hi_where: 'Where should we fly today?',
  map_next: '{Baby} needs our help! Tap the bouncing island.',
  map_safe: '{name} is safe at the castle!',
  map_all: 'Everyone is safe! Tap the castle to visit your friends.',
  map_locked: "Someone is hiding in the clouds! Let's help {baby} first.",
  map_unlock: 'Look! A cloud floated away. {Baby} needs our help!',
  map_again: "Let's visit {name} again!",

  /* flying */
  fly_go: "Let's fly to {place}!",
  fly_how: 'Touch the screen, and Magical will follow your finger.',
  fly_catch: 'Fly right onto the stars to catch {n}!',
  fly_idle: 'Put your finger on the screen, and fly onto a star!',
  fly_bump: 'Boing! A bouncy cloud!',
  fly_done: '{n} stars! We made it to {place}!',

  /* comfort, hop on, celebrate */
  pet_ask: '{Baby} is scared. Tap {baby} to give gentle pets.',
  pet_hint: 'Tap {baby} to give gentle pets.',
  pet_1: 'Aww. That feels nice.',
  pet_2: 'Look! {Baby} is smiling!',
  pet_3: '{Baby} feels safe now. Hop on!',
  yay: 'Hooray! You rescued {baby}!',
  yay_name: "Let's give the baby {animal} a name!",
  yay_home: "Let's take {name} home to the castle.",

  /* naming */
  name_ask: 'What should we name the baby {animal}?',
  name_need: 'The baby {animal} needs a name!',
  name_keys: 'Tap the letters to spell a name.',
  name_hi: 'Hi, {name}! Welcome to the castle!',
  name_skip: 'Hi, {name}! Welcome to the castle!',

  /* castle */
  castle_empty: "This is Princess Rainbow's castle. No animals live here yet.",
  castle_go: "Let's go rescue {baby}!",
  castle_new: 'Welcome home! {name} lives in the castle now.',
  castle_back: 'Welcome back to the castle!',
  castle_acts: 'You can eat, pet, play, or nap.',
  castle_friends: 'Tap a friend to say hello.',
  castle_hello: 'Hi, {name}!',
  castle_mystery: "Who will we rescue next? It's a surprise!",
  eat: 'Yum, yum! {name} loves {food}!',
  eat_fact_flamingo: 'Shrimp make flamingos pink!',
  pet: '{name} loves you!',
  play: 'Pounce! {name} loves to play!',
  play_seal: 'Look! {name} can balance the ball!',
  play_hop: 'Boing! {name} loves to play!',
  nap: 'Shh. {name} is taking a nap. Sweet dreams!',
  wake: 'Good morning, {name}!',
  party_btn: "Let's have a party!",

  /* party */
  party_start: "Everyone is home! Let's have a castle party!",
  party_tap: 'Tap your friends to make them dance!',
  party_sticker: 'You earned the party sticker! Hooray!',

  /* praise */
  praise_1: 'Great job!', praise_2: 'Wow!', praise_3: 'Yay!', praise_4: 'You did it!', praise_5: 'Super!', praise_6: 'Amazing!',

  /* level 1: jaguar */
  jag_oh: 'Oh no! {Baby} is stuck way up in the tree!',
  jag_why: "Branches are in the way, so Magical can't fly up.",
  jag_tap: "Tap the glowing branch, and Magical's horn will move it!",
  jag_hint: 'Tap the glowing branch to move it!',
  jag_miss: 'Tap the glowing branch!',
  jag_p1: 'Swoosh! Great job!',
  jag_p2: "Wow! Magical's horn is so strong!",
  jag_p3: 'Amazing! Just one more branch!',
  jag_p4: 'You did it! All the branches are gone!',
  jag_found: 'You found {baby}!',

  /* level 2: flamingo */
  fla_oh: '{Baby} is lost and too scared to come out.',
  fla_tap: '{Baby} is hiding in the reeds. Tap the reeds to peek!',
  fla_hint: 'Tap the reeds to peek!',
  fla_frog: 'Ribbit! Just a frog. Keep looking!',
  fla_butterfly: 'Flutter! Just a butterfly. Keep looking!',
  fla_duck: 'Peep peep! Just a duckling. Keep looking!',
  fla_turtle: 'Hello, little turtle! Keep looking!',
  fla_found: 'Peekaboo! You found {baby}!',

  /* level 3: panda */
  pan_oh: '{Baby} is hungry, but the bamboo is gone!',
  pan_tap: 'Tap a sprout to make it grow.',
  pan_hint: 'Tap the glowing sprout!',
  n1: 'One!', n2: 'Two!', n3: 'Three!', n4: 'Four!', n5: 'Five!', n6: 'Six!', n7: 'Seven!', n8: 'Eight!', n9: 'Nine!', n10: 'Ten!',
  pan_five: 'Five! Yum, lots of bamboo!',
  pan_munch: 'Munch, munch, munch!',

  /* level 4: giraffe */
  gir_oh: 'The watering hole dried up! {Baby} is thirsty.',
  gir_tap: 'The watering hole is empty! Tap the clouds to make rain.',
  gir_hint: 'Tap a gray cloud to make rain!',
  gir_splash: 'Splish splash!',
  gir_more: 'More rain!',
  gir_full: 'The pond is full! Drink up, {name}!',

  /* level 5: peacock */
  pea_oh: "Oh no! {Baby}'s tail lost its colors.",
  pea_tap: 'Tap the glowing feather to paint it!',
  pea_hint: 'Tap the glowing feather!',
  red: 'Red!', orange: 'Orange!', yellow: 'Yellow!', green: 'Green!', blue: 'Blue!', purple: 'Purple!',
  pea_done: 'Wow! A beautiful rainbow tail!',

  /* level 6: cheetah */
  che_oh: 'Ouch! {Baby} has a thorn in its paw.',
  che_why: "It can't walk to Magical. Let's help!",
  che_paw: 'Tap the sore paw.',
  che_thorn: 'Tap the thorn to take it out.',
  che_out: 'Out it comes! Gently does it.',
  che_pick: 'Pick a bandage!',
  che_stars: 'Stars!', che_hearts: 'Hearts!', che_rainbow: 'Rainbow!',
  che_put: 'Tap the paw to put it on.',
  che_better: 'All better!',
  che_hint_paw: 'Tap the sore paw!',
  che_hint_thorn: 'Tap the thorn!',
  che_hint_pick: 'Tap a bandage to pick it!',

  /* level 7: tiger */
  tig_oh: '{Baby} is lost in the tall grass. Follow the paw prints!',
  tig_why: "The fog is too thick, so Magical can't see.",
  tig_hint: 'Tap the glowing paw print!',
  tig_step_1: 'This way!', tig_step_2: 'Keep going!', tig_step_3: 'More paw prints!', tig_step_4: 'Almost there!',
  tig_bfly: 'Hello, butterfly!',
  tig_found: 'There you are, {name}!',

  /* level 8: seal */
  seal_oh: '{Baby} floated away on a tiny piece of ice!',
  seal_why: "It's scared of flying. Let's make an ice path!",
  seal_tap: 'Tap the ice to build a path.',
  seal_hint: 'Tap the glowing ice!',
  seal_scoot: 'Scoot, scoot, scoot!',
  seal_home: '{Baby} made it to the shore!',

  /* level 9: leopard */
  leo_oh: '{Baby} is stuck on the ledge!',
  leo_why: "It's too scared to jump. Let's build a rainbow bridge!",
  leo_ask: 'Tap {color}!',
  leo_wrong: "That's {wrong}! Find {color}.",
  leo_hint: 'Find the {color} stone!',
  leo_done: 'A rainbow bridge! Come on across!',

  /* level 10: wolf */
  wolf_oh: "{Baby} is lost in the dark!",
  wolf_why: "Magical can't see where to fly. Let's light the stars!",
  wolf_find: 'Find number {num}!',
  wolf_wrong: "That's {wrong}. Find {num}!",
  wolf_done: 'The stars light the way!',
  wolf_howl: 'Awoo! {Baby} says hello!',
};

/* Keys that have a recorded or pre-generated file in /audio/<key>.mp3 (SPEC §11).
   Add a key here after dropping its file into /audio. Lines that use a typed name always use the voice. */
export const RECORDED = [];

/* The big ABC keyboard on the naming screen says each letter's sound and a word. */
export const LETTER_SOUNDS = {
  A: 'ah, like apple', B: 'buh, like ball', C: 'kuh, like cat', D: 'duh, like dog', E: 'eh, like egg',
  F: 'fff, like fish', G: 'guh, like goat', H: 'huh, like hat', I: 'ih, like igloo', J: 'juh, like jam',
  K: 'kuh, like kite', L: 'lll, like lion', M: 'mmm, like moon', N: 'nnn, like nest', O: 'aw, like octopus',
  P: 'puh, like pig', Q: 'kwuh, like queen', R: 'rrr, like rainbow', S: 'sss, like sun', T: 'tuh, like turtle',
  U: 'uh, like umbrella', V: 'vvv, like van', W: 'wuh, like wing', X: 'ks, like fox', Y: 'yuh, like yo-yo', Z: 'zzz, like zebra',
};
