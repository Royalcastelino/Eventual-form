import React, { useState, useEffect } from 'react';
import { useSubmit } from './useSubmit';

export const Form: React.FC = () => {
    const [email, setEmail] = useState('');
    const [amount, setAmount] = useState<number | ''>('');
    const { submit, reset, status, error } = useSubmit();

    useEffect(() => {
        if (status === 'idle') {
            setEmail('');
            setAmount('');
        }
    }, [status]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (email && amount !== '') {
            submit(email, amount);
        }
    };

    const isPending = status === 'submitting' || status === 'retrying';
    const isFinished = status === 'success' || status === 'failed';

    return (
        <div className="w-full max-w-md p-8 bg-[#1e1e1e] rounded-xl shadow-2xl border border-white/5 transition-all">
            <h1 className="text-2xl font-bold mb-6 text-center text-white/90">
                Eventually Consistent Form
            </h1>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex flex-col gap-2">
                    <label htmlFor="email" className="text-sm font-medium text-gray-400">
                        Email Address
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={isPending || status === 'success'}
                        className="w-full p-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-white placeholder:text-gray-600 disabled:opacity-50"
                        placeholder="your@email.com"
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <label htmlFor="amount" className="text-sm font-medium text-gray-400">
                        Amount
                    </label>
                    <input
                        id="amount"
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                        required
                        disabled={isPending || status === 'success'}
                        className="w-full p-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-white placeholder:text-gray-600 disabled:opacity-50"
                        placeholder="100.00"
                    />
                </div>

                {!isFinished ? (
                    <button
                        type="submit"
                        disabled={isPending || !email || amount === ''}
                        className={`
              w-full p-4 rounded-lg font-semibold text-white transition-all
              ${status === 'retrying' ? 'bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-700'}
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
                    >
                        {status === 'submitting' && 'Submitting...'}
                        {status === 'retrying' && 'Retrying...'}
                        {status === 'idle' && 'Submit Payment'}
                    </button>
                ) : (
                    <div className="space-y-4">
                        <div className={`p-4 rounded-lg text-center font-bold ${status === 'success' ? 'bg-green-600/20 text-green-400' : 'bg-red-600/20 text-red-400'}`}>
                            {status === 'success' ? 'Payment Successful' : 'Submission Failed'}
                        </div>
                        <button
                            type="button"
                            onClick={reset}
                            className="w-full p-3 border border-white/10 rounded-lg text-sm text-gray-400 hover:bg-white/5 transition-all"
                        >
                            Start New Submission
                        </button>
                    </div>
                )}
            </form>

            <div className="mt-6 text-center text-sm min-h-[1.5rem]">
                {status === 'submitting' && (
                    <p className="text-indigo-400 animate-pulse">Communicating with server...</p>
                )}
                {status === 'retrying' && (
                    <p className="text-amber-400 italic">Retrying with backoff...</p>
                )}
                {status === 'failed' && error && (
                    <p className="text-red-400 bg-red-400/10 p-2 rounded">{error}</p>
                )}
            </div>
        </div>
    );
};
