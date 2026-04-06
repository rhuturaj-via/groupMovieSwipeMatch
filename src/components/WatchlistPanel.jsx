import { Film, Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function WatchlistPanel({ watchlist }) {
  return (
    <aside className="rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-cinema">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-gold-200/70">Consensus watchlist</p>
          <h2 className="mt-2 text-2xl font-bold text-white">Movies everyone wants</h2>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-300/10 text-gold-100">
          <Film className="h-6 w-6" />
        </div>
      </div>

      {watchlist.length ? (
        <div className="mt-5 space-y-4">
          {watchlist.map((movie, index) => (
            <motion.div
              key={movie.movieId}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06, duration: 0.25 }}
              className="overflow-hidden rounded-[24px] border border-white/10 bg-noir-900/75"
            >
              <div className="grid grid-cols-[88px_1fr] gap-4 p-3">
                <img src={movie.posterUrl} alt={movie.title} className="h-32 w-[88px] rounded-2xl object-cover" />
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold text-white">{movie.title}</h3>
                    <div className="flex items-center gap-1 rounded-full bg-gold-300/10 px-2 py-1 text-sm text-gold-100">
                      <Star className="h-4 w-4 fill-current" />
                      {movie.score?.toFixed(1) ?? 'N/A'}
                    </div>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-white/65">{movie.overview}</p>
                  <p className="mt-3 text-xs uppercase tracking-[0.2em] text-white/35">
                    {movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : 'No date'}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-[24px] border border-dashed border-white/15 bg-noir-900/55 px-4 py-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-white/70">
            <Film className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-xl font-semibold text-white">No unanimous picks yet</h3>
          <p className="mt-2 text-base leading-relaxed text-white/60">
            Keep swiping. As soon as every member taps right on the same movie, it appears here.
          </p>
        </div>
      )}
    </aside>
  );
}
