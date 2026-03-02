import React, { useState, useEffect } from 'react';
import { useCreateTournament, useUpdateTournament } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, X } from 'lucide-react';
import type { Tournament } from '../backend';

interface TournamentFormProps {
  tournament?: Tournament;
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface FormData {
  name: string;
  game: string;
  date: string;
  prizePool: string;
  entryFee: string;
  totalSlots: string;
  description: string;
  status: string;
}

const defaultFormData: FormData = {
  name: '',
  game: '',
  date: '',
  prizePool: '',
  entryFee: '',
  totalSlots: '',
  description: '',
  status: 'Upcoming',
};

export default function TournamentForm({ tournament, onSuccess, onCancel }: TournamentFormProps) {
  const isEditMode = !!tournament;
  const createMutation = useCreateTournament();
  const updateMutation = useUpdateTournament();

  const [formData, setFormData] = useState<FormData>(defaultFormData);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (tournament) {
      setFormData({
        name: tournament.name,
        game: tournament.game,
        date: tournament.date,
        prizePool: tournament.prizePool.toString(),
        entryFee: tournament.entryFee.toString(),
        totalSlots: tournament.totalSlots.toString(),
        description: tournament.description,
        status: tournament.status,
      });
    } else {
      setFormData(defaultFormData);
    }
  }, [tournament]);

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Validate numeric fields
    const prizePool = Number(formData.prizePool);
    const entryFee = Number(formData.entryFee);
    const totalSlots = Number(formData.totalSlots);

    if (!formData.name.trim()) { setFormError('Tournament name is required.'); return; }
    if (!formData.game.trim()) { setFormError('Game name is required.'); return; }
    if (!formData.date.trim()) { setFormError('Date is required.'); return; }
    if (isNaN(prizePool) || prizePool < 0) { setFormError('Prize pool must be a valid number.'); return; }
    if (isNaN(entryFee) || entryFee < 0) { setFormError('Entry fee must be a valid number.'); return; }
    if (isNaN(totalSlots) || totalSlots <= 0) { setFormError('Total slots must be greater than 0.'); return; }

    try {
      if (isEditMode && tournament) {
        await updateMutation.mutateAsync({
          id: tournament.id,
          name: formData.name.trim(),
          game: formData.game.trim(),
          date: formData.date.trim(),
          prizePool,
          entryFee,
          totalSlots,
          registeredSlots: Number(tournament.registeredSlots),
          description: formData.description.trim(),
          status: formData.status,
        });
      } else {
        await createMutation.mutateAsync({
          name: formData.name.trim(),
          game: formData.game.trim(),
          date: formData.date.trim(),
          prizePool,
          entryFee,
          totalSlots,
          description: formData.description.trim(),
        });
      }
      // Reset form and notify parent
      setFormData(defaultFormData);
      onSuccess?.();
    } catch (err: any) {
      const msg = err?.message ?? 'An error occurred';
      setFormError(
        msg.includes('Unauthorized')
          ? 'Unauthorized: Please ensure you are logged in as admin with Internet Identity.'
          : msg
      );
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="bg-dark-card border border-dark-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-orbitron text-xl font-bold text-white">
          {isEditMode ? 'EDIT TOURNAMENT' : 'CREATE TOURNAMENT'}
        </h2>
        {onCancel && (
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Name */}
          <div className="space-y-2">
            <Label className="text-gray-300 font-rajdhani font-semibold text-sm">
              TOURNAMENT NAME *
            </Label>
            <Input
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g. BGMI Pro League Season 1"
              className="bg-dark-bg border-dark-border text-white placeholder-gray-600 focus:border-neon-green/50"
              required
            />
          </div>

          {/* Game */}
          <div className="space-y-2">
            <Label className="text-gray-300 font-rajdhani font-semibold text-sm">
              GAME *
            </Label>
            <Input
              value={formData.game}
              onChange={(e) => handleChange('game', e.target.value)}
              placeholder="e.g. BGMI, Free Fire, Valorant"
              className="bg-dark-bg border-dark-border text-white placeholder-gray-600 focus:border-neon-green/50"
              required
            />
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label className="text-gray-300 font-rajdhani font-semibold text-sm">
              DATE *
            </Label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className="bg-dark-bg border-dark-border text-white focus:border-neon-green/50"
              required
            />
          </div>

          {/* Prize Pool */}
          <div className="space-y-2">
            <Label className="text-gray-300 font-rajdhani font-semibold text-sm">
              PRIZE POOL (₹) *
            </Label>
            <Input
              type="number"
              min="0"
              value={formData.prizePool}
              onChange={(e) => handleChange('prizePool', e.target.value)}
              placeholder="e.g. 10000"
              className="bg-dark-bg border-dark-border text-white placeholder-gray-600 focus:border-neon-green/50"
              required
            />
          </div>

          {/* Entry Fee */}
          <div className="space-y-2">
            <Label className="text-gray-300 font-rajdhani font-semibold text-sm">
              ENTRY FEE (₹) *
            </Label>
            <Input
              type="number"
              min="0"
              value={formData.entryFee}
              onChange={(e) => handleChange('entryFee', e.target.value)}
              placeholder="e.g. 100"
              className="bg-dark-bg border-dark-border text-white placeholder-gray-600 focus:border-neon-green/50"
              required
            />
          </div>

          {/* Total Slots */}
          <div className="space-y-2">
            <Label className="text-gray-300 font-rajdhani font-semibold text-sm">
              TOTAL SLOTS *
            </Label>
            <Input
              type="number"
              min="1"
              value={formData.totalSlots}
              onChange={(e) => handleChange('totalSlots', e.target.value)}
              placeholder="e.g. 100"
              className="bg-dark-bg border-dark-border text-white placeholder-gray-600 focus:border-neon-green/50"
              required
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label className="text-gray-300 font-rajdhani font-semibold text-sm">
            DESCRIPTION
          </Label>
          <Textarea
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Tournament details, rules, format..."
            rows={3}
            className="bg-dark-bg border-dark-border text-white placeholder-gray-600 focus:border-neon-green/50 resize-none"
          />
        </div>

        {/* Status (edit mode only) */}
        {isEditMode && (
          <div className="space-y-2">
            <Label className="text-gray-300 font-rajdhani font-semibold text-sm">
              STATUS
            </Label>
            <Select
              value={formData.status}
              onValueChange={(value) => handleChange('status', value)}
            >
              <SelectTrigger className="bg-dark-bg border-dark-border text-white focus:border-neon-green/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-dark-card border-dark-border">
                <SelectItem value="Upcoming" className="text-white hover:bg-dark-bg">Upcoming</SelectItem>
                <SelectItem value="Live" className="text-white hover:bg-dark-bg">Live</SelectItem>
                <SelectItem value="Completed" className="text-white hover:bg-dark-bg">Completed</SelectItem>
                <SelectItem value="Cancelled" className="text-white hover:bg-dark-bg">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Error */}
        {formError && (
          <div className="bg-red-500/10 border border-red-500/30 rounded px-4 py-3 text-red-400 text-sm">
            {formError}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Button
            type="submit"
            disabled={isPending}
            className="bg-neon-green text-dark-bg font-orbitron font-bold hover:bg-neon-green/90 flex items-center gap-2"
          >
            {isPending ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> {isEditMode ? 'Updating...' : 'Creating...'}</>
            ) : (
              isEditMode ? 'UPDATE TOURNAMENT' : 'CREATE TOURNAMENT'
            )}
          </Button>
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isPending}
              className="border-dark-border text-gray-400 hover:text-white hover:border-gray-500"
            >
              Cancel
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
