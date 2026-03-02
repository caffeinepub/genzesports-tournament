import { useState, useRef } from 'react';
import { useRegisterPlayer } from '../hooks/useQueries';
import { Tournament } from '../backend';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import {
  CheckCircle,
  Loader2,
  Trophy,
  User,
  Mail,
  Phone,
  Copy,
  Check,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  QrCode,
  Upload,
  ImageIcon,
  X,
} from 'lucide-react';

interface RegistrationFormProps {
  tournament: Tournament | null;
  open: boolean;
  onClose: () => void;
}

type Step = 'details' | 'payment';

const UPI_ID = '7087568640@fam';

export default function RegistrationForm({ tournament, open, onClose }: RegistrationFormProps) {
  const [playerName, setPlayerName] = useState('');
  const [playerEmail, setPlayerEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<Step>('details');
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  // Store raw bytes instead of ExternalBlob — the mutation handles conversion
  const [screenshotBytes, setScreenshotBytes] = useState<Uint8Array<ArrayBuffer> | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const registerMutation = useRegisterPlayer();

  const handleDetailsNext = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('payment');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setScreenshotPreview(previewUrl);

    // Convert to Uint8Array<ArrayBuffer>
    const arrayBuffer = await file.arrayBuffer();
    setScreenshotBytes(new Uint8Array(arrayBuffer) as Uint8Array<ArrayBuffer>);
  };

  const handleRemoveScreenshot = () => {
    setScreenshotBytes(null);
    if (screenshotPreview) {
      URL.revokeObjectURL(screenshotPreview);
      setScreenshotPreview(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async () => {
    if (!tournament) return;
    setError('');

    try {
      await registerMutation.mutateAsync({
        tournamentId: tournament.id,
        playerName,
        playerEmail,
        phone,
        paymentScreenshot: screenshotBytes,
      });
      setSuccess(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed. Please try again.';
      setError(msg.includes('No available slots') ? 'No slots available for this tournament.' : msg);
    }
  };

  const handleCopyUPI = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: do nothing
    }
  };

  const handleClose = () => {
    setPlayerName('');
    setPlayerEmail('');
    setPhone('');
    setStep('details');
    setPaymentConfirmed(false);
    setCopied(false);
    setSuccess(false);
    setError('');
    if (screenshotPreview) {
      URL.revokeObjectURL(screenshotPreview);
    }
    setScreenshotBytes(null);
    setScreenshotPreview(null);
    onClose();
  };

  const canSubmit = paymentConfirmed && screenshotBytes !== null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-dark-card border border-dark-border max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-orbitron text-neon-green text-lg">
            {success
              ? 'Registration Successful!'
              : step === 'details'
              ? 'Register for Tournament'
              : 'Complete Payment'}
          </DialogTitle>
          {tournament && !success && (
            <DialogDescription className="text-muted-foreground font-rajdhani">
              <span className="text-gold font-600">{tournament.name}</span> — {tournament.game}
            </DialogDescription>
          )}
        </DialogHeader>

        {/* Step indicator */}
        {!success && (
          <div className="flex items-center gap-2 mb-1">
            <div className={`flex items-center gap-1.5 text-xs font-rajdhani font-600 uppercase tracking-wider ${step === 'details' ? 'text-neon-green' : 'text-muted-foreground'}`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold border ${step === 'details' ? 'border-neon-green bg-neon-green/10 text-neon-green' : 'border-neon-green bg-neon-green text-dark-bg'}`}>
                {step === 'payment' ? <Check className="w-3 h-3" /> : '1'}
              </div>
              Details
            </div>
            <div className="flex-1 h-px bg-dark-border" />
            <div className={`flex items-center gap-1.5 text-xs font-rajdhani font-600 uppercase tracking-wider ${step === 'payment' ? 'text-neon-green' : 'text-muted-foreground'}`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold border ${step === 'payment' ? 'border-neon-green bg-neon-green/10 text-neon-green' : 'border-dark-border text-muted-foreground'}`}>
                2
              </div>
              Payment
            </div>
          </div>
        )}

        {/* SUCCESS STATE */}
        {success ? (
          <div className="flex flex-col items-center gap-4 py-6">
            <div className="w-16 h-16 rounded-full bg-neon-green/10 border border-neon-green/40 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-neon-green" />
            </div>
            <div className="text-center">
              <p className="font-rajdhani font-600 text-foreground text-lg">You're registered!</p>
              <p className="text-sm text-muted-foreground font-inter mt-1">
                Good luck in <span className="text-gold">{tournament?.name}</span>!
              </p>
              <p className="text-xs text-muted-foreground/70 font-inter mt-2">
                Your registration is pending admin approval. You'll be notified once reviewed.
              </p>
            </div>
            <div className="w-full p-3 rounded bg-dark-bg border border-dark-border text-sm font-inter text-muted-foreground">
              <p className="flex items-center gap-2 mb-1">
                <Trophy className="w-4 h-4 text-gold" />
                <span>
                  Payment sent to UPI:{' '}
                  <span className="text-neon-green font-600">{UPI_ID}</span>
                </span>
              </p>
              <p className="text-xs text-muted-foreground/70 ml-6">
                Entry Fee: ₹{Number(tournament?.entryFee)}
              </p>
            </div>
            <Button
              onClick={handleClose}
              className="w-full bg-neon-green text-dark-bg font-rajdhani font-700 uppercase tracking-wider hover:bg-neon-green/90"
            >
              Done
            </Button>
          </div>
        ) : step === 'details' ? (
          /* STEP 1: PLAYER DETAILS */
          <form onSubmit={handleDetailsNext} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="font-rajdhani font-600 text-foreground/80 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-neon-green" />
                Player Name
              </Label>
              <Input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your gaming name"
                required
                className="bg-dark-bg border-dark-border focus:border-neon-green focus:ring-neon-green/20 font-inter"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="font-rajdhani font-600 text-foreground/80 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-neon-green" />
                Email Address
              </Label>
              <Input
                type="email"
                value={playerEmail}
                onChange={(e) => setPlayerEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="bg-dark-bg border-dark-border focus:border-neon-green focus:ring-neon-green/20 font-inter"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="font-rajdhani font-600 text-foreground/80 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-neon-green" />
                Phone Number
              </Label>
              <Input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                required
                className="bg-dark-bg border-dark-border focus:border-neon-green focus:ring-neon-green/20 font-inter"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="flex-1 border-dark-border text-foreground/70 hover:bg-dark-bg font-rajdhani font-600 uppercase tracking-wider"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-neon-green text-dark-bg hover:bg-neon-green/90 font-rajdhani font-700 uppercase tracking-wider"
              >
                Next
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </div>
          </form>
        ) : (
          /* STEP 2: PAYMENT */
          <div className="space-y-4">
            {/* Entry fee banner */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-gold/10 border border-gold/30">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-gold" />
                <span className="font-rajdhani font-600 text-foreground/80 text-sm uppercase tracking-wider">
                  Entry Fee
                </span>
              </div>
              <span className="font-orbitron font-700 text-gold text-lg">
                ₹{Number(tournament?.entryFee)}
              </span>
            </div>

            <Separator className="bg-dark-border" />

            {/* QR Code */}
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-rajdhani font-600 uppercase tracking-wider text-muted-foreground">
                <QrCode className="w-3.5 h-3.5 text-neon-green" />
                Scan QR Code to Pay
              </div>
              <div className="p-2 bg-white rounded-xl border-2 border-neon-green/40 shadow-[0_0_16px_rgba(57,255,20,0.15)]">
                <img
                  src="/assets/generated/upi-qr.dim_400x400.png"
                  alt="UPI QR Code"
                  className="w-44 h-44 object-contain rounded-lg"
                />
              </div>
            </div>

            {/* UPI ID */}
            <div className="space-y-1.5">
              <Label className="font-rajdhani font-600 text-foreground/80 uppercase tracking-wider text-xs">
                UPI ID
              </Label>
              <div className="flex items-center gap-2">
                <div className="flex-1 px-3 py-2 rounded-md bg-dark-bg border border-dark-border font-inter text-sm text-neon-green font-600 select-all">
                  {UPI_ID}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleCopyUPI}
                  className="border-dark-border hover:border-neon-green hover:bg-neon-green/10 text-foreground/70 hover:text-neon-green shrink-0"
                  title="Copy UPI ID"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-neon-green" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
              {copied && (
                <p className="text-xs text-neon-green font-inter">✓ UPI ID copied to clipboard!</p>
              )}
            </div>

            <Separator className="bg-dark-border" />

            {/* Payment Screenshot Upload */}
            <div className="space-y-2">
              <Label className="font-rajdhani font-600 text-foreground/80 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-neon-green" />
                Upload Payment Screenshot
                <span className="text-destructive">*</span>
              </Label>

              {screenshotPreview ? (
                <div className="relative rounded-lg overflow-hidden border border-neon-green/40 bg-dark-bg">
                  <img
                    src={screenshotPreview}
                    alt="Payment screenshot preview"
                    className="w-full max-h-48 object-contain"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveScreenshot}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-dark-bg/80 border border-dark-border flex items-center justify-center hover:bg-destructive/20 hover:border-destructive transition-colors"
                    title="Remove screenshot"
                  >
                    <X className="w-3.5 h-3.5 text-foreground/70" />
                  </button>
                  <div className="px-3 py-1.5 bg-neon-green/10 border-t border-neon-green/20">
                    <p className="text-xs text-neon-green font-inter flex items-center gap-1.5">
                      <Check className="w-3 h-3" />
                      Screenshot uploaded
                    </p>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center gap-2 p-5 rounded-lg border-2 border-dashed border-dark-border hover:border-neon-green/50 bg-dark-bg cursor-pointer transition-colors group"
                >
                  <div className="w-10 h-10 rounded-full bg-dark-card border border-dark-border flex items-center justify-center group-hover:border-neon-green/40 transition-colors">
                    <Upload className="w-5 h-5 text-muted-foreground group-hover:text-neon-green transition-colors" />
                  </div>
                  <div className="text-center">
                    <p className="font-rajdhani font-600 text-sm text-foreground/70 group-hover:text-foreground transition-colors">
                      Click to upload screenshot
                    </p>
                    <p className="text-xs text-muted-foreground font-inter mt-0.5">
                      JPEG, PNG, WebP accepted
                    </p>
                  </div>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <Separator className="bg-dark-border" />

            {/* Payment confirmation checkbox */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-dark-bg border border-dark-border">
              <Checkbox
                id="payment-confirmed"
                checked={paymentConfirmed}
                onCheckedChange={(checked) => setPaymentConfirmed(checked === true)}
                className="mt-0.5 border-dark-border data-[state=checked]:bg-neon-green data-[state=checked]:border-neon-green"
              />
              <Label
                htmlFor="payment-confirmed"
                className="font-rajdhani font-600 text-foreground/80 text-sm leading-snug cursor-pointer"
              >
                I have completed the payment of{' '}
                <span className="text-gold">₹{Number(tournament?.entryFee)}</span> to UPI ID{' '}
                <span className="text-neon-green">{UPI_ID}</span>
              </Label>
            </div>

            {!screenshotBytes && paymentConfirmed && (
              <p className="text-xs text-amber-400 font-inter flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5" />
                Please upload your payment screenshot to proceed.
              </p>
            )}

            {error && (
              <div className="p-3 rounded bg-destructive/10 border border-destructive/30 text-destructive text-sm font-inter">
                {error}
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setStep('details');
                  setError('');
                  setPaymentConfirmed(false);
                }}
                className="flex-1 border-dark-border text-foreground/70 hover:bg-dark-bg font-rajdhani font-600 uppercase tracking-wider"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Back
              </Button>
              <Button
                type="button"
                disabled={!canSubmit || registerMutation.isPending}
                onClick={handleSubmit}
                className="flex-1 bg-neon-green text-dark-bg hover:bg-neon-green/90 font-rajdhani font-700 uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {registerMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit Registration'
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
