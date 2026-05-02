export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface Team {
  id: string;
  name: string;
  members: string[]; // Array of User UIDs
  createdAt: number;
}

export interface Task {
  id: string;
  teamId: string;
  title: string;
  assignee: string | null;
  deadline: string | null;
  status: 'todo' | 'in-progress' | 'done';
  createdAt: number;
}

export interface Message {
  id: string;
  teamId: string;
  userId: string;
  text: string;
  createdAt: number;
}
