
// ==========================================
// GREEN BELT TREE CARE
// COMPLETE WEBSITE JAVASCRIPT
// ==========================================

const reduceMotion = () =>
    matchMedia('(prefers-reduced-motion: reduce)').matches;


// ==========================================
// 01. SMOOTH BEFORE & AFTER PROJECT GALLERY
// ==========================================

(() => {

    const gallery = document.querySelector('.gallery.g3');

    if (!gallery) return;

    const stage = gallery.querySelector('.gallery-feature-media');
    const copy = gallery.querySelector('.gallery-feature-copy');

    const buttons = [
        ...gallery.querySelectorAll(
            '[data-gallery-prev], [data-gallery-next]'
        )
    ];

    const titles = [
        'Courtyard tree care',
        'Residential tree care',
        'Tree canopy care',
        'Evergreen tree care',
        'Landscape shrub care'
    ];

    const cache = new Map();

    let active = 0;
    let requested = 0;
    let busy = false;


    // Preload individual photographs

    function loadImage(src) {

        return new Promise((resolve, reject) => {

            const img = new Image();

            const finish = (error) => {

                clearTimeout(timer);

                img.onload = null;
                img.onerror = null;

                error ? reject(error) : resolve(img);

            };

            const timer = setTimeout(() => {

                finish(new Error('Image timed out'));

            }, 7000);

            img.onerror = () => {

                finish(new Error('Image unavailable'));

            };

            img.onload = async () => {

                try {

                    if (img.decode) {
                        await img.decode();
                    }

                } catch (_) {}

                finish();

            };

            img.src = src;

        });

    }


    // Preload before and after image pairs

    function pair(i) {

        if (cache.has(i)) {
            return cache.get(i);
        }

        const get = async (key) => {

            const asset = GB_ASSETS[key];

            try {

                return await loadImage(asset.path);

            } catch (_) {

                return await loadImage(asset.url);

            }

        };

        const promise = Promise.all([

            get(`project${i}0`),
            get(`project${i}1`)

        ]);

        cache.set(i, promise);

        promise.catch(() => cache.delete(i));

        return promise;

    }


    // Create a complete image comparison slide

    function makeSlide(i, photos) {

        const slide = document.createElement('div');

        slide.className = 'gb-project-slide';

        slide.innerHTML = `

            <div class="gallery-compare" style="--split:50%">

                <div class="gallery-media gb-after"></div>

                <div class="gallery-before">
                    <div class="gallery-media gb-before"></div>
                </div>

                <span class="gallery-tag left">
                    BEFORE
                </span>

                <span class="gallery-tag right">
                    AFTER
                </span>

                <div class="gallery-line">
                    <b>↔</b>
                </div>

                <input
                    type="range"
                    min="0"
                    max="100"
                    step="0.1"
                    value="50"
                    aria-label="Compare before and after project ${i + 1}"
                >

            </div>

        `;

        const before = photos[0].cloneNode();
        const after = photos[1].cloneNode();

        before.alt = `${titles[i]} before`;
        after.alt = `${titles[i]} after`;

        slide.querySelector('.gb-before').append(before);

        slide.querySelector('.gb-after').append(after);

        const input = slide.querySelector('input');

        const panel = slide.querySelector('.gallery-compare');

        let value = 50;
        let target = 50;
        let frame = 0;


        // Smooth comparison handle animation

        function tick() {

            value += (target - value) * 0.5;

            if (Math.abs(target - value) < 0.05) {

                value = target;

            }

            panel.style.setProperty(
                '--split',
                `${value}%`
            );

            frame = value === target
                ? 0
                : requestAnimationFrame(tick);

        }


        function set(v) {

            target = Math.max(
                0,
                Math.min(100, v)
            );

            if (reduceMotion()) {

                if (frame) {
                    cancelAnimationFrame(frame);
                }

                frame = 0;
                value = target;

                panel.style.setProperty(
                    '--split',
                    `${target}%`
                );

            } else if (!frame) {

                frame = requestAnimationFrame(tick);

            }

        }


        // Mouse and touch position

        function pointer(e) {

            const rect = input.getBoundingClientRect();

            input.value =
                (e.clientX - rect.left) /
                rect.width * 100;

            set(Number(input.value));

        }


        // Keyboard support

        input.addEventListener('input', () => {

            set(Number(input.value));

        });


        // Mouse and touch dragging

        input.addEventListener('pointerdown', e => {

            if (!e.isPrimary || e.button !== 0) return;

            e.preventDefault();

            input.focus({
                preventScroll: true
            });

            input.setPointerCapture(e.pointerId);

            pointer(e);

        });


        input.addEventListener('pointermove', e => {

            if (input.hasPointerCapture(e.pointerId)) {

                pointer(e);

            }

        });


        input.addEventListener('pointerup', e => {

            if (input.hasPointerCapture(e.pointerId)) {

                pointer(e);

                input.releasePointerCapture(e.pointerId);

            }

        });

        return slide;

    }


    // Remove old SVG placeholders

    stage.replaceChildren();

    stage.classList.add('gb-gallery-stage');

    const status = document.createElement('div');

    status.className = 'gb-gallery-status';

    status.setAttribute('role', 'status');

    stage.append(status);


    // Smooth project switching

    async function show(i) {

        if (busy) return;

        busy = true;
        requested = i;

        buttons.forEach(b => {

            b.disabled = true;

        });

        stage.setAttribute('aria-busy', 'true');

        status.textContent = 'Loading project photos…';

        const old = stage.querySelector('.gb-project-slide');

        status.classList.toggle(
            'gb-loading-badge',
            !!old
        );

        try {

            const photos = await pair(i);

            const next = makeSlide(i, photos);

            next.style.opacity = '0';

            stage.append(next);

            status.textContent = '';


            // Smooth 450ms crossfade

            const fade = next.animate(

                [
                    { opacity: 0 },
                    { opacity: 1 }
                ],

                {
                    duration: reduceMotion() ? 0 : 450,
                    easing: 'ease-in-out',
                    fill: 'forwards'
                }

            );


            // Keep the previous photograph visible
            // until the next photograph is ready.

            await fade.finished;

            next.style.opacity = '1';

            fade.cancel();

            old?.remove();

            active = i;


            // Update project information

            copy.querySelector('h3').textContent = titles[i];

            copy.querySelector('.kicker').textContent =
                `FEATURED PROJECT / ${String(i + 1).padStart(2, '0')}`;

            copy.querySelector('.gallery-controls span').textContent =
                `${String(i + 1).padStart(2, '0')} / ${String(titles.length).padStart(2, '0')}`;


            // Preload adjacent project photographs

            for (const j of [

                (i + 1) % titles.length,

                (i + titles.length - 1) % titles.length

            ]) {

                pair(j).catch(() => {});

            }

        } catch (_) {

            status.textContent = old

                ? 'Selected project photos unavailable. Try another project.'

                : 'Project photos unavailable. Select another project or try again.';

        } finally {

            busy = false;

            buttons.forEach(b => {

                b.disabled = false;

            });

            stage.setAttribute('aria-busy', 'false');

        }

    }


    // Previous and next project controls

    buttons.forEach(b => {

        b.addEventListener('click', () => {

            const dir = b.hasAttribute('data-gallery-prev')
                ? -1
                : 1;

            show(
                (requested + dir + titles.length) %
                titles.length
            );

        });

    });


    // Initial project

    show(0);

})();


// ==========================================
// 02. CUSTOMER TESTIMONIAL DATA
// ==========================================

const reviewData = [

    [
        "Chester Macklin",
        "CM",
        "The customer appreciated the quick response, careful trimming that preserved shade and privacy, and thorough cleanup.",
        2024
    ],

    [
        "Darrin Cullop",
        "DC",
        "The customer praised Robert’s knowledge, careful pruning of an unusual tree and concern for its future health.",
        2024
    ],

    [
        "Laurel Sheridan",
        "LS",
        "The customer appreciated prompt, courteous trimming of evergreens away from the roof and removal of dead wood.",
        2024
    ],

    [
        "Clarissa Eyre",
        "CE",
        "The customer valued the careful assessment, pruning near utility lines and reasonable pricing.",
        2023
    ],

    [
        "Laurel Talbot",
        "LT",
        "The customer appreciated Wyatt’s patient explanation of pruning and estimates for additional tree care.",
        2023
    ]

];


// Generate testimonial cards

const reviewCard = i => `

    <article class="review-card">

        <div class="rev-mark" aria-hidden="true">
            “
        </div>

        <p class="rev-quote">
            ${reviewData[i][2]}
        </p>

        <div class="rev-person">

            <span class="rev-avatar">
                ${reviewData[i][1]}
            </span>

            <div>

                <strong>
                    ${reviewData[i][0]}
                </strong>

                <small>
                    Google review · ${reviewData[i][3]} · Summary
                </small>

            </div>

        </div>

    </article>

`;


// ==========================================
// 03. SMOOTH TESTIMONIAL SLIDER
// ==========================================

const woodland = document.querySelector('.reviews.r3');

const woodlandTrack =
    woodland.querySelector('.rev-masonry');

const woodlandWindow =
    woodland.querySelector('.rev-window');

const woodlandMobile =
    matchMedia('(max-width:760px)');

let woodlandIndex = 1;
let woodlandBusy = false;
let woodlandTarget = null;


const wrapReview = i =>
    (i + reviewData.length) % reviewData.length;


function woodlandCard(i, slot) {

    return reviewCard(wrapReview(i)).replace(

        'class="review-card"',

        'class="review-card" data-slot="' + slot + '"'

    );

}


// Update pagination and slide counter

function woodlandStatus() {

    woodland.querySelectorAll('[data-masonry-dot]')

        .forEach((b, i) => {

            b.setAttribute(

                'aria-current',

                String(i === woodlandIndex)

            );

        });

    woodland.querySelector('.rev-count').textContent =

        String(woodlandIndex + 1).padStart(2, '0') +

        ' / ' +

        String(reviewData.length).padStart(2, '0');

}


// Render visible cards

function woodlandRender() {

    woodlandTrack.innerHTML = woodlandMobile.matches

        ? woodlandCard(woodlandIndex, 1)

        : [0, 1, 2].map(slot =>

            woodlandCard(
                woodlandIndex + slot - 1,
                slot
            )

        ).join('');

    woodlandStatus();

}


// Smooth horizontal movement

async function woodlandGo(dir) {

    if (woodlandBusy) return;

    const next = wrapReview(woodlandIndex + dir);


    if (reduceMotion()) {

        woodlandIndex = woodlandTarget === null

            ? next

            : woodlandTarget;

        woodlandTarget = null;

        woodlandRender();

        return;

    }


    woodlandBusy = true;

    const mobile = woodlandMobile.matches;

    const distance =

        woodlandTrack.firstElementChild

            .getBoundingClientRect().width +

        parseFloat(
            getComputedStyle(woodlandTrack).gap
        );


    if (dir > 0) {

        woodlandTrack.insertAdjacentHTML(

            'beforeend',

            woodlandCard(

                woodlandIndex + (mobile ? 1 : 2),

                mobile ? 2 : 3

            )

        );

    } else {

        woodlandTrack.insertAdjacentHTML(

            'afterbegin',

            woodlandCard(

                woodlandIndex - (mobile ? 1 : 2),

                -1

            )

        );

    }


    const cards = [...woodlandTrack.children];

    const departing = dir > 0

        ? cards[0]

        : cards[cards.length - 1];


    // Commit initial positions

    woodlandTrack.getBoundingClientRect();


    // Animate cards

    const animation = woodlandTrack.animate(

        [

            {
                transform:
                    `translateX(${dir > 0 ? 0 : -distance}px)`
            },

            {
                transform:
                    `translateX(${dir > 0 ? -distance : 0}px)`
            }

        ],

        {
            duration: 500,
            easing: 'cubic-bezier(.22,.7,.25,1)',
            fill: 'forwards'
        }

    );


    // Smooth center-active styling

    cards.forEach((card, j) => {

        card.dataset.slot = String(

            mobile

                ? (j === (dir > 0 ? 1 : 0) ? 1 : 0)

                : j - (dir > 0 ? 1 : 0)

        );

    });


    try {

        await animation.finished;

    } catch (e) {}


    departing.remove();

    animation.cancel();

    woodlandIndex = next;

    woodlandBusy = false;

    woodlandStatus();


    if (woodlandMobile.matches !== mobile) {

        woodlandRender();

    }


    // Pagination navigation

    if (woodlandTarget !== null) {

        const t = woodlandTarget;

        if (t === woodlandIndex) {

            woodlandTarget = null;

        } else {

            woodlandGo(

                wrapReview(t - woodlandIndex)
                    <= reviewData.length / 2

                    ? 1

                    : -1

            );

        }

    }

}


// Testimonial arrow and pagination controls

woodland.addEventListener('click', e => {

    const b = e.target.closest('button');

    if (!b) return;


    if (b.hasAttribute('data-masonry-next')) {

        woodlandTarget = null;

        woodlandGo(1);

    }


    if (b.hasAttribute('data-masonry-prev')) {

        woodlandTarget = null;

        woodlandGo(-1);

    }


    if (b.hasAttribute('data-masonry-dot')) {

        const target = Number(b.dataset.masonryDot);

        if (target !== woodlandIndex) {

            woodlandTarget = target;

            woodlandGo(

                wrapReview(target - woodlandIndex)
                    <= reviewData.length / 2

                    ? 1

                    : -1

            );

        }

    }

});


// Mobile swipe functionality

let woodlandTouch = null;


woodlandWindow.addEventListener(

    'touchstart',

    e => {

        woodlandTouch = [

            e.changedTouches[0].clientX,

            e.changedTouches[0].clientY

        ];

    },

    {
        passive: true
    }

);


woodlandWindow.addEventListener(

    'touchend',

    e => {

        if (!woodlandTouch) return;

        const dx =
            e.changedTouches[0].clientX -
            woodlandTouch[0];

        const dy =
            e.changedTouches[0].clientY -
            woodlandTouch[1];

        woodlandTouch = null;


        if (

            Math.abs(dx) > 45 &&

            Math.abs(dx) > Math.abs(dy) * 1.4

        ) {

            woodlandTarget = null;

            woodlandGo(dx < 0 ? 1 : -1);

        }

    },

    {
        passive: true
    }

);


woodlandWindow.addEventListener(

    'touchcancel',

    () => woodlandTouch = null,

    {
        passive: true
    }

);


woodlandMobile.addEventListener('change', () => {

    if (!woodlandBusy) {

        woodlandRender();

    }

});


woodlandRender();


// ==========================================
// 04. GOOGLE MAPS AND SERVICE AREAS
// ==========================================

const areaCities = [

    [
        'Seattle',
        '1409 S. Hill Street, Seattle, WA 98144'
    ],

    [
        'Auburn',
        '316 6th St NE, Auburn, WA 98002'
    ]

];


const areaDirections = i =>

    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(areaCities[i][1])}`;


// Selected location details

const areaDetail = i => `

    <div class="area-tag">
        SELECTED LOCATION
    </div>

    <h3 style="font:400 24px Georgia,serif;margin:8px 0">
        ${areaCities[i][0]}, Washington
    </h3>

    <p>
        ${areaCities[i][1]}
    </p>

    <a
        class="area-btn"
        href="${areaDirections(i)}"
        target="_blank"
        rel="noopener"
    >
        View on Google Maps ↗
    </a>

`;


// Change Google Maps location

document.getElementById('area-slot')

    .addEventListener('click', e => {

        const b = e.target.closest('[data-area-city]');

        if (!b) return;

        const i = Number(b.dataset.areaCity);

        const root = b.closest('.area-section');


        root.querySelectorAll('[data-area-city]')

            .forEach(x => {

                const on =
                    Number(x.dataset.areaCity) === i;

                x.classList.toggle('selected', on);

                x.setAttribute(
                    'aria-pressed',
                    String(on)
                );

            });


        root.querySelector('.area-detail').innerHTML =
            areaDetail(i);


        const map =
            root.querySelector('#gb-location-map');

        map.title =
            'Google Maps: ' +
            areaCities[i][0] +
            ' location';

        map.src =

            'https://maps.google.com/maps?q=' +

            encodeURIComponent(areaCities[i][1]) +

            '&z=14&output=embed';

    });


// ==========================================
// 05. ESTIMATE FORM
// ==========================================

document.getElementById('final-cta-slot')

    .addEventListener('submit', e => {

        e.preventDefault();

        e.target.querySelector('.final-status').textContent =

            'Demo only: your request was not sent. Call our team for an actual estimate.';

    });


// ==========================================
// 06. FOOTER NAVIGATION
// ==========================================

const gfTargets = {

    home: '#home',

    about: '.frame .about',

    services: '.frame .svc',

    preservation: '.frame .pres',

    experts: '.frame .experts',

    projects: '.frame .gallery',

    areas: '#area-slot',

    faqs: '#faq-slot',

    estimate: '#final-cta-slot'

};


document.getElementById('footer-slot')

    .addEventListener('click', e => {

        const t = e.target.closest(

            '[data-gf-target],.gf-brand .brand'

        );

        if (!t) return;

        e.preventDefault();

        const target = document.querySelector(

            gfTargets[t.dataset.gfTarget || 'home']

        );

        target?.scrollIntoView({

            behavior:

                matchMedia('(prefers-reduced-motion: reduce)').matches

                    ? 'instant'

                    : 'smooth',

            block: 'start'

        });

    });


// ==========================================
// 07. MOBILE NAVIGATION
// ==========================================

const mobileToggle = document.querySelector('.hamb');

const mobileMenu = document.querySelector('.v3 .mobile');


function closeMobile() {

    mobileMenu.classList.remove('show');

    mobileToggle.setAttribute(
        'aria-expanded',
        'false'
    );

    mobileToggle.textContent = '☰';

}


mobileToggle.addEventListener('click', () => {

    if (mobileMenu.classList.contains('show')) {

        closeMobile();

    } else {

        mobileMenu.classList.add('show');

        mobileToggle.setAttribute(
            'aria-expanded',
            'true'
        );

        mobileToggle.textContent = '×';

    }

});


// ==========================================
// 08. SERVICES DROPDOWN
// ==========================================

const dropdown = document.querySelector('.drop');

const dropdownButton = dropdown.querySelector('button');


function closeDropdown() {

    dropdown.classList.remove('open');

    dropdownButton.setAttribute(
        'aria-expanded',
        'false'
    );

}


dropdownButton.addEventListener('click', () => {

    const open = dropdown.classList.toggle('open');

    dropdownButton.setAttribute(

        'aria-expanded',

        String(open)

    );

});


// Close dropdown when clicking outside

document.addEventListener('click', e => {

    if (!dropdown.contains(e.target)) {

        closeDropdown();

    }


    if (e.target.closest('.mobile a')) {

        closeMobile();

    }


    // Automatic service selection in estimate form

    const a = e.target.closest('a[data-service-choice]');

    if (a) {

        document.querySelector('.final-form select').value =
            a.dataset.serviceChoice;

    }

});


// Escape key support

document.addEventListener('keydown', e => {

    if (e.key === 'Escape') {

        closeDropdown();

        closeMobile();

    }

});


document.querySelector(

    '.final-form button[type="submit"]'

).disabled = false;


// ==========================================
// 09. SMOOTH SINGLE-OPEN FAQ ACCORDION
// ==========================================

const faqItems = [

    ...document.querySelectorAll('#faq-slot .faq-item')

];


faqItems.forEach(item => {

    const button = item.querySelector('.faq-question');


    button.addEventListener('click', () => {

        const opening =
            !item.classList.contains('is-open');


        // Close all other FAQ items in both columns

        faqItems.forEach(other => {

            const open =
                other === item && opening;


            other.classList.toggle('is-open', open);


            other.querySelector('.faq-question')

                .setAttribute(

                    'aria-expanded',

                    String(open)

                );


            other.querySelector('.faq-answer')

                .setAttribute(

                    'aria-hidden',

                    String(!open)

                );

        });

    });

});


// ==========================================
// END OF WEBSITE JAVASCRIPT
// ==========================================
