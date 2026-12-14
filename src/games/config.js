export const START_POINTS = 10000;
export const BET_VALUES = [10, 20, 50, 100, 500];
export const MAX_AUTO_ROUNDS = 20;

export const CATEGORIES = [
  { id: 'hot', label: 'সেরা', icon: '🔥' },
  { id: 'slot', label: 'স্লট', icon: '🎰' },
  { id: 'mini', label: 'মিনি গেমস', icon: '💠' },
  { id: 'card', label: 'তাস', icon: '🃏' },
  { id: 'fish', label: 'মাছ ধরা', icon: '🦈' }
];

export const GAME_LIST = [
  { id: 'gems', title: 'রত্ন ভাণ্ডার', cat: 'slot', theme: '#065F46', accent: '#34D399', desc: '৩×৩ গ্রিডে মূল্যবান রত্ন মিলিয়ে জয় অর্জন করুন।', rules: ['৩টি একই রত্ন মিললে গুণক: 🔴 ২×, 🔵 ৩×, 🟢 ৫×, ⚪ ১০×, 👑 ২৫×।'] },
  { id: 'flight', title: 'আকাশ যাত্রা', cat: 'mini', theme: '#064E3B', accent: '#38BDF8', desc: 'রকেট উড়ার সাথে গুণক বাড়ে, ক্র্যাশের আগে তুলে নিন!', rules: ['গুণক ১.০০× থেকে বাড়তে থাকে। যেকোনো সময় ক্লিক করে জয় তুলে নিন। ক্র্যাশ হলে বাজি হারাবেন।'] },
  { id: 'wheel', title: 'ভাগ্য চাকা', cat: 'hot', theme: '#14532D', accent: '#FACC15', desc: 'সোনার চাকা ঘুরান এবং বিশাল গুণক জিতুন।', rules: ['চাকা ঘুরে ০×, ০.৫×, ১×, ২×, ৩×, ৬× এ থামতে পারে।'] },
  { id: 'cards', title: 'তাসের ঝড়', cat: 'card', theme: '#0B6B3A', accent: '#FACC15', desc: '৫×৪ গ্রিডে তাসের ভাঙন ও গুণক।', rules: ['বাম থেকে পরপর ৩, ৪ বা ৫ রিলে একই সিম্বল এলে জয়। ৩ তারায় ১০ ফ্রি স্পিন।'] },
  { id: 'fishing', title: 'মাছ শিকার', cat: 'fish', theme: '#022B3A', accent: '#22D3EE', desc: 'গভীর সমুদ্রে সোনার কামান দিয়ে মাছ ধরুন।', rules: ['কমলা ২×, নীল ৫×, কচ্ছপ ১০×, সোনালি হাঙর ৩০×।'] }
];

export const LUCKY7_WEIGHTS = [
  { id: '7', label: '৭', weight: 2, mult: 150, color: '#EF4444' },
  { id: 'BAR', label: 'BAR', weight: 3, mult: 60, color: '#F59E0B' },
  { id: 'BELL', label: '🔔', weight: 4, mult: 30, color: '#FACC15' },
  { id: 'CHERRY', label: '🍒', weight: 5, mult: 14, color: '#EC4899' },
  { id: 'LEMON', label: '🍋', weight: 6, mult: 5, color: '#84CC16' }
];