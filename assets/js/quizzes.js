/* DE 501 — module checks. answer is the 0-based index of the correct option. */

window.QUIZZES = {
  m00: [
    {
      q: 'Which task best describes the core of a data engineering job?',
      options: [
        'Building charts and dashboards for executives',
        'Moving and reshaping data so that reliable, modelled tables are available to others',
        'Training machine-learning models on company data',
        'Administering servers and installing operating-system patches'
      ],
      answer: 1,
      why: 'Data engineering is the discipline of making data available, correct and timely. Dashboards are the consumer; ML is a consumer; server admin is infrastructure that supports it.'
    },
    {
      q: 'In the IODP capstone, what plays the role of "raw" storage?',
      options: [
        'The dashboard queries',
        'The dbt marts',
        'Immutable landed copies of the source files, kept as they arrived',
        'The Airflow metadata database'
      ],
      answer: 2,
      why: 'Raw (bronze) is the untouched landing zone. Keeping it immutable is what lets you replay and reprocess without asking the source system again.'
    },
    {
      q: 'How much of this course is hands-on?',
      options: [
        'None — it is reading and quizzes only',
        'Only the capstone at the end',
        'Roughly half: every week has a lab that produces working code',
        'Only the SQL modules'
      ],
      answer: 2,
      why: 'Reading builds the model; labs build the skill. Every module ends in a lab whose output feeds the capstone.'
    }
  ],

  m01: [
    {
      q: 'Which Git command sequence correctly saves and shares a change?',
      options: [
        'git push, then git commit, then git add',
        'git add, then git commit, then git push',
        'git commit, then git add, then git pull',
        'git save, then git upload'
      ],
      answer: 1,
      why: 'Stage (add), record (commit), then share (push). Committing before staging means the change is not included.'
    },
    {
      q: 'A container is best described as…',
      options: [
        'A lightweight virtual machine with its own kernel',
        'A packaged filesystem plus process, isolated from the host but sharing its kernel',
        'A synonym for a virtual environment',
        'A cloud server'
      ],
      answer: 1,
      why: 'Containers share the host kernel and isolate the filesystem, process tree and network. That is why they start in milliseconds and why a Linux image will not run natively on a Windows kernel without a VM layer.'
    },
    {
      q: 'Why does the course put raw, staging and marts in separate schemas?',
      options: [
        'To make queries slower but safer',
        'So each layer has one job: land untouched data, clean and type it, then model it for consumption',
        'Because Postgres requires three schemas',
        'To save disk space'
      ],
      answer: 1,
      why: 'Separation gives you replayability (raw), a single place for cleaning logic (staging) and stable, documented interfaces for consumers (marts).'
    },
    {
      q: 'What does `docker compose down -v` do that `docker compose down` does not?',
      options: [
        'Stops the containers faster',
        'Also removes named volumes, deleting database data',
        'Removes the images',
        'Removes the compose file'
      ],
      answer: 1,
      why: 'The -v flag drops volumes. Useful when you want a clean database, dangerous when you wanted to keep it.'
    }
  ],

  m02: [
    {
      q: 'In logical execution order, which clause runs first?',
      options: ['SELECT', 'FROM', 'GROUP BY', 'ORDER BY'],
      answer: 1,
      why: 'FROM (and JOIN) determine the rows, then WHERE filters, then GROUP BY aggregates, then HAVING, then SELECT, then ORDER BY, then LIMIT. That is why a SELECT alias is not available in WHERE.'
    },
    {
      q: '`WHERE status <> \'cancelled\'` silently drops some rows. Why?',
      options: [
        'NULL comparisons evaluate to UNKNOWN, and WHERE only keeps TRUE rows',
        'The column must be indexed for <> to work',
        'Postgres treats cancelled rows as uppercase',
        'Because <> is not valid SQL'
      ],
      answer: 0,
      why: 'Rows where status IS NULL produce UNKNOWN, which WHERE discards. Write `status IS DISTINCT FROM \'cancelled\'` or add `OR status IS NULL`.'
    },
    {
      q: 'A LEFT JOIN from 100 exams to a table with 3 matching rows per exam returns how many rows?',
      options: ['100', '300', 'More than 300', 'It depends on the WHERE clause only'],
      answer: 1,
      why: 'A left join keeps every left row and multiplies it by matches: 100 × 3 = 300. This fan-out is the number one cause of inflated sums.'
    },
    {
      q: 'What does COUNT(*) count that COUNT(column) does not?',
      options: [
        'Only distinct values',
        'Rows, including rows where that column is NULL',
        'Nothing — they are identical',
        'Only rows matching the WHERE clause'
      ],
      answer: 1,
      why: 'COUNT(column) skips NULLs. This is why a column with missing values can look like it has fewer records than the table really holds.'
    }
  ],

  m03: [
    {
      q: 'Which window function gives the previous exam’s start time within a room?',
      options: ['ROW_NUMBER()', 'LAG(scan_start) OVER (PARTITION BY room ORDER BY scan_start)', 'RANK()', 'LEAD(scan_start) OVER (ORDER BY room)'],
      answer: 1,
      why: 'LAG looks backwards within an ordered partition. LEAD looks forward; ROW_NUMBER and RANK number rows without giving you the value.'
    },
    {
      q: 'You need the 90th percentile of exam duration per protocol. Which is the standard approach?',
      options: [
        'AVG(duration) GROUP BY protocol',
        'PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY duration)',
        'MAX(duration) GROUP BY protocol',
        'COUNT(*) FILTER (WHERE duration > 0)'
      ],
      answer: 1,
      why: 'PERCENTILE_CONT interpolates a value at 0.9. Averages hide the tail, and the tail is the operational problem you care about.'
    },
    {
      q: 'Why build a date spine (a row per calendar day) before charting daily counts?',
      options: [
        'It makes the query shorter',
        'Days with no exams would otherwise be missing, creating fake trends and wrong averages',
        'Postgres cannot group by date without it',
        'It is required for window functions'
      ],
      answer: 1,
      why: 'Gaps in a time series distort rolling averages and charts. Joining to a complete calendar makes zero-volume days explicit.'
    },
    {
      q: 'A query filtering `WHERE room = \'MRI-2\'` is slow on 10 million rows. What is the cheapest first fix?',
      options: [
        'Add a B-tree index on room',
        'Rewrite it using a CTE',
        'Enable a bigger work_mem',
        'Convert the table to a view'
      ],
      answer: 0,
      why: 'Selective equality filters benefit from an index. Check with EXPLAIN ANALYZE first, and note that an index on a low-cardinality column across a large share of rows may not be used.'
    }
  ],

  m04: [
    {
      q: 'Why commit a lockfile (uv.lock) to Git?',
      options: [
        'It makes installs faster',
        'It pins exact dependency versions so your machine, CI and production resolve identically',
        'It replaces requirements.txt',
        'It stores environment variables'
      ],
      answer: 1,
      why: 'The lockfile is the reproducibility contract. Without it, a transitive dependency can change and break your pipeline at 4 a.m.'
    },
    {
      q: 'Which is the main reason to log instead of print?',
      options: [
        'Logs are faster',
        'Logs carry level, timestamp and module, and can be routed or silenced by configuration',
        'print is deprecated',
        'Logs are stored in the database automatically'
      ],
      answer: 1,
      why: 'In a scheduled job, log levels and metadata are how you filter signal from noise when something fails at 3 a.m.'
    },
    {
      q: 'What is a key advantage of Parquet over CSV for a pipeline landing zone?',
      options: [
        'It is human readable',
        'It stores typed columns with compression and can be read column-by-column',
        'It supports multiple tables per file',
        'It requires no schema'
      ],
      answer: 1,
      why: 'Columnar storage plus embedded schema means faster scans, smaller files and no dtype guessing. CSV remains valuable for interchange and debugging.'
    },
    {
      q: 'Which pandas operation most reliably causes a SettingWithCopyWarning?',
      options: [
        'Chained assignment on a slice, like df[df.a > 1][\'b\'] = 0',
        'Using .loc with explicit rows and columns',
        'Calling df.copy() before modifying',
        'Grouping then aggregating'
      ],
      answer: 0,
      why: 'Chained indexing may modify a temporary copy. Assign through a single .loc[row_indexer, col_indexer] call instead.'
    }
  ],

  m05: [
    {
      q: 'The grain of a fact table is…',
      options: [
        'The number of columns',
        'The business event that one row represents',
        'The primary key data type',
        'The table’s update frequency'
      ],
      answer: 1,
      why: 'Grain is the one-sentence definition of a row. Every measure and foreign key must be valid at that grain; if they are not, you have mixed grains.'
    },
    {
      q: 'Which pair is a conformed dimension and its fact?',
      options: [
        'dim_room and fct_exams (both keyed on room_id)',
        'stg_exams and raw_exams',
        'fct_exams and mart_throughput',
        'dim_date and dim_room'
      ],
      answer: 0,
      why: 'A dimension describing the room, joined to a fact at exam grain on room_id, is the canonical star-schema pattern.'
    },
    {
      q: 'A scanner’s room assignment changes over time and you must report utilisation as-of each exam date. Which approach fits?',
      options: [
        'Overwrite the room record',
        'SCD Type 2 with valid_from / valid_to and is_current',
        'Delete and reload the dimension nightly',
        'Add the room name as free text on the fact'
      ],
      answer: 1,
      why: 'SCD2 preserves history so a historical fact joins to the attribute value that was true at that time. Overwriting rewrites history.'
    },
    {
      q: 'Why should staging models be one-to-one with source tables?',
      options: [
        'It reduces storage',
        'It gives one place for renaming, casting and deduplication, so downstream models never re-clean the same source',
        'dbt requires it',
        'It avoids using joins'
      ],
      answer: 1,
      why: 'Staging is the cleaning layer: rename, cast, dedupe, standardise. Keeping it 1:1 makes the logic auditable and reusable.'
    }
  ],

  m06: [
    {
      q: 'An ingestion task is idempotent when…',
      options: [
        'It runs quickly',
        'Running it twice leaves the same final state as running it once',
        'It never fails',
        'It only inserts new rows'
      ],
      answer: 1,
      why: 'Idempotency means reruns and retries are safe. It is usually achieved with a delete-then-insert of a partition, or an upsert on a natural key.'
    },
    {
      q: 'What is the safest pattern for a daily batch load into a raw table?',
      options: [
        'Append rows and fix duplicates later',
        'Write to a staging table or temp file, validate, then swap or upsert atomically',
        'TRUNCATE the whole table each run',
        'Insert with a random surrogate key'
      ],
      answer: 1,
      why: 'Atomic replace of the affected slice avoids half-loaded days. Appending without a key guarantees duplicate problems.'
    },
    {
      q: 'Why keep the original source file in a raw layer even after loading it?',
      options: [
        'It is required by dbt',
        'So you can replay, audit and debug without re-fetching from a source you may not control',
        'To save money on the warehouse',
        'Because Postgres cannot store parsed rows'
      ],
      answer: 1,
      why: 'Raw immutability is your undo button and your audit trail. Sources change, APIs expire, and bugs need reprocessing.'
    },
    {
      q: 'An API returns 500 records per page and has a rate limit of 60 requests/minute. What must your client handle?',
      options: [
        'Nothing special',
        'Pagination until exhaustion, retry with backoff on 429/5xx, and a max-page guard',
        'Only authentication',
        'Parallel requests to finish faster'
      ],
      answer: 1,
      why: 'Follow the next-page cursor, respect rate limits with exponential backoff and jitter, and cap iterations so a broken cursor cannot loop forever.'
    }
  ],

  m07: [
    {
      q: 'What does dbt actually do?',
      options: [
        'Extract data from APIs',
        'Compile and run templated SELECT statements in dependency order, then test and document the results',
        'Store data in its own database',
        'Schedule jobs'
      ],
      answer: 1,
      why: 'dbt is an ELT transform tool: it compiles SQL/Jinja into runnable statements, orders them by ref() dependencies, and applies tests and docs. Extraction and scheduling are other tools’ jobs.'
    },
    {
      q: '`ref(\'stg_exams\')` gives you more than the table name. What?',
      options: [
        'A cached result set',
        'A dependency edge so dbt builds models in the right order and can resolve environment-specific schemas',
        'Automatic indexing',
        'Row-level security'
      ],
      answer: 1,
      why: 'ref() builds the DAG and resolves the relation per target, which is how dev and prod can coexist in one database.'
    },
    {
      q: 'Which materialization is the sensible default for a staging model on a small source?',
      options: ['incremental', 'table', 'view', 'ephemeral'],
      answer: 2,
      why: 'Views are cheap to create and always current. Move to table for expensive-to-compute models that many consumers hit, and incremental for large append-heavy facts.'
    },
    {
      q: 'A dbt `unique` test on exam_id fails. What does that tell you?',
      options: [
        'The column is missing',
        'There are duplicate rows at the declared grain, so downstream sums will double count',
        'The test is misconfigured',
        'dbt could not connect'
      ],
      answer: 1,
      why: 'A failing unique test on the key is a grain violation — the most consequential class of modelling bug.'
    }
  ],

  m08: [
    {
      q: 'An incremental model needs which two things to be correct?',
      options: [
        'A unique key and a filter that selects only new or changed rows',
        'An index and a view',
        'A macro and a snapshot',
        'A seed file and a schema test'
      ],
      answer: 0,
      why: 'The unique_key handles merges; the is_incremental filter limits the source scan. Miss the filter and you reload everything; miss the key and you duplicate.'
    },
    {
      q: 'What does a dbt snapshot produce?',
      options: [
        'A backup copy of the database',
        'A table with one row per version of a record, with valid_from/valid_to (SCD2)',
        'A compressed archive of models',
        'A list of failing tests'
      ],
      answer: 1,
      why: 'Snapshots implement SCD2 history by comparing source rows on tracked columns and closing old versions.'
    },
    {
      q: 'Why add a small negative lookback window to an incremental filter?',
      options: [
        'To make queries faster',
        'Because late-arriving or corrected records may fall behind the watermark',
        'To avoid timezone conversion',
        'To reduce storage cost'
      ],
      answer: 1,
      why: 'Sources are rarely perfectly on time. A 2–3 day lookback plus a merge on the unique key catches late edits without duplicating rows.'
    },
    {
      q: 'What is a dbt exposure?',
      options: [
        'A public schema',
        'A declaration that a dashboard or report depends on specific models, so lineage shows downstream consumers',
        'An external table',
        'A test that fails on null'
      ],
      answer: 1,
      why: 'Exposures make impact analysis possible: change a model, and you can see which dashboards are affected.'
    }
  ],

  m09: [
    {
      q: 'Which Airflow component decides when a DAG should run?',
      options: ['The webserver', 'The scheduler', 'The executor', 'The metadata database'],
      answer: 1,
      why: 'The scheduler parses DAG files, evaluates schedules and dependencies, and queues tasks. The webserver is only the UI.'
    },
    {
      q: 'A task downloads a file, and the worker dies after the download but before the DB load. What makes the retry safe?',
      options: [
        'Increasing the retry count',
        'Making the download idempotent and the load atomic, so re-running the task converges',
        'Using XComs to pass the file',
        'Disabling retries'
      ],
      answer: 1,
      why: 'Retries multiply failures if tasks are not idempotent. Design each task to be rerunnable, not just re-attemptable.'
    },
    {
      q: '`catchup=True` with a daily schedule starting a year ago will…',
      options: [
        'Run one task for today',
        'Create and run one DAG run per scheduled interval since the start date',
        'Skip all past runs',
        'Reset the metadata database'
      ],
      answer: 1,
      why: 'Catchup backfills every missed interval. Useful for reprocessing, expensive if unintended — which is why many teams default catchup to False.'
    },
    {
      q: 'What should cross a task boundary?',
      options: [
        'A full DataFrame of results',
        'A small reference (a path, an id, a row count) — the data itself should live in storage',
        'Database credentials',
        'The Airflow connection object'
      ],
      answer: 1,
      why: 'XComs are stored in the metadata database and are meant for small values. Pass pointers, not payloads.'
    }
  ],

  m10: [
    {
      q: 'Which test catches a metric that is numerically valid but operationally impossible?',
      options: [
        'A not_null test on exam_id',
        'An accepted_values test on status',
        'A volume/range check on daily exam counts against an expected band',
        'A unique test on room_id'
      ],
      answer: 2,
      why: 'Schema tests validate structure and domain; volume and range checks catch pipeline faults that still produce well-formed rows (like only one room reporting).'
    },
    {
      q: 'Where should a freshness check on source data live?',
      options: [
        'Only in the dashboard',
        'As close to the source as possible, plus a dbt source freshness check',
        'In the README',
        'In a monthly email'
      ],
      answer: 1,
      why: 'Catch stale data before it propagates. dbt source freshness plus an Airflow sensor or check at the start of the DAG is the standard pairing.'
    },
    {
      q: 'A quality test fails at 05:12 before the dashboard refresh. The correct default behaviour is…',
      options: [
        'Publish anyway and add a note',
        'Fail the pipeline run, alert, and leave yesterday’s numbers in place',
        'Delete the failing rows',
        'Retry until it passes'
      ],
      answer: 1,
      why: 'Fail closed. Blocking publication protects trust; silent deletion or repeated retries hide a real defect.'
    },
    {
      q: 'What belongs in an incident runbook entry?',
      options: [
        'Only the alert name',
        'Symptom, likely causes, diagnostic queries, owner, and the safe remediation step',
        'A list of all dashboards',
        'The full DAG source'
      ],
      answer: 1,
      why: 'A runbook is for the person on call at 3 a.m. who did not build the pipeline. Symptom → diagnosis → action, with commands.'
    }
  ],

  m11: [
    {
      q: 'Which metric definition is implementable?',
      options: [
        'Scanner efficiency',
        'Exam duration p90 = 90th percentile of (scan_end − scan_start) in minutes, for completed exams, per protocol, excluding cancelled',
        'How busy we are',
        'Throughput score'
      ],
      answer: 1,
      why: 'A usable definition names the population, the calculation, the unit and the exclusions. The others cannot be implemented without another meeting.'
    },
    {
      q: 'Utilisation for a scanner room is best computed as…',
      options: [
        'Exams per day',
        'Sum of in-use minutes divided by available minutes in the period',
        'Average exam duration',
        'Count of technologists'
      ],
      answer: 1,
      why: 'Utilisation is a ratio of used time to available time. Exams per day conflates volume with duration and hides idle gaps.'
    },
    {
      q: 'Your dashboard shows exam counts that are double the source. The most likely cause is…',
      options: [
        'A timezone conversion',
        'A join that fanned out rows before aggregation',
        'A missing index',
        'Too many filters'
      ],
      answer: 1,
      why: 'Fan-out from a one-to-many join inflates counts and sums. Aggregate at the fact grain first, or join to a deduplicated dimension.'
    },
    {
      q: 'What makes a dashboard tile worth keeping?',
      options: [
        'It uses an interesting chart type',
        'Someone can name the decision it changes and the threshold that triggers action',
        'It loads quickly',
        'It shows many dimensions at once'
      ],
      answer: 1,
      why: 'Tiles that do not change behaviour are decoration. Tie each one to an owner and a threshold.'
    }
  ],

  m12: [
    {
      q: 'In a cloud lakehouse, what replaces the local `raw/` folder?',
      options: [
        'A bigger Postgres table',
        'Object storage such as S3 or GCS, with date-partitioned paths',
        'The warehouse’s temp schema',
        'A git repository'
      ],
      answer: 1,
      why: 'Object storage is cheap, durable and decoupled from compute, which is why raw landing zones are usually S3/GCS with partition prefixes.'
    },
    {
      q: 'Why run `dbt build --select state:modified+` in CI on a pull request?',
      options: [
        'To deploy to production automatically',
        'To test only the models a PR changes and everything downstream of them, in an isolated schema',
        'To speed up the scheduler',
        'To generate documentation for users'
      ],
      answer: 1,
      why: 'Slim CI keeps feedback fast and catches downstream breakage before merge, without touching production data.'
    },
    {
      q: 'Your pipeline handles imaging operations data that includes dates of birth. The safest approach is…',
      options: [
        'Keep the identifiers; access is already restricted',
        'Avoid collecting direct identifiers, hash or drop them at ingestion, and document what remains',
        'Email the extract to yourself for backup',
        'Store it unencrypted but rename the column'
      ],
      answer: 1,
      why: 'Minimisation and de-identification at the earliest layer, plus documented handling. Renaming a column is not de-identification, and PHI in email is a reportable incident.'
    },
    {
      q: 'Secrets in a data project should live…',
      options: [
        'In the repo, in a config file, so CI can read them',
        'In environment variables or a secret manager, injected at runtime and never committed',
        'In the DAG source as constants',
        'In the dashboard’s saved questions'
      ],
      answer: 1,
      why: 'Commit a .env.example, never the real .env. Use the platform’s secret store and rotate on exposure.'
    }
  ],

  m13: [
    {
      q: 'What is the minimum definition of "the capstone is done"?',
      options: [
        'The dbt project compiles',
        'One command runs ingestion → models → tests → dashboard refresh, and the result is documented and reproducible',
        'A dashboard exists',
        'All lessons are marked complete'
      ],
      answer: 1,
      why: 'Done means end-to-end, reproducible and documented. Individual pieces working separately is a collection of scripts, not a platform.'
    },
    {
      q: 'Which capstone evidence matters most to a hiring manager?',
      options: [
        'Screenshots of the dashboard only',
        'A README with the architecture, data model, how to run it, and the trade-offs you chose',
        'The number of files in the repo',
        'A list of tools on your résumé'
      ],
      answer: 1,
      why: 'The README is the artefact people actually read. It shows engineering judgement, which is what the interview probes.'
    },
    {
      q: 'During your five-minute demo, what should you spend the most time on?',
      options: [
        'Installing dependencies',
        'The problem, the architecture, one interesting failure you hit and how you fixed it',
        'Every column in every table',
        'The colour scheme of the dashboard'
      ],
      answer: 1,
      why: 'Interviewers remember stories about debugging and decisions. A tool list is forgettable; a specific fix is evidence.'
    },
    {
      q: 'A pipeline passes tests but produces an empty mart on some days. First thing to check?',
      options: [
        'Increase the warehouse size',
        'The join to the date spine or dimension, and the incremental filter’s watermark',
        'The dashboard’s filters',
        'The dbt version'
      ],
      answer: 1,
      why: 'Empty outputs usually mean a join found no match or an incremental filter excluded everything. Both are silent without row-count tests.'
    }
  ],

  m14: [
    {
      q: 'Which résumé line is strongest for a technologist moving into data?',
      options: [
        'Performed MRI scans for 6 years in a busy hospital',
        'Built a Python and dbt pipeline analysing 240k synthetic exam records, cutting daily reporting prep from 2 hours to 0, with 41 automated tests',
        'Familiar with SQL and Python',
        'Hard-working team player with clinical background'
      ],
      answer: 1,
      why: 'Specific scope, tools, and a measurable outcome. It also invites the follow-up questions you have prepared answers for.'
    },
    {
      q: 'How should you frame the career change in an interview?',
      options: [
        'Apologise for the lack of formal engineering experience',
        'As a deliberate move: years of working inside the data-generating process, now building the systems that analyse it',
        'Emphasise that data engineering is easier than clinical work',
        'Avoid mentioning healthcare entirely'
      ],
      answer: 1,
      why: 'Your domain knowledge is a differentiator: you understand the operational meaning of the data, which is exactly what makes models useful.'
    },
    {
      q: 'Best weekly rhythm for a job search while still learning?',
      options: [
        'Apply to 100 jobs in one weekend',
        'A fixed weekly block: 8–10 targeted applications, 2 mock interviews, one capstone improvement, one networking message',
        'Wait until the course finishes',
        'Only apply where you know someone'
      ],
      answer: 1,
      why: 'Sustained, small, measurable effort beats bursts. Targeting and rehearsal raise conversion far more than volume.'
    }
  ]
};
