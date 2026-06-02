export interface GroupMessage {
  id: string;
  groupId: string;
  userId: string;
  authorName: string;
  message: string;
  createdAt: string;
  status: 'ACTIVE' | 'HIDDEN';
}

let mockMessages: GroupMessage[] = [
  {
    id: 'msg-1',
    groupId: 'sigmabit',
    userId: 'system',
    authorName: 'מערכת',
    message: 'ברוכים הבאים לאזור הודעות הקבוצה. בשלב MVP ההודעות נשמרות בזיכרון בלבד.',
    createdAt: new Date('2026-06-01T09:00:00.000Z').toISOString(),
    status: 'ACTIVE',
  },
];

export const groupMessagesService = {
  async listMessages(groupId: string): Promise<GroupMessage[]> {
    return mockMessages
      .filter((message) => message.groupId === groupId && message.status === 'ACTIVE')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async createMessage(message: Omit<GroupMessage, 'id' | 'createdAt' | 'status'>): Promise<GroupMessage> {
    const nextMessage: GroupMessage = {
      ...message,
      id: `msg-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'ACTIVE',
    };

    mockMessages = [nextMessage, ...mockMessages];
    return nextMessage;
  },
};
