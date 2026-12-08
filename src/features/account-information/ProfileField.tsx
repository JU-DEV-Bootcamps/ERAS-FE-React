import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

interface ProfileFieldProps {
  label: string;
  children: ReactNode;
  /** About uses v2's .about-text: a lighter color and taller lines than the other values. */
  variant?: 'value' | 'about';
}

/** One labelled value of the profile card, styled as v2's .info-item (label above, value below). */
export function ProfileField({
  label,
  children,
  variant = 'value',
}: ProfileFieldProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: variant === 'about' ? 2 : 1,
        minWidth: 0,
      }}
    >
      <Typography
        component="span"
        sx={theme => {
          const profile = theme.palette.labels.profile;
          return {
            color: profile.text.secondary,
            fontSize: profile.label.size,
            fontWeight: profile.label.weight,
            letterSpacing: profile.label.letterSpacing,
            textTransform: 'uppercase',
          };
        }}
      >
        {label}
      </Typography>
      <Typography
        component="span"
        sx={theme => {
          const profile = theme.palette.labels.profile;
          return variant === 'about'
            ? {
                color: profile.text.about,
                fontSize: profile.value.size,
                lineHeight: profile.aboutLineHeight,
                whiteSpace: 'pre-line',
                overflowWrap: 'anywhere',
              }
            : {
                color: profile.text.primary,
                fontSize: profile.value.size,
                fontWeight: profile.value.weight,
                overflowWrap: 'anywhere',
              };
        }}
      >
        {children}
      </Typography>
    </Box>
  );
}
