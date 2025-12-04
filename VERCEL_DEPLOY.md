# Deploy to Vercel - Complete Guide

## ✅ Your app is now configured for Vercel deployment!

All backend routes have been converted to Vercel serverless functions. Everything runs on Vercel!

---

## Quick Deploy Steps

### 1. Prepare MongoDB Atlas (Database)

1. Go to https://cloud.mongodb.com
2. Create a free cluster (if you don't have one)
3. Create a database user
4. Whitelist all IPs: `0.0.0.0/0` (for Vercel access)
5. Get your connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/billkhata?retryWrites=true&w=majority
   ```

### 2. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit - serverless conversion"
git branch -M main
git remote add origin https://github.com/yourusername/billkhata.git
git push -u origin main
```

### 3. Deploy to Vercel

1. Go to https://vercel.com
2. Click **"New Project"**
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

5. **Add Environment Variables** (click "Environment Variables" section):
   ```
   VITE_API_URL=/api
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_strong_random_secret_key_here
   ```

6. Click **"Deploy"**!

🎉 **That's it!** Vercel will build and deploy your app in ~2 minutes.

---

## After Deployment

Your app will be available at: `https://your-project-name.vercel.app`

### Test the API

Visit: `https://your-project-name.vercel.app/api/health`

You should see:
```json
{
  "status": "OK",
  "message": "BillKhata API is running",
  "timestamp": "2025-12-04T18:40:00.000Z"
}
```

### Test Sign Up

1. Go to your app URL
2. Click "Sign Up"
3. Create an account
4. Check MongoDB Atlas to verify the user was created

---

## Environment Variables Explained

| Variable | Purpose | Example Value |
|----------|---------|---------------|
| `VITE_API_URL` | Frontend API endpoint | `/api` (uses same domain) |
| `MONGODB_URI` | Database connection | MongoDB Atlas connection string |
| `JWT_SECRET` | Auth token security | Random 32+ character string |

**IMPORTANT**: Never commit `.env` file to GitHub!

---

## Automatic Deployments

Once connected, Vercel will automatically:
- ✅ Deploy on every push to `main` branch
- ✅ Create preview deployments for pull requests
- ✅ Run build checks before deploying

---

## Troubleshooting

### "Cannot find package 'mongoose'"
- Make sure `package.json` includes mongoose in dependencies
- Redeploy

### "Cannot connect to MongoDB"
- Check MongoDB Atlas connection string
- Verify IP whitelist includes `0.0.0.0/0`
- Check database user credentials

### "API not found" (404 on /api/*)
- Verify `vercel.json` exists in root
- Check that `api/` folder exists
- Redeploy

### Cold Start Issues
serverless functions may be slow on first request (~2-5 seconds). This is normal.

---

## Cost

**100% FREE** for:
- Hobby/Personal projects
- 100 GB bandwidth/month
- Unlimited API requests

---

## Architecture

```
┌─────────────────────────────────────┐
│           Vercel                     │
│                                      │
│  ┌──────────────┐  ┌──────────────┐ │
│  │   Frontend   │  │ API Routes   │ │
│  │  (React/Vite)│  │ (Serverless) │ │
│  └──────────────┘  └──────┬───────┘ │
│                            │         │
└────────────────────────────┼─────────┘
                             │
                             ▼
                   ┌──────────────────┐
                   │  MongoDB Atlas   │
                   │   (Database)     │
                   └──────────────────┘
```

Everything runs on Vercel! No separate backend server needed. 🚀
