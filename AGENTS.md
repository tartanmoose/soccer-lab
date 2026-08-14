# Soccer Trainer — Web first

This project is a **personal web app** (Vite + React + TypeScript).

## Stack

- **Vite + React 19 + React Router** for the UI
- **localStorage workspace** for personal data (family athletes on one browser)
- Domain logic in `src/utils`, `src/modules`, `src/services`

## Multi-user later

Do not add auth/cloud unless requested. The data model already includes optional `ownerUserId` on athletes/sessions so a future account layer can map cleanly onto the same records.

## Commands

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run preview
```

## Legacy

Previous Expo/React Native prototype lives under `_legacy_expo/` for reference only. Do not treat it as the primary app.
