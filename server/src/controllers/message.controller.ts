import { Request } from 'express';
import { Op, literal } from 'sequelize';
import db from '../db/models';
import formatResponse from '../utils/formatResponse';
import { TypedResponse } from '../types';

function isUuid(id: string): boolean {
  return /^[0-9a-fA-F-]{36}$/.test(id);
}

export async function createMessage(req: Request, res: TypedResponse): Promise<void> {
  try {
    const senderId = res.locals?.user?.id;
    const { receiver_id, message, property_id } = req.body || {};

    if (!senderId) {
      res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
      return;
    }
    if (!receiver_id || !message) {
      res.status(400).json(formatResponse(400, 'receiver_id and message are required', null, null));
      return;
    }
    if (!isUuid(receiver_id) || (property_id && !isUuid(property_id))) {
      res.status(400).json(formatResponse(400, 'Invalid id format', null, null));
      return;
    }
    if (receiver_id === senderId) {
      res.status(400).json(formatResponse(400, 'Cannot send message to self', null, null));
      return;
    }

    const receiver = await db.User.findByPk(receiver_id);
    if (!receiver) {
      res.status(404).json(formatResponse(404, 'Receiver not found', null, null));
      return;
    }

    if (property_id) {
      const property = await db.Property.findByPk(property_id);
      if (!property) {
        res.status(404).json(formatResponse(404, 'Property not found', null, null));
        return;
      }
    }

    const created = await db.Message.create({
      sender_id: senderId,
      receiver_id,
      property_id: property_id || null,
      message: String(message),
    });

    const full = await db.Message.findByPk(created.id, {
      include: [
        { model: db.User, as: 'sender', attributes: ['id', 'username', 'avatar'] },
        { model: db.User, as: 'receiver', attributes: ['id', 'username', 'avatar'] },
        { model: db.Property, as: 'property', attributes: ['id', 'title', 'main_photo'] },
      ],
    });

    res.status(201).json(formatResponse(201, 'Message created', { message: full }, null));
  } catch (error) {
    console.error('createMessage error:', error);
    res.status(500).json(formatResponse(500, 'Failed to create message', null, String(error)));
  }
}

export async function getChats(_req: Request, res: TypedResponse): Promise<void> {
  try {
    const userId = res.locals?.user?.id;
    if (!userId) {
      res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
      return;
    }

    const messages = await db.Message.findAll({
      where: { [Op.or]: [{ sender_id: userId }, { receiver_id: userId }] },
      order: [['created_at', 'DESC']],
      include: [
        { model: db.User, as: 'sender', attributes: ['id', 'username', 'avatar'] },
        { model: db.User, as: 'receiver', attributes: ['id', 'username', 'avatar'] },
        { model: db.Property, as: 'property', attributes: ['id', 'title', 'main_photo'] },
      ],
    });

    const latestByUser = new Map<string, any>();
    for (const m of messages) {
      // other user in this conversation
      const otherId = m.sender_id === userId ? m.receiver_id : m.sender_id;
      if (!latestByUser.has(otherId)) {
        latestByUser.set(otherId, m);
      }
    }

    const unreadCounts = await db.Message.findAll({
      attributes: ['sender_id', [literal('COUNT(*)'), 'cnt']],
      where: { receiver_id: userId, read_at: { [Op.is]: null } },
      group: ['sender_id'],
      raw: true,
    });
    const unreadBySender = new Map<string, number>();
    for (const row of unreadCounts) {
      unreadBySender.set((row as any).sender_id, Number((row as any).cnt));
    }

    const chats = Array.from(latestByUser.entries()).map(([otherId, msg]) => {
      const other =
        msg.sender_id === userId ? (msg as any).receiver : (msg as any).sender;
      const unreadCount = unreadBySender.get(otherId) || 0;
      return {
        user: other,
        property: (msg as any).property || null,
        lastMessage: {
          id: msg.id,
          message: msg.message,
          created_at: msg.created_at,
          sender_id: msg.sender_id,
        },
        unreadCount,
      };
    });

    res.status(200).json(formatResponse(200, 'OK', { chats }, null));
  } catch (error) {
    console.error('getChats error:', error);
    res.status(500).json(formatResponse(500, 'Failed to load chats', null, String(error)));
  }
}

export async function getMessages(req: Request, res: TypedResponse): Promise<void> {
  try {
    const userId = res.locals?.user?.id;
    const { userId: otherId } = req.params as { userId: string };
    const { propertyId } = req.query as { propertyId?: string };
    if (!userId) {
      res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
      return;
    }
    if (!otherId || !isUuid(otherId)) {
      res.status(400).json(formatResponse(400, 'Invalid userId', null, null));
      return;
    }

    const where: any = {
      [Op.or]: [
        { sender_id: userId, receiver_id: otherId },
        { sender_id: otherId, receiver_id: userId },
      ],
    };
    if (propertyId && isUuid(propertyId)) {
      where.property_id = propertyId;
    }

    const msgs = await db.Message.findAll({
      where,
      order: [['created_at', 'ASC']],
    });

    // mark received messages as read
    await db.Message.update(
      { read_at: new Date() },
      {
        where: {
          receiver_id: userId,
          sender_id: otherId,
          read_at: { [Op.is]: null },
          ...(propertyId && isUuid(propertyId) ? { property_id: propertyId } : {}),
        },
      }
    );

    res.status(200).json(formatResponse(200, 'OK', { messages: msgs }, null));
  } catch (error) {
    console.error('getMessages error:', error);
    res.status(500).json(formatResponse(500, 'Failed to load messages', null, String(error)));
  }
}

export async function getUnreadCount(_req: Request, res: TypedResponse): Promise<void> {
  try {
    const userId = res.locals?.user?.id;
    if (!userId) {
      res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
      return;
    }

    const count = await db.Message.count({
      where: { receiver_id: userId, read_at: { [Op.is]: null } },
    });

    res.status(200).json(formatResponse(200, 'OK', { count }, null));
  } catch (error) {
    console.error('getUnreadCount error:', error);
    res.status(500).json(formatResponse(500, 'Failed to load unread count', null, String(error)));
  }
}


