# Batch Automation Manager

A comprehensive web-based system for managing and automating batch processes with a modern UI and SQLite database.

## Features

- **Batch Management**: Create, edit, and delete batch processes
- **Job Management**: Add individual jobs to batches with custom commands and parameters
- **Modern UI**: Beautiful, responsive interface with real-time updates
- **Database Storage**: SQLite database for persistent data storage
- **RESTful API**: Full CRUD operations for batches and jobs
- **Status Tracking**: Monitor batch and job status in real-time
- **Job Ordering**: Arrange jobs in specific execution order
- **Timeout & Retry**: Configure timeout and retry settings for jobs

## Project Structure

```
batch-automation-app/
├── server/
│   ├── database/
│   │   └── init.js          # Database initialization and schema
│   ├── models/
│   │   ├── Batch.js         # Batch model and operations
│   │   └── BatchJob.js      # Job model and operations
│   ├── routes/
│   │   └── batches.js       # API routes for batch management
│   └── index.js             # Express server setup
├── client/
│   └── public/
│       ├── index.html       # Main HTML file
│       └── app.js           # Frontend JavaScript
├── package.json             # Node.js dependencies
└── README.md               # This file
```

## Database Schema

### Batches Table
- `id`: Primary key
- `name`: Batch name (required)
- `description`: Optional description
- `status`: Current status (active/inactive)
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

### Batch Jobs Table
- `id`: Primary key
- `batch_id`: Foreign key to batches
- `name`: Job name (required)
- `command`: Command to execute (required)
- `parameters`: Optional command parameters
- `order_index`: Execution order
- `timeout`: Timeout in milliseconds
- `retry_count`: Number of retry attempts
- `status`: Job status (pending/running/completed/failed)

### Schedules Table
- `id`: Primary key
- `batch_id`: Foreign key to batches
- `cron_expression`: Cron schedule expression
- `timezone`: Timezone for scheduling
- `is_active`: Whether schedule is active
- `last_run`: Last execution time
- `next_run`: Next scheduled execution

### Execution History Table
- `id`: Primary key
- `batch_id`: Foreign key to batches
- `job_id`: Foreign key to batch_jobs
- `status`: Execution status
- `start_time`: Execution start time
- `end_time`: Execution end time
- `duration`: Execution duration in milliseconds
- `output`: Command output
- `error_message`: Error message if failed

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd batch-automation-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm run server
   ```

4. **Open the application:**
   - Navigate to `http://localhost:5000` in your browser
   - The frontend will be served by the Express server

### Development Mode

To run both server and client in development mode:
```bash
npm run dev
```

## API Endpoints

### Batches
- `GET /api/batches` - Get all batches
- `GET /api/batches/:id` - Get specific batch with jobs
- `POST /api/batches` - Create new batch
- `PUT /api/batches/:id` - Update batch
- `DELETE /api/batches/:id` - Delete batch

### Jobs
- `GET /api/batches/:id/jobs` - Get jobs for a batch
- `POST /api/batches/:id/jobs` - Add job to batch
- `PUT /api/batches/:batchId/jobs/:jobId` - Update job
- `DELETE /api/batches/:batchId/jobs/:jobId` - Delete job
- `PUT /api/batches/:batchId/jobs/order` - Update job order

### Health Check
- `GET /api/health` - Server health status

## Usage Examples

### Creating a Batch
1. Click "New Batch" button
2. Enter batch name and description
3. Click "Create Batch"

### Adding Jobs to a Batch
1. Click "Add Job" on any batch
2. Fill in job details:
   - **Name**: Descriptive job name
   - **Command**: Full path to executable (e.g., `/usr/bin/python script.py`)
   - **Parameters**: Command line arguments
   - **Timeout**: Maximum execution time in milliseconds
   - **Retry Count**: Number of retry attempts on failure
3. Click "Add Job"

### Example Job Commands
```bash
# Python script
/usr/bin/python3 /path/to/script.py --input data.txt --output results.txt

# Shell script
/bin/bash /path/to/script.sh

# Node.js script
/usr/bin/node /path/to/script.js

# System command
/usr/bin/curl -X POST https://api.example.com/webhook
```

## Features in Detail

### Batch Management
- Create batches with descriptive names and descriptions
- View all batches with job counts and status
- Delete batches (cascades to jobs and schedules)
- Update batch status and details

### Job Management
- Add multiple jobs to each batch
- Configure job execution order
- Set timeout and retry parameters
- View job status and execution history
- Delete individual jobs

### User Interface
- Modern, responsive design
- Real-time status updates
- Interactive modals for data entry
- Confirmation dialogs for destructive actions
- Loading indicators and error handling

### Database Features
- Automatic timestamp management
- Foreign key constraints
- Cascading deletes
- Optimized queries with joins

## Future Enhancements

- **Job Execution Engine**: Actual command execution and monitoring
- **Scheduling**: Cron-based batch scheduling
- **Notifications**: Email/Slack notifications for job completion
- **Logging**: Detailed execution logs
- **Authentication**: User authentication and authorization
- **API Keys**: Secure API access
- **Docker Support**: Containerized deployment
- **Monitoring**: Real-time job monitoring dashboard

## Troubleshooting

### Common Issues

1. **Port already in use:**
   - Change the port in `server/index.js` or kill the process using the port

2. **Database errors:**
   - Delete the `server/database/batch_automation.db` file to reset the database

3. **CORS errors:**
   - Ensure the server is running on the correct port
   - Check that the frontend is making requests to the correct API URL

### Logs
- Server logs are displayed in the terminal
- Check browser console for frontend errors
- Database errors are logged to the server console

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details 