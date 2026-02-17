import React from 'react';
import cn from 'classnames';
import { FilterStatus } from '../types/filterStatus';

interface Props {
  activeCount: number;
  filter: FilterStatus;
  hasCompleted: boolean;
  onFilterChange: (status: FilterStatus) => void;
  onClear: () => void;
}

export const Footer: React.FC<Props> = ({
  activeCount,
  filter,
  hasCompleted,
  onFilterChange,
  onClear,
}) => {
  return (
    <footer className="todoapp__footer" data-cy="Footer">
      <span className="todo-count" data-cy="TodosCounter">
        {activeCount} items left
      </span>

      <nav className="filter" data-cy="Filter">
        {Object.values(FilterStatus).map(status => (
          <a
            key={status}
            href={`#/${status === FilterStatus.All ? '' : status}`}
            className={cn('filter__link', { selected: filter === status })}
            data-cy={`FilterLink${status.charAt(0).toUpperCase() + status.slice(1)}`}
            onClick={() => onFilterChange(status)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </a>
        ))}
      </nav>

      <button
        type="button"
        className="todoapp__clear-completed"
        data-cy="ClearCompletedButton"
        disabled={!hasCompleted}
        onClick={onClear}
        style={{ visibility: hasCompleted ? 'visible' : 'hidden' }}
      >
        Clear completed
      </button>
    </footer>
  );
};
