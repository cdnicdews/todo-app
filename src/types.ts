export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
}

export interface User {
  uid: string;
  email: string | null;
}

export {};