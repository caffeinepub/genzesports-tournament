import { useState } from 'react';
import { useGetAllTournaments } from '../hooks/useQueries';
import TournamentCard from '../components/TournamentCard';
import RegistrationForm from '../components/RegistrationForm';
import { Tournament } from '../backend';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy, Zap, Users, Gamepad2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Tournaments() {
  const { data: tournaments, isLoading, refetch, isFetching } = useGetAllTournaments();
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [registrationOpen, setRegistrationOpen] = useState(false);

  const handleRegister = (tournament: Tournament) => {
    setSelectedTournament(tournament);
    setRegistrationOpen(true);
  };

  const handleCloseRegistration = () => {
    setRegistrationOpen(false);
    setSelectedTournament(null);
  };

  const activeTournaments = tournaments?.filter(t => t.status.toLowerCase() !== 'completed') ?? [];
  const completedTournaments = tournaments?.filter(t => t.status.toLowerCase() === 'completed') ?? [];

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div
          className="relative h-64 sm:h-80 md:h-96 flex items-center justify-center"
          style={{
            backgroundImage: 'url(/assets/generated/hero-banner.dim_1200x400.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Overlay */}
          <div className="absolute inset-0 bg-dark-bg/60 scanline" />
          {/* Gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-transparent to-dark-bg/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-dark-bg/60 via-transparent to-dark-bg/60" />

          {/* Hero Content */}
          <div className="relative z-10 text-center px-4">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-12 bg-neon-green/50" />
              <Gamepad2 className="w-6 h-6 text-neon-green" />
              <div className="h-px w-12 bg-neon-green/50" />
            </div>
            <h1 className="font-orbitron font-black text-3xl sm:text-4xl md:text-5xl text-glow-green mb-2 tracking-wider">
              GenZ<span className="text-glow-gold">esports</span>
            </h1>
            <p className="font-orbitron font-bold text-lg sm:text-xl text-foreground/90 tracking-widest uppercase mb-3">
              Tournament
            </p>
            <p className="font-rajdhani text-base sm:text-lg text-foreground/60 tracking-wider max-w-md mx-auto">
              Compete. Dominate. Claim Your Glory.
            </p>

            {/* Stats */}
            <div className="flex items-center justify-center gap-6 mt-6">
              <div className="text-center">
                <p className="font-orbitron font-bold text-xl text-neon-green">{tournaments?.length ?? 0}</p>
                <p className="font-rajdhani text-xs text-muted-foreground uppercase tracking-wider">Tournaments</p>
              </div>
              <div className="w-px h-8 bg-dark-border" />
              <div className="text-center">
                <p className="font-orbitron font-bold text-xl text-gold">
                  {tournaments?.reduce((sum, t) => sum + Number(t.registeredSlots), 0) ?? 0}
                </p>
                <p className="font-rajdhani text-xs text-muted-foreground uppercase tracking-wider">Players</p>
              </div>
              <div className="w-px h-8 bg-dark-border" />
              <div className="text-center">
                <p className="font-orbitron font-bold text-xl text-neon-green">
                  ₹{(tournaments?.reduce((sum, t) => sum + Number(t.prizePool), 0) ?? 0).toLocaleString()}
                </p>
                <p className="font-rajdhani text-xs text-muted-foreground uppercase tracking-wider">Prize Pool</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tournaments Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-5 h-5 text-neon-green" />
              <h2 className="font-orbitron font-bold text-xl text-foreground">
                Active <span className="text-neon-green">Tournaments</span>
              </h2>
            </div>
            <p className="font-rajdhani text-muted-foreground text-sm tracking-wider">
              Register now and compete for glory
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="border-dark-border text-muted-foreground hover:border-neon-green hover:text-neon-green font-rajdhani font-600 uppercase tracking-wider text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-lg border border-dark-border overflow-hidden">
                <Skeleton className="h-24 bg-dark-border/50" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-4 w-3/4 bg-dark-border/50" />
                  <Skeleton className="h-3 w-1/2 bg-dark-border/50" />
                  <Skeleton className="h-8 w-full bg-dark-border/50" />
                </div>
              </div>
            ))}
          </div>
        ) : activeTournaments.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-dark-border rounded-lg">
            <Trophy className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
            <h3 className="font-orbitron font-bold text-lg text-muted-foreground/60 mb-2">No Active Tournaments</h3>
            <p className="font-rajdhani text-muted-foreground/40 tracking-wider">
              Check back soon for upcoming tournaments!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeTournaments.map((tournament) => (
              <TournamentCard
                key={tournament.id}
                tournament={tournament}
                onRegister={handleRegister}
              />
            ))}
          </div>
        )}

        {/* Completed Tournaments */}
        {completedTournaments.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center gap-2 mb-6">
              <Users className="w-5 h-5 text-muted-foreground" />
              <h2 className="font-orbitron font-bold text-lg text-muted-foreground">
                Past Tournaments
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 opacity-60">
              {completedTournaments.map((tournament) => (
                <TournamentCard
                  key={tournament.id}
                  tournament={tournament}
                  onRegister={handleRegister}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Registration Modal */}
      <RegistrationForm
        tournament={selectedTournament}
        open={registrationOpen}
        onClose={handleCloseRegistration}
      />
    </div>
  );
}
