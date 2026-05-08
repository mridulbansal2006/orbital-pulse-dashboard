import { formatArticleDate, titleCase } from "../utils/formatters";

const PLACEHOLDER_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420">
    <defs>
      <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0%" stop-color="#10203A"/>
        <stop offset="100%" stop-color="#234B7A"/>
      </linearGradient>
    </defs>
    <rect width="800" height="420" fill="url(#g)"/>
    <circle cx="620" cy="100" r="52" fill="#FF8D5A" opacity="0.9"/>
    <path d="M165 230L410 170L360 225L410 280L165 230Z" fill="#FFFFFF" opacity="0.92"/>
    <text x="48" y="360" fill="#D9EEFF" font-size="34" font-family="Arial, sans-serif">Orbital Pulse</text>
  </svg>
`)}`;

export default function NewsCard({ article }) {
  return (
    <article className="overflow-hidden rounded-[28px] border border-white/10 bg-white/5">
      <div className="relative h-52 overflow-hidden">
        <img
          src={article.imageUrl || PLACEHOLDER_IMAGE}
          alt={article.title}
          className="h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.src = PLACEHOLDER_IMAGE;
          }}
        />
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent px-4 py-4">
          <span className="rounded-full bg-black/45 px-3 py-1 text-xs uppercase tracking-[0.18em] text-white">
            {titleCase(article.category)}
          </span>
          {article.fallback ? (
            <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs text-amber-100">
              Demo fallback
            </span>
          ) : null}
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between gap-4 text-xs uppercase tracking-[0.18em] text-slate-400">
          <span>{article.source}</span>
          <span>{formatArticleDate(article.publishedAt)}</span>
        </div>

        <h3 className="mt-4 line-clamp-2 font-display text-xl text-white">
          {article.title}
        </h3>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-300">
          {article.description}
        </p>

        <div className="mt-5 flex items-center justify-between gap-4">
          <p className="min-w-0 truncate text-sm text-slate-400">
            {article.author || "Unknown author"}
          </p>
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="surface-button-primary whitespace-nowrap"
          >
            Read More
          </a>
        </div>
      </div>
    </article>
  );
}
