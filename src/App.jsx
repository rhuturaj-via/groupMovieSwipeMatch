import { useEffect, useState } from 'react';
import { AlertCircle, Clapperboard, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import AuthPanel from './components/AuthPanel';
import MovieCard from './components/MovieCard';
import RoomHeader from './components/RoomHeader';
import WatchlistPanel from './components/WatchlistPanel';

const SESSION_KEY = 'reel-together-session';

const initialForm = {
  roomName: '',
  memberName: '',
  joinCode: '',
};

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || 'Request failed');
  }

  return payload;
}

export default function App() {
  const [session, setSession] = useState(() => {
    const saved = window.localStorage.getItem(SESSION_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [form, setForm] = useState(initialForm);
  const [roomState, setRoomState] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [swipeLoading, setSwipeLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    if (!session) {
      setRoomState(null);
      return;
    }

    let ignore = false;

    const loadState = async () => {
      try {
        const state = await request(`/api/rooms/${session.roomCode}/state?memberId=${session.memberId}`);
        if (!ignore) {
          setRoomState(state);
          setError('');
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      }
    };

    loadState();
    const timer = window.setInterval(loadState, 4000);

    return () => {
      ignore = true;
      window.clearInterval(timer);
    };
  }, [session, refreshTick]);

  useEffect(() => {
    if (session) {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(SESSION_KEY);
    }
  }, [session]);

  const handleCreate = async (event) => {
    event.preventDefault();
    setAuthLoading(true);
    setError('');

    try {
      const payload = await request('/api/rooms', {
        method: 'POST',
        body: JSON.stringify({
          roomName: form.roomName,
          memberName: form.memberName,
        }),
      });

      const nextSession = {
        roomCode: payload.room.code,
        memberId: payload.member.id,
        memberName: payload.member.name,
      };

      setSession(nextSession);
      setRoomState(payload);
    } catch (err) {
      setError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleJoin = async (event) => {
    event.preventDefault();
    setAuthLoading(true);
    setError('');

    try {
      const payload = await request('/api/rooms/join', {
        method: 'POST',
        body: JSON.stringify({
          code: form.joinCode,
          memberName: form.memberName,
        }),
      });

      const nextSession = {
        roomCode: payload.room.code,
        memberId: payload.member.id,
        memberName: payload.member.name,
      };

      setSession(nextSession);
      setRoomState(payload);
    } catch (err) {
      setError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSwipe = async (direction) => {
    if (!session || !roomState?.nextMovie) {
      return;
    }

    setSwipeLoading(true);
    setError('');

    try {
      const payload = await request(`/api/rooms/${session.roomCode}/swipes`, {
        method: 'POST',
        body: JSON.stringify({
          memberId: session.memberId,
          direction,
          movie: roomState.nextMovie,
        }),
      });

      setRoomState(payload);
    } catch (err) {
      setError(err.message);
    } finally {
      setSwipeLoading(false);
    }
  };

  const handleReset = () => {
    setSession(null);
    setRoomState(null);
    setError('');
    setForm(initialForm);
  };

  const handleRefresh = () => {
    setRefreshTick((tick) => tick + 1);
  };

  return (
    <main className="min-h-screen bg-spotlight px-4 py-6 sm:px-5">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-noir-700 via-noir-800 to-noir-900 shadow-cinema"
        >
          <div className="flex flex-col gap-6 px-5 py-6 md:flex-row md:items-end md:justify-between md:px-8 md:py-8">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold-300/30 bg-gold-300/10 px-4 py-2 text-sm font-semibold text-gold-100">
                <Clapperboard className="h-4 w-4" />
                Group movie matching
              </div>
              <div className="space-y-3">
                <h1 className="text-balance text-4xl font-extrabold tracking-tight text-white md:text-6xl">
                  Swipe together until the whole group lands on movie night.
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-white/70 md:text-lg">
                  Create a room, invite the group, and keep swiping. The only titles that survive are the ones everyone
                  wants on the watchlist.
                </p>
              </div>
            </div>

            {session && roomState ? (
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-gold-200/80">Current Room</p>
                <p className="mt-2 text-3xl font-bold text-white">{roomState.room.name}</p>
                <p className="mt-2 text-sm text-white/60">
                  {roomState.members.length} member{roomState.members.length === 1 ? '' : 's'} active
                </p>
              </div>
            ) : (
              <AuthPanel
                form={form}
                onFormChange={setForm}
                onCreate={handleCreate}
                onJoin={handleJoin}
                loading={authLoading}
              />
            )}
          </div>
        </motion.section>

        {error ? (
          <div className="flex min-h-[44px] items-start gap-3 rounded-2xl border border-velvet-400/30 bg-velvet-500/10 px-4 py-3 text-sm text-velvet-50">
            <AlertCircle className="mt-0.5 h-5 w-5 flex-none" />
            <span>{error}</span>
          </div>
        ) : null}

        {session && roomState ? (
          <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
            <section className="space-y-6">
              <RoomHeader
                room={roomState.room}
                members={roomState.members}
                watchlistCount={roomState.watchlist.length}
                onLeave={handleReset}
                onRefresh={handleRefresh}
              />

              {roomState.movieFeedMode === 'demo' ? (
                <div className="rounded-3xl border border-gold-300/20 bg-gold-300/10 px-4 py-4 text-sm leading-relaxed text-gold-50">
                  Live TMDB cards are ready when the server has `TMDB_READ_ACCESS_TOKEN` or `TMDB_API_KEY`. Until then,
                  the app runs with a curated demo deck so the group flow still works.
                </div>
              ) : null}

              {roomState.nextMovie ? (
                <MovieCard movie={roomState.nextMovie} onSwipe={handleSwipe} loading={swipeLoading} />
              ) : (
                <div className="rounded-[28px] border border-white/10 bg-white/5 px-5 py-8 text-center shadow-cinema">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10">
                    {swipeLoading ? <Loader2 className="h-7 w-7 animate-spin" /> : <Clapperboard className="h-7 w-7" />}
                  </div>
                  <h2 className="mt-5 text-2xl font-bold text-white">You cleared your stack</h2>
                  <p className="mt-3 text-base leading-relaxed text-white/65">
                    Wait for more members to catch up, or refresh to pull the next batch of movies.
                  </p>
                </div>
              )}
            </section>

            <WatchlistPanel watchlist={roomState.watchlist} />
          </div>
        ) : (
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.35 }}
            className="grid gap-4 md:grid-cols-3"
          >
            {[
              {
                title: 'Live room code',
                body: 'Spin up a room in seconds and let friends join from their own phones.',
              },
              {
                title: 'Poster-first swiping',
                body: 'Big art, plot summary, release year, and TMDB score stay visible on every card.',
              },
              {
                title: 'Consensus watchlist',
                body: 'Only unanimous yes votes turn into matches, so the final list is ready to queue.',
              },
            ].map((item, index) => (
              <div
                key={item.title}
                className="rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-cinema backdrop-blur"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-velvet-500/15 text-lg font-bold text-velvet-100">
                  0{index + 1}
                </div>
                <h2 className="text-xl font-semibold text-white">{item.title}</h2>
                <p className="mt-3 text-base leading-relaxed text-white/65">{item.body}</p>
              </div>
            ))}
          </motion.section>
        )}
      </div>
    </main>
  );
}
