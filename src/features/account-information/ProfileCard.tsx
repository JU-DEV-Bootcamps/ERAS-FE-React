import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { ProfileAvatar } from './ProfileAvatar';
import { ProfileField } from './ProfileField';
import type { MyProfile } from './types';

interface ProfileCardProps {
  profile: MyProfile | undefined;
  isLoading: boolean;
  isError: boolean;
  /** A user with an ERAS role gets "Edit"; a Guest only reads (design D8, AC-22). */
  canEdit: boolean;
  onEdit: () => void;
  /** Turns an empty value into the empty mark (AC-6). */
  show: (value: string | null | undefined) => string;
}

/** The read view of the user's profile, as v2's profile card (AC-4, AC-5, AC-7). */
export function ProfileCard({
  profile,
  isLoading,
  isError,
  canEdit,
  onEdit,
  show,
}: ProfileCardProps) {
  const { t } = useTranslation();
  if (isLoading || isError || !profile) {
    return (
      <Box
        sx={theme => ({
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: theme.palette.labels.profile.stateMinHeight,
        })}
      >
        {isError ? (
          <Typography sx={{ color: 'error.main' }}>
            {t('accountInformation.loadError')}
          </Typography>
        ) : (
          <CircularProgress
            size={40}
            aria-label={t('accountInformation.loading')}
          />
        )}
      </Box>
    );
  }
  const divider = (
    <Box
      component="hr"
      sx={theme => ({
        width: '100%',
        my: 6,
        border: 'none',
        borderTop: `1px solid ${theme.palette.labels.profile.divider}`,
      })}
    />
  );
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
      }}
    >
      <Box>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <ProfileAvatar
            firstName={profile.firstName}
            lastName={profile.lastName}
          />
          <Typography
            component="h2"
            sx={theme => {
              const name = theme.palette.labels.profile.name;
              return {
                m: 0,
                color: theme.palette.labels.profile.text.primary,
                fontSize: name.size,
                lineHeight: name.lineHeight,
                fontWeight: name.weight,
              };
            }}
          >
            {`${profile.firstName} ${profile.lastName}`}
          </Typography>
          <Typography
            sx={theme => {
              const profileTokens = theme.palette.labels.profile;
              return {
                mt: 1,
                color: profileTokens.text.secondary,
                fontSize: profileTokens.email.size,
                lineHeight: profileTokens.email.lineHeight,
              };
            }}
          >
            {profile.email}
          </Typography>
        </Box>
        {divider}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            columnGap: 4,
            rowGap: 5,
          }}
        >
          <ProfileField label={t('accountInformation.fields.employeeId')}>
            {show(profile.employeeId)}
          </ProfileField>
          <ProfileField label={t('accountInformation.fields.department')}>
            {show(profile.department)}
          </ProfileField>
          <ProfileField label={t('accountInformation.fields.phone')}>
            {show(profile.phone)}
          </ProfileField>
          <ProfileField label={t('accountInformation.fields.role')}>
            {profile.role}
          </ProfileField>
        </Box>
        {divider}
        <ProfileField
          label={t('accountInformation.fields.about')}
          variant="about"
        >
          {show(profile.about)}
        </ProfileField>
      </Box>
      {canEdit && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
          <Button
            variant="contained"
            disableElevation
            aria-label={t('accountInformation.edit.editLabel')}
            onClick={onEdit}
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
            {t('accountInformation.edit.edit')}
          </Button>
        </Box>
      )}
    </Box>
  );
}
