import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useSession } from '../../app/session';
import { canAccess } from '../../core/auth/access';
import { displayValue } from './display-value';
import { ProfileCard } from './ProfileCard';
import { ProfileEditForm } from './ProfileEditForm';
import { ProfileSummary } from './ProfileSummary';
import { useMyProfile } from './use-my-profile';

interface PanelProps {
  label: string;
  children: ReactNode;
}

/** One white panel of the page, as v2's .section-profile and .section-summary. */
function Panel({ label, children }: PanelProps) {
  return (
    <Box
      component="section"
      aria-label={label}
      sx={theme => {
        const section = theme.palette.labels.profile.section;
        return {
          boxSizing: 'border-box',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          p: section.padding,
          borderRadius: section.radius,
          bgcolor: section.background,
        };
      }}
    >
      {children}
    </Box>
  );
}

/** Account & Information: the signed-in user's own profile card and, beside it, the summary panel (design D1). */
export function AccountInformationPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  // Two columns from 1024px, the theme's breakpoint closest to v2's 1100px; one column below (design D7).
  const isWide = useMediaQuery(theme.breakpoints.up('md'));
  const { roles, roleNames } = useSession();
  const profile = useMyProfile();
  const [isEditing, setIsEditing] = useState(false);
  // Only an ERAS role may save the profile; a Guest reads it (design D8, AC-22).
  const canEdit = canAccess(
    roles,
    ['administrator', 'officer', 'professional'],
    roleNames
  );
  const show = (value: string | null | undefined) =>
    displayValue(value, t('accountInformation.empty'));
  const tokens = theme.palette.labels.profile;
  return (
    <Box component="main" sx={{ px: 4 }}>
      <Box
        sx={{
          boxSizing: 'border-box',
          display: 'grid',
          p: tokens.page.padding,
          gap: tokens.page.gap,
          gridTemplateColumns: isWide
            ? `minmax(${tokens.section.minCardWidth}, 1fr) minmax(0, 3fr)`
            : 'minmax(0, 1fr)',
        }}
      >
        <Panel label={t('accountInformation.profileRegion')}>
          {isEditing && profile.data ? (
            <ProfileEditForm
              profile={profile.data}
              onSaved={() => {
                setIsEditing(false);
              }}
              onCancel={() => {
                setIsEditing(false);
              }}
            />
          ) : (
            <ProfileCard
              profile={profile.data}
              isLoading={profile.isPending}
              isError={profile.isError}
              canEdit={canEdit}
              onEdit={() => {
                setIsEditing(true);
              }}
              show={show}
            />
          )}
        </Panel>
        <Panel label={t('accountInformation.summaryRegion')}>
          <ProfileSummary profile={profile.data} show={show} />
        </Panel>
      </Box>
    </Box>
  );
}
