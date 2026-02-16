import { useNavigate } from "react-router-dom";

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="bg-gray-900 text-gray-100 py-20 px-6 sm:px-12 md:px-24 text-center rounded-b-3xl shadow-lg">
      <h1 className="text-4xl sm:text-5xl font-extrabold mb-6 leading-snug sm:leading-tight">
        <span className="text-white">Welcome to </span>
        <span className="text-yellow-400">Pokémon Explorer</span>
      </h1>

      <p className="text-base sm:text-lg md:text-xl mb-8 text-gray-300 max-w-2xl mx-auto">
        Discover, search, and learn about your favorite Pokémon!
      </p>

      <button
        onClick={() => navigate("/pokemon")}
        className="px-6 sm:px-8 py-3 sm:py-4 bg-yellow-400 text-gray-900 font-semibold rounded-xl shadow hover:bg-yellow-500 transition"
      >
        Start Exploring
      </button>
    </section>
  );
};

export default Hero;
