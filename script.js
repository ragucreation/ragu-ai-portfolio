document.addEventListener('DOMContentLoaded', () => {
    // 1. Video Player Custom Controls (Unmute & Mute background video)
    const video = document.getElementById('resume-video');
    const unmuteBtn = document.getElementById('unmute-btn');

    if (video && unmuteBtn) {
        unmuteBtn.addEventListener('click', () => {
            if (video.muted) {
                video.muted = false;
                unmuteBtn.querySelector('span').innerText = 'Mute Video';
                // Change SVG icon to muted/cross speaker
                unmuteBtn.querySelector('svg').innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>';
            } else {
                video.muted = true;
                unmuteBtn.querySelector('span').innerText = 'Unmute Video';
                // Change SVG icon to unmuted waves speaker
                unmuteBtn.querySelector('svg').innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>';
            }
        });
    }

    // 2. Scroll Reveal Animations using IntersectionObserver
    const revealElements = document.querySelectorAll('.reveal');
    
    // Initialize matrix canvas once on DOM load
    initMatrixCanvas();
    init3DTilt();
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // If it is the about section, trigger scramble and count-up effects
                if (entry.target.id === 'about') {
                    const title = entry.target.querySelector('.section-title');
                    if (title) {
                        scrambleText(title, 2200);
                    }
                    const labText = entry.target.querySelector('.about-lab-title');
                    if (labText) {
                        scrambleText(labText, 2500);
                    }
                    const statusText = entry.target.querySelector('.about-system-status');
                    if (statusText) {
                        scrambleText(statusText, 3000);
                    }
                    
                    // Trigger stats numbers count-up
                    animateStatsCountUp(entry.target);
                }
                
                observer.unobserve(entry.target); // Reveal once
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    // 3. Project Filter Logic
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');
            
            // First, trigger scale down and fade out for all cards to prepare
            projectCards.forEach(card => {
                card.classList.add('filter-transition');
                card.style.opacity = '0';
                card.style.transform = 'scale(0.9) translateY(15px)';
            });

            // Wait for fade out, then toggle display and stagger reveal the matching ones
            setTimeout(() => {
                let showIndex = 0;
                projectCards.forEach(card => {
                    const category = card.getAttribute('data-category');
                    
                    if (filterValue === 'all' || category === filterValue) {
                        card.style.display = 'flex';
                        // Small layout reflow delay
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1) translateY(0)';
                        }, 50 + (showIndex * 80)); // Staggered entry wave
                        showIndex++;
                    } else {
                        card.style.display = 'none';
                    }
                });
            }, 250);
        });
    });

    // 4. Scroll Active Navigation Link & Header Scroll Class
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        const scrollVal = window.scrollY;

        // 1. Sticky Header effect
        if (scrollVal > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // 2. Parallax scroll effect for Hero video and content (desktop only)
        if (window.innerWidth > 768 && scrollVal <= window.innerHeight) {
            const heroVideo = document.getElementById('resume-video');
            const heroPanel = document.querySelector('.hero-glass-panel');
            if (heroVideo) {
                heroVideo.style.transform = `translateY(${scrollVal * 0.3}px)`;
            }
            if (heroPanel) {
                heroPanel.style.transform = `translateY(${scrollVal * 0.12}px)`;
                heroPanel.style.opacity = Math.max(0, 1 - (scrollVal / (window.innerHeight * 0.75)));
            }
        }

        // 3. Parallax scroll effect for Skills Cards (desktop only, once active)
        if (window.innerWidth > 768) {
            const skillsSection = document.getElementById('skills');
            if (skillsSection && skillsSection.classList.contains('active')) {
                const skillCards = document.querySelectorAll('.skill-category');
                const sectionTop = skillsSection.offsetTop;
                const sectionHeight = skillsSection.clientHeight;
                
                if (scrollVal + window.innerHeight > sectionTop && scrollVal < sectionTop + sectionHeight) {
                    const relativeScroll = scrollVal - sectionTop;
                    skillCards.forEach((card, index) => {
                        const factor = (index % 2 === 0) ? 0.05 : -0.05;
                        // Avoid overriding mouse hover 3D transforms by only updating if not hovered
                        if (!card.matches(':hover')) {
                            card.style.transform = `translateY(${relativeScroll * factor}px)`;
                        }
                    });
                }
            }
        }

        // Highlight Active Link
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        if (currentSectionId) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${currentSectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });

    // 5. Mobile Responsive Navigation Menu Toggle
    const menuBtn = document.getElementById('menu-btn');
    const navLinksList = document.getElementById('nav-links');
 
    if (menuBtn && navLinksList) {
        menuBtn.addEventListener('click', () => {
            navLinksList.style.display = navLinksList.style.display === 'flex' ? 'none' : 'flex';
            // Toggle hamburger icon animation
            menuBtn.classList.toggle('open');
        });
 
        // Close menu when a link is clicked (on mobile view)
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 768) {
                    navLinksList.style.display = 'none';
                    menuBtn.classList.remove('open');
                }
            });
        });
    }

    // --- Profile Section Animation Helpers ---

    // 1. Text Scramble Animation
    function scrambleText(element, duration = 1500) {
        const originalText = element.getAttribute('data-original-text') || element.innerText;
        if (!element.getAttribute('data-original-text')) {
            element.setAttribute('data-original-text', originalText);
        }
        const chars = '0123456789//_+-*[]{}%:?';
        const start = performance.now();
        
        function update(time) {
            const elapsed = time - start;
            const progress = Math.min(elapsed / duration, 1);
            
            let currentText = '';
            for (let i = 0; i < originalText.length; i++) {
                if (originalText[i] === ' ') {
                    currentText += ' ';
                } else if (i < progress * originalText.length) {
                    currentText += originalText[i];
                } else {
                    currentText += chars[Math.floor(Math.random() * chars.length)];
                }
            }
            element.innerText = currentText;
            
            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                element.innerText = originalText;
            }
        }
        requestAnimationFrame(update);
    }

    // 2. Stats Numeric Count-Up Animation
    function animateStatsCountUp(section) {
        const statNums = section.querySelectorAll('.stat-num');
        statNums.forEach(statNum => {
            const target = parseInt(statNum.getAttribute('data-target'), 10);
            if (isNaN(target)) return;
            
            const duration = 2000; // 2 seconds count up
            const start = performance.now();
            
            function update(time) {
                const elapsed = time - start;
                const progress = Math.min(elapsed / duration, 1);
                
                // Quadratic out easing
                const easeProgress = progress * (2 - progress);
                const currentVal = Math.floor(easeProgress * target);
                
                statNum.innerText = currentVal + '+';
                
                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    statNum.innerText = target + '+';
                }
            }
            requestAnimationFrame(update);
        });
    }

    // 3. Matrix Dotted Canvas Animation overlay inside graphic block
    function initMatrixCanvas() {
        const canvas = document.getElementById('about-matrix-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        const resize = () => {
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;
        };
        resize();
        
        // Resize observer to handle dynamic layout sizing
        const resizeObserver = new ResizeObserver(() => {
            resize();
            initDots();
        });
        resizeObserver.observe(canvas.parentElement);
        
        let dots = [];
        const spacing = 20;
        let cols = 0;
        let rows = 0;
        
        function initDots() {
            dots = [];
            cols = Math.ceil(canvas.width / spacing);
            rows = Math.ceil(canvas.height / spacing);
            
            for (let c = 0; c < cols; c++) {
                for (let r = 0; r < rows; r++) {
                    dots.push({
                        x: c * spacing + spacing/2,
                        y: r * spacing + spacing/2,
                        alpha: Math.random() * 0.3 + 0.05,
                        targetAlpha: Math.random() * 0.3 + 0.05,
                        speed: 0.005 + Math.random() * 0.015
                    });
                }
            }
        }
        
        initDots();
        
        let active = false;
        
        function animate() {
            if (!active) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw grid lines very faintly
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
            ctx.lineWidth = 1;
            for (let c = 0; c < cols; c++) {
                ctx.beginPath();
                ctx.moveTo(c * spacing + spacing/2, 0);
                ctx.lineTo(c * spacing + spacing/2, canvas.height);
                ctx.stroke();
            }
            for (let r = 0; r < rows; r++) {
                ctx.beginPath();
                ctx.moveTo(0, r * spacing + spacing/2);
                ctx.lineTo(canvas.width, r * spacing + spacing/2);
                ctx.stroke();
            }
            
            // Draw pulsing dots
            dots.forEach(dot => {
                if (Math.abs(dot.alpha - dot.targetAlpha) < 0.01) {
                    dot.targetAlpha = Math.random() * 0.45 + 0.05;
                }
                dot.alpha += (dot.targetAlpha - dot.alpha) * dot.speed;
                
                ctx.fillStyle = `rgba(255, 255, 255, ${dot.alpha})`;
                ctx.beginPath();
                ctx.arc(dot.x, dot.y, 1.2, 0, Math.PI * 2);
                ctx.fill();
            });
            
            requestAnimationFrame(animate);
        }
        
        // Listen to active class on section
        const aboutSection = document.getElementById('about');
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    active = true;
                    animate();
                } else {
                    active = false;
                }
            });
        }, { threshold: 0.05 });
        
        sectionObserver.observe(aboutSection);
    }
 
    // 4. Interactive 3D perspective tilt on hover with cursor tracking
    function init3DTilt() {
        const cards = document.querySelectorAll('.skill-category, .project-card, .cert-card');
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = ((centerY - y) / centerY) * 12; // Max 12 degrees X
                const rotateY = ((x - centerX) / centerX) * 12; // Max 12 degrees Y
                
                card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px) scale(1.02)`;
                card.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.08)';
                card.style.borderColor = 'var(--border-hover)';
                
                // Track mouse coordinates for border shine highlights
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)';
                card.style.boxShadow = '';
                card.style.borderColor = '';
            });
        });
    }

    // 5. Custom Cursor logic
    function initCustomCursor() {
        const cursor = document.querySelector('.custom-cursor');
        const cursorDot = document.querySelector('.custom-cursor-dot');
        if (!cursor || !cursorDot) return;

        document.addEventListener('mousemove', (e) => {
            cursor.style.left = `${e.clientX}px`;
            cursor.style.top = `${e.clientY}px`;
            cursorDot.style.left = `${e.clientX}px`;
            cursorDot.style.top = `${e.clientY}px`;
        });

        const clickables = document.querySelectorAll(
            'a, button, .btn, .social-btn, .filter-btn, .skill-tag, .back-to-top, .project-card, .skill-category, .cert-card'
        );
        clickables.forEach(item => {
            item.addEventListener('mouseenter', () => {
                cursor.classList.add('hover');
                cursorDot.classList.add('hover');
            });
            item.addEventListener('mouseleave', () => {
                cursor.classList.remove('hover');
                cursorDot.classList.remove('hover');
            });
        });
    }

    initCustomCursor();
});
