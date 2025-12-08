'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import { Target, Calendar, Plus, Check } from 'lucide-react';

interface StudyGoal {
  id: number;
  intention: string;
  weeklyGoal: string;
  completed: boolean;
}

export default function StudyGoalsPage() {
  const [isSidebarMinimized, setIsSidebarMinimized] = useState(false);
  
  // Start with empty goals
  const [goals, setGoals] = useState<StudyGoal[]>([]);

  const [newIntention, setNewIntention] = useState('');
  const [newWeeklyGoal, setNewWeeklyGoal] = useState('');
  const [showForm, setShowForm] = useState(false);

  const handleSetGoal = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newIntention.trim() || !newWeeklyGoal.trim()) {
      alert("Oh, empty goals? How ambitious. Fill in both fields, please.");
      return;
    }

    const newGoal: StudyGoal = {
      id: Date.now(),
      intention: newIntention,
      weeklyGoal: newWeeklyGoal,
      completed: false,
    };

    setGoals([...goals, newGoal]);
    setNewIntention('');
    setNewWeeklyGoal('');
    setShowForm(false);
    
    alert("Goal set! Now let's see if you actually follow through...");
  };

  const toggleGoalCompletion = (id: number) => {
    setGoals(goals.map(goal => 
      goal.id === id ? { ...goal, completed: !goal.completed } : goal
    ));
  };

  return (
    <div className="min-h-screen bg-bg-main flex flex-col transition-colors duration-300">
      {/* Header */}
      <Header 
        isCalendarMinimized={isSidebarMinimized}
        onToggleCalendar={() => setIsSidebarMinimized(!isSidebarMinimized)}
      />

      {/* Main Content */}
      <div className="flex-1 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2 flex-wrap gap-4">
              <h1 className="text-4xl md:text-5xl font-bold text-text-main transition-colors duration-300">
                Weekly Study Goals
              </h1>
              <button
                onClick={() => setShowForm(!showForm)}
                className="flex items-center gap-2 px-6 py-3 bg-accent-primary text-text-main 
                           rounded-full font-bold hover:bg-accent-secondary hover:text-white 
                           hover:scale-105 transition-all shadow-lg duration-300"
              >
                <Plus size={20} />
                New Goal
              </button>
            </div>
            <p className="text-text-muted text-lg transition-colors duration-300">
              Set your intentions and track your progress
            </p>
          </div>

          {/* New Goal Form */}
          {showForm && (
            <div className="bg-bg-container backdrop-blur-sm rounded-2xl p-6 shadow-lg 
                            border-2 border-accent-primary mb-6 transition-all duration-300">
              <h2 className="text-2xl font-bold text-text-main mb-4 flex items-center gap-2 transition-colors duration-300">
                <Target size={24} />
                Set a New Goal
              </h2>
              <form onSubmit={handleSetGoal} className="space-y-4">
                <div>
                  <label className="block text-text-main font-semibold mb-2 transition-colors duration-300">
                    Intention: What do you want to achieve?
                  </label>
                  <input
                    type="text"
                    value={newIntention}
                    onChange={(e) => setNewIntention(e.target.value)}
                    placeholder="e.g., Master Derivatives, Finish Essay, Learn Python"
                    className="w-full px-4 py-3 bg-input-bg rounded-xl text-text-main 
                               placeholder-text-muted focus:outline-none focus:ring-2 
                               focus:ring-accent-secondary border border-accent-primary/30 font-medium transition-all duration-300"
                  />
                </div>

                <div>
                  <label className="block text-text-main font-semibold mb-2 flex items-center gap-2 transition-colors duration-300">
                    <Calendar size={18} />
                    Weekly Goal / Target Date
                  </label>
                  <input
                    type="text"
                    value={newWeeklyGoal}
                    onChange={(e) => setNewWeeklyGoal(e.target.value)}
                    placeholder="e.g., Complete by Friday, 5 hours of study this week"
                    className="w-full px-4 py-3 bg-input-bg rounded-xl text-text-main 
                               placeholder-text-muted focus:outline-none focus:ring-2 
                               focus:ring-accent-secondary border border-accent-primary/30 font-medium transition-all duration-300"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-accent-primary text-text-main rounded-full 
                               font-bold hover:bg-accent-secondary hover:text-white hover:scale-105 
                               transition-all shadow-md duration-300"
                  >
                    Set Goal
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-6 py-3 bg-bg-container text-text-main rounded-full 
                               font-semibold hover:bg-accent-primary/20 transition-all duration-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Goals List */}
          <div className="space-y-4">
            {goals.map((goal) => (
              <div
                key={goal.id}
                className={`bg-bg-container backdrop-blur-sm rounded-2xl p-6 shadow-lg 
                           border-2 transition-all duration-300 ${
                  goal.completed
                    ? 'border-green-500 bg-green-50/50'
                    : 'border-accent-primary/30 hover:border-accent-primary'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <button
                        onClick={() => toggleGoalCompletion(goal.id)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center 
                                   justify-center transition-all hover:scale-110 duration-300 ${
                          goal.completed
                            ? 'bg-green-500 border-green-500'
                            : 'border-text-main hover:border-accent-primary'
                        }`}
                      >
                        {goal.completed && <Check size={16} className="text-white" />}
                      </button>
                      <h3 className={`text-xl font-bold transition-colors duration-300 ${
                        goal.completed
                          ? 'text-green-600 line-through'
                          : 'text-text-main'
                      }`}>
                        {goal.intention}
                      </h3>
                    </div>
                    <div className="ml-9">
                      <p className="text-text-muted font-medium flex items-center gap-2 transition-colors duration-300">
                        <Calendar size={16} />
                        {goal.weeklyGoal}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {goals.length === 0 && (
            <div className="text-center py-16">
              <div className="bg-bg-container backdrop-blur-sm rounded-3xl p-12 shadow-lg border-2 border-accent-primary/30 transition-all duration-300">
                <Target size={64} className="mx-auto text-text-main opacity-30 mb-4 transition-colors duration-300" />
                <p className="text-2xl font-bold text-text-main mb-2 transition-colors duration-300">
                  No goals set yet
                </p>
                <p className="text-text-muted mb-4 transition-colors duration-300">
                  Set your weekly study goals and track your progress
                </p>
                <button
                  onClick={() => setShowForm(true)}
                  className="px-6 py-3 bg-accent-primary text-text-main rounded-full 
                             font-bold hover:bg-accent-secondary hover:text-white 
                             hover:scale-105 transition-all shadow-lg duration-300"
                >
                  Set Your First Goal
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
