import { prisma } from '@/lib/prisma';
import type { Message, Channel, Template, MessageType, ChannelType, TemplateType } from '@prisma/client';

/**
 * Messaging Service Layer
 * Handles direct messages, broadcasts, channels, and templates
 */

export class MessagingService {
  /**
   * Send a direct message
   */
  static async sendDirectMessage(data: {
    senderId: string;
    recipientId: string;
    subject?: string;
    body: string;
  }): Promise<Message> {
    return prisma.message.create({
      data: {
        senderId: data.senderId,
        recipientId: data.recipientId,
        subject: data.subject || null,
        body: data.body,
        type: 'DIRECT',
        isRead: false,
      },
    });
  }

  /**
   * Send a broadcast message to a channel
   */
  static async sendBroadcast(data: {
    senderId: string;
    channelId: string;
    subject?: string;
    body: string;
  }): Promise<Message> {
    return prisma.message.create({
      data: {
        senderId: data.senderId,
        channelId: data.channelId,
        subject: data.subject || null,
        body: data.body,
        type: 'BROADCAST',
        isRead: false,
      },
    });
  }

  /**
   * Send a system notification
   */
  static async sendSystemNotification(data: {
    recipientId: string;
    subject: string;
    body: string;
  }): Promise<Message> {
    return prisma.message.create({
      data: {
        senderId: 'SYSTEM', // Use a reserved ID for system messages
        recipientId: data.recipientId,
        subject: data.subject,
        body: data.body,
        type: 'SYSTEM',
        isRead: false,
      },
    });
  }

  /**
   * Reply to a message in a thread
   */
  static async replyToMessage(data: {
    senderId: string;
    parentMessageId: string;
    body: string;
  }): Promise<Message> {
    // Get the parent message to determine context
    const parentMessage = await prisma.message.findUnique({
      where: { id: data.parentMessageId },
    });

    if (!parentMessage) {
      throw new Error('Parent message not found');
    }

    return prisma.message.create({
      data: {
        senderId: data.senderId,
        parentMessageId: data.parentMessageId,
        body: data.body,
        type: parentMessage.type,
        recipientId: parentMessage.senderId === data.senderId
          ? parentMessage.recipientId
          : parentMessage.senderId,
        isRead: false,
      },
    });
  }

  /**
   * Get user's inbox with pagination
   */
  static async getInbox(
    userId: string,
    filters?: {
      page?: number;
      limit?: number;
      isRead?: boolean;
      type?: MessageType;
    }
  ): Promise<{
    items: Message[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasMore: boolean;
      unreadCount: number;
    };
  }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const whereClause: Record<string, any> = {
      OR: [
        { recipientId: userId },
        { senderId: userId },
      ],
    };

    if (filters?.isRead !== undefined) whereClause.isRead = filters.isRead;
    if (filters?.type) whereClause.type = filters.type;

    const [items, total, unreadCount] = await Promise.all([
      prisma.message.findMany({
        where: whereClause,
        orderBy: {
          createdAt: 'desc',
        },
        take: limit,
        skip,
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          recipient: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.message.count({
        where: whereClause,
      }),
      prisma.message.count({
        where: {
          ...whereClause,
          isRead: false,
        },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasMore: page < totalPages,
        unreadCount,
      },
    };
  }

  /**
   * Get conversation thread (parent + replies)
   */
  static async getThread(messageId: string): Promise<Message[]> {
    // Get the parent message
    const parentMessage = await prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!parentMessage) {
      return [];
    }

    // Get all messages in the thread
    const rootMessageId = parentMessage.parentMessageId || messageId;

    return prisma.message.findMany({
      where: {
        OR: [
          { id: rootMessageId },
          { parentMessageId: rootMessageId },
        ],
      },
      orderBy: {
        createdAt: 'asc',
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });
  }

  /**
   * Mark message as read
   */
  static async markAsRead(messageId: string): Promise<Message> {
    return prisma.message.update({
      where: { id: messageId },
      data: {
        isRead: true,
      },
    });
  }

  /**
   * Create a channel
   */
  static async createChannel(data: {
    name: string;
    type: ChannelType;
    members?: string[];
  }): Promise<Channel> {
    return prisma.channel.create({
      data: {
        name: data.name,
        type: data.type,
        members: data.members || [],
      },
    });
  }

  /**
   * Get channel by ID
   */
  static async getChannelById(channelId: string): Promise<Channel | null> {
    return prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        messages: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 50,
        },
      },
    });
  }

  /**
   * List channels with optional filtering
   */
  static async listChannels(filters?: {
    type?: ChannelType;
    page?: number;
    limit?: number;
  }): Promise<{
    items: Channel[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasMore: boolean;
    };
  }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const whereClause = filters?.type ? { type: filters.type } : {};

    const [items, total] = await Promise.all([
      prisma.channel.findMany({
        where: whereClause,
        orderBy: {
          createdAt: 'desc',
        },
        take: limit,
        skip,
      }),
      prisma.channel.count({
        where: whereClause,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasMore: page < totalPages,
      },
    };
  }

  /**
   * Join channel (add member)
   */
  static async joinChannel(channelId: string, userId: string): Promise<Channel> {
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
    });

    if (!channel) {
      throw new Error('Channel not found');
    }

    const members = Array.from(new Set([...channel.members, userId]));

    return prisma.channel.update({
      where: { id: channelId },
      data: {
        members,
      },
    });
  }

  /**
   * Leave channel (remove member)
   */
  static async leaveChannel(channelId: string, userId: string): Promise<Channel> {
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
    });

    if (!channel) {
      throw new Error('Channel not found');
    }

    const members = channel.members.filter((m) => m !== userId);

    return prisma.channel.update({
      where: { id: channelId },
      data: {
        members,
      },
    });
  }

  /**
   * Create a message template
   */
  static async createTemplate(data: {
    name: string;
    type: TemplateType;
    subject?: string;
    body: string;
    variables?: Record<string, string>;
    createdBy: string;
  }): Promise<Template> {
    return prisma.template.create({
      data: {
        name: data.name,
        type: data.type,
        subject: data.subject || null,
        body: data.body,
        variables: data.variables ? JSON.stringify(data.variables) : null,
        createdBy: data.createdBy,
        isActive: true,
      },
    });
  }

  /**
   * Update a template
   */
  static async updateTemplate(
    templateId: string,
    data: Partial<{
      name: string;
      subject: string;
      body: string;
      variables: Record<string, string>;
    }>
  ): Promise<Template> {
    return prisma.template.update({
      where: { id: templateId },
      data: {
        name: data.name,
        subject: data.subject,
        body: data.body,
        variables: data.variables ? JSON.stringify(data.variables) : undefined,
      },
    });
  }

  /**
   * List templates
   */
  static async listTemplates(filters?: {
    type?: TemplateType;
    page?: number;
    limit?: number;
  }): Promise<{
    items: Template[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasMore: boolean;
    };
  }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const whereClause = {
      isActive: true,
      ...(filters?.type && { type: filters.type }),
    };

    const [items, total] = await Promise.all([
      prisma.template.findMany({
        where: whereClause,
        orderBy: {
          createdAt: 'desc',
        },
        take: limit,
        skip,
        include: {
          creator: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.template.count({
        where: whereClause,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasMore: page < totalPages,
      },
    };
  }

  /**
   * Render template with variables
   */
  static async renderTemplate(
    templateId: string,
    variables?: Record<string, string>
  ): Promise<{
    subject: string | null;
    body: string;
  }> {
    const template = await prisma.template.findUnique({
      where: { id: templateId },
    });

    if (!template) {
      throw new Error('Template not found');
    }

    let body = template.body;
    let subject = template.subject || '';

    if (variables) {
      Object.entries(variables).forEach(([key, value]) => {
        const placeholder = `{{${key}}}`;
        body = body.replace(new RegExp(placeholder, 'g'), value);
        subject = subject.replace(new RegExp(placeholder, 'g'), value);
      });
    }

    return {
      subject: subject || null,
      body,
    };
  }
}
