/* DE 501 — course map. Lesson bodies live in assets/content/<moduleId>.txt */

window.COURSE = {
  meta: {
    code: 'DE 501',
    title: 'Data Engineering Practicum',
    subtitle: 'From MRI technologist to pipeline engineer',
    tagline: 'A twelve-week, project-first course for clinicians who already think in systems. Start with the toolchain, refresh SQL and Python through real work, then build one complete orchestrated platform — ingestion, warehouse models, dbt, Airflow, tests, and a dashboard — and finish with a portfolio piece you can defend in an interview.',
    description: 'DE 501 is a self-paced practicum that takes an experienced healthcare professional from "I know some SQL and Python" to a working data engineer. Every module contributes a piece of one capstone project: an imaging-department operations platform built with Postgres, dbt, Airflow and Metabase, all running locally in Docker and deployable to the cloud.',
    level: 'Intermediate — built for clinicians, analysts and technicians, not CS graduates',
    prereqs: [
      'Comfort with basic SQL: you can SELECT, filter, and you have used GROUP BY at least once.',
      'Some Python: variables, lists, dicts, functions, and you can install a package.',
      'A computer (Windows, macOS or Linux) with 8 GB RAM and 20 GB free disk. No GPU needed.',
      'No prior experience with Docker, dbt, Airflow, Git, or cloud platforms is assumed — those are taught here.',
      'About 30 hours of guided lessons plus 40–60 hours of capstone building. Spread over twelve weeks that is roughly 6–8 hours a week.'
    ],
    outcomes: [
      { title: 'Model data deliberately', body: 'Pick a grain, design facts and dimensions, and defend the layout with a schema diagram and written assumptions — the difference between a table and a model.' },
      { title: 'Build a reliable pipeline', body: 'Write idempotent ingestion that can rerun safely, land immutable raw data, and transform it with version-controlled dbt models that a reviewer can read.' },
      { title: 'Orchestrate and observe', body: 'Schedule the whole thing in Airflow with retries, alerts, backfills, and quality gates that fail loudly before bad data reaches a dashboard.' },
      { title: 'Answer questions with data', body: 'Turn an operational question ("are we losing scanner hours?") into a defined metric, a tested model, and a dashboard tile someone would actually act on.' },
      { title: 'Operate like an engineer', body: 'Use Git, branches, CI, secrets management and documentation as daily habits rather than afterthoughts.' },
      { title: 'Speak the language', body: 'Explain lineage, freshness, SCD2, incremental strategy, and cost trade-offs in plain English — the vocabulary that carries you through interviews.' }
    ],
    tools: [
      { name: 'PostgreSQL', why: 'The warehouse for the course. Real SQL, real constraints, and the same skills transfer to Snowflake, BigQuery and Redshift.' },
      { name: 'Python 3.12 + uv', why: 'Ingestion, generators, and glue code. uv replaces the pip/venv ceremony with one tool.' },
      { name: 'Docker Compose', why: 'Runs Postgres, Airflow and Metabase on your laptop with one command, and makes "works on my machine" a non-issue.' },
      { name: 'dbt', why: 'SQL transformations as version-controlled models with tests, docs and lineage. The single most requested transformation tool.' },
      { name: 'Apache Airflow', why: 'Scheduling, retries, dependencies, backfills. The orchestration vocabulary most job postings use.' },
      { name: 'Metabase', why: 'A BI tool you can stand up in ten minutes, so your pipeline ends in something a human can look at.' },
      { name: 'Git + GitHub', why: 'How work is reviewed, reverted and shipped. Also how you host this course and your portfolio.' },
      { name: 'DuckDB', why: 'A single-file analytical database for fast local experiments when you do not want to start Postgres.' },
      { name: 'GitHub Actions', why: 'Free CI to run dbt tests on every push — the smallest possible taste of production engineering.' }
    ],
    assessment: [
      { name: 'Weekly labs', weight: 40, note: 'Did the thing run, and can you explain the choices? Each lab ends with a short "prove it" step.' },
      { name: 'Module checks', weight: 15, note: 'A short quiz (3–4 questions) at the end of each module. Aim for 80% before moving on.' },
      { name: 'Capstone milestones', weight: 30, note: 'Six milestones, each with a checklist. Graded against the rubric in Module 13.' },
      { name: 'Demo + written README', weight: 15, note: 'A five-minute walkthrough and a README that a stranger could follow to run your project.' }
    ]
  },

  modules: [
    {
      id: 'm00', chip: 'Start', label: 'Module 0 · Orientation',
      title: 'Orientation: the job, the project, the setup',
      blurb: 'What data engineers actually do all day, the exact platform you will build, and a working toolchain by the end of the week.',
      why: 'Most people who fail a career transition do not fail on syntax. They fail because they cannot picture the destination, so they study randomly. Three lessons fix that.',
      outcomes: [
        'Describe the data engineering role and where it sits between analysts, scientists and platform teams',
        'Explain the IODP capstone end to end, including what "done" means',
        'Have a working toolchain: Python, Git, Docker and a database you can query'
      ],
      lessons: [
        { id: 'm00l1', title: 'What data engineers actually do', minutes: 18 },
        { id: 'm00l2', title: 'The capstone: one pipeline, end to end', minutes: 20 },
        { id: 'm00l3', title: 'Set up your workstation', minutes: 35, kind: 'lab' }
      ]
    },
    {
      id: 'm01', chip: 'W1', label: 'Module 1 · Week 1',
      title: 'Foundations: CLI, Git, Docker, repo anatomy',
      blurb: 'The three tools every data engineer touches before lunch, and the repository layout that keeps a project from turning into a folder of mystery scripts.',
      why: 'A pipeline is a software project that happens to move data. If you cannot navigate a shell, version a change, or start a container, every later module costs twice as much.',
      outcomes: [
        'Move around a filesystem and chain commands without a GUI',
        'Commit, branch, diff and revert with Git, and push to GitHub',
        'Run Postgres in a container and connect to it with psql',
        'Lay out a data project so other people can find things'
      ],
      lessons: [
        { id: 'm01l1', title: 'The command line for data work', minutes: 22 },
        { id: 'm01l2', title: 'Git and GitHub without fear', minutes: 24 },
        { id: 'm01l3', title: 'Docker: containers you can throw away', minutes: 26 },
        { id: 'm01l4', title: 'Lab: scaffold the project repo', minutes: 22, kind: 'lab' }
      ]
    },
    {
      id: 'm02', chip: 'W2', label: 'Module 2 · Week 2',
      title: 'SQL refresher I: querying, filtering, joining',
      blurb: 'Rebuild your SQL on a mental model of how the engine executes a query, not on memorised syntax. Then attack ten real queries against exam data.',
      why: 'SQL is the operating language of the job. You already write it — this week makes it precise, so joins stop surprising you and NULLs stop silently breaking metrics.',
      outcomes: [
        'Read a query in logical execution order and predict its result',
        'Explain inner, left, full and cross joins with the row counts each produces',
        'Handle NULLs deliberately in filters, joins and aggregates',
        'Use CTEs to break a hard question into readable steps'
      ],
      lessons: [
        { id: 'm02l1', title: 'How a SQL engine thinks', minutes: 20 },
        { id: 'm02l2', title: 'SELECT, WHERE, GROUP BY, HAVING', minutes: 25 },
        { id: 'm02l3', title: 'Joins, set logic, and the NULL trap', minutes: 26 },
        { id: 'm02l4', title: 'Lab: ten queries on exam data', minutes: 45, kind: 'lab' }
      ]
    },
    {
      id: 'm03', chip: 'W3', label: 'Module 3 · Week 3',
      title: 'SQL refresher II: windows, dates, performance',
      blurb: 'The analytical SQL that separates a report writer from a data engineer: window functions, time arithmetic, conditional aggregation, and reading a query plan.',
      why: 'Almost every metric a hospital actually cares about — p90 turnaround, rolling 7-day no-show rate, rank within room — is a window function or a date spine. This is the highest-leverage SQL week in the course.',
      outcomes: [
        'Write rankings, running totals and lag/lead comparisons with window functions',
        'Do correct date bucketing, interval arithmetic and time-zone conversion',
        'Pivot with conditional aggregation and build a date spine',
        'Read EXPLAIN output and know when an index will help'
      ],
      lessons: [
        { id: 'm03l1', title: 'Window functions that matter', minutes: 28 },
        { id: 'm03l2', title: 'Dates, intervals, and time zones', minutes: 22 },
        { id: 'm03l3', title: 'Conditional aggregation and pivots', minutes: 24 },
        { id: 'm03l4', title: 'Lab: throughput and turnaround metrics', minutes: 45, kind: 'lab' }
      ]
    },
    {
      id: 'm04', chip: 'W4', label: 'Module 4 · Week 4',
      title: 'Python refresher for data work',
      blurb: 'From scripts that work once to modules you can schedule: typed functions, proper logging, file formats, pandas patterns, HTTP with retries, and tests.',
      why: 'Your pipeline will be scheduled and rerun thousands of times without you watching. That demands error handling, logging and tests — the parts self-taught Python usually skips.',
      outcomes: [
        'Set up a reproducible project with uv and a lockfile',
        'Write small typed functions with clear boundaries instead of one long script',
        'Read and write CSV, JSONL and Parquet confidently',
        'Use pandas for transforms without the common memory and dtype footguns',
        'Call an HTTP API with timeouts, retries and pagination',
        'Write a pytest test that catches a real bug'
      ],
      lessons: [
        { id: 'm04l1', title: 'Project setup with uv', minutes: 20 },
        { id: 'm04l2', title: 'Types, functions, errors, logging', minutes: 26 },
        { id: 'm04l3', title: 'CSV, JSONL, and Parquet', minutes: 24 },
        { id: 'm04l4', title: 'pandas patterns that scale', minutes: 26 },
        { id: 'm04l5', title: 'HTTP, retries, and secrets', minutes: 24 },
        { id: 'm04l6', title: 'Lab: generate the imaging dataset', minutes: 50, kind: 'lab' }
      ]
    },
    {
      id: 'm05', chip: 'W5', label: 'Module 5 · Week 5',
      title: 'Data modeling and the warehouse',
      blurb: 'Grain, facts, dimensions, history, and the raw/staging/marts layering that makes every later tool easier to use.',
      why: 'This is the intellectual core of the job. Tools change every three years; the ability to model a business process into tables that answer questions correctly does not.',
      outcomes: [
        'State the grain of any table in one sentence',
        'Design a star schema for an operational process and justify each dimension',
        'Choose between overwrite, append and SCD2 history for a dimension',
        'Explain what belongs in raw, staging and marts, and why the layers are not optional'
      ],
      lessons: [
        { id: 'm05l1', title: 'Grain is the whole game', minutes: 22 },
        { id: 'm05l2', title: 'Facts, dimensions, star schemas', minutes: 26 },
        { id: 'm05l3', title: 'History and slowly changing dimensions', minutes: 24 },
        { id: 'm05l4', title: 'Layering: raw to staging to marts', minutes: 22 },
        { id: 'm05l5', title: 'Lab: design the IODP schema', minutes: 45, kind: 'lab' }
      ]
    },
    {
      id: 'm06', chip: 'W6', label: 'Module 6 · Week 6',
      title: 'Ingestion and EL',
      blurb: 'Getting data in without corrupting it: batch versus streaming, idempotent loads, watermarks, file formats, and safe API consumption.',
      why: 'Ingestion is where pipelines break at 3 a.m. Half-written files, duplicated rows and timezone bugs all enter here. Idempotency is the habit that saves you.',
      outcomes: [
        'Choose batch, micro-batch or streaming for a given requirement',
        'Write a loader that can be rerun any number of times with the same result',
        'Land immutable raw data with metadata for lineage and replay',
        'Handle API pagination, rate limits and credential hygiene'
      ],
      lessons: [
        { id: 'm06l1', title: 'Batch, micro-batch, streaming', minutes: 22 },
        { id: 'm06l2', title: 'Idempotency and incremental loads', minutes: 28 },
        { id: 'm06l3', title: 'Formats and loading into Postgres', minutes: 24 },
        { id: 'm06l4', title: 'APIs, pagination, rate limits', minutes: 22 },
        { id: 'm06l5', title: 'Lab: the idempotent loader', minutes: 50, kind: 'lab' }
      ]
    },
    {
      id: 'm07', chip: 'W7', label: 'Module 7 · Week 7',
      title: 'Transformations with dbt I',
      blurb: 'Turn a folder of SQL files into a tested, documented, dependency-aware project: sources, staging models, ref(), materializations, tests and docs.',
      why: 'dbt is the de facto standard for SQL transformation. Learning it means your transformations become reviewable code with lineage, not scripts that only you can run.',
      outcomes: [
        'Explain what dbt does and does not do',
        'Configure a project, connection profile and source definitions',
        'Write layered staging and dimension models that use ref()',
        'Choose a materialization deliberately and add tests and descriptions'
      ],
      lessons: [
        { id: 'm07l1', title: 'Why dbt exists', minutes: 20 },
        { id: 'm07l2', title: 'Project anatomy and sources', minutes: 24 },
        { id: 'm07l3', title: 'ref(), the DAG, and materializations', minutes: 26 },
        { id: 'm07l4', title: 'Tests and docs in dbt', minutes: 22 },
        { id: 'm07l5', title: 'Lab: staging and dimension models', minutes: 50, kind: 'lab' }
      ]
    },
    {
      id: 'm08', chip: 'W8', label: 'Module 8 · Week 8',
      title: 'dbt II: incremental, snapshots, macros',
      blurb: 'The production half of dbt: incremental models that do not duplicate, snapshots for history, Jinja macros, and exposures that connect models to dashboards.',
      why: 'Full refresh is fine at a thousand rows and impossible at a hundred million. Incremental strategy and snapshots are the two skills that show up in senior-level interviews.',
      outcomes: [
        'Write an incremental model with a correct unique key and lookback window',
        'Capture SCD2 history with dbt snapshots',
        'Write a reusable Jinja macro and use a package',
        'Declare exposures and read the lineage graph'
      ],
      lessons: [
        { id: 'm08l1', title: 'Incremental models', minutes: 26 },
        { id: 'm08l2', title: 'Snapshots and history', minutes: 22 },
        { id: 'm08l3', title: 'Jinja, macros, packages', minutes: 24 },
        { id: 'm08l4', title: 'Lab: build the marts', minutes: 50, kind: 'lab' }
      ]
    },
    {
      id: 'm09', chip: 'W9', label: 'Module 9 · Week 9',
      title: 'Orchestration with Airflow',
      blurb: 'Stop running things by hand. Dependencies, schedules, retries, backfills, alerting — and the operational habits that make a DAG trustworthy.',
      why: 'An unscheduled pipeline is a demo. Orchestration is what turns your models into a system that produces numbers every morning whether or not you remember to run it.',
      outcomes: [
        'Describe Airflow’s scheduler, webserver, metadata database and executor',
        'Write a DAG with Python operators and dbt/Bash tasks and correct dependencies',
        'Explain catchup, backfills and idempotent task design',
        'Add retries, timeouts and failure alerts'
      ],
      lessons: [
        { id: 'm09l1', title: 'Orchestration and Airflow’s model', minutes: 22 },
        { id: 'm09l2', title: 'Your first DAG', minutes: 26 },
        { id: 'm09l3', title: 'Schedules, catchup, backfills', minutes: 24 },
        { id: 'm09l4', title: 'Retries, alerts, XComs, boundaries', minutes: 22 },
        { id: 'm09l5', title: 'Lab: the daily pipeline DAG', minutes: 50, kind: 'lab' }
      ]
    },
    {
      id: 'm10', chip: 'W10', label: 'Module 10 · Week 10',
      title: 'Data quality and observability',
      blurb: 'Tests that fail before the dashboard lies: schema and value tests, volume and freshness checks, anomaly thresholds, and a runbook for when they fire.',
      why: 'Trust is the product. A dashboard nobody trusts is worse than no dashboard, because people make decisions with it. Quality gates are how you earn that trust.',
      outcomes: [
        'Name the dimensions of data quality and pick tests that map to them',
        'Layer dbt tests, singular tests, and pipeline-level checks sensibly',
        'Define freshness and volume expectations for each mart',
        'Write an incident runbook someone else could follow'
      ],
      lessons: [
        { id: 'm10l1', title: 'Six dimensions of data quality', minutes: 22 },
        { id: 'm10l2', title: 'The data testing pyramid', minutes: 24 },
        { id: 'm10l3', title: 'Freshness, volume, anomalies', minutes: 20 },
        { id: 'm10l4', title: 'Lab: build the quality gate', minutes: 45, kind: 'lab' }
      ]
    },
    {
      id: 'm11', chip: 'W11', label: 'Module 11 · Week 11',
      title: 'Dashboards and analytics engineering',
      blurb: 'From a vague operational question to a defined metric, a tested model, and four dashboard tiles that drive a decision.',
      why: 'This is where your MRI background becomes an unfair advantage: you know what a scanner coordinator actually needs to see at 7 a.m., and most engineers do not.',
      outcomes: [
        'Write a metric definition precise enough to implement',
        'Connect Metabase to Postgres and build filters, questions and a dashboard',
        'Design tiles around decisions rather than around available columns',
        'Avoid the classic BI traps: wrong grain, double counting, vanity charts'
      ],
      lessons: [
        { id: 'm11l1', title: 'From question to metric', minutes: 22 },
        { id: 'm11l2', title: 'Metabase in practice', minutes: 24 },
        { id: 'm11l3', title: 'Lab: the MRI operations dashboard', minutes: 45, kind: 'lab' }
      ]
    },
    {
      id: 'm12', chip: 'W12', label: 'Module 12 · Week 12',
      title: 'Production: cloud, CI/CD, security',
      blurb: 'What changes when the pipeline leaves your laptop: object storage, managed warehouses, secrets, environments, CI on every push, and PHI.',
      why: 'Interviews ask "how would you run this for real?" This module gives you a credible answer, plus the security instincts that healthcare employers require.',
      outcomes: [
        'Map the local stack onto S3/GCS, a managed warehouse and a scheduler',
        'Use branches, environments and CI to test changes before they ship',
        'Apply least privilege, secret management and de-identification basics',
        'Estimate and control cloud cost'
      ],
      lessons: [
        { id: 'm12l1', title: 'The cloud, for data engineers', minutes: 24 },
        { id: 'm12l2', title: 'CI/CD and environments', minutes: 24 },
        { id: 'm12l3', title: 'Security, PII, and healthcare data', minutes: 22 },
        { id: 'm12l4', title: 'Lab: ship it', minutes: 50, kind: 'lab' }
      ]
    },
    {
      id: 'm13', chip: 'Capstone', label: 'Capstone',
      title: 'The capstone: ship IODP',
      blurb: 'The full specification, six milestones, the rubric, a day-by-day build plan, and how to package the result so it gets you interviews.',
      why: 'One finished, documented, orchestrated project beats ten tutorials. This is the artefact the rest of the course has been assembling.',
      outcomes: [
        'Deliver a pipeline that runs end to end from one command',
        'Prove correctness with tests and a documented data model',
        'Present the architecture and trade-offs in five minutes',
        'Publish a README and repo that a hiring manager can evaluate in ten minutes'
      ],
      lessons: [
        { id: 'm13l1', title: 'Capstone spec and architecture', minutes: 25 },
        { id: 'm13l2', title: 'Milestones and rubric', minutes: 20 },
        { id: 'm13l3', title: 'Build walkthrough', minutes: 45 },
        { id: 'm13l4', title: 'Demo, README, portfolio', minutes: 25 }
      ]
    },
    {
      id: 'm14', chip: 'Career', label: 'Career',
      title: 'Career transition: from MRI suite to data team',
      blurb: 'How to translate clinical experience into engineering language, run a 30-60-90 day job search, and answer the interview questions you will actually get.',
      why: 'The technical work is necessary but not sufficient. You also need to explain why a technologist makes a good data engineer — and you have better material for that than you think.',
      outcomes: [
        'Rewrite your résumé around pipelines and outcomes, not duties',
        'Build a targeted application list and a weekly operating rhythm',
        'Answer behavioural and technical questions with structured, specific stories',
        'Use your domain knowledge as a differentiator rather than hiding it'
      ],
      lessons: [
        { id: 'm14l1', title: 'Translating an MRI career', minutes: 22 },
        { id: 'm14l2', title: 'The 30-60-90 job plan', minutes: 20 },
        { id: 'm14l3', title: 'Interview bank: 24 questions', minutes: 40 }
      ]
    }
  ]
};
