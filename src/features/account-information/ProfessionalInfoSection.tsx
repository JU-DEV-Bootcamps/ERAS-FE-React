import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ProfessionalInfo } from './ProfessionalInfo';
import { ProfessionalInfoEditForm } from './ProfessionalInfoEditForm';
import { useMyProfessionalProfile } from './use-my-professional-profile';

interface ProfessionalInfoSectionProps {
  /** The open interventions of the general profile; missing means 0 (AC-6). */
  activeInterventions: number | undefined;
  /** Turns an empty value into the empty mark (AC-8). */
  show: (value: string | null | undefined) => string;
}

/**
 * The right panel of a Professional: their professional info, read from the backend, with its loading state, load
 * error and its own edit mode, apart from the profile card's (design D4, AC-6, AC-8..AC-13).
 */
export function ProfessionalInfoSection({
  activeInterventions,
  show,
}: ProfessionalInfoSectionProps) {
  const { t } = useTranslation();
  const professional = useMyProfessionalProfile();
  const [isEditing, setIsEditing] = useState(false);
  if (!professional.data) {
    return (
      <Box
        sx={theme => ({
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: theme.palette.labels.profile.stateMinHeight,
        })}
      >
        {professional.isError ? (
          <Typography sx={{ color: 'error.main' }}>
            {t('accountInformation.professional.loadError')}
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
  if (isEditing) {
    return (
      <ProfessionalInfoEditForm
        profile={professional.data}
        onSaved={() => {
          setIsEditing(false);
        }}
        onCancel={() => {
          setIsEditing(false);
        }}
      />
    );
  }
  return (
    <ProfessionalInfo
      profile={professional.data}
      activeInterventions={activeInterventions ?? 0}
      onEdit={() => {
        setIsEditing(true);
      }}
      show={show}
    />
  );
}
