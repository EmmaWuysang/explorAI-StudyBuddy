'use client';

export default function Footer() {
  const handleLogout = () => {
    console.log('Logging out...');
    alert('Logout functionality to be implemented');
  };

  const handleHelp = () => {
    console.log('Opening help...');
    alert('Help functionality to be implemented');
  };

  return (
    <footer className="w-full px-4 py-4 md:px-8">
      <div className="bg-bg-container backdrop-blur-sm rounded-3xl shadow-lg px-8 py-4 flex items-center justify-between border-2 border-accent-primary/30 transition-all duration-300">
        <button
          onClick={handleLogout}
          className="text-text-main text-xl font-semibold hover:text-accent-secondary hover:scale-105 transition-all duration-200"
        >
          Logout
        </button>
        
        <button
          onClick={handleHelp}
          className="text-text-main text-xl font-semibold hover:text-accent-secondary hover:scale-105 transition-all duration-200"
        >
          Help
        </button>
      </div>
    </footer>
  );
}