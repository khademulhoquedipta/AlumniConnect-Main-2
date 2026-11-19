import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import prisma from './prisma.js';
import { JWT_SECRET } from './middleware.js';
import { Message, Role } from '../types/schema.js';
import {
  sendMessageSocketSchema,
  typingIndicatorSchema,
  markAsReadSchema,
} from './validators.js';
import { AuthUserPayload, SocketData } from './types.js';

export interface ClientToServerEvents {
  send_message: (
    data: { receiverId: string; content: string },
    callback?: (response: { success: boolean; data?: Message; error?: string }) => void
  ) => void;
  typing_start: (data: { receiverId: string }) => void;
  typing_stop: (data: { receiverId: string }) => void;
  mark_as_read: (
    data: { messageIds: string[]; senderId: string },
    callback?: (response: { success: boolean; count?: number }) => void
  ) => void;
}

export interface ServerToClientEvents {
  receive_message: (message: Message) => void;
  message_status_update: (data: { messageId: string; status: 'SENT' | 'DELIVERED' | 'READ' }) => void;
  user_typing: (data: { senderId: string; isTyping: boolean }) => void;
  messages_read: (data: { readerId: string; messageIds: string[] }) => void;
  presence_update: (data: { userId: string; isOnline: boolean }) => void;
  error: (data: { message: string; code?: string }) => void;
}

export type AppSocket = Socket<ClientToServerEvents, ServerToClientEvents, {}, SocketData>;

export function setupWebSocketServer(httpServer: HttpServer): Server {
  const io = new Server<ClientToServerEvents, ServerToClientEvents, {}, SocketData>(httpServer, {
    cors: {
      origin: '*', // TODO: lock down to trusted domains in production
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 30000,
    pingInterval: 25000,
  });

  // tracks userId -> set of socketIds (supports multiple tabs/devices)
  const connectedUsers = new Map<string, Set<string>>();

  // Auth middleware — verify JWT or fall back to dev user
  io.use(async (socket: AppSocket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers.authorization?.startsWith('Bearer ')
          ? socket.handshake.headers.authorization.split(' ')[1]
          : null);

      if (!token) {
        const isDev = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;
        if (isDev) {
          const devUserId = socket.handshake.auth?.devUserId || 'u-alex-student';
          const devUser = await prisma.user.findUnique({
            where: { id: devUserId },
          });

          if (devUser) {
            socket.data.user = {
              id: devUser.id,
              email: devUser.email,
              name: devUser.name,
              role: devUser.role as Role,
            };
            return next();
          }
        }

        return next(new Error('Authentication failed: Missing JWT token.'));
      }

      const decoded = jwt.verify(token, JWT_SECRET) as AuthUserPayload;
      socket.data.user = decoded;
      return next();
    } catch (err: any) {
      console.error('[Socket Auth Error]:', err.message);
      return next(new Error(`Authentication failed: ${err.message}`));
    }
  });

  io.on('connection', (socket: AppSocket) => {
    const user = socket.data.user;
    const userRoom = `user:${user.id}`;

    socket.join(userRoom);

    if (!connectedUsers.has(user.id)) {
      connectedUsers.set(user.id, new Set());
    }
    connectedUsers.get(user.id)!.add(socket.id);

    console.log(
      `[Socket Connected] User ${user.name} (${user.id}) joined '${userRoom}'. Active sockets: ${connectedUsers.get(user.id)!.size}`
    );

    io.emit('presence_update', { userId: user.id, isOnline: true });

    socket.on('send_message', async (payload, callback) => {
      try {
        const validation = sendMessageSocketSchema.safeParse(payload);
        if (!validation.success) {
          const errMsg = validation.error.issues[0]?.message || 'Invalid message payload';
          socket.emit('error', { message: errMsg, code: 'VALIDATION_FAILED' });
          callback?.({ success: false, error: errMsg });
          return;
        }

        const { receiverId, content } = validation.data;

        const receiver = await prisma.user.findUnique({
          where: { id: receiverId },
        });

        if (!receiver) {
          const errMsg = `Receiver user '${receiverId}' does not exist.`;
          socket.emit('error', { message: errMsg, code: 'USER_NOT_FOUND' });
          callback?.({ success: false, error: errMsg });
          return;
        }

        const messageRecord = await prisma.message.create({
          data: {
            senderId: user.id,
            receiverId,
            content: content.trim(),
            isRead: false,
          },
        });

        const receiverRoom = `user:${receiverId}`;
        const isReceiverOnline = (connectedUsers.get(receiverId)?.size ?? 0) > 0;

        io.to(receiverRoom).emit('receive_message', messageRecord as Message);

        socket.emit('message_status_update', {
          messageId: messageRecord.id,
          status: isReceiverOnline ? 'DELIVERED' : 'SENT',
        });

        callback?.({ success: true, data: messageRecord as Message });
      } catch (err: any) {
        console.error('[send_message error]:', err);
        socket.emit('error', { message: 'Failed to process message.', code: 'INTERNAL_ERROR' });
        callback?.({ success: false, error: 'Internal server error while sending message.' });
      }
    });

    socket.on('typing_start', (payload) => {
      const validation = typingIndicatorSchema.safeParse({ ...payload, isTyping: true });
      if (!validation.success) return;

      const { receiverId } = validation.data;
      io.to(`user:${receiverId}`).emit('user_typing', {
        senderId: user.id,
        isTyping: true,
      });
    });

    socket.on('typing_stop', (payload) => {
      const validation = typingIndicatorSchema.safeParse({ ...payload, isTyping: false });
      if (!validation.success) return;

      const { receiverId } = validation.data;
      io.to(`user:${receiverId}`).emit('user_typing', {
        senderId: user.id,
        isTyping: false,
      });
    });

    socket.on('mark_as_read', async (payload, callback) => {
      try {
        const validation = markAsReadSchema.safeParse(payload);
        if (!validation.success) {
          callback?.({ success: false });
          return;
        }

        const { messageIds, senderId } = validation.data;

        const updateResult = await prisma.message.updateMany({
          where: {
            id: { in: messageIds },
            receiverId: user.id,
          },
          data: {
            isRead: true,
          },
        });

        // let the sender know their messages were read
        io.to(`user:${senderId}`).emit('messages_read', {
          readerId: user.id,
          messageIds,
        });

        callback?.({ success: true, count: updateResult.count });
      } catch (err: any) {
        console.error('[mark_as_read error]:', err);
        callback?.({ success: false });
      }
    });

    socket.on('disconnect', (reason) => {
      const userSockets = connectedUsers.get(user.id);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          connectedUsers.delete(user.id);
          io.emit('presence_update', { userId: user.id, isOnline: false });
        }
      }

      console.log(`[Socket Disconnected] User ${user.name} (${user.id}) left. Reason: ${reason}`);
    });
  });

  return io;
}
