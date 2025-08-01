const { spawn } = require('child_process');
const { db } = require('../database/init');
const BatchJob = require('./BatchJob');

class BatchExecutor {
  constructor() {
    this.runningJobs = new Map();
  }

  async executeBatch(batchId) {
    try {
      // Get all jobs for the batch
      const jobs = await BatchJob.findByBatchId(batchId);
      
      if (jobs.length === 0) {
        throw new Error('No jobs found for this batch');
      }

      // Sort jobs by order_index
      jobs.sort((a, b) => a.order_index - b.order_index);

      console.log(`Starting batch execution for batch ID: ${batchId}`);
      console.log(`Found ${jobs.length} jobs to execute`);

      // Execute jobs sequentially
      for (const job of jobs) {
        await this.executeJob(job);
      }

      console.log(`Batch ${batchId} execution completed`);
      return { success: true, jobsExecuted: jobs.length };

    } catch (error) {
      console.error(`Batch execution failed for batch ID ${batchId}:`, error);
      throw error;
    }
  }

  async executeJob(job) {
    const jobId = job.id;
    
    try {
      console.log(`Starting job: ${job.name} (ID: ${jobId})`);
      
      // Update job status to running
      await BatchJob.updateStatus(jobId, 'running');
      
      // Record execution start
      const startTime = new Date();
      const executionId = await this.recordExecutionStart(job.batch_id, jobId);

      // Execute the command
      const result = await this.runCommand(job.command, job.parameters, job.timeout);
      
      // Record execution end
      const endTime = new Date();
      const duration = endTime.getTime() - startTime.getTime();
      
      await this.recordExecutionEnd(executionId, 'completed', endTime, duration, result.output, null);

      // Update job status
      await BatchJob.updateStatus(jobId, 'completed');
      
      console.log(`Job ${job.name} completed successfully`);
      return result;

    } catch (error) {
      console.error(`Job ${job.name} failed:`, error);
      
      // Record execution failure
      const endTime = new Date();
      await this.recordExecutionEnd(
        executionId, 
        'failed', 
        endTime, 
        null, 
        null, 
        error.message
      );

      // Update job status
      await BatchJob.updateStatus(jobId, 'failed');
      
      throw error;
    }
  }

  async runCommand(command, parameters = null, timeout = 300000) {
    return new Promise((resolve, reject) => {
      // Parse command and arguments
      const args = parameters ? parameters.split(' ').filter(arg => arg.trim()) : [];
      const fullCommand = [command, ...args];
      
      console.log(`Executing: ${fullCommand.join(' ')}`);

      // Spawn the process
      const child = spawn(command, args, {
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: true
      });

      let output = '';
      let errorOutput = '';

      // Set up timeout
      const timeoutId = setTimeout(() => {
        child.kill('SIGTERM');
        reject(new Error(`Command timed out after ${timeout}ms`));
      }, timeout);

      // Capture stdout
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      // Capture stderr
      child.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      // Handle process completion
      child.on('close', (code) => {
        clearTimeout(timeoutId);
        
        if (code === 0) {
          resolve({
            success: true,
            code,
            output: output.trim(),
            errorOutput: errorOutput.trim()
          });
        } else {
          reject(new Error(`Command failed with exit code ${code}: ${errorOutput}`));
        }
      });

      // Handle process errors
      child.on('error', (error) => {
        clearTimeout(timeoutId);
        reject(error);
      });
    });
  }

  async recordExecutionStart(batchId, jobId) {
    return new Promise((resolve, reject) => {
      const sql = `
        INSERT INTO execution_history (batch_id, job_id, status, start_time)
        VALUES (?, ?, 'running', CURRENT_TIMESTAMP)
      `;
      
      db.run(sql, [batchId, jobId], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.lastID);
        }
      });
    });
  }

  async recordExecutionEnd(executionId, status, endTime, duration, output, errorMessage) {
    return new Promise((resolve, reject) => {
      const sql = `
        UPDATE execution_history 
        SET status = ?, end_time = ?, duration = ?, output = ?, error_message = ?
        WHERE id = ?
      `;
      
      db.run(sql, [status, endTime, duration, output, errorMessage, executionId], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  async getExecutionHistory(batchId, limit = 50) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT eh.*, bj.name as job_name, b.name as batch_name
        FROM execution_history eh
        JOIN batch_jobs bj ON eh.job_id = bj.id
        JOIN batches b ON eh.batch_id = b.id
        WHERE eh.batch_id = ?
        ORDER BY eh.start_time DESC
        LIMIT ?
      `;
      
      db.all(sql, [batchId, limit], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  async getJobExecutionHistory(jobId, limit = 20) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT eh.*, bj.name as job_name
        FROM execution_history eh
        JOIN batch_jobs bj ON eh.job_id = bj.id
        WHERE eh.job_id = ?
        ORDER BY eh.start_time DESC
        LIMIT ?
      `;
      
      db.all(sql, [jobId, limit], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Utility method to test if a command exists
  async testCommand(command) {
    return new Promise((resolve) => {
      const child = spawn('which', [command], { stdio: 'ignore' });
      
      child.on('close', (code) => {
        resolve(code === 0);
      });
      
      child.on('error', () => {
        resolve(false);
      });
    });
  }

  // Get running jobs
  getRunningJobs() {
    return Array.from(this.runningJobs.values());
  }

  // Stop a running job
  async stopJob(jobId) {
    const job = this.runningJobs.get(jobId);
    if (job) {
      job.process.kill('SIGTERM');
      this.runningJobs.delete(jobId);
      await BatchJob.updateStatus(jobId, 'stopped');
      return true;
    }
    return false;
  }
}

module.exports = BatchExecutor; 