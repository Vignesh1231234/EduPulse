# EduPulse

<!-- readme-polish:start -->
<p align="center">
  <img src="assets/readme-polish-banner.svg" alt="Animated EduPulse project banner" width="100%">
</p>
<p align="center">
  <a href="https://github.com/Vignesh1231234/EduPulse"><img alt="GitHub repo" src="https://img.shields.io/badge/GitHub-Vignesh1231234%2FEduPulse-181717?style=for-the-badge&logo=github"></a>
  <a href="https://github.com/Vignesh1231234/EduPulse"><img alt="Default branch" src="https://img.shields.io/badge/branch-main-2ea44f?style=for-the-badge&logo=git&logoColor=white"></a>
  <a href="https://github.com/Vignesh1231234/EduPulse"><img alt="Top language" src="https://img.shields.io/github/languages/top/Vignesh1231234/EduPulse?style=for-the-badge"></a>
  <a href="https://github.com/Vignesh1231234/EduPulse/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/Vignesh1231234/EduPulse?style=for-the-badge&logo=github"></a>
  <a href="https://github.com/Vignesh1231234/EduPulse/forks"><img alt="Forks" src="https://img.shields.io/github/forks/Vignesh1231234/EduPulse?style=for-the-badge&logo=github"></a>
  <a href="https://github.com/Vignesh1231234/EduPulse/issues"><img alt="Issues" src="https://img.shields.io/github/issues/Vignesh1231234/EduPulse?style=for-the-badge&logo=github"></a>
  <a href="https://github.com/Vignesh1231234/EduPulse/commits"><img alt="Last commit" src="https://img.shields.io/github/last-commit/Vignesh1231234/EduPulse?style=for-the-badge&logo=github"></a>
  <a href="https://github.com/Vignesh1231234/EduPulse/blob/main/LICENSE"><img alt="License" src="https://img.shields.io/github/license/Vignesh1231234/EduPulse?style=for-the-badge"></a>
</p>

## 🎬 Project showcase

_No project photos/videos found in this repo yet. Add real screenshots or a short recording here when available._

<!-- readme-polish:end -->

**A student dashboard for attendance, marks, assignments, and projects.**

[Quick start](#quick-start) · [Screenshots](#screenshots) · [Project structure](#project-structure) · [MIT License](LICENSE)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="screenshots/01-dashboard.png">
  <img src="assets/edupulse-demo.gif" width="850" alt="EduPulse walkthrough showing the dashboard, attendance calendar, marks, assignments, and projects.">
</picture>

The walkthrough uses the app’s built-in sample records.

## What you can do

| View | What it does |
| --- | --- |
| **Dashboard** | See attendance trends, upcoming deadlines, and subject performance. |
| **Attendance** | Mark days present, late, or absent and filter the calendar by subject. |
| **Marks** | Record scores and compare performance across subjects. |
| **Assignments** | Add deadlines, filter by status, and mark work submitted. |
| **Projects** | Track checklist completion and project progress. |

## Quick start

Clone the repository, then open `index.html` in your browser.

```powershell
git clone https://github.com/Vignesh1231234/EduPulse.git
cd EduPulse
Start-Process .\index.html
```

For a consistent browser storage origin, serve the folder locally with `python -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). EduPulse stores edits in browser local storage. Clearing that storage removes saved edits. The app uses plain HTML, CSS, and JavaScript, with Google Fonts for typography.

## Screenshots

![EduPulse dashboard with attendance trends and upcoming deadlines](screenshots/01-dashboard.png)

| Attendance | Marks |
| --- | --- |
| [![Attendance calendar](screenshots/02-attendance.png)](screenshots/02-attendance.png) | [![Marks and performance](screenshots/03-marks.png)](screenshots/03-marks.png) |

| Assignments | Projects |
| --- | --- |
| [![Assignment tracker](screenshots/04-assignments.png)](screenshots/04-assignments.png) | [![Project board](screenshots/05-projects.png)](screenshots/05-projects.png) |

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | App shell and navigation containers |
| `css/styles.css` | Layout, theme, and responsive styles |
| `js/app.js` | Views, routing, and interactions |
| `js/data.js` | Sample records, calculations, and browser persistence |
| `js/charts.js` | SVG charts |

Released under the [MIT License](LICENSE).

<!-- readme-detail:start -->
## 🧩 Detailed project map

<table>
  <tr>
    <td width="42%" align="center">
      <img src="assets/readme-polish-banner.svg" alt="Animated EduPulse project banner" width="100%">
    </td>
    <td width="58%" valign="middle">
      <h3>EduPulse</h3>
      <p><b>GitHub repo:</b> <a href="https://github.com/Vignesh1231234/EduPulse">Vignesh1231234/EduPulse</a><br><b>Default branch:</b> <code>main</code></p>
      <p>This section is generated from <b>real repository contents</b>; no fake screenshots, videos, tests, licenses, or commands are added.</p>
    </td>
  </tr>
</table>

### 🔎 What to inspect first

**README files found**
- `README.md`

**Source / docs / asset directories found**
- `assets`
- `screenshots`

**Build / project manifests found**
- _None found in this repo._

**License files found**
- `LICENSE`

### 🎬 Photos, videos, and animation

**Generated animation**
- `assets/readme-polish-banner.svg` — GitHub-safe animated SVG banner, with `prefers-reduced-motion` support.

**Real project photos / videos already in the repo** (6 found)
- `assets/edupulse-demo.gif`
- `screenshots/01-dashboard.png`
- `screenshots/02-attendance.png`
- `screenshots/03-marks.png`
- `screenshots/04-assignments.png`
- `screenshots/05-projects.png`

**Rule:** real attached photos/videos are referenced only when present; repos without source media keep a “add real screenshot/recording” note instead of fabricated media.

### 🚀 Review flow

1. Start with this repo's original **README.md** and `docs/`.
2. Inspect the actual source/manifests listed above.
3. Use the repo's own documented install / build / test commands; nothing here invents commands.
4. Check `git diff`, run tests, and review media paths before publishing.

### ✅ Review checklist

- [ ] README stays accurate after adding badges/media/animation
- [ ] No fake screenshots, recordings, CI status, license, or install commands
- [ ] Real photos/videos are committed in-repo and linked with working relative paths
- [ ] Animated SVG is valid XML and respects `prefers-reduced-motion`
- [ ] `git diff --check` is clean
<!-- readme-detail:end -->
