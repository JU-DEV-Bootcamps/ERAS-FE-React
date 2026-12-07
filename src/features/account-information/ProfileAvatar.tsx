import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import { avatarColor, initials } from './avatar';

interface ProfileAvatarProps {
  firstName: string;
  lastName: string;
  /** The online dot; v2 shows it on the card and not in the edit form. */
  showStatus?: boolean;
}

/** The user's initials on v2's color for their name, with the online dot (AC-4). The card and the form show it. */
export function ProfileAvatar({
  firstName,
  lastName,
  showStatus = true,
}: ProfileAvatarProps) {
  const { t } = useTranslation();
  const avatar = useTheme().palette.labels.profile.avatar;
  return (
    <Box
      sx={{
        position: 'relative',
        width: avatar.size,
        height: avatar.size,
        mb: 4,
      }}
    >
      <Box
        role="img"
        aria-label={t('accountInformation.avatar', {
          name: `${firstName} ${lastName}`,
        })}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          bgcolor: avatarColor(firstName, lastName, avatar.colors),
          color: avatar.text,
          fontSize: avatar.fontSize,
          fontWeight: 'fontWeightBold',
          textTransform: 'uppercase',
        }}
      >
        {initials(firstName, lastName)}
      </Box>
      {showStatus && (
        <Box
          component="span"
          role="img"
          aria-label={t('accountInformation.online')}
          sx={{
            position: 'absolute',
            right: avatar.dot.offset,
            bottom: avatar.dot.offset,
            width: avatar.dot.size,
            height: avatar.dot.size,
            borderRadius: '50%',
            bgcolor: avatar.dot.color,
            border: avatar.dot.border,
            boxSizing: 'border-box',
          }}
        />
      )}
    </Box>
  );
}
