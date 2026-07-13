/**
 * Wheelchair India — script.js
 * Vanilla JS, zero dependencies.
 *
 * Features:
 *  1. Sticky header shadow on scroll
 *  2. Hero parallax
 *  3. Mega-menu (hover + keyboard)
 *  4. Mobile drawer (hamburger)
 *  5. Scroll animations (IntersectionObserver)
 *  6. Category tabs
 *  7. Testimonial carousel (auto-play + swipe)
 *  8. Cart badge (Add to Cart)
 *  9. Wishlist toggle
 * 10. Newsletter form
 * 11. Search overlay
 */

(function () {
  'use strict';

  /* ============================================================
     UTILITY HELPERS
  ============================================================ */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ============================================================
     1. STICKY HEADER SHADOW ON SCROLL
  ============================================================ */
  (function initStickyHeader() {
    const header = $('#site-header');
    if (!header) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        header.classList.toggle('scrolled', !entry.isIntersecting);
      },
      { threshold: 0, rootMargin: `-${header.offsetHeight}px 0px 0px 0px` }
    );

    const hero = $('#hero');
    if (hero) observer.observe(hero);
  })();

  /* ============================================================
     2. HERO PARALLAX
  ============================================================ */
  (function initParallax() {
    const bg = $('#hero-parallax');
    if (!bg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const heroH = bg.parentElement.offsetHeight;
          if (scrollY < heroH) {
            bg.style.transform = `translateY(${scrollY * 0.35}px)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
  })();

  /* ============================================================
     3. MEGA-MENU (hover + keyboard)
  ============================================================ */
  (function initMegaMenu() {
    const megaItem = $('#nav-products');
    const megaTrigger = $('#nav-products-trigger');
    const megaMenu = $('#mega-menu');
    if (!megaItem || !megaTrigger || !megaMenu) return;

    let closeTimer = null;

    const openMenu = () => {
      clearTimeout(closeTimer);
      megaItem.classList.add('mega-open');
      megaTrigger.setAttribute('aria-expanded', 'true');
    };

    const closeMenu = () => {
      closeTimer = setTimeout(() => {
        megaItem.classList.remove('mega-open');
        megaTrigger.setAttribute('aria-expanded', 'false');
      }, 120);
    };

    megaItem.addEventListener('mouseenter', openMenu);
    megaItem.addEventListener('mouseleave', closeMenu);
    megaMenu.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    megaMenu.addEventListener('mouseleave', closeMenu);

    // Keyboard: open on Enter/Space, close on Escape
    megaTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const isOpen = megaItem.classList.contains('mega-open');
        isOpen ? closeMenu() : openMenu();
      }
      if (e.key === 'Escape') closeMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  })();

  /* ============================================================
     4. MOBILE DRAWER
  ============================================================ */
  (function initMobileDrawer() {
    const hamburger = $('#hamburger');
    const drawer = $('#mobile-drawer');
    const overlay = $('#drawer-overlay');
    const closeBtn = $('#drawer-close');
    if (!hamburger || !drawer) return;

    const openDrawer = () => {
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      hamburger.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };

    const closeDrawer = () => {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    hamburger.addEventListener('click', () => {
      const isOpen = drawer.classList.contains('open');
      isOpen ? closeDrawer() : openDrawer();
    });

    overlay?.addEventListener('click', closeDrawer);
    closeBtn?.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer();
    });

    // Close drawer when a mobile nav link is clicked
    $$('.mobile-nav-link', drawer).forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
  })();

  /* ============================================================
     5. SCROLL ANIMATIONS (IntersectionObserver)
  ============================================================ */
  (function initScrollAnimations() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Reveal everything instantly for reduced-motion users
      $$('[data-animate]').forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const delay = parseInt(el.dataset.delay || '0', 10);
            setTimeout(() => el.classList.add('is-visible'), delay);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.12 }
    );

    $$('[data-animate]').forEach((el) => observer.observe(el));
  })();

  /* ============================================================
     6. CATEGORY TABS
  ============================================================ */
  (function initTabs() {
    const tabBtns = $$('.tab-btn');
    const tabPanels = $$('.tab-panel');
    if (!tabBtns.length) return;

    const activateTab = (targetBtn) => {
      const targetId = targetBtn.getAttribute('aria-controls');

      tabBtns.forEach((btn) => {
        const isActive = btn === targetBtn;
        btn.classList.toggle('tab-btn--active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
      });

      tabPanels.forEach((panel) => {
        const isTarget = panel.id === targetId;
        panel.hidden = !isTarget;
        if (isTarget) {
          panel.classList.add('tab-panel--active');
          // Re-trigger scroll animations for newly visible cards
          $$('[data-animate]', panel).forEach((el) => {
            el.classList.remove('is-visible');
            setTimeout(() => {
              const delay = parseInt(el.dataset.delay || '0', 10);
              setTimeout(() => el.classList.add('is-visible'), delay);
            }, 50);
          });
        } else {
          panel.classList.remove('tab-panel--active');
        }
      });
    };

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => activateTab(btn));

      // Arrow key navigation
      btn.addEventListener('keydown', (e) => {
        const currentIdx = tabBtns.indexOf(btn);
        let targetIdx = null;
        if (e.key === 'ArrowRight') targetIdx = (currentIdx + 1) % tabBtns.length;
        if (e.key === 'ArrowLeft')  targetIdx = (currentIdx - 1 + tabBtns.length) % tabBtns.length;
        if (targetIdx !== null) {
          e.preventDefault();
          activateTab(tabBtns[targetIdx]);
          tabBtns[targetIdx].focus();
        }
      });
    });
  })();

  /* ============================================================
     7. TESTIMONIAL CAROUSEL
  ============================================================ */
  (function initCarousel() {
    const track = $('#testimonials-track');
    const dots = $$('.carousel-dot');
    const prevBtn = $('#carousel-prev');
    const nextBtn = $('#carousel-next');
    if (!track) return;

    const cards = $$('.testimonial-card', track);
    let current = 0;
    let autoTimer = null;
    let touchStartX = 0;

    const getVisibleCount = () => {
      if (window.innerWidth <= 1024) return 1;
      return cards.length; // all visible in grid at desktop
    };

    const isDesktop = () => window.innerWidth > 1024;

    const goTo = (index) => {
      current = (index + cards.length) % cards.length;

      if (!isDesktop()) {
        // On mobile/tablet: slide the track
        track.style.transform = `translateX(-${current * 100}%)`;
      } else {
        track.style.transform = '';
      }

      // Highlight active card on desktop
      cards.forEach((card, i) => {
        card.style.opacity = isDesktop() ? '1' : (i === current ? '1' : '0.4');
      });

      dots.forEach((dot, i) => {
        dot.classList.toggle('carousel-dot--active', i === current);
      });
    };

    const startAuto = () => {
      autoTimer = setInterval(() => goTo(current + 1), 5000);
    };
    const stopAuto = () => clearInterval(autoTimer);

    prevBtn?.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });
    nextBtn?.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        stopAuto();
        goTo(parseInt(dot.dataset.index, 10));
        startAuto();
      });
    });

    // Touch swipe
    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 50) {
        stopAuto();
        goTo(diff > 0 ? current + 1 : current - 1);
        startAuto();
      }
    }, { passive: true });

    // Pause on hover
    track.addEventListener('mouseenter', stopAuto);
    track.addEventListener('mouseleave', startAuto);

    window.addEventListener('resize', () => goTo(current), { passive: true });

    goTo(0);
    startAuto();
  })();

  /* ============================================================
     8. CART BADGE
  ============================================================ */
  (function initCart() {
    const badge = $('#cart-badge');
    if (!badge) return;

    // Load saved count from localStorage
    let count = parseInt(localStorage.getItem('wi_cart_count') || '0', 10);
    const updateBadge = () => {
      badge.textContent = count;
      badge.style.transform = count > 0 ? 'scale(1)' : 'scale(0)';
      badge.style.transition = 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)';
    };
    updateBadge();

    // Listen to all Add to Cart buttons
    $$('[id^="cart-"]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const card = e.currentTarget.closest('.product-card');
        const name = card ? ($('.product-card__name', card)?.textContent || 'item') : 'item';

        count++;
        localStorage.setItem('wi_cart_count', count);
        updateBadge();

        // Bounce animation on badge
        badge.animate(
          [{ transform: 'scale(1.6)' }, { transform: 'scale(1)' }],
          { duration: 280, easing: 'cubic-bezier(0.34,1.56,0.64,1)' }
        );

        // Temporary button feedback
        const originalText = btn.textContent;
        btn.textContent = '✓ Added!';
        btn.style.background = 'var(--green)';
        btn.disabled = true;
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.disabled = false;
        }, 1400);
      });
    });
  })();

  /* ============================================================
     9. WISHLIST TOGGLE
  ============================================================ */
  (function initWishlist() {
    $$('[id^="wish-"]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        btn.classList.toggle('active');
        const svg = btn.querySelector('svg');
        if (svg) {
          const isActive = btn.classList.contains('active');
          svg.style.fill = isActive ? '#C0392B' : 'none';
          svg.style.stroke = isActive ? '#C0392B' : 'currentColor';
          btn.animate(
            [{ transform: 'scale(1.4)' }, { transform: 'scale(1)' }],
            { duration: 260, easing: 'cubic-bezier(0.34,1.56,0.64,1)' }
          );
        }
      });
    });
  })();

  /* ============================================================
     10. NEWSLETTER FORM
  ============================================================ */
  (function initNewsletter() {
    const form = $('#newsletter-form');
    const input = $('#newsletter-email');
    const successMsg = $('#newsletter-success');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = input.value.trim();

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        input.style.borderBottom = '2px solid var(--red)';
        input.focus();
        setTimeout(() => { input.style.borderBottom = ''; }, 2000);
        return;
      }

      // Simulate successful submission
      form.querySelector('.newsletter__input-group').style.display = 'none';
      form.querySelector('.newsletter__privacy').style.display = 'none';
      if (successMsg) {
        successMsg.hidden = false;
        successMsg.style.animation = 'tabFadeIn 0.4s ease both';
      }
    });
  })();

  /* ============================================================
     11. SEARCH OVERLAY
  ============================================================ */
  (function initSearch() {
    const openBtn = $('#btn-search');
    const overlay = $('#search-overlay');
    const closeBtn = $('#search-close');
    const backdrop = $('#search-backdrop');
    const searchInput = $('#search-input');
    if (!openBtn || !overlay) return;

    const openSearch = () => {
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      setTimeout(() => searchInput?.focus(), 100);
    };

    const closeSearch = () => {
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      openBtn.focus();
    };

    openBtn.addEventListener('click', openSearch);
    closeBtn?.addEventListener('click', closeSearch);
    backdrop?.addEventListener('click', closeSearch);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) closeSearch();
    });

    // Focus trap
    overlay.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const focusable = $$('button, input, a[href]', overlay);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  })();

  /* ============================================================
     12. MOBILE CATEGORY CHIP → TAB ROUTING
  ============================================================ */
  (function initCategoryChips() {
    const chips = $$('.cat-chip[data-tab-target]');
    if (!chips.length) return;

    // Reuse the existing activateTab function by dispatching clicks on tab buttons
    const activateChip = (activeChip) => {
      chips.forEach((c) => c.classList.remove('active'));
      // Also remove active from chips without tab targets (Walkers, Retro-Fit)
      $$('.cat-chip').forEach((c) => c.classList.remove('active'));
      activeChip.classList.add('active');

      const tabBtnId = activeChip.dataset.tabTarget;
      if (tabBtnId) {
        const tabBtn = document.getElementById(tabBtnId);
        if (tabBtn) tabBtn.click();
      }

      // On mobile, scroll the products section into view smoothly
      const productsSection = $('#products');
      if (productsSection && window.innerWidth <= 768) {
        const headerH = document.getElementById('site-header')?.offsetHeight || 72;
        const top = productsSection.getBoundingClientRect().top + window.scrollY - headerH - 8;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    };

    chips.forEach((chip) => {
      chip.addEventListener('click', () => activateChip(chip));
    });

    // Chips without data-tab-target (Walkers, Retro-Fit) just get visual active state
    $$('.cat-chip:not([data-tab-target])').forEach((chip) => {
      chip.addEventListener('click', () => {
        $$('.cat-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
      });
    });
  })();

  /* ============================================================
     13. BACK-TO-TOP FAB
  ============================================================ */
  (function initBackToTop() {
    const fab = $('#back-to-top-fab');
    if (!fab) return;

    const SHOW_AFTER_PX = 400;
    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          fab.classList.toggle('visible', window.scrollY > SHOW_AFTER_PX);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    fab.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // Briefly animate the icon upward on click
      fab.animate(
        [{ transform: 'translateY(-4px) scale(1.1)' }, { transform: 'translateY(0) scale(1)' }],
        { duration: 300, easing: 'cubic-bezier(0.34,1.56,0.64,1)' }
      );
    });
  })();

  /* ============================================================
     14. CHAT OPTIONS FAB & LIVE CHAT WIDGET
  ============================================================ */
  (function initChatWidget() {
    const container = $('#chat-fab-container');
    const mainFab = $('#chat-main-fab');
    const liveChatBtn = $('#chat-opt-live');
    const chatWidget = $('#live-chat-widget');
    const closeWidgetBtn = $('#live-chat-close');
    const chatForm = $('#live-chat-form');
    const chatInput = $('#live-chat-input');
    const chatMessages = $('#live-chat-messages');
    const suggestions = $('#live-chat-suggestions');

    if (!container || !mainFab) return;

    // Toggle menu on click
    mainFab.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = container.classList.contains('open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    const openMenu = () => {
      container.classList.add('open');
      mainFab.setAttribute('aria-expanded', 'true');
    };

    const closeMenu = () => {
      container.classList.remove('open');
      mainFab.setAttribute('aria-expanded', 'false');
    };

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!container.contains(e.target) && !chatWidget.contains(e.target)) {
        closeMenu();
      }
    });

    // Close menu on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMenu();
        closeChat();
      }
    });

    // Open Live Chat Widget
    liveChatBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMenu();
      openChat();
    });

    const openChat = () => {
      chatWidget.classList.add('open');
      chatWidget.setAttribute('aria-hidden', 'false');
      chatInput?.focus();
    };

    const closeChat = () => {
      chatWidget.classList.remove('open');
      chatWidget.setAttribute('aria-hidden', 'true');
    };

    closeWidgetBtn?.addEventListener('click', closeChat);

    // Helpers to create and append messages
    const getFormattedTime = () => {
      return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const appendMessage = (text, sender) => {
      const msgDiv = document.createElement('div');
      msgDiv.className = `chat-msg chat-msg--${sender}`;

      const textDiv = document.createElement('div');
      textDiv.className = 'chat-msg__text';
      textDiv.textContent = text;

      const timeSpan = document.createElement('span');
      timeSpan.className = 'chat-msg__time';
      timeSpan.textContent = getFormattedTime();

      msgDiv.appendChild(textDiv);
      msgDiv.appendChild(timeSpan);
      chatMessages.appendChild(msgDiv);

      // Scroll to bottom
      chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    // Typing indicator helper
    const showTypingIndicator = () => {
      const typingDiv = document.createElement('div');
      typingDiv.className = 'chat-msg chat-msg--agent chat-msg--typing';
      typingDiv.id = 'chat-typing-indicator';

      const textDiv = document.createElement('div');
      textDiv.className = 'chat-msg__text';
      textDiv.innerHTML = '<span></span><span></span><span></span>';

      typingDiv.appendChild(textDiv);
      chatMessages.appendChild(typingDiv);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    const removeTypingIndicator = () => {
      const indicator = $('#chat-typing-indicator');
      if (indicator) indicator.remove();
    };

    // Chatbot response logic
    const handleBotResponse = (userText) => {
      showTypingIndicator();

      setTimeout(() => {
        removeTypingIndicator();
        const cleanText = userText.toLowerCase().trim();
        let reply = "";

        if (cleanText.includes('visit') || cleanText.includes('showroom') || cleanText.includes('indore') || cleanText.includes('location') || cleanText.includes('address')) {
          reply = "I'd love to welcome you to our Indore Flagship Showroom (77-78, MR4 Rd, near Bharat Life Style, Bhagirathpura). We're open 9:00 AM - 8:00 PM daily. What day would you like to visit?";
        } else if (cleanText.includes('electric') || cleanText.includes('battery') || cleanText.includes('prodrive') || cleanText.includes('smartmover')) {
          reply = "Our premium electric models, like the ProDrive Elite X5 (₹89,999) and SmartMover Pro (₹1,12,500), are best-sellers. They feature high range and precision joysticks. Would you like a product brochure?";
        } else if (cleanText.includes('manual') || cleanText.includes('lightweight') || cleanText.includes('travel') || cleanText.includes('weight')) {
          reply = "For travel, our TravelPack Lite is highly recommended at just ₹41,999! It weighs only 7.9kg and folds in 3 seconds. Let me know if you need assistance configuring it.";
        } else if (cleanText.includes('custom') || cleanText.includes('fit') || cleanText.includes('assessment') || cleanText.includes('physio')) {
          reply = "Yes, we customize our chairs! We have an on-site physiotherapist at our showrooms to measure and configure the seat cushion, recline angle, and controls. Shall we schedule a call with them?";
        } else if (cleanText.includes('price') || cleanText.includes('cost') || cleanText.includes('discount') || cleanText.includes('offer')) {
          reply = "We are currently running up to 29% off across our catalog, plus an extra discount on showroom visits. Are you looking for pricing on electric or manual wheelchairs?";
        } else if (cleanText.includes('warranty') || cleanText.includes('service') || cleanText.includes('repair') || cleanText.includes('guarantee')) {
          reply = "All Wheelchair India products come with a 1 to 3 Year Comprehensive On-Site Warranty. We have active service centres in Indore, New Delhi, and major metros.";
        } else {
          reply = "Thank you! I've received your query. To get immediate specs, custom pricing, or speak directly with an expert, you can also ring us at +91 800 123 4567 or tap 'WhatsApp Chat' above.";
        }

        appendMessage(reply, 'agent');
      }, 1500);
    };

    // Handle form submit
    chatForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text) return;

      appendMessage(text, 'user');
      chatInput.value = '';

      // Trigger response
      handleBotResponse(text);
    });

    // Handle quick replies suggestions click
    suggestions?.addEventListener('click', (e) => {
      const btn = e.target.closest('.chat-suggestion-btn');
      if (!btn) return;

      const text = btn.textContent;
      appendMessage(text, 'user');

      // Trigger response
      handleBotResponse(text);
    });
  })();

  /* ============================================================
     SMOOTH SCROLL for anchor links
  ============================================================ */
  (function initSmoothScroll() {
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const target = document.getElementById(link.getAttribute('href').slice(1));
        if (target) {
          e.preventDefault();
          const headerH = document.getElementById('site-header')?.offsetHeight || 72;
          const top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      });
    });
  })();

})();
