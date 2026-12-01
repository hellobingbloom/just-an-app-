import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import TmdbRow from "@/components/TmdbRow";
import {
  movieRecommendations,
  movieSimilar,
  searchMovies,
  searchTv,
  tvRecommendations,
  tvSimilar,
  type TmdbItem,
} from "@/lib/tmdb";
import { readPersonalizationHistory, type PersonalizationHistory, type PersonalizationTitle } from "@/lib/personalization";

const queryOptions = { staleTime: 1000 * 60 * 30, gcTime: 1000 * 60 * 60 * 6 };

interface Props {
  placement?: "first" | "middle" | "last";
}

const uniqueItems = (items: TmdbItem[]) => {
  const seen = new Set<string>();
  return items.filter((item) => {
    const type = item.media_type || (item.first_air_date ? "tv" : "movie");
    const key = `${type}:${item.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const PersonalizedHomeRows = ({ placement = "first" }: Props) => {
  const [history, setHistory] = useState<PersonalizationHistory>({ searches: [], watched: [] });

  useEffect(() => {
    setHistory(readPersonalizationHistory());
  }, []);

  const latestSearch = history.searches[0];
  const searchResults = useQuery({
    queryKey: ["personalization", "search", latestSearch],
    queryFn: async () => {
      if (!latestSearch) return [];
      const [movies, shows] = await Promise.all([searchMovies(latestSearch), searchTv(latestSearch)]);
      return uniqueItems([...movies, ...shows]);
    },
    enabled: Boolean(latestSearch),
    ...queryOptions,
  });

  const anchor = useMemo<PersonalizationTitle | undefined>(() => {
    if (history.watched[0]) return history.watched[0];
    const result = searchResults.data?.[0];
    return result
      ? {
          id: result.id,
          type: result.media_type || (result.first_air_date ? "tv" : "movie"),
          title: result.title,
        }
      : undefined;
  }, [history.watched, searchResults.data]);

  const recommended = useQuery({
    queryKey: ["personalization", "recommended", anchor?.type, anchor?.id],
    queryFn: () => anchor?.type === "tv" ? tvRecommendations(anchor.id) : movieRecommendations(anchor!.id),
    enabled: Boolean(anchor),
    ...queryOptions,
  });

  const more = useQuery({
    queryKey: ["personalization", "more", anchor?.type, anchor?.id],
    queryFn: () => anchor?.type === "tv" ? tvSimilar(anchor.id) : movieSimilar(anchor!.id),
    enabled: Boolean(anchor),
    ...queryOptions,
  });

  const hasActivity = Boolean(latestSearch || history.watched.length);
  if (!hasActivity) return null;

  if (placement === "first") {
    return (
      <>
        <TmdbRow
          title="Made for You"
          items={recommended.data?.slice(0, 10)}
          isLoading={Boolean(anchor) && recommended.isLoading}
        />
        {latestSearch && (
          <TmdbRow
            title="Based on Your Search"
            items={searchResults.data}
            isLoading={searchResults.isLoading}
          />
        )}
      </>
    );
  }

  if (placement === "middle") {
    return (
      <TmdbRow
        title={anchor?.type === "tv" ? "Shows You Might Love" : "Movies You Might Love"}
        items={recommended.data?.slice(10)}
        isLoading={Boolean(anchor) && recommended.isLoading}
        type={anchor?.type}
      />
    );
  }

  return (
    <TmdbRow
      title="Similar to What You Like"
      items={more.data}
      isLoading={Boolean(anchor) && more.isLoading}
      type={anchor?.type}
    />
  );
};

export default PersonalizedHomeRows;