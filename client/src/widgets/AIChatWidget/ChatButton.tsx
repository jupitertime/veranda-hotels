interface ChatButtonProps {
  isOpen: boolean;
  onClick: () => void;
}

export default function ChatButton({ isOpen, onClick }: ChatButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary to-blue-600 text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 group"
      aria-label="AI Chat"
    >
      {isOpen ? (
        <span className="material-symbols-outlined text-3xl">close</span>
      ) : (
        <div className="relative">
          <span className="material-symbols-outlined text-3xl group-hover:scale-110 transition-transform">
            smart_toy
          </span>
          {/* Пульсирующий индикатор */}
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>
        </div>
      )}
    </button>
  );
}
