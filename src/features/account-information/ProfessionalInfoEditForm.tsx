import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import type { Theme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from './ConfirmDialog';
import {
  createProfessionalFormSchema,
  professionalFormValues,
  toProfessionalBody,
  type ProfessionalFormValues,
} from './professional-form';
import type { ProfessionalProfile } from './types';
import { useUpdateMyProfessionalProfile } from './use-update-my-professional-profile';

interface ProfessionalInfoEditFormProps {
  profile: ProfessionalProfile;
  /** Called once the professional profile is saved and read again. */
  onSaved: () => void;
  /** Called when the edit closes without saving: at once, or after "Discard changes" (AC-14, AC-15). */
  onCancel: () => void;
}

/** v2's mat-flat-button pill, shared by the form's buttons. */
function buttonStyle(theme: Theme) {
  const button = theme.palette.labels.profile.button;
  return {
    height: button.height,
    px: button.paddingX,
    borderRadius: button.radius,
    textTransform: 'none',
  } as const;
}

/**
 * The professional info form of a Professional, as v2's professional-info-edit-form: Position, Faculty (required),
 * Office Hours, Subjects Taught and Courses, saved as a whole through the backend; Cancel asks first when something
 * changed (design D4, AC-10..AC-16).
 */
export function ProfessionalInfoEditForm({
  profile,
  onSaved,
  onCancel,
}: ProfessionalInfoEditFormProps) {
  const { t } = useTranslation();
  const schema = useMemo(
    () =>
      createProfessionalFormSchema({
        facultyRequired: t('accountInformation.edit.required', {
          field: t('accountInformation.professional.faculty'),
        }),
      }),
    [t]
  );
  const save = useUpdateMyProfessionalProfile();
  const [isConfirming, setIsConfirming] = useState(false);
  const {
    control,
    formState: { isDirty, isValid },
    handleSubmit,
  } = useForm<ProfessionalFormValues>({
    resolver: zodResolver(schema),
    defaultValues: professionalFormValues(profile),
    // Validated as the user types and when a field is left, as the profile form (v2 parity).
    mode: 'all',
  });
  const field = (
    name: keyof ProfessionalFormValues,
    labelKey: string,
    { required = false, multiline = false } = {}
  ) => (
    <Controller
      name={name}
      control={control}
      render={({ field: input, fieldState }) => (
        <TextField
          {...input}
          label={t(labelKey)}
          fullWidth
          required={required}
          multiline={multiline}
          minRows={multiline ? 2 : undefined}
          error={fieldState.error !== undefined}
          helperText={fieldState.error?.message}
          slotProps={multiline ? { inputLabel: { shrink: true } } : {}}
        />
      )}
    />
  );
  return (
    <Box
      component="form"
      noValidate
      onSubmit={event => {
        void handleSubmit(values => {
          save.mutate(toProfessionalBody(values), { onSuccess: onSaved });
        })(event);
      }}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {field('position', 'accountInformation.professional.position')}
        {field('faculty', 'accountInformation.professional.faculty', {
          required: true,
        })}
        {field('officeHours', 'accountInformation.professional.officeHours')}
        {field(
          'subjectsTaught',
          'accountInformation.professional.fields.subjectsTaught',
          { multiline: true }
        )}
        {field('courses', 'accountInformation.professional.fields.courses', {
          multiline: true,
        })}
      </Box>
      {save.isError && (
        <Alert severity="error" sx={{ mt: 4 }}>
          {t('accountInformation.professional.saveError')}
        </Alert>
      )}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
        <Button
          type="button"
          onClick={() => {
            if (isDirty) {
              setIsConfirming(true);
            } else {
              onCancel();
            }
          }}
          sx={buttonStyle}
        >
          {t('accountInformation.edit.cancel')}
        </Button>
        <Button
          type="submit"
          variant="contained"
          disableElevation
          disabled={!isValid || save.isPending}
          sx={buttonStyle}
        >
          {t('accountInformation.edit.save')}
        </Button>
      </Box>
      <ConfirmDialog
        open={isConfirming}
        title={t('accountInformation.unsaved.title')}
        message={t('accountInformation.unsaved.message')}
        confirmText={t('accountInformation.unsaved.discard')}
        cancelText={t('accountInformation.unsaved.keep')}
        warningLabel={t('accountInformation.unsaved.warning')}
        onConfirm={() => {
          setIsConfirming(false);
          onCancel();
        }}
        onCancel={() => {
          setIsConfirming(false);
        }}
      />
    </Box>
  );
}
