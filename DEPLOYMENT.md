# 🚀 Deployment Guide for LavaFlow.xyz

## Overview

LavaFlow uses Next.js with API routes, which requires a Node.js server. GitHub Pages only serves static files, so we need a different approach.

## Recommended: Vercel (Free & Best for Next.js)

Vercel is the best option because:
- ✅ Free tier with generous limits
- ✅ Perfect Next.js support (made by Next.js creators)
- ✅ Automatic deployments from GitHub
- ✅ Easy custom domain setup
- ✅ API routes work out of the box
- ✅ Edge functions for better performance

### Setup Steps:

1. **Push code to GitHub** (if not already done):
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Sign up/login with GitHub
   - Click "New Project"
   - Import your `M1k3lee/lavaflow` repository
   - Vercel will auto-detect Next.js settings

3. **Configure Environment Variables**:
   In Vercel dashboard → Project Settings → Environment Variables, add:
   ```
   NEXT_PUBLIC_LAVA_REST_API=https://rest.lavenderfive.com:443/lava
   NEXT_PUBLIC_LAVA_RPC=https://rpc.lavenderfive.com:443/lava
   NEXT_PUBLIC_LAVA_WEBSOCKET=wss://rpc.lavenderfive.com:443/lava/websocket
   NEXT_PUBLIC_LAVA_PROJECT_ID=your_project_id (if you have one)
   PLATFORM_FEE_RECIPIENT=your_wallet_address (for deployment fees)
   ```

4. **Add Custom Domain**:
   - In Vercel dashboard → Project Settings → Domains
   - Add `lavaflow.xyz` and `www.lavaflow.xyz`
   - Vercel will provide DNS records to add to your domain registrar

5. **Update DNS at Your Registrar**:
   Add these DNS records (Vercel will show exact values):
   ```
   Type: A
   Name: @
   Value: 76.76.21.21 (Vercel's IP)
   
   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

## Alternative: Netlify (Also Free)

Similar to Vercel:
- Go to [netlify.com](https://netlify.com)
- Connect GitHub repo
- Build command: `npm run build`
- Publish directory: `.next`
- Add environment variables
- Add custom domain

## Alternative: Static Export (GitHub Pages) - Limited

If you want GitHub Pages, you'd need to:
1. Remove/refactor all API routes
2. Use external API services
3. Export as static site

**Not recommended** - you'll lose all backend functionality.

## Free Backend Options (If Needed Separately)

If you want to split frontend/backend:

### Option 1: Railway (Free Tier)
- Deploy API routes separately
- Free tier: $5 credit/month
- Easy PostgreSQL/Redis if needed

### Option 2: Render (Free Tier)
- Free tier with limitations
- Auto-deploy from GitHub
- Sleeps after 15min inactivity (free tier)

### Option 3: Fly.io (Free Tier)
- Generous free tier
- Global edge deployment

## Recommended Architecture

**Best Setup:**
- Frontend + API: Vercel (free, handles everything)
- Database (if needed later): Supabase (free tier)
- File storage: Vercel Blob (if needed)

This gives you:
- ✅ Full Next.js functionality
- ✅ API routes working
- ✅ Custom domain (lavaflow.xyz)
- ✅ Automatic deployments
- ✅ All free!

## Quick Start Commands

```bash
# 1. Ensure code is pushed to GitHub
git add .
git commit -m "Ready for deployment"
git push origin main

# 2. Then follow Vercel setup above
```

## Troubleshooting

### Domain not working?
- Wait 24-48 hours for DNS propagation
- Check DNS records match Vercel's requirements
- Use `dig lavaflow.xyz` to verify DNS

### API routes not working?
- Ensure environment variables are set in Vercel
- Check Vercel function logs
- Verify API routes are in `app/api/` directory

### Build errors?
- Check Node.js version (should be 18+)
- Review build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
