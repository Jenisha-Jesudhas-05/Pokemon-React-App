import React, { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import type { InfiniteData } from "@tanstack/react-query";

interface PokemonListItem {
  name: string;
  url: string;
}

interface PokemonListResponse {
  results: PokemonListItem[];
  next: string | null;
}

const fetchPokemonList = async ({
  pageParam,
}: {
  pageParam: number;
}): Promise<PokemonListResponse> => {
  const res = await fetch(
    `https://pokeapi.co/api/v2/pokemon?limit=20&offset=${pageParam}`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch Pokémon");
  }

  return res.json();
};

const Pokemon: React.FC = () => {
  const navigate = useNavigate();
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isPending,
    isError,
    error,
  } = useInfiniteQuery<
    PokemonListResponse,
    Error,
    InfiniteData<PokemonListResponse>,
    string[],
    number
  >({
    queryKey: ["pokemonList"],
    queryFn: fetchPokemonList,
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) => {
      if (!lastPage.next) return undefined;
      return pages.length * 20;
    },
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 1 }
    );

    const currentRef = loadMoreRef.current;
    if (currentRef) observer.observe(currentRef);

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [fetchNextPage, hasNextPage]);

  if (isPending) {
    return <p className="text-center text-white mt-10">Loading Pokémon...</p>;
  }

  if (isError) {
    return (
      <p className="text-center text-red-500 mt-10">{error.message}</p>
    );
  }

  return (
    <div className="bg-gray-800 min-h-screen text-white px-4 sm:px-6 md:px-24 py-10">
      <h1 className="text-3xl sm:text-4xl font-bold text-yellow-400 mb-8 sm:mb-10 text-center">
        Pokémon List
      </h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6 gap-y-6">
        {data?.pages.map((page, pageIndex) =>
          page.results.map((pokemon) => {
            const id = pokemon.url.split("/").filter(Boolean).pop();

            return (
              <button
                key={`${pokemon.name}-${pageIndex}`}
                onClick={() => navigate(`/pokemon/${pokemon.name}`)}
                className="bg-gray-900 p-3 sm:p-4 rounded-xl shadow-md hover:shadow-yellow-400/40 hover:scale-105 transition transform duration-200 text-center capitalize font-semibold flex flex-col items-center"
              >
                {id && (
                  <img
                    src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`}
                    alt={pokemon.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 mb-2"
                  />
                )}
                {pokemon.name}
              </button>
            );
          })
        )}
      </div>

      <div
        ref={loadMoreRef}
        className="h-12 mt-8 sm:mt-10 flex justify-center items-center"
      >
        {isFetchingNextPage && (
          <p className="text-yellow-400">Loading more...</p>
        )}
      </div>
    </div>
  );
};

export default Pokemon;
