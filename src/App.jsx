import { useEffect, useRef, useState } from "react";
import Chatbot from "./components/Chatbot";
import ISSMap from "./components/ISSMap";
import ISSStats from "./components/ISSStats";
import NewsDashboard from "./components/NewsDashboard";
import NewsDistributionChart from "./components/NewsDistributionChart";
import PeopleInSpace from "./components/PeopleInSpace";
import SpeedChart from "./components/SpeedChart";
import ThemeToggle from "./components/ThemeToggle";
import ToastStack from "./components/ToastStack";
import { useISSData } from "./hooks/useISSData";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useNewsData } from "./hooks/useNewsData";
import {
  formatCoordinate,
  formatSpeed,
  formatTimestamp,
} from "./utils/formatters";

function getDefaultTheme() {
  if (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: light)").matches
  ) {
    return "light";
  }

  return "dark";
}

export default function App() {
  const [theme, setTheme] = useLocalStorage("orbital-pulse-theme", getDefaultTheme);
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  function dismissToast(id) {
    setToasts((currentToasts) => currentToasts.filter((toast) => toast.id !== id));

    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }

  function pushToast({ type = "info", title, message }) {
    const id =
      globalThis.crypto?.randomUUID?.() ||
      `toast-${Date.now()}-${Math.random().toString(16).slice(2)}`;

    setToasts((currentToasts) =>
      [...currentToasts, { id, type, title, message }].slice(-4),
    );

    const timer = window.setTimeout(() => {
      dismissToast(id);
    }, 4200);

    timersRef.current.set(id, timer);
  }

  useEffect(() => {
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current.clear();
    };
  }, []);

  const iss = useISSData({
    onNotify: pushToast,
  });
  const news = useNewsData({
    onNotify: pushToast,
  });

  const currentSpeed =
    iss.currentPosition?.speedKmh ||
    iss.speedHistory[iss.speedHistory.length - 1]?.speedKmh ||
    null;

  const dashboardData = {
    iss: iss.currentPosition
      ? {
          latitude: formatCoordinate(iss.currentPosition.latitude, "lat"),
          longitude: formatCoordinate(iss.currentPosition.longitude, "lon"),
          speed: formatSpeed(currentSpeed),
          readableLocation: iss.locationName,
          trackedPositions: iss.trackedCount,
          lastUpdated: formatTimestamp(iss.lastUpdated),
          recentPath: iss.positions.map((point) => ({
            latitude: Number(point.latitude.toFixed(2)),
            longitude: Number(point.longitude.toFixed(2)),
            locationName: point.locationName,
            timestamp: formatTimestamp(point.timestamp * 1000),
            speed: formatSpeed(point.speedKmh),
          })),
        }
      : null,
    peopleInSpace: {
      total: iss.peopleCount,
      crew: iss.people.map((person) => ({
        name: person.name,
        craft: person.craft,
      })),
    },
    news: {
      totalArticles: news.allArticles.length,
      selectedCategory: news.selectedCategory,
      articles: news.allArticles.map((article) => ({
        title: article.title,
        category: article.category,
        source: article.source,
        author: article.author,
        publishedAt: formatTimestamp(article.publishedAt),
        description: article.description,
      })),
    },
    charts: {
      speedHistory: iss.speedHistory.map((entry) => ({
        timestamp: formatTimestamp(entry.timestamp * 1000),
        speed: formatSpeed(entry.speedKmh),
      })),
      newsDistribution: news.distributionData.map((entry) => ({
        category: entry.label,
        count: entry.value,
      })),
    },
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1480px]">
        <header className="panel overflow-hidden p-6 lg:p-8">
          <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr] lg:items-start">
            <div>
              <p className="eyebrow">Orbital Pulse Dashboard</p>
              <h1 className="mt-3 max-w-3xl text-4xl text-white sm:text-5xl">
                Live ISS telemetry, curated world signals, and a grounded AI copilot
              </h1>
              <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
                This dashboard combines live International Space Station tracking,
                current astronaut activity, fresh news coverage, and a restricted AI
                assistant that can answer only from the data already loaded on the page.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <span className="chip text-slate-200">Refresh cadence: 15 seconds</span>
                <span className="chip text-slate-200">News cache: 15 minutes</span>
                <span className="chip text-slate-200">Vercel-ready proxy API</span>
              </div>
            </div>

            <div className="flex flex-col gap-4 lg:items-end">
              <ThemeToggle
                theme={theme}
                onToggle={() => setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"))}
              />
              <div className="grid w-full gap-3 sm:grid-cols-2 lg:w-[340px]">
                <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                    Current speed
                  </p>
                  <p className="mt-3 font-display text-2xl text-white">
                    {formatSpeed(currentSpeed)}
                  </p>
                </div>
                <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                    Articles loaded
                  </p>
                  <p className="mt-3 font-display text-2xl text-white">
                    {news.allArticles.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
          <div className="space-y-6">
            <ISSStats
              currentPosition={iss.currentPosition}
              locationName={iss.locationName}
              trackedCount={iss.trackedCount}
              peopleCount={iss.peopleCount}
              lastUpdated={iss.lastUpdated}
              loading={iss.loading}
              refreshing={iss.refreshing}
              error={iss.error}
              onRefresh={iss.refreshData}
            />

            <div className="grid gap-6 2xl:grid-cols-[1.3fr_0.7fr]">
              <ISSMap
                currentPosition={iss.currentPosition}
                positions={iss.positions}
                loading={iss.loading}
                error={iss.error}
                onRetry={() => iss.refreshData(true)}
              />
              <SpeedChart speedHistory={iss.speedHistory} />
            </div>

            <NewsDashboard
              categories={news.categories}
              rawCategories={news.rawCategories}
              articlesByCategory={news.articlesByCategory}
              visibleArticles={news.visibleArticles}
              allArticles={news.allArticles}
              fallbackCategories={news.fallbackCategories}
              selectedCategory={news.selectedCategory}
              setSelectedCategory={news.setSelectedCategory}
              searchQuery={news.searchQuery}
              setSearchQuery={news.setSearchQuery}
              sortBy={news.sortBy}
              setSortBy={news.setSortBy}
              loadingByCategory={news.loadingByCategory}
              isLoading={news.isLoading}
              globalError={news.globalError}
              refreshCategory={news.refreshCategory}
              refreshSelectedCategory={news.refreshSelectedCategory}
            />
          </div>

          <div className="space-y-6">
            <PeopleInSpace
              people={iss.people}
              peopleCount={iss.peopleCount}
              loading={iss.loading}
              error={iss.peopleError}
            />

            <NewsDistributionChart
              distributionData={news.distributionData}
              selectedCategory={news.selectedCategory}
              onSelectCategory={news.setSelectedCategory}
            />
          </div>
        </div>
      </div>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      <Chatbot dashboardData={dashboardData} onNotify={pushToast} />
    </main>
  );
}
