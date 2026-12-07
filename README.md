# DE 501 — Data Engineering Practicum

A self-paced, university-style course app for an MRI technologist moving into data engineering. Twelve weeks, 63 lessons, and one capstone project: **IODP**, an imaging operations data platform built with Python, PostgreSQL, dbt, Airflow and Metabase.

The site is a static app — plain HTML, CSS and JavaScript, no build step, no dependencies — so it deploys directly to GitHub Pages.

## What's inside

| Path | What it is |
| --- | --- |
| `index.html` | App shell |
| `assets/css/styles.css` | All styling |
| `assets/js/app.js` | Router, markdown renderer, progress, quizzes |
| `assets/js/course.js` | Course map: modules, lessons, outcomes, toolchain |
| `assets/js/quizzes.js` | Module check question bank |
| `assets/js/extras.js` | Glossary and reference shelf |
| `assets/content/m*.txt` | Lesson bodies, one file per module |
| `starter/` | Skeleton project for the capstone (compose, Makefile, dbt config) |

Progress, quiz scores and capstone checkboxes are stored in the browser's `localStorage` — nothing is sent anywhere, and there is no backend.

## Run it locally

The lesson bodies are fetched at runtime, so `file://` will not work. Serve the folder over HTTP:

```bash
# Python 3
python -m http.server 8000

# or Node
npx serve .

# or Bun
bunx serve .
```

Then open <http://localhost:8000>.

## Deploy to GitHub Pages

### Option A — project site (recommended)

1. Create a repository, e.g. `de501-course`.
2. Push this folder:

   ```bash
   git init
   git add .
   git commit -m "DE 501 course app"
   git branch -M main
   git remote add origin git@github.com:<you>/de501-course.git
   git push -u origin main
   ```

3. In the repository: **Settings → Pages → Build and deployment**.
   - Source: **Deploy from a branch**
   - Branch: **main**, folder: **/ (root)**
4. Wait for the deployment, then open `https://<you>.github.io/de501-course/`.

`.nojekyll` is already present, so GitHub serves the `assets/` folder as-is (Jekyll would otherwise ignore paths beginning with an underscore).

### Option B — user site

Name the repository `<you>.github.io`, push, and the site is served at `https://<you>.github.io/`. No Pages configuration is needed.

### Using a custom domain

Add a `CNAME` file containing your domain at the repository root, then configure the DNS record with your registrar.

## Add or edit content

- **Lessons** live in `assets/content/m<NN>.txt`. Each lesson starts with a header line:

  ```
  === m04l3 | CSV, JSONL, and Parquet | 24
  ```

  Everything after the header until the next `=== ` is the lesson body in Markdown. Supported: headings, paragraphs, lists, task lists (`- [ ]`), tables, blockquotes, fenced code blocks with an optional `title="path"`, inline code, bold, italic and links.

- **Callouts** use a blockquote with a marker: `> [!tip]`, `> [!warn]`, `> [!note]`, `> [!lab]`, `> [!quiz]`, `> [!key]`, `> [!read]`.

- **Modules and lesson ordering** live in `assets/js/course.js`; the lesson id in the file header must match the id in `course.js`.

- **Quizzes** live in `assets/js/quizzes.js`, keyed by module id.

- **Glossary and reference links** live in `assets/js/extras.js`.

When you change a JS or CSS file, bump the `?v=` number on its tag in `index.html` so browsers and the GitHub Pages CDN serve the new copy instead of a cached one.

To reset your progress in the browser console:

```js
DE501.reset()
```

## Starter project

`starter/` is a working skeleton for the capstone: Docker Compose for Postgres and Metabase, a Makefile, initial schemas, a dbt project config and a profiles example. Copy it to begin:

```bash
cp -r starter ../iodp && cd ../iodp
cp .env.example .env
make up
```

It deliberately does **not** contain the lab solutions — writing the generator, loader, models and DAG is the course.

## Notes

- All course data is synthetic. No patient data, no PHI, nothing derived from a real hospital system.
- About 30 hours of guided lessons plus 40–60 hours of capstone building: roughly 6–8 hours a week over twelve weeks. Module 13 explains how to compress it if you have less time.
- The course pins Airflow 2.10.x and dbt-core 1.9.x for reproducibility. Concepts transfer to newer versions and other orchestrators.
