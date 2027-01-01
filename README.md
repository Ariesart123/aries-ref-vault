# Aries Ref Vault
## Setup
1. `npm install`, then copy your env file to `.env.local`.
2. Firebase console: enable Email/Password, add your Vercel domain to Authorized domains, create your own user.
3. `npm run make-admin -- you@example.com`
4. Google Sheet: add a tab named `References` with header row `id,title,url,videoId,category,tags,description,added`, and share it with GOOGLE_SERVICE_ACCOUNT_EMAIL as Editor.
5. `npm run dev`
## Deploy
Push to GitHub, import in Vercel, add the variables from `.env.example` (private keys without surrounding quotes), deploy.
