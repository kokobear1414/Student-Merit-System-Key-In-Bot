# Merit Key-In Bot

A standalone Selenium bot. It is separate from the website and only uses it through Chrome, like a person would:

1. Logs in as a student council member
2. Opens an activity's Merit Key-In page
3. For each matric number in the CSV: types it → clicks Submit → reads the result
4. Saves a report CSV (`report_activity<ID>_<time>.csv`)

## Setup

```bash
pip install -r requirements.txt
```

## CSV format

You only need the `matric_number` column. Any other columns are ignored, and duplicate rows are skipped.

```csv
matric_number,name
222310,Abu
222315,Ahmad
```

## Run

Find the activity ID in the **Activities** table on the website's Merit Key-In page.

```bash
# against your local dev server
python bot.py --activity 3 --matric 222301

# against the live Vercel site
python bot.py --activity 3 --matric 222301 --url https://your-app.vercel.app
```

The bot asks for the password if you don't pass it. You can also set the environment variables
`MERIT_URL`, `COUNCIL_MATRIC` and `COUNCIL_PASSWORD`.

Other options: `--csv other.csv`, `--delay 0.5`, `--headless`.

Each student ends with one of these outcomes: `awarded`, `duplicate` (already had it), `not_found`, `invalid`, `error` or `timeout`.
