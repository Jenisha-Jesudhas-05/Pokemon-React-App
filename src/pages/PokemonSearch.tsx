import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

interface PokemonType {
  type: {
    name: string;
  };
}

interface Pokemon {
  name: string;
  height: number;
  weight: number;
  sprites: {
    front_default: string;
  };
  types: PokemonType[];
}

const fetchPokemon = async (name: string): Promise<Pokemon> => {
  if (!name) throw new Error("No Pokémon name provided");
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name.toLowerCase()}`);
  if (!res.ok) throw new Error("Pokémon not found");
  return res.json();
};

const PokemonSearch = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const debounceTimeout = useRef<number | null>(null);

  const { data, error, isLoading, refetch } = useQuery<Pokemon, Error>({
    queryKey: ["pokemon", query],
    queryFn: () => fetchPokemon(query),
    enabled: false, // manual fetch only
  });

  // Debounced search effect
  useEffect(() => {
    if (!query) return;

    // Clear previous timeout
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    // Set new timeout to fetch after 500ms
    debounceTimeout.current = setTimeout(() => {
      refetch();
    }, 500);

    // Cleanup on unmount
    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [query, refetch]);

  return (
    <div className="py-8 sm:py-10 px-4 sm:px-6 md:px-0">
      <h2 className="text-3xl sm:text-4xl font-bold text-yellow-400 mb-6 text-center">
        Search Pokémon
      </h2>

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8 max-w-xl mx-auto">
        <input
          type="text"
          placeholder="Enter Pokémon name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-700 bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
        />
      </div>

      {isLoading && (
        <p className="text-center text-yellow-400 font-medium">Loading...</p>
      )}

      {error && (
        <p className="text-center text-red-500 font-medium">{error.message}</p>
      )}

      {data && (
        <div className="max-w-xs sm:max-w-md mx-auto bg-gray-900 p-5 sm:p-6 rounded-2xl shadow-lg text-center">
          <h3 className="text-2xl sm:text-3xl font-bold text-yellow-400 capitalize mb-4">
            {data.name}
          </h3>
          <img
            src={data.sprites.front_default}
            alt={data.name}
            className="w-24 sm:w-32 h-24 sm:h-32 mx-auto mb-4"
          />
          <div className="space-y-2 text-white text-sm sm:text-base mb-4">
            <p>
              <span className="text-gray-400 font-semibold">Height:</span>{" "}
              {data.height / 10} m
            </p>
            <p>
              <span className="text-gray-400 font-semibold">Weight:</span>{" "}
              {data.weight / 10} kg
            </p>
            <p>
              <span className="text-gray-400 font-semibold">Types:</span>{" "}
              {data.types.map((t) => t.type.name).join(", ")}
            </p>
          </div>
          <button
            onClick={() => navigate(`/pokemon/${data.name.toLowerCase()}`)}
            className="px-4 py-2 bg-yellow-400 text-black font-semibold rounded-lg hover:bg-yellow-500 transition"
          >
            Know More
          </button>
        </div>
      )}
    </div>
  );
};

export default PokemonSearch;
