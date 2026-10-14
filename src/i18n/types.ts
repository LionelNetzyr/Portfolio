export type Lang = 'en' | 'id';

interface ProjectText {
  cat: string;
  title: string;
  excerpt: string;
  body: string;
}

export interface Translations {
  nav: {
    work: string;
    services: string;
    about: string;
    journal: string;
    contact: string;
    menuAria: string;
  };
  hero: {
    subtitle: string;
    title: string;
    approach: string;
    servicesPurpose: string;
  };
  heroImg: {
    viewProject: string;
  };
  intro: {
    before: string;
    text: string;
    typedWords: string[];
  };
  projects: {
    label: string;
    heading: string;
    viewAll: string;
    viewProject: string;
  };
  flagship: {
    label: string;
    heading: string;
    openCase: string;
  };
  pillars: {
    approachTitle: string;
    approachBody: string;
    joinTitle: string;
    joinBody: string;
  };
  services: {
    label: string;
    heading: string;
    capLabel: string;
    capLead: string;
    pillars: {
      editing: string;
      motion: string;
      color: string;
      marketing: string;
    };
    viewAll: string;
    list: { title: string; service: string }[];
  };
  about: {
    label: string;
    heading: string;
    body: string;
    lead: string;
    approach: string;
    servicesPurpose: string;
  };
  journal: {
    label: string;
    heading: string;
    readMore: string;
    viewAll: string;
    news: string;
  };
  case: {
    back: string;
    scrollHint: string;
    aboutProject: string;
    contribution: string;
    aboutService: string;
    viewOriginal: string;
    moreVideos: string;
    playVideo: string;
    playPause: string;
    muteToggle: string;
    fullscreenToggle: string;
    selectedReels: string;
    swipeHint: string;
    viewsWord: string;
    problem: string;
    goal: string;
    solution: string;
    result: string;
  };
  portfolio: {
    remove: string;
    hint: string;
    workTitleLabel: string;
    workCategoryLabel: string;
    workDescLabel: string;
    workProcessLabel: string;
    workTypeLabel: string;
    workThumbLabel: string;
    workSrcLabel: string;
    workUrlLabel: string;
    mediaSoon: string;
    addService: string;
    emptyServices: string;
    addArticle: string;
    emptyArticles: string;
    homeProjectsLabel: string;
    homeServicesLabel: string;
    homePillarsLabel: string;
    homeAboutLabel: string;
    homeJournalLabel: string;
    heroProjectLinkLabel: string;
    heroProjectAuto: string;
    heroProjectEmpty: string;
    homeCapServiceLabel: string;
    addCap: string;
    editDetail: string;
    groupHeroLabel: string;
    groupIntroLabel: string;
    groupNavLabel: string;
    groupFooterLabel: string;
    groupPagesLabel: string;
    groupWorkLabel: string;
    groupServicesLabel: string;
    groupJournalLabel: string;
    groupAboutLabel: string;
    groupContactLabel: string;
    groupCaseLabel: string;
    groupPreloaderLabel: string;
    heroTitleLinesLabel: string;
    heroSubtitleLabel: string;
    heroLinkAboutLabel: string;
    heroLinkServicesLabel: string;
    contactEmailLabel: string;
    contactPhoneLabel: string;
    contactSocialLabel: string;
    heroImgCatLabel: string;
    heroImgTitleLabel: string;
    heroImgExcerptLabel: string;
    heroImgImageLabel: string;
    introBeforeLabel: string;
    introTextLabel: string;
    wordLinesLabel: string;
    navLinkLabel: string;
    footerWhoLabel: string;
    footerLetChatLabel: string;
    footerSlidesLabel: string;
    footerEmailLabel: string;
    footerPhoneLabel: string;
    footerCopyrightLabel: string;
    footerLegalLabel: string;
    footerPrivacyLabel: string;
    footerSocialLabel: string;
    pageLabelLabel: string;
    pageHeadingLabel: string;
    filterAllLabel: string;
    capLeadLabel: string;
    newsLabel: string;
    aboutBodyLabel: string;
    addButtonLabel: string;
    ctaTitleLabel: string;
    ctaLinkLabel: string;
    loadMoreLabel: string;
    caseBackLabel: string;
    namesLinesLabel: string;
    addProject: string;
    projectPlaceholder: string;
    projectVideosLabel: string;
    categoriesLabel: string;
    addWorkToProject: string;
  };
  work: {
    label: string;
    heading: string;
    filterAll: string;
    empty: string;
    addWork: string;
    loadMore: string;
    upNext: string;
    viewOthers: string;
  };
  projectEditorial: {
    contribution: string;
    role: string;
    winsTitle: string;
    winsKicker: string;
    winsSub: string;
    goal: string;
    problem: string;
    process: string;
    result: string;
  };
  servicesPage: {
    label: string;
    heading: string;
    capLabel: string;
    capLead: string;
    pillars: {
      editing: string;
      motion: string;
      color: string;
      marketing: string;
    };
    ctaTitle: string;
    ctaLink: string;
  };
  aboutPage: {
    label: string;
    heading: string;
    body: string;
    ctaLink: string;
  };
  journalPage: {
    label: string;
    heading: string;
    news: string;
    filterAll: string;
    loadMore: string;
    dateLabel: string;
    coverLabel: string;
    excerptLabel: string;
    bodyLabel: string;
  };
  contactPage: {
    label: string;
    heading: string;
    emailLabel: string;
    phoneLabel: string;
    socialLabel: string;
    ctaTitle: string;
    ctaLink: string;
  };
  notFound: {
    title: string;
    message: string;
    back: string;
  };
  footer: {
    who: string;
    letChat: string;
    slides: string[];
    email: string;
    phone: string;
    copyright: string;
    topAria: string;
    instagram: string;
    behance: string;
    linkedin: string;
    legal: string;
    privacy: string;
    menu: {
      work: string;
      services: string;
      about: string;
      journal: string;
      contact: string;
    };
  };
  preloader: {
    names: string[];
  };
  projectsData: {
    'project-1': ProjectText;
    'project-2': ProjectText;
    'project-3': ProjectText;
  };
  journalArticles: {
    date: string;
    title: string;
    excerpt: string;
  }[];
}
