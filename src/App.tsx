import React, { useState, useEffect } from 'react';
import { collection, addDoc, deleteDoc, doc, updateDoc, query, orderBy, onSnapshot } from 'firebase/firestore';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { db, auth } from './firebase';
import { Todo } from './types';
import { FiTrash2, FiCheck, FiCircle, FiLogOut } from 'react-icons/fi';
import './App.css';

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<any>(null);
  const [isRegister, setIsRegister] = useState(false);

  // Отслеживание авторизации
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Загрузка задач
  useEffect(() => {
    if (!user) {
      setTodos([]);
      return;
    }
    const q = query(
      collection(db, 'users', user.uid, 'todos'),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const todosData: Todo[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Todo));
      setTodos(todosData);
    });
    return () => unsubscribe();
  }, [user]);

  // Регистрация / Вход
  const handleAuth = async () => {
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      setEmail('');
      setPassword('');
    } catch (error: any) {
      alert(error.message);
    }
  };

  // Выход
  const handleLogout = async () => {
    await signOut(auth);
  };

  // Добавить задачу
  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user) return;
    await addDoc(collection(db, 'users', user.uid, 'todos'), {
      text: input,
      completed: false,
      createdAt: new Date()
    });
    setInput('');
  };

  // Отметить выполненной
  const toggleTodo = async (todo: Todo) => {
    if (!user) return;
    await updateDoc(doc(db, 'users', user.uid, 'todos', todo.id), {
      completed: !todo.completed
    });
  };

  // Удалить задачу
  const deleteTodo = async (id: string) => {
    if (!user) return;
    await deleteDoc(doc(db, 'users', user.uid, 'todos', id));
  };

  // Экран входа
  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>📋 Todoist Clone</h1>
          <h2>{isRegister ? 'Регистрация' : 'Вход'}</h2>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="auth-input"
          />
          <input
            type="password"
            placeholder="Пароль (мин. 6 символов)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="auth-input"
          />
          <button onClick={handleAuth} className="auth-btn">
            {isRegister ? 'Зарегистрироваться' : 'Войти'}
          </button>
          <p className="auth-toggle" onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
          </p>
          <div className="test-credentials">
            <p>Тестовый аккаунт:</p>
            <p>📧 test@test.com</p>
            <p>🔑 123456</p>
          </div>
        </div>
      </div>
    );
  }

  // Основной экран
  return (
    <div className="app-container">
      <header className="header">
        <h1>📋 Мои задачи</h1>
        <div className="user-info">
          <span>{user.email}</span>
          <button onClick={handleLogout} className="logout-btn">
            <FiLogOut /> Выйти
          </button>
        </div>
      </header>

      <form onSubmit={addTodo} className="todo-form">
        <input
          type="text"
          placeholder="Что нужно сделать?"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="todo-input"
        />
        <button type="submit" className="add-btn">Добавить</button>
      </form>

      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
            <button onClick={() => toggleTodo(todo)} className="toggle-btn">
              {todo.completed ? <FiCheck /> : <FiCircle />}
            </button>
            <span className="todo-text">{todo.text}</span>
            <button onClick={() => deleteTodo(todo.id)} className="delete-btn">
              <FiTrash2 />
            </button>
          </li>
        ))}
        {todos.length === 0 && <p className="empty">Задач пока нет. Добавьте первую!</p>}
      </ul>
    </div>
  );
}

export default App;
