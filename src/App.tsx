import React, { useEffect, useMemo, useRef, useState } from 'react';
import { UserWarning } from './UserWarning';
import { FilterStatus } from './types/filterStatus';
import { Todo } from './types/Todo';
import cn from 'classnames';
import { TodoItem } from './components/TodoItem';
import { Footer } from './components/Footer';
import { ErrorNotification } from './components/ErrorNotification';
import * as todoService from './api/todos';

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterStatus>(FilterStatus.All);

  const [query, setQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tempTodo, setTempTodo] = useState<Todo | null>(null);
  const [deletingIds, setDeletingIds] = useState<number[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [todos, isSubmitting, error]);

  useEffect(() => {
    todoService
      .getTodos()
      .then(setTodos)
      .catch(() => setError('Unable to load todos'));
  }, []);

  useEffect(() => {
    if (!error) {
      return;
    }

    const timer = setTimeout(() => setError(null), 3000);

    return () => clearTimeout(timer);
  }, [error]);

  const visibleTodos = useMemo(() => {
    return todos.filter(todo => {
      if (filter === FilterStatus.Active) {
        return !todo.completed;
      }

      if (filter === FilterStatus.Completed) {
        return todo.completed;
      }

      return true;
    });
  }, [todos, filter]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedTitle = query.trim();

    if (!trimmedTitle) {
      setError('Title should not be empty');

      return;
    }

    setIsSubmitting(true);
    setError(null);
    setTempTodo({
      id: 0,
      userId: todoService.USER_ID,
      title: trimmedTitle,
      completed: false,
    });

    todoService
      .addTodo({
        title: trimmedTitle,
        userId: todoService.USER_ID,
        completed: false,
      })
      .then(newTodo => {
        setTodos(prev => [...prev, newTodo]);
        setQuery('');
      })
      .catch(() => setError('Unable to add a todo'))
      .finally(() => {
        setIsSubmitting(false);
        setTempTodo(null);
      });
  };

  const handleDelete = (todoId: number) => {
    setError(null);
    setDeletingIds(prev => [...prev, todoId]);
    todoService
      .deleteTodo(todoId)
      .then(() => setTodos(prev => prev.filter(t => t.id !== todoId)))
      .catch(() => setError('Unable to delete a todo'))
      .finally(() => setDeletingIds(prev => prev.filter(id => id !== todoId)));
  };

  const handleUpdate = (todo: Todo) => {
    setError(null);
    setDeletingIds(prev => [...prev, todo.id]); // Używamy tego samego stanu dla loadera

    todoService
      .updateTodo({ ...todo, completed: !todo.completed })
      .then(updatedTodo => {
        setTodos(prev =>
          prev.map(t => (t.id === updatedTodo.id ? updatedTodo : t)),
        );
      })
      .catch(() => setError('Unable to update a todo'))
      .finally(() => setDeletingIds(prev => prev.filter(id => id !== todo.id)));
  };

  const clearCompleted = () => {
    const completedTodos = todos.filter(todo => todo.completed);

    completedTodos.forEach(todo => handleDelete(todo.id));
  };

  if (!todoService.USER_ID) {
    return <UserWarning />;
  }

  const activeCount = todos.filter(t => !t.completed).length;

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>
      <div className="todoapp__content">
        <header className="todoapp__header">
          {todos.length > 0 && (
            <button
              type="button"
              className={cn('todoapp__toggle-all', {
                active: activeCount === 0,
              })}
              data-cy="ToggleAllButton"
            />
          )}
          <form onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              data-cy="NewTodoField"
              type="text"
              className="todoapp__new-todo"
              placeholder="What needs to be done?"
              value={query}
              onChange={e => setQuery(e.target.value)}
              disabled={isSubmitting}
            />
          </form>
        </header>

        {(todos.length > 0 || tempTodo) && (
          <section className="todoapp__main" data-cy="TodoList">
            {visibleTodos.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
                isDeleting={deletingIds.includes(todo.id)}
              />
            ))}
            {tempTodo && filter !== FilterStatus.Completed && (
              <TodoItem todo={tempTodo} isSubmitting={true} />
            )}
          </section>
        )}

        {todos.length > 0 && (
          <Footer
            activeCount={activeCount}
            filter={filter}
            hasCompleted={todos.some(t => t.completed)}
            onFilterChange={setFilter}
            onClear={clearCompleted}
          />
        )}
      </div>
      <ErrorNotification error={error} onErrorClose={() => setError(null)} />
    </div>
  );
};
