
import { prisma } from '../db/prisma.js';
import { Decimal } from '@prisma/client/runtime/library';

export async function getOrCreateUser(discordUserId: string) {
  return prisma.user.upsert({
    where: { discordUserId },
    update: {},
    create: { discordUserId },
  });
}

export async function getBalance(discordUserId: string, asset: string) {
  const user = await getOrCreateUser(discordUserId);
  const bal = await prisma.balance.findUnique({ where: { userId_asset: { userId: user.id, asset } } });
  return bal?.available ?? new Decimal(0);
}

export async function ensureBalanceRow(userId: string, asset: string) {
  await prisma.balance.upsert({
    where: { userId_asset: { userId, asset } },
    update: {},
    create: { userId, asset },
  });
}

export async function internalTransfer(params: {
  fromDiscordId: string; toDiscordId: string; asset: string; amount: string; memo?: string;
}) {
  const { fromDiscordId, toDiscordId, asset, amount, memo } = params;
  return prisma.$transaction(async (tx) => {
    const from = await tx.user.upsert({ where: { discordUserId: fromDiscordId }, update: {}, create: { discordUserId: fromDiscordId } });
    const to = await tx.user.upsert({ where: { discordUserId: toDiscordId }, update: {}, create: { discordUserId: toDiscordId } });

    await tx.balance.upsert({ where: { userId_asset: { userId: from.id, asset } }, update: {}, create: { userId: from.id, asset } });
    await tx.balance.upsert({ where: { userId_asset: { userId: to.id, asset } }, update: {}, create: { userId: to.id, asset } });

    const amt = new Decimal(amount);
    const fromBal = await tx.balance.findUnique({ where: { userId_asset: { userId: from.id, asset } } });
    if (!fromBal || fromBal.available.lt(amt)) throw new Error('Insufficient balance');

    const t = await tx.transaction.create({
      data: { type: 'internal', status: 'completed', asset, amount: amt, fromUserId: from.id, toUserId: to.id }
    });

    await tx.balance.update({ where: { userId_asset: { userId: from.id, asset } }, data: { available: { decrement: amt } } });
    await tx.balance.update({ where: { userId_asset: { userId: to.id, asset } }, data: { available: { increment: amt } } });

    await tx.ledgerEntry.createMany({
      data: [
        { txId: t.id, userId: from.id, asset, debit: amt, credit: new Decimal(0), memo },
        { txId: t.id, userId: to.id, asset, debit: new Decimal(0), credit: amt, memo },
      ]
    });

    return t;
  });
}
