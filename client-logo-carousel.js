const clientLogoRows = [
    {
        direction: 'right',
        duration: '48s',
        brands: [
            ['Alpha Physique', 'Alpha-Physique.webp'],
            ['AIMEX', 'AIMEX.webp'],
            ['All Pro AI', 'All-Pro-AI.webp'],
            ['Day1 Brazilian Jiu-Jitsu', 'Day1-Brazilian-Jiu-Jitsu.webp'],
            ['Bernardo Faria Academy', 'Bernardo-Faria-Academy.webp'],
            ['A to Zen Bodyworks Healing Spa', 'A-to-Zen-Bodyworks-Healing-Spa.webp'],
            ['Bellesynk AI', 'Bellesynk-AI.webp'],
            ['BOOST TV', 'BOOST-TV.svg'],
            ['Dutch Football Club', 'Dutch-Football-Club.webp']
        ]
    },
    {
        direction: 'left',
        duration: '56s',
        brands: [
            ['Elite Male Performance', 'Elite-Male-Performance.webp'],
            ['Emerald Consulting', 'Emerald-Consulting.webp'],
            ['Exponential Construction Corp', 'Exponential-Construction-Corp.webp'],
            ['GHL PRIME', 'GHL-PRIME.webp'],
            ['GLscapes', 'GLscapes.png'],
            ['Guardian Leadership', 'Guardian-Leadership.webp'],
            ['Jack Ryan', 'Jack-Ryan.webp'],
            ['Join University', 'Join-University.svg'],
            ['Jordan Solender', 'Jordan-Solender.webp']
        ]
    },
    {
        direction: 'right',
        duration: '52s',
        brands: [
            ['Kikki Content', 'Kikki-Content.webp'],
            ['London Language Club', 'London-Language-Club.png'],
            ["Monkeyman's Tree Service", 'Monkeymans-Tree-Service.gif'],
            ['Soul Point', 'Soul-Point.webp'],
            ['The America Codes', 'The-America-Codes.webp'],
            ['Unity of Tustin', 'Unity-of-Tustin.webp'],
            ['Veritas Pathways', 'Veritas-Pathways.webp'],
            ['Wasteland Music Inc', 'Wasteland-Music-Inc.webp']
        ]
    }
];

function createClientLogoCard([name, file]) {
    const card = document.createElement('article');
    card.className = 'client-logo-card';

    const logo = document.createElement('img');
    logo.src = `Assets/client-logos/${file}`;
    logo.alt = '';
    logo.loading = 'eager';
    logo.decoding = 'async';
    logo.draggable = false;

    const label = document.createElement('span');
    label.className = 'client-logo-name';
    label.textContent = name;

    card.append(logo, label);
    return card;
}

function createClientLogoGroup(brands, isDuplicate) {
    const group = document.createElement('div');
    group.className = 'client-logo-group';
    group.setAttribute('role', 'list');
    group.setAttribute('aria-hidden', String(isDuplicate));

    brands.forEach((brand) => group.appendChild(createClientLogoCard(brand)));
    return group;
}

function initializeClientLogoCarousel(carousel) {
    clientLogoRows.forEach((rowData, index) => {
        const row = document.createElement('div');
        row.className = 'client-logo-row';
        row.setAttribute('role', 'group');
        row.setAttribute('aria-label', `Client logo row ${index + 1}`);
        row.style.setProperty('--client-marquee-duration', rowData.duration);

        const viewport = document.createElement('div');
        viewport.className = 'client-logo-viewport';

        const track = document.createElement('div');
        track.className = `client-logo-track client-logo-track--${rowData.direction}`;
        track.append(
            createClientLogoGroup(rowData.brands, false),
            createClientLogoGroup(rowData.brands, true)
        );

        viewport.appendChild(track);
        row.appendChild(viewport);
        carousel.appendChild(row);

        let dragStartX = 0;
        let dragStartAnimationTime = 0;
        let dragTimePerPixel = 0;
        let dragAnimationDuration = 0;
        let trackAnimation = null;
        let dragging = false;

        viewport.addEventListener('pointerdown', (event) => {
            if (event.pointerType === 'mouse' && event.button !== 0) return;

            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

            const animation = track.getAnimations()[0];
            const duration = animation?.effect?.getComputedTiming().duration;
            const groupWidth = track.firstElementChild.getBoundingClientRect().width;
            if (!animation || !Number.isFinite(animation.currentTime) || typeof duration !== 'number' || !groupWidth) return;

            dragging = true;
            dragStartX = event.clientX;
            dragStartAnimationTime = animation.currentTime;
            dragAnimationDuration = duration;
            dragTimePerPixel = (rowData.direction === 'right' ? 1 : -1) * duration / groupWidth;
            trackAnimation = animation;
            row.classList.add('is-dragging');
            viewport.setPointerCapture(event.pointerId);
        });

        viewport.addEventListener('pointermove', (event) => {
            if (!dragging) return;
            const requestedTime = dragStartAnimationTime + (event.clientX - dragStartX) * dragTimePerPixel;
            trackAnimation.currentTime = ((requestedTime % dragAnimationDuration) + dragAnimationDuration) % dragAnimationDuration;
        });

        const endDrag = () => {
            if (!dragging) return;
            dragging = false;
            row.classList.remove('is-dragging');
            trackAnimation = null;
        };

        viewport.addEventListener('pointerup', endDrag);
        viewport.addEventListener('pointercancel', endDrag);
        viewport.addEventListener('lostpointercapture', endDrag);
    });
}

const clientLogoCarousel = document.querySelector('.client-logo-carousel');
if (clientLogoCarousel) initializeClientLogoCarousel(clientLogoCarousel);
