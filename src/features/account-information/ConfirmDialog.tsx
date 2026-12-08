import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import type { Theme } from '@mui/material/styles';
import { useId } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  /** The accessible name of the warning icon. */
  warningLabel: string;
  onConfirm: () => void;
  /** The cancel button, Escape and a click outside. */
  onCancel: () => void;
}

/** The shared look of v2's two dialog buttons, with the colors of `kind`. */
function buttonStyle(theme: Theme, kind: 'cancel' | 'confirm') {
  const button = theme.palette.labels.confirmDialog.button;
  return {
    height: button.height,
    p: button.padding,
    borderRadius: button.radius,
    fontFamily: theme.palette.labels.confirmDialog.fontFamily,
    fontSize: button.size,
    lineHeight: button.lineHeight,
    fontWeight: button.weight,
    textTransform: 'none',
    boxShadow: 'none',
    '&:focus-visible': {
      outline: `2px solid ${button.focus}`,
      outlineOffset: '2px',
    },
    ...(kind === 'cancel'
      ? {
          bgcolor: 'transparent',
          color: button.cancel,
          '&:hover': { bgcolor: button.cancelHover },
        }
      : {
          bgcolor: button.confirm,
          color: button.confirmText,
          '&:hover': { bgcolor: button.confirmHover, boxShadow: 'none' },
        }),
  } as const;
}

/**
 * A confirmation, drawn as v2's shared ModalDeleteConfirmationComponent: a white header with the title, a grey
 * body with a red warning icon and the message, and a white footer with a plain cancel and a red confirm (design
 * D6). It moves to src/shared when a second feature needs it (AGENTS.md section 4.2).
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmText,
  cancelText,
  warningLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const messageId = useId();
  const divider = (
    <Box
      sx={theme => ({
        height: '1px',
        flexShrink: 0,
        bgcolor: theme.palette.labels.confirmDialog.divider,
      })}
    />
  );
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      slotProps={{
        paper: {
          sx: theme => {
            const dialog = theme.palette.labels.confirmDialog;
            return {
              width: dialog.width,
              maxWidth: '100%',
              m: 4,
              borderRadius: dialog.radius,
              overflow: 'hidden',
              bgcolor: dialog.body.background,
              fontFamily: dialog.fontFamily,
            };
          },
        },
      }}
    >
      <Box
        sx={theme => ({
          p: theme.palette.labels.confirmDialog.header.padding,
          bgcolor: theme.palette.labels.confirmDialog.header.background,
        })}
      >
        <Box
          component="h2"
          id={titleId}
          sx={theme => {
            const dialog = theme.palette.labels.confirmDialog;
            return {
              m: 0,
              fontFamily: dialog.fontFamily,
              fontSize: dialog.header.size,
              lineHeight: dialog.header.lineHeight,
              fontWeight: dialog.header.weight,
              letterSpacing: dialog.header.letterSpacing,
              color: dialog.header.color,
            };
          }}
        >
          {title}
        </Box>
      </Box>
      {divider}
      <Box
        sx={theme => {
          const dialog = theme.palette.labels.confirmDialog;
          return {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: dialog.body.gap,
            p: dialog.body.padding,
            fontFamily: dialog.fontFamily,
            fontSize: dialog.body.size,
            lineHeight: dialog.body.lineHeight,
            color: dialog.body.color,
          };
        }}
      >
        <WarningAmberRoundedIcon
          titleAccess={warningLabel}
          sx={theme => {
            const body = theme.palette.labels.confirmDialog.body;
            return {
              flexShrink: 0,
              fontSize: body.iconSize,
              color: body.iconColor,
            };
          }}
        />
        <Box component="span" id={messageId}>
          {message}
        </Box>
      </Box>
      {divider}
      <Box
        sx={theme => {
          const footer = theme.palette.labels.confirmDialog.footer;
          return {
            display: 'flex',
            justifyContent: 'flex-end',
            gap: footer.gap,
            p: footer.padding,
            bgcolor: footer.background,
          };
        }}
      >
        <Button onClick={onCancel} sx={theme => buttonStyle(theme, 'cancel')}>
          {cancelText}
        </Button>
        <Button onClick={onConfirm} sx={theme => buttonStyle(theme, 'confirm')}>
          {confirmText}
        </Button>
      </Box>
    </Dialog>
  );
}
