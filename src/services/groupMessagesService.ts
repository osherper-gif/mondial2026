import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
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

const requireDb = () => {
  if (!firebaseDb) {
    throw new Error('Firestore is required for group messages.');
  }

  return firebaseDb;
};

export const groupMessagesService = {
  async listMessages(groupId: string): Promise<GroupMessage[]> {
    const db = requireDb();
    const messagesQuery = query(
      collection(db, 'groupMessages'),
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
  },

  async createMessage(message: Omit<GroupMessage, 'id' | 'createdAt' | 'status'>): Promise<GroupMessage> {
    const db = requireDb();
    const createdAt = new Date().toISOString();
    const docRef = await addDoc(collection(db, 'groupMessages'), {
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
  },

  async deleteMessage(messageId: string): Promise<void> {
    const db = requireDb();
    await updateDoc(doc(db, 'groupMessages', messageId), { status: 'DELETED' });
  },
};
