import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import CloudDoneIcon from '@mui/icons-material/CloudDone';
import ScheduleIcon from '@mui/icons-material/Schedule';
import SchoolIcon from '@mui/icons-material/School';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { InfoTile } from './InfoTile';
import type { ProfessionalProfile } from './types';

interface ProfessionalInfoProps {
  profile: ProfessionalProfile;
  /** The open interventions of the general profile, shown read-only (AC-6). */
  activeInterventions: number;
  onEdit: () => void;
  /** Turns an empty value into the empty mark (AC-8). */
  show: (value: string | null | undefined) => string;
}

/**
 * The read view of a Professional's professional info, as v2's professional-info: four tiles, the subjects taught
 * as chips and the courses as a table (design D4, AC-6, AC-8).
 */
export function ProfessionalInfo({
  profile,
  activeInterventions,
  onEdit,
  show,
}: ProfessionalInfoProps) {
  const { t } = useTranslation();
  const subjectsId = useId();
  const coursesId = useId();
  const sectionTitle = (id: string, key: string) => (
    <Typography
      id={id}
      component="h3"
      sx={theme => {
        const { text, professional } = theme.palette.labels.profile;
        return {
          mb: professional.sectionTitle.marginBottom,
          color: text.primary,
          fontSize: professional.sectionTitle.size,
          fontWeight: professional.sectionTitle.weight,
          letterSpacing: professional.sectionTitle.letterSpacing,
        };
      }}
    >
      {t(key)}
    </Typography>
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
      <Box
        sx={theme => ({
          display: 'flex',
          flexDirection: 'column',
          gap: theme.palette.labels.profile.professional.gap,
        })}
      >
        <Box
          sx={theme => {
            const { grid } = theme.palette.labels.profile.professional;
            return {
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr)',
              rowGap: grid.rowGap,
              columnGap: grid.columnGap,
              [theme.breakpoints.up('sm')]: {
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              },
            };
          }}
        >
          <InfoTile
            icon={CloudDoneIcon}
            tone="blue"
            label={t('accountInformation.professional.position')}
            value={show(profile.position)}
          />
          <InfoTile
            icon={SchoolIcon}
            tone="green"
            label={t('accountInformation.professional.faculty')}
            value={show(profile.faculty)}
          />
          <InfoTile
            icon={ScheduleIcon}
            tone="yellow"
            label={t('accountInformation.professional.officeHours')}
            value={show(profile.officeHours)}
          />
          <InfoTile
            icon={AssignmentTurnedInIcon}
            tone="purple"
            label={t('accountInformation.professional.activeInterventions')}
            value={String(activeInterventions)}
          />
        </Box>
        <Box>
          {sectionTitle(
            subjectsId,
            'accountInformation.professional.subjectsTaught'
          )}
          <Box
            component="ul"
            aria-labelledby={subjectsId}
            sx={theme => ({
              display: 'flex',
              flexWrap: 'wrap',
              gap: theme.palette.labels.profile.professional.chip.gap,
              m: 0,
              p: 0,
              listStyle: 'none',
            })}
          >
            {profile.subjectsTaught.map(subject => (
              <Box
                component="li"
                key={subject}
                sx={theme => {
                  const { chip } = theme.palette.labels.profile.professional;
                  return {
                    p: chip.padding,
                    borderRadius: chip.radius,
                    bgcolor: chip.background,
                    color: chip.text,
                    fontSize: chip.size,
                    fontWeight: chip.weight,
                  };
                }}
              >
                {subject}
              </Box>
            ))}
          </Box>
        </Box>
        <Box>
          {sectionTitle(coursesId, 'accountInformation.professional.courses')}
          <Box
            component="table"
            aria-labelledby={coursesId}
            sx={theme => {
              const { text, professional } = theme.palette.labels.profile;
              const { table } = professional;
              return {
                width: '100%',
                borderCollapse: 'collapse',
                '& th': {
                  p: table.headPadding,
                  bgcolor: table.headBackground,
                  color: text.secondary,
                  fontSize: table.headSize,
                  fontWeight: table.headWeight,
                  letterSpacing:
                    theme.palette.labels.profile.label.letterSpacing,
                  textAlign: 'left',
                  textTransform: 'uppercase',
                },
                '& td': {
                  p: table.cellPadding,
                  borderTop: table.cellBorder,
                  color: text.primary,
                  fontSize: table.cellSize,
                },
                '& th:first-of-type, & td:first-of-type': {
                  borderTopLeftRadius: table.radius,
                  borderBottomLeftRadius: table.radius,
                },
                '& th:last-of-type, & td:last-of-type': {
                  borderTopRightRadius: table.radius,
                  borderBottomRightRadius: table.radius,
                },
                '& td:first-of-type': { fontWeight: table.codeWeight },
              };
            }}
          >
            <thead>
              <tr>
                <th scope="col">
                  {t('accountInformation.professional.courseCode')}
                </th>
                <th scope="col">
                  {t('accountInformation.professional.courseName')}
                </th>
              </tr>
            </thead>
            <tbody>
              {profile.courses.map(course => (
                <tr key={course.code}>
                  <td>{course.code}</td>
                  <td>{course.name}</td>
                </tr>
              ))}
            </tbody>
          </Box>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
        <Button
          type="button"
          variant="contained"
          disableElevation
          aria-label={t('accountInformation.professional.editLabel')}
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
    </Box>
  );
}
