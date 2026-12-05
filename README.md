# RIVO AI

RIVO AI is a work-in-progress tech shopping assistant built with Expo and React Native. It helps people browse electronics, compare product options, and get recommendations based on their preferences.

> **Project status:** In development. Some features and integrations may be incomplete.

## What it can do

- Browse a product catalog by category and search by product or brand.
- Open product details, including available specifications and ratings.
- Save products to a favourites list.
- Compare products and review their differences.
- Answer a short set of questions about category, budget, priorities, and preferred brand to get ranked recommendations.
- Use an optional Supabase Edge Function integration for assistant explanations when the backend is configured.

## Built with

- TypeScript
- Expo SDK 57 and React Native
- Expo Router
- Supabase for optional backend and assistant integration

## Run the project

Install dependencies with `npm install`, then start Expo with `npx expo start`.

The Expo CLI provides options for opening the app on a connected device or emulator. The project also includes a web start script: `npm run web`.

## Configuration

The app works with its local product catalog. To connect an external product API, set `EXPO_PUBLIC_PRODUCT_API_URL` in a local environment file.

The optional Supabase integration reads `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Assistant explanations also require the `claude-assistant` Supabase Edge Function to be deployed and configured. Do not put private API keys or secrets in client-side `EXPO_PUBLIC_` variables.

## Project layout

- `app/` — Expo Router screens and routes
- `components/` — reusable interface components
- `context/` — shared app state
- `data/` — local product data and evaluation references
- `services/` — catalog, recommendation, and backend integration logic
- `utils/` — recommendation and comparison helpers

## Notes

This repository contains the application source code; it is not a hosted live demo. The app and its backend integrations are still being developed, so some functionality may require local configuration.
