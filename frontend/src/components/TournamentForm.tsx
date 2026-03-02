import { useState, useEffect } from 'react';
import { Tournament } from '../backend';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Plus, Save } from 'lucide-react';

interface TournamentFormData {
  name: string;
  game: string;
  date: string;
  prizePool: string;
  entryFee: string;
  totalSlots: string;
  description: string;
  status: string;
}

interface TournamentFormProps {
  initialValues?: Tournament;
  onSubmit: (data: TournamentFormData) => void;
  isLoading: boolean;
  onCancel?: () => void;
  mode: 'create' | 'edit';
}

const defaultValues: TournamentFormData = {
  name: '',
  game: '',
  date: '',
  prizePool: '',
  entryFee: '',
  totalSlots: '',
  description: '',
  status: 'upcoming',
};

export default function TournamentForm({ initialValues, onSubmit, isLoading, onCancel, mode }: TournamentFormProps) {
  const [form, setForm] = useState<TournamentFormData>(defaultValues);

  useEffect(() => {
    if (initialValues) {
      setForm({
        name: initialValues.name,
        game: initialValues.game,
        date: initialValues.date,
        prizePool: String(Number(initialValues.prizePool)),
        entryFee: String(Number(initialValues.entryFee)),
        totalSlots: String(Number(initialValues.totalSlots)),
        description: initialValues.description,
        status: initialValues.status,
      });
    } else {
      setForm(defaultValues);
    }
  }, [initialValues]);

  const handleChange = (field: keyof TournamentFormData, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  const inputClass = "bg-dark-bg border-dark-border focus:border-neon-green focus:ring-neon-green/20 text-foreground font-inter placeholder:text-muted-foreground/50";
  const labelClass = "font-rajdhani font-600 text-foreground/80 uppercase tracking-wider text-xs";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className={labelClass}>Tournament Name *</Label>
          <Input
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="e.g. GenZ Championship S1"
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <Label className={labelClass}>Game *</Label>
          <Input
            value={form.game}
            onChange={(e) => handleChange('game', e.target.value)}
            placeholder="e.g. BGMI, Free Fire, Valorant"
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <Label className={labelClass}>Date *</Label>
          <Input
            type="date"
            value={form.date}
            onChange={(e) => handleChange('date', e.target.value)}
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <Label className={labelClass}>Status *</Label>
          <Select value={form.status} onValueChange={(v) => handleChange('status', v)}>
            <SelectTrigger className={inputClass}>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent className="bg-dark-card border-dark-border">
              <SelectItem value="upcoming" className="text-gold focus:bg-dark-bg focus:text-gold">Upcoming</SelectItem>
              <SelectItem value="active" className="text-neon-green focus:bg-dark-bg focus:text-neon-green">Active</SelectItem>
              <SelectItem value="completed" className="text-muted-foreground focus:bg-dark-bg">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className={labelClass}>Prize Pool (₹) *</Label>
          <Input
            type="number"
            value={form.prizePool}
            onChange={(e) => handleChange('prizePool', e.target.value)}
            placeholder="e.g. 10000"
            min="0"
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <Label className={labelClass}>Entry Fee (₹) *</Label>
          <Input
            type="number"
            value={form.entryFee}
            onChange={(e) => handleChange('entryFee', e.target.value)}
            placeholder="e.g. 100"
            min="0"
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <Label className={labelClass}>Total Slots *</Label>
          <Input
            type="number"
            value={form.totalSlots}
            onChange={(e) => handleChange('totalSlots', e.target.value)}
            placeholder="e.g. 64"
            min="1"
            required
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className={labelClass}>Description</Label>
        <Textarea
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Tournament rules, format, prizes breakdown..."
          rows={3}
          className={`${inputClass} resize-none`}
        />
      </div>

      <div className="flex gap-3 pt-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="flex-1 border-dark-border text-foreground/70 hover:bg-dark-bg font-rajdhani font-600 uppercase tracking-wider"
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          disabled={isLoading}
          className="flex-1 bg-neon-green text-dark-bg hover:bg-neon-green/90 hover:shadow-neon-green font-rajdhani font-700 uppercase tracking-wider"
        >
          {isLoading ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
          ) : mode === 'create' ? (
            <><Plus className="w-4 h-4 mr-2" />Create Tournament</>
          ) : (
            <><Save className="w-4 h-4 mr-2" />Update Tournament</>
          )}
        </Button>
      </div>
    </form>
  );
}
