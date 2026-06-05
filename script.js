/* ==========================================================================
   Royal Spice Restaurant - JavaScript Interactivity
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // Sticky Header and Active Link on Scroll
    // ==========================================================================
    const header = document.getElementById('header');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    const handleScroll = () => {
        // Sticky Header Toggle
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Active Link Highlighting
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Trigger on load in case page is refreshed halfway down

    // ==========================================================================
    // Mobile Drawer Navigation
    // ==========================================================================
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');

    const toggleMobileMenu = () => {
        mobileMenuToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        // Prevent body scroll when menu is active
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    };

    mobileMenuToggle.addEventListener('click', toggleMobileMenu);

    // Close mobile menu when a nav link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                toggleMobileMenu();
            }
        });
    });

    // ==========================================================================
    // Intersection Observer for Scroll Animations
    // ==========================================================================
    const revealItems = document.querySelectorAll('.reveal-item');
    
    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Animate once
            }
        });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
        root: null,
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealItems.forEach(item => {
        revealObserver.observe(item);
    });

    // ==========================================================================
    // Interactive Menu Filtering
    // ==========================================================================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const category = button.getAttribute('data-category');

            menuItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category');

                if (category === 'all' || itemCategory === category) {
                    item.style.display = 'flex';
                    // Trigger reflow to restart transition
                    void item.offsetWidth;
                    item.style.opacity = '1';
                    item.style.transform = 'translateY(0) scale(1)';
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'translateY(20px) scale(0.95)';
                    
                    // Delay setting display none to allow opacity fade out
                    const onTransitionEnd = (e) => {
                        if (e.propertyName === 'opacity' && item.style.opacity === '0') {
                            item.style.display = 'none';
                            item.removeEventListener('transitionend', onTransitionEnd);
                        }
                    };
                    item.addEventListener('transitionend', onTransitionEnd);
                }
            });
        });
    });

    // ==========================================================================
    // Testimonials Carousel (Auto-rotation & Dot Controls)
    // ==========================================================================
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    const dots = document.querySelectorAll('.carousel-dots .dot');
    let activeSlideIndex = 0;
    let slideTimer;

    const showSlide = (index) => {
        activeSlideIndex = index;
        
        testimonialCards.forEach(card => {
            card.style.transform = `translateX(-${activeSlideIndex * 100}%)`;
        });

        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === activeSlideIndex);
        });
    };

    const startSlideShow = () => {
        slideTimer = setInterval(() => {
            let nextIndex = activeSlideIndex + 1;
            if (nextIndex >= testimonialCards.length) {
                nextIndex = 0;
            }
            showSlide(nextIndex);
        }, 5000); // Shift every 5 seconds
    };

    const resetSlideShow = () => {
        clearInterval(slideTimer);
        startSlideShow();
    };

    // Attach click events to carousel dots
    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const index = parseInt(dot.getAttribute('data-index'), 10);
            showSlide(index);
            resetSlideShow();
        });
    });

    // Initialize Testimonials
    if (testimonialCards.length > 0) {
        showSlide(0);
        startSlideShow();
    }

    // ==========================================================================
    // Custom Lightbox Gallery (Without external libraries)
    // ==========================================================================
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightboxOverlay = document.getElementById('lightboxOverlay');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
    const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
    const lightboxNextBtn = document.getElementById('lightboxNextBtn');

    // Create image registry for navigation
    const galleryList = Array.from(galleryItems).map(item => {
        const img = item.querySelector('img');
        return {
            src: img.src,
            alt: img.alt || 'Royal Spice Gallery Image'
        };
    });

    let currentPhotoIndex = 0;

    const openLightbox = (index) => {
        currentPhotoIndex = index;
        const photo = galleryList[currentPhotoIndex];
        
        lightboxImage.src = photo.src;
        lightboxCaption.textContent = photo.alt;
        lightboxOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Stop scrolling background
    };

    const closeLightbox = () => {
        lightboxOverlay.classList.remove('active');
        document.body.style.overflow = '';
    };

    const navigateLightbox = (direction) => {
        currentPhotoIndex += direction;
        if (currentPhotoIndex >= galleryList.length) {
            currentPhotoIndex = 0;
        } else if (currentPhotoIndex < 0) {
            currentPhotoIndex = galleryList.length - 1;
        }
        
        const photo = galleryList[currentPhotoIndex];
        lightboxImage.src = photo.src;
        lightboxCaption.textContent = photo.alt;
    };

    // Gallery item click trigger
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            openLightbox(index);
        });
    });

    // Close and Nav clicks
    lightboxCloseBtn.addEventListener('click', closeLightbox);
    lightboxPrevBtn.addEventListener('click', () => navigateLightbox(-1));
    lightboxNextBtn.addEventListener('click', () => navigateLightbox(1));

    // Close on overlay backdrop click
    lightboxOverlay.addEventListener('click', (e) => {
        if (e.target === lightboxOverlay) {
            closeLightbox();
        }
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (!lightboxOverlay.classList.contains('active')) return;
        
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowRight') {
            navigateLightbox(1);
        } else if (e.key === 'ArrowLeft') {
            navigateLightbox(-1);
        }
    });

    // ==========================================================================
    // Reservation Modal Controls & Form Submissions
    // ==========================================================================
    const bookingModalOverlay = document.getElementById('bookingModalOverlay');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const bookTriggers = document.querySelectorAll('.btn-book-trigger');
    const successOverlay = document.getElementById('successOverlay');
    const successCloseBtn = document.getElementById('successCloseBtn');
    const successSummaryDetails = document.getElementById('successSummaryDetails');
    
    // Forms
    const contactReservationForm = document.getElementById('contactReservationForm');
    const modalReservationForm = document.getElementById('modalReservationForm');
    const newsletterForm = document.getElementById('newsletterForm');

    // Open booking modal
    bookTriggers.forEach(btn => {
        btn.addEventListener('click', () => {
            bookingModalOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            // Set minimum date to today
            const today = new Date().toISOString().split('T')[0];
            const dateInputs = document.querySelectorAll('input[type="date"]');
            dateInputs.forEach(input => {
                input.min = today;
            });
        });
    });

    // Close booking modal
    const closeModal = () => {
        bookingModalOverlay.classList.remove('active');
        if (!lightboxOverlay.classList.contains('active') && !successOverlay.classList.contains('active')) {
            document.body.style.overflow = '';
        }
    };

    modalCloseBtn.addEventListener('click', closeModal);
    bookingModalOverlay.addEventListener('click', (e) => {
        if (e.target === bookingModalOverlay) {
            closeModal();
        }
    });

    // Process reservation data and show success
    const handleReservationSubmit = (e, name, email, guests, date, time) => {
        e.preventDefault();
        
        // Hide modal if open
        closeModal();

        // Format Date for Summary
        const dateObj = new Date(date);
        const formattedDate = dateObj.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Set Details in Success Card
        successSummaryDetails.innerHTML = `
            <strong>Guest:</strong> ${name} <br>
            <strong>Party Size:</strong> ${guests} ${guests === '1' ? 'Guest' : 'Guests'} <br>
            <strong>Schedule:</strong> ${formattedDate} at ${time} <br>
            <strong>Email:</strong> ${email}
        `;

        // Open Success Overlay
        successOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Clear forms
        contactReservationForm.reset();
        modalReservationForm.reset();
    };

    // Submitting Contact Form
    contactReservationForm.addEventListener('submit', (e) => {
        const name = document.getElementById('formName').value;
        const email = document.getElementById('formEmail').value;
        const guests = document.getElementById('formGuests').value;
        const date = document.getElementById('formDate').value;
        const time = document.getElementById('formTime').value;

        handleReservationSubmit(e, name, email, guests, date, time);
    });

    // Submitting Modal Form
    modalReservationForm.addEventListener('submit', (e) => {
        const name = document.getElementById('modalName').value;
        const email = document.getElementById('modalEmail').value;
        const guests = document.getElementById('modalGuests').value;
        const date = document.getElementById('modalDate').value;
        const time = document.getElementById('modalTime').value;

        handleReservationSubmit(e, name, email, guests, date, time);
    });

    // Success close button
    successCloseBtn.addEventListener('click', () => {
        successOverlay.classList.remove('active');
        document.body.style.overflow = '';
    });

    // Newsletter Signup Handler
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailInput = newsletterForm.querySelector('input');
        const emailVal = emailInput.value;
        
        // Custom simple animation alert instead of standard alert
        const originalText = newsletterForm.innerHTML;
        newsletterForm.innerHTML = `<p class="gold-txt" style="font-size:0.9rem; padding: 6px 0;"><i class="fa-solid fa-circle-check"></i> Subscribed! Thank you for joining.</p>`;
        
        setTimeout(() => {
            newsletterForm.innerHTML = originalText;
            // re-bind listener as the innerHTML replacement wipes the event listener
            const newForm = document.getElementById('newsletterForm');
            newForm.addEventListener('submit', (e) => {
                e.preventDefault();
                newForm.innerHTML = `<p class="gold-txt" style="font-size:0.9rem; padding: 6px 0;"><i class="fa-solid fa-circle-check"></i> Already subscribed!</p>`;
            });
        }, 4000);
    });
});
