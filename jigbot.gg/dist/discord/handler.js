import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js';
import { requestWithdrawal } from '../services/withdraw.js';
import { createApprovalRequest, recordApprovalAction } from '../services/approvals.js';
import { prisma } from '../services/db.js';
const approvalsRequired = () => Number(process.env.APPROVALS_REQUIRED ?? '2');
const approvalChannelId = () => process.env.APPROVAL_CHANNEL_ID || '';
const approverRoleName = () => process.env.APPROVER_ROLE_NAME || 'Jigbot Button Presser';
const approvalThresholdUsd = () => Number(process.env.APPROVAL_THRESHOLD_USD ?? '1000');
function hasApproverRole(i) {
    const cache = i.member?.roles?.cache;
    if (!cache)
        return false;
    return cache.some((r) => r.name === approverRoleName());
}
export async function handleInteraction(i) {
    if (i.isChatInputCommand() && i.commandName === 'withdraw') {
        const asset = i.options.getString('asset', true);
        const amount = i.options.getNumber('amount', true);
        const address = i.options.getString('address', true);
        const memo = i.options.getString('memo') ?? undefined;
        const tx = await requestWithdrawal({ assetRaw: asset, amount, toAddress: address, memoOrTag: memo });
        if (tx.status === 'pending_approval') {
            const chanId = approvalChannelId();
            if (!chanId)
                return i.reply({ content: `⚠️ Approval required (>$${approvalThresholdUsd()}), but APPROVAL_CHANNEL_ID is not set. Tx: ${tx.id}`, ephemeral: true });
            const channel = await i.client.channels.fetch(chanId);
            if (!channel || !channel.isTextBased())
                return i.reply({ content: `⚠️ Approval channel not found. Tx: ${tx.id}`, ephemeral: true });
            const embed = new EmbedBuilder()
                .setTitle('Withdrawal Approval Required')
                .setDescription(`User: <@${i.user.id}>
` +
                `Asset: **${tx.asset}**
` +
                `Amount: **${amount}**
` +
                `To: \`${address}\`
` +
                `USD: **$${Number(tx.usdValue).toFixed(2)}**
` +
                `TxID: \`${tx.id}\``)
                .setColor(0xF59E0B);
            const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`approve:${tx.id}`).setLabel('Approve').setStyle(ButtonStyle.Success), new ButtonBuilder().setCustomId(`reject:${tx.id}`).setLabel('Reject').setStyle(ButtonStyle.Danger));
            const msg = await channel.send({
                content: `Role required: **${approverRoleName()}** | approvals needed: **${approvalsRequired()}**`,
                embeds: [embed],
                components: [row],
            });
            await createApprovalRequest({ txId: tx.id, requiredCount: approvalsRequired(), channelId: chanId, messageId: msg.id });
            return i.reply({ content: `🧾 Withdrawal queued for approval (> $${approvalThresholdUsd()}). Tx: ${tx.id}`, ephemeral: true });
        }
        return i.reply({ content: `✅ Withdrawal request created (auto-approved). Tx: ${tx.id}`, ephemeral: true });
    }
    if (i.isChatInputCommand() && i.commandName === 'deposit') {
        return i.reply({ content: 'Deposit address provisioning will be wired in Phase 2.', ephemeral: true });
    }
    if (i.isButton()) {
        const [action, txId] = i.customId.split(':');
        if (!txId || (action !== 'approve' && action !== 'reject'))
            return;
        if (!hasApproverRole(i))
            return i.reply({ content: `❌ You need the **${approverRoleName()}** role to approve/reject.`, ephemeral: true });
        const req = await prisma.approvalRequest.findUnique({ where: { txId } });
        if (!req)
            return i.reply({ content: '⚠️ Approval request not found.', ephemeral: true });
        if (req.status != 'open')
            return i.reply({ content: `⚠️ Request already ${req.status}.`, ephemeral: true });
        const updated = await recordApprovalAction(req.id, i.user.id, action);
        if (updated.rejectCount > 0) {
            await prisma.approvalRequest.update({ where: { id: req.id }, data: { status: 'rejected' } });
            await prisma.transaction.update({ where: { id: txId }, data: { status: 'rejected' } });
            return i.update({ content: `❌ Rejected (at least one rejection). Tx ${txId} is REJECTED.`, components: [] });
        }
        if (updated.approveCount >= updated.requiredCount) {
            await prisma.approvalRequest.update({ where: { id: req.id }, data: { status: 'approved' } });
            await prisma.transaction.update({ where: { id: txId }, data: { status: 'approved' } });
            return i.update({ content: `✅ Approved (${updated.approveCount}/${updated.requiredCount}). Tx ${txId} is APPROVED and ready for signing.`, components: [] });
        }
        return i.reply({ content: `Recorded: ${action}. Approvals: ${updated.approveCount}/${updated.requiredCount}`, ephemeral: true });
    }
}
