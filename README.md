# Merit Automation with Selenium

A student merit system plus a Selenium bot that keys in merit for many students at once.

| Folder | What it is |
|--------|-----------|
| [`merit-system/`](merit-system) | Next.js + Supabase website. Students log in to see their merit; student council members create activities and key in merit. |
| [`merit-bot/`](merit-bot) | Standalone Python Selenium bot. It logs in as a council member and keys in every matric number from a CSV file, then saves a report. |

## Quick start

1. Set up and run the website: see [merit-system/README.md](merit-system/README.md).
2. Run the bot against it: see [merit-bot/README.md](merit-bot/README.md).
