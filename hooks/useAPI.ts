import { useQuery, useMutation, useQueryClient } from 'react-query';
import { contactsAPI, tasksAPI, statsAPI, APIContact, APITask } from '../src/app/services/api';

// Contact hooks
export const useContacts = (params?: {
  status?: string;
  q?: string;
  page?: number;
  limit?: number;
}) => {
  return useQuery(
    ['contacts', params],
    () => contactsAPI.getAll(params),
    {
      select: (response) => response.data,
      staleTime: 5 * 60 * 1000,
      retry: 2,
    }
  );
};

export const useContact = (id: string) => {
  return useQuery(
    ['contact', id],
    () => contactsAPI.getById(id),
    {
      select: (response) => response.data.data,
      enabled: !!id,
      staleTime: 5 * 60 * 1000,
    }
  );
};

export const useCreateContact = () => {
  const queryClient = useQueryClient();
  return useMutation(contactsAPI.create, {
    onSuccess: () => {
      queryClient.invalidateQueries(['contacts']);
      queryClient.invalidateQueries(['dashboard-stats']);
    },
    onError: (error) => {
      console.error('Error creating contact:', error);
    },
  });
};

export const useUpdateContact = () => {
  const queryClient = useQueryClient();
  return useMutation(
    ({ id, data }: { id: string; data: Partial<APIContact> }) =>
      contactsAPI.update(id, data),
    {
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries(['contacts']);
        queryClient.invalidateQueries(['contact', variables.id]);
        queryClient.invalidateQueries(['dashboard-stats']);
      },
    }
  );
};

export const useDeleteContact = () => {
  const queryClient = useQueryClient();
  return useMutation(contactsAPI.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries(['contacts']);
      queryClient.invalidateQueries(['dashboard-stats']);
    },
  });
};

// Task hooks
export const useTasks = (params?: {
  status?: string;
  priority?: string;
  contactId?: string;
  page?: number;
  limit?: number;
}) => {
  return useQuery(
    ['tasks', params],
    () => tasksAPI.getAll(params),
    {
      select: (response) => response.data,
      staleTime: 5 * 60 * 1000,
      retry: 2,
    }
  );
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();
  return useMutation(tasksAPI.create, {
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      queryClient.invalidateQueries(['dashboard-stats']);
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  return useMutation(
    ({ id, data }: { id: string; data: Partial<APITask> }) =>
      tasksAPI.update(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['tasks']);
        queryClient.invalidateQueries(['dashboard-stats']);
      },
    }
  );
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  return useMutation(tasksAPI.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      queryClient.invalidateQueries(['dashboard-stats']);
    },
  });
};

// Dashboard stats hook
export const useDashboardStats = () => {
  return useQuery(
    ['dashboard-stats'],
    () => statsAPI.getDashboard(),
    {
      select: (response) => response.data.data,
      staleTime: 2 * 60 * 1000,
      retry: 2,
    }
  );
};
