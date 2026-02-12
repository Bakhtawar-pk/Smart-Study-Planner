import React, { useState } from 'react';
import { Plus, Trash2, Calendar, BookOpen, BarChart } from 'lucide-react';
import { Subject, Difficulty, SUBJECT_COLORS } from '../types';

interface SubjectFormProps {
  subjects: Subject[];
  setSubjects: React.Dispatch<React.SetStateAction<Subject[]>>;
  onGenerate: () => void;
  isGenerating: boolean;
}

const SubjectForm: React.FC<SubjectFormProps> = ({ subjects, setSubjects, onGenerate, isGenerating }) => {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.Medium);

  const handleAdd = () => {
    if (!name || !date) return;
    
    const newSubject: Subject = {
      id: crypto.randomUUID(),
      name,
      examDate: date,
      difficulty,
      color: SUBJECT_COLORS[subjects.length % SUBJECT_COLORS.length]
    };

    setSubjects([...subjects, newSubject]);
    setName('');
    setDate('');
    setDifficulty(Difficulty.Medium);
  };

  const handleRemove = (id: string) => {
    setSubjects(subjects.filter(s => s.id !== id));
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-indigo-600" />
        Manage Subjects
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6 items-end">
        <div className="md:col-span-4">
          <label className="block text-sm font-medium text-slate-600 mb-1">Subject Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Calculus II"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
          />
        </div>
        
        <div className="md:col-span-3">
          <label className="block text-sm font-medium text-slate-600 mb-1">Exam Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
          />
        </div>

        <div className="md:col-span-3">
          <label className="block text-sm font-medium text-slate-600 mb-1">Difficulty</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
          >
            <option value={Difficulty.Easy}>Easy</option>
            <option value={Difficulty.Medium}>Medium</option>
            <option value={Difficulty.Hard}>Hard</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <button
            onClick={handleAdd}
            disabled={!name || !date}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        {subjects.length === 0 && (
          <p className="text-center text-slate-400 py-4 italic">No subjects added yet.</p>
        )}
        {subjects.map((subject) => (
          <div key={subject.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: subject.color }}></div>
              <div>
                <p className="font-medium text-slate-800">{subject.name}</p>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {subject.examDate}</span>
                  <span className="flex items-center gap-1"><BarChart className="w-3 h-3" /> {subject.difficulty}</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => handleRemove(subject.id)}
              className="text-slate-400 hover:text-red-500 transition-colors p-2"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={onGenerate}
        disabled={subjects.length === 0 || isGenerating}
        className={`w-full py-3 rounded-lg font-bold text-lg shadow-lg shadow-indigo-200 transition-all transform hover:scale-[1.01] active:scale-[0.99] 
          ${subjects.length === 0 || isGenerating 
            ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none' 
            : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-700 hover:to-violet-700'}`}
      >
        {isGenerating ? 'Analyzing & Planning...' : 'Generate Smart Plan'}
      </button>
    </div>
  );
};

export default SubjectForm;
