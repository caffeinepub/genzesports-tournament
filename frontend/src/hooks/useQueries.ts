import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { toast } from 'sonner';
import type { Tournament, PlayerRegistration, ExternalBlob } from '../backend';

// ─── Tournaments ────────────────────────────────────────────────────────────

export function useGetAllTournaments() {
  const { actor, isFetching } = useActor();

  return useQuery<Tournament[]>({
    queryKey: ['tournaments'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTournaments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateTournament() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      name: string;
      game: string;
      date: string;
      prizePool: number;
      entryFee: number;
      totalSlots: number;
      description: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      const result = await actor.createTournament(
        data.name,
        data.game,
        data.date,
        BigInt(data.prizePool),
        BigInt(data.entryFee),
        BigInt(data.totalSlots),
        data.description,
      );
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
      toast.success('Tournament created successfully!');
    },
    onError: (error: any) => {
      const message = error?.message ?? 'Failed to create tournament';
      toast.error(
        message.includes('Unauthorized')
          ? 'Unauthorized: You must be logged in as admin to create tournaments.'
          : message,
      );
    },
  });
}

export function useUpdateTournament() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: string;
      name: string;
      game: string;
      date: string;
      prizePool: number;
      entryFee: number;
      totalSlots: number;
      registeredSlots: number;
      description: string;
      status: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateTournament(
        data.id,
        data.name,
        data.game,
        data.date,
        BigInt(data.prizePool),
        BigInt(data.entryFee),
        BigInt(data.totalSlots),
        BigInt(data.registeredSlots),
        data.description,
        data.status,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
      toast.success('Tournament updated successfully!');
    },
    onError: (error: any) => {
      const message = error?.message ?? 'Failed to update tournament';
      toast.error(
        message.includes('Unauthorized')
          ? 'Unauthorized: You must be logged in as admin to update tournaments.'
          : message,
      );
    },
  });
}

export function useDeleteTournament() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deleteTournament(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
      toast.success('Tournament deleted.');
    },
    onError: (error: any) => {
      const message = error?.message ?? 'Failed to delete tournament';
      toast.error(
        message.includes('Unauthorized')
          ? 'Unauthorized: You must be logged in as admin to delete tournaments.'
          : message,
      );
    },
  });
}

// ─── Registrations ──────────────────────────────────────────────────────────

export type RegistrationWithTournament = PlayerRegistration & {
  tournamentName: string;
  tournamentGame: string;
};

export function useGetAllRegistrations() {
  const { actor, isFetching } = useActor();

  return useQuery<RegistrationWithTournament[]>({
    queryKey: ['allRegistrations'],
    queryFn: async () => {
      if (!actor) return [];
      const tournaments = await actor.getAllTournaments();
      const results: RegistrationWithTournament[] = [];
      for (const tournament of tournaments) {
        const regs = await actor.getRegistrationsByTournament(tournament.id);
        for (const reg of regs) {
          results.push({
            ...reg,
            tournamentName: tournament.name,
            tournamentGame: tournament.game,
          });
        }
      }
      return results;
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRegisterPlayer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      tournamentId: string;
      playerName: string;
      playerEmail: string;
      phone: string;
      paymentScreenshot: Uint8Array<ArrayBuffer> | null;
    }) => {
      if (!actor) throw new Error('Actor not available');

      let screenshotBlob: ExternalBlob | null = null;
      if (data.paymentScreenshot) {
        const { ExternalBlob: EB } = await import('../backend');
        screenshotBlob = EB.fromBytes(data.paymentScreenshot);
      }

      await actor.registerPlayer(
        data.tournamentId,
        data.playerName,
        data.playerEmail,
        data.phone,
        screenshotBlob,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
      queryClient.invalidateQueries({ queryKey: ['allRegistrations'] });
      toast.success('Registration submitted! Awaiting admin approval.');
    },
    onError: (error: any) => {
      toast.error(error?.message ?? 'Registration failed. Please try again.');
    },
  });
}

export function useUpdateRegistrationStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      tournamentId: string;
      playerEmail: string;
      status: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateRegistrationStatus(
        data.tournamentId,
        data.playerEmail,
        data.status,
      );
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['allRegistrations'] });
      queryClient.invalidateQueries({ queryKey: ['registrations', variables.tournamentId] });
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });

      if (variables.status === 'approved') {
        toast.success('Player approved — slot confirmed', {
          description: 'The player has been added to the tournament.',
        });
      } else if (variables.status === 'disapproved') {
        toast.success('Player disapproved — removed from tournament', {
          description: 'The player has been kicked and the slot is now available.',
        });
      } else {
        toast.success(`Registration status updated to: ${variables.status}`);
      }
    },
    onError: (error: any) => {
      const msg = error instanceof Error ? error.message : 'Failed to update registration status.';
      toast.error('Action failed', { description: msg });
    },
  });
}
