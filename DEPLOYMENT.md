# Vercel Deployment Guide

## Overview

This is a full-stack application with:
- **Frontend**: React + Vite
- **Backend**: Express + MongoDB

Vercel is optimized for frontend deployments. You have two options:

## Option 1: Frontend on Vercel + Backend Elsewhere (Recommended)

### Deploy Frontend to Vercel

1. **Push your code to GitHub**

2. **Go to Vercel Dashboard** (https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository

3. **Configure Build Settings:**
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

4. **Set Environment Variables** in Vercel Dashboard:
   ```
   VITE_API_URL=https://your-backend-api.com/api
   ```

5. **Deploy!** Vercel will build and deploy automatically.

### Deploy Backend Separately

**Recommended platforms for the backend:**

#### Railway.app (Easiest)
1. Go to https://railway.app
2. Click "New Project" → "Deploy from GitHub"
3. Select your repo and choose the `server` directory
4. Add environment variables:
   - `PORT=5000`
   - `MONGODB_URI=your_mongodb_atlas_connection_string`
   - `JWT_SECRET=your_secret_key`
5. Railway will auto-deploy

#### Render.com
1. Go to https://render.com
2. New → Web Service
3. Connect your GitHub repo
4. Root Directory: `server`
5. Build Command: `npm install`
6. Start Command: `npm start`
7. Add environment variables

#### MongoDB Atlas (for Database)
1. Create a free cluster at https://cloud.mongodb.com
2. Get your connection string
3. Use it as `MONGODB_URI`

---

## Option 2: All on Vercel (Serverless Functions)

⚠️ **Note:** This requires converting your Express routes to Vercel serverless functions.

### Steps:

1. Create `api` directory at root level
2. Convert each route file to a serverless function
3. Update `vercel.json` to route API calls

**Example serverless function** (`api/auth/signup.js`):
```javascript
import User from '../../server/models/User.js';
import connectDB from '../../lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }
  
  await connectDB();
  // Your signup logic here
}
```

This approach requires significant refactoring and is **not recommended** for this project size.

---

## Recommended Deployment Architecture

```
┌─────────────────┐
│  Vercel         │  ← React Frontend
│  (Static Host)  │
└────────┬────────┘
         │
         │ API Calls
         ▼
┌─────────────────┐
│  Railway/Render │  ← Express Backend
│  (Node.js Host) │
└────────┬────────┘
         │
         │ Database
         ▼
┌─────────────────┐
│  MongoDB Atlas  │  ← Database
│  (Cloud DB)     │
└─────────────────┘
```

## Quick Deploy Checklist

- [ ] Create MongoDB Atlas cluster
- [ ] Push code to GitHub
- [ ] Deploy backend to Railway/Render
- [ ] Get backend URL (e.g., https://billkhata-api.up.railway.app)
- [ ] Deploy frontend to Vercel
- [ ] Set `VITE_API_URL` in Vercel to point to backend URL
- [ ] Test signup/login

## Cost

- **Vercel**: Free tier (100 GB bandwidth)
- **Railway**: $5/month free credit (enough for small apps)
- **MongoDB Atlas**: Free tier (512 MB storage)

**Total Cost**: $0 for small projects! 🎉
