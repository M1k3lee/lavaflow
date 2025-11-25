# 🚀 Quick Deployment Guide

## Step 1: Initialize Git & Push to GitHub

```bash
# Initialize git repository
git init
git branch -M main

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: LavaFlow.xyz"

# Add your GitHub remote
git remote add origin https://github.com/M1k3lee/lavaflow.git

# Push to GitHub
git push -u origin main
```

## Step 2: Deploy to Vercel (Recommended - Free)

1. **Go to [vercel.com](https://vercel.com)** and sign up/login with GitHub

2. **Import Project**:
   - Click "New Project"
   - Select your `M1k3lee/lavaflow` repository
   - Vercel will auto-detect Next.js settings
   - Click "Deploy"

3. **Add Environment Variables**:
   - Go to Project Settings → Environment Variables
   - Add these (use your actual values):
     ```
     NEXT_PUBLIC_LAVA_REST_API=https://rest.lavenderfive.com:443/lava
     NEXT_PUBLIC_LAVA_RPC=https://rpc.lavenderfive.com:443/lava
     NEXT_PUBLIC_LAVA_WEBSOCKET=wss://rpc.lavenderfive.com:443/lava/websocket
     PLATFORM_FEE_RECIPIENT=your_wallet_address
     ```

4. **Add Custom Domain**:
   - Go to Project Settings → Domains
   - Add `lavaflow.xyz` and `www.lavaflow.xyz`
   - Vercel will show you DNS records to add

5. **Update DNS at Your Domain Registrar**:
   - Add an A record: `@` → `76.76.21.21`
   - Add a CNAME: `www` → `cname.vercel-dns.com`
   - Wait 24-48 hours for DNS propagation

## Step 3: Verify Deployment

- Your site will be live at: `https://lavaflow.xyz`
- Vercel provides automatic HTTPS
- Every push to `main` branch auto-deploys

## Why Vercel?

✅ **Free tier** - Perfect for your needs  
✅ **Next.js optimized** - Made by Next.js creators  
✅ **API routes work** - All your `/api/*` endpoints work  
✅ **Custom domains** - Easy setup for lavaflow.xyz  
✅ **Auto-deploy** - Every GitHub push = new deployment  
✅ **Edge network** - Fast global CDN  

## Alternative: Netlify (Also Free)

If you prefer Netlify:
1. Go to [netlify.com](https://netlify.com)
2. Connect GitHub repo
3. Build settings:
   - Build command: `npm run build`
   - Publish directory: `.next`
4. Add environment variables
5. Add custom domain

## Troubleshooting

**Domain not working?**
- Wait 24-48 hours for DNS propagation
- Check DNS records match Vercel's requirements
- Verify at [dnschecker.org](https://dnschecker.org)

**API routes not working?**
- Ensure environment variables are set
- Check Vercel function logs
- Verify routes are in `app/api/` directory

**Build errors?**
- Check Node.js version (18+)
- Review build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`

## Need Help?

- Check [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed guide
- Vercel docs: [vercel.com/docs](https://vercel.com/docs)
- Next.js deployment: [nextjs.org/docs/deployment](https://nextjs.org/docs/deployment)

