import {
  addDoc,
  collection,
  getDocs,
  query,
  updateDoc,
  where,
  doc,
} from 'firebase/firestore';
import { firebaseDb } from './firebase';

export interface GroupMessage {
  id: string;
  groupId: string;
  userId: string;
  authorName: string;
  message: string;
  createdAt: string;
  status: 'ACTIVE' | 'DELETED';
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
    if (firebaseDb) {
      const messagesQuery = query(
        collection(firebaseDb, 'groupMessages'),
        where('groupId', '==', groupId),
        where('status', '==', 'ACTIVE'),
      );
      const snapshot = await getDocs(messagesQuery);
      return snapshot.docs.map((messageDoc) => {
        const data = messageDoc.data() as Omit<GroupMessage, 'id'> & { createdAt?: unknown };
        const rawCreatedAt = data.createdAt as { toDate?: () => Date } | string | undefined;
        const createdAt = typeof rawCreatedAt === 'string'
          ? rawCreatedAt
          : rawCreatedAt?.toDate?.().toISOString() || new Date().toISOString();

        return {
          ...data,
          id: messageDoc.id,
          createdAt,
        } as GroupMessage;
      }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return mockMessages
      .filter((message) => message.groupId === groupId && message.status === 'ACTIVE')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async createMessage(message: Omit<GroupMessage, 'id' | 'createdAt' | 'status'>): Promise<GroupMessage> {
    if (firebaseDb) {
      const createdAt = new Date().toISOString();
      const docRef = await addDoc(collection(firebaseDb, 'groupMessages'), {
        ...message,
        createdAt,
        status: 'ACTIVE',
      });

      return {
        ...message,
        id: docRef.id,
        createdAt,
        status: 'ACTIVE',
      };
    }

    const nextMessage: GroupMessage = {
      ...message,
      id: `msg-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'ACTIVE',
    };

    mockMessages = [nextMessage, ...mockMessages];
    return nextMessage;
  },

  async deleteMessage(messageId: string): Promise<void> {
    if (firebaseDb) {
      await updateDoc(doc(firebaseDb, 'groupMessages', messageId), { status: 'DELETED' });
      return;
    }

    mockMessages = mockMessages.map((message) =>
      message.id === messageId ? { ...message, status: 'DELETED' } : message,
    );
  },
};
