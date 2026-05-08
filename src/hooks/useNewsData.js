import { useEffect, useRef, useState } from "react";
import { fetchNewsByCategory } from "../services/newsService";
import { clearCache, readCache, writeCache } from "../utils/cache";
import { titleCase } from "../utils/formatters";

const NEWS_CACHE_DURATION = 15 * 60 * 1000;
const NEWS_CATEGORIES = ["science", "technology", "space", "world", "business"];
const ALL_CATEGORY = "all";

function createCategoryRecord(factory) {
  return NEWS_CATEGORIES.reduce((record, category) => {
    record[category] =
      typeof factory === "function" ? factory(category) : factory;
    return record;
  }, {});
}

function getCacheKey(category) {
  return `orbital-pulse-news:${category}`;
}

export function useNewsData({ onNotify } = {}) {
  const [articlesByCategory, setArticlesByCategory] = useState(() =>
    createCategoryRecord(() => []),
  );
  const [loadingByCategory, setLoadingByCategory] = useState(() =>
    createCategoryRecord(() => false),
  );
  const [errorsByCategory, setErrorsByCategory] = useState(() =>
    createCategoryRecord(() => null),
  );
  const [metaByCategory, setMetaByCategory] = useState(() =>
    createCategoryRecord(() => ({
      provider: null,
      fallback: false,
      updatedAt: null,
      warning: null,
    })),
  );
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORY);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [isHydrating, setIsHydrating] = useState(true);
  const onNotifyRef = useRef(onNotify);

  useEffect(() => {
    onNotifyRef.current = onNotify;
  }, [onNotify]);

  async function refreshCategory(category, options = {}) {
    const { manual = false, silent = false } = options;

    if (manual) {
      onNotifyRef.current?.({
        type: "info",
        title: "Refreshing news",
        message: `Updating ${titleCase(category)} headlines.`,
      });
    }

    setLoadingByCategory((currentState) => ({
      ...currentState,
      [category]: true,
    }));
    setErrorsByCategory((currentState) => ({
      ...currentState,
      [category]: null,
    }));

    try {
      const result = await fetchNewsByCategory(category);

      setArticlesByCategory((currentState) => ({
        ...currentState,
        [category]: result.articles || [],
      }));
      setMetaByCategory((currentState) => ({
        ...currentState,
        [category]: {
          provider: result.provider,
          fallback: Boolean(result.fallback),
          updatedAt: result.updatedAt,
          warning: result.warning || null,
        },
      }));

      writeCache(getCacheKey(category), result);

      if (!silent) {
        onNotifyRef.current?.({
          type: result.fallback ? "warning" : "success",
          title: result.fallback ? "Fallback news in use" : "News refreshed",
          message:
            result.warning ||
            `${titleCase(category)} headlines loaded successfully.`,
        });
      }

      return result;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to load news.";

      setErrorsByCategory((currentState) => ({
        ...currentState,
        [category]: message,
      }));

      if (!silent || manual) {
        onNotifyRef.current?.({
          type: "error",
          title: "News fetch failed",
          message,
        });
      }

      throw error;
    } finally {
      setLoadingByCategory((currentState) => ({
        ...currentState,
        [category]: false,
      }));
    }
  }

  async function refreshSelectedCategory() {
    if (selectedCategory === ALL_CATEGORY) {
      await Promise.allSettled(
        NEWS_CATEGORIES.map((category) =>
          refreshCategory(category, { manual: true }),
        ),
      );
      return;
    }

    clearCache(getCacheKey(selectedCategory));
    await refreshCategory(selectedCategory, { manual: true });
  }

  useEffect(() => {
    let isActive = true;

    async function hydrateNews() {
      const categoriesToFetch = [];
      const cachedCategories = [];

      for (const category of NEWS_CATEGORIES) {
        const cachedPayload = readCache(getCacheKey(category), NEWS_CACHE_DURATION);

        if (cachedPayload?.articles?.length) {
          setArticlesByCategory((currentState) => ({
            ...currentState,
            [category]: cachedPayload.articles,
          }));
          setMetaByCategory((currentState) => ({
            ...currentState,
            [category]: {
              provider: cachedPayload.provider || "cache",
              fallback: Boolean(cachedPayload.fallback),
              updatedAt: cachedPayload.updatedAt || null,
              warning: cachedPayload.warning || null,
            },
          }));
          cachedCategories.push(category);
        } else {
          categoriesToFetch.push(category);
        }
      }

      if (cachedCategories.length) {
        onNotifyRef.current?.({
          type: "info",
          title: "Cached news used",
          message: `Loaded cached articles for ${cachedCategories.length} categories.`,
        });
      }

      try {
        await Promise.allSettled(
          categoriesToFetch.map((category) =>
            refreshCategory(category, { silent: true }),
          ),
        );
      } finally {
        if (isActive) {
          setIsHydrating(false);
        }
      }
    }

    hydrateNews();

    return () => {
      isActive = false;
    };
  }, []);

  const allArticles = NEWS_CATEGORIES.flatMap(
    (category) => articlesByCategory[category] || [],
  );
  const baseArticles =
    selectedCategory === ALL_CATEGORY
      ? allArticles
      : allArticles.filter((article) => article.category === selectedCategory);
  const filteredArticles = searchQuery.trim()
    ? baseArticles.filter((article) =>
        [
          article.title,
          article.source,
          article.author,
          article.description,
          article.category,
        ].some((field) =>
          String(field || "")
            .toLowerCase()
            .includes(searchQuery.trim().toLowerCase()),
        ),
      )
    : baseArticles;
  const visibleArticles = [...filteredArticles].sort((leftArticle, rightArticle) => {
    if (sortBy === "source") {
      return String(leftArticle.source).localeCompare(String(rightArticle.source));
    }

    return (
      new Date(rightArticle.publishedAt).getTime() -
      new Date(leftArticle.publishedAt).getTime()
    );
  });
  const distributionData = NEWS_CATEGORIES.map((category) => ({
    key: category,
    label: titleCase(category),
    value: articlesByCategory[category]?.length || 0,
  }));
  const fallbackCategories = NEWS_CATEGORIES.filter(
    (category) => metaByCategory[category]?.fallback,
  );
  const hasAnyArticles = allArticles.length > 0;
  const globalError =
    !hasAnyArticles && Object.values(errorsByCategory).some(Boolean)
      ? "Unable to load news feeds right now."
      : null;

  return {
    categories: [
      { key: ALL_CATEGORY, label: "All" },
      ...NEWS_CATEGORIES.map((category) => ({
        key: category,
        label: titleCase(category),
      })),
    ],
    rawCategories: NEWS_CATEGORIES,
    articlesByCategory,
    distributionData,
    visibleArticles,
    allArticles,
    fallbackCategories,
    metaByCategory,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    loadingByCategory,
    errorsByCategory,
    isLoading: isHydrating && !hasAnyArticles,
    hasAnyArticles,
    globalError,
    refreshCategory,
    refreshSelectedCategory,
  };
}
