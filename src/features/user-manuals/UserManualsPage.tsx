import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { errorMessageKey } from './error-message';
import { ManualItem } from './ManualItem';
import { useDownloadUserManual } from './use-download-user-manual';
import { useUserManuals } from './use-user-manuals';

/** The User Manuals page: the manuals the backend declares, or why they cannot be shown. */
export function UserManualsPage() {
  const { t } = useTranslation();
  const manuals = useUserManuals();
  const download = useDownloadUserManual();
  return (
    <Box
      component="section"
      sx={theme => ({ p: theme.palette.labels.userManuals.page.padding })}
    >
      {manuals.isPending && (
        <CircularProgress aria-label={t('userManuals.loading')} />
      )}
      {manuals.isError && (
        <Alert severity="error">{t(errorMessageKey(manuals.error))}</Alert>
      )}
      {download.isError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {t(errorMessageKey(download.error))}
        </Alert>
      )}
      {manuals.data?.length === 0 && (
        <Typography
          sx={theme => ({
            color: theme.palette.labels.userManuals.empty.color,
          })}
        >
          {t('userManuals.empty')}
        </Typography>
      )}
      {manuals.data && manuals.data.length > 0 && (
        <Box
          component="ul"
          sx={theme => ({
            display: 'flex',
            flexDirection: 'column',
            gap: theme.palette.labels.userManuals.list.gap,
            m: 0,
            p: 0,
            listStyle: 'none',
          })}
        >
          {manuals.data.map(manual => (
            <ManualItem
              key={manual.id}
              manual={manual}
              onDownload={download.mutate}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
