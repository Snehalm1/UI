const express = require('express');
const router = express.Router();
const Batch = require('../models/Batch');
const BatchJob = require('../models/BatchJob');

// Get all batches
router.get('/', async (req, res) => {
  try {
    const batches = await Batch.findAll();
    res.json(batches);
  } catch (error) {
    console.error('Error fetching batches:', error);
    res.status(500).json({ error: 'Failed to fetch batches' });
  }
});

// Get a single batch with jobs
router.get('/:id', async (req, res) => {
  try {
    const batch = await Batch.getBatchWithJobs(req.params.id);
    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }
    res.json(batch);
  } catch (error) {
    console.error('Error fetching batch:', error);
    res.status(500).json({ error: 'Failed to fetch batch' });
  }
});

// Create a new batch
router.post('/', async (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Batch name is required' });
    }
    
    const batch = await Batch.create({ name, description });
    res.status(201).json(batch);
  } catch (error) {
    console.error('Error creating batch:', error);
    res.status(500).json({ error: 'Failed to create batch' });
  }
});

// Update a batch
router.put('/:id', async (req, res) => {
  try {
    const { name, description, status } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Batch name is required' });
    }
    
    const batch = await Batch.update(req.params.id, { name, description, status });
    res.json(batch);
  } catch (error) {
    console.error('Error updating batch:', error);
    res.status(500).json({ error: 'Failed to update batch' });
  }
});

// Delete a batch
router.delete('/:id', async (req, res) => {
  try {
    const result = await Batch.delete(req.params.id);
    if (!result.deleted) {
      return res.status(404).json({ error: 'Batch not found' });
    }
    res.json({ message: 'Batch deleted successfully' });
  } catch (error) {
    console.error('Error deleting batch:', error);
    res.status(500).json({ error: 'Failed to delete batch' });
  }
});

// Add a job to a batch
router.post('/:id/jobs', async (req, res) => {
  try {
    const { name, command, parameters, order_index, timeout, retry_count } = req.body;
    
    if (!name || !command) {
      return res.status(400).json({ error: 'Job name and command are required' });
    }
    
    const job = await BatchJob.create({
      batch_id: req.params.id,
      name,
      command,
      parameters: parameters || null,
      order_index: order_index || 0,
      timeout: timeout || 300000,
      retry_count: retry_count || 0
    });
    
    res.status(201).json(job);
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ error: 'Failed to create job' });
  }
});

// Update a job
router.put('/:batchId/jobs/:jobId', async (req, res) => {
  try {
    const { name, command, parameters, order_index, timeout, retry_count, status } = req.body;
    
    if (!name || !command) {
      return res.status(400).json({ error: 'Job name and command are required' });
    }
    
    const job = await BatchJob.update(req.params.jobId, {
      name,
      command,
      parameters: parameters || null,
      order_index: order_index || 0,
      timeout: timeout || 300000,
      retry_count: retry_count || 0,
      status: status || 'pending'
    });
    
    res.json(job);
  } catch (error) {
    console.error('Error updating job:', error);
    res.status(500).json({ error: 'Failed to update job' });
  }
});

// Delete a job
router.delete('/:batchId/jobs/:jobId', async (req, res) => {
  try {
    const result = await BatchJob.delete(req.params.jobId);
    if (!result.deleted) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({ error: 'Failed to delete job' });
  }
});

// Update job order
router.put('/:batchId/jobs/order', async (req, res) => {
  try {
    const { jobOrders } = req.body;
    
    if (!Array.isArray(jobOrders)) {
      return res.status(400).json({ error: 'jobOrders must be an array' });
    }
    
    const result = await BatchJob.updateOrder(req.params.batchId, jobOrders);
    res.json(result);
  } catch (error) {
    console.error('Error updating job order:', error);
    res.status(500).json({ error: 'Failed to update job order' });
  }
});

// Get jobs for a batch
router.get('/:id/jobs', async (req, res) => {
  try {
    const jobs = await BatchJob.findByBatchId(req.params.id);
    res.json(jobs);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

module.exports = router; 