export const DEMO_NOTICE = "ফ্রি ডেমো, আসল টাকার খেলা নয়";
export const FULL_DEMO_NOTICE = "ফ্রি ডেমো, আসল টাকার খেলা নয় · কোনো টাকা, বাজি, পেমেন্ট বা নগদ পুরস্কার নেই";
export const INITIAL_XP = 0;
export const XP_PER_100_SCORE = 1;
export const MAX_XP_PER_ROUND = 50;

export const THEME = {
  backgroundStart: "#120A2A",
  backgroundEnd: "#1F1147",
  card: "#2A1A5E",
  gold: "#FFC940",
  green: "#22C55E",
  red: "#EF4444",
  blue: "#38BDF8",
  text: "#FFFFFF",
  border: "rgba(255,201,64,.42)",
};

export const GAME_CONFIG = [
  { id:"cards", title:"তাসের ঝড়", subtitle:"কার্ড ম্যাচ চ্যালেঞ্জ", category:"কার্ড", description:"একই চিহ্নের কার্ড জোড়া খুঁজে বোর্ড পরিষ্কার করো।", controls:"কার্ডে ট্যাপ করো", duration:"১–৩ মিনিট", art:"/public/games/cards.svg", color:"#8B5CF6" },
  { id:"flight", title:"আকাশ যাত্রা", subtitle:"ফ্লাইট টাইম ট্রায়াল", category:"ফ্লাইট", description:"বিমান চালিয়ে আকাশের রিং ও চেকপয়েন্ট সংগ্রহ করো, বাধা এড়িয়ে চলো।", controls:"আঙুল টেনে বিমান চালাও", duration:"৪৫ সেকেন্ড", art:"/public/games/flight.svg", color:"#38BDF8" },
  { id:"gems", title:"রত্ন ভাণ্ডার", subtitle:"জেম ম্যাচ ৩", category:"পাজল", description:"পাশাপাশি রত্ন অদলবদল করে একই রঙের তিনটি বা তার বেশি মিলাও।", controls:"দুটি পাশাপাশি রত্নে ট্যাপ করো", duration:"১৫ মুভ", art:"/public/games/gems.svg", color:"#A78BFA" },
  { id:"symbols", title:"সেভেন সিম্বল লজিক", subtitle:"চিহ্নের ধারাবাহিকতা", category:"লজিক", description:"চিহ্নের ধারাবাহিকতা বুঝে পরের সঠিক চিহ্নটি বেছে নাও।", controls:"সঠিক উত্তর বেছে নাও", duration:"৫টি প্রশ্ন", art:"/public/games/symbols.svg", color:"#F59E0B" },
  { id:"reflex", title:"রিফ্লেক্স প্যাড", subtitle:"রিফ্লেক্স প্যাড ট্রেনার", category:"রিফ্লেক্স", description:"আলো জ্বলা প্রশিক্ষণ প্যাডে দ্রুত ট্যাপ করে প্রতিক্রিয়ার গতি বাড়াও।", controls:"আলো জ্বলা প্যাডে ট্যাপ করো", duration:"৩০ সেকেন্ড", art:"/public/games/reflex.svg", color:"#EF4444" },
  { id:"cards-pro", title:"তাসের ঝড় প্লাস", subtitle:"কার্ড সিকোয়েন্স প্রো", category:"কার্ড", description:"এলোমেলো কার্ডগুলো ১ থেকে ১৬ পর্যন্ত সঠিক ক্রমে খুঁজে সাজাও।", controls:"কার্ডগুলো ক্রমানুসারে ট্যাপ করো", duration:"৬০ সেকেন্ড", art:"/public/games/cards-pro.svg", color:"#22C55E" },
  { id:"maze", title:"পথ গোলকধাঁধা", subtitle:"পাথ পাজল", category:"পাজল", description:"দৃশ্যমান বাধা এড়িয়ে নিরাপদ পথ ধরে গোলকধাঁধার শেষ ঘরে পৌঁছাও।", controls:"তীর বোতাম বা কিবোর্ড ব্যবহার করো", duration:"২ মিনিট", art:"/public/games/maze.svg", color:"#14B8A6" },
  { id:"ball", title:"বল ঝরনা", subtitle:"ফিজিক্স বল চ্যালেঞ্জ", category:"দক্ষতা", description:"বল ছেড়ে পিনের ফাঁক দিয়ে নির্দিষ্ট লক্ষ্য বাক্সে পৌঁছানোর চেষ্টা করো।", controls:"বল ছাড়ার আগে অবস্থান ঠিক করো", duration:"৫ বল", art:"/public/games/ball.svg", color:"#38BDF8" },
  { id:"wheel", title:"কালার টাইমিং চাকা", subtitle:"রঙের টাইমিং চ্যালেঞ্জ", category:"রঙ", description:"ঘূর্ণায়মান রঙিন চাকাকে লক্ষ্য রেখার কাছে থামিয়ে টাইমিং অনুশীলন করো। কোনো পুরস্কার নেই।", controls:"থামাও বোতাম চাপো", duration:"৫ রাউন্ড", art:"/public/games/wheel.svg", color:"#F472B6" },
  { id:"fishing", title:"মাছ শিকার", subtitle:"ফিশিং কাস্ট চ্যালেঞ্জ", category:"দক্ষতা", description:"চলমান মাছের কাছে সঠিক সময়ে ছিপ ফেলো এবং নির্ভুলতা বাড়াও।", controls:"মাছের কাছে লক্ষ্য করে কাস্ট করো", duration:"৫ কাস্ট", art:"/public/games/fishing.svg", color:"#0EA5E9" },
];

export const GAME_IDS = GAME_CONFIG.map((game) => game.id);
export const CATEGORIES = ["সব", "কার্ড", "ফ্লাইট", "পাজল", "লজিক", "রিফ্লেক্স", "দক্ষতা", "রঙ"];
export const FAIRNESS_CONFIG = {
  cardShuffle: "ফিশার-ইয়েটস শাফল; প্রতিটি কার্ড সমানভাবে মিশে যায়",
  ballDirection: "প্রতিটি সংঘর্ষে বাম/ডান দিক সমান সম্ভাবনা",
  fishMotion: "মাছের চলাচল ও কাস্ট-টাইমিং গেমপ্লে-নির্ভর",
  randomSeed: "প্রতিটি রাউন্ডে নতুন স্বাধীন Math.random নমুনা",
};
