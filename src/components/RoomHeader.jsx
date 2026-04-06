import { Copy, LogOut, RefreshCcw, Users } from 'lucide-react';
import { useState } from 'react';

function initials(name) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((chunk) => chunk[0]?.toUpperCase() || '')
    .join('');
}

export default function RoomHeader({ room, members, watchlistCount, onLeave, onRefresh }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(room.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-cinema">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-gold-200/70">Room code</p>
            <div className="mt-2 flex items-center gap-3">
              <span className="text-3xl font-extrabold tracking-[0.22em] text-white">{room.code}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/10 bg-white/10 text-white transition hover:bg-white/15"
                aria-label="Copy room code"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-sm text-white/55">{copied ? 'Copied to clipboard.' : 'Share this code so the group can join.'}</p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              <RefreshCcw className="h-4 w-4" />
              Refresh
            </button>
            <button
              type="button"
              onClick={onLeave}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-velvet-400/30 bg-velvet-500/10 px-4 text-sm font-semibold text-velvet-50 transition hover:bg-velvet-500/20"
            >
              <LogOut className="h-4 w-4" />
              Leave
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-white/60">
          <Users className="h-4 w-4" />
          {members.length} member{members.length === 1 ? '' : 's'} • {watchlistCount} unanimous match
          {watchlistCount === 1 ? '' : 'es'}
        </div>

        <div className="flex flex-wrap gap-3">
          {members.map((member, index) => (
            <div
              key={member.id}
              className="flex min-h-[44px] items-center gap-3 rounded-full border border-white/10 bg-noir-900/70 px-3 py-2"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-gold-300/40 to-velvet-400/60 text-sm font-bold text-white">
                {initials(member.name)}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{member.name}</p>
                <p className="text-xs text-white/45">Member {index + 1}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
