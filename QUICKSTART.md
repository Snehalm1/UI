# Quick Start Guide

Get your Batch Automation Manager up and running in minutes!

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the demo (optional):**
   ```bash
   npm run demo
   ```
   This creates sample batches and jobs to get you started.

3. **Start the server:**
   ```bash
   npm run server
   ```

4. **Open your browser:**
   Navigate to `http://localhost:5000`

## What You'll See

- **Dashboard**: Overview of all batches with statistics
- **Batch Management**: Create, edit, and delete batches
- **Job Management**: Add individual jobs to batches
- **Execution**: Run batches and monitor their progress

## Quick Demo

1. Click "New Batch" to create your first batch
2. Give it a name like "My First Batch"
3. Click "Add Job" to add a job to the batch
4. Try a simple command like:
   - **Name**: Hello World
   - **Command**: echo
   - **Parameters**: Hello from Batch Automation!
5. Click "Add Job" to save
6. Your batch is ready to run!

## Example Use Cases

### Data Processing Pipeline
```
Batch: Data Processing
├── Job 1: Download data (curl -o data.csv https://example.com/data.csv)
├── Job 2: Process data (python3 process.py data.csv)
└── Job 3: Generate report (python3 report.py results.json)
```

### System Maintenance
```
Batch: Daily Maintenance
├── Job 1: Clean logs (find /var/log -name "*.log" -mtime +7 -delete)
├── Job 2: Backup database (pg_dump mydb > backup.sql)
└── Job 3: Send notification (curl -X POST webhook-url)
```

### Web Scraping
```
Batch: Website Monitor
├── Job 1: Check website (curl -f https://example.com)
├── Job 2: Parse content (python3 scraper.py)
└── Job 3: Update database (python3 update_db.py)
```

## API Examples

### Create a batch
```bash
curl -X POST http://localhost:5000/api/batches \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Batch", "description": "A test batch"}'
```

### Add a job
```bash
curl -X POST http://localhost:5000/api/batches/1/jobs \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Job", "command": "echo", "parameters": "Hello World"}'
```

### Execute a batch
```bash
curl -X POST http://localhost:5000/api/execution/batches/1/execute
```

## Next Steps

- Explore the web interface
- Create your own batches and jobs
- Check out the full documentation in README.md
- Try the execution features
- Customize the system for your needs

## Need Help?

- Check the browser console for errors
- Look at server logs in the terminal
- Review the full README.md for detailed documentation
- Reset the database by deleting `server/database/batch_automation.db` if needed

Happy automating! 🚀 