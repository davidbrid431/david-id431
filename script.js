// ===== CONFIGURATION GLOBALE =====
gsap.registerPlugin(ScrollTrigger);

// ===== ÉTAT GLOBAL =====
let isInitialized = false;

// ===== INITIALISATION =====
function init() {
    if (isInitialized) return;

    console.log('🚀 Initialisation ARC Raiders...');

    // Nettoyer les anciennes instances
    ScrollTrigger.getAll().forEach(trigger => trigger.kill());

    // 1. ANIMATION DU LOGO
    animateLogo();

    // 2. ANIMATION DES TEXTES (TOUTES LES SECTIONS)
    animateAllTexts();

    // 3. GALERIE AVEC FREEZE
    initGallery();

    // 4. PARALLAXE
    initParallax();

    // 5. NAVIGATION DOTS
    initNavigationDots();

    isInitialized = true;

    // Rafraîchir après un délai
    setTimeout(() => {
        ScrollTrigger.refresh();
        console.log('✅ Toutes les animations sont initialisées');
    }, 100);
}

// ===== ANIMATION DU LOGO =====
function animateLogo() {
    const logo = document.querySelector('.logo');
    if (!logo) return;

    // Animation d'entrée
    gsap.fromTo(logo,
        {
            opacity: 0,
            scale: 0.95,
            y: 20
        },
        {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 1.5,
            ease: "power3.out",
            delay: 0.3
        }
    );

    // Animation au scroll
    gsap.to(logo, {
        opacity: 0.5,
        scale: 0.9,
        y: 100,
        ease: "power2.inOut",
        scrollTrigger: {
            trigger: "#section1",
            start: "top top",
            end: "bottom top",
            scrub: true,
            onLeaveBack: () => {
                // Réanimation quand on remonte
                gsap.to(logo, {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    duration: 0.8,
                    ease: "power2.out"
                });
            }
        }
    });
}

// ===== ANIMATION DE TOUS LES TEXTES =====
function animateAllTexts() {
    // Sections à animer
    const sections = [
        { id: 'section2', title: true, text: true },
        { id: 'section4', title: true, text: true },
        { id: 'section5', title: true, text: true }
    ];

    sections.forEach(section => {
        const sectionEl = document.getElementById(section.id);
        if (!sectionEl) return;

        const title = sectionEl.querySelector('.title');
        const text = sectionEl.querySelector('.text');

        // Animation du titre
        if (title && section.title) {
            gsap.fromTo(title,
                {
                    opacity: 0,
                    y: 40
                },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.9,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: sectionEl,
                        start: "top 85%",
                        end: "top 50%",
                        toggleActions: "play none none reverse"
                    }
                }
            );
        }

        // Animation du texte
        if (text && section.text) {
            gsap.fromTo(text,
                {
                    opacity: 0,
                    y: 30
                },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    delay: 0.2,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: sectionEl,
                        start: "top 80%",
                        end: "top 45%",
                        toggleActions: "play none none reverse"
                    }
                }
            );
        }
    });

    // Animation spéciale pour le titre de la galerie
    const galleryTitle = document.querySelector('#section3 .title');
    if (galleryTitle) {
        gsap.fromTo(galleryTitle,
            {
                opacity: 0,
                y: 40
            },
            {
                opacity: 1,
                y: 0,
                duration: 1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: "#section3",
                    start: "top 85%",
                    end: "top 60%",
                    toggleActions: "play none none none"
                }
            }
        );
    }
}

// ===== GALERIE AVEC FREEZE =====
function initGallery() {
    const gallerySection = document.getElementById('section3');
    const galleryTrack = document.querySelector('.gallery-track');
    const galleryWrapper = document.querySelector('.gallery-wrapper');

    if (!gallerySection || !galleryTrack || !galleryWrapper) {
        console.error('❌ Éléments galerie manquants');
        return;
    }

    // Calculer la distance de défilement
    const trackWidth = galleryTrack.scrollWidth;
    const wrapperWidth = galleryWrapper.offsetWidth;
    const scrollDistance = Math.max(0, trackWidth - wrapperWidth + 100);

    console.log(`🎨 Galerie: ${scrollDistance}px à défiler`);

    // Créer l'animation horizontale
    const galleryTween = gsap.to(galleryTrack, {
        x: -scrollDistance,
        ease: "none",
        paused: true
    });

    // Créer un spacer pour étendre la section
    const spacer = document.createElement('div');
    spacer.className = 'gallery-spacer';
    spacer.style.cssText = `
        position: absolute;
        top: 100%;
        left: 0;
        width: 100%;
        height: 200vh;
        pointer-events: none;
        visibility: hidden;
    `;
    gallerySection.appendChild(spacer);

    // ScrollTrigger pour l'effet freeze
    ScrollTrigger.create({
        trigger: gallerySection,
        start: "top top",
        end: "+=200%",
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.5,
        markers: false,
        onUpdate: (self) => {
            const progress = self.progress;

            // Défilement horizontal
            galleryTween.progress(progress);

            // Animation du titre
            const title = gallerySection.querySelector('.title');
            if (title) {
                gsap.to(title, {
                    opacity: 1 - (progress * 0.6),
                    y: -progress * 50,
                    scale: 1 - (progress * 0.05),
                    duration: 0.1
                });
            }

            // Mise à jour de l'indicateur
            const indicator = document.querySelector('.indicator-fill');
            if (indicator) {
                indicator.style.width = `${progress * 100}%`;
            }

            // Effet sur les images
            const images = galleryTrack.querySelectorAll('.gallery-item');
            images.forEach((img, index) => {
                const imgProgress = (progress * images.length) - index;
                if (imgProgress > 0 && imgProgress < 1) {
                    img.style.transform = `scale(${1 + imgProgress * 0.05})`;
                } else {
                    img.style.transform = 'scale(1)';
                }
            });
        },
        onEnter: () => {
            console.log('🎬 Entrée dans la galerie');
        },
        onLeave: () => {
            console.log('🚪 Sortie de la galerie');
        }
    });
}

// ===== PARALLAXE =====
function initParallax() {
    // Appliquer à toutes les sections sauf la galerie
    const sections = document.querySelectorAll('.section:not(.gallery-section)');

    sections.forEach(section => {
        gsap.to(section, {
            backgroundPositionY: '30%',
            ease: "none",
            scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8
            }
        });
    });
}

// ===== NAVIGATION DOTS =====
function initNavigationDots() {
    const dots = document.querySelectorAll('.nav-dot');
    const sections = document.querySelectorAll('.section');

    if (dots.length === 0 || sections.length === 0) return;

    // Navigation par clic
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            const targetSection = sections[index];
            if (targetSection) {
                // Scroll fluide
                window.scrollTo({
                    top: targetSection.offsetTop,
                    behavior: 'smooth'
                });

                // Animation du dot
                gsap.to(dot, {
                    scale: 1.4,
                    duration: 0.2,
                    yoyo: true,
                    repeat: 1
                });
            }
        });
    });

    // Mise à jour des dots actifs
    sections.forEach((section, index) => {
        ScrollTrigger.create({
            trigger: section,
            start: "top center",
            end: "bottom center",
            onToggle: (self) => {
                if (self.isActive && dots[index]) {
                    dots.forEach(d => d.classList.remove('active'));
                    dots[index].classList.add('active');
                }
            }
        });
    });
}

// ===== GESTION DES ÉVÉNEMENTS =====
document.addEventListener('DOMContentLoaded', () => {
    // Attendre que GSAP soit chargé
    if (typeof gsap === 'undefined') {
        console.error('❌ GSAP non chargé');
        loadFallback();
        return;
    }

    // Initialiser après un court délai
    setTimeout(init, 100);
});

// Redimensionnement
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        if (isInitialized && typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
            console.log('🔄 ScrollTrigger rafraîchi');
        }
    }, 250);
});

// Fallback si GSAP échoue
function loadFallback() {
    console.log('⚠️ Mode fallback activé');

    // Rendre tout visible
    document.querySelectorAll('.logo, .title, .text').forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'none';
    });

    // Navigation basique
    const dots = document.querySelectorAll('.nav-dot');
    const sections = document.querySelectorAll('.section');

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            sections[index]?.scrollIntoView({ behavior: 'smooth' });
        });
    });
}

// ===== DEBUG =====
window.debugARC = {
    refresh: () => ScrollTrigger.refresh(),
    showTriggers: () => ScrollTrigger.getAll().forEach(t => t.markers = true),
    hideTriggers: () => ScrollTrigger.getAll().forEach(t => t.markers = false)
};