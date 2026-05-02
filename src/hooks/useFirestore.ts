import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Task, Message, Team } from '../types';

export const useTasks = (teamId: string) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teamId) return;

    const q = query(
      collection(db, 'Tasks'),
      where('teamId', '==', teamId),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasksData: Task[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Task));
      setTasks(tasksData);
      setLoading(false);
    });

    return unsubscribe;
  }, [teamId]);

  return { tasks, loading };
};

export const useMessages = (teamId: string) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teamId) return;

    const q = query(
      collection(db, 'Messages'),
      where('teamId', '==', teamId),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messagesData: Message[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Message));
      setMessages(messagesData);
      setLoading(false);
    });

    return unsubscribe;
  }, [teamId]);

  const sendMessage = async (userId: string, text: string) => {
    await addDoc(collection(db, 'Messages'), {
      teamId,
      userId,
      text,
      createdAt: serverTimestamp(),
    });
  };

  return { messages, loading, sendMessage };
};
