<div align="center">

# 🎓 EduPulse

### **Your entire academic life. One beautiful dashboard. Zero setup.**

[![Made with ❤️](https://img.shields.io/badge/Made%20with-%E2%9D%A4%EF%B8%8F-red?style=for-the-badge)](https://github.com/)
[![HTML](https://img.shields.io/badge/HTML-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS](https://img.shields.io/badge/CSS-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-brightgreen?style=for-the-badge)](https://github.com/)
[![License MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

<br>

<img src="assets/edupulse-demo.gif" alt="EduPulse live demo" width="720">

<br>

**⭐ Star this repo if EduPulse made your academic life easier — it helps others discover it! ⭐**

</div>

---

## 🤔 The Problem

Managing student life is **chaos**. Attendance in one app, marks in a spreadsheet, assignments in a notes file, projects in a group chat. Everything is scattered, nothing talks to each other, and you never get a clear picture of where you actually stand.

## 💡 The Solution

**EduPulse** brings everything into one gorgeous, lightning-fast dashboard. Track attendance, monitor marks, crush assignments, and manage projects — all in a single, beautifully designed interface that feels like a premium SaaS product.

> 🎯 **No backend. No database. No build step. No dependencies.** Just open `index.html` and you're in. Your data stays in your browser via `localStorage`.

---

## ✨ What Makes EduPulse Different

<table>
<tr>
<td width="50%" valign="top">

### 📊 Command Center Dashboard
- **4 live stat cards** — Attendance, Average Marks/CGPA, Pending Assignments, Active Projects
- **Custom SVG area chart** — 30-day attendance trend, built from scratch (no chart library)
- **Attendance donut** — instant visual of your overall percentage
- **Upcoming deadlines feed** — never miss an assignment again
- **Top subjects** — see where you excel at a glance

</td>
<td width="50%" valign="top">

### 📅 Interactive Attendance
- **Clickable month calendar** — mark any day Present / Late / Absent
- **Color-coded status dots** — green, amber, red
- **Subject filter chips** — drill into any subject instantly
- **Per-subject donut + breakdown** — full visibility
- **Persistent data** — your marks survive refreshes

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🏅 Marks & Performance
- Overall average, best & lowest subject
- **Letter grades A+ → F** with GPA mapping
- Per-subject cards with exam breakdown (Midterm, Final, Quiz…)
- **Animated bar chart** — compare subjects visually
- **+ Add Marks modal** — record new scores on the fly

</td>
<td width="50%" valign="top">

### 📚 Assignment Tracker
- **Smart filters** — All / Pending / Submitted / Graded / Overdue
- **Overdue detection** — automatically flags late work
- **Create assignments** via modal — subject, title, due date
- Mark submitted / reopen with one click
- Clean, scannable table layout

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🚀 Project Board
- Project cards with **live progress bars**
- Status badges (Active, Planning, Completed)
- Tech stack tags (React, Python, ML…)
- **Team avatars** — see who's on the team
- **Interactive task checklists** — toggle tasks, progress updates instantly

</td>
<td width="50%" valign="top">

### 🎨 Premium Design
- **Dark glassmorphism** theme with indigo → violet → cyan gradients
- **Sora + Inter** typography from Google Fonts
- Smooth fade-up animations, hover lifts, custom scrollbars
- **Fully responsive** — off-canvas sidebar on mobile
- Toast notifications, modals, and micro-interactions everywhere

</td>
</tr>
</table>

---

## 🆕 Student Services

| Module | What it does |
| --- | --- |
| **Help Centre** | Raise concerns about attendance, marks not updated, fees or anything else. Each concern is routed to the subject teacher and tracked as Open → In Review → Resolved. |
| **Fees** | See tuition, exam, ID card, library and lab fees with due dates. Pay in the demo checkout and keep a receipt for every payment. |
| **Medical Certificates** | Upload a medical certificate for sick days. A teacher approves it, and attendance for those dates is automatically updated to **Medical Leave** (excused). |
| **Subject Teachers** | Every subject shows its teacher's name and email on the Attendance and Help pages. |

---

## 📸 Screenshots

<div align="center">

| | |
|:---:|:---:|
| **Dashboard** | **Attendance** |
| <img src="screenshots/01-dashboard.png" alt="Dashboard" width="420"> | <img src="screenshots/02-attendance.png" alt="Attendance" width="420"> |
| **Marks** | **Assignments** |
| <img src="screenshots/03-marks.png" alt="Marks" width="420"> | <img src="screenshots/04-assignments.png" alt="Assignments" width="420"> |
| **Projects** | |
| <img src="screenshots/05-projects.png" alt="Projects" width="420"> | |

</div>

---

## 🚀 Quick Start (30 seconds)

### Option 1 — Just open it (easiest)

```bash
git clone https://github.com/YOUR_USERNAME/EduPulse.git
cd EduPulse
start index.html          # Windows
# open index.html         # macOS
# xdg-open index.html     # Linux
```

### Option 2 — Local server (recommended)

```bash
git clone https://github.com/YOUR_USERNAME/EduPulse.git
cd EduPulse
python -m http.server 8000
```

Then visit **http://localhost:8000** in your browser.

> 💡 **No `npm install`. No `pip install`. No configuration files.** The entire app is 4 source files (~200 KB). It runs on any modern browser — Chrome, Firefox, Safari, Edge.

---

## 🎮 Try These Interactions

1. **Mark attendance** → Go to Attendance → click any calendar date → select **P / L / A** → watch the toast and donut update
2. **Add marks** → Go to Marks → click **+ Add Marks** → fill the modal → see your average change
3. **Toggle a task** → Go to Projects → click any task checkbox → progress bar updates live
4. **Filter assignments** → Go to Assignments → click status chips → see instant filtering
5. **Create assignment** → Go to Assignments → click **+ New Assignment** → it appears in the list

Everything persists in `localStorage` — refresh the page and your changes are still there.

---

## 🌐 Live Demo

**https://edupulsevignesh.z29.web.core.windows.net/** — hosted on Azure Storage static website (Central India).

---

## 🛠 Tech Stack

| Layer | Technology |
|:---:|:---|
| **Structure** | HTML5 (semantic, accessible) |
| **Styling** | CSS3 (custom properties, grid, flexbox, animations) |
| **Logic** | Vanilla JavaScript (ES6+, no frameworks) |
| **Charts** | Custom SVG rendering (hand-built, zero dependencies) |
| **Fonts** | Sora + Inter (Google Fonts) |
| **Storage** | Browser `localStorage` API |
| **Build** | None — pure static files |

### Optional backend (Phase 2)

A read-only Azure Functions (Node.js) API is scaffolded under [`api/`](./api) with Table Storage persistence, tests, and a GitHub Actions deploy workflow. It serves the same dashboard data via `GET /api/summary`, `/api/attendance`, `/api/marks`, `/api/assignments`, `/api/projects` and `/api/me`, so the static frontend can be upgraded to a real backend without rewriting the UI.

---

## 📁 Project Structure

```
EduPulse/
├── index.html              # App shell & layout
├── css/
│   └── styles.css          # Complete design system
├── js/
│   ├── data.js             # Seed data, localStorage, helper functions
│   ├── charts.js           # Custom SVG chart renderers
│   └── app.js              # Views, routing, events, modals, toasts
├── screenshots/            # Valid screenshots of all 5 views
│   ├── 01-dashboard.png
│   ├── 02-attendance.png
│   ├── 03-marks.png
│   ├── 04-assignments.png
│   └── 05-projects.png
├── assets/
│   ├── edupulse-demo.gif   # Animated README preview
│   └── make_animation.py   # Script to regenerate the GIF
└── README.md
```

---

## 🗺 Roadmap

- [x] Dashboard with live stat cards & custom SVG charts
- [x] Interactive attendance calendar with persistence
- [x] Marks tracker with grades & GPA
- [x] Assignment tracker with filters & overdue detection
- [x] Project board with task checklists
- [x] Responsive design & glassmorphism theme
- [x] Animated demo & screenshots
- [ ] Weekly timetable / class schedule view
- [ ] Notes & study material organizer
- [ ] Goal setting & study streak tracker
- [ ] Export data to JSON / CSV
- [ ] Optional cloud sync
- [ ] Light theme toggle

---

## 🤝 Contributing

Contributions are **welcome and appreciated**! Whether it's fixing a bug, adding a feature, improving the design, or just updating docs — every bit helps.

1. 🍴 Fork the repository
2. 🌿 Create your branch: `git checkout -b feature/amazing-feature`
3. ✏️ Make your changes
4. 💾 Commit: `git commit -m "Add amazing feature"`
5. 🚀 Push: `git push origin feature/amazing-feature`
6. 📬 Open a Pull Request

---

## 💬 Show Your Support

If EduPulse helped you:

- ⭐ **Star** this repository
- 🐛 **Report** bugs via Issues
- 💡 **Suggest** features via Discussions
- 📢 **Share** it with your classmates and study groups

<div align="center">

### Built with ❤️ for students, by students.

**Your academic journey deserves a better dashboard.**

</div>
