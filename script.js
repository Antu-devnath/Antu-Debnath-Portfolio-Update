/* ==========================================================================
   Antu Chandra Debnath — portfolio interactions
   ========================================================================== */

const root = document.documentElement;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const header = document.querySelector('.topbar');
const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('.nav-menu');
const navLinks = [...document.querySelectorAll('.nav-menu a[href^="#"]')];
const navPageLinks = [...document.querySelectorAll('.nav-menu .nav-link')];
const sections = [...document.querySelectorAll('main section[id]')];

/* ---------- Header & mobile menu ---------- */
function updateTopbar() {
    header?.classList.toggle('scrolled', window.scrollY > 20);
}

function closeMenu() {
    menuToggle?.classList.remove('open');
    navMenu?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
}

menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.classList.toggle('open');
    navMenu?.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks.forEach((link) => link.addEventListener('click', closeMenu));

document.addEventListener('click', (event) => {
    if (!navMenu?.classList.contains('open')) return;
    if (navMenu.contains(event.target) || menuToggle?.contains(event.target)) return;
    closeMenu();
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
});

window.addEventListener('scroll', updateTopbar, { passive: true });
updateTopbar();

/* ---------- Scroll progress ---------- */
const progressBar = document.querySelector('#scrollProgress');

function updateProgress() {
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const height = document.documentElement.scrollHeight - window.innerHeight;
    const progress = height > 0 ? Math.min((scrollTop / height) * 100, 100) : 0;
    progressBar.style.width = `${progress}%`;
}

/* ---------- Staggered reveals ---------- */
document.querySelectorAll('.reveal').forEach((element) => {
    if (element.style.getPropertyValue('--reveal-delay')) return;
    const siblings = [...(element.parentElement?.children || [])].filter((child) => child.classList?.contains('reveal'));
    const index = Math.max(siblings.indexOf(element), 0);
    element.style.setProperty('--reveal-delay', `${Math.min(index * 0.07, 0.28)}s`);
});

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
    });
}, { threshold: 0.12, rootMargin: '0px 0px -50px' });

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

/* ---------- Active navigation ---------- */
function setActiveNavLink(targetId) {
    navPageLinks.forEach((link) => {
        const isActive = link.getAttribute('href') === `#${targetId}`;
        link.classList.toggle('active', isActive);
        if (isActive) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });
}

const linkedSectionIds = new Set(navPageLinks.map((link) => link.getAttribute('href')?.slice(1)));

function updateActiveSection() {
    const probeLine = window.scrollY + window.innerHeight * 0.32;
    let currentId = 'home';

    sections.forEach((section) => {
        if (section.offsetTop <= probeLine) currentId = section.id;
    });

    if (linkedSectionIds.has(currentId)) setActiveNavLink(currentId);
}

navPageLinks.forEach((link) => {
    link.addEventListener('click', () => {
        const targetId = link.getAttribute('href')?.slice(1);
        if (targetId) setActiveNavLink(targetId);
    });
});

/* ---------- Case studies ---------- */
document.querySelectorAll('.case-toggle').forEach((button) => {
    button.addEventListener('click', () => {
        const card = button.closest('.project-card');
        if (!card) return;
        const isOpen = card.classList.toggle('open');
        button.setAttribute('aria-expanded', String(isOpen));
    });
});

/* ---------- Cursor glow & panel spotlight ---------- */
if (isFinePointer && !prefersReducedMotion) {
    const glow = document.querySelector('.cursor-glow');
    let glowFrame = 0;
    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;

    const renderGlow = () => {
        glowFrame = 0;
        if (!glow) return;
        glow.style.transform = `translate3d(${pointerX - 280}px, ${pointerY - 280}px, 0)`;
    };

    window.addEventListener('pointermove', (event) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (glow) glow.style.opacity = '1';
        if (!glowFrame) glowFrame = requestAnimationFrame(renderGlow);
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
        if (glow) glow.style.opacity = '0';
    });

    document.querySelectorAll('.panel').forEach((panel) => {
        panel.addEventListener('pointermove', (event) => {
            const rect = panel.getBoundingClientRect();
            panel.style.setProperty('--mx', `${event.clientX - rect.left}px`);
            panel.style.setProperty('--my', `${event.clientY - rect.top}px`);
        });
    });
}

/* ---------- Workflow visualization ---------- */
const workflowStage = document.querySelector('.workflow-stage');
const workflowSvg = document.querySelector('.workflow-lines');
const inactivePaths = [...document.querySelectorAll('.workflow-lines .inactive-lines path')];
const activePaths = [...document.querySelectorAll('.workflow-lines .active-lines path')];
const workflowPaths = [...document.querySelectorAll('.active-lines path[data-link]')];
const workflowCards = [...document.querySelectorAll('.flow-card')];
const particleGroup = document.querySelector('.workflow-particles');
const agentCard = document.querySelector('.agent-card');

let workflowResizeFrame = 0;
let activeWorkflowLinks = [];

function pointY(rect, stageRect) {
    return rect.top - stageRect.top + rect.height / 2;
}

function createWorkflowConnections() {
    if (!workflowStage || !workflowSvg) return;

    const stageRect = workflowStage.getBoundingClientRect();
    const width = stageRect.width;
    const height = stageRect.height;
    workflowSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);

    const leftCards = {
        email: document.querySelector('[data-link="email"].flow-card'),
        form: document.querySelector('[data-link="form"].flow-card'),
        whatsapp: document.querySelector('[data-link="whatsapp"].flow-card')
    };

    const rightCards = {
        crm: document.querySelector('[data-link="crm"].flow-card'),
        meeting: document.querySelector('[data-link="meeting"].flow-card'),
        notify: document.querySelector('[data-link="notify"].flow-card')
    };

    const connections = [];

    if (window.matchMedia('(max-width: 820px)').matches && agentCard) {
        const agentRect = agentCard.getBoundingClientRect();
        const agentCenterX = agentRect.left - stageRect.left + agentRect.width / 2;

        Object.entries(leftCards).forEach(([link, card]) => {
            if (!card) return;
            const rect = card.getBoundingClientRect();
            const startX = rect.left - stageRect.left + rect.width / 2;
            const startY = rect.bottom - stageRect.top;
            const endX = agentCenterX;
            const endY = agentRect.top - stageRect.top;
            const gap = endY - startY;
            connections.push({ link, d: `M ${startX} ${startY} C ${startX} ${startY + gap * 0.5}, ${endX} ${endY - gap * 0.5}, ${endX} ${endY}` });
        });

        Object.entries(rightCards).forEach(([link, card]) => {
            if (!card) return;
            const rect = card.getBoundingClientRect();
            const startX = agentCenterX;
            const startY = agentRect.bottom - stageRect.top;
            const endX = rect.left - stageRect.left + rect.width / 2;
            const endY = rect.top - stageRect.top;
            const gap = endY - startY;
            connections.push({ link, d: `M ${startX} ${startY} C ${startX} ${startY + gap * 0.5}, ${endX} ${endY - gap * 0.5}, ${endX} ${endY}` });
        });
    } else if (agentCard) {
        const agentRect = agentCard.getBoundingClientRect();

        Object.entries(leftCards).forEach(([link, card]) => {
            if (!card) return;
            const rect = card.getBoundingClientRect();
            const startX = rect.right - stageRect.left;
            const startY = rect.top - stageRect.top + rect.height / 2;
            const endX = agentRect.left - stageRect.left;
            const endY = pointY(agentRect, stageRect);

            let d;
            if (link === 'form') {
                d = `M ${startX} ${startY} L ${endX} ${endY}`;
            } else {
                const control = startX + (endX - startX) * 0.48;
                d = `M ${startX} ${startY} C ${control} ${startY}, ${control} ${endY}, ${endX} ${endY}`;
            }
            connections.push({ link, d });
        });

        Object.entries(rightCards).forEach(([link, card]) => {
            if (!card) return;
            const rect = card.getBoundingClientRect();
            const startX = agentRect.right - stageRect.left;
            const startY = pointY(agentRect, stageRect);
            const endX = rect.left - stageRect.left;
            const endY = rect.top - stageRect.top + rect.height / 2;

            let d;
            if (link === 'meeting') {
                d = `M ${startX} ${startY} L ${endX} ${endY}`;
            } else {
                const control = startX + (endX - startX) * 0.48;
                d = `M ${startX} ${startY} C ${control} ${startY}, ${control} ${endY}, ${endX} ${endY}`;
            }
            connections.push({ link, d });
        });
    }

    inactivePaths.forEach((path) => {
        const connection = connections.find((item) => item.link === path.dataset.link);
        if (connection) path.setAttribute('d', connection.d);
    });

    activePaths.forEach((path) => {
        const connection = connections.find((item) => item.link === path.dataset.link);
        if (connection) path.setAttribute('d', connection.d);
    });

    if (particleGroup) {
        particleGroup.replaceChildren();
        const particleLinks = activeWorkflowLinks.length ? activeWorkflowLinks : ['form', 'meeting'];
        particleLinks.forEach((link, index) => {
            const path = activePaths.find((item) => item.dataset.link === link);
            if (!path) return;
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('r', '3');
            circle.setAttribute('fill', '#5ee7e0');
            circle.style.filter = 'drop-shadow(0 0 5px rgba(94,231,224,.95))';

            const motion = document.createElementNS('http://www.w3.org/2000/svg', 'animateMotion');
            motion.setAttribute('dur', `${3.6 + index * 0.65}s`);
            motion.setAttribute('repeatCount', 'indefinite');
            motion.setAttribute('begin', `${index * 0.4}s`);
            motion.setAttribute('path', path.getAttribute('d') || '');
            circle.appendChild(motion);
            particleGroup.appendChild(circle);
        });
    }
}

function scheduleWorkflowConnections() {
    cancelAnimationFrame(workflowResizeFrame);
    workflowResizeFrame = requestAnimationFrame(createWorkflowConnections);
}

function highlightWorkflowLink(link) {
    activeWorkflowLinks = link ? [link] : [];
    workflowPaths.forEach((path) => path.classList.toggle('highlighted', path.dataset.link === link));
    workflowCards.forEach((card) => card.classList.toggle('active', card.dataset.link === link));
    scheduleWorkflowConnections();
}

function clearWorkflowHighlight() {
    activeWorkflowLinks = [];
    workflowPaths.forEach((path) => path.classList.remove('highlighted'));
    workflowCards.forEach((card) => card.classList.remove('active'));
    scheduleWorkflowConnections();
}

if (workflowStage) {
    const workflowResizeObserver = new ResizeObserver(scheduleWorkflowConnections);
    workflowResizeObserver.observe(workflowStage);
    window.addEventListener('resize', scheduleWorkflowConnections, { passive: true });
    window.addEventListener('load', scheduleWorkflowConnections, { once: true });
    if (document.fonts) document.fonts.ready.then(scheduleWorkflowConnections);
    scheduleWorkflowConnections();
    requestAnimationFrame(scheduleWorkflowConnections);
    window.setTimeout(scheduleWorkflowConnections, 500);
}

if (agentCard) {
    agentCard.addEventListener('mouseenter', () => {
        activeWorkflowLinks = ['email', 'form', 'whatsapp', 'crm', 'meeting', 'notify'];
        workflowPaths.forEach((path) => path.classList.add('highlighted'));
        scheduleWorkflowConnections();
    });
    agentCard.addEventListener('mouseleave', clearWorkflowHighlight);
}

workflowCards.forEach((card) => {
    card.addEventListener('mouseenter', () => highlightWorkflowLink(card.dataset.link));
    card.addEventListener('focus', () => highlightWorkflowLink(card.dataset.link));
    card.addEventListener('mouseleave', clearWorkflowHighlight);
    card.addEventListener('blur', clearWorkflowHighlight);
});

const automaticLinks = ['email', 'form', 'whatsapp', 'crm', 'meeting', 'notify'];
let automaticLinkIndex = 0;

if (workflowStage) {
    window.setInterval(() => {
        if (workflowStage.matches(':hover') || prefersReducedMotion) return;
        const link = automaticLinks[automaticLinkIndex];
        automaticLinkIndex = (automaticLinkIndex + 1) % automaticLinks.length;
        activeWorkflowLinks = [link];
        workflowPaths.forEach((path) => path.classList.toggle('highlighted', path.dataset.link === link));
        scheduleWorkflowConnections();
    }, 2800);
}

const activityMessages = [
    'Reading incoming request',
    'Analyzing customer information',
    'Processing workflow',
    'Routing to the right owner'
];
const activityElement = document.querySelector('#agentActivity');
const progressElement = document.querySelector('#activityProgress');
let activityIndex = 0;

if (activityElement && progressElement && !prefersReducedMotion) {
    window.setInterval(() => {
        activityIndex = (activityIndex + 1) % activityMessages.length;
        activityElement.textContent = activityMessages[activityIndex];
        progressElement.style.width = `${28 + ((activityIndex + 1) * 17)}%`;
    }, 2800);
}

const workflowLogs = [
    '14:02:20 email.sent template=intro-v3',
    '14:02:21 form.request routed=sales',
    '14:02:22 crm.deal status=created',
    '14:02:23 calendar.meeting status=scheduled',
    '14:02:24 slack.notify channel=operations'
];
const workflowLogElement = document.querySelector('#workflowLog');
let logIndex = 0;

if (workflowLogElement && !prefersReducedMotion) {
    window.setInterval(() => {
        logIndex = (logIndex + 1) % workflowLogs.length;
        workflowLogElement.textContent = workflowLogs[logIndex];
    }, 3400);
}

/* ---------- Technology marquee ---------- */
const technologyRows = [...document.querySelectorAll('.technology-row')];

const technologySequences = {
    ai: [
        ['gohighlevel', 'GoHighLevel', 'Experienced'], ['n8n', 'n8n', 'Experienced'],
        ['zapier', 'Zapier', 'Experienced'], ['make', 'Make', 'Experienced'],
        ['pabbly', 'Pabbly', 'Familiar'], ['retellai', 'Retell AI', 'Experienced'],
        ['vapi', 'VAPI', 'Experienced']
    ],
    web: [
        ['webflow', 'Webflow', 'Familiar'], ['kajabi', 'Kajabi', 'Familiar'],
        ['wordpress', 'WordPress', 'Experienced'], ['bubble', 'Bubble', 'Familiar'],
        ['duda', 'Duda', 'Familiar'], ['framer', 'Framer', 'Familiar'],
        ['html5', 'HTML', 'Experienced'], ['css', 'CSS', 'Experienced'],
        ['javascript', 'JavaScript', 'Experienced'], ['php', 'PHP', 'Experienced'],
        ['python', 'Python', 'Experienced'], ['nodedotjs', 'Node.js', 'Familiar']
    ],
    tools: [
        ['figma', 'Figma', 'Experienced'], ['git', 'Git', 'Experienced'],
        ['github', 'GitHub', 'Experienced'], ['swagger', 'REST APIs', 'Experienced'],
        ['webhooks', 'Webhooks', 'Experienced']
    ]
};

const technologyIconsWithoutSimpleIcons = new Set([
    'pabbly', 'retellai', 'vapi', 'gohighlevel',
    'kajabi', 'bubble', 'duda', 'webhooks'
]);

function makeTechnologyBadge([slug, name, level]) {
    const badge = document.createElement('article');
    badge.className = 'tech-badge';
    badge.setAttribute('aria-label', `${name}, ${level}`);

    const monogram = name.replace(/[^a-z0-9]/gi, '').slice(0, 2).toUpperCase() || 'TO';
    const hasLogo = !technologyIconsWithoutSimpleIcons.has(slug);
    badge.innerHTML = `
        <span class="tech-logo">
            ${hasLogo ? `<img src="https://cdn.simpleicons.org/${slug}/E2DCD4" alt="" loading="eager" decoding="async" />` : ''}
            <span class="tech-monogram" aria-hidden="true" style="display:${hasLogo ? 'none' : 'grid'}">${monogram}</span>
        </span>
        <span class="tech-name"><strong>${name}</strong><small>${level}</small></span>`;

    const logo = badge.querySelector('img');
    const fallback = badge.querySelector('.tech-monogram');
    if (logo) {
        logo.addEventListener('error', () => {
            logo.style.display = 'none';
            fallback.style.display = 'grid';
        });
    }
    return badge;
}

technologyRows.forEach((row, index) => {
    const track = row.querySelector('.technology-track');
    const sequence = technologySequences[track.dataset.row] || [];

    track.replaceChildren();
    for (let copyIndex = 0; copyIndex < 2; copyIndex++) {
        const group = document.createElement('div');
        group.className = 'technology-group';
        group.setAttribute('aria-hidden', copyIndex === 1 ? 'true' : 'false');
        sequence.forEach((item) => group.appendChild(makeTechnologyBadge(item)));
        track.appendChild(group);
    }

    track.classList.remove('marquee-left', 'marquee-right');
    track.classList.add(index === 1 ? 'marquee-right' : 'marquee-left');
    track.classList.add(`marquee-speed-${index + 1}`);

    const viewport = row.querySelector('.technology-viewport');
    let dragging = false;
    let startX = 0;

    viewport.addEventListener('pointerdown', (event) => {
        dragging = true;
        startX = event.clientX;
        track.style.animationPlayState = 'paused';
        viewport.classList.add('dragging');
        viewport.setPointerCapture?.(event.pointerId);
    });

    viewport.addEventListener('pointermove', (event) => {
        if (!dragging) return;
        track.style.translate = `${event.clientX - startX}px 0`;
    });

    const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        viewport.classList.remove('dragging');
        track.style.translate = '0 0';
        track.style.animationPlayState = '';
    };

    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
});

/* ---------- Back to top ---------- */
document.querySelector('.back-to-top')?.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
});

/* ---------- Scroll handlers ---------- */
let scrollFrame = 0;

function onScroll() {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        updateTopbar();
        updateProgress();
        updateActiveSection();
    });
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll, { passive: true });
updateProgress();
updateActiveSection();
