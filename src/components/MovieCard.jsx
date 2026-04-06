import { motion, useMotionValue, useTransform } from 'framer-motion';
import { Loader2, Star, ThumbsDown, ThumbsUp } from 'lucide-react';
import clsx from 'clsx';

const SWIPE_THRESHOLD = 110;

export default function MovieCard({ movie, onSwipe, loading }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-180, 0, 180], [-10, 0, 10]);
  const likeOpacity = useTransform(x, [0, 120], [0, 1]);
  const passOpacity = useTransform(x, [-120, 0], [1, 0]);

  const releaseYear = movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : 'TBA';

  const handleDragEnd = (_, info) => {
    if (loading) {
      return;
    }

    if (info.offset.x > SWIPE_THRESHOLD) {
      onSwipe('right');
    } else if (info.offset.x < -SWIPE_THRESHOLD) {
      onSwipe('left');
    } else {
      x.set(0);
    }
  };

  const buttonBase =
    'min-h-[54px] min-w-[54px] rounded-full border px-5 py-3 text-base font-semibold transition active:scale-[0.98]';

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative overflow-hidden rounded-[32px] border border-white/10 bg-noir-800 shadow-cinema"
      >
        <motion.div
          drag={!loading ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={handleDragEnd}
          style={{ x, rotate }}
          className="relative cursor-grab active:cursor-grabbing"
        >
          <div className="absolute left-4 top-4 z-20">
            <motion.div
              style={{ opacity: likeOpacity }}
              className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-4 py-2 text-sm font-bold uppercase tracking-[0.2em] text-emerald-100"
            >
              Watch it
            </motion.div>
          </div>
          <div className="absolute right-4 top-4 z-20">
            <motion.div
              style={{ opacity: passOpacity }}
              className="rounded-full border border-rose-400/40 bg-rose-500/20 px-4 py-2 text-sm font-bold uppercase tracking-[0.2em] text-rose-100"
            >
              Skip
            </motion.div>
          </div>

          <div className="grid gap-0 md:grid-cols-[0.85fr_1.15fr]">
            <div className="relative min-h-[440px] bg-noir-900">
              <img src={movie.posterUrl} alt={movie.title} className="h-full w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-noir-900 to-transparent md:hidden" />
            </div>

            <div className="flex flex-col gap-5 px-5 py-5 md:px-6 md:py-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-gold-200/70">Tonight&apos;s contender</p>
                  <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white">{movie.title}</h2>
                </div>
                <div className="rounded-2xl border border-gold-300/20 bg-gold-300/10 px-3 py-2 text-right">
                  <div className="flex items-center gap-2 text-gold-100">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-lg font-bold">{movie.score?.toFixed(1) ?? 'N/A'}</span>
                  </div>
                  <p className="mt-1 text-xs uppercase tracking-[0.2em] text-gold-100/70">TMDB</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/70">{releaseYear}</span>
                {movie.language ? (
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm uppercase text-white/70">
                    {movie.language}
                  </span>
                ) : null}
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/70">
                  Swipe right only if you would actually watch it
                </span>
              </div>

              <p className="text-base leading-relaxed text-white/75">{movie.overview}</p>

              <div className="mt-auto rounded-3xl border border-white/10 bg-white/5 p-4 text-sm leading-relaxed text-white/60">
                Match rule: this movie lands on the watchlist only after every room member swipes right.
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <div className="flex items-center justify-between gap-3 rounded-[28px] border border-white/10 bg-white/5 p-4">
        <button
          type="button"
          disabled={loading}
          onClick={() => onSwipe('left')}
          className={clsx(
            buttonBase,
            'flex flex-1 items-center justify-center gap-2 border-rose-400/30 bg-rose-500/10 text-rose-100 hover:bg-rose-500/20',
            loading && 'cursor-not-allowed opacity-60'
          )}
        >
          <ThumbsDown className="h-5 w-5" />
          Pass
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => onSwipe('right')}
          className={clsx(
            buttonBase,
            'flex flex-[1.2] items-center justify-center gap-2 border-emerald-400/30 bg-emerald-500/10 text-emerald-100 hover:bg-emerald-500/20',
            loading && 'cursor-not-allowed opacity-60'
          )}
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ThumbsUp className="h-5 w-5" />}
          Watchlist it
        </button>
      </div>
    </div>
  );
}
