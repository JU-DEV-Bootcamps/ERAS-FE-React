import type { Translation } from './en';

// Neutral Spanish texts of ERAS v3 (formal "usted", no regional words). Same keys as en.ts.
export const es: Translation = {
  app: {
    name: 'ERAS',
  },
  home: {
    loading: 'Cargando…',
    overview: {
      title: 'Resumen',
      error: 'No se pudieron cargar las cifras clave.',
      lastUpdated: 'Última actualización: {{when}}',
      justNow: 'Justo ahora',
      secondsAgo: 'hace {{count}} s',
      minutesAgo: 'hace {{count}} min',
      increase: 'Aumento',
      decrease: 'Disminución',
      students: {
        title: 'Número de estudiantes',
        tooltip:
          'Número de estudiantes matriculados en el período actual de 6 meses, comparado con el mismo período del ciclo anterior.',
      },
      polls: {
        title: 'Encuestas respondidas',
        tooltip:
          'Total de encuestas respondidas por los estudiantes. El % de cambio compara el período actual de 6 meses con el período anterior equivalente.',
      },
      evaluations: {
        title: 'Evaluaciones',
        tooltip:
          'Total de evaluaciones realizadas. El % de cambio compara el período actual de 6 meses con el período anterior equivalente.',
      },
    },
    recentAlerts: {
      title: 'Alertas recientes',
      error: 'No se pudieron cargar las alertas recientes.',
      viewAll: 'Ver todas',
      empty: 'No hay datos disponibles.',
      studentId: 'ID del estudiante',
      studentName: 'Nombre del estudiante',
      riskLevel: 'Nivel de riesgo',
      category: 'Categoría',
      date: 'Fecha',
      status: 'Estado',
      risk: {
        Low: 'Bajo',
        Medium: 'Medio',
        High: 'Alto',
      },
      statuses: {
        Pending: 'Pendiente',
        Ready: 'Lista',
        InProgress: 'En curso',
        Completed: 'Completada',
        Uncompleted: 'Incompleta',
        default: 'Nueva',
      },
    },
    connectedServices: {
      title: 'Servicios conectados',
      error: 'No se pudieron cargar los servicios conectados.',
      provider: 'Servicio: {{name}}',
      createdBy: 'Creado por: {{name}}',
      active: 'ACTIVO',
      inactive: 'INACTIVO',
    },
  },
  accountInformation: {
    profileRegion: 'Perfil',
    summaryRegion: 'Resumen',
    loading: 'Cargando…',
    loadError: 'No se pudo cargar la información del perfil.',
    avatar: 'Avatar de {{name}}',
    online: 'En línea',
    empty: '—',
    fields: {
      name: 'Nombre',
      email: 'Correo electrónico',
      employeeId: 'ID de empleado',
      department: 'Departamento',
      phone: 'Teléfono',
      role: 'Rol',
      position: 'Cargo',
      about: 'Acerca de',
    },
    summary: {
      position: 'Cargo',
      activeAssessments: 'Evaluaciones activas',
      activeInterventions: 'Intervenciones activas',
      ongoing: '{{count}} en curso',
    },
    edit: {
      edit: 'Editar',
      editLabel: 'Editar perfil',
      save: 'Guardar',
      cancel: 'Cancelar',
      saveError: 'No se pudo guardar el perfil.',
      required: 'El campo {{field}} es obligatorio.',
      maxLength: 'El campo {{field}} admite como máximo {{max}} caracteres.',
    },
    professional: {
      region: 'Información profesional',
      loadError: 'No se pudo cargar la información profesional.',
      position: 'Cargo',
      faculty: 'Facultad',
      officeHours: 'Horario de atención',
      activeInterventions: 'Intervenciones activas',
      subjectsTaught: 'Materias que imparte',
      courses: 'Cursos que imparte actualmente',
      courseCode: 'Código del curso',
      courseName: 'Nombre del curso',
      editLabel: 'Editar información profesional',
      fields: {
        subjectsTaught: 'Materias que imparte (separadas por comas)',
        courses: 'Cursos (uno por línea: CÓDIGO - Nombre del curso)',
      },
      saveError:
        'No se pudo guardar su información profesional. Inténtelo de nuevo.',
    },
    unsaved: {
      warning: 'Advertencia',
      title: 'Cambios sin guardar',
      message: 'Tiene cambios sin guardar. Si sale ahora, se perderán.',
      discard: 'Descartar cambios',
      keep: 'Seguir editando',
    },
  },
  userManuals: {
    loading: 'Cargando…',
    empty: 'Aún no hay manuales de usuario disponibles.',
    download: 'Descargar {{title}}',
    errors: {
      generic:
        'No se pudieron cargar los manuales de usuario. Inténtelo de nuevo más tarde.',
      manifestMissing:
        'La lista de manuales de usuario no está disponible en este momento. Comuníquese con soporte.',
      manifestInvalid:
        'La lista de manuales de usuario está mal configurada. Comuníquese con soporte.',
      fileMissing:
        'El archivo de este manual no está disponible en este momento. Comuníquese con soporte.',
      notFound:
        'Este manual ya no existe. Recargue la página para ver los manuales actuales.',
    },
  },
  accessDenied: {
    title: 'Acceso denegado',
    message: 'No tiene permiso para abrir esta página.',
  },
  notFound: {
    title: 'Página no encontrada',
    message: 'La página que busca no existe.',
  },
  shell: {
    logout: 'Cerrar sesión',
    logoAlt: 'ERAS',
    menuLabel: 'Menú principal',
    openMenu: 'Abrir menú',
    userMenu: 'Menú de usuario',
    menu: {
      home: 'Inicio',
      userManuals: 'Manuales de usuario',
    },
    userMenuItems: {
      accountInformation: 'Cuenta e información',
    },
    titles: {
      home: 'Inicio',
      accountInformation: 'Cuenta e información',
      userManuals: 'Manuales de usuario',
    },
    roles: {
      administrator: 'Administrador de ERAS',
      officer: 'Oficial de Servicios Estudiantiles de ERAS',
      professional: 'Profesional de ERAS',
      guest: 'Invitado',
    },
  },
};
