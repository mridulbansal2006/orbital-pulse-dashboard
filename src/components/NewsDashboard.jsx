import ErrorState from "./ErrorState";
import Loader from "./Loader";
import NewsCard from "./NewsCard";

export default function NewsDashboard({
  categories,
  rawCategories,
  articlesByCategory,
  visibleArticles,
  allArticles,
  fallbackCategories,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy,
  loadingByCategory,
  isLoading,
  globalError,
  refreshCategory,
  refreshSelectedCategory,
}) {
  return (
    <section className="panel p-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className="eyebrow">Latest News</p>
          <h2 className="mt-2 text-3xl text-white">Curated headlines dashboard</h2>
          <p className="mt-3 max-w-2xl text-sm text-slate-300">
            The dashboard keeps 10 articles in rotation across science,
            technology, space, world, and business, with a 15-minute
            localStorage cache.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshSelectedCategory}
          className="surface-button-primary whitespace-nowrap"
        >
          Refresh {selectedCategory === "all" ? "all categories" : "current category"}
        </button>
      </div>

      {fallbackCategories.length ? (
        <div className="mt-5 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-100/85">
          Fallback demo data is active for: {fallbackCategories.join(", ")}.
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const isActive = selectedCategory === category.key;
            const count =
              category.key === "all"
                ? allArticles.length
                : articlesByCategory[category.key]?.length || 0;

            return (
              <button
                key={category.key}
                type="button"
                onClick={() => setSelectedCategory(category.key)}
                className={`chip transition ${
                  isActive
                    ? "border-aurora-500/40 bg-aurora-500/20 text-white"
                    : "text-slate-300"
                }`}
              >
                {category.label} <span className="ml-2 text-xs text-slate-400">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 md:grid-cols-[1.5fr_220px]">
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search headlines, source, author..."
            className="field"
          />
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="field"
          >
            <option value="date">Sort by date</option>
            <option value="source">Sort by source</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {rawCategories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => refreshCategory(category, { manual: true })}
            disabled={loadingByCategory[category]}
            className="surface-button text-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loadingByCategory[category]
              ? `Refreshing ${category}...`
              : `Refresh ${category}`}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-4 text-sm text-slate-400">
        <span>
          Showing {visibleArticles.length} of {allArticles.length} loaded articles
        </span>
        <span>Cache validity: 15 minutes</span>
      </div>

      {globalError && !allArticles.length ? (
        <div className="mt-6">
          <ErrorState
            title="News feed unavailable"
            message={globalError}
            onRetry={refreshSelectedCategory}
          />
        </div>
      ) : null}

      {isLoading ? (
        <div className="mt-6">
          <Loader label="Loading category headlines..." />
        </div>
      ) : visibleArticles.length ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {visibleArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-[28px] border border-dashed border-white/10 bg-white/5 p-8 text-center text-sm text-slate-400">
          No articles match the current filters. Try another category or clear the search.
        </div>
      )}
    </section>
  );
}
