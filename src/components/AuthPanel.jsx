import { LogIn, Sparkles } from 'lucide-react';
import clsx from 'clsx';

export default function AuthPanel({ form, onFormChange, onCreate, onJoin, loading }) {
  const sharedInput =
    'min-h-[44px] w-full rounded-2xl border border-white/10 bg-noir-900/80 px-4 py-3 text-base text-white outline-none transition placeholder:text-white/35 focus:border-gold-300/40 focus:ring-2 focus:ring-gold-300/20';

  return (
    <div className="grid gap-4 md:min-w-[430px] md:grid-cols-2">
      <form onSubmit={onCreate} className="rounded-[26px] border border-white/10 bg-white/5 p-4 backdrop-blur">
        <div className="flex items-center gap-2 text-sm font-semibold text-gold-100">
          <Sparkles className="h-4 w-4" />
          Start a room
        </div>
        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="mb-2 block text-sm text-white/65">Room name</span>
            <input
              className={sharedInput}
              placeholder="Friday movie night"
              value={form.roomName}
              onChange={(event) => onFormChange((current) => ({ ...current, roomName: event.target.value }))}
              required
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-white/65">Your name</span>
            <input
              className={sharedInput}
              placeholder="Alex"
              value={form.memberName}
              onChange={(event) => onFormChange((current) => ({ ...current, memberName: event.target.value }))}
              required
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className={clsx(
              'min-h-[44px] w-full rounded-2xl px-5 py-3 text-base font-semibold text-white transition',
              'bg-gradient-to-r from-velvet-500 to-velvet-400 shadow-glow hover:brightness-110 active:scale-[0.98]',
              loading && 'cursor-not-allowed opacity-60'
            )}
          >
            Create room
          </button>
        </div>
      </form>

      <form onSubmit={onJoin} className="rounded-[26px] border border-white/10 bg-noir-900/70 p-4 backdrop-blur">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <LogIn className="h-4 w-4" />
          Join a room
        </div>
        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="mb-2 block text-sm text-white/65">Room code</span>
            <input
              className={clsx(sharedInput, 'uppercase tracking-[0.3em]')}
              placeholder="AB12CD"
              value={form.joinCode}
              onChange={(event) => onFormChange((current) => ({ ...current, joinCode: event.target.value.toUpperCase() }))}
              required
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-white/65">Your name</span>
            <input
              className={sharedInput}
              placeholder="Jordan"
              value={form.memberName}
              onChange={(event) => onFormChange((current) => ({ ...current, memberName: event.target.value }))}
              required
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className={clsx(
              'min-h-[44px] w-full rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-base font-semibold text-white transition',
              'hover:bg-white/15 active:scale-[0.98]',
              loading && 'cursor-not-allowed opacity-60'
            )}
          >
            Join room
          </button>
        </div>
      </form>
    </div>
  );
}
