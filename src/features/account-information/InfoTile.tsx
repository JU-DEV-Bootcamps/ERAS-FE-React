import type { SvgIconComponent } from '@mui/icons-material';
import Box from '@mui/material/Box';
import type { Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { useId } from 'react';

/** The soft tones of the theme's profile tiles. */
export type InfoTileTone =
  keyof Theme['palette']['labels']['profile']['tile']['tones'];

interface InfoTileProps {
  icon: SvgIconComponent;
  tone: InfoTileTone;
  label: string;
  value: string;
}

/**
 * One labelled figure with its icon in a soft square, as v2's profile summary tiles (design D1). The professional
 * info section of ERAS#705 reuses it.
 */
export function InfoTile({ icon: Icon, tone, label, value }: InfoTileProps) {
  const labelId = useId();
  return (
    <Box
      role="group"
      aria-labelledby={labelId}
      sx={{ display: 'flex', alignItems: 'center', gap: 3, minWidth: 0 }}
    >
      <Box
        sx={theme => {
          const tile = theme.palette.labels.profile.tile;
          return {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flex: `0 0 ${tile.size}`,
            width: tile.size,
            height: tile.size,
            borderRadius: tile.radius,
            bgcolor: tile.tones[tone].background,
            color: tile.tones[tone].text,
          };
        }}
      >
        <Icon
          aria-hidden
          sx={theme => ({
            fontSize: theme.palette.labels.profile.tile.iconSize,
          })}
        />
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          minWidth: 0,
        }}
      >
        <Typography
          id={labelId}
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
            return {
              color: profile.text.primary,
              fontSize: profile.value.size,
              fontWeight: profile.value.tileWeight,
              overflowWrap: 'anywhere',
            };
          }}
        >
          {value}
        </Typography>
      </Box>
    </Box>
  );
}
