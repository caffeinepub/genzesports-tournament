import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Tournament, PlayerRegistration, ExternalBlob } from '../backend';
import { toast } from 'sonner';

export function useGetAllTournaments() {
  const { actor, isFetching } = useActor();

  return useQuery<Tournament[]>({
    queryKey: ['tournaments'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTournaments();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000,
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
      prizePool: bigint;
      entryFee: bigint;
      totalSlots: bigint;
      description: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createTournament(
        data.name,
        data.game,
        data.date,
        data.prizePool,
        data.entryFee,
        data.totalSlots,
        data.description
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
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
      prizePool: bigint;
      entryFee: bigint;
      totalSlots: bigint;
      registeredSlots: bigint;
      description: string;
      status: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.updateTournament(
        data.id,
        data.name,
        data.game,
        data.date,
        data.prizePool,
        data.entryFee,
        data.totalSlots,
        data.registeredSlots,
        data.description,
        data.status
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    },
  });
}

export function useDeleteTournament() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.deleteTournament(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    },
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
      paymentScreenshot?: ExternalBlob | null;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.registerPlayer(
        data.tournamentId,
        data.playerName,
        data.playerEmail,
        data.phone,
        data.paymentScreenshot ?? null
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
      queryClient.invalidateQueries({ queryKey: ['allRegistrations'] });
    },
  });
}

export function useGetRegistrations(tournamentId: string) {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['registrations', tournamentId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRegistrationsByTournament(tournamentId);
    },
    enabled: !!actor && !isFetching && !!tournamentId,
  });
}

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

export function useUpdateRegistrationStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      tournamentId: string;
      playerEmail: string;
      status: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.updateRegistrationStatus(data.tournamentId, data.playerEmail, data.status);
    },
    onSuccess: (_data, variables) => {
      // Invalidate registrations so the admin list refreshes immediately
      queryClient.invalidateQueries({ queryKey: ['allRegistrations'] });
      queryClient.invalidateQueries({ queryKey: ['registrations', variables.tournamentId] });
      // Invalidate tournaments so the public page slot counts update immediately
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });

      if (variables.status === 'approved') {
        toast.success('Player approved — slot confirmed', {
          description: 'The player has been added to the tournament.',
        });
      } else if (variables.status === 'disapproved') {
        toast.success('Player disapproved — removed from tournament', {
          description: 'The player has been kicked and the slot is now available.',
        });
      }
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Failed to update registration status.';
      toast.error('Action failed', { description: msg });
    },
  });
}
