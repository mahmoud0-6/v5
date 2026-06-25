document.addEventListener('DOMContentLoaded', () => {
  // Media viewer: slideshow
  document.querySelectorAll('.real-media[data-type="folder"]').forEach((media) => {
    const slides = media.querySelectorAll('.real-slide');
    const dots = media.querySelectorAll('.dot');
    const prev = media.querySelector('.real-slide-prev');
    const next = media.querySelector('.real-slide-next');

    const goTo = (idx) => {
      const total = slides.length;
      idx = ((idx % total) + total) % total;
      media.dataset.current = idx;
      slides.forEach((s, i) => s.classList.toggle('active', i === idx));
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    };

    if (prev) prev.addEventListener('click', (e) => { e.stopPropagation(); goTo(parseInt(media.dataset.current) - 1); });
    if (next) next.addEventListener('click', (e) => { e.stopPropagation(); goTo(parseInt(media.dataset.current) + 1); });
    dots.forEach((d, i) => d.addEventListener('click', (e) => { e.stopPropagation(); goTo(i); }));
  });

  // Media viewer: video play/pause
  document.querySelectorAll('.real-media[data-type="video"]').forEach((media) => {
    const video = media.querySelector('video');
    const btn = media.querySelector('.real-video-play');
    if (!video || !btn) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (video.paused) {
        video.play();
        btn.classList.add('playing');
      } else {
        video.pause();
        btn.classList.remove('playing');
      }
    });
    video.addEventListener('pause', () => btn.classList.remove('playing'));
    video.addEventListener('play', () => btn.classList.add('playing'));
  });

  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const heroBg = document.querySelector('.hero-bg');
  const allNavLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const navAnchors = allNavLinks.filter((a) => a.getAttribute('href') && a.getAttribute('href')[0] === '#');
  const existingSections = navAnchors
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const revealTargets = document.querySelectorAll(
    '.services-strip, .expertise-card, .partners-shell, .logiciels-card, .pourquoi-card, .localisation-card, .footer-col, .footer-copy, .section-title'
  );

  revealTargets.forEach((element, index) => {
    element.classList.add('reveal');
    element.style.transitionDelay = `${Math.min(index * 70, 420)}ms`;
  });

  // Nav active state — one source of truth
  function setActiveNav(link) {
    allNavLinks.forEach((l) => l.classList.remove('active'));
    if (link) link.classList.add('active');
  }

  function navFromHash(hash) {
    return allNavLinks.find((a) => a.getAttribute('href') === hash);
  }

  function activateHash(hash) {
    const link = navFromHash(hash);
    if (link) setActiveNav(link);
  }

  // Initialise depuis l'URL
  function initActiveNav() {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    if (page === 'realisations.html') {
      const link = allNavLinks.find((a) => a.getAttribute('href') === 'realisations.html');
      if (link) setActiveNav(link);
      return;
    }
    if (page === 'a-propos.html') {
      const link = allNavLinks.find((a) => a.getAttribute('href') === 'a-propos.html');
      if (link) setActiveNav(link);
      return;
    }
    const hash = window.location.hash || '#accueil';
    activateHash(hash);
  }
  initActiveNav();

  // Click sur un lien ancre → maj immédiate
  navAnchors.forEach((link) => {
    const target = document.querySelector(link.getAttribute('href'));

    link.addEventListener('click', (event) => {
      if (!target) return;
      event.preventDefault();
      setActiveNav(link);
      const h = navbar ? navbar.offsetHeight : 0;
      const targetPosition = target.getBoundingClientRect().top + window.scrollY - h;
      window.scrollTo({
        top: Math.max(targetPosition, 0),
        behavior: 'smooth'
      });
      closeMobileMenu();
    });
  });

  // Scroll → trouver la section visible la plus proche du haut
  function updateActiveOnScroll() {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    if (page !== 'index.html' || !existingSections.length) return;
    const h = navbar ? navbar.offsetHeight : 0;
    const threshold = h + 60;
    let best = null, bestDist = Infinity;
    existingSections.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.bottom < h || r.top > window.innerHeight) return;
      const d = Math.abs(r.top - threshold);
      if (d < bestDist) { best = sec; bestDist = d; }
    });
    if (best) {
      const link = navFromHash('#' + best.id);
      if (link) setActiveNav(link);
    }
  }
  setTimeout(updateActiveOnScroll, 100);

  const updateNavbarState = () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  };

  const closeMobileMenu = () => {
    if (!hamburger || !navLinks) return;
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('open');
  };

  if (hamburger && navLinks) {
    hamburger.setAttribute('aria-expanded', 'false');

    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('click', (event) => {
      if (!navLinks.classList.contains('open')) return;
      if (navLinks.contains(event.target) || hamburger.contains(event.target)) return;
      closeMobileMenu();
    });
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.14,
      rootMargin: '0px 0px -60px 0px'
    }
  );

  revealTargets.forEach((element) => revealObserver.observe(element));

  let ticking = false;

  const updateHeroParallax = () => {
    ticking = false;
    if (!heroBg) return;

    const offset = Math.min(window.scrollY * 0.22, 90);
    heroBg.style.transform = `scale(1.08) translateY(${offset}px)`;
  };

  const onScroll = () => {
    updateNavbarState();
    updateActiveOnScroll();

    if (!ticking) {
      window.requestAnimationFrame(updateHeroParallax);
      ticking = true;
    }
  };

  updateNavbarState();
  updateHeroParallax();

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateNavbarState);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMobileMenu();
  });

  const partnerPrev = document.getElementById('partnerPrev');
  const partnerNext = document.getElementById('partnerNext');
  const partnersMarquee = document.getElementById('partnersMarquee');
  
  if (partnerPrev && partnerNext && partnersMarquee) {
    const scrollAmount = 300;
    
    partnerPrev.addEventListener('click', () => {
      partnersMarquee.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });
    
    partnerNext.addEventListener('click', () => {
      partnersMarquee.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });
  }

  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    const toggleBackToTop = () => {
      backToTop.classList.toggle('visible', window.scrollY > 500);
    };
    toggleBackToTop();
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const langSelector = document.getElementById('langSelector');

  const translations = {
    fr: {
      'nav.accueil': 'Accueil',
      'nav.apropos': 'À propos',
      'nav.services': 'Nos services',
      'nav.equipements': 'Équipements',
      'nav.logiciels': 'Logiciels',
      'nav.realisations': 'Réalisations',
      'nav.contact': 'Contact',
      'nav.cta': 'Nous contacter',
      'hero.location': 'Atlaris · Dakhla, Maroc',
      'hero.title': 'Spécialistes en Réparation<br>et Maintenance des<br><span>Équipements Maritimes</span>',
      'hero.subtitle': 'Nous assurons la réparation, la maintenance et l\'installation d\'équipements maritimes de haute performance pour une navigation sûre et fiable.',
      'hero.stat1': 'Années d\'expérience',
      'hero.stat2': 'Marques partenaires',
      'hero.stat3': 'Navires entretenus',
      'hero.btn-services': 'Nos services',
      'hero.btn-contact': 'Nous contacter',
      'hero.scroll': 'Défiler',
      'services.reparation.title': 'Réparation',
      'services.reparation.desc': 'Radar, Sonar, Sonde, Radio et plus encore',
      'services.maintenance.title': 'Maintenance',
      'services.maintenance.desc': 'Préventive et corrective toutes marques',
      'services.installation.title': 'Installation',
      'services.installation.desc': 'Équipements et logiciels maritimes',
      'services.support.title': 'Support technique',
      'services.support.desc': 'Assistance rapide et professionnelle',
      'apropos.eyebrow': 'À propos de Atlaris',
      'apropos.title': 'Leader en électronique maritime à Dakhla',
      'apropos.desc1': 'Atlaris est une entreprise spécialisée dans les équipements électroniques maritimes, basée à Dakhla — une ville stratégique au cœur de l\'Atlantique marocain.',
      'apropos.desc2': 'Forts de plus de 15 ans d\'expérience, nos techniciens certifiés interviennent sur tout type de navire : chalutiers, bateaux de pêche, vedettes, cargos et yachts. Nous garantissons des équipements fiables pour une navigation sécurisée.',
      'apropos.feat1.title': 'Techniciens certifiés',
      'apropos.feat1.desc': 'Formation continue et agréments fabricants',
      'apropos.feat2.title': 'Intervention rapide',
      'apropos.feat2.desc': 'Disponibilité 6j/7 à Dakhla et ses environs',
      'apropos.feat3.title': 'Pièces d\'origine',
      'apropos.feat3.desc': 'Stock de pièces certifiées toutes marques',
      'apropos.vstat1': 'Ans d\'expérience',
      'apropos.vstat2': 'Navires entretenus',
      'apropos.vstat3': 'Marques agréées',
      'apropos.vstat4': 'Satisfaction client',

      'apropos.page.eyebrow': 'À propos',
      'apropos.page.title': 'Leader en électronique maritime à Dakhla',
      'apropos.page.subtitle': 'Découvrez notre équipe, nos valeurs et notre engagement à vos côtés.',
      'expertise.eyebrow': 'Équipements',
      'expertise.title': 'Nos Domaines d\'Expertise',
      'expertise.card1.tag': 'Navigation',
      'expertise.card1.title': 'Radar Maritime',
      'expertise.card1.desc': 'Réparation et maintenance des radars toutes marques (Furuno, JRC, Simrad, etc.)',
      'expertise.card2.tag': 'Détection',
      'expertise.card2.title': 'Sonar & Sonde',
      'expertise.card2.desc': 'Maintenance des sonars et sounders pour une détection optimale des fonds marins',
      'expertise.card3.tag': 'Acoustique',
      'expertise.card3.title': 'Sonde Multifaisceaux',
      'expertise.card3.desc': 'Calibration, réparation et entretien des sondes multifaisceaux haute précision',
      'expertise.card4.tag': 'Communication',
      'expertise.card4.title': 'Radio VHF / MF / HF',
      'expertise.card4.desc': 'Réparation et programmation des radios marines de communication professionnelles',
      'expertise.learn': 'En savoir plus →',
      'partners.eyebrow': 'Partenaires officiels',
      'partners.title': 'Nos Partenaires & Marques',
      'partners.intro': 'Nous travaillons avec des marques reconnues du secteur maritime pour garantir des installations fiables, des mises à jour durables et un support technique professionnel.',
      'logiciels.title': 'Logiciels & Solutions',
      'logiciels.item1': 'Installation et configuration de TimeZero',
      'logiciels.item2': 'Mises à jour et support logiciel',
      'logiciels.item3': 'Intégration et formation à l\'utilisation',
      'pourquoi.title': 'Pourquoi choisir Atlaris ?',
      'pourquoi.item1': 'Techniciens qualifiés et expérimentés',
      'pourquoi.item2': 'Interventions rapides à Dakhla et ses environs',
      'pourquoi.item3': 'Service fiable et pièces d\'origine',
      'pourquoi.item4': 'Satisfaction client garantie',
      'loc.title': 'Localisation',
      'loc.btn': 'Voir sur la carte',
      'loc.overlay': 'Ouvrir la localisation exacte',
      'realisations.eyebrow': 'Portfolio',
      'realisations.title': 'Nos Réalisations',
      'realisations.card1.tag': 'Radar',
      'realisations.card1.title': 'Installation Furuno FAR-1518',
      'realisations.card1.desc': 'Installation complète d\'un radar de navigation Furuno 96nm sur chalutier hauturier. Câblage, configuration et formation de l\'équipage.',
      'realisations.card1.meta1': '🚢 Chalutier 24m',
      'realisations.card2.tag': 'Sonar',
      'realisations.card2.title': 'Maintenance Sonar Simrad',
      'realisations.card2.desc': 'Révision complète et calibration d\'un sonar de pêche Simrad SX90 sur navire de recherche.',
      'realisations.card2.meta1': '🚢 Navire de recherche',
      'realisations.card3.tag': 'Communication',
      'realisations.card3.title': 'Réseau VHF Multi-stations',
      'realisations.card3.desc': 'Déploiement d\'un réseau de communication VHF ICOM sur flotte de 8 bateaux de pêche côtière.',
      'realisations.card3.meta1': '🚢 Flotte 8 bateaux',
      'realisations.card4.tag': 'Navigation',
      'realisations.card4.title': 'Intégration Starlink Maritime',
      'realisations.card4.desc': 'Installation et configuration Starlink Maritime haute performance pour connectivité satellitaire en mer.',
      'realisations.card4.meta1': '🚢 Yacht 18m',
      'realisations.see_all': 'Voir toutes nos réalisations →',
      'realpage.eyebrow': 'Portfolio',
      'realpage.title': 'Toutes nos Réalisations',
      'realpage.subtitle': 'Découvrez l\'ensemble des projets menés par notre équipe à Dakhla et sa région.',
      'realpage.card1.tag': 'Radar',
      'realpage.card1.title': 'Installation Furuno FAR-1518',
      'realpage.card1.desc': 'Installation complète d\'un radar de navigation Furuno 96nm sur chalutier hauturier. Câblage, configuration et formation de l\'équipage.',
      'realpage.card1.meta1': '🚢 Chalutier 24m',
      'realpage.card2.tag': 'Sonar',
      'realpage.card2.title': 'Maintenance Sonar Simrad',
      'realpage.card2.desc': 'Révision complète et calibration d\'un sonar de pêche Simrad SX90 sur navire de recherche.',
      'realpage.card2.meta1': '🚢 Navire de recherche',
      'realpage.card3.tag': 'Communication',
      'realpage.card3.title': 'Réseau VHF Multi-stations',
      'realpage.card3.desc': 'Déploiement d\'un réseau de communication VHF ICOM sur flotte de 8 bateaux de pêche côtière.',
      'realpage.card3.meta1': '🚢 Flotte 8 bateaux',
      'realpage.card4.tag': 'Navigation',
      'realpage.card4.title': 'Intégration Starlink Maritime',
      'realpage.card4.desc': 'Installation et configuration Starlink Maritime haute performance pour connectivité satellitaire en mer.',
      'realpage.card4.meta1': '🚢 Yacht 18m',
      'realpage.card5.tag': 'GPS',
      'realpage.card5.title': 'Installation GPS/Plotter Furuno GP-1870F',
      'realpage.card5.desc': 'Montage, câblage et configuration d\'un GPS/plotter Furuno GP-1870F avec transducteur sur chalutier hauturier.',
      'realpage.card5.meta1': '🚢 Chalutier 22m',
      'realpage.card6.tag': 'Détection',
      'realpage.card6.title': 'Calibration Sonde Airmar SM111',
      'realpage.card6.desc': 'Calibration complète d\'une sonde Airmar SM111 pour une précision bathymétrique optimale sur vedette rapide.',
      'realpage.card6.meta1': '🚢 Vedette 12m',
      'realpage.card7.tag': 'Communication',
      'realpage.card7.title': 'Installation AIS Transpondeur',
      'realpage.card7.desc': 'Installation et configuration d\'un transpondeur AIS classe A avec antenne dédiée sur cargo de 80m.',
      'realpage.card7.meta1': '🚢 Cargo 80m',
      'realpage.card8.tag': 'Navigation',
      'realpage.card8.title': 'Maintenance Gyrocompas',
      'realpage.card8.desc': 'Révision complète et recalibration du gyrocompas d\'un chalutier de 28m pour garantir une navigation fiable.',
      'realpage.card8.meta1': '🚢 Chalutier 28m',
      'realpage.card9.tag': 'Automatisme',
      'realpage.card9.title': 'Installation Pilote Automatique',
      'realpage.card9.desc': 'Intégration d\'un pilote automatique Simrad AP44 avec pompe hydraulique sur yacht de plaisance 15m.',
      'realpage.card9.meta1': '🚢 Yacht 15m',
      'realpage.card10.tag': 'Détection',
      'realpage.card10.title': 'Réparation Échosondeur Furuno',
      'realpage.card10.desc': 'Diagnostic et réparation d\'un échosondeur Furuno FCV-628 avec remplacement du transducteur défectueux.',
      'realpage.card10.meta1': '🚢 Bateau pêche 18m',
      'realpage.card11.tag': 'Réseau',
      'realpage.card11.title': 'Intégration Système NMEA 2000',
      'realpage.card11.desc': 'Déploiement d\'un backbone NMEA 2000 complet reliant radar, GPS, sonde et pilote automatique.',
      'realpage.card11.meta1': '🚢 Chalutier 30m',
      'realpage.card12.tag': 'Satellite',
      'realpage.card12.title': 'Mise à niveau Starlink Gen3',
      'realpage.card12.desc': 'Remplacement et mise à niveau du système Starlink Gen2 vers Gen3 avec optimisation de l\'antenne et du routeur.',
      'realpage.card12.meta1': '🚢 Navire cargo',
      'contact.eyebrow': 'Contactez-nous',
      'contact.title': 'Parlons de votre projet',
      'contact.info_title': 'Nous sommes à votre écoute',
      'contact.info_desc': 'Que ce soit pour une urgence technique ou un projet d\'équipement, notre équipe vous répond rapidement et vous accompagne avec professionnalisme.',
      'contact.phone_label': 'Téléphone',
      'contact.email_label': 'Email',
      'contact.address_label': 'Adresse',
      'contact.hours_label': 'Horaires d\'ouverture',
      'contact.hours_weekdays': 'Lundi – Vendredi',
      'contact.hours_saturday': 'Samedi',
      'contact.hours_sunday': 'Dimanche',
      'contact.hours_closed': 'Fermé',
      'contact.form_name_label': 'Nom complet',
      'contact.form_phone_label': 'Téléphone',
      'contact.form_email_label': 'Email',
      'contact.form_service_label': 'Type de service',
      'contact.form_message_label': 'Message',
      'contact.form_name_placeholder': 'Votre nom',
      'contact.form_phone_placeholder': '+212 6XX XXX XXX',
      'contact.form_email_placeholder': 'votre@email.com',
      'contact.form_service_placeholder': 'Sélectionner un service…',
      'contact.form_message_placeholder': 'Décrivez votre besoin…',
      'contact.form_service_option1': 'Réparation',
      'contact.form_service_option2': 'Maintenance préventive',
      'contact.form_service_option3': 'Installation d\'équipement',
      'contact.form_service_option4': 'Support technique',
      'contact.form_service_option5': 'Autre',
      'contact.submit': 'Envoyer le message',
      'contact.success': 'Message envoyé ! Nous vous répondrons sous 24h.',
      'footer.copyright': '© 2026 Atlaris. Tous droits réservés.'
    },
    en: {
      'nav.accueil': 'Home',
      'nav.apropos': 'About',
      'nav.services': 'Our Services',
      'nav.equipements': 'Equipment',
      'nav.logiciels': 'Software',
      'nav.realisations': 'Projects',
      'nav.contact': 'Contact',
      'nav.cta': 'Contact Us',
      'hero.location': 'Atlaris · Dakhla, Morocco',
      'hero.title': 'Specialists in Marine Equipment<br>Repair and Maintenance',
      'hero.subtitle': 'We provide repair, maintenance, and installation of high-performance marine equipment for safe and reliable navigation.',
      'hero.stat1': 'Years of experience',
      'hero.stat2': 'Partner brands',
      'hero.stat3': 'Vessels maintained',
      'hero.btn-services': 'Our Services',
      'hero.btn-contact': 'Contact Us',
      'hero.scroll': 'Scroll',
      'services.reparation.title': 'Repair',
      'services.reparation.desc': 'Radar, Sonar, Sounder, Radio and more',
      'services.maintenance.title': 'Maintenance',
      'services.maintenance.desc': 'Preventive and corrective for all brands',
      'services.installation.title': 'Installation',
      'services.installation.desc': 'Marine equipment and software',
      'services.support.title': 'Technical Support',
      'services.support.desc': 'Fast and professional assistance',
      'apropos.eyebrow': 'About Atlaris',
      'apropos.title': 'Leader in Marine Electronics in Dakhla',
      'apropos.desc1': 'Atlaris is a company specialized in marine electronic equipment, based in Dakhla — a strategic city on the Moroccan Atlantic coast.',
      'apropos.desc2': 'With over 15 years of experience, our certified technicians work on all types of vessels: trawlers, fishing boats, speedboats, cargo ships, and yachts. We guarantee reliable equipment for safe navigation.',
      'apropos.feat1.title': 'Certified Technicians',
      'apropos.feat1.desc': 'Continuous training and manufacturer approvals',
      'apropos.feat2.title': 'Fast Response',
      'apropos.feat2.desc': 'Available 6 days a week in Dakhla and surrounding areas',
      'apropos.feat3.title': 'Original Parts',
      'apropos.feat3.desc': 'Stock of certified parts for all brands',
      'apropos.vstat1': 'Years of experience',
      'apropos.vstat2': 'Vessels maintained',
      'apropos.vstat3': 'Approved brands',
      'apropos.vstat4': 'Client satisfaction',

      'apropos.page.eyebrow': 'About us',
      'apropos.page.title': 'Leader in Maritime Electronics in Dakhla',
      'apropos.page.subtitle': 'Discover our team, our values, and our commitment to you.',
      'expertise.eyebrow': 'Equipment',
      'expertise.title': 'Our Areas of Expertise',
      'expertise.card1.tag': 'Navigation',
      'expertise.card1.title': 'Marine Radar',
      'expertise.card1.desc': 'Repair and maintenance of all brand radars (Furuno, JRC, Simrad, etc.)',
      'expertise.card2.tag': 'Detection',
      'expertise.card2.title': 'Sonar & Sounder',
      'expertise.card2.desc': 'Sonar and sounder maintenance for optimal seabed detection',
      'expertise.card3.tag': 'Acoustics',
      'expertise.card3.title': 'Multibeam Sounder',
      'expertise.card3.desc': 'Calibration, repair, and maintenance of high-precision multibeam sounders',
      'expertise.card4.tag': 'Communication',
      'expertise.card4.title': 'VHF / MF / HF Radio',
      'expertise.card4.desc': 'Repair and programming of professional marine communication radios',
      'expertise.learn': 'Learn more →',
      'partners.eyebrow': 'Official Partners',
      'partners.title': 'Our Partners & Brands',
      'partners.intro': 'We work with recognized brands in the maritime sector to guarantee reliable installations, sustainable updates, and professional technical support.',
      'logiciels.title': 'Software & Solutions',
      'logiciels.item1': 'TimeZero installation and configuration',
      'logiciels.item2': 'Software updates and support',
      'logiciels.item3': 'Integration and training',
      'pourquoi.title': 'Why choose Atlaris?',
      'pourquoi.item1': 'Qualified and experienced technicians',
      'pourquoi.item2': 'Fast service in Dakhla and surrounding areas',
      'pourquoi.item3': 'Reliable service and original parts',
      'pourquoi.item4': 'Guaranteed customer satisfaction',
      'loc.title': 'Location',
      'loc.btn': 'View on map',
      'loc.overlay': 'Open exact location',
      'realisations.eyebrow': 'Portfolio',
      'realisations.title': 'Our Projects',
      'realisations.card1.tag': 'Radar',
      'realisations.card1.title': 'Furuno FAR-1518 Installation',
      'realisations.card1.desc': 'Complete installation of a Furuno 96nm navigation radar on an offshore trawler. Wiring, configuration, and crew training.',
      'realisations.card1.meta1': '🚢 24m Trawler',
      'realisations.card2.tag': 'Sonar',
      'realisations.card2.title': 'Simrad Sonar Maintenance',
      'realisations.card2.desc': 'Full overhaul and calibration of a Simrad SX90 fishing sonar on a research vessel.',
      'realisations.card2.meta1': '🚢 Research vessel',
      'realisations.card3.tag': 'Communication',
      'realisations.card3.title': 'Multi-station VHF Network',
      'realisations.card3.desc': 'Deployment of an ICOM VHF communication network across a fleet of 8 coastal fishing boats.',
      'realisations.card3.meta1': '🚢 Fleet of 8 boats',
      'realisations.card4.tag': 'Navigation',
      'realisations.card4.title': 'Starlink Maritime Integration',
      'realisations.card4.desc': 'Installation and configuration of high-performance Starlink Maritime for satellite connectivity at sea.',
      'realisations.card4.meta1': '🚢 18m Yacht',
      'realisations.see_all': 'See all our projects →',
      'realpage.eyebrow': 'Portfolio',
      'realpage.title': 'All Our Projects',
      'realpage.subtitle': 'Discover all the projects carried out by our team in Dakhla and its region.',
      'realpage.card1.tag': 'Radar',
      'realpage.card1.title': 'Furuno FAR-1518 Installation',
      'realpage.card1.desc': 'Complete installation of a Furuno 96nm navigation radar on an offshore trawler. Wiring, configuration and crew training.',
      'realpage.card1.meta1': '🚢 24m Trawler',
      'realpage.card2.tag': 'Sonar',
      'realpage.card2.title': 'Simrad Sonar Maintenance',
      'realpage.card2.desc': 'Full overhaul and calibration of a Simrad SX90 fishing sonar on a research vessel.',
      'realpage.card2.meta1': '🚢 Research Vessel',
      'realpage.card3.tag': 'Communication',
      'realpage.card3.title': 'Multi-station VHF Network',
      'realpage.card3.desc': 'Deployment of an ICOM VHF communication network on a fleet of 8 coastal fishing boats.',
      'realpage.card3.meta1': '🚢 Fleet of 8 Boats',
      'realpage.card4.tag': 'Navigation',
      'realpage.card4.title': 'Starlink Maritime Integration',
      'realpage.card4.desc': 'Installation and configuration of high-performance Starlink Maritime for satellite connectivity at sea.',
      'realpage.card4.meta1': '🚢 18m Yacht',
      'realpage.card5.tag': 'GPS',
      'realpage.card5.title': 'Furuno GP-1870F GPS/Plotter Installation',
      'realpage.card5.desc': 'Mounting, wiring and configuration of a Furuno GP-1870F GPS/plotter with transducer on an offshore trawler.',
      'realpage.card5.meta1': '🚢 22m Trawler',
      'realpage.card6.tag': 'Detection',
      'realpage.card6.title': 'Airmar SM111 Transducer Calibration',
      'realpage.card6.desc': 'Complete calibration of an Airmar SM111 transducer for optimal bathymetric accuracy on a fast patrol boat.',
      'realpage.card6.meta1': '🚢 12m Patrol Boat',
      'realpage.card7.tag': 'Communication',
      'realpage.card7.title': 'AIS Transponder Installation',
      'realpage.card7.desc': 'Installation and configuration of a Class A AIS transponder with dedicated antenna on an 80m cargo vessel.',
      'realpage.card7.meta1': '🚢 80m Cargo',
      'realpage.card8.tag': 'Navigation',
      'realpage.card8.title': 'Gyrocompass Maintenance',
      'realpage.card8.desc': 'Complete overhaul and recalibration of the gyrocompass on a 28m trawler for reliable navigation.',
      'realpage.card8.meta1': '🚢 28m Trawler',
      'realpage.card9.tag': 'Autopilot',
      'realpage.card9.title': 'Autopilot Installation',
      'realpage.card9.desc': 'Integration of a Simrad AP44 autopilot with hydraulic pump on a 15m pleasure yacht.',
      'realpage.card9.meta1': '🚢 15m Yacht',
      'realpage.card10.tag': 'Detection',
      'realpage.card10.title': 'Furuno Echo Sounder Repair',
      'realpage.card10.desc': 'Diagnosis and repair of a Furuno FCV-628 echo sounder with replacement of the defective transducer.',
      'realpage.card10.meta1': '🚢 18m Fishing Boat',
      'realpage.card11.tag': 'Network',
      'realpage.card11.title': 'NMEA 2000 System Integration',
      'realpage.card11.desc': 'Deployment of a complete NMEA 2000 backbone connecting radar, GPS, sounder and autopilot.',
      'realpage.card11.meta1': '🚢 30m Trawler',
      'realpage.card12.tag': 'Satellite',
      'realpage.card12.title': 'Starlink Gen3 Upgrade',
      'realpage.card12.desc': 'Replacement and upgrade from Starlink Gen2 to Gen3 with antenna and router optimization.',
      'realpage.card12.meta1': '🚢 Cargo Vessel',
      'contact.eyebrow': 'Contact Us',
      'contact.title': "Let's Talk About Your Project",
      'contact.info_title': "We're Here to Help",
      'contact.info_desc': "Whether it's a technical emergency or an equipment project, our team will respond quickly and support you professionally.",
      'contact.phone_label': 'Phone',
      'contact.email_label': 'Email',
      'contact.address_label': 'Address',
      'contact.hours_label': 'Opening Hours',
      'contact.hours_weekdays': 'Monday – Friday',
      'contact.hours_saturday': 'Saturday',
      'contact.hours_sunday': 'Sunday',
      'contact.hours_closed': 'Closed',
      'contact.form_name_label': 'Full Name',
      'contact.form_phone_label': 'Phone',
      'contact.form_email_label': 'Email',
      'contact.form_service_label': 'Service Type',
      'contact.form_message_label': 'Message',
      'contact.form_name_placeholder': 'Your name',
      'contact.form_phone_placeholder': '+212 6XX XXX XXX',
      'contact.form_email_placeholder': 'your@email.com',
      'contact.form_service_placeholder': 'Select a service…',
      'contact.form_message_placeholder': 'Describe your needs…',
      'contact.form_service_option1': 'Repair',
      'contact.form_service_option2': 'Preventive Maintenance',
      'contact.form_service_option3': 'Equipment Installation',
      'contact.form_service_option4': 'Technical Support',
      'contact.form_service_option5': 'Other',
      'contact.submit': 'Send Message',
      'contact.success': "Message sent! We'll respond within 24h.",
      'footer.copyright': '© 2026 Atlaris. All rights reserved.'
    },
    es: {
      'nav.accueil': 'Inicio',
      'nav.apropos': 'Acerca de',
      'nav.services': 'Servicios',
      'nav.equipements': 'Equipos',
      'nav.logiciels': 'Software',
      'nav.realisations': 'Proyectos',
      'nav.contact': 'Contacto',
      'nav.cta': 'Contáctenos',
      'hero.location': 'Atlaris · Dakhla, Marruecos',
      'hero.title': 'Especialistas en Reparación y<br>Mantenimiento de Equipos Marítimos',
      'hero.subtitle': 'Brindamos reparación, mantenimiento e instalación de equipos marítimos de alto rendimiento para una navegación segura y confiable.',
      'hero.stat1': 'Años de experiencia',
      'hero.stat2': 'Marcas asociadas',
      'hero.stat3': 'Embarcaciones mantenidas',
      'hero.btn-services': 'Nuestros Servicios',
      'hero.btn-contact': 'Contáctenos',
      'hero.scroll': 'Desplazar',
      'services.reparation.title': 'Reparación',
      'services.reparation.desc': 'Radar, Sonar, Sonda, Radio y más',
      'services.maintenance.title': 'Mantenimiento',
      'services.maintenance.desc': 'Preventivo y correctivo todas las marcas',
      'services.installation.title': 'Instalación',
      'services.installation.desc': 'Equipos y software marítimo',
      'services.support.title': 'Soporte Técnico',
      'services.support.desc': 'Asistencia rápida y profesional',
      'apropos.eyebrow': 'Acerca de Atlaris',
      'apropos.title': 'Líder en Electrónica Marítima en Dakhla',
      'apropos.desc1': 'Atlaris es una empresa especializada en equipos electrónicos marítimos, con sede en Dajla — una ciudad estratégica en el Atlántico marroquí.',
      'apropos.desc2': 'Con más de 15 años de experiencia, nuestros técnicos certificados trabajan en todo tipo de embarcaciones: arrastreros, barcos pesqueros, lanchas, buques de carga y yates. Garantizamos equipos confiables para una navegación segura.',
      'apropos.feat1.title': 'Técnicos Certificados',
      'apropos.feat1.desc': 'Formación continua y homologaciones de fabricantes',
      'apropos.feat2.title': 'Respuesta Rápida',
      'apropos.feat2.desc': 'Disponibles 6 días a la semana en Dakhla y alrededores',
      'apropos.feat3.title': 'Piezas Originales',
      'apropos.feat3.desc': 'Stock de piezas certificadas para todas las marcas',
      'apropos.vstat1': 'Años de experiencia',
      'apropos.vstat2': 'Embarcaciones mantenidas',
      'apropos.vstat3': 'Marcas aprobadas',
      'apropos.vstat4': 'Satisfacción del cliente',

      'apropos.page.eyebrow': 'Acerca de',
      'apropos.page.title': 'Líder en Electrónica Marítima en Dajla',
      'apropos.page.subtitle': 'Descubra nuestro equipo, nuestros valores y nuestro compromiso con usted.',
      'expertise.eyebrow': 'Equipos',
      'expertise.title': 'Nuestras Áreas de Especialización',
      'expertise.card1.tag': 'Navegación',
      'expertise.card1.title': 'Radar Marítimo',
      'expertise.card1.desc': 'Reparación y mantenimiento de radares de todas las marcas (Furuno, JRC, Simrad, etc.)',
      'expertise.card2.tag': 'Detección',
      'expertise.card2.title': 'Sonar y Sonda',
      'expertise.card2.desc': 'Mantenimiento de sonares y sondas para una detección óptima del fondo marino',
      'expertise.card3.tag': 'Acústica',
      'expertise.card3.title': 'Sonda Multihaz',
      'expertise.card3.desc': 'Calibración, reparación y mantenimiento de sondas multihaz de alta precisión',
      'expertise.card4.tag': 'Comunicación',
      'expertise.card4.title': 'Radio VHF / MF / HF',
      'expertise.card4.desc': 'Reparación y programación de radios marinas de comunicación profesional',
      'expertise.learn': 'Más información →',
      'partners.eyebrow': 'Socios Oficiales',
      'partners.title': 'Nuestros Socios y Marcas',
      'partners.intro': 'Trabajamos con marcas reconocidas del sector marítimo para garantizar instalaciones confiables, actualizaciones duraderas y soporte técnico profesional.',
      'logiciels.title': 'Software y Soluciones',
      'logiciels.item1': 'Instalación y configuración de TimeZero',
      'logiciels.item2': 'Actualizaciones y soporte de software',
      'logiciels.item3': 'Integración y capacitación',
      'pourquoi.title': '¿Por qué elegir Atlaris?',
      'pourquoi.item1': 'Técnicos calificados y experimentados',
      'pourquoi.item2': 'Servicio rápido en Dajla y alrededores',
      'pourquoi.item3': 'Servicio confiable y piezas originales',
      'pourquoi.item4': 'Satisfacción del cliente garantizada',
      'loc.title': 'Ubicación',
      'loc.btn': 'Ver en el mapa',
      'loc.overlay': 'Abrir ubicación exacta',
      'realisations.eyebrow': 'Portafolio',
      'realisations.title': 'Nuestros Proyectos',
      'realisations.card1.tag': 'Radar',
      'realisations.card1.title': 'Instalación Furuno FAR-1518',
      'realisations.card1.desc': 'Instalación completa de un radar de navegación Furuno 96nm en un arrastrero de altura. Cableado, configuración y capacitación de la tripulación.',
      'realisations.card1.meta1': '🚢 Arrastrero 24m',
      'realisations.card2.tag': 'Sonar',
      'realisations.card2.title': 'Mantenimiento Sonar Simrad',
      'realisations.card2.desc': 'Revisión completa y calibración de un sonar de pesca Simrad SX90 en un buque de investigación.',
      'realisations.card2.meta1': '🚢 Buque de investigación',
      'realisations.card3.tag': 'Comunicación',
      'realisations.card3.title': 'Red VHF Multi-estaciones',
      'realisations.card3.desc': 'Despliegue de una red de comunicación VHF ICOM en una flota de 8 barcos de pesca costera.',
      'realisations.card3.meta1': '🚢 Flota de 8 barcos',
      'realisations.card4.tag': 'Navegación',
      'realisations.card4.title': 'Integración Starlink Marítimo',
      'realisations.card4.desc': 'Instalación y configuración de Starlink Marítimo de alto rendimiento para conectividad satelital en el mar.',
      'realisations.card4.meta1': '🚢 Yate 18m',
      'realisations.see_all': 'Ver todos nuestros proyectos →',
      'realpage.eyebrow': 'Portafolio',
      'realpage.title': 'Todos Nuestros Proyectos',
      'realpage.subtitle': 'Descubra todos los proyectos realizados por nuestro equipo en Dajla y su región.',
      'realpage.card1.tag': 'Radar',
      'realpage.card1.title': 'Instalación Furuno FAR-1518',
      'realpage.card1.desc': 'Instalación completa de un radar de navegación Furuno 96nm en un arrastrero de altura. Cableado, configuración y formación de la tripulación.',
      'realpage.card1.meta1': '🚢 Arrastrero 24m',
      'realpage.card2.tag': 'Sonda',
      'realpage.card2.title': 'Mantenimiento Sonar Simrad',
      'realpage.card2.desc': 'Revisión completa y calibración de un sonar de pesca Simrad SX90 en un buque de investigación.',
      'realpage.card2.meta1': '🚢 Buque Investigación',
      'realpage.card3.tag': 'Comunicación',
      'realpage.card3.title': 'Red VHF Multi-estaciones',
      'realpage.card3.desc': 'Despliegue de una red de comunicación VHF ICOM en una flota de 8 embarcaciones de pesca costera.',
      'realpage.card3.meta1': '🚢 Flota 8 Barcos',
      'realpage.card4.tag': 'Navegación',
      'realpage.card4.title': 'Integración Starlink Marítimo',
      'realpage.card4.desc': 'Instalación y configuración de Starlink Marítimo de alto rendimiento para conectividad satelital en el mar.',
      'realpage.card4.meta1': '🚢 Yate 18m',
      'realpage.card5.tag': 'GPS',
      'realpage.card5.title': 'Instalación GPS/Plotter Furuno GP-1870F',
      'realpage.card5.desc': 'Montaje, cableado y configuración de un GPS/plotter Furuno GP-1870F con transductor en un arrastrero de altura.',
      'realpage.card5.meta1': '🚢 Arrastrero 22m',
      'realpage.card6.tag': 'Detección',
      'realpage.card6.title': 'Calibración Transductor Airmar SM111',
      'realpage.card6.desc': 'Calibración completa de un transductor Airmar SM111 para precisión batimétrica óptima en lancha rápida.',
      'realpage.card6.meta1': '🚢 Lancha 12m',
      'realpage.card7.tag': 'Comunicación',
      'realpage.card7.title': 'Instalación Transpondedor AIS',
      'realpage.card7.desc': 'Instalación y configuración de un transpondedor AIS Clase A con antena dedicada en un buque de carga de 80m.',
      'realpage.card7.meta1': '🚢 Buque Carga 80m',
      'realpage.card8.tag': 'Navegación',
      'realpage.card8.title': 'Mantenimiento Girocompás',
      'realpage.card8.desc': 'Revisión completa y recalibración del girocompás de un arrastrero de 28m para navegación fiable.',
      'realpage.card8.meta1': '🚢 Arrastrero 28m',
      'realpage.card9.tag': 'Automático',
      'realpage.card9.title': 'Instalación Piloto Automático',
      'realpage.card9.desc': 'Integración de un piloto automático Simrad AP44 con bomba hidráulica en un yate de recreo de 15m.',
      'realpage.card9.meta1': '🚢 Yate 15m',
      'realpage.card10.tag': 'Detección',
      'realpage.card10.title': 'Reparación Ecosonda Furuno',
      'realpage.card10.desc': 'Diagnóstico y reparación de una ecosonda Furuno FCV-628 con reemplazo del transductor defectuoso.',
      'realpage.card10.meta1': '🚢 Barco Pesca 18m',
      'realpage.card11.tag': 'Red',
      'realpage.card11.title': 'Integración Sistema NMEA 2000',
      'realpage.card11.desc': 'Despliegue de una red NMEA 2000 completa conectando radar, GPS, sonda y piloto automático.',
      'realpage.card11.meta1': '🚢 Arrastrero 30m',
      'realpage.card12.tag': 'Satélite',
      'realpage.card12.title': 'Actualización Starlink Gen3',
      'realpage.card12.desc': 'Reemplazo y actualización de Starlink Gen2 a Gen3 con optimización de antena y enrutador.',
      'realpage.card12.meta1': '🚢 Buque Carga',
      'contact.eyebrow': 'Contáctenos',
      'contact.title': 'Hablemos de su Proyecto',
      'contact.info_title': 'Estamos para Escucharlo',
      'contact.info_desc': 'Ya sea por una emergencia técnica o un proyecto de equipamiento, nuestro equipo le responderá rápidamente y lo apoyará con profesionalismo.',
      'contact.phone_label': 'Teléfono',
      'contact.email_label': 'Correo electrónico',
      'contact.address_label': 'Dirección',
      'contact.hours_label': 'Horario de Atención',
      'contact.hours_weekdays': 'Lunes – Viernes',
      'contact.hours_saturday': 'Sábado',
      'contact.hours_sunday': 'Domingo',
      'contact.hours_closed': 'Cerrado',
      'contact.form_name_label': 'Nombre Completo',
      'contact.form_phone_label': 'Teléfono',
      'contact.form_email_label': 'Correo electrónico',
      'contact.form_service_label': 'Tipo de Servicio',
      'contact.form_message_label': 'Mensaje',
      'contact.form_name_placeholder': 'Su nombre',
      'contact.form_phone_placeholder': '+212 6XX XXX XXX',
      'contact.form_email_placeholder': 'su@correo.com',
      'contact.form_service_placeholder': 'Seleccione un servicio…',
      'contact.form_message_placeholder': 'Describa su necesidad…',
      'contact.form_service_option1': 'Reparación',
      'contact.form_service_option2': 'Mantenimiento Preventivo',
      'contact.form_service_option3': 'Instalación de Equipos',
      'contact.form_service_option4': 'Soporte Técnico',
      'contact.form_service_option5': 'Otro',
      'contact.submit': 'Enviar Mensaje',
      'contact.success': '¡Mensaje enviado! Le responderemos en 24h.',
      'footer.copyright': '© 2026 Atlaris. Todos los derechos reservados.'
    }
  };

  const flags = {
    fr: { src: './la-france.png', alt: 'FR' },
    en: { src: './royaume-uni.png', alt: 'EN' },
    es: { src: './espagne.png', alt: 'ES' }
  };

  function switchLanguage(lang) {
    const t = translations[lang];
    if (!t) return;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (!t[key]) return;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.setAttribute('placeholder', t[key]);
      } else if (el.tagName === 'OPTION') {
        el.textContent = t[key];
      } else {
        el.innerHTML = t[key];
      }
    });
    if (langSelector) {
      const flagImg = langSelector.querySelector('.lang-current .lang-flag');
      if (flagImg && flags[lang]) {
        flagImg.src = flags[lang].src;
        flagImg.alt = flags[lang].alt;
      }
    }
    document.documentElement.lang = lang === 'fr' ? 'fr' : lang === 'en' ? 'en' : 'es';
  }

  function saveLanguage(lang) {
    try { localStorage.setItem('atlaris-lang', lang); } catch (e) {}
  }

  function loadLanguage() {
    try { return localStorage.getItem('atlaris-lang'); } catch (e) { return null; }
  }

  if (langSelector) {
    const currentBtn = langSelector.querySelector('.lang-current');
    currentBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      langSelector.classList.toggle('open');
    });
    document.addEventListener('click', () => {
      langSelector.classList.remove('open');
    });
    langSelector.querySelectorAll('.lang-option').forEach((opt) => {
      opt.addEventListener('click', () => {
        const lang = opt.getAttribute('data-lang');
        switchLanguage(lang);
        saveLanguage(lang);
        langSelector.classList.remove('open');
      });
    });
  }

  const savedLang = loadLanguage();
  if (savedLang && translations[savedLang]) {
    switchLanguage(savedLang);
  }

  // ===== MEDIA MODAL =====
  const modal = document.getElementById('realModal');
  const modalContent = document.getElementById('realModalContent');
  const modalClose = document.getElementById('realModalClose');
  let modalMedia = null;
  let modalSlides = [];
  let modalIndex = 0;

  if (modal && modalContent && modalClose) {
    function openModal(btn) {
      const mediaEl = btn.closest('[data-type]');
      const type = mediaEl.getAttribute('data-type');
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';

      modalContent.innerHTML = '';

      if (type === 'video') {
        const video = mediaEl.querySelector('video');
        const clone = document.createElement('video');
        clone.src = video.src;
        clone.controls = true;
        clone.autoplay = true;
        clone.className = 'real-modal-video';
        modalContent.appendChild(clone);
        modalMedia = clone;
      } else if (type === 'folder') {
        const slides = mediaEl.querySelectorAll('.real-slide');
        const idx = parseInt(mediaEl.getAttribute('data-current')) || 0;
        showModalSlide(slides, idx, mediaEl);
        modalSlides = slides;
        modalIndex = idx;
      }
    }

    function showModalSlide(slides, idx, originalContainer) {
      modalContent.innerHTML = '';
      const img = document.createElement('img');
      img.src = slides[idx].src;
      img.alt = slides[idx].alt;
      modalContent.appendChild(img);

      if (slides.length > 1) {
        const prevBtn = document.createElement('button');
        prevBtn.className = 'real-modal-nav real-modal-prev';
        prevBtn.innerHTML = '‹';
        prevBtn.setAttribute('aria-label', 'Previous');
        prevBtn.addEventListener('click', () => {
          modalIndex = (modalIndex - 1 + slides.length) % slides.length;
          showModalSlide(slides, modalIndex, originalContainer);
          updateDots(originalContainer, modalIndex);
        });
        modalContent.appendChild(prevBtn);

        const nextBtn = document.createElement('button');
        nextBtn.className = 'real-modal-nav real-modal-next';
        nextBtn.innerHTML = '›';
        nextBtn.setAttribute('aria-label', 'Next');
        nextBtn.addEventListener('click', () => {
          modalIndex = (modalIndex + 1) % slides.length;
          showModalSlide(slides, modalIndex, originalContainer);
          updateDots(originalContainer, modalIndex);
        });
        modalContent.appendChild(nextBtn);
      }
    }

    function updateDots(container, idx) {
      container.setAttribute('data-current', idx);
      container.querySelectorAll('.dot').forEach((d, i) => {
        d.classList.toggle('active', i === idx);
      });
    }

    function closeModal() {
      modal.classList.remove('open');
      if (modalMedia) { modalMedia.pause(); modalMedia = null; }
      document.body.style.overflow = '';
    }

    document.querySelectorAll('.real-expand').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openModal(btn);
      });
    });

    modalClose.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') {
        const prev = modal.querySelector('.real-modal-prev');
        if (prev) prev.click();
      }
      if (e.key === 'ArrowRight') {
        const next = modal.querySelector('.real-modal-next');
        if (next) next.click();
      }
    });
  }
});
