const { db } = require('../database/init');

class BatchJob {
  static async create(jobData) {
    return new Promise((resolve, reject) => {
      const { batch_id, name, command, parameters, order_index, timeout, retry_count } = jobData;
      const sql = `
        INSERT INTO batch_jobs (batch_id, name, command, parameters, order_index, timeout, retry_count)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;
      
      db.run(sql, [batch_id, name, command, parameters, order_index, timeout, retry_count], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ 
            id: this.lastID, 
            batch_id, 
            name, 
            command, 
            parameters, 
            order_index, 
            timeout, 
            retry_count 
          });
        }
      });
    });
  }

  static async findByBatchId(batchId) {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM batch_jobs WHERE batch_id = ? ORDER BY order_index ASC';
      
      db.all(sql, [batchId], (err, rows) => {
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
      const sql = 'SELECT * FROM batch_jobs WHERE id = ?';
      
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
      const { name, command, parameters, order_index, timeout, retry_count, status } = updateData;
      const sql = `
        UPDATE batch_jobs 
        SET name = ?, command = ?, parameters = ?, order_index = ?, timeout = ?, retry_count = ?, status = ?
        WHERE id = ?
      `;
      
      db.run(sql, [name, command, parameters, order_index, timeout, retry_count, status, id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id, ...updateData });
        }
      });
    });
  }

  static async delete(id) {
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM batch_jobs WHERE id = ?';
      
      db.run(sql, [id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ deleted: this.changes > 0 });
        }
      });
    });
  }

  static async updateOrder(batchId, jobOrders) {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        const stmt = db.prepare('UPDATE batch_jobs SET order_index = ? WHERE id = ? AND batch_id = ?');
        
        jobOrders.forEach(({ id, order_index }) => {
          stmt.run([order_index, id, batchId]);
        });
        
        stmt.finalize((err) => {
          if (err) {
            reject(err);
          } else {
            resolve({ updated: jobOrders.length });
          }
        });
      });
    });
  }

  static async updateStatus(id, status) {
    return new Promise((resolve, reject) => {
      const sql = 'UPDATE batch_jobs SET status = ? WHERE id = ?';
      
      db.run(sql, [status, id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id, status });
        }
      });
    });
  }
}

module.exports = BatchJob; 