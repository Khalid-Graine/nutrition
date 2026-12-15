# Nutrition App — Shared Notes

This file keeps every Claude chat on the same page.
**Read this first. Update it every time you finish something, then push to GitHub.**

## About the owner
- Khalid. Use simple English words (easy for a 6-year-old to read).
- Uses a Mac and an Android phone (no iPhone).

## What the app is
- A calorie / diet tracker, like Cronometer.
- Should work on his phone like a normal app.

## Choices made
- Website or Android app: **website first, made installable on the phone (PWA)**. Maybe wrap it as an Android app later with Capacitor.
- Tools / language: **React + Vite + Tailwind** (JavaScript), same tools as his `tasks` app.
- Data: **Firebase (Firestore + Google sign-in)**, the SAME Firebase project as the `tasks` app.
  - Food data lives under `nutrition_users/{uid}` (targets) and `nutrition_users/{uid}/entries/{id}` (foods eaten).
  - Each entry keeps a copy of the food's nutrients per 100 g, plus amount, unit, grams, meal, date (`YYYY-MM-DD`).
- Food list: **USDA FoodData Central** (free). Key goes in `VITE_USDA_API_KEY`; without it the app uses `DEMO_KEY` (few searches per hour).
- Hosting: **Netlify**, its own site (not the tasks site).
- Look: dark, like Cronometer. No ads, no paywall.
- ⚠️ `firestore.rules` covers the WHOLE Firebase project. It lists the tasks app's collections (`tasks`, `supplements`, `supplementHistory`, `trackingItems`, `trackingLogs`, `settings`) so that app keeps working. If the tasks app gets a new collection, add it there.

## Plan (6 pages, 4 steps)
Pages: Diary, Add Food (search), Food Details, My Foods, Trends, Settings.
- **Step 1:** Diary + Search + Food Details + Targets + Google login + saving in Firebase ✅
- **Step 2:** My Foods (custom foods), Favorites, Recent, copy yesterday's meal
- **Step 3:** Barcode scan, Trends charts, weight log, install on phone (PWA) + offline
- **Step 4:** Recipes, export data

## Done
- **Step 1 (Dec 15, 2026)** — code in `src/`:
  - `pages/Diary.jsx`: day arrows, 3 swipe cards (Energy / Targets / Highlighted nutrients), meal groups (Breakfast, Lunch, Dinner, Snacks, Other).
  - `pages/AddFood.jsx`: USDA search, shows kcal per 100 g.
  - `pages/FoodDetail.jsx`: amount, unit (g, oz, USDA portions), meal, macro ring, all nutrients. Also edits/deletes a saved entry (`/entry/:id`).
  - `pages/Settings.jsx`: targets (start: 1800 kcal, 150 g protein, 165 g net carbs, 60 g fat) + sign out.
  - `pages/SignIn.jsx`: Google sign-in.
  - `nutrients.js`: every nutrient + USDA nutrient numbers + default targets + math. Tests: `npm test`.
  - `usda.js`: search + food details from USDA. `data.jsx`: Firestore reads/writes + login.
  - Build works (`npm run build`), tests pass, pages checked with sample data.
  - App stays phone-width (max-w-xl, centered) on laptops.

## Doing now
- Firebase project is **diet** (`diet-d1cf5`); it also holds the tasks app (`my-tasks`). Web app `nutrition` added there.
- Khalid's setup (one time, see README):
  1. Firebase: add a new **web app** in the same project, copy keys to `.env` / Netlify.
  2. Firebase: turn on **Google** sign-in, add the Netlify address to Authorized domains.
  3. Firebase: paste `firestore.rules` and Publish (needed, or the app can't save).
  4. Get a free USDA key.
  5. Netlify: new site from this repo + the `VITE_...` keys.

## Next
- Step 2: My Foods (custom foods), Favorites, Recent foods, copy yesterday's meal.

## Rules for every chat
1. Pull the newest code from GitHub before you start.
2. When you finish a task, update this file (Done / Doing now / Next / Choices made).
3. Push the code and this file to GitHub at the end.
