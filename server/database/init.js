const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'batch_automation.db');
const db = new sqlite3.Database(dbPath);

const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Create batches table
      db.run(`
        CREATE TABLE IF NOT EXISTS batches (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          description TEXT,
          status TEXT DEFAULT 'inactive',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Create batch_jobs table
      db.run(`
        CREATE TABLE IF NOT EXISTS batch_jobs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          batch_id INTEGER,
          name TEXT NOT NULL,
          command TEXT NOT NULL,
          parameters TEXT,
          order_index INTEGER DEFAULT 0,
          timeout INTEGER DEFAULT 300000,
          retry_count INTEGER DEFAULT 0,
          status TEXT DEFAULT 'pending',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (batch_id) REFERENCES batches (id) ON DELETE CASCADE
        )
      `);

      // Create schedules table
      db.run(`
        CREATE TABLE IF NOT EXISTS schedules (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          batch_id INTEGER,
          cron_expression TEXT NOT NULL,
          timezone TEXT DEFAULT 'UTC',
          is_active BOOLEAN DEFAULT 1,
          last_run DATETIME,
          next_run DATETIME,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (batch_id) REFERENCES batches (id) ON DELETE CASCADE
        )
      `);

      // Create execution_history table
      db.run(`
        CREATE TABLE IF NOT EXISTS execution_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          batch_id INTEGER,
          job_id INTEGER,
          status TEXT NOT NULL,
          start_time DATETIME,
          end_time DATETIME,
          duration INTEGER,
          output TEXT,
          error_message TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (batch_id) REFERENCES batches (id) ON DELETE CASCADE,
          FOREIGN KEY (job_id) REFERENCES batch_jobs (id) ON DELETE CASCADE
        )
      `);

      // Create triggers for updated_at
      db.run(`
        CREATE TRIGGER IF NOT EXISTS update_batches_timestamp 
        AFTER UPDATE ON batches
        BEGIN
          UPDATE batches SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END
      `);

      console.log('Database initialized successfully');
      resolve();
    });
  });
};

const closeDatabase = () => {
  return new Promise((resolve, reject) => {
    db.close((err) => {
      if (err) {
        reject(err);
      } else {
        resolve();
      }
    });
  });
};

module.exports = { db, initDatabase, closeDatabase }; 