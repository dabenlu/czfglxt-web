import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import rentRecordsRoutes from './routes/rentRecords';
import utilityBillsRoutes from './routes/utilityBills';
import rentReceiptsRoutes from './routes/rentReceipts';
import equipmentRoutes from './routes/equipment';
import maintenanceRecordsRoutes from './routes/maintenanceRecords';
import smartMetersRoutes from './routes/smartMeters';
import meterReadingsRoutes from './routes/meterReadings';
import meterReadingRulesRoutes from './routes/meterReadingRules';
import feeSettingsRoutes from './routes/feeSettings';
import billGenerationRulesRoutes from './routes/billGenerationRules';
import usersRoutes from './routes/users';
import { initDatabase } from './database';

// Initialize database
initDatabase();

// Create Express application
const app: Express = express();

// CORS middleware configuration
app.use(cors());

// JSON parsing middleware
app.use(express.json());

// Auth routes
app.use('/api/auth', authRoutes);

// Rent records routes
app.use('/api/rent-records', rentRecordsRoutes);

// Utility bills routes
app.use('/api/utility-bills', utilityBillsRoutes);

// Rent receipts routes
app.use('/api/rent-receipts', rentReceiptsRoutes);

// Equipment routes
app.use('/api/equipment', equipmentRoutes);

// Maintenance records routes
app.use('/api/maintenance-records', maintenanceRecordsRoutes);

// Smart meters routes
app.use('/api/smart-meters', smartMetersRoutes);

// Meter readings routes
app.use('/api/meter-readings', meterReadingsRoutes);

// Meter reading rules routes
app.use('/api/meter-reading-rules', meterReadingRulesRoutes);

// Fee settings routes
app.use('/api/fee-settings', feeSettingsRoutes);

// Bill generation rules routes
app.use('/api/bill-generation-rules', billGenerationRulesRoutes);

// Users routes
app.use('/api/users', usersRoutes);

// Test route - /api/ping
app.get('/api/ping', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// Server startup logic
const PORT = 3777;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Test endpoint: http://localhost:${PORT}/api/ping`);
});

export default app;
