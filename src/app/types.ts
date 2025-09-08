export type ContactStatus = 'New' | 'In Progress' | 'Negotiation' | 'Won' | 'Lost';
export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskStatus = 'pending' | 'completed';
export type ActiveTab = 'dashboard' | 'contacts' | 'pipeline' | 'tasks' | 'reports' | 'settings';

export interface Note {
  id: number;
  text: string;
  date: string;
  author: string;
}

export interface Contact {
  id: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: ContactStatus;
  tags: string[];
  value: number;
  lastContact: string;
  notes: Note[];
}

export interface Task {
  id: number;
  title: string;
  dueDate: string;
  priority: TaskPriority;
  contactId: number;
  status: TaskStatus;
}

export interface FormProps {
    onClose: () => void;
}
  
export interface ContactDetailProps {
    contact: Contact;
    onClose: () => void;
}