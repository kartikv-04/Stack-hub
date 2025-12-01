import cron from 'node-cron';
import { updateTrackedProducts } from '../modules/priceTracker/tracker.service.js';
import logger from '../config/logger.js';

export const startCronJobs = () => {
    // Schedule task to run every day at midnight (00:00)
    // You can adjust the cron expression as needed. 
    // For testing, you might want to run it more frequently (e.g., '*/10 * * * *' for every 10 mins)
    // Here we set it to run every 6 hours: '0 */6 * * *'
    cron.schedule('0 */6 * * *', async () => {
        logger.info('Running scheduled price update task...');
        await updateTrackedProducts();
    });

    logger.info('Cron jobs initialized: Price updates scheduled every 6 hours.');
};
