import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import type { UserManual } from './types';

interface ManualItemProps {
  manual: UserManual;
  onDownload: (manual: UserManual) => void;
}

/** One manual of the list: a book icon, its title, its format, language and version, and its download button. */
export function ManualItem({ manual, onDownload }: ManualItemProps) {
  const { t } = useTranslation();
  return (
    <Box
      component="li"
      sx={theme => {
        const item = theme.palette.labels.userManuals.item;
        return {
          display: 'flex',
          alignItems: 'center',
          gap: item.gap,
          p: item.padding,
          border: item.border,
          borderRadius: item.radius,
        };
      }}
    >
      <MenuBookRoundedIcon aria-hidden />
      <Box sx={{ display: 'flex', flex: 1, flexDirection: 'column' }}>
        <Typography
          sx={theme => ({
            fontWeight: theme.palette.labels.userManuals.title.weight,
          })}
        >
          {manual.title}
        </Typography>
        <Typography
          sx={theme => {
            const meta = theme.palette.labels.userManuals.meta;
            return { color: meta.color, fontSize: meta.size };
          }}
        >
          {`${manual.fileFormat} · ${manual.language} · v${manual.version}`}
        </Typography>
      </Box>
      <IconButton
        aria-label={t('userManuals.download', { title: manual.title })}
        onClick={() => {
          onDownload(manual);
        }}
      >
        <DownloadRoundedIcon aria-hidden />
      </IconButton>
    </Box>
  );
}
