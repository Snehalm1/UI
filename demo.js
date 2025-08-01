#!/usr/bin/env node

/**
 * Demo script for Batch Automation Manager
 * This script demonstrates how to create batches and jobs programmatically
 */

const Batch = require('./server/models/Batch');
const BatchJob = require('./server/models/BatchJob');
const BatchExecutor = require('./server/models/BatchExecutor');
const { initDatabase } = require('./server/database/init');

async function runDemo() {
  console.log('🚀 Starting Batch Automation Manager Demo\n');

  try {
    // Initialize database
    await initDatabase();
    console.log('✅ Database initialized');

    // Create a demo batch
    console.log('\n📦 Creating demo batch...');
    const batch = await Batch.create({
      name: 'Data Processing Pipeline',
      description: 'A demo batch for processing data files'
    });
    console.log(`✅ Created batch: ${batch.name} (ID: ${batch.id})`);

    // Add some demo jobs
    console.log('\n🔧 Adding demo jobs...');
    
    const jobs = [
      {
        name: 'Download Data',
        command: 'curl',
        parameters: '-o data.csv https://example.com/data.csv',
        order_index: 1,
        timeout: 60000,
        retry_count: 2
      },
      {
        name: 'Process Data',
        command: 'python3',
        parameters: '-c "print(\'Processing data...\'); import time; time.sleep(2); print(\'Data processed!\')"',
        order_index: 2,
        timeout: 30000,
        retry_count: 1
      },
      {
        name: 'Generate Report',
        command: 'echo',
        parameters: 'Report generated successfully!',
        order_index: 3,
        timeout: 10000,
        retry_count: 0
      }
    ];

    for (const jobData of jobs) {
      const job = await BatchJob.create({
        batch_id: batch.id,
        ...jobData
      });
      console.log(`✅ Added job: ${job.name}`);
    }

    // List all batches
    console.log('\n📋 All batches:');
    const allBatches = await Batch.findAll();
    allBatches.forEach(b => {
      console.log(`  - ${b.name} (ID: ${b.id}, Jobs: ${b.job_count}, Status: ${b.status})`);
    });

    // Get batch details with jobs
    console.log('\n🔍 Batch details:');
    const batchDetails = await Batch.getBatchWithJobs(batch.id);
    console.log(`Batch: ${batchDetails.name}`);
    console.log(`Description: ${batchDetails.description}`);
    console.log(`Status: ${batchDetails.status}`);
    console.log(`Jobs: ${batchDetails.jobs.length}`);
    
    batchDetails.jobs.forEach(job => {
      console.log(`  - ${job.name}: ${job.command} ${job.parameters || ''}`);
    });

    // Demo execution (optional - uncomment to run)
    console.log('\n⚡ Demo execution (simulated):');
    console.log('To run the batch, use the web interface or API:');
    console.log(`POST /api/execution/batches/${batch.id}/execute`);
    
    // Uncomment the following lines to actually execute the batch
    /*
    console.log('\n🚀 Executing batch...');
    const executor = new BatchExecutor();
    const result = await executor.executeBatch(batch.id);
    console.log('✅ Batch execution completed:', result);
    */

    console.log('\n🎉 Demo completed successfully!');
    console.log('\n📖 Next steps:');
    console.log('1. Start the server: npm run server');
    console.log('2. Open http://localhost:5000 in your browser');
    console.log('3. View and manage your batches through the web interface');
    console.log('4. Try executing the demo batch');

  } catch (error) {
    console.error('❌ Demo failed:', error);
    process.exit(1);
  }
}

// Run the demo if this file is executed directly
if (require.main === module) {
  runDemo();
}

module.exports = { runDemo }; 