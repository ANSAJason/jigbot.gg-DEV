import { prisma } from './db.js';
// Dev-only signer stub: simulates signing and settlement of approved transactions.
export async function processApprovedTransactions() {
    const txs = await prisma.transaction.findMany({ where: { status: 'approved' } });
    const processed = [];
    for (const tx of txs) {
        try {
            // Simulate network fee (0.1% of amount) and signing delay
            const networkFee = Number(tx.amount) * 0.001;
            await prisma.transaction.update({ where: { id: tx.id }, data: { status: 'signed', networkFee: networkFee } });
            // Simulate broadcast and settlement
            await prisma.transaction.update({ where: { id: tx.id }, data: { status: 'settled' } });
            processed.push(tx.id);
        }
        catch (e) {
            console.error('Signer error for tx', tx.id, e);
        }
    }
    return processed;
}
