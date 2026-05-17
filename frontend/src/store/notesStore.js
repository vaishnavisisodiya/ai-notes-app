import { create } from 'zustand';
import api from '../utils/api';

const useNotesStore = create((set, get) => ({
  notes: [],
  activeNote: null,
  loading: false,
  saving: false,
  aiLoading: false,
  error: null,
  filters: { search: '', tag: '', category: '', sort: 'updated', archived: false },

  fetchNotes: async (filters = {}) => {
    set({ loading: true, error: null });
    try {
      const params = { ...get().filters, ...filters };
      const query = new URLSearchParams();
      if (params.search) query.set('search', params.search);
      if (params.tag) query.set('tag', params.tag);
      if (params.category) query.set('category', params.category);
      if (params.sort) query.set('sort', params.sort);
      query.set('archived', params.archived ? 'true' : 'false');

      const { data } = await api.get(`/notes?${query}`);
      set({ notes: data.notes, loading: false });
    } catch (err) {
      set({ error: 'Failed to fetch notes', loading: false });
    }
  },

  createNote: async (noteData = {}) => {
    try {
      const { data } = await api.post('/notes', noteData);
      set(state => ({ notes: [data.note, ...state.notes], activeNote: data.note }));
      return data.note;
    } catch (err) {
      set({ error: 'Failed to create note' });
      return null;
    }
  },

  updateNote: async (id, updates) => {
    set({ saving: true });
    try {
      const { data } = await api.patch(`/notes/${id}`, updates);
      set(state => ({
        notes: state.notes.map(n => n.id === id ? data.note : n),
        activeNote: state.activeNote?.id === id ? data.note : state.activeNote,
        saving: false
      }));
      return data.note;
    } catch (err) {
      set({ saving: false, error: 'Failed to save note' });
      return null;
    }
  },

  deleteNote: async (id) => {
    try {
      await api.delete(`/notes/${id}`);
      set(state => ({
        notes: state.notes.filter(n => n.id !== id),
        activeNote: state.activeNote?.id === id ? null : state.activeNote
      }));
    } catch (err) {
      set({ error: 'Failed to delete note' });
    }
  },

  setActiveNote: (note) => set({ activeNote: note }),

  generateAI: async (noteId) => {
    set({ aiLoading: true });
    try {
      const { data } = await api.post(`/notes/${noteId}/generate-summary`);
      set(state => ({
        notes: state.notes.map(n => n.id === noteId ? {
          ...n,
          ai_summary: data.summary,
          ai_action_items: data.action_items,
          ai_suggested_title: data.suggested_title
        } : n),
        activeNote: state.activeNote?.id === noteId ? {
          ...state.activeNote,
          ai_summary: data.summary,
          ai_action_items: data.action_items,
          ai_suggested_title: data.suggested_title
        } : state.activeNote,
        aiLoading: false
      }));
      return data;
    } catch (err) {
      set({ aiLoading: false, error: err.response?.data?.error || 'AI generation failed' });
      return null;
    }
  },

  shareNote: async (noteId) => {
    try {
      const { data } = await api.post(`/notes/${noteId}/share`);
      return data;
    } catch (err) {
      set({ error: 'Failed to share note' });
      return null;
    }
  },

  setFilters: (filters) => {
    set(state => ({ filters: { ...state.filters, ...filters } }));
  },

  clearError: () => set({ error: null })
}));

export default useNotesStore;
