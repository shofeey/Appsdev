/* ==========================================================================
   PORTFOLIO APP — Shofe Ragodos
   Built with Vue 3 (global/CDN build — no bundler required).
   ========================================================================== */

const { createApp, ref, reactive, computed, onMounted, onBeforeUnmount } = Vue;

createApp({
  setup() {
    /* ------------------------------------------------------------------
       1. THEME (dark mode toggle)
       ------------------------------------------------------------------ */
    const isDark = ref(false);

    function applyTheme() {
      document.body.classList.toggle('dark-theme', isDark.value);
      localStorage.setItem('sr-theme', isDark.value ? 'dark' : 'light');
    }

    function toggleTheme() {
      isDark.value = !isDark.value;
      applyTheme();
    }

    /* ------------------------------------------------------------------
       2. NAVIGATION (mobile menu + scroll state + active section)
       ------------------------------------------------------------------ */
    const isMenuOpen = ref(false);
    const isScrolled = ref(false);
    const activeSection = ref('hero');

    const navLinks = [
      { id: 'hero', label: 'Home', tag: '~/' },
      { id: 'about', label: 'About', tag: '01' },
      { id: 'skills', label: 'Skills', tag: '02' },
      { id: 'projects', label: 'Projects', tag: '03' },
      { id: 'contact', label: 'Contact', tag: '04' },
    ];

    function toggleMenu() {
      isMenuOpen.value = !isMenuOpen.value;
    }
    function closeMenu() {
      isMenuOpen.value = false;
    }

    function handleScroll() {
      isScrolled.value = window.scrollY > 40;
    }

    function scrollToTop() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Highlight the nav link for whichever section is currently in view
    let sectionObserver;
    function setupSectionObserver() {
      const sections = navLinks
        .map((l) => document.getElementById(l.id))
        .filter(Boolean);

      sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              activeSection.value = entry.target.id;
            }
          });
        },
        { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
      );

      sections.forEach((section) => sectionObserver.observe(section));
    }

    /* ------------------------------------------------------------------
       3. FADE-IN-ON-SCROLL ANIMATIONS
       ------------------------------------------------------------------ */
    let fadeObserver;
    function setupFadeInObserver() {
      const targets = document.querySelectorAll('.fade-in');
      fadeObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              fadeObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 }
      );
      targets.forEach((el) => fadeObserver.observe(el));
    }

    /* ------------------------------------------------------------------
       4. HERO NODE-NETWORK CANVAS (signature visual)
       Lightweight animated network graph evoking the "network admin" theme.
       ------------------------------------------------------------------ */
    let canvasCleanup = null;
    function setupNodeCanvas() {
      const canvas = document.getElementById('node-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      let width, height, nodes, animationId;

      function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        width = canvas.width = rect.width;
        height = canvas.height = rect.height;
      }

      function createNodes() {
        const count = width < 720 ? 22 : 42;
        nodes = Array.from({ length: count }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
        }));
      }

      function getAccentColor() {
        return getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#0F9E8F';
      }

      function draw() {
        ctx.clearRect(0, 0, width, height);
        const accent = getAccentColor();

        // update + draw nodes
        nodes.forEach((n) => {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        });

        // draw connecting lines between nearby nodes
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[i].x - nodes[j].x;
            const dy = nodes[i].y - nodes[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 140) {
              ctx.strokeStyle = accent;
              ctx.globalAlpha = (1 - dist / 140) * 0.35;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(nodes[i].x, nodes[i].y);
              ctx.lineTo(nodes[j].x, nodes[j].y);
              ctx.stroke();
            }
          }
        }

        // draw node dots
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = accent;
        nodes.forEach((n) => {
          ctx.beginPath();
          ctx.arc(n.x, n.y, 2, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;

        animationId = requestAnimationFrame(draw);
      }

      function init() {
        resize();
        createNodes();
        draw();
      }

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduceMotion) {
        init();
        window.addEventListener('resize', resize);
      }

      canvasCleanup = () => {
        cancelAnimationFrame(animationId);
        window.removeEventListener('resize', resize);
      };
    }

    /* ------------------------------------------------------------------
       5. CONTENT DATA (About, Skills, Projects, Contact, Socials)
       ------------------------------------------------------------------ */
    const intro =
      "I am Shofe Ragodos, a second-year BSIT student with a strong focus on full-stack web development. I am passionate about crafting high-quality digital experiences and actively refine my skills in languages like C++, PHP, and modern frameworks like Nuxt. My goal is to leverage my technical foundation and continuous learning to contribute as a professional software developer.";

    const about =
      "Hi, I'm Shofe Ragodos—a dedicated BSIT student and aspiring software developer. I love bridging the gap between design and functionality by building efficient, modern websites and mastering new programming technologies. I am constantly building, debugging, and growing my technical toolkit.";

    const aboutFacts = [
      {
        label: 'Education',
        value: 'BSIT — 2nd Year Student',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5"/></svg>',
      },
      {
        label: 'Location',
        value: 'Philippines',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>',
      },
      {
        label: 'Career Goal',
        value: 'Professional Software Developer',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
      },
    ];

    const skills = [
      {
        name: 'Firewall Configuration',
        desc: 'Setting up and hardening firewall rules to secure network perimeters.',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L4 6v6c0 5.5 3.4 9.7 8 10 4.6-.3 8-4.5 8-10V6l-8-4z"/><path d="M9 12l2 2 4-4"/></svg>',
      },
      {
        name: 'Communication',
        desc: 'Explaining technical concepts clearly to both technical and non-technical audiences.',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>',
      },
      {
        name: 'Hardware Management',
        desc: 'Installing, configuring, and maintaining networking and computer hardware.',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9z"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/></svg>',
      },
      {
        name: 'Python',
        desc: 'Writing scripts and applications for automation, scripting, and backend logic.',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a5 5 0 00-5 5v2h10V7a5 5 0 00-5-5z"/><path d="M12 22a5 5 0 005-5v-2H7v2a5 5 0 005 5z"/></svg>',
      },
      {
        name: 'Cloud Infrastructure',
        desc: 'Deploying and managing scalable services and resources on cloud platforms.',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z"/></svg>',
      },
      {
        name: 'Monitoring & Troubleshooting',
        desc: 'Identifying, diagnosing, and resolving network and system issues efficiently.',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
      },
    ];

    const projects = [
      {
        title: 'Campus Resource Tracker',
        description: 'A full-stack web app for managing and reserving shared campus equipment and rooms in real time.',
        tech: ['PHP', 'MySQL', 'JavaScript'],
        gradient: 'linear-gradient(135deg, #0F9E8F, #0D7A6F)',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 9h18M8 4v5"/></svg>',
        github: '#',
        demo: '#',
      },
      {
        title: 'Network Uptime Dashboard',
        description: 'A monitoring dashboard that visualizes device status and alerts across a small LAN environment.',
        tech: ['Python', 'Flask', 'Chart.js'],
        gradient: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 12h4l2 8 4-16 2 8h6"/></svg>',
        github: '#',
        demo: '#',
      },
      {
        title: 'Personal Portfolio (Nuxt)',
        description: 'A component-driven portfolio site built while learning Vue and Nuxt fundamentals.',
        tech: ['Vue', 'Nuxt', 'CSS'],
        gradient: 'linear-gradient(135deg, #7C3AED, #5B21B6)',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2l9 16H3z"/></svg>',
        github: '#',
        demo: '#',
      },
    ];

    const contact = {
      phone: '0915 041 5223',
      email: 'rbong199@gmail.com',
    };

    const socials = [
      {
        name: 'GitHub',
        url: 'https://github.com/',
        icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.72 0 0 .84-.28 2.75 1.05a9.3 9.3 0 012.5-.34c.85 0 1.71.12 2.5.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.81 0 .27.18.6.69.49A10.26 10.26 0 0022 12.25C22 6.58 17.52 2 12 2z"/></svg>',
      },
      {
        name: 'Facebook',
        url: 'https://facebook.com/',
        icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06C2 17.08 5.66 21.23 10.44 22v-7.03H7.9v-2.91h2.54V9.85c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.91h-2.33V22C18.34 21.23 22 17.08 22 12.06z"/></svg>',
      },
      {
        name: 'LinkedIn',
        url: 'https://linkedin.com/',
        icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.03-1.85-3.03-1.85 0-2.14 1.45-2.14 2.94v5.66H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>',
      },
    ];

    /* ------------------------------------------------------------------
       6. CONTACT FORM
       ------------------------------------------------------------------ */
    const form = reactive({ name: '', email: '', message: '' });
    const formStatus = ref('idle'); // idle | sending | sent

    function submitForm() {
      if (!form.name || !form.email || !form.message) return;
      formStatus.value = 'sending';

      // Simulated submission (no backend wired up).
      // Replace this block with a real fetch() call to your API or form service.
      setTimeout(() => {
        formStatus.value = 'sent';
        form.name = '';
        form.email = '';
        form.message = '';
        setTimeout(() => (formStatus.value = 'idle'), 4000);
      }, 900);
    }

    /* ------------------------------------------------------------------
       7. MISC
       ------------------------------------------------------------------ */
    const currentYear = computed(() => new Date().getFullYear());

    /* ------------------------------------------------------------------
       8. LIFECYCLE
       ------------------------------------------------------------------ */
    onMounted(() => {
      // Restore saved theme preference
      const saved = localStorage.getItem('sr-theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      isDark.value = saved ? saved === 'dark' : prefersDark;
      applyTheme();

      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll();

      setupSectionObserver();
      setupFadeInObserver();
      setupNodeCanvas();
    });

    onBeforeUnmount(() => {
      window.removeEventListener('scroll', handleScroll);
      if (sectionObserver) sectionObserver.disconnect();
      if (fadeObserver) fadeObserver.disconnect();
      if (canvasCleanup) canvasCleanup();
    });

    return {
      // theme
      isDark,
      toggleTheme,
      // nav
      isMenuOpen,
      isScrolled,
      activeSection,
      navLinks,
      toggleMenu,
      closeMenu,
      scrollToTop,
      // content
      intro,
      about,
      aboutFacts,
      skills,
      projects,
      contact,
      socials,
      // form
      form,
      formStatus,
      submitForm,
      // misc
      currentYear,
    };
  },
}).mount('#app');