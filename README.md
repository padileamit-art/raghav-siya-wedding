# राघव आणि सिया — शाही विवाह निमंत्रण (Royal Indian Wedding Website)

Static, mobile-first Marathi Royal Indian Wedding Invitation website (`HTML5`, `CSS3`, `JavaScript`, `SVG`, and local audio/image assets) ready for **GitHub Pages** hosting.

## Host on GitHub Pages

### Option 1: Upload Directly on GitHub (No Terminal Needed)
1. Create a new **Public** repository on [GitHub](https://github.com/new) (for example, `raghav-siya-wedding`).
2. Click **uploading an existing file** (or **Add file → Upload files**).
3. Drag and drop all files and folders from `raghav-siya-royal-wedding` (`index.html`, `style.css`, `script.js`, `animations.js`, `wedding-config.js`, `.nojekyll`, `.github/`, and `assets/`), then click **Commit changes**.
4. Open the repository **Settings → Pages**:
   - Under **Build and deployment → Source**, choose **Deploy from a branch** (`main`, `/ (root)`) **or** **GitHub Actions** (the included `.github/workflows/deploy-pages.yml` deploys automatically).
5. After ~1 minute, your invitation will be live at:
   `https://<your-github-username>.github.io/<repo-name>/`

### Option 2: Push with Git (PowerShell)
```powershell
cd "C:\Users\amitp\.gemini\antigravity\scratch\raghav-siya-royal-wedding"
$git = "C:\Program Files\Git\cmd\git.exe"
& $git init -b main
& $git config user.name "Your Name"
& $git config user.email "you@example.com"
& $git add .
& $git commit -m "Initial Marathi royal wedding invitation"
& $git remote add origin https://github.com/<your-github-username>/<repo-name>.git
& $git push -u origin main
```

## Editing Wedding Details
All couple names, dates, venue map links, ceremony schedules, gallery captions, RSVP transport (`mailto`, `whatsapp`, or `endpoint`), hashtag, and music settings are editable in `wedding-config.js`.
