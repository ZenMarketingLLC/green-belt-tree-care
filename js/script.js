
// ==========================================
// GREEN BELT TREE CARE
// COMPLETE WEBSITE JAVASCRIPT
// ==========================================

const reduceMotion = () =>
    matchMedia('(prefers-reduced-motion: reduce)').matches;


// 01. Local before/after gallery — no external image calls.
(() => {
    const gallery = document.querySelector('.gallery.g3');
    if (!gallery) return;
    const stage = gallery.querySelector('.gallery-feature-media');
    const copy = gallery.querySelector('.gallery-feature-copy');
    const buttons = [...gallery.querySelectorAll('[data-gallery-prev],[data-gallery-next]')];
    const titles = ['Courtyard tree care','Residential tree care','Tree canopy care','Evergreen tree care','Landscape shrub care'];
    const total = titles.length;
    const wrap = i => (i + total) % total;
    const path = (i, side) => `assets/Images/${String(i + 1).padStart(2,'0')}-${side}.webp`;
    const cache = new Map();
    let active = 0, busy = false, target = 0;
    const status = document.createElement('div');
    status.className = 'gb-gallery-status gb-loading-badge';
    status.setAttribute('role','status');
    stage.append(status);
    function load(src) {
        return new Promise((resolve,reject) => {
            const img = new Image();
            img.decoding = 'async';
            img.onload = async () => { try { await img.decode(); } catch (_) {} resolve(img); };
            img.onerror = () => reject(new Error('Missing local image: ' + src));
            img.src = src;
        });
    }
    function pair(i) {
        if (!cache.has(i)) {
            const promise = Promise.all([load(path(i,'before')),load(path(i,'after'))]);
            cache.set(i,promise);
            promise.catch(() => cache.delete(i));
        }
        return cache.get(i);
    }
    function bind(slide) {
        const panel = slide.querySelector('.gallery-compare');
        const input = panel.querySelector('input');
        let current = Number(input.value), goal = current, raf = 0;
        function tick() {
            current += (goal-current)*.55;
            if (Math.abs(goal-current)<.05) current=goal;
            panel.style.setProperty('--split',current+'%');
            raf = current === goal ? 0 : requestAnimationFrame(tick);
        }
        function set(value) {
            goal = Math.max(0,Math.min(100,value));
            if (reduceMotion()) { cancelAnimationFrame(raf); raf=0; current=goal; panel.style.setProperty('--split',goal+'%'); }
            else if (!raf) raf=requestAnimationFrame(tick);
        }
        function pointer(e) { const r=input.getBoundingClientRect(); input.value=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)); set(Number(input.value)); }
        input.addEventListener('input',()=>set(Number(input.value)));
        input.addEventListener('pointerdown',e=>{if (!e.isPrimary || e.button!==0) return; e.preventDefault(); input.focus({preventScroll:true}); input.setPointerCapture(e.pointerId); pointer(e);});
        input.addEventListener('pointermove',e=>{if(input.hasPointerCapture(e.pointerId)) pointer(e);});
        input.addEventListener('pointerup',e=>{if(input.hasPointerCapture(e.pointerId)){pointer(e);input.releasePointerCapture(e.pointerId);}});
    }
    function makeSlide(i,photos) {
        const slide=document.createElement('div'); slide.className='gb-project-slide';
        slide.innerHTML=`<div class="gallery-compare" style="--split:50%"><div class="gallery-media gb-after"></div><div class="gallery-before"><div class="gallery-media gb-before"></div></div><span class="gallery-tag left">BEFORE</span><span class="gallery-tag right">AFTER</span><div class="gallery-line"><b>↔</b></div><input type="range" min="0" max="100" step="0.1" value="50" aria-label="Compare before and after project ${i+1}"></div>`;
        for(const [n,side] of ['before','after'].entries()) { const img=photos[n].cloneNode(); img.alt=titles[i]+' '+side; img.width=photos[n].naturalWidth; img.height=photos[n].naturalHeight; slide.querySelector('.gb-'+side).append(img); }
        bind(slide); return slide;
    }
    const warm = i => pair(wrap(i)).catch(()=>{});
    function warmAdjacent() { warm(active+1); warm(active-1); }
    async function show(i) {
        if (busy || i===active) return;
        busy=true; stage.setAttribute('aria-busy','true');
        const old=stage.querySelector('.gb-project-slide');
        // Current photo stays visible while the next pair decodes.
        try {
            const photos=await pair(i);
            const next=makeSlide(i,photos); next.style.opacity='0'; stage.insertBefore(next,status);
            old.style.pointerEvents='none'; old.setAttribute('aria-hidden','true');
            const duration=reduceMotion()?0:450;
            const fade=next.animate([{opacity:0},{opacity:1}],{duration,easing:'ease-in-out',fill:'forwards'});
            await fade.finished.catch(()=>{});
            next.style.opacity='1'; fade.cancel(); old.remove(); active=i;
            copy.querySelector('h3').textContent=titles[i];
            copy.querySelector('.kicker').textContent='FEATURED PROJECT / '+String(i+1).padStart(2,'0');
            copy.querySelector('.gallery-controls span').textContent=String(i+1).padStart(2,'0')+' / '+String(total).padStart(2,'0');
            status.textContent=''; warmAdjacent();
        } catch(e) {status.textContent='Project photos unavailable. Please try again.'; target=active; }
        finally {busy=false; stage.setAttribute('aria-busy','false'); if(target!==active) show(target);}
    }
    bind(stage.querySelector('.gb-project-slide'));
    buttons.forEach(b=>b.addEventListener('click',()=>{target=wrap(target+(b.hasAttribute('data-gallery-prev')?-1:1));show(target);}));
    // Only prefetch gallery images when the visitor approaches this section.
    if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){io.disconnect();warmAdjacent();}},{rootMargin:'300px'});io.observe(stage);}
    else {window.addEventListener('load',warmAdjacent,{once:true});}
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


// Load the real map on demand, so Google never blocks the homepage.
function activateGbMap(){
    const map=document.getElementById('gb-location-map');
    if (!map) return;
    if(map.getAttribute('src')!==map.dataset.src) map.src=map.dataset.src;
    map.parentElement.classList.add('is-loaded');
}
document.querySelector('.gb-map-load')?.addEventListener('click',activateGbMap);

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

        map.dataset.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(areaCities[i][1]) + '&z=14&output=embed';
        activateGbMap();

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
