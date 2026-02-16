import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LabelList } from "recharts";

interface PokemonType {
  type: { name: string };
}

interface PokemonAbility {
  ability: { name: string };
}

interface PokemonStats {
  base_stat: number;
  stat: { name: string };
}

interface PokemonDetail {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: PokemonType[];
  abilities: PokemonAbility[];
  stats: PokemonStats[];
  cries?: {
    latest: string;
    legacy: string;
  };
}

interface PokemonSpecies {
  flavor_text_entries: {
    flavor_text: string;
    language: { name: string };
  }[];
}

const fetchPokemonDetail = async (name: string): Promise<{ pokemon: PokemonDetail; species: PokemonSpecies }> => {
  const pokemonRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
  if (!pokemonRes.ok) throw new Error("Failed to fetch Pokémon details");
  const pokemon = await pokemonRes.json();

  const speciesRes = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${name}`);
  if (!speciesRes.ok) throw new Error("Failed to fetch Pokémon species info");
  const species = await speciesRes.json();

  return { pokemon, species };
};

const PokemonDetailPage: React.FC = () => {
  const { name } = useParams<{ name: string }>();
  const navigate = useNavigate();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["pokemonDetail", name],
    queryFn: () => fetchPokemonDetail(name!),
    enabled: !!name,
  });

  if (isLoading) return <p className="text-center text-white mt-10">Loading Pokémon...</p>;
  if (isError) return <p className="text-center text-red-500 mt-10">{(error as Error).message}</p>;

  const pokemon = data!.pokemon;
  const species = data!.species;

  const statsData = pokemon.stats.map((s) => ({
    name: s.stat.name.toUpperCase(),
    value: s.base_stat,
  }));

  const flavorTextEntry = species.flavor_text_entries.find((e) => e.language.name === "en");
  const flavorText = flavorTextEntry ? flavorTextEntry.flavor_text.replace(/\n|\f/g, " ") : "";

  const playPokemonCry = () => {
    const cryUrl = pokemon.cries?.latest || pokemon.cries?.legacy;
    if (cryUrl) {
      const audio = new Audio(cryUrl);
      audio.play();
    } else {
      alert("Cry not available for this Pokémon.");
    }
  };

  return (
    <div className="bg-gray-800 min-h-screen text-white px-4 sm:px-6 md:px-24 py-8 sm:py-10">
      <button
        className="text-yellow-400 mb-6 hover:underline"
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>

      <div className="flex flex-col md:flex-row gap-6 sm:gap-10">
        <img
          src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`}
          alt={pokemon.name}
          className="w-36 h-36 sm:w-48 sm:h-48 self-center md:self-start"
        />

        <div className="flex-1">
          <h1 className="text-3xl sm:text-4xl font-bold text-yellow-400 capitalize">
            {pokemon.name} #{pokemon.id}
          </h1>

          <div className="mt-3 sm:mt-4">
            <span className="font-semibold">Types: </span>
            {pokemon.types.map((t) => (
              <span
                key={t.type.name}
                className="inline-block bg-yellow-400 text-gray-900 px-2 sm:px-3 py-1 mr-2 rounded-full text-sm sm:text-base capitalize"
              >
                {t.type.name}
              </span>
            ))}
          </div>

          <div className="mt-2">
            <span className="font-semibold">Abilities: </span>
            {pokemon.abilities.map((a) => (
              <span
                key={a.ability.name}
                className="inline-block bg-gray-700 px-2 sm:px-3 py-1 mr-2 rounded-full text-sm sm:text-base capitalize"
              >
                {a.ability.name}
              </span>
            ))}
          </div>

          <div className="mt-2 text-sm sm:text-base text-gray-300">
            <p>Height: {pokemon.height / 10} m</p>
            <p>Weight: {pokemon.weight / 10} kg</p>
          </div>

          {flavorText && (
            <p className="mt-4 text-gray-300 italic">
              {flavorText}
            </p>
          )}

          {/* Play Cry Button */}
          <button
            className="mt-4 px-4 py-2 bg-yellow-400 text-black font-semibold rounded-lg hover:bg-yellow-500 transition"
            onClick={playPokemonCry}
          >
            🔊 Play Cry
          </button>
        </div>
      </div>

    <div className="w-full h-56 sm:h-64 mt-8 sm:mt-10 bg-gray-900 rounded-lg p-2">
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={statsData} margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
      
      {/* X Axis */}
      <XAxis 
        dataKey="name" 
        tick={{ fill: '#D1D5DB', fontSize: 12 }} 
        axisLine={{ stroke: '#374151' }} 
        tickLine={false} 
      />

      {/* Y Axis */}
      <YAxis 
        tick={{ fill: '#D1D5DB', fontSize: 12 }} 
        axisLine={{ stroke: '#374151' }} 
        tickLine={false} 
      />

      {/* Bars */}
      <Bar 
        dataKey="value" 
        fill="#FACC15" 
        barSize={36} 
        radius={6} // single number is TS-safe
        background={{ fill: '#374151', radius: 6 }}
      >
        {/* LabelList to show value on hover */}
        <LabelList 
          dataKey="value" 
          position="top"
          // Type-safe formatter
          formatter={(val) => val ?? 0} 
        />
      </Bar>
    </BarChart>
  </ResponsiveContainer>
</div>



    </div>
  );
};

export default PokemonDetailPage;
