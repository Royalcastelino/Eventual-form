import { useState, useCallback } from 'react';
import { submitForm } from './api';
import type { SubmitPayload } from './api';

export type SubmitStatus = 'idle' | 'submitting' | 'retrying' | 'success' | 'failed';

const generateUUID = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
};

export const useSubmit = () => {
    const [status, setStatus] = useState<SubmitStatus>('idle');
    const [error, setError] = useState<string | null>(null);

    const reset = useCallback(() => {
        setStatus('idle');
        setError(null);
    }, []);

    const submit = useCallback(async (email: string, amount: number) => {
        const idempotencyKey = generateUUID();
        const payload: SubmitPayload = { email, amount, idempotencyKey };

        setStatus('submitting');
        setError(null);

        const maxRetries = 3;
        const backoffMs = [1000, 2000, 3000];

        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
                const response = await submitForm(payload);

                if (response.ok) {
                    setStatus('success');
                    return;
                }

                if (response.status === 503 && attempt < maxRetries) {
                    setStatus('retrying');
                    await new Promise(resolve => setTimeout(resolve, backoffMs[attempt]));
                    continue;
                }

                const data = await response.json();
                throw new Error(data.error || 'Server error');

            } catch (err: unknown) {
                if (attempt === maxRetries) {
                    const msg = err instanceof Error ? err.message : 'Maximum retries reached';
                    setError(msg);
                    setStatus('failed');
                } else {
                    const errorMessage = err instanceof Error ? err.message : 'Something went wrong';
                    const errorName = err instanceof Error ? err.name : 'Error';

                    if (errorName !== 'TypeError') {
                        setError(errorMessage);
                        setStatus('failed');
                        break;
                    }

                    setStatus('retrying');
                    await new Promise(resolve => setTimeout(resolve, backoffMs[attempt] || 1000));
                }
            }
        }
    }, []);

    return { submit, reset, status, error };
};
