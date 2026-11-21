# Development and operation

## Requirements

- Node.js 20 or newer.
- npm.

## Commands

```sh
npm install
npm run dev
```

Open the URL Vite prints. It selects another port if the default is occupied. Switch roles with **View as** in the header.

Useful project commands:

```sh
npm run build
npm run preview
```

## Demo data

State is stored in local storage for the current dev origin. To return to seeded state, clear the site's local storage in browser developer tools, then reload. No `.env` file or Supabase credentials are needed for the current UI.

## Before a real deployment

The current prototype does not enforce identity or permissions. Do not store real student records in it. A connected deployment needs authentication, server-side authorization, student ownership policies, a real repository implementation, and real provider integrations before it can be treated as production data infrastructure.
