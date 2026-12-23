// The one MUI theme of ERAS v3 (ADR-0016). Its values copy v2's tokens in ERAS-FE/src/styles/utils/
// (_theme-colors.scss, _theme-fonts.scss, _theme-sizes.scss, _theme-breakpoints.scss), so both clients look alike.
// Components read every color, size and breakpoint from here; none is written by hand in a component.
import { createTheme } from '@mui/material/styles';

/** A colored label: its background and its text color. */
export interface LabelColors {
  background: string;
  text: string;
}

/** The label colors of v2's alertRiskLevel.ts and StatusEvaluation.ts, with the fallback for unknown values. */
export interface LabelPalette {
  risk: Record<'Low' | 'Medium' | 'High' | 'default', LabelColors>;
  status: Record<
    | 'Pending'
    | 'Ready'
    | 'InProgress'
    | 'Completed'
    | 'Uncompleted'
    | 'default',
    LabelColors
  >;
  /** The soft tones of the key figure icons on Home, as v2 draws them. */
  kpi: Record<'students' | 'polls' | 'evaluations', string>;
  /** The narrowest a key figure card gets: its padding, its longest title word, the gap and its icon. Below it the row scrolls, as v2's. */
  kpiCardMinWidth: string;
  /** The "Last Updated" chip of the Overview: v2's light turquoise with dark turquoise text. */
  lastUpdated: LabelColors;
  /** The Connected Services card of Home, as v2 draws it: its icon square and its ACTIVE / INACTIVE chip. */
  service: {
    icon: LabelColors;
    active: LabelColors;
    inactive: LabelColors;
  };
  /** The shell, as v2 draws it (design D7 of change 0010), from v2's sidebar, layout and header-v2 styles. */
  shell: ShellTokens;
  /** The Account & Information page (change 704), from v2's account-information and profile-* styles. */
  profile: ProfileTokens;
  /** A confirmation dialog, as v2's shared ModalDeleteConfirmationComponent draws it. */
  confirmDialog: ConfirmDialogTokens;
  /** The User Manuals page (change 706), from v2's user-manuals.component.scss. */
  userManuals: UserManualsTokens;
}

/** v2's user-manuals.component.scss: rem values at 16px, --color-neutral-300 and -600, --font-size-small. */
export interface UserManualsTokens {
  page: { padding: string };
  list: { gap: string };
  item: {
    gap: string;
    padding: string;
    border: string;
    radius: string;
    iconColor: string;
  };
  title: { weight: number };
  meta: { color: string; size: string };
  empty: { color: string };
}

/** v2's modal-delete-confirmation.component.scss, with v2's .delete-confirmation-modal panel radius. */
export interface ConfirmDialogTokens {
  width: string;
  radius: string;
  fontFamily: string;
  divider: string;
  header: {
    background: string;
    padding: string;
    color: string;
    size: string;
    lineHeight: string;
    weight: number;
    letterSpacing: string;
  };
  body: {
    background: string;
    padding: string;
    gap: string;
    color: string;
    size: string;
    lineHeight: string;
    iconSize: string;
    iconColor: string;
  };
  footer: { background: string; padding: string; gap: string };
  button: {
    height: string;
    padding: string;
    radius: string;
    size: string;
    lineHeight: string;
    weight: number;
    cancel: string;
    cancelHover: string;
    confirm: string;
    confirmHover: string;
    confirmText: string;
    focus: string;
  };
}

/** A soft icon square of the profile summary: its background and its icon color. */
export type ProfileTone = 'blue' | 'green' | 'purple' | 'yellow';

/** The professional info section of a Professional (change 705), from v2's professional-info styles. */
export interface ProfessionalTokens {
  /** Space between the tiles, the subjects and the courses. */
  gap: string;
  grid: { rowGap: string; columnGap: string };
  sectionTitle: {
    size: string;
    weight: number;
    letterSpacing: string;
    marginBottom: string;
  };
  chip: LabelColors & {
    padding: string;
    radius: string;
    size: string;
    weight: number;
    gap: string;
  };
  table: {
    headBackground: string;
    headPadding: string;
    headSize: string;
    headWeight: number;
    cellPadding: string;
    cellSize: string;
    cellBorder: string;
    radius: string;
    codeWeight: number;
  };
}

/** The Account & Information page of v3: colours, sizes and weights copied from v2. */
export interface ProfileTokens {
  page: { padding: string; gap: string };
  section: {
    background: string;
    padding: string;
    radius: string;
    /** v2's .container: the profile card column never narrower than this on a wide screen. */
    minCardWidth: string;
  };
  text: { primary: string; secondary: string; about: string };
  divider: string;
  label: {
    size: string;
    weight: number;
    letterSpacing: string;
  };
  value: { size: string; weight: number; tileWeight: number };
  name: { size: string; lineHeight: string; weight: number };
  email: { size: string; lineHeight: string };
  aboutLineHeight: string;
  avatar: {
    size: string;
    fontSize: string;
    text: string;
    /** v2's AVATAR_COLORS: the avatar background is picked from these by a hash of the name. */
    colors: readonly string[];
    dot: { size: string; color: string; border: string; offset: string };
  };
  tile: {
    size: string;
    radius: string;
    iconSize: string;
    tones: Record<ProfileTone, LabelColors>;
  };
  readonly: { border: string; text: string };
  /** v2's mat-flat-button (Material 3 filled button): a pill 40px high. */
  button: { height: string; radius: string; paddingX: string };
  /** v2's .state-container: the room the loading indicator and the load error take. */
  stateMinHeight: string;
  professional: ProfessionalTokens;
}

/** The side menu and header of the v3 shell: colours, sizes and weights copied from v2. */
export interface ShellTokens {
  menu: {
    background: string;
    text: string;
    hover: string;
    active: string;
    divider: string;
    fontSize: string;
    fontWeight: number;
    itemHeight: string;
    itemRadius: string;
    itemWidth: string;
    /** v2's mat-list-item: 16px at each side of the entry and 16px between its icon and its text. */
    itemPaddingX: string;
    iconGap: string;
    logoPadding: string;
  };
  header: {
    height: string;
    mobileHeight: string;
    border: string;
    title: string;
    titleSize: string;
    titleWeight: number;
    textSize: string;
    name: string;
    nameWeight: number;
    role: string;
    roleWeight: number;
    icon: string;
    /** v2's user-menu .main-button: a filled circle with avatarPlaceholder.svg in white. */
    avatarSize: string;
    avatarImageWidth: string;
    avatarImageHeight: string;
  };
}

declare module '@mui/material/styles' {
  interface Palette {
    labels: LabelPalette;
  }
  interface PaletteOptions {
    labels?: LabelPalette;
  }
}

const labels: LabelPalette = {
  risk: {
    Low: { background: '#DCFCE7', text: '#166534' },
    Medium: { background: '#FFEDD5', text: '#9A3412' },
    High: { background: '#FEE2E2', text: '#991B1B' },
    default: { background: '#DBEAFE', text: '#1E40AF' },
  },
  status: {
    Pending: { background: '#FFEDD5', text: '#9A3412' },
    Ready: { background: '#DBEAFE', text: '#1E40AF' },
    InProgress: { background: '#FEF9C3', text: '#854D0E' },
    Completed: { background: '#DCFCE7', text: '#166534' },
    Uncompleted: { background: '#FEE2E2', text: '#991B1B' },
    default: { background: '#F0EAEA', text: '#63656A' },
  },
  kpiCardMinWidth: '250px',
  kpi: {
    students: '#B2DFDB',
    polls: '#C7DBFB',
    evaluations: '#E4CCFB',
  },
  lastUpdated: { background: '#D7E6E4', text: '#006A66' },
  service: {
    icon: { background: '#DBEAFE', text: '#2563EB' },
    active: { background: '#ECFDF3', text: '#15803D' },
    inactive: { background: '#FEE2E2', text: '#991B1B' },
  },
  shell: {
    // v2: sidebar.component-v2.scss and the new-theme background of layout.component.scss.
    menu: {
      background: '#117473',
      text: '#FFFFFF',
      hover: 'rgba(19, 91, 92, 0.5)',
      active: '#144D4D',
      divider: 'rgba(255, 255, 255, 0.25)',
      fontSize: '15px',
      fontWeight: 500,
      itemHeight: '56px',
      itemRadius: '8px',
      itemWidth: '95%',
      itemPaddingX: '16px',
      iconGap: '16px',
      logoPadding: '24px 20px',
    },
    // v2: header-v2.component.scss with the tokens of styles/utils/index.scss.
    header: {
      height: '84px',
      mobileHeight: '64px',
      border: '#D1D0D0',
      title: '#144D4D',
      titleSize: '28px',
      titleWeight: 500,
      textSize: '14px',
      name: '#313030',
      nameWeight: 600,
      role: '#605E5E',
      roleWeight: 450,
      icon: '#144D4D',
      avatarSize: '32px',
      avatarImageWidth: '23px',
      avatarImageHeight: '21px',
    },
  },
  // v2: account-information, profile-card, profile-summary and profile-edit-form .component.scss, and
  // core/constants/avatarColors.ts. Font sizes resolve v2's --font-size-* tokens (_theme-fonts.scss).
  profile: {
    // v2 leaves 16px below; v3 leaves as much below the panels as above (change 705, validation round 1).
    page: { padding: '24px 0', gap: '24px' },
    section: {
      background: '#FFFFFF',
      padding: '32px',
      radius: '16px',
      minCardWidth: '320px',
    },
    text: { primary: '#1E293B', secondary: '#64748B', about: '#475569' },
    divider: '#F3F4F6',
    label: { size: '12px', weight: 600, letterSpacing: '0.04em' },
    value: { size: '14px', weight: 500, tileWeight: 600 },
    name: { size: '24px', lineHeight: '36px', weight: 700 },
    email: { size: '14px', lineHeight: '21px' },
    aboutLineHeight: '22px',
    avatar: {
      size: '96px',
      fontSize: '24px',
      text: '#FFFFFF',
      colors: [
        '#EF4444',
        '#F97316',
        '#F59E0B',
        '#84CC16',
        '#10B981',
        '#06B6D4',
        '#3B82F6',
        '#6366F1',
        '#A855F7',
        '#EC4899',
      ],
      dot: {
        size: '16px',
        color: '#22C55E',
        border: '2px solid #FFFFFF',
        offset: '2px',
      },
    },
    tile: {
      size: '40px',
      radius: '10px',
      iconSize: '22px',
      tones: {
        blue: { background: '#DBEAFE', text: '#2563EB' },
        green: { background: '#D1FAE5', text: '#047857' },
        purple: { background: '#F3E8FF', text: '#9333EA' },
        // v2's .icon-yellow of the professional info section.
        yellow: { background: '#FEF9C3', text: '#854D0E' },
      },
    },
    readonly: { border: '#E2E8F0', text: '#94A3B8' },
    button: { height: '40px', radius: '20px', paddingX: '24px' },
    stateMinHeight: '160px',
    // v2: profile/components/account-information/professional-info (headline smaller 18px, body small 12px,
    // body medium 14px).
    professional: {
      gap: '28px',
      grid: { rowGap: '24px', columnGap: '32px' },
      sectionTitle: {
        size: '18px',
        weight: 500,
        letterSpacing: '-0.04em',
        marginBottom: '16px',
      },
      chip: {
        background: '#DBEAFE',
        text: '#1E40AF',
        padding: '6px 14px',
        radius: '999px',
        size: '12px',
        weight: 500,
        gap: '10px',
      },
      table: {
        headBackground: '#F8FAFC',
        headPadding: '12px 16px',
        headSize: '12px',
        headWeight: 600,
        cellPadding: '14px 16px',
        cellSize: '14px',
        cellBorder: '1px solid #F1F5F9',
        radius: '8px',
        codeWeight: 600,
      },
    },
  },
  // v2: shared/components/modals/modal-delete-confirmation (Inter; --font-size-large 16px, --font-size-medium 14px,
  // --primary-700 #117473), 418px wide as UnsavedChangesGuardService opens it, radius from styles/utils/_forms.scss.
  confirmDialog: {
    width: '418px',
    radius: '8px',
    fontFamily: "'Inter', sans-serif",
    divider: '#E5E7EB',
    header: {
      background: '#FFFFFF',
      padding: '20px 32px',
      color: '#111827',
      size: '16px',
      lineHeight: '20px',
      weight: 600,
      letterSpacing: '-0.01em',
    },
    body: {
      background: '#F9FAFB',
      padding: '24px',
      gap: '16px',
      color: '#4F4F4F',
      size: '16px',
      lineHeight: '24px',
      iconSize: '32px',
      iconColor: '#DF1B1B',
    },
    footer: { background: '#FFFFFF', padding: '16px 24px', gap: '8px' },
    button: {
      height: '36.5px',
      padding: '8px 24px',
      radius: '30px',
      size: '14px',
      lineHeight: '20px',
      weight: 500,
      cancel: '#117473',
      cancelHover: '#F9FAFB',
      confirm: '#DF1B1B',
      confirmHover: '#B71010',
      confirmText: '#FFFFFF',
      focus: '#117473',
    },
  },
  // v2: modules/user-manuals/user-manuals.component.scss; the list item icon keeps the default text color there.
  userManuals: {
    page: { padding: '24px' },
    list: { gap: '12px' },
    item: {
      gap: '16px',
      padding: '12px 16px',
      border: '1px solid #D1D0D0',
      radius: '8px',
      iconColor: 'inherit',
    },
    title: { weight: 600 },
    meta: { color: '#797676', size: '12px' },
    empty: { color: '#797676' },
  },
};

export const theme = createTheme({
  // v2: below 768px is mobile, 768px to 1023px tablet, 1024px and above desktop.
  breakpoints: {
    values: { xs: 0, sm: 768, md: 1024, lg: 1280, xl: 1536 },
  },
  // v2's palettes (seed primary 19BFB9, secondary 89427A), at the tones Angular Material uses for a light theme.
  palette: {
    mode: 'light',
    primary: { main: '#006a66', light: '#19bfb9', dark: '#00504d' },
    secondary: { main: '#8c457d', light: '#c576b2', dark: '#702d64' },
    error: { main: '#ba1a1a', light: '#de3730', dark: '#93000a' },
    warning: { main: '#eec609', light: '#ffe566' },
    info: { main: '#2196f3', light: '#bbdefb', dark: '#1565c0' },
    success: { main: '#166534', light: '#dcfce7' },
    background: { default: '#f5f8f7', paper: '#ffffff' },
    text: { primary: '#1c1b1b', secondary: '#605e5e' },
    divider: '#e6e1e1',
    labels,
  },
  // v2: Roboto, with the sizes of $font-size and the weights of $font-weight.
  typography: {
    fontFamily: "'Roboto', sans-serif",
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,
    h1: { fontSize: '28px', fontWeight: 400 },
    h2: { fontSize: '24px', fontWeight: 400 },
    h3: { fontSize: '18px', fontWeight: 500 },
    subtitle1: { fontSize: '16px', fontWeight: 500 },
    body1: { fontSize: '14px' },
    body2: { fontSize: '12px' },
    caption: { fontSize: '11px' },
  },
  // v2's padding and margin steps are multiples of 4px (xs 4, s 8, md 12, lg 16, xl 20, xxl 24).
  spacing: 4,
  shape: { borderRadius: 8 },
});
