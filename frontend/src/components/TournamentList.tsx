import { Tournament } from '../backend';
import { useDeleteTournament } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Edit2, Trash2, Users, Trophy, Calendar, Gamepad2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface TournamentListProps {
  tournaments: Tournament[];
  isLoading: boolean;
  onEdit: (tournament: Tournament) => void;
}

export default function TournamentList({ tournaments, isLoading, onEdit }: TournamentListProps) {
  const deleteMutation = useDeleteTournament();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20 w-full bg-dark-border/50 rounded-lg" />
        ))}
      </div>
    );
  }

  if (tournaments.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-dark-border rounded-lg">
        <Gamepad2 className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
        <p className="font-rajdhani font-600 text-muted-foreground uppercase tracking-wider">No tournaments yet</p>
        <p className="text-sm text-muted-foreground/60 font-inter mt-1">Create your first tournament above</p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active': return 'text-neon-green bg-neon-green/10 border-neon-green/30';
      case 'upcoming': return 'text-gold bg-gold/10 border-gold/30';
      case 'completed': return 'text-muted-foreground bg-muted/10 border-dark-border';
      default: return 'text-muted-foreground bg-muted/10 border-dark-border';
    }
  };

  return (
    <div className="space-y-3">
      {tournaments.map((tournament) => {
        const registered = Number(tournament.registeredSlots);
        const total = Number(tournament.totalSlots);
        return (
          <div
            key={tournament.id}
            className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-lg bg-dark-bg border border-dark-border hover:border-neon-green/40 transition-all group"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-orbitron font-bold text-sm text-foreground group-hover:text-neon-green transition-colors truncate">
                  {tournament.name}
                </h4>
                <span className={`text-xs px-2 py-0.5 rounded border font-rajdhani font-600 uppercase tracking-wider ${getStatusColor(tournament.status)}`}>
                  {tournament.status}
                </span>
              </div>
              <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                <span className="flex items-center gap-1 text-xs text-muted-foreground font-inter">
                  <Gamepad2 className="w-3 h-3 text-gold" />
                  {tournament.game}
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground font-inter">
                  <Calendar className="w-3 h-3 text-neon-green" />
                  {tournament.date}
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground font-inter">
                  <Trophy className="w-3 h-3 text-gold" />
                  ₹{Number(tournament.prizePool).toLocaleString()}
                </span>
                <span className="flex items-center gap-1 text-xs font-rajdhani font-600">
                  <Users className="w-3 h-3 text-neon-green" />
                  <span className="text-neon-green">{registered}</span>
                  <span className="text-muted-foreground">/{total} slots</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="outline"
                onClick={() => onEdit(tournament)}
                className="border-dark-border text-foreground/70 hover:border-neon-green hover:text-neon-green font-rajdhani font-600 uppercase tracking-wider text-xs h-8"
              >
                <Edit2 className="w-3.5 h-3.5 mr-1" />
                Edit
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-dark-border text-foreground/70 hover:border-destructive hover:text-destructive font-rajdhani font-600 uppercase tracking-wider text-xs h-8"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-dark-card border-dark-border">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-orbitron text-foreground">Delete Tournament?</AlertDialogTitle>
                    <AlertDialogDescription className="font-inter text-muted-foreground">
                      This will permanently delete <span className="text-gold font-600">{tournament.name}</span> and all its registrations. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="border-dark-border text-foreground/70 hover:bg-dark-bg font-rajdhani font-600 uppercase tracking-wider">
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => deleteMutation.mutate(tournament.id)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-rajdhani font-700 uppercase tracking-wider"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        );
      })}
    </div>
  );
}
