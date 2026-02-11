export interface SubmitPayload {
    email: string;
    amount: number;
    idempotencyKey: string;
}

const API_URL = 'http://localhost:3001';

export const submitForm = async (payload: SubmitPayload): Promise<Response> => {
    return fetch(`${API_URL}/submit`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });
};
