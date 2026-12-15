# Nutrition

A free calorie and nutrient tracker (like Cronometer, with no ads).
Made with React + Vite + Tailwind + Firebase. Hosted on Netlify.

## Setup (one time)

1. **Firebase** (same project as the tasks app)
   - Project settings > Your apps > Add app > Web. Copy the config into `.env` (see `.env.example`).
   - Authentication > Sign-in method > turn on **Google**.
   - Authentication > Settings > Authorized domains > add your Netlify address.
   - Firestore > Rules > paste `firestore.rules` > Publish. (It keeps the tasks app working.)
2. **USDA key** (free): https://fdc.nal.usda.gov/api-key-signup > put it in `VITE_USDA_API_KEY`.
3. **Netlify**: Add new site > import this repo > add the same `VITE_...` values under Environment variables > Deploy.

## Run on your computer

```
npm install
npm run dev
```

## Data

- `nutrition_users/{uid}`: your targets
- `nutrition_users/{uid}/entries/{id}`: one food eaten on one day (keeps a copy of the food's nutrients per 100 g)
