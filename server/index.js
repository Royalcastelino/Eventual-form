import express from 'express';
import cors from 'cors';

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

const processedKeys = new Set();

app.post('/submit', async (req, res) => {
    const { email, amount, idempotencyKey } = req.body;

    if (!email || !amount || !idempotencyKey) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    if (processedKeys.has(idempotencyKey)) {
        console.log(`[Idempotency] Key already processed: ${idempotencyKey}`);
        return res.status(200).json({ message: 'Already processed' });
    }

    const random = Math.random();
    console.log(`[Request] Random: ${random.toFixed(3)}, Key: ${idempotencyKey}`);

    if (random < 0.3) {
        console.log(`[503] Temporary failure`);
        return res.status(503).json({ error: 'Service Unavailable' });
    }

    if (random >= 0.3 && random < 0.6) {
        const delay = 5000 + Math.random() * 5000;
        console.log(`[Delay] ${(delay / 1000).toFixed(1)}s processing time`);
        await new Promise(resolve => setTimeout(resolve, delay));
    }

    console.log(`[Success] Processing complete`);
    processedKeys.add(idempotencyKey);

    return res.status(200).json({
        message: 'Success',
        data: { email, amount, idempotencyKey }
    });
});

app.listen(port, () => {
    console.log(`Mock server running at http://localhost:${port}`);
});
