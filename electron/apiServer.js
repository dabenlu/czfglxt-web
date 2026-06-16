const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');
const os = require('os');
const fs = require('fs');

// 读取 package.json 获取版本号
let APP_VERSION = '1.2.0';
try {
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf-8'));
  APP_VERSION = pkg.version;
} catch (e) {
  try {
    APP_VERSION = require('electron').app.getVersion();
  } catch (err) {
    // 保持默认值
  }
}

class APIServer {
  constructor(dbPath) {
    this.app = express();
    this.db = new Database(dbPath);
    this.server = null;
    
    this.setupMiddleware();
    this.setupRoutes();
  }

  setupMiddleware() {
    this.app.use(cors());
    this.app.use(express.json());
    
    this.app.use((req, res, next) => {
      console.log(`[API] ${new Date().toISOString()} - ${req.method} ${req.path}`);
      next();
    });
  }

  setupRoutes() {
    this.app.get('/api/status', (req, res) => {
      res.json({
        status: 'ok',
        version: APP_VERSION,
        timestamp: new Date().toISOString()
      });
    });

    this.app.get('/api/properties', (req, res) => {
      try {
        const properties = this.db.prepare('SELECT * FROM properties ORDER BY created_at DESC').all();
        res.json({ success: true, data: properties });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.get('/api/properties/:id', (req, res) => {
      try {
        const property = this.db.prepare('SELECT * FROM properties WHERE id = ?').get(req.params.id);
        if (property) {
          res.json({ success: true, data: property });
        } else {
          res.status(404).json({ success: false, error: 'Property not found' });
        }
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.get('/api/tenants', (req, res) => {
      try {
        const tenants = this.db.prepare('SELECT * FROM tenants ORDER BY created_at DESC').all();
        res.json({ success: true, data: tenants });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.get('/api/tenants/:id', (req, res) => {
      try {
        const tenant = this.db.prepare('SELECT * FROM tenants WHERE id = ?').get(req.params.id);
        if (tenant) {
          res.json({ success: true, data: tenant });
        } else {
          res.status(404).json({ success: false, error: 'Tenant not found' });
        }
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.get('/api/contracts', (req, res) => {
      try {
        const contracts = this.db.prepare('SELECT * FROM contracts ORDER BY created_at DESC').all();
        res.json({ success: true, data: contracts });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.get('/api/contracts/:id', (req, res) => {
      try {
        const contract = this.db.prepare('SELECT * FROM contracts WHERE id = ?').get(req.params.id);
        if (contract) {
          res.json({ success: true, data: contract });
        } else {
          res.status(404).json({ success: false, error: 'Contract not found' });
        }
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.get('/api/rent-receipts', (req, res) => {
      try {
        const receipts = this.db.prepare('SELECT * FROM rent_receipts ORDER BY created_at DESC').all();
        res.json({ success: true, data: receipts });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.get('/api/rent-receipts/:id', (req, res) => {
      try {
        const receipt = this.db.prepare('SELECT * FROM rent_receipts WHERE id = ?').get(req.params.id);
        if (receipt) {
          res.json({ success: true, data: receipt });
        } else {
          res.status(404).json({ success: false, error: 'Receipt not found' });
        }
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.get('/api/meter-readings', (req, res) => {
      try {
        const readings = this.db.prepare('SELECT * FROM meter_readings ORDER BY created_at DESC').all();
        res.json({ success: true, data: readings });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.get('/api/meter-readings/:id', (req, res) => {
      try {
        const reading = this.db.prepare('SELECT * FROM meter_readings WHERE id = ?').get(req.params.id);
        if (reading) {
          res.json({ success: true, data: reading });
        } else {
          res.status(404).json({ success: false, error: 'Reading not found' });
        }
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.get('/api/smart-meters', (req, res) => {
      try {
        const meters = this.db.prepare('SELECT * FROM smart_meters ORDER BY created_at DESC').all();
        res.json({ success: true, data: meters });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.get('/api/sync/all', (req, res) => {
      try {
        const properties = this.db.prepare('SELECT * FROM properties').all();
        const tenants = this.db.prepare('SELECT * FROM tenants').all();
        const contracts = this.db.prepare('SELECT * FROM contracts').all();
        const rentReceipts = this.db.prepare('SELECT * FROM rent_receipts').all();
        const meterReadings = this.db.prepare('SELECT * FROM meter_readings').all();
        const smartMeters = this.db.prepare('SELECT * FROM smart_meters').all();
        
        res.json({
          success: true,
          data: {
            properties,
            tenants,
            contracts,
            rentReceipts,
            meterReadings,
            smartMeters,
            syncedAt: new Date().toISOString()
          }
        });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.use((err, req, res, next) => {
      console.error('[API Error]', err);
      res.status(500).json({ success: false, error: 'Internal server error' });
    });
  }

  start(port = 3777) {
    return new Promise((resolve, reject) => {
      try {
        this.server = this.app.listen(port, '0.0.0.0', () => {
          const networkInterfaces = os.networkInterfaces();
          const addresses = [];
          
          Object.keys(networkInterfaces).forEach(iface => {
            networkInterfaces[iface].forEach(addr => {
              if (addr.family === 'IPv4' && !addr.internal) {
                addresses.push(addr.address);
              }
            });
          });
          
          console.log('[API Server] Started successfully');
          console.log(`[API Server] Local: http://localhost:${port}`);
          addresses.forEach(addr => {
            console.log(`[API Server] Network: http://${addr}:${port}`);
          });
          
          resolve({
            port,
            addresses: ['localhost', ...addresses]
          });
        });
        
        this.server.on('error', (error) => {
          if (error.code === 'EADDRINUSE') {
            console.error(`[API Server] Port ${port} is already in use`);
          }
          reject(error);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  stop() {
    if (this.server) {
      this.server.close();
      console.log('[API Server] Stopped');
    }
    if (this.db) {
      this.db.close();
    }
  }
}

module.exports = APIServer;
