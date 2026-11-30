# Veyro

Personal expense tracker. React + Vite + Tailwind on the client, Express + MongoDB on the server.

## Run it

```
cd server
cp .env.example .env
npm install
npm run dev
```

```
cd client
cp .env.example .env
npm install
npm run dev
```

Fill `MONGO_URI` and `JWT_SECRET` in `server/.env`. Set `FRONTEND_URL` to the address Vite prints for the client.
