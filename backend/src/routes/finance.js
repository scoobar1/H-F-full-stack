import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../database/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all transactions
router.get('/', authenticateToken, async (req, res) => {
    try {
        const db = getDatabase();
        const transactions = await db.all(
            'SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC',
            [req.userId]
        );
        res.json({ transactions });
    } catch (error) {
        console.error('Error fetching transactions:', error);
        res.status(500).json({ error: 'Failed to fetch transactions' });
    }
});

// Create transaction
router.post('/', authenticateToken, async (req, res) => {
    const { title, paid_amount, remaining_amount, type, client_name, client_phone, expected_time } = req.body;

    if (!title || !client_name) {
        return res.status(400).json({ error: 'Title and Client Name are required' });
    }

    try {
        const db = getDatabase();
        const id = uuidv4();

        await db.run(
            `INSERT INTO transactions (
        id, user_id, title, paid_amount, remaining_amount, type, 
        client_name, client_phone, expected_time
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id, req.userId, title, paid_amount || 0, remaining_amount || 0,
                type, client_name, client_phone, expected_time
            ]
        );

        const transaction = await db.get('SELECT * FROM transactions WHERE id = ?', [id]);
        res.status(201).json({ message: 'Transaction created', transaction });
    } catch (error) {
        console.error('Error creating transaction:', error);
        res.status(500).json({ error: 'Failed to create transaction' });
    }
});

// Delete transaction
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const db = getDatabase();
        const id = req.params.id;

        // Verify ownership
        const transaction = await db.get('SELECT user_id FROM transactions WHERE id = ?', [id]);
        if (!transaction) {
            return res.status(404).json({ error: 'Transaction not found' });
        }
        if (transaction.user_id !== req.userId) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        await db.run('DELETE FROM transactions WHERE id = ?', [id]);
        res.json({ message: 'Transaction deleted' });
    } catch (error) {
        console.error('Error deleting transaction:', error);
        res.status(500).json({ error: 'Failed to delete transaction' });
    }
});

export default router;
