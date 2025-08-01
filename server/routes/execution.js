const express = require('express');
const router = express.Router();
const BatchExecutor = require('../models/BatchExecutor');

const executor = new BatchExecutor();

// Execute a batch
router.post('/batches/:id/execute', async (req, res) => {
  try {
    const batchId = parseInt(req.params.id);
    
    // Execute the batch asynchronously
    executor.executeBatch(batchId)
      .then(result => {
        console.log(`Batch ${batchId} execution completed:`, result);
      })
      .catch(error => {
        console.error(`Batch ${batchId} execution failed:`, error);
      });

    res.json({ 
      message: 'Batch execution started',
      batchId: batchId,
      status: 'started'
    });
  } catch (error) {
    console.error('Error starting batch execution:', error);
    res.status(500).json({ error: 'Failed to start batch execution' });
  }
});

// Get execution history for a batch
router.get('/batches/:id/history', async (req, res) => {
  try {
    const batchId = parseInt(req.params.id);
    const limit = parseInt(req.query.limit) || 50;
    
    const history = await executor.getExecutionHistory(batchId, limit);
    res.json(history);
  } catch (error) {
    console.error('Error fetching execution history:', error);
    res.status(500).json({ error: 'Failed to fetch execution history' });
  }
});

// Get execution history for a specific job
router.get('/jobs/:id/history', async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const limit = parseInt(req.query.limit) || 20;
    
    const history = await executor.getJobExecutionHistory(jobId, limit);
    res.json(history);
  } catch (error) {
    console.error('Error fetching job execution history:', error);
    res.status(500).json({ error: 'Failed to fetch job execution history' });
  }
});

// Get currently running jobs
router.get('/jobs/running', async (req, res) => {
  try {
    const runningJobs = executor.getRunningJobs();
    res.json(runningJobs);
  } catch (error) {
    console.error('Error fetching running jobs:', error);
    res.status(500).json({ error: 'Failed to fetch running jobs' });
  }
});

// Stop a running job
router.post('/jobs/:id/stop', async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const stopped = await executor.stopJob(jobId);
    
    if (stopped) {
      res.json({ message: 'Job stopped successfully' });
    } else {
      res.status(404).json({ error: 'Job not found or not running' });
    }
  } catch (error) {
    console.error('Error stopping job:', error);
    res.status(500).json({ error: 'Failed to stop job' });
  }
});

// Test if a command exists
router.post('/test-command', async (req, res) => {
  try {
    const { command } = req.body;
    
    if (!command) {
      return res.status(400).json({ error: 'Command is required' });
    }
    
    const exists = await executor.testCommand(command);
    res.json({ 
      command: command,
      exists: exists,
      message: exists ? 'Command found' : 'Command not found'
    });
  } catch (error) {
    console.error('Error testing command:', error);
    res.status(500).json({ error: 'Failed to test command' });
  }
});

module.exports = router; 