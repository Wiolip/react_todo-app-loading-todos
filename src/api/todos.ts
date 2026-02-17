import { Todo } from '../types/Todo';
import { client } from '../utils/fetchClient';

export const USER_ID = 3981;

export const getTodos = () => {
  return client.get<Todo[]>(`/todos?userId=${USER_ID}`);
};

// Add more methods here
export const addTodo = (data: Omit<Todo, 'id'>) =>
  client.post<Todo>('/todos', data);

export const deleteTodo = (todoId: number) => client.delete(`/todos/${todoId}`);

export const updateTodo = ({ id, completed, title }: Todo) =>
  client.patch<Todo>(`/todos/${id}`, { completed, title });
