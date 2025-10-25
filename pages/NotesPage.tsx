
import React, { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Note } from '../types';
import { Plus, Trash2, Edit, Search } from 'lucide-react';

const NOTE_COLORS = ['#FFF9C4', '#FFCDD2', '#C8E6C9', '#BBDEFB', '#D1C4E9'];

const NotesPage: React.FC = () => {
  const [notes, setNotes] = useLocalStorage<Note[]>('app-notes', []);
  const [currentNote, setCurrentNote] = useState('');
  const [selectedColor, setSelectedColor] = useState(NOTE_COLORS[0]);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleAddOrUpdateNote = () => {
    if (currentNote.trim() === '') return;

    if (editingNoteId) {
      setNotes(notes.map(n => n.id === editingNoteId ? { ...n, text: currentNote, color: selectedColor } : n));
      setEditingNoteId(null);
    } else {
      const newNote: Note = {
        id: Date.now().toString(),
        text: currentNote,
        color: selectedColor,
        createdAt: Date.now(),
      };
      setNotes([...notes, newNote]);
    }
    setCurrentNote('');
    setSelectedColor(NOTE_COLORS[0]);
  };

  const handleEditNote = (note: Note) => {
    setEditingNoteId(note.id);
    setCurrentNote(note.text);
    setSelectedColor(note.color);
  };

  const handleDeleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
  };
  
  const filteredNotes = useMemo(() => {
    return notes
      .filter(note => note.text.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [notes, searchTerm]);

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-100px)]">
      <div className="relative">
        <input
          type="text"
          placeholder="Search notes..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full p-3 pl-10 bg-b2 dark:bg-dark-b2 border border-b3 dark:border-dark-b3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
      </div>
      
      <div className="flex-grow overflow-y-auto pr-2 -mr-2">
        {filteredNotes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {filteredNotes.map(note => (
              <div key={note.id} className="p-4 rounded-lg shadow-sm flex flex-col justify-between" style={{ backgroundColor: note.color }}>
                <p className="text-gray-800 break-words mb-4">{note.text}</p>
                <div className="flex justify-end gap-2">
                  <button onClick={() => handleEditNote(note)} className="p-2 text-gray-600 hover:text-blue-500"><Edit size={18} /></button>
                  <button onClick={() => handleDeleteNote(note.id)} className="p-2 text-gray-600 hover:text-red-500"><Trash2 size={18} /></button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 dark:text-gray-400 mt-10">No notes found.</div>
        )}
      </div>

      <div className="mt-auto p-4 bg-b2 dark:bg-dark-b2 rounded-lg shadow-md">
        <textarea
          value={currentNote}
          onChange={e => setCurrentNote(e.target.value)}
          placeholder="Write a new note..."
          className="w-full p-2 bg-transparent border-b border-b3 dark:border-dark-b3 focus:outline-none focus:border-primary resize-none"
          rows={3}
        />
        <div className="flex justify-between items-center mt-2">
          <div className="flex gap-2">
            {NOTE_COLORS.map(color => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`w-6 h-6 rounded-full transition-transform transform hover:scale-110 ${selectedColor === color ? 'ring-2 ring-primary ring-offset-2 ring-offset-b2 dark:ring-offset-dark-b2' : ''}`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <button onClick={handleAddOrUpdateNote} className="bg-primary text-white p-2 rounded-full hover:bg-primary-focus">
            {editingNoteId ? <Edit size={20} /> : <Plus size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotesPage;
