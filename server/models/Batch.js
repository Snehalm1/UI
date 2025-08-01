const { db } = require('../database/init');

class Batch {
  static async create(batchData) {
    return new Promise((resolve, reject) => {
      const { name, description } = batchData;
      const sql = 'INSERT INTO batches (name, description) VALUES (?, ?)';
      
      db.run(sql, [name, description], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, name, description });
        }
      });
    });
  }

  static async findAll() {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT b.*, 
               COUNT(bj.id) as job_count,
               COUNT(s.id) as schedule_count
        FROM batches b
        LEFT JOIN batch_jobs bj ON b.id = bj.batch_id
        LEFT JOIN schedules s ON b.id = s.batch_id
        GROUP BY b.id
        ORDER BY b.created_at DESC
      `;
      
      db.all(sql, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  static async findById(id) {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM batches WHERE id = ?';
      
      db.get(sql, [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  static async update(id, updateData) {
    return new Promise((resolve, reject) => {
      const { name, description, status } = updateData;
      const sql = 'UPDATE batches SET name = ?, description = ?, status = ? WHERE id = ?';
      
      db.run(sql, [name, description, status, id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id, name, description, status });
        }
      });
    });
  }

  static async delete(id) {
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM batches WHERE id = ?';
      
      db.run(sql, [id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ deleted: this.changes > 0 });
        }
      });
    });
  }

  static async getBatchWithJobs(id) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT b.*, bj.*, s.*
        FROM batches b
        LEFT JOIN batch_jobs bj ON b.id = bj.batch_id
        LEFT JOIN schedules s ON b.id = s.batch_id
        WHERE b.id = ?
        ORDER BY bj.order_index ASC
      `;
      
      db.all(sql, [id], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          // Group the results
          const batch = rows.length > 0 ? {
            id: rows[0].id,
            name: rows[0].name,
            description: rows[0].description,
            status: rows[0].status,
            created_at: rows[0].created_at,
            updated_at: rows[0].updated_at,
            jobs: [],
            schedules: []
          } : null;

          if (batch) {
            rows.forEach(row => {
              if (row.job_id) {
                batch.jobs.push({
                  id: row.job_id,
                  name: row.job_name,
                  command: row.command,
                  parameters: row.parameters,
                  order_index: row.order_index,
                  timeout: row.timeout,
                  retry_count: row.retry_count,
                  status: row.job_status
                });
              }
              if (row.schedule_id) {
                batch.schedules.push({
                  id: row.schedule_id,
                  cron_expression: row.cron_expression,
                  timezone: row.timezone,
                  is_active: row.is_active,
                  last_run: row.last_run,
                  next_run: row.next_run
                });
              }
            });
          }
          
          resolve(batch);
        }
      });
    });
  }
}

module.exports = Batch; 