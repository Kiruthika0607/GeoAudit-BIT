import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Settings2, 
  AlertCircle, 
  Edit3, 
  Save, 
  X,
  FileText,
  BadgeHelp
} from 'lucide-react';

export default function AdminChecklistManager({ checklist, onUpdateChecklist }) {
  const [editingItemId, setEditingItemId] = useState(null);
  
  // New Item states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState('Emergency Infrastructure');
  const [newWeight, setNewWeight] = useState(10);

  // Edit Item states
  const [editQuestion, setEditQuestion] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editWeight, setEditWeight] = useState(10);

  const handleStartEdit = (item) => {
    setEditingItemId(item.id);
    setEditQuestion(item.question);
    setEditDesc(item.description);
    setEditCategory(item.category);
    setEditWeight(item.weight);
  };

  const handleSaveEdit = (itemId) => {
    if (!editQuestion.trim()) {
      alert("Question title cannot be empty.");
      return;
    }

    const updatedChecklist = checklist.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          question: editQuestion,
          description: editDesc,
          category: editCategory,
          weight: parseInt(editWeight, 10)
        };
      }
      return item;
    });

    onUpdateChecklist(updatedChecklist);
    setEditingItemId(null);
  };

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!newQuestion.trim()) {
      alert("Please enter a checklist question title.");
      return;
    }

    const newId = `INF-0${checklist.length + 1}`; // Simple ID prefixing
    const newItem = {
      id: newId,
      category: newCategory,
      question: newQuestion,
      description: newDesc,
      weight: parseInt(newWeight, 10)
    };

    onUpdateChecklist([...checklist, newItem]);
    
    // Clear inputs
    setNewQuestion('');
    setNewDesc('');
    setNewWeight(10);
    setShowAddForm(false);
    alert(`Successfully added question "${newQuestion}" to ${newCategory}.`);
  };

  const handleDeleteQuestion = (itemId, questionText) => {
    if (window.confirm(`Are you sure you want to delete this verification question?\n"${questionText}"`)) {
      const updatedChecklist = checklist.filter(item => item.id !== itemId);
      onUpdateChecklist(updatedChecklist);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* View Header */}
      <div className="flex justify-between items-center bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
        <div>
          <h2 className="text-base font-bold tracking-tight">Fitness Verification Checklist Builder</h2>
          <p className="text-xs text-zinc-550 dark:text-zinc-400 mt-0.5">Configure compliance questions, scores, weights and verification categories.</p>
        </div>
        <button
          onClick={() => setShowAddForm(prev => !prev)}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg px-4 py-2 shadow-sm transition-colors"
        >
          {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{showAddForm ? 'Close Editor' : 'Add Check Item'}</span>
        </button>
      </div>

      {/* Add New Question Form */}
      {showAddForm && (
        <form onSubmit={handleAddQuestion} className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-md space-y-4 max-w-2xl">
          <h3 className="text-xs font-bold uppercase text-zinc-400 tracking-wider">Configure New Inspection Check</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="block font-semibold text-zinc-500">Inspection Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-800 focus:outline-none"
              >
                <option value="Emergency Infrastructure">Emergency Infrastructure</option>
                <option value="Pharmacy & Consumables">Pharmacy & Consumables</option>
                <option value="Ambulance Readiness">Ambulance Readiness</option>
                <option value="Sanitation & Bio-Waste">Sanitation & Bio-Waste</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-semibold text-zinc-500">Item Score Weight (Out of 100 total)</label>
              <input
                type="number"
                min="1"
                max="50"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="text-xs space-y-3">
            <div className="space-y-1.5">
              <label className="block font-semibold text-zinc-500">Question / Standard Title</label>
              <input
                type="text"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="e.g., Check AED pad expirations and battery light"
                className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-semibold text-zinc-500">Detailed Standard Procedure Instructions</label>
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                rows={3}
                placeholder="Describe what the auditor should inspect physically to certify this item..."
                className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 text-xs pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-zinc-250 hover:bg-zinc-50 rounded-lg text-zinc-650 font-semibold bg-transparent"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg px-4 py-2"
            >
              Save Question
            </button>
          </div>
        </form>
      )}

      {/* Checklist items list */}
      <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
        <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {checklist.map((item) => {
            const isEditing = editingItemId === item.id;
            return (
              <div key={item.id} className="p-5 flex flex-col md:flex-row justify-between items-start gap-4 text-xs">
                
                {isEditing ? (
                  /* Editing Mode Form */
                  <div className="flex-1 w-full space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-semibold text-zinc-400 mb-1">Category</label>
                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                          className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-xs"
                        >
                          <option value="Emergency Infrastructure">Emergency Infrastructure</option>
                          <option value="Pharmacy & Consumables">Pharmacy & Consumables</option>
                          <option value="Ambulance Readiness">Ambulance Readiness</option>
                          <option value="Sanitation & Bio-Waste">Sanitation & Bio-Waste</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-zinc-400 mb-1">Score Weight</label>
                        <input
                          type="number"
                          value={editWeight}
                          onChange={(e) => setEditWeight(e.target.value)}
                          className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg p-1.5 text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-400 mb-1">Question Title</label>
                      <input
                        type="text"
                        value={editQuestion}
                        onChange={(e) => setEditQuestion(e.target.value)}
                        className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-400 mb-1">Procedure Instructions</label>
                      <textarea
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        rows={2}
                        className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-xs"
                      />
                    </div>
                    
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingItemId(null)}
                        className="px-3.5 py-1.5 border border-zinc-250 rounded-lg text-zinc-650 hover:bg-zinc-50 bg-transparent font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(item.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg px-3.5 py-1.5 flex items-center gap-1"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Standard display Mode */
                  <>
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center flex-wrap gap-2.5">
                        <span className="font-mono font-bold bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 px-2 py-0.5 rounded">
                          {item.id}
                        </span>
                        <span className="text-[10px] bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 font-semibold px-2 py-0.5 rounded">
                          {item.category}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-medium">
                          Penalty Weight: {item.weight}% compliance
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-zinc-850 dark:text-zinc-150">{item.question}</h4>
                      <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-3xl">{item.description}</p>
                    </div>

                    <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(item)}
                        className="p-2 border border-zinc-200 dark:border-zinc-850 rounded-lg text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
                        title="Edit question text"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(item.id, item.question)}
                        className="p-2 border border-zinc-200 dark:border-zinc-850 rounded-lg text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                        title="Delete question"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
