#!/bin/bash

# Initialize git repository and push to GitHub
# Run this script to set up your GitHub repository

echo "🌋 Setting up LavaFlow for GitHub deployment..."

# Initialize git if not already done
if [ ! -d ".git" ]; then
    echo "📦 Initializing git repository..."
    git init
    git branch -M main
fi

# Add all files
echo "📝 Adding files..."
git add .

# Create initial commit
echo "💾 Creating initial commit..."
git commit -m "Initial commit: LavaFlow.xyz - Lava Network Analytics Platform"

# Add remote (update with your actual repo URL)
echo "🔗 Setting up remote..."
echo "Please run these commands manually:"
echo ""
echo "git remote add origin https://github.com/M1k3lee/lavaflow.git"
echo "git push -u origin main"
echo ""
echo "Or if remote already exists:"
echo "git remote set-url origin https://github.com/M1k3lee/lavaflow.git"
echo "git push -u origin main"

