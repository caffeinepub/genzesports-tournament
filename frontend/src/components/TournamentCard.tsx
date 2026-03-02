import { Tournament } from '../backend';
import { Calendar, Trophy, Users, Zap, DollarSign, Gamepad2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TournamentCardProps {
  tournament: Tournament;
  onRegister: (tournament: Tournament) => void;
}

export default function TournamentCard({ tournament, onRegister }: TournamentCardProps) {
  const registeredSlots = Number(tournament.registeredSlots);
  const totalSlots = Number(tournament.totalSlots);
  // Clamp to 0 to prevent negative slot counts if backend data is momentarily inconsistent
  const availableSlots = Math.max(0, totalSlots - registeredSlots);
  const isFull = availableSlots <= 0;
  const fillPercent = totalSlots > 0 ? Math.min((registeredSlots / totalSlots) * 100, 100) : 0;

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active': return 'bg-neon-green/20 text-neon-green border-neon-green/40';
      case 'upcoming': return 'bg-gold/20 text-gold border-gold/40';
      case 'completed': return 'bg-muted text-muted-foreground border-dark-border';
      default: return 'bg-muted text-muted-foreground border-dark-border';
    }
  };

  return (
    <div className="card-esports rounded-lg border border-dark-border overflow-hidden group transition-all duration-300 hover:border-neon-green hover:shadow-neon-green flex flex-col">
      {/* Card Header */}
      <div className="relative p-5 pb-3 bg-gradient-to-br from-dark-card to-dark-bg">
        <div className="absolute top-0 right-0 w-24 h-24 opacity-5">
          <Gamepad2 className="w-full h-full text-neon-green" />
        </div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-orbitron font-bold text-base text-foreground group-hover:text-neon-green transition-colors leading-tight">
            {tournament.name}
          </h3>
          <span className={`text-xs px-2 py-0.5 rounded border font-rajdhani font-600 uppercase tracking-wider shrink-0 ${getStatusColor(tournament.status)}`}>
            {tournament.status}
          </span>
        </div>
        <p className="font-rajdhani text-gold font-600 text-sm uppercase tracking-wider">{tournament.game}</p>
      </div>

      {/* Card Body */}
      <div className="p-5 pt-3 flex flex-col gap-3 flex-1">
        {tournament.description && (
          <p className="text-sm text-muted-foreground font-inter line-clamp-2">{tournament.description}</p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-1.5 text-sm">
            <Calendar className="w-3.5 h-3.5 text-neon-green shrink-0" />
            <span className="text-foreground/70 font-inter text-xs">{tournament.date}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <Trophy className="w-3.5 h-3.5 text-gold shrink-0" />
            <span className="text-gold font-rajdhani font-600 text-sm">₹{Number(tournament.prizePool).toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <DollarSign className="w-3.5 h-3.5 text-neon-green shrink-0" />
            <span className="text-foreground/70 font-inter text-xs">Entry: ₹{Number(tournament.entryFee)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <Users className="w-3.5 h-3.5 text-gold shrink-0" />
            <span className={`font-rajdhani font-600 text-sm ${isFull ? 'text-destructive' : 'text-neon-green'}`}>
              {availableSlots} slots left
            </span>
          </div>
        </div>

        {/* Slot Progress */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground font-inter">
            <span>{registeredSlots} registered</span>
            <span>{totalSlots} total</span>
          </div>
          <div className="h-1.5 bg-dark-border rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${isFull ? 'bg-destructive' : 'bg-neon-green'}`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Card Footer */}
      <div className="px-5 pb-5">
        <Button
          onClick={() => onRegister(tournament)}
          disabled={isFull}
          className={`w-full font-rajdhani font-700 uppercase tracking-wider text-sm ${
            isFull
              ? 'bg-muted text-muted-foreground cursor-not-allowed'
              : 'bg-neon-green text-dark-bg hover:bg-neon-green/90 hover:shadow-neon-green'
          }`}
        >
          {isFull ? (
            'Tournament Full'
          ) : (
            <>
              <Zap className="w-4 h-4 mr-1" />
              Register Now
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
