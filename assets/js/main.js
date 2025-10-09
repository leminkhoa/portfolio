/*==================== MAIN JAVASCRIPT ====================*/
(function() {
    'use strict';
  
    /*==================== SAFE LOCAL STORAGE ====================*/
    const storage = {
      get(key) {
        try {
          return localStorage.getItem(key);
        } catch (e) {
          console.warn('localStorage unavailable:', e);
          return null;
        }
      },
      set(key, value) {
        try {
          localStorage.setItem(key, value);
        } catch (e) {
          console.warn('localStorage unavailable:', e);
        }
      }
    };
  
    /*==================== DETECT INPUT METHOD ====================*/
    document.addEventListener('mousedown', () => {
      document.body.classList.add('using-mouse');
    });
  
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        document.body.classList.remove('using-mouse');
      }
    });
  
    /*==================== MENU SHOW Y HIDDEN ====================*/
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    const navClose = document.getElementById('nav-close');
  
    /*===== MENU SHOW =====*/
    if(navToggle){
      navToggle.addEventListener('click', () => {
        navMenu.classList.add('show-menu');
        navToggle.setAttribute('aria-expanded', 'true');
      });
    }
  
    /*===== MENU HIDDEN =====*/
    if(navClose){
      navClose.addEventListener('click', () => {
        navMenu.classList.remove('show-menu');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    }
  
    /*==================== REMOVE MENU MOBILE ====================*/
    const navLink = document.querySelectorAll('.nav__link');
  
    function linkAction(){
      const navMenu = document.getElementById('nav-menu');
      navMenu.classList.remove('show-menu');
      if(navToggle) {
        navToggle.setAttribute('aria-expanded', 'false');
      }
    }
    navLink.forEach(n => n.addEventListener('click', linkAction));
  
    /*==================== SKILLS TOGGLE (unified system) ====================*/
    document.addEventListener('DOMContentLoaded', function() {
      const skillHeaders = document.querySelectorAll('.skills__header');
      const allSkillContents = document.querySelectorAll('.skills__content');

      // Central function to set all sections to a specific state
      function setAllSectionsState(shouldBeOpen) {
        allSkillContents.forEach(content => {
          const header = content.querySelector('.skills__header');
          
          if (shouldBeOpen) {
            content.classList.add('skills__open');
            content.classList.remove('skills__close');
            if (header) {
              header.setAttribute('aria-expanded', 'true');
            }
          } else {
            content.classList.remove('skills__open');
            content.classList.add('skills__close');
            if (header) {
              header.setAttribute('aria-expanded', 'false');
            }
          }
        });
        
        // Force a reflow to ensure CSS transitions work properly
        allSkillContents.forEach(content => {
          content.offsetHeight; // Trigger reflow
        });
      }

      // Function to toggle a single skill section
      function toggleSkill(header) {
          const content = header.closest('.skills__content');
          
          if (!content) return; 

          const isCurrentlyOpen = content.classList.contains('skills__open');
          
          // Always control ALL sections using the central function
          const setAllSectionsState = window.setAllSectionsState;
          if (setAllSectionsState) {
            setAllSectionsState(!isCurrentlyOpen);
            console.log('Individual header clicked. Set all sections to:', !isCurrentlyOpen ? 'open' : 'closed');
          }

          // Update the toggle all button state after individual toggle
          setTimeout(() => {
            const updateToggleButtonState = window.updateToggleButtonState;
            if (updateToggleButtonState) {
              updateToggleButtonState();
            }
          }, 100);
      }

      // Attach event handlers to every header
      skillHeaders.forEach(header => {
          // Accessibility setup
          header.setAttribute('role', 'button');
          header.setAttribute('tabindex', '0');

          // Initialize ARIA state based on the initial HTML class
          const content = header.closest('.skills__content');
          if (content && content.classList.contains('skills__open')) {
              header.setAttribute('aria-expanded', 'true');
          } else {
              header.setAttribute('aria-expanded', 'false');
          }
          
          header.addEventListener('click', () => toggleSkill(header));
          
          // Handle keyboard accessibility
          header.addEventListener('keydown', function(e) {
              if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
                  e.preventDefault();
                  toggleSkill(header);
              }
          });
      });

      // Make the central function globally accessible
      window.setAllSectionsState = setAllSectionsState;
    });

    /*==================== SKILLS TOGGLE ALL ====================*/
    document.addEventListener('DOMContentLoaded', function() {
      const toggleAllBtn = document.getElementById('toggle-all-skills');
      const toggleAllIcon = document.getElementById('toggle-all-icon');
      const toggleAllText = document.getElementById('toggle-all-text');
      const allSkillContents = document.querySelectorAll('.skills__content');

      // Function to check if all sections are currently open
      function areAllSectionsOpen() {
        return Array.from(allSkillContents).every(content => 
          content.classList.contains('skills__open') && 
          !content.classList.contains('skills__close')
        );
      }

      // Function to update button state based on current sections state
      function updateToggleButtonState() {
        const allOpen = areAllSectionsOpen();
        
        if (allOpen) {
          // All are open, so button should show "Collapse All"
          toggleAllIcon.className = 'uil uil-compress-arrows';
          toggleAllText.textContent = 'Collapse All';
        } else {
          // Some or all are closed, so button should show "Expand All"
          toggleAllIcon.className = 'uil uil-expand-arrows-alt';
          toggleAllText.textContent = 'Expand All';
        }
      }

      // Make function globally accessible
      window.updateToggleButtonState = updateToggleButtonState;

      // Function to toggle all skill sections using central function
      function toggleAllSkills() {
        const allOpen = areAllSectionsOpen();
        console.log('Toggle all clicked. All sections open:', allOpen);
        
        // Use the central function to set all sections to the opposite state
        const setAllSectionsState = window.setAllSectionsState;
        if (setAllSectionsState) {
          setAllSectionsState(!allOpen);
          console.log('Set all sections to:', !allOpen ? 'open' : 'closed');
        }
        
        // Update button state after toggling
        setTimeout(updateToggleButtonState, 100);
      }

      // Add event listener
      if (toggleAllBtn) {
        toggleAllBtn.addEventListener('click', toggleAllSkills);
      }

      // Initialize button state
      updateToggleButtonState();
    });
  
    /*==================== QUALIFICATION TABS ====================*/
    const tabs = document.querySelectorAll('[data-target]');
    const tabContents = document.querySelectorAll('[data-content]');
  
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = document.querySelector(tab.getAttribute('data-target'));
        
        tabContents.forEach(tabContent => {
          tabContent.classList.remove('experience__active');
        });
        target.classList.add('experience__active');
  
        tabs.forEach(t => {
          t.classList.remove('experience__active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('experience__active');
        tab.setAttribute('aria-selected', 'true');
      });
    });
  
    /*==================== SCROLL SECTIONS ACTIVE LINK ====================*/
    const sections = document.querySelectorAll('section[id]');
  
    function scrollActive(){
      const scrollY = window.pageYOffset;
  
      sections.forEach(current => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 50;
        const sectionId = current.getAttribute('id');
        const navLink = document.querySelector('.nav__menu a[href*=' + sectionId + ']');
  
        if(navLink) {
          if(scrollY > sectionTop && scrollY <= sectionTop + sectionHeight){
            navLink.classList.add('active-link');
          } else {
            navLink.classList.remove('active-link');
          }
        }
      });
    }
  
    /*==================== CHANGE BACKGROUND HEADER ====================*/ 
    function scrollHeader(){
      const nav = document.getElementById('header');
      if(this.scrollY >= 80) {
        nav.classList.add('scroll-header');
      } else {
        nav.classList.remove('scroll-header');
      }
    }
  
    /*==================== SHOW SCROLL UP ====================*/ 
    function scrollUp(){
      const scrollUp = document.getElementById('scroll-up');
      if(scrollUp) {
        if(this.scrollY >= 560) {
          scrollUp.classList.add('show-scroll');
        } else {
          scrollUp.classList.remove('show-scroll');
        }
      }
    }
  
    /*==================== DEBOUNCE FUNCTION ====================*/
    function debounce(func, wait) {
      let timeout;
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout);
          func.apply(this, args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    }
  
    /*==================== APPLY DEBOUNCED SCROLL EVENTS ====================*/
    const debouncedScrollActive = debounce(scrollActive, 10);
    const debouncedScrollHeader = debounce(scrollHeader, 10);
    const debouncedScrollUp = debounce(scrollUp, 10);
  
    window.addEventListener('scroll', debouncedScrollActive, { passive: true });
    window.addEventListener('scroll', debouncedScrollHeader, { passive: true });
    window.addEventListener('scroll', debouncedScrollUp, { passive: true });
  
    /*==================== DARK LIGHT THEME ====================*/ 
    const themeButton = document.getElementById('theme-button');
    const darkTheme = 'dark-theme';
    const iconTheme = 'uil-sun';
  
    // Previously selected topic (if user selected)
    const selectedTheme = storage.get('selected-theme');
    const selectedIcon = storage.get('selected-icon');
  
    // We obtain the current theme that the interface has by validating the dark-theme class
    const getCurrentTheme = () => document.body.classList.contains(darkTheme) ? 'dark' : 'light';
    const getCurrentIcon = () => themeButton.classList.contains(iconTheme) ? 'uil-moon' : 'uil-sun';
  
    // We validate if the user previously chose a topic
    if (selectedTheme) {
      document.body.classList[selectedTheme === 'dark' ? 'add' : 'remove'](darkTheme);
      if(themeButton) {
        themeButton.classList[selectedIcon === 'uil-moon' ? 'add' : 'remove'](iconTheme);
      }
    } else {
      // Default to light theme
      document.body.classList.remove(darkTheme);
      document.body.classList.add('light-theme');
    }
  
    // Activate / deactivate the theme manually with the button
    if(themeButton) {
      themeButton.addEventListener('click', () => {
        // Add or remove the dark / icon theme
        document.body.classList.toggle(darkTheme);
        document.body.classList.toggle('light-theme');
        themeButton.classList.toggle(iconTheme);
        
        // We save the theme and the current icon that the user chose
        storage.set('selected-theme', getCurrentTheme());
        storage.set('selected-icon', getCurrentIcon());
      });
    }
  
    /*==================== INTERSECTION OBSERVER FOR ANIMATIONS ====================*/
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -100px 0px'
    };
  
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);
  
    // Observe elements for scroll animations
    document.addEventListener('DOMContentLoaded', () => {
      const animateElements = document.querySelectorAll('.animate-on-scroll');
      animateElements.forEach(el => observer.observe(el));
    });
  
    /*==================== TYPING ANIMATION ====================*/
    if(typeof Typed !== 'undefined') {
      const typed = new Typed('.home__subtitle', {
        strings: ['Senior Data Engineer', 'Cloud Architect', 'Data Platform Specialist'],
        typeSpeed: 100,
        backSpeed: 60,
        backDelay: 2000,
        loop: true
      });
    }
  
    /*==================== PARTICLE ANIMATION ====================*/
    class Particle {
      constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.animationId = null;
        this.init();
      }
  
      init() {
        this.resize();
        this.createParticles();
        this.animate();
        window.addEventListener('resize', () => this.resize());
      }
  
      resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
      }
  
      createParticles() {
        const particleCount = window.innerWidth < 768 ? 30 : 50;
        for (let i = 0; i < particleCount; i++) {
          this.particles.push({
            x: Math.random() * this.canvas.width,
            y: Math.random() * this.canvas.height,
            size: Math.random() * 3 + 1,
            speedX: (Math.random() - 0.5) * 2,
            speedY: (Math.random() - 0.5) * 2,
            opacity: Math.random() * 0.5 + 0.2
          });
        }
      }
  
      animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach(particle => {
          particle.x += particle.speedX;
          particle.y += particle.speedY;
          
          if (particle.x < 0 || particle.x > this.canvas.width) particle.speedX *= -1;
          if (particle.y < 0 || particle.y > this.canvas.height) particle.speedY *= -1;
          
          this.ctx.beginPath();
          this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          this.ctx.fillStyle = `rgba(102, 126, 234, ${particle.opacity})`;
          this.ctx.fill();
        });
        
        this.animationId = requestAnimationFrame(() => this.animate());
      }
  
      destroy() {
        if(this.animationId) {
          cancelAnimationFrame(this.animationId);
        }
      }
    }
  
    // Initialize particle animation
    let particleInstance = null;
    document.addEventListener('DOMContentLoaded', () => {
      // Don't show particles on mobile to save battery
      if(window.innerWidth > 768 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const canvas = document.createElement('canvas');
        canvas.style.position = 'fixed';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.zIndex = '-1';
        canvas.style.pointerEvents = 'none';
        document.body.appendChild(canvas);
        
        particleInstance = new Particle(canvas);
      }
    });
  
    /*==================== SKILLS PROGRESS ANIMATION ====================*/
    const animateSkills = () => {
      const skillsBars = document.querySelectorAll('.skills__percentage');
      
      const skillsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const skillBar = entry.target;
            const width = skillBar.style.width;
            skillBar.style.width = '0%';
            setTimeout(() => {
              skillBar.style.width = width;
            }, 200);
            skillsObserver.unobserve(entry.target);
          }
        });
      });
      
      skillsBars.forEach(bar => skillsObserver.observe(bar));
    };
  
    /*==================== SMOOTH SCROLLING ====================*/
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if(href === '#') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    });
  
    /*==================== NOTIFICATION SYSTEM ====================*/
    function showNotification(message, type = 'info') {
      // Remove existing notifications
      const existing = document.querySelector('.notification');
      if(existing) {
        existing.remove();
      }
  
      const notification = document.createElement('div');
      notification.className = `notification ${type}`;
      notification.textContent = message;
      notification.setAttribute('role', 'alert');
      notification.setAttribute('aria-live', 'polite');
      
      document.body.appendChild(notification);
      
      // Trigger animation
      setTimeout(() => {
        notification.classList.add('show');
      }, 100);
      
      // Auto remove after 5 seconds
      setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
          notification.remove();
        }, 300);
      }, 5000);
    }
  
    /*==================== FORM VALIDATION ====================*/
    const contactForm = document.querySelector('.contact__form');
    if (contactForm) {
      contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        try {
          // Get form inputs
          const inputs = contactForm.querySelectorAll('.contact__input');
          const name = inputs[0].value.trim();
          const email = inputs[1].value.trim();
          const subject = inputs[2].value.trim();
          const message = inputs[3].value.trim();
          
          // Validation
          if (!name || !email || !subject || !message) {
            showNotification('Please fill in all fields', 'warning');
            return;
          }
          
          // Email validation
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(email)) {
            showNotification('Please enter a valid email address', 'error');
            return;
          }
          
          // Show loading state
          const submitButton = contactForm.querySelector('.button');
          const originalText = submitButton.innerHTML;
          submitButton.disabled = true;
          submitButton.innerHTML = 'Sending...';
          
          // Simulate form submission (replace with actual API call)
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Success feedback
          showNotification('Thank you for your message! I will get back to you soon.', 'success');
          contactForm.reset();
          
          // Reset button
          submitButton.disabled = false;
          submitButton.innerHTML = originalText;
          
        } catch (error) {
          showNotification('Failed to send message. Please try again.', 'error');
          console.error('Form submission error:', error);
          
          // Reset button
          const submitButton = contactForm.querySelector('.button');
          submitButton.disabled = false;
        }
      });
      
      // Real-time validation feedback
      const emailInput = contactForm.querySelector('input[type="email"]');
      if(emailInput) {
        emailInput.addEventListener('blur', function() {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if(this.value && !emailRegex.test(this.value)) {
            this.setCustomValidity('Please enter a valid email address');
            this.reportValidity();
          } else {
            this.setCustomValidity('');
          }
        });
      }
    }
  
    /*==================== LOADING ANIMATION ====================*/
    window.addEventListener('load', () => {
      document.body.classList.add('loaded');
      document.body.classList.remove('loading');
      
      // Animate elements on load
      const animateElements = document.querySelectorAll('.home__title, .home__subtitle, .home__description');
      animateElements.forEach((el, index) => {
        setTimeout(() => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, index * 200);
      });
    });
  
    /*==================== CURSOR EFFECT ====================*/
    if(window.innerWidth > 768) {
      const cursor = document.createElement('div');
      cursor.className = 'cursor';
      document.body.appendChild(cursor);
  
      let mouseX = 0;
      let mouseY = 0;
      let cursorX = 0;
      let cursorY = 0;
  
      document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
      });
  
      // Smooth cursor movement
      function animateCursor() {
        const speed = 0.2;
        cursorX += (mouseX - cursorX) * speed;
        cursorY += (mouseY - cursorY) * speed;
        
        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';
        
        requestAnimationFrame(animateCursor);
      }
      animateCursor();
  
      document.addEventListener('mousedown', () => {
        cursor.classList.add('cursor-click');
      });
  
      document.addEventListener('mouseup', () => {
        cursor.classList.remove('cursor-click');
      });
  
      // Add hover effect for interactive elements
      const interactiveElements = document.querySelectorAll('a, button, .skills__header');
      interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
          cursor.style.transform = 'translate(-50%, -50%) scale(1.5)';
        });
        el.addEventListener('mouseleave', () => {
          cursor.style.transform = 'translate(-50%, -50%) scale(1)';
        });
      });
    }
  
    /*==================== INITIALIZE ALL ====================*/
    document.addEventListener('DOMContentLoaded', () => {
      animateSkills();
      
      // Add loading class to body
      document.body.classList.add('loading');
      
      // Remove loading class after page load
      window.addEventListener('load', () => {
        document.body.classList.remove('loading');
        document.body.classList.add('loaded');
      });
  
      // Initialize scroll reveal if available
      if(typeof ScrollReveal !== 'undefined') {
        const sr = ScrollReveal({
          origin: 'top',
          distance: '60px',
          duration: 2500,
          delay: 400,
        });
  
        sr.reveal('.home__data, .home__img, .section__title, .section__subtitle', {delay: 200});
        sr.reveal('.home__social-icon', {interval: 200});
        sr.reveal('.about__img, .about__data', {delay: 400});
        sr.reveal('.skills__content, .experience__data, .certifications__item', {interval: 200});
        sr.reveal('.contact__information, .contact__form', {delay: 400});
      }
    });
  
    /*==================== LAZY LOADING FOR IMAGES ====================*/
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if(img.dataset.src) {
              img.src = img.dataset.src;
              img.classList.remove('lazy');
              observer.unobserve(img);
            }
          }
        });
      });
  
      const images = document.querySelectorAll('img[data-src]');
      images.forEach(img => imageObserver.observe(img));
    }
  
    /*==================== PERFORMANCE MONITORING ====================*/
    if('PerformanceObserver' in window) {
      try {
        // Monitor Largest Contentful Paint
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          console.log('LCP:', lastEntry.renderTime || lastEntry.loadTime);
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
  
        // Monitor First Input Delay
        const fidObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach(entry => {
            console.log('FID:', entry.processingStart - entry.startTime);
          });
        });
        fidObserver.observe({ entryTypes: ['first-input'] });
      } catch(e) {
        console.warn('Performance monitoring not available:', e);
      }
    }
  
    /*==================== CLEANUP ON PAGE UNLOAD ====================*/
    window.addEventListener('beforeunload', () => {
      if(particleInstance) {
        particleInstance.destroy();
      }
    });
  
    /*==================== ACCESSIBILITY IMPROVEMENTS ====================*/
    // Skip to main content
    const skipLink = document.createElement('a');
    skipLink.href = '#home';
    skipLink.className = 'skip-link';
    skipLink.textContent = 'Skip to main content';
    document.body.insertBefore(skipLink, document.body.firstChild);
  
    // Announce page changes to screen readers
    function announcePageChange(message) {
      const announcement = document.createElement('div');
      announcement.setAttribute('role', 'status');
      announcement.setAttribute('aria-live', 'polite');
      announcement.className = 'visually-hidden';
      announcement.textContent = message;
      document.body.appendChild(announcement);
      
      setTimeout(() => {
        announcement.remove();
      }, 1000);
    }
  
    // Announce when sections come into view
    sections.forEach(section => {
      const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if(entry.isIntersecting) {
            const sectionName = entry.target.id;
            announcePageChange(`${sectionName} section`);
            sectionObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      
      sectionObserver.observe(section);
    });
  
    /*==================== HANDLE REDUCED MOTION PREFERENCE ====================*/
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    if(prefersReducedMotion.matches) {
      // Disable particles
      if(particleInstance) {
        particleInstance.destroy();
      }
      
      // Disable cursor effect
      const cursor = document.querySelector('.cursor');
      if(cursor) {
        cursor.remove();
      }
    }
  
    // Listen for changes in motion preference
    prefersReducedMotion.addEventListener('change', (e) => {
      if(e.matches) {
        if(particleInstance) {
          particleInstance.destroy();
        }
      } else {
        // Re-enable animations if needed
        location.reload();
      }
    });
  
  })();