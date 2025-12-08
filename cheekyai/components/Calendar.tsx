'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';

export default function Calendar() {
  const [currentMonth] = useState('NOV');
  
  const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  
  // Calendar data for November (starting on Friday = 1st)
  const calendarDays = [
    { day: null }, { day: null }, { day: null }, { day: null }, { day: null }, { day: null }, { day: 1 },
    { day: 2 }, { day: 3 }, { day: 4 }, { day: 5 }, { day: 6 }, { day: 7, marker: 'secondary' }, { day: 8 },
    { day: 9 }, { day: 10 }, { day: 11 }, { day: 12 }, { day: 13, marker: 'secondary' }, { day: 14 }, { day: 15 },
    { day: 16 }, { day: 17 }, { day: 18, marker: 'primary' }, { day: 19 }, { day: 20, marker: 'user' }, { day: 21 }, { day: 22 },
    { day: 23 }, { day: 24 }, { day: 25 }, { day: 26 }, { day: 27 }, { day: 28 }, { day: 29 },
    { day: 30 },
  ];

  return (
    <div className="bg-container backdrop-blur-sm rounded-3xl shadow-lg p-6 w-full max-w-md border-2 border-accent-1/30 transition-all duration-300">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-text text-3xl font-bold transition-colors duration-300">{currentMonth}</h2>
        <button className="text-text hover:opacity-70 transition-opacity" aria-label="Edit calendar">
          <Pencil size={24} />
        </button>
      </div>

      {/* Days of Week */}
      <div className="grid grid-cols-7 gap-2 mb-3">
        {daysOfWeek.map((day, index) => (
          <div
            key={index}
            className="text-text text-xl font-semibold text-center transition-colors duration-300"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Separator Line */}
      <div className="w-full h-[2px] bg-accent-1 mb-3 transition-colors duration-300"></div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {calendarDays.map((item, index) => (
          <div
            key={index}
            className="flex flex-col items-center justify-center h-12 relative"
          >
            {item.day && (
              <>
                <span className="text-text text-2xl font-medium transition-colors duration-300">
                  {item.day}
                </span>
                {item.marker && (
                  <div
                    className={`absolute bottom-0 w-10 h-[3px] rounded-full transition-colors duration-300 ${
                      item.marker === 'secondary'
                        ? 'bg-accent-2'
                        : item.marker === 'primary'
                        ? 'bg-accent-1'
                        : 'bg-user-bubble'
                    }`}
                  ></div>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
