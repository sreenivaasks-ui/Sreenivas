# TaskFlow — Simple Task Manager

A responsive, browser-based task manager built with plain HTML, CSS and JavaScript. No build step, framework, backend, or environment variables are required.

## Features
- Create, edit, and delete tasks
- Mark tasks complete or pending
- High, medium, and low priority
- Optional due dates with overdue highlighting
- Search and filter tasks
- Sort by recently added, due date, or priority
- Summary statistics
- Browser Local Storage persistence
- Responsive desktop and mobile layout

## Run locally
1. Extract the ZIP file.
2. Open `index.html` in a modern browser.

For a local web server, you can also run `python -m http.server 8000` from this folder and visit `http://localhost:8000`.

## Deploy with GitHub and Vercel
1. Create a new repository on GitHub.
2. Extract this ZIP and upload **all five files** to the repository's root (top level). Do not put them inside a folder.
3. In Vercel, choose **Add New → Project** and import the GitHub repository.
4. Use the following settings:
   - Framework Preset: **Other**
   - Root Directory: `./`
   - Build Command: leave blank
   - Output Directory: `./`
   - Install Command: leave blank
5. Click **Deploy**. Vercel will serve `index.html` as the site entry point.

## Data and privacy
Tasks are stored in the browser's Local Storage on the device and browser where they were created. They are not synced across devices and may be lost if browser site data is cleared. This starter version has no user accounts, server-side database, or cloud backup.

## Project structure
All files are in the repository root. There are no subdirectories.

- `index.html` — application markup
- `style.css` — responsive styling
- `script.js` — task behavior and Local Storage
- `vercel.json` — Vercel static hosting configuration
- `README.md` — setup and deployment instructions
