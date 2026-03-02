import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Plus,
  Trophy,
  Users,
  CreditCard,
  LogIn,
  Loader2,
  Shield,
  LogOut,
  Copy,
  CheckCheck,
  Gamepad2,
} from 'lucide-react';
import TournamentList from '../components/TournamentList';
import TournamentForm from '../components/TournamentForm';
import RegistrationsList from '../components/RegistrationsList';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetAllTournaments } from '../hooks/useQueries';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from '@tanstack/react-router';
import { Tournament } from '../backend';
import { toast } from 'sonner';

export default function AdminPanel() {
  const { logout, adminEmail } = useAuth();
  const navigate = useNavigate();
  const { identity, login: iiLogin, loginStatus, isInitializing } = useInternetIdentity();
  const { data: tournaments, isLoading } = useGetAllTournaments();

  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  const UPI_ID = '7087568640@fam';
  const isIILoggingIn = loginStatus === 'logging-in';

  const handleLogout = () => {
    logout();
    navigate({ to: '/' });
  };

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(UPI_ID);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleEdit = (tournament: Tournament) => {
    setEditingTournament(tournament);
    setShowCreateForm(false);
  };

  const handleFormSuccess = () => {
    setShowCreateForm(false);
    setEditingTournament(null);
  };

  const handleFormCancel = () => {
    setShowCreateForm(false);
    setEditingTournament(null);
  };

  // If no Internet Identity, show a prompt to connect
  if (!identity) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center p-4">
        <div className="bg-dark-card border border-dark-border rounded-lg p-8 max-w-md w-full text-center space-y-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold/10 border border-gold/30 mb-2">
            <LogIn className="w-8 h-8 text-gold" />
          </div>
          <div>
            <h2 className="font-orbitron text-xl font-bold text-foreground mb-2">Identity Required</h2>
            <p className="text-muted-foreground text-sm leading-relaxed font-inter">
              To create or manage tournaments, you must connect with Internet Identity. This grants your account admin permissions on the blockchain.
            </p>
          </div>
          <Button
            onClick={() => iiLogin()}
            disabled={isIILoggingIn || isInitializing}
            className="w-full bg-neon-green text-dark-bg font-orbitron font-bold hover:bg-neon-green/90 hover:shadow-neon-green"
          >
            {isIILoggingIn || isInitializing ? (
              <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Connecting...</>
            ) : (
              'CONNECT INTERNET IDENTITY'
            )}
          </Button>
          <button
            onClick={handleLogout}
            className="text-muted-foreground hover:text-foreground text-sm transition-colors font-rajdhani"
          >
            ← Back to site
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Admin Header */}
      <div className="border-b border-dark-border bg-dark-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-neon-green/10 border border-neon-green/30 flex items-center justify-center">
                <Shield className="w-5 h-5 text-neon-green" />
              </div>
              <div>
                <h1 className="font-orbitron font-bold text-base text-foreground">Admin Panel</h1>
                <p className="font-inter text-xs text-muted-foreground">{adminEmail}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="border-dark-border text-muted-foreground hover:border-destructive hover:text-destructive font-rajdhani font-600 uppercase tracking-wider text-xs"
            >
              <LogOut className="w-3.5 h-3.5 mr-1.5" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="tournaments" className="space-y-6">
          <TabsList className="bg-dark-card border border-dark-border p-1 h-auto flex-wrap gap-1">
            <TabsTrigger
              value="tournaments"
              className="font-rajdhani font-600 uppercase tracking-wider text-xs data-[state=active]:bg-neon-green data-[state=active]:text-dark-bg px-4 py-2"
            >
              <Trophy className="w-3.5 h-3.5 mr-1.5" />
              Tournaments
            </TabsTrigger>
            <TabsTrigger
              value="registrations"
              className="font-rajdhani font-600 uppercase tracking-wider text-xs data-[state=active]:bg-neon-green data-[state=active]:text-dark-bg px-4 py-2"
            >
              <Users className="w-3.5 h-3.5 mr-1.5" />
              Registrations
            </TabsTrigger>
            <TabsTrigger
              value="payment"
              className="font-rajdhani font-600 uppercase tracking-wider text-xs data-[state=active]:bg-neon-green data-[state=active]:text-dark-bg px-4 py-2"
            >
              <CreditCard className="w-3.5 h-3.5 mr-1.5" />
              Payment
            </TabsTrigger>
          </TabsList>

          {/* Tournaments Tab */}
          <TabsContent value="tournaments" className="space-y-6">
            {/* Stats Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total', value: tournaments?.length ?? 0, color: 'text-neon-green', icon: <Gamepad2 className="w-4 h-4" /> },
                { label: 'Active', value: tournaments?.filter(t => t.status.toLowerCase() === 'active').length ?? 0, color: 'text-neon-green', icon: <Trophy className="w-4 h-4" /> },
                { label: 'Players', value: tournaments?.reduce((s, t) => s + Number(t.registeredSlots), 0) ?? 0, color: 'text-gold', icon: <Shield className="w-4 h-4" /> },
                { label: 'Prize Pool', value: `₹${(tournaments?.reduce((s, t) => s + Number(t.prizePool), 0) ?? 0).toLocaleString()}`, color: 'text-gold', icon: <CreditCard className="w-4 h-4" /> },
              ].map((stat) => (
                <div key={stat.label} className="bg-dark-card border border-dark-border rounded-lg p-4">
                  <div className={`flex items-center gap-1.5 ${stat.color} mb-1`}>
                    {stat.icon}
                    <span className="font-rajdhani font-600 text-xs uppercase tracking-wider text-muted-foreground">{stat.label}</span>
                  </div>
                  <p className={`font-orbitron font-bold text-xl ${stat.color}`}>{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Create / Edit Tournament Form */}
            <div className="bg-dark-card border border-dark-border rounded-lg overflow-hidden">
              <div className="flex items-center justify-between p-5 border-b border-dark-border">
                <div>
                  <h2 className="font-orbitron font-bold text-base text-foreground">
                    {editingTournament ? 'Edit Tournament' : 'Create Tournament'}
                  </h2>
                  <p className="font-rajdhani text-xs text-muted-foreground uppercase tracking-wider mt-0.5">
                    {editingTournament ? `Editing: ${editingTournament.name}` : 'Add a new tournament'}
                  </p>
                </div>
                {!editingTournament && (
                  <Button
                    size="sm"
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className={`font-rajdhani font-700 uppercase tracking-wider text-xs ${
                      showCreateForm
                        ? 'bg-dark-bg border border-dark-border text-muted-foreground hover:bg-dark-bg'
                        : 'bg-neon-green text-dark-bg hover:bg-neon-green/90'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5 mr-1.5" />
                    {showCreateForm ? 'Hide Form' : 'New Tournament'}
                  </Button>
                )}
              </div>

              {(showCreateForm || editingTournament) && (
                <div className="p-5">
                  <TournamentForm
                    key={editingTournament?.id ?? 'create'}
                    tournament={editingTournament ?? undefined}
                    onSuccess={handleFormSuccess}
                    onCancel={handleFormCancel}
                  />
                </div>
              )}
            </div>

            {/* Tournament List */}
            <div className="bg-dark-card border border-dark-border rounded-lg overflow-hidden">
              <div className="p-5 border-b border-dark-border">
                <h2 className="font-orbitron font-bold text-base text-foreground">All Tournaments</h2>
                <p className="font-rajdhani text-xs text-muted-foreground uppercase tracking-wider mt-0.5">
                  {tournaments?.length ?? 0} tournament{(tournaments?.length ?? 0) !== 1 ? 's' : ''} total
                </p>
              </div>
              <div className="p-5">
                <TournamentList
                  tournaments={tournaments ?? []}
                  isLoading={isLoading}
                  onEdit={handleEdit}
                />
              </div>
            </div>
          </TabsContent>

          {/* Registrations Tab */}
          <TabsContent value="registrations" className="space-y-6">
            <div className="bg-dark-card border border-dark-border rounded-lg overflow-hidden">
              <div className="p-5 border-b border-dark-border">
                <h2 className="font-orbitron font-bold text-base text-foreground">Player Registrations</h2>
                <p className="font-rajdhani text-xs text-muted-foreground uppercase tracking-wider mt-0.5">
                  Review payment screenshots and approve or reject registrations
                </p>
              </div>
              <div className="p-5">
                <RegistrationsList />
              </div>
            </div>
          </TabsContent>

          {/* Payment Tab */}
          <TabsContent value="payment" className="space-y-6">
            <div className="bg-dark-card border border-dark-border rounded-lg overflow-hidden">
              <div className="p-5 border-b border-dark-border">
                <h2 className="font-orbitron font-bold text-base text-foreground">Payment Details</h2>
                <p className="font-rajdhani text-xs text-muted-foreground uppercase tracking-wider mt-0.5">
                  UPI payment configuration for tournament registrations
                </p>
              </div>
              <div className="p-5 space-y-6">
                {/* UPI ID */}
                <div className="space-y-2">
                  <p className="font-rajdhani font-600 text-xs uppercase tracking-wider text-muted-foreground">UPI ID</p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-dark-bg border border-dark-border rounded-lg px-4 py-3 font-orbitron text-sm text-neon-green tracking-wider">
                      {UPI_ID}
                    </div>
                    <Button
                      size="sm"
                      onClick={handleCopyUpi}
                      className="bg-neon-green text-dark-bg hover:bg-neon-green/90 font-rajdhani font-700 uppercase tracking-wider text-xs shrink-0"
                    >
                      {copiedUpi ? (
                        <><CheckCheck className="w-3.5 h-3.5 mr-1.5" />Copied!</>
                      ) : (
                        <><Copy className="w-3.5 h-3.5 mr-1.5" />Copy</>
                      )}
                    </Button>
                  </div>
                </div>

                <Separator className="bg-dark-border" />

                {/* QR Code */}
                <div className="space-y-3">
                  <p className="font-rajdhani font-600 text-xs uppercase tracking-wider text-muted-foreground">QR Code</p>
                  <div className="flex justify-center">
                    <div className="bg-white p-3 rounded-xl border-2 border-neon-green/30 shadow-neon-green/10 shadow-lg">
                      <img
                        src="/assets/generated/upi-qr.dim_400x400.png"
                        alt="UPI QR Code"
                        className="w-48 h-48 object-contain"
                      />
                    </div>
                  </div>
                  <p className="text-center font-inter text-xs text-muted-foreground">
                    Players scan this QR code to pay the entry fee
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
