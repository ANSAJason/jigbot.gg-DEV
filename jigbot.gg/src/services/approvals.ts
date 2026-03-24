import { prisma } from './db.js';

export async function createApprovalRequest(params: { txId: string; requiredCount: number; channelId: string; messageId: string }) {
  const { txId, requiredCount, channelId, messageId } = params;
  return prisma.approvalRequest.create({
    data: { txId, requiredCount, status: 'open', channelId, messageId }
  });
}

export async function recordApprovalAction(requestId: string, discordUserId: string, action: 'approve'|'reject') {
  await prisma.approvalAction.create({ data: { requestId, discordUserId, action } });
  const counts: { action: string; _count: { action: number } }[] = await prisma.approvalAction.groupBy({
    by: ['action'],
    where: { requestId },
    _count: { action: true }
  });

  const approveCount = counts.find((c) => c.action === 'approve')?._count.action ?? 0;
  const rejectCount = counts.find((c) => c.action === 'reject')?._count.action ?? 0;
  return prisma.approvalRequest.update({ where: { id: requestId }, data: { approveCount, rejectCount } });
}
