import { useState } from 'react';
import { useGetAllRegistrations, useUpdateRegistrationStatus, RegistrationWithTournament } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  CheckCircle,
  XCircle,
  Loader2,
  ImageIcon,
  Users,
  Clock,
  ZoomIn,
  ShieldCheck,
  ShieldX,
} from 'lucide-react';

function StatusBadge({ status }: { status: string }) {
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-rajdhani font-700 uppercase tracking-wider bg-neon-green/15 text-neon-green border border-neon-green/40">
        <CheckCircle className="w-3 h-3" />
        Approved
      </span>
    );
  }
  if (status === 'disapproved') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-rajdhani font-700 uppercase tracking-wider bg-destructive/15 text-destructive border border-destructive/40">
        <XCircle className="w-3 h-3" />
        Disapproved
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-rajdhani font-700 uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/40">
      <Clock className="w-3 h-3" />
      Pending
    </span>
  );
}

function ScreenshotThumbnail({
  registration,
  onView,
}: {
  registration: RegistrationWithTournament;
  onView: (url: string, name: string) => void;
}) {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  if (!registration.paymentScreenshot) {
    return (
      <div className="w-12 h-12 rounded-md bg-dark-bg border border-dark-border flex items-center justify-center">
        <ImageIcon className="w-4 h-4 text-muted-foreground/40" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-12 h-12 rounded-md bg-dark-bg border border-dark-border flex items-center justify-center">
        <ImageIcon className="w-4 h-4 text-destructive/60" />
      </div>
    );
  }

  if (loading) {
    return <Skeleton className="w-12 h-12 rounded-md" />;
  }

  if (!imgUrl) {
    const directUrl = registration.paymentScreenshot.getDirectURL();
    return (
      <button
        type="button"
        onClick={() => {
          setImgUrl(directUrl);
          onView(directUrl, registration.playerName);
        }}
        className="relative w-12 h-12 rounded-md overflow-hidden border border-dark-border hover:border-neon-green/50 transition-colors group bg-dark-bg flex items-center justify-center"
        title="View screenshot"
      >
        <ImageIcon className="w-4 h-4 text-neon-green/60 group-hover:text-neon-green transition-colors" />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-dark-bg/60">
          <ZoomIn className="w-3.5 h-3.5 text-neon-green" />
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onView(imgUrl, registration.playerName)}
      className="relative w-12 h-12 rounded-md overflow-hidden border border-dark-border hover:border-neon-green/50 transition-colors group"
      title="View screenshot"
    >
      <img
        src={imgUrl}
        alt="Payment screenshot"
        className="w-full h-full object-cover"
        onError={() => setError(true)}
      />
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-dark-bg/60">
        <ZoomIn className="w-3.5 h-3.5 text-neon-green" />
      </div>
    </button>
  );
}

function RegistrationRow({
  registration,
  onView,
}: {
  registration: RegistrationWithTournament;
  onView: (url: string, name: string) => void;
}) {
  const updateMutation = useUpdateRegistrationStatus();
  const isPending = updateMutation.isPending;

  const handleApprove = () => {
    updateMutation.mutate({
      tournamentId: registration.tournamentId,
      playerEmail: registration.playerEmail,
      status: 'approved',
    });
  };

  const handleDisapprove = () => {
    updateMutation.mutate({
      tournamentId: registration.tournamentId,
      playerEmail: registration.playerEmail,
      status: 'disapproved',
    });
  };

  const isApprovingThis = isPending && updateMutation.variables?.status === 'approved';
  const isDisapprovingThis = isPending && updateMutation.variables?.status === 'disapproved';

  return (
    <TableRow className="border-dark-border hover:bg-dark-bg/50 transition-colors">
      <TableCell className="py-3">
        <ScreenshotThumbnail registration={registration} onView={onView} />
      </TableCell>
      <TableCell className="py-3">
        <p className="font-rajdhani font-600 text-foreground text-sm">{registration.playerName}</p>
        <p className="font-inter text-xs text-muted-foreground">{registration.playerEmail}</p>
        <p className="font-inter text-xs text-muted-foreground/70">{registration.phone}</p>
      </TableCell>
      <TableCell className="py-3">
        <p className="font-rajdhani font-600 text-sm text-foreground">{registration.tournamentName}</p>
        <p className="font-inter text-xs text-muted-foreground">{registration.tournamentGame}</p>
      </TableCell>
      <TableCell className="py-3">
        <StatusBadge status={registration.status} />
      </TableCell>
      <TableCell className="py-3">
        <div className="flex items-center gap-2">
          {/* Approve button — disabled if already approved */}
          <Button
            size="sm"
            disabled={registration.status === 'approved' || isPending}
            onClick={handleApprove}
            className="h-7 px-2.5 text-xs font-rajdhani font-700 uppercase tracking-wider bg-neon-green/10 text-neon-green border border-neon-green/40 hover:bg-neon-green hover:text-dark-bg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            variant="outline"
            title={registration.status === 'approved' ? 'Already approved' : 'Approve player — confirm slot'}
          >
            {isApprovingThis ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <>
                <ShieldCheck className="w-3 h-3 mr-1" />
                Approve
              </>
            )}
          </Button>

          {/* Disapprove button — disabled if already disapproved */}
          <Button
            size="sm"
            disabled={registration.status === 'disapproved' || isPending}
            onClick={handleDisapprove}
            className="h-7 px-2.5 text-xs font-rajdhani font-700 uppercase tracking-wider bg-destructive/10 text-destructive border border-destructive/40 hover:bg-destructive hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            variant="outline"
            title={registration.status === 'disapproved' ? 'Already disapproved' : 'Disapprove player — kick from tournament'}
          >
            {isDisapprovingThis ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <>
                <ShieldX className="w-3 h-3 mr-1" />
                Kick
              </>
            )}
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function RegistrationsList() {
  const { data: registrations, isLoading, error } = useGetAllRegistrations();
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [lightboxName, setLightboxName] = useState<string>('');

  const handleViewScreenshot = (url: string, name: string) => {
    setLightboxUrl(url);
    setLightboxName(name);
  };

  const pendingCount = registrations?.filter((r) => r.status === 'pending').length ?? 0;
  const approvedCount = registrations?.filter((r) => r.status === 'approved').length ?? 0;
  const disapprovedCount = registrations?.filter((r) => r.status === 'disapproved').length ?? 0;

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-dark-bg border border-dark-border rounded-lg p-3 text-center">
          <p className="font-orbitron font-bold text-xl text-amber-400">{pendingCount}</p>
          <p className="font-rajdhani text-xs uppercase tracking-wider text-muted-foreground mt-0.5">Pending</p>
        </div>
        <div className="bg-dark-bg border border-dark-border rounded-lg p-3 text-center">
          <p className="font-orbitron font-bold text-xl text-neon-green">{approvedCount}</p>
          <p className="font-rajdhani text-xs uppercase tracking-wider text-muted-foreground mt-0.5">Approved</p>
        </div>
        <div className="bg-dark-bg border border-dark-border rounded-lg p-3 text-center">
          <p className="font-orbitron font-bold text-xl text-destructive">{disapprovedCount}</p>
          <p className="font-rajdhani text-xs uppercase tracking-wider text-muted-foreground mt-0.5">Kicked</p>
        </div>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-2 p-3 rounded-lg border border-neon-green/20 bg-neon-green/5 text-xs font-inter text-muted-foreground">
        <ShieldCheck className="w-4 h-4 text-neon-green shrink-0 mt-0.5" />
        <span>
          <span className="text-neon-green font-semibold">Approve</span> a player to confirm their slot in the tournament.{' '}
          <span className="text-destructive font-semibold">Kick</span> a player to remove them and free up the slot for others.
        </span>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg bg-dark-bg" />
          ))}
        </div>
      ) : error ? (
        <div className="p-6 text-center rounded-lg border border-destructive/30 bg-destructive/5">
          <p className="font-rajdhani font-600 text-destructive">Failed to load registrations.</p>
        </div>
      ) : !registrations || registrations.length === 0 ? (
        <div className="p-10 text-center rounded-lg border border-dark-border bg-dark-bg">
          <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="font-rajdhani font-600 text-muted-foreground uppercase tracking-wider text-sm">
            No registrations yet
          </p>
          <p className="font-inter text-xs text-muted-foreground/60 mt-1">
            Registrations will appear here once players sign up.
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-dark-border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-dark-border bg-dark-bg/80 hover:bg-dark-bg/80">
                  <TableHead className="font-rajdhani font-600 uppercase tracking-wider text-xs text-muted-foreground w-16">
                    Screenshot
                  </TableHead>
                  <TableHead className="font-rajdhani font-600 uppercase tracking-wider text-xs text-muted-foreground">
                    Player
                  </TableHead>
                  <TableHead className="font-rajdhani font-600 uppercase tracking-wider text-xs text-muted-foreground">
                    Tournament
                  </TableHead>
                  <TableHead className="font-rajdhani font-600 uppercase tracking-wider text-xs text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="font-rajdhani font-600 uppercase tracking-wider text-xs text-muted-foreground">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrations.map((reg, idx) => (
                  <RegistrationRow
                    key={`${reg.tournamentId}-${reg.playerEmail}-${idx}`}
                    registration={reg}
                    onView={handleViewScreenshot}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Screenshot Lightbox */}
      <Dialog open={!!lightboxUrl} onOpenChange={() => setLightboxUrl(null)}>
        <DialogContent className="bg-dark-card border border-dark-border max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-orbitron text-neon-green text-sm">
              Payment Screenshot — {lightboxName}
            </DialogTitle>
          </DialogHeader>
          {lightboxUrl && (
            <div className="rounded-lg overflow-hidden border border-dark-border bg-dark-bg">
              <img
                src={lightboxUrl}
                alt={`Payment screenshot for ${lightboxName}`}
                className="w-full h-auto max-h-[70vh] object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
