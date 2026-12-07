import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import WorkIcon from '@mui/icons-material/Work';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';

import { InfoTile } from './InfoTile';
import type { MyProfile } from './types';

interface ProfileSummaryProps {
  profile: MyProfile | undefined;
  /** Turns an empty value into the empty mark (AC-6). */
  show: (value: string | null | undefined) => string;
}

/** The summary panel: Position and the user's open work, as v2's profile summary (AC-8, AC-9). */
export function ProfileSummary({ profile, show }: ProfileSummaryProps) {
  const { t } = useTranslation();
  if (!profile) return null;
  const ongoing = (count: number | undefined) =>
    t('accountInformation.summary.ongoing', { count: count ?? 0 });
  return (
    <Box
      sx={theme => ({
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        rowGap: 6,
        columnGap: 8,
        [theme.breakpoints.up('sm')]: {
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        },
      })}
    >
      <InfoTile
        icon={WorkIcon}
        tone="blue"
        label={t('accountInformation.summary.position')}
        value={show(profile.position)}
      />
      <InfoTile
        icon={AssignmentTurnedInIcon}
        tone="purple"
        label={t('accountInformation.summary.activeAssessments')}
        value={ongoing(profile.activeAssessmentsCount)}
      />
      <InfoTile
        icon={VolunteerActivismIcon}
        tone="green"
        label={t('accountInformation.summary.activeInterventions')}
        value={ongoing(profile.activeInterventionsCount)}
      />
    </Box>
  );
}
