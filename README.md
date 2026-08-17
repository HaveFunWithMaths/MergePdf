# 📑 MergePDF Pro — High-Performance Client-Side PDF Merger

A sleek, intuitive, and 100% private web application to merge, reorder, rotate, and manage multiple PDF documents in real-time. Built with **React 19, TypeScript, Vite, Vanilla CSS**, and powered entirely in-browser by **`pdf-lib`** and **`pdfjs-dist`**.

![Vercel Ready](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel)
![Privacy First](https://img.shields.io/badge/Privacy-100%25%20In--Browser-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## ✨ Features

- 🔒 **100% In-Browser & Private**: No files are ever sent to a remote server. All parsing, preview rendering, and merging happen client-side in Web Workers and Web APIs.
- 🚀 **Drag & Drop Reordering**: Fluid card reordering on desktop and touch-friendly quick controls for mobile screens.
- 👁️ **Interactive Live Previews**: Real-time thumbnail generation for every page and document, plus a full-screen interactive preview modal with zoom controls (In/Out/Fit) before downloading.
- 🔄 **Page-Level Controls**:
  - Rotate individual pages or entire documents (90°, 180°, 270°).
  - Exclude / remove unwanted pages before combining.
  - Reorder pages within a specific document.
- ⚡ **1-Click Smart Sorting**: Instantly sort uploaded PDFs by Name (A-Z / Z-A), File Size, Page Count, or reverse order.
- 🪄 **Try Demo Files**: Includes an instant demo PDF generator to test features with one click.
- 🌓 **Glassmorphic Dark & Light Modes**: Seamless theme switching with persistence in localStorage.
- 🎉 **Celebration & Custom Naming**: Customize the output filename and enjoy a festive confetti animation upon successful merge!

---

## 🛠️ Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Modern Vanilla CSS with CSS Custom Properties, Glassmorphism, and Fluid Animations
- **PDF Engine**: `pdf-lib` (Document Assembly & Merging) + `pdfjs-dist` (Thumbnail & Preview Rendering)
- **Icons & UI**: Lucide React + Canvas Confetti
- **Deployment**: Vercel Static Hosting (`vercel.json` included)

---

## 🚀 Quick Start (Local Development)

1. **Clone or Navigate to the project directory:**
   ```bash
   cd MergePdf
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Start the Dev Server:**
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:5173`.

4. **Build for Production:**
   ```bash
   npm run build
   ```

---

## 🌐 Deploy to Vercel (GitHub Integration)

Deploying to Vercel takes less than a minute:

1. **Initialize Git & Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: MergePDF Pro"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

2. **Deploy on Vercel:**
   - Go to [vercel.com](https://vercel.com) and log in.
   - Click **"Add New Project"** -> **"Import Git Repository"**.
   - Select your newly pushed repository.
   - Framework Preset will automatically detect **Vite**.
   - Click **"Deploy"**!

Your site is now live with global edge caching and zero server costs.
