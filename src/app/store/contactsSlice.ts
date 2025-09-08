import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Contact } from '../types';

const mockContacts: Contact[] = [
  {
    id: 1,
    name: 'John Doe',
    company: 'Acme Corp',
    email: 'john@acme.com',
    phone: '+1 234-567-8900',
    status: 'New',
    tags: ['Hot Lead', 'Enterprise'],
    value: 15000,
    lastContact: '2025-08-10',
    notes: [
      { id: 1, text: 'Initial contact made via LinkedIn', date: '2025-08-10', author: 'Sarah' },
      { id: 2, text: 'Scheduled demo for next week', date: '2025-08-11', author: 'Mike' }
    ]
  },
  {
    id: 2,
    name: 'Jane Smith',
    company: 'Tech Solutions',
    email: 'jane@techsol.com',
    phone: '+1 234-567-8901',
    status: 'In Progress',
    tags: ['Warm Lead'],
    value: 8000,
    lastContact: '2025-08-12',
    notes: [
      { id: 3, text: 'Interested in premium package', date: '2025-08-12', author: 'John' }
    ]
  }
];

interface ContactsState {
  contacts: Contact[];
}

const initialState: ContactsState = {
  contacts: mockContacts,
};

const contactsSlice = createSlice({
  name: 'contacts',
  initialState,
  reducers: {
    addContact: (state, action: PayloadAction<Contact>) => {
      state.contacts.push(action.payload);
    },
  },
});

export const { addContact } = contactsSlice.actions;
export default contactsSlice.reducer;