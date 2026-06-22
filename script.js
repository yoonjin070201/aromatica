document.addEventListener('DOMContentLoaded', () => {
    // 1. Sticky Header
    const header = document.querySelector('.site-header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 2. Hamburger Navigation Drawer
    const hamburgerBtn = document.querySelector('.hamburger-btn');
    const sideDrawer = document.getElementById('sideDrawer');
    const drawerOverlay = document.getElementById('drawerOverlay');

    function toggleMenu() {
        hamburgerBtn.classList.toggle('active');
        sideDrawer.classList.toggle('open');
        drawerOverlay.classList.toggle('active');
        
        // Prevent body scrolling when menu is open
        if (sideDrawer.classList.contains('open')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }

    hamburgerBtn.addEventListener('click', toggleMenu);
    drawerOverlay.addEventListener('click', toggleMenu);

    // Close drawer when clicking outside
    document.addEventListener('click', (e) => {
        const isClickInsideDrawer = sideDrawer.contains(e.target);
        const isClickInsideHamburger = hamburgerBtn.contains(e.target);
        
        if (!isClickInsideDrawer && !isClickInsideHamburger && sideDrawer.classList.contains('open')) {
            toggleMenu();
        }
    });

    // Close menu when links inside are clicked
    const drawerLinks = sideDrawer.querySelectorAll('a');
    drawerLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const target = link.getAttribute('href');
            
            if (sideDrawer.classList.contains('open')) {
                toggleMenu();
            }

            // Handle smooth scrolling for anchor links
            if (target && target.startsWith('#') && target !== '#') {
                e.preventDefault();
                setTimeout(() => {
                    const section = document.querySelector(target);
                    if (section) {
                        section.scrollIntoView({ behavior: 'smooth' });
                    }
                }, 300); // Wait for drawer closing animation
            }
        });
    });

    // 3. Hero Slider (aromatica1, 2, 3)
    const sliderSection = document.querySelector('.hero-slider-section');
    const dotsContainer = document.querySelector('.slider-dots');
    
    if (sliderSection && dotsContainer) {
        const slides = document.querySelectorAll('.slide');
        let currentSlide = 0;
        const slideInterval = 4000; // 4 seconds
        let sliderTimer = null;

        // Create Navigation Dots dynamically
        slides.forEach((_, idx) => {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (idx === 0) dot.classList.add('active');
            dot.addEventListener('click', () => goToSlide(idx));
            dotsContainer.appendChild(dot);
        });

        const dots = document.querySelectorAll('.dot');

        function updateSlideUI() {
            slides.forEach((slide, idx) => {
                if (idx === currentSlide) {
                    slide.classList.add('active');
                } else {
                    slide.classList.remove('active');
                }
            });

            dots.forEach((dot, idx) => {
                if (idx === currentSlide) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        }

        function nextSlide() {
            currentSlide = (currentSlide + 1) % slides.length;
            updateSlideUI();
        }

        function prevSlide() {
            currentSlide = (currentSlide - 1 + slides.length) % slides.length;
            updateSlideUI();
        }

        function goToSlide(index) {
            currentSlide = index;
            updateSlideUI();
            resetTimer();
        }

        function startTimer() {
            sliderTimer = setInterval(nextSlide, slideInterval);
        }

        function resetTimer() {
            clearInterval(sliderTimer);
            startTimer();
        }

        // Pause on Hover
        sliderSection.addEventListener('mouseenter', () => {
            clearInterval(sliderTimer);
        });
        sliderSection.addEventListener('mouseleave', () => {
            startTimer();
        });

        // Initialize slider timer
        startTimer();
    }

    // 4. Wishlist Toggle
    const wishlistButtons = document.querySelectorAll('.wishlist-btn');
    wishlistButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            btn.classList.toggle('active');
            
            // Nice micro-interaction effect
            if(btn.classList.contains('active')) {
                btn.style.transform = 'scale(1.2)';
                setTimeout(() => btn.style.transform = '', 200);
                showNotification("관심 상품에 등록되었습니다.");
            } else {
                showNotification("관심 상품이 취소되었습니다.");
            }
        });
    });

    // 5. Add to Cart Alert
    const cartButtons = document.querySelectorAll('.cart-btn');
    cartButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const productCard = btn.closest('.product-card');
            const productName = productCard.querySelector('.product-name').textContent.trim();
            showNotification(`[${productName}] 장바구니에 담겼습니다.`);
        });
    });

    // 6. Custom Notification Toast
    function showNotification(message) {
        // Remove existing toast if present
        const oldToast = document.querySelector('.toast-notification');
        if (oldToast) oldToast.remove();

        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        
        // Inline Toast styling to avoid css overhead
        Object.assign(toast.style, {
            position: 'fixed',
            bottom: '30px',
            left: '50%',
            transform: 'translateX(-50%) translateY(20px)',
            backgroundColor: '#004c32',
            color: '#ffffff',
            padding: '12px 24px',
            borderRadius: '0',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 10px 25px rgba(0,76,50,0.25)',
            zIndex: '2000',
            opacity: '0',
            transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
        });

        document.body.appendChild(toast);
        
        // Trigger reflow
        toast.offsetHeight;
        
        // Slide & Fade in
        toast.style.transform = 'translateX(-50%) translateY(0)';
        toast.style.opacity = '1';

        // Auto remove
        setTimeout(() => {
            toast.style.transform = 'translateX(-50%) translateY(20px)';
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 400);
        }, 2500);
    }

    // 7. Lazy Loading Animation for Product Cards
    const productCards = document.querySelectorAll('.product-card');
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    const productObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('lazy-loaded');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    productCards.forEach(card => {
        productObserver.observe(card);
        
        // Navigate to Product Detail Page
        card.addEventListener('click', (e) => {
            // Prevent navigation if action buttons (wishlist, cart) are clicked
            if (e.target.closest('.action-btn')) {
                return;
            }
            window.location.href = 'product.html';
        });
        card.style.cursor = 'pointer';
    });

    // 8. Search Overlay Toggle
    const searchBtn = document.getElementById('searchBtn');
    const searchOverlay = document.getElementById('searchOverlay');
    const searchCloseBtn = document.getElementById('searchCloseBtn');
    const searchInput = document.querySelector('.search-input');

    function toggleSearch() {
        searchOverlay.classList.toggle('active');
        if (searchOverlay.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
            setTimeout(() => searchInput.focus(), 100);
        } else {
            document.body.style.overflow = '';
            searchInput.value = ''; // Reset input when closing
        }
    }

    if (searchBtn && searchOverlay && searchCloseBtn) {
        searchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            toggleSearch();
        });
        
        searchCloseBtn.addEventListener('click', (e) => {
            e.preventDefault();
            toggleSearch();
        });
        
        // Close on ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && searchOverlay.classList.contains('active')) {
                toggleSearch();
            }
        });
    }

    // 9. Login Modal Toggle
    const userBtn = document.getElementById('userBtn');
    const loginModalOverlay = document.getElementById('loginModalOverlay');
    const loginCloseBtn = document.getElementById('loginCloseBtn');

    function toggleLoginModal() {
        loginModalOverlay.classList.toggle('active');
        if (loginModalOverlay.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }

    if (userBtn && loginModalOverlay && loginCloseBtn) {
        userBtn.addEventListener('click', (e) => {
            e.preventDefault();
            toggleLoginModal();
        });
        
        loginCloseBtn.addEventListener('click', (e) => {
            e.preventDefault();
            toggleLoginModal();
        });
        
        // Close when clicking outside the modal content
        loginModalOverlay.addEventListener('click', (e) => {
            if (e.target === loginModalOverlay) {
                toggleLoginModal();
            }
        });

        // Close on ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && loginModalOverlay.classList.contains('active')) {
                toggleLoginModal();
            }
        });
    }
});
