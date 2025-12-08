interface LandingPageProps {
  onStartStudying: () => void;
}

export default function LandingPage({ onStartStudying }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-bg-main flex flex-col items-center justify-center px-4 transition-colors duration-300">
      <div className="text-center space-y-8">
        {/* Main Title */}
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-text-main leading-tight transition-colors duration-300">
          cheeky : your sassy ai
          <br />
          study companion
        </h1>

        {/* Start Studying Button */}
        <button
          onClick={onStartStudying}
          className="mt-12 px-12 py-5 bg-accent-primary text-text-main text-xl font-bold rounded-full 
                     hover:bg-accent-secondary hover:text-white hover:scale-105 transition-all duration-300 shadow-lg 
                     hover:shadow-xl active:scale-95"
        >
          Start Studying
        </button>
      </div>
    </div>
  );
}