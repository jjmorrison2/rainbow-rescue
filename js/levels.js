/* LEVELS: one row per baby. Tune the flight knobs by playtesting (SPEC §5).
   pos = island centre on the map (left%, top%). hab = island colour.
   stars/speed/catchF/bumpers = flight difficulty (speed in screen widths per second).
   sky/hills/extras = flight scenery. food = castle food. */
export const LEVELS = [
  { id: 'jaguar', animal: 'jaguar', place: 'the jungle', pos: [50, 73], hab: '#3f9a57',
    stars: 8, speed: .22, catchF: .25, bumpers: 0, food: 'bowl', sound: 'meow',
    sky: ['#8fd3ff', '#d6f1ff', '#ffe6f2'], hills: ['#78c97f', '#4fae5f'], extras: [] },
  { id: 'flamingo', animal: 'flamingo', place: 'the pink lagoon', pos: [82, 59], hab: '#ff9fc4',
    stars: 8, speed: .23, catchF: .25, bumpers: 0, food: 'shrimp', sound: 'honk',
    sky: ['#ffb8d9', '#ffe0ef', '#fff3e0'], hills: ['#ff9fc4', '#f77fb0'], extras: [] },
  { id: 'panda', animal: 'panda', place: 'the bamboo forest', pos: [50, 59], hab: '#7cc96a',
    stars: 8, speed: .24, catchF: .24, bumpers: 0, food: 'bamboo', sound: 'squeak',
    sky: ['#a6e3c4', '#dff7e8', '#f4ffe9'], hills: ['#8ed46e', '#5fb04a'], extras: [] },
  { id: 'giraffe', animal: 'giraffe', place: 'the savanna', pos: [18, 59], hab: '#e9c46a',
    stars: 9, speed: .25, catchF: .23, bumpers: 0, food: 'leaves', sound: 'hum',
    sky: ['#9fd8ff', '#fff1c9', '#ffe1a8'], hills: ['#e9c46a', '#d4a84a'], extras: [] },
  { id: 'peacock', animal: 'peacock', place: 'the flower garden', pos: [18, 44.5], hab: '#c39bf0',
    stars: 9, speed: .26, catchF: .23, bumpers: 1, food: 'berries', sound: 'chirp',
    sky: ['#c9b6ff', '#efe6ff', '#ffe6f6'], hills: ['#a8d98a', '#86c46c'], extras: ['petals'] },
  { id: 'cheetah', animal: 'cheetah', place: 'the grassland', pos: [50, 44.5], hab: '#c5d46a',
    stars: 9, speed: .27, catchF: .22, bumpers: 1, food: 'bowl', sound: 'chirpPurr',
    sky: ['#8fd3ff', '#e4f6ff', '#fbf6d0'], hills: ['#c5d46a', '#a5b84a'], extras: [] },
  { id: 'tiger', animal: 'tiger', place: 'the misty forest', pos: [82, 44.5], hab: '#4fa79a',
    stars: 10, speed: .28, catchF: .22, bumpers: 1, food: 'bowl', sound: 'roar',
    sky: ['#9cc9c4', '#d4ebe8', '#eef7f4'], hills: ['#5aa58f', '#3f8a76'], extras: ['mist'] },
  { id: 'seal', animal: 'seal', place: 'the icy ocean', pos: [82, 30], hab: '#e4f4ff',
    stars: 10, speed: .29, catchF: .21, bumpers: 2, food: 'fish', sound: 'arf',
    sky: ['#9fd0f0', '#dff1ff', '#f6fbff'], hills: ['#ffffff', '#d6ecfa'], extras: ['snow'] },
  { id: 'leopard', animal: 'leopard', place: 'the rocky mountain', pos: [50, 30], hab: '#c9a27e',
    stars: 10, speed: .30, catchF: .21, bumpers: 2, food: 'bowl', sound: 'mew',
    sky: ['#ff9a8b', '#ffc48a', '#ffe3a3'], hills: ['#b98c6e', '#93694f'], extras: ['sunset'] },
  { id: 'wolf', animal: 'wolf', place: 'the snowy forest', pos: [18, 30], hab: '#4a6aa8',
    stars: 10, speed: .30, catchF: .20, bumpers: 2, food: 'bowl', sound: 'howl',
    sky: ['#141b45', '#24336e', '#3a4f8f'], hills: ['#e8f1ff', '#c4d6f2'], extras: ['snow', 'fireflies', 'aurora'] },
];
LEVELS.forEach((l, i) => { l.n = i + 1; });
export const byId = Object.fromEntries(LEVELS.map(l => [l.id, l]));
export const CASTLE_POS = [50, 15];
export const FOOD_WORD = { bowl: 'dinner', shrimp: 'shrimp', bamboo: 'bamboo', leaves: 'leaves', berries: 'berries', fish: 'fish' };
