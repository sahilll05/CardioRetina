import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { PatientCreate, PatientData } from '@/hooks/usePatients';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  age: z.coerce.number().int().min(1).max(150),
  gender: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  diabetes_history: z.boolean(),
  hypertension: z.boolean(),
});

type FormData = z.infer<typeof schema>;

interface AddPatientModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: PatientCreate) => Promise<PatientData | null>;
  editPatient?: PatientData | null;
}

export function AddPatientModal({ open, onClose, onSave, editPatient }: AddPatientModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      diabetes_history: false,
      hypertension: false,
    },
  });

  useEffect(() => {
    if (editPatient) {
      reset({
        name: editPatient.name,
        age: editPatient.age,
        gender: editPatient.gender || '',
        phone: editPatient.phone || '',
        email: editPatient.email || '',
        diabetes_history: editPatient.diabetes_history,
        hypertension: editPatient.hypertension,
      });
    } else {
      reset({ diabetes_history: false, hypertension: false });
    }
  }, [editPatient, reset, open]);

  const onSubmit = async (data: Record<string, any>) => {
    const typed = data as FormData;
    const payload: PatientCreate = {
      name: typed.name,
      age: typed.age,
      diabetes_history: typed.diabetes_history,
      hypertension: typed.hypertension,
      email: typed.email || undefined,
      gender: typed.gender || undefined,
      phone: typed.phone || undefined,
    };
    const result = await onSave(payload);
    if (result) {
      onClose();
      reset();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-[var(--ui-surface)] border-[var(--ui-hairline-strong)] text-[var(--ui-text)]">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg font-medium">
            {editPatient ? 'Edit Patient Record' : 'Register New Patient'}
          </DialogTitle>
          <DialogDescription className="text-xs text-[var(--ui-text-secondary)]">
            {editPatient
              ? 'Update clinical demographics stored in your local browser session.'
              : 'Enter demographic details to initialize a patient record in your local session.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3.5">
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="name" className="text-xs text-[var(--ui-text-muted)]">
                Full patient name *
              </Label>
              <Input
                id="name"
                placeholder="Elena Rostova"
                className="text-xs"
                {...register('name')}
              />
              {errors.name && (
                <p className="text-[var(--ui-signal)] text-[11px]">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="age" className="text-xs text-[var(--ui-text-muted)]">
                Age *
              </Label>
              <Input
                id="age"
                type="number"
                placeholder="55"
                className="text-xs font-mono"
                {...register('age')}
              />
              {errors.age && (
                <p className="text-[var(--ui-signal)] text-[11px]">{errors.age.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gender" className="text-xs text-[var(--ui-text-muted)]">
                Biological sex
              </Label>
              <Select
                value={watch('gender') || ''}
                onValueChange={(v) => setValue('gender', v)}
              >
                <SelectTrigger
                  id="gender"
                  className="h-10 sm:h-9 text-xs bg-[var(--ui-sunken)] border-[var(--ui-hairline)]"
                >
                  <SelectValue placeholder="Select sex" />
                </SelectTrigger>
                <SelectContent className="bg-[var(--ui-raised)] border-[var(--ui-hairline-strong)] text-xs text-[var(--ui-text)]">
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-xs text-[var(--ui-text-muted)]">
                Contact phone
              </Label>
              <Input
                id="phone"
                placeholder="+1-555-0199"
                className="text-xs font-mono"
                {...register('phone')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs text-[var(--ui-text-muted)]">
                Contact email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="patient@example.org"
                className="text-xs"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-[var(--ui-signal)] text-[11px]">{errors.email.message}</p>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--ui-hairline)]">
            <p className="text-xs font-medium text-[var(--ui-text)] mb-2.5">
              Documented Medical History
            </p>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2 p-2.5 border border-[var(--ui-hairline)] bg-[var(--ui-sunken)] rounded-control cursor-pointer hover:border-[var(--ui-hairline-strong)] transition-colors">
                <input
                  type="checkbox"
                  className="rounded border-[var(--ui-hairline)] accent-[var(--ui-vermilion)]"
                  {...register('diabetes_history')}
                />
                <span className="text-xs">Diabetes Mellitus</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 border border-[var(--ui-hairline)] bg-[var(--ui-sunken)] rounded-control cursor-pointer hover:border-[var(--ui-hairline-strong)] transition-colors">
                <input
                  type="checkbox"
                  className="rounded border-[var(--ui-hairline)] accent-[var(--ui-vermilion)]"
                  {...register('hypertension')}
                />
                <span className="text-xs">Hypertension</span>
              </label>
            </div>
          </div>

          <DialogFooter className="pt-3 border-t border-[var(--ui-hairline)] gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="vermilion" size="sm" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {editPatient ? 'Save Changes' : 'Register Patient'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
