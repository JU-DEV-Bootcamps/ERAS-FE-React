// English texts of ERAS v3, the reference language: es.ts and pt-BR.ts have exactly the same keys.
// Keys are grouped by the screen or piece that shows them.
export const en = {
  app: {
    name: 'ERAS',
  },
  home: {
    loading: 'Loading…',
    overview: {
      title: 'Overview',
      error: 'The key figures could not be loaded.',
      lastUpdated: 'Last Updated: {{when}}',
      justNow: 'Just Now',
      secondsAgo: '{{count}}s ago',
      minutesAgo: '{{count}}m ago',
      increase: 'Increase',
      decrease: 'Decrease',
      students: {
        title: 'Number of Students',
        tooltip:
          'Number of students enrolled during the current 6-month period, compared to the same period last cycle.',
      },
      polls: {
        title: 'Polls Answered',
        tooltip:
          'Total polls answered by students. % Change compares the current 6-month period vs. the equivalent previous period.',
      },
      evaluations: {
        title: 'Evaluations',
        tooltip:
          'Total evaluations conducted. % Change compares the current 6-month period vs. the equivalent previous period.',
      },
    },
    recentAlerts: {
      title: 'Recent Alerts',
      error: 'The recent alerts could not be loaded.',
      viewAll: 'View All',
      empty: 'No data available.',
      studentId: 'Student Id',
      studentName: 'Student name',
      riskLevel: 'Risk Level',
      category: 'Category',
      date: 'Date',
      status: 'Status',
      risk: {
        Low: 'Low',
        Medium: 'Medium',
        High: 'High',
      },
      statuses: {
        Pending: 'Pending',
        Ready: 'Ready',
        InProgress: 'In Progress',
        Completed: 'Completed',
        Uncompleted: 'Uncompleted',
        default: 'New',
      },
    },
    connectedServices: {
      title: 'Connected Services',
      error: 'The connected services could not be loaded.',
      provider: 'Service: {{name}}',
      createdBy: 'Created by: {{name}}',
      active: 'ACTIVE',
      inactive: 'INACTIVE',
    },
  },
  accountInformation: {
    profileRegion: 'Profile',
    summaryRegion: 'Summary',
    loading: 'Loading…',
    loadError: "We couldn't load the profile information.",
    avatar: '{{name}} avatar',
    online: 'Online',
    empty: '—',
    fields: {
      name: 'Name',
      email: 'Email',
      employeeId: 'Employee ID',
      department: 'Department',
      phone: 'Phone',
      role: 'Role',
      position: 'Position',
      about: 'About',
    },
    summary: {
      position: 'Position',
      activeAssessments: 'Active assessments',
      activeInterventions: 'Active interventions',
      ongoing: '{{count}} Ongoing',
    },
    edit: {
      edit: 'Edit',
      editLabel: 'Edit profile',
      save: 'Save',
      cancel: 'Cancel',
      saveError: "We couldn't save the profile.",
      required: '{{field}} is required.',
      maxLength: '{{field}} must have at most {{max}} characters.',
    },
    professional: {
      region: 'Professional information',
      loadError: "We couldn't load the professional information.",
      position: 'Position',
      faculty: 'Faculty',
      officeHours: 'Office Hours',
      activeInterventions: 'Active Interventions',
      subjectsTaught: 'Subjects Taught',
      courses: 'Courses Currently Teaching',
      courseCode: 'Course Code',
      courseName: 'Course Name',
      editLabel: 'Edit professional info',
      fields: {
        subjectsTaught: 'Subjects Taught (comma separated)',
        courses: 'Courses (one per line: CODE - Course Name)',
      },
      saveError:
        'Your professional information could not be saved. Please try again.',
    },
    unsaved: {
      warning: 'Warning',
      title: 'Unsaved changes',
      message: 'You have unsaved changes. If you leave now, they will be lost.',
      discard: 'Discard changes',
      keep: 'Keep editing',
    },
  },
  userManuals: {
    loading: 'Loading…',
    empty: 'No user manuals are available yet.',
    download: 'Download {{title}}',
    errors: {
      generic: 'Could not load the user manuals. Please try again later.',
      manifestMissing:
        'The list of user manuals is not available right now. Please contact support.',
      manifestInvalid:
        'The list of user manuals is set up incorrectly. Please contact support.',
      fileMissing:
        'The file of this manual is not available right now. Please contact support.',
      notFound:
        'This manual no longer exists. Reload the page to see the current manuals.',
    },
  },
  accessDenied: {
    title: 'Access denied',
    message: 'You do not have permission to open this page.',
  },
  notFound: {
    title: 'Page not found',
    message: 'The page you are looking for does not exist.',
  },
  shell: {
    logout: 'Log out',
    logoAlt: 'ERAS',
    menuLabel: 'Main menu',
    openMenu: 'Open menu',
    userMenu: 'User menu',
    menu: {
      home: 'Home',
      userManuals: 'User Manuals',
    },
    userMenuItems: {
      accountInformation: 'Account and Information',
    },
    titles: {
      home: 'Home',
      accountInformation: 'Account & Information',
      userManuals: 'User Manuals',
    },
    roles: {
      administrator: 'ERAS Administrator',
      officer: 'ERAS Student Services Officer',
      professional: 'ERAS Professional',
      guest: 'Guest',
    },
  },
};

/** The shape every language resource must have. */
export type Translation = typeof en;
