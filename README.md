# GAMEVERSE — ফ্রি ডেমো আর্কেড

GAMEVERSE-এর আগের সাইট ডিজাইন ও পেজ অপরিবর্তিত রেখে দশটি গেমের নতুন ক্যাটালগ, সাধারণ Canvas ইঞ্জিন ও গেম-আর্টের ভিত্তি রাখা হয়েছে।

## বর্তমান ধাপ ১-এ যা আছে

- আগের সবুজ/সোনালি GAMEVERSE layout, header, sidebar, mobile navigation ও পুরোনো page styles অক্ষত।
- নতুন দশটি গেমের catalog `src/games/config.js`-এ এক জায়গায় রাখা।
- `src/games/runtime.js`-এ shared Canvas loop, resize observer, touch/mouse/keyboard pointer mapping, pause/resume/destroy।
- Canvas drawing 960×540 logical coordinate ব্যবহার করে; ডিভাইসের `devicePixelRatio` অনুযায়ী backing resolution বদলায়।
- `src/games/random.js`-এ `crypto.getRandomValues` ব্যবহার করা unbiased random helpers।
- `src/games/assets.js`-এ ঐচ্ছিক PNG loader; PNG না থাকলে game module-এর Canvas fallback আঁকা হবে।
- **তাসের ঝড় (গেম ১)**: ৫×৪ কার্ড বোর্ড, ১০টি জোড়া, কার্ড ফ্লিপ, ভুল-কার্ড রিভিল টাইমার, মেলানো কার্ডে আলো/কণা, streak স্কোর এবং ১–৩ দক্ষতা-তারকা। Portrait Canvas 960×1200 এবং mobile card size প্রায় 68×88 px।

## দশটি গেমের তালিকা

1. তাসের ঝড়
2. আকাশ যাত্রা
3. রত্ন ভাণ্ডার
4. ভাগ্য সাত
5. রিং যোদ্ধা
6. তাসের ঝড় প্লাস
7. খনি অনুসন্ধান
8. বল ঝরনা
9. ভাগ্য চাকা
10. মাছ শিকার

## ফ্রি ডেমো নীতি

এটি কেবল বিনামূল্যের বিনোদন ও skill-based game platform। পয়েন্ট/XP কাল্পনিক, কেনাবেচা বা স্থানান্তর করা যায় না। কোনো entry cost, wager, stake, cash prize, payout বা monetary value নেই। প্রতিটি রাউন্ড ফ্রি শুরু হয়; কোনো পয়েন্ট ঝুঁকিতে পড়ে না।

## ঐচ্ছিক PNG ফাইল

PNG artwork `public/assets/`-এ রাখবে। নামের সম্পূর্ণ তালিকা `public/assets/GAME-PNG-ASSETS.md`-এ আছে। একই নামের PNG না থাকলে গেম Canvas-এর নিজস্ব vector/gradient artwork ব্যবহার করবে।

## চালানোর নিয়ম (Windows / VS Code)

```powershell
npm run build
npm test
npm run dev
```

তারপর ব্রাউজারে `http://localhost:5173` খোলো।

## Publish

Render Static Site:
- Build command: `npm run build`
- Publish directory: `dist`
- GitHub `main` branch-এ push হলে Auto Deploy হবে।
