import type { Translation } from './en';

// Brazilian Portuguese texts of ERAS v3. Same keys as en.ts.
export const ptBR: Translation = {
  app: {
    name: 'ERAS',
  },
  home: {
    loading: 'Carregando…',
    overview: {
      title: 'Visão geral',
      error: 'Não foi possível carregar os números principais.',
      lastUpdated: 'Última atualização: {{when}}',
      justNow: 'Agora mesmo',
      secondsAgo: 'há {{count}} s',
      minutesAgo: 'há {{count}} min',
      increase: 'Aumento',
      decrease: 'Diminuição',
      students: {
        title: 'Número de estudantes',
        tooltip:
          'Número de estudantes matriculados no período atual de 6 meses, comparado com o mesmo período do ciclo anterior.',
      },
      polls: {
        title: 'Pesquisas respondidas',
        tooltip:
          'Total de pesquisas respondidas pelos estudantes. A % de variação compara o período atual de 6 meses com o período anterior equivalente.',
      },
      evaluations: {
        title: 'Avaliações',
        tooltip:
          'Total de avaliações realizadas. A % de variação compara o período atual de 6 meses com o período anterior equivalente.',
      },
    },
    recentAlerts: {
      title: 'Alertas recentes',
      error: 'Não foi possível carregar os alertas recentes.',
      viewAll: 'Ver todos',
      empty: 'Nenhum dado disponível.',
      studentId: 'ID do estudante',
      studentName: 'Nome do estudante',
      riskLevel: 'Nível de risco',
      category: 'Categoria',
      date: 'Data',
      status: 'Status',
      risk: {
        Low: 'Baixo',
        Medium: 'Médio',
        High: 'Alto',
      },
      statuses: {
        Pending: 'Pendente',
        Ready: 'Pronta',
        InProgress: 'Em andamento',
        Completed: 'Concluída',
        Uncompleted: 'Incompleta',
        default: 'Nova',
      },
    },
    connectedServices: {
      title: 'Serviços conectados',
      error: 'Não foi possível carregar os serviços conectados.',
      provider: 'Serviço: {{name}}',
      createdBy: 'Criado por: {{name}}',
      active: 'ATIVO',
      inactive: 'INATIVO',
    },
  },
  accountInformation: {
    profileRegion: 'Perfil',
    summaryRegion: 'Resumo',
    loading: 'Carregando…',
    loadError: 'Não foi possível carregar as informações do perfil.',
    avatar: 'Avatar de {{name}}',
    online: 'On-line',
    empty: '—',
    fields: {
      name: 'Nome',
      email: 'E-mail',
      employeeId: 'ID de funcionário',
      department: 'Departamento',
      phone: 'Telefone',
      role: 'Função',
      position: 'Cargo',
      about: 'Sobre',
    },
    summary: {
      position: 'Cargo',
      activeAssessments: 'Avaliações ativas',
      activeInterventions: 'Intervenções ativas',
      ongoing: '{{count}} em andamento',
    },
    edit: {
      edit: 'Editar',
      editLabel: 'Editar perfil',
      save: 'Salvar',
      cancel: 'Cancelar',
      saveError: 'Não foi possível salvar o perfil.',
      required: 'O campo {{field}} é obrigatório.',
      maxLength: 'O campo {{field}} aceita no máximo {{max}} caracteres.',
    },
    professional: {
      region: 'Informações profissionais',
      loadError: 'Não foi possível carregar as informações profissionais.',
      position: 'Cargo',
      faculty: 'Faculdade',
      officeHours: 'Horário de atendimento',
      activeInterventions: 'Intervenções ativas',
      subjectsTaught: 'Disciplinas ministradas',
      courses: 'Cursos ministrados atualmente',
      courseCode: 'Código do curso',
      courseName: 'Nome do curso',
      editLabel: 'Editar informações profissionais',
      fields: {
        subjectsTaught: 'Disciplinas ministradas (separadas por vírgula)',
        courses: 'Cursos (um por linha: CÓDIGO - Nome do curso)',
      },
      saveError:
        'Não foi possível salvar suas informações profissionais. Tente novamente.',
    },
    unsaved: {
      warning: 'Aviso',
      title: 'Alterações não salvas',
      message:
        'Você tem alterações não salvas. Se sair agora, elas serão perdidas.',
      discard: 'Descartar alterações',
      keep: 'Continuar editando',
    },
  },
  userManuals: {
    loading: 'Carregando…',
    empty: 'Ainda não há manuais do usuário disponíveis.',
    download: 'Baixar {{title}}',
    errors: {
      generic:
        'Não foi possível carregar os manuais do usuário. Tente novamente mais tarde.',
      manifestMissing:
        'A lista de manuais do usuário não está disponível no momento. Entre em contato com o suporte.',
      manifestInvalid:
        'A lista de manuais do usuário está configurada incorretamente. Entre em contato com o suporte.',
      fileMissing:
        'O arquivo deste manual não está disponível no momento. Entre em contato com o suporte.',
      notFound:
        'Este manual não existe mais. Recarregue a página para ver os manuais atuais.',
    },
  },
  accessDenied: {
    title: 'Acesso negado',
    message: 'Você não tem permissão para abrir esta página.',
  },
  notFound: {
    title: 'Página não encontrada',
    message: 'A página que você procura não existe.',
  },
  shell: {
    logout: 'Sair',
    logoAlt: 'ERAS',
    menuLabel: 'Menu principal',
    openMenu: 'Abrir menu',
    userMenu: 'Menu do usuário',
    menu: {
      home: 'Início',
      userManuals: 'Manuais do usuário',
    },
    userMenuItems: {
      accountInformation: 'Conta e informações',
    },
    titles: {
      home: 'Início',
      accountInformation: 'Conta e informações',
      userManuals: 'Manuais do usuário',
    },
    roles: {
      administrator: 'Administrador do ERAS',
      officer: 'Oficial de Serviços Estudantis do ERAS',
      professional: 'Profissional do ERAS',
      guest: 'Convidado',
    },
  },
};
