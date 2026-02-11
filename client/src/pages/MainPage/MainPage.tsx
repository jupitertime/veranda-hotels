import SearchBar from '../../components/searchBar';

const MainPage: React.FC = () => {
  return (
    <div className="fixed inset-0 overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(/hero-background.jpg)', 
          filter: 'brightness(0.75) saturate(0.7)'
        }}
      />
      {/* Полупрозрачный темный overlay для лучшей читаемости белого текста */}
      <div className="absolute inset-0 bg-black/40" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative z-10 text-white px-4 text-center w-full max-w-6xl">
          <h1 className="text-5xl font-bold mb-4">
          Начните свой путь к поиску идеального места, которое станет вашим вторым домом
          </h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
          {/* Откройте для себя широкий выбор арендуемой недвижимости, подобранной специально под ваш образ жизни и потребности! */}
          </p>
          <div className="w-full max-w-4xl mx-auto">
            <SearchBar />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainPage;