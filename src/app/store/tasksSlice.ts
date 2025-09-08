import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Task } from '../types';

const mockTasks: Task[] = [
  {
    id: 1,
    title: 'Follow up with John Doe',
    dueDate: '2025-08-14',
    priority: 'high',
    contactId: 1,
    status: 'pending'
  },
  {
    id: 2,
    title: 'Send proposal to Jane Smith',
    dueDate: '2025-08-15',
    priority: 'medium',
    contactId: 2,
    status: 'pending'
  }
];

interface TasksState {
  tasks: Task[];
}

const initialState: TasksState = {
  tasks: mockTasks,
};

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    addTask: (state, action: PayloadAction<Task>) => {
      state.tasks.push(action.payload);
    },
  },
});

export const { addTask } = tasksSlice.actions;
export default tasksSlice.reducer;