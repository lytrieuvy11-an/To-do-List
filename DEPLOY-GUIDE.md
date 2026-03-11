# How to Deploy Your Daily Todo App

A step-by-step guide to get your todo app live on your computer and iPhone.

---

## What You'll End Up With

- A URL like `https://my-todo.vercel.app` that works on any device
- Tasks that save and sync between your computer and phone
- An app-like experience on your iPhone (add to home screen)

---

## Step 1: Create a GitHub Account (skip if you have one)

1. Go to **https://github.com** and click **Sign up**
2. Follow the steps — pick a username, enter your email, set a password
3. Verify your email

---

## Step 2: Upload the Project to GitHub

1. Log into GitHub
2. Click the **+** icon in the top-right corner → **New repository**
3. Name it `daily-todo`
4. Keep it set to **Public**
5. Click **Create repository**
6. You'll see a page with setup instructions — leave this tab open

Now you need to upload the project files. The easiest way:

### Option A: Upload via GitHub's website (easiest)
1. On your new repo page, click **"uploading an existing file"** link
2. Drag and drop ALL the files from the `todo-app` folder I gave you
3. **Important**: You need to preserve the folder structure. GitHub's uploader
   handles this if you drag the entire folder contents
4. Click **Commit changes**

### Option B: Using VS Code (since you have it set up)
1. Open VS Code
2. Open the `todo-app` folder
3. Open the terminal in VS Code (Terminal → New Terminal)
4. Run these commands one at a time:

```
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/daily-todo.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your actual GitHub username.

---

## Step 3: Deploy on Vercel (free)

1. Go to **https://vercel.com**
2. Click **Sign Up** → choose **Continue with GitHub**
3. Authorize Vercel to access your GitHub
4. Once logged in, click **Add New...** → **Project**
5. Find `daily-todo` in the list and click **Import**
6. Leave all settings as default — Vercel auto-detects Next.js
7. Click **Deploy**
8. Wait 1-2 minutes... and you'll get a live URL!

Your app is now live at something like: `https://daily-todo-yourusername.vercel.app`

---

## Step 4: Add to Your iPhone Home Screen

This makes it feel like a real app:

1. Open **Safari** on your iPhone
2. Go to your Vercel URL (e.g., `https://daily-todo-yourusername.vercel.app`)
3. Tap the **Share** button (the square with an arrow pointing up)
4. Scroll down and tap **Add to Home Screen**
5. Name it "Todo" or whatever you like
6. Tap **Add**

Now you'll have a todo app icon on your home screen that opens full-screen!

---

## Step 5 (Optional): Upgrade to Cross-Device Sync

The basic version saves tasks on Vercel's server. For proper cross-device sync
that's more reliable, you can add a free database. The easiest option:

### Using Vercel KV (free tier)

1. In your Vercel dashboard, go to your project
2. Click **Storage** tab → **Create Database** → **KV**
3. Follow the prompts to create a free KV store
4. It will automatically add the connection details to your project

Then you'd update the API route to use KV instead of a JSON file. If you want
help with this upgrade, just ask me and I'll walk you through it!

---

## Troubleshooting

**"Build failed" on Vercel?**
- Check that all files are uploaded with the correct folder structure
- The `app` folder should be at the root level, not nested inside another folder

**Can't see tasks on my phone that I added on my computer?**
- The basic JSON file storage works when both devices hit the same server
- If tasks aren't syncing, try refreshing the page
- For bulletproof sync, set up the Vercel KV database (Step 5)

**App doesn't look right on iPhone?**
- Make sure you're using Safari (not Chrome) to add to home screen
- The PWA features only work through Safari on iOS

---

## Making Changes Later

If you want to update the app:

1. Edit files in VS Code
2. In the terminal, run:
   ```
   git add .
   git commit -m "updated todo app"
   git push
   ```
3. Vercel will automatically redeploy in ~1 minute

---

That's it! You now have a personal todo app accessible from anywhere.
If you get stuck on any step, just ask me and I'll help you through it.
