import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import type { Theme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  createProfileFormSchema,
  profileFormValues,
  type ProfileFormValues,
} from './profile-form';
import { ProfileAvatar } from './ProfileAvatar';
import type { MyProfile } from './types';
import { ConfirmDialog } from './ConfirmDialog';
import { useUpdateMyProfile } from './use-update-my-profile';

interface ProfileEditFormProps {
  profile: MyProfile;
  /** False for a Professional: their position is edited in the professional info section (design D5, AC-21). */
  showPosition: boolean;
  /** Called once the profile is saved and read again. */
  onSaved: () => void;
  /** Called when the edit closes without saving: at once, or after "Discard changes" (AC-14, AC-15). */
  onCancel: () => void;
}

/** The disabled fields in v2's .readonly-value colors. */
function readOnlyStyle(theme: Theme) {
  const readonly = theme.palette.labels.profile.readonly;
  return {
    '& .MuiOutlinedInput-notchedOutline': { borderColor: readonly.border },
    '& .MuiInputBase-input.Mui-disabled': {
      color: readonly.text,
      WebkitTextFillColor: readonly.text,
    },
  };
}

/**
 * The profile edit form of the card, as v2's profile-edit-form: name, email and role read-only, the five editable
 * fields with v2's rules, saved through the backend; Cancel asks first when something changed (design D5, D6,
 * AC-10..AC-16).
 */
export function ProfileEditForm({
  profile,
  showPosition,
  onSaved,
  onCancel,
}: ProfileEditFormProps) {
  const { t } = useTranslation();
  const schema = useMemo(
    () =>
      createProfileFormSchema(
        {
          labels: {
            employeeId: t('accountInformation.fields.employeeId'),
            department: t('accountInformation.fields.department'),
            phone: t('accountInformation.fields.phone'),
            position: t('accountInformation.fields.position'),
            about: t('accountInformation.fields.about'),
          },
          required: field => t('accountInformation.edit.required', { field }),
          maxLength: (field, max) =>
            t('accountInformation.edit.maxLength', { field, max }),
        },
        showPosition
      ),
    [t, showPosition]
  );
  const save = useUpdateMyProfile();
  const [isConfirming, setIsConfirming] = useState(false);
  const {
    control,
    formState: { isDirty, isValid },
    handleSubmit,
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(schema),
    defaultValues: profileFormValues(profile, showPosition),
    // Validated as the user types and when a field is left, so an emptied field shows its message (v2 parity).
    mode: 'all',
  });
  const editable = (
    name: keyof ProfileFormValues,
    labelKey: string,
    { required = false, multiline = false } = {}
  ) => (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <TextField
          {...field}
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
  const readOnly = (labelKey: string, value: string) => (
    <TextField
      label={t(labelKey)}
      value={value}
      disabled
      fullWidth
      sx={readOnlyStyle}
    />
  );
  return (
    <Box
      component="form"
      noValidate
      onSubmit={event => {
        void handleSubmit(values => {
          save.mutate(values, { onSuccess: onSaved });
        })(event);
      }}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
      }}
    >
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <ProfileAvatar
            firstName={profile.firstName}
            lastName={profile.lastName}
            showStatus={false}
          />
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {readOnly(
            'accountInformation.fields.name',
            `${profile.firstName} ${profile.lastName}`
          )}
          {readOnly('accountInformation.fields.email', profile.email)}
          {editable('employeeId', 'accountInformation.fields.employeeId', {
            required: true,
          })}
          {editable('department', 'accountInformation.fields.department', {
            required: true,
          })}
          {showPosition &&
            editable('position', 'accountInformation.fields.position')}
          {editable('phone', 'accountInformation.fields.phone', {
            required: true,
          })}
          {readOnly('accountInformation.fields.role', profile.role)}
          {editable('about', 'accountInformation.fields.about', {
            multiline: true,
          })}
        </Box>
      </Box>
      {save.isError && (
        <Alert severity="error" sx={{ mt: 4 }}>
          {t('accountInformation.edit.saveError')}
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
          sx={theme => {
            const button = theme.palette.labels.profile.button;
            return {
              height: button.height,
              px: button.paddingX,
              borderRadius: button.radius,
              textTransform: 'none',
            };
          }}
        >
          {t('accountInformation.edit.cancel')}
        </Button>
        <Button
          type="submit"
          variant="contained"
          disableElevation
          disabled={!isValid || save.isPending}
          sx={theme => {
            const button = theme.palette.labels.profile.button;
            return {
              height: button.height,
              px: button.paddingX,
              borderRadius: button.radius,
              textTransform: 'none',
            };
          }}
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
