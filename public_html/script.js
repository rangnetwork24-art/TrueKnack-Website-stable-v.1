document.addEventListener('DOMContentLoaded', () => {



  // === HEADER SCROLL EFFECT ===
  const header = document.querySelector('header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 30);
    });
  }

  // === MOBILE NAVIGATION ===
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const isActive = hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
      const spans = hamburger.querySelectorAll('span');
      if (isActive) {
        spans[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(6px, -6px)';
      } else {
        spans.forEach(s => { s.style.transform = 'none'; s.style.opacity = '1'; });
      }
    });
  }

  // Close menu on link click (excluding dropdown accordions)
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (link.classList.contains('dropdown-toggle')) return;
      if (hamburger) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        hamburger.querySelectorAll('span').forEach(s => {
          s.style.transform = 'none';
          s.style.opacity = '1';
        });
      }
    });
  });

  // === DROPDOWN NAV (mobile click / accordion) ===
  document.querySelectorAll('.nav-menu .dropdown-toggle').forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      if (window.innerWidth <= 992) {
        e.preventDefault();
        toggle.closest('.has-dropdown').classList.toggle('open');
      }
    });
  });

  // === ACTIVE NAV LINK ON SCROLL ===
  const sections = document.querySelectorAll('section[id]');
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, { threshold: 0.3, rootMargin: '-80px 0px 0px 0px' });

  sections.forEach(section => navObserver.observe(section));

  // === SCROLL REVEAL ANIMATIONS ===
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { 
    threshold: 0.1,
    rootMargin: '0px 0px -60px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // === STATS COUNTER ANIMATION ===
  // Preserve hardcoded SSR/DOM values (e.g. "6,000+") until a real user scrolls
  const stats = document.querySelectorAll('.stat-number');
  const statsSection = document.querySelector('#stats');
  let countStarted = false;
  let userScrolled = false;

  const formatStat = (val, decimals, suffix) => {
    const numStr = decimals > 0
      ? val.toFixed(decimals)
      : Math.round(val).toLocaleString('en-US');
    return numStr + suffix;
  };

  const startCount = () => {
    stats.forEach(stat => {
      const target = +stat.getAttribute('data-target');
      const suffix = stat.getAttribute('data-suffix') || '';
      const decimals = +stat.getAttribute('data-decimals') || 0;
      let count = 0;
      const duration = 2000;
      const steps = 60;
      const increment = target / steps;
      const stepTime = duration / steps;

      const updateCount = () => {
        count += increment;
        if (count < target) {
          stat.innerText = formatStat(count, decimals, suffix);
          setTimeout(updateCount, stepTime);
        } else {
          stat.innerText = formatStat(target, decimals, suffix);
        }
      };
      stat.innerText = formatStat(0, decimals, suffix);
      updateCount();
    });
  };

  if (statsSection) {
    const triggerIfReady = () => {
      if (countStarted || !userScrolled) return;
      const rect = statsSection.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
        countStarted = true;
        startCount();
        statsObserver.disconnect();
      }
    };

    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && userScrolled && !countStarted) {
          countStarted = true;
          startCount();
          statsObserver.disconnect();
        }
      });
    }, { threshold: 0.4 });

    window.addEventListener('scroll', () => {
      userScrolled = true;
      triggerIfReady();
    }, { once: true, passive: true });

    statsObserver.observe(statsSection);
  }

  // === SMOOTH SCROLL FOR ANCHOR LINKS ===
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return; // Skip dead links
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const headerHeight = header ? header.offsetHeight : 0;
        const targetPosition = target.offsetTop - headerHeight;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // === SKELETON IMAGE LOADING ===
  document.querySelectorAll('img.lazy-img').forEach(img => {
    const reveal = () => {
      img.classList.add('loaded');
      const wrap = img.closest('.has-skeleton');
      if (wrap) wrap.classList.add('loaded');
    };
    if (img.complete && img.naturalWidth > 0) reveal();
    else { img.addEventListener('load', reveal); img.addEventListener('error', reveal); }
  });

  // === VIDEO LIGHTBOX MODAL ===
  const videoCards = document.querySelectorAll('.testimonial-video-card');
  const videoModal = document.getElementById('videoModal');
  const modalIframe = document.getElementById('modalIframe');
  const closeModal = document.querySelector('.close-modal');
  const modalBackdrop = document.querySelector('.video-modal-backdrop');

  if (videoCards.length > 0 && videoModal && modalIframe) {
    videoCards.forEach(card => {
      card.addEventListener('click', () => {
        const videoId = card.getAttribute('data-video-id');
        if (videoId) {
          modalIframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
          videoModal.classList.add('active');
          document.body.style.overflow = 'hidden';
        }
      });
    });

    const hideModal = () => {
      videoModal.classList.remove('active');
      modalIframe.src = '';
      document.body.style.overflow = '';
    };

    if (closeModal) closeModal.addEventListener('click', hideModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', hideModal);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && videoModal.classList.contains('active')) {
        hideModal();
      }
    });
  }

  // === PROGRAM CAROUSEL ===
  const progTrack = document.getElementById('progTrack');
  const progPrev = document.getElementById('progPrev');
  const progNext = document.getElementById('progNext');
  const progDots = document.getElementById('progDots');

  if (progTrack && progPrev && progNext) {
    const slides = progTrack.querySelectorAll('.program-carousel-slide');
    let currentSlide = 0;
    const totalSlides = slides.length;
    
    // How many slides visible at once
    const getVisibleCount = () => window.innerWidth <= 768 ? 1 : 2;

    const updateCarousel = () => {
      const visibleCount = getVisibleCount();
      const maxSlide = Math.max(0, totalSlides - visibleCount);
      if (currentSlide > maxSlide) currentSlide = maxSlide;
      
      const slideWidth = 100 / visibleCount;
      progTrack.style.transform = `translateX(-${currentSlide * slideWidth}%)`;
      
      // Update dots
      if (progDots) {
        progDots.querySelectorAll('.carousel-dot').forEach((dot, i) => {
          dot.classList.toggle('active', i === currentSlide);
        });
      }

      // Disable buttons at edges
      progPrev.style.opacity = currentSlide === 0 ? '0.4' : '1';
      progNext.style.opacity = currentSlide >= maxSlide ? '0.4' : '1';
    };

    progPrev.addEventListener('click', () => {
      if (currentSlide > 0) {
        currentSlide--;
        updateCarousel();
      }
    });

    progNext.addEventListener('click', () => {
      const visibleCount = getVisibleCount();
      const maxSlide = Math.max(0, totalSlides - visibleCount);
      if (currentSlide < maxSlide) {
        currentSlide++;
        updateCarousel();
      }
    });

    // Dot click
    if (progDots) {
      progDots.querySelectorAll('.carousel-dot').forEach(dot => {
        dot.addEventListener('click', () => {
          currentSlide = parseInt(dot.getAttribute('data-slide'));
          updateCarousel();
        });
      });
    }

    // Touch swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    progTrack.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    progTrack.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      if (touchStartX - touchEndX > 45) {
        // Swiped left -> next
        if (currentSlide < Math.max(0, totalSlides - getVisibleCount())) {
          currentSlide++;
          updateCarousel();
        }
      } else if (touchEndX - touchStartX > 45) {
        // Swiped right -> prev
        if (currentSlide > 0) {
          currentSlide--;
          updateCarousel();
        }
      }
    }, { passive: true });

    // Recalc on resize
    window.addEventListener('resize', updateCarousel);
    updateCarousel();
  }

  // === BACK TO TOP BUTTON ===
  const backToTop = document.createElement('button');
  backToTop.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
  backToTop.className = 'back-to-top';
  backToTop.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(backToTop);

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // === FAQ ACCORDION ===
  document.querySelectorAll('.faq-question').forEach(question => {
    question.addEventListener('click', () => {
      const item = question.closest('.faq-item');
      const isOpen = item.classList.contains('active');
      
      // Close all
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
      
      // Toggle clicked
      if (!isOpen) item.classList.add('active');
    });
  });

  // === WHATSAPP WIDGET TOGGLE ===
  const waToggle = document.getElementById('waToggle');
  const waPopup = document.getElementById('waPopup');
  
  if (waToggle && waPopup) {
    waToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      waPopup.classList.toggle('active');
    });
    
    document.addEventListener('click', (e) => {
      if (!waPopup.contains(e.target) && !waToggle.contains(e.target)) {
        waPopup.classList.remove('active');
      }
    });
  }




  // === MOBILE READ MORE TOGGLE ===
  if (window.innerWidth <= 768) {
    const selectors = '.program-box p, .testimonial-card p, .blog-card p, .faq-answer p, .about-content p';
    document.querySelectorAll(selectors).forEach(el => {
      const text = el.innerText.trim();
      if (text.length > 140) {
        const truncated = text.substring(0, 120) + '...';
        el.setAttribute('data-full-text', text);
        el.setAttribute('data-truncated-text', truncated);
        el.innerHTML = truncated + ' <span class="read-more-toggle" style="color: var(--secondary); font-weight: 700; cursor: pointer; margin-left: 5px; text-decoration: underline;">Read More</span>';
      }
    });

    document.addEventListener('click', (e) => {
      if (e.target && e.target.classList.contains('read-more-toggle')) {
        const parent = e.target.parentElement;
        const full = parent.getAttribute('data-full-text');
        const truncated = parent.getAttribute('data-truncated-text');
        
        if (e.target.textContent === 'Read More') {
          parent.innerHTML = full + ' <span class="read-more-toggle" style="color: var(--secondary); font-weight: 700; cursor: pointer; margin-left: 5px; text-decoration: underline;">Read Less</span>';
        } else {
          parent.innerHTML = truncated + ' <span class="read-more-toggle" style="color: var(--secondary); font-weight: 700; cursor: pointer; margin-left: 5px; text-decoration: underline;">Read More</span>';
        }
      }
    });
  }

  // === CORE VALUES CAROUSEL SYNC (about.html) ===
  const valuesGrid = document.querySelector('.about-values-grid');
  const valuesDotsContainer = document.getElementById('valuesDots');
  if (valuesGrid && valuesDotsContainer) {
    const dots = valuesDotsContainer.querySelectorAll('.values-dot');
    valuesGrid.addEventListener('scroll', () => {
      const card = valuesGrid.querySelector('.value-card');
      const cardWidth = card ? card.offsetWidth : 280;
      const activeIdx = Math.min(
        dots.length - 1,
        Math.max(0, Math.round(valuesGrid.scrollLeft / (cardWidth + 12)))
      );
      dots.forEach((dot, i) => dot.classList.toggle('active', i === activeIdx));
    }, { passive: true });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        const card = valuesGrid.querySelector('.value-card');
        const cardWidth = card ? card.offsetWidth : 280;
        valuesGrid.scrollTo({ left: (cardWidth + 12) * i, behavior: 'smooth' });
      });
    });
  }

  // === FOUNDER'S MESSAGE READ MORE TOGGLE (team.html) ===
  const founderBtn = document.getElementById('founderReadMoreBtn');
  const founderMore = document.getElementById('founderQuoteMore');
  if (founderBtn && founderMore) {
    founderBtn.addEventListener('click', () => {
      const isExpanded = founderMore.classList.toggle('show');
      founderBtn.setAttribute('aria-expanded', isExpanded);
      const span = founderBtn.querySelector('span');
      if (span) {
        span.textContent = isExpanded ? 'Read Less' : 'Read More';
      }
      const icon = founderBtn.querySelector('i');
      if (icon) {
        icon.className = isExpanded ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down';
      }
    });
  }

  // === LIVE WEBINAR HEADER CHIP (ALL PAGES) + IST SCHEDULE & POPUP ===
  const navbarEl = document.querySelector('.navbar');
  if (navbarEl && !navbarEl.querySelector('.webinar-live-chip')) {
    const chip = document.createElement('a');
    chip.href = 'webinar.html';
    chip.className = 'webinar-live-chip';
    chip.setAttribute('aria-label', 'Live Banking Career Webinar');
    chip.innerHTML = '<span class="live-chip-dot" aria-hidden="true"></span><span>LIVE WEBINAR</span>';
    const anchorTarget = navbarEl.querySelector('.nav-cta') || navbarEl.querySelector('.hamburger');
    if (anchorTarget) navbarEl.insertBefore(chip, anchorTarget);
    else navbarEl.appendChild(chip);
  }

  const webinarModal = document.getElementById('webinarModal');
  const webinarPageSection = document.getElementById('webinarPageSection');

  if (webinarModal || webinarPageSection) {
    const WEBINAR_DAYS = [2, 4, 6]; // Tuesday, Thursday, Saturday
    const WEBINAR_HOUR_IST = 16; // 4:00 PM IST
    const WEBINAR_DURATION_MS = 60 * 60 * 1000; // 60-minute live window
    const IST_OFFSET_MS = 330 * 60 * 1000; // UTC+05:30
    const INITIAL_DELAY_MS = 4000;
    const RESHOW_DELAY_MS = 90000; // Re-show 90s after normal close
    const CTA_COOLDOWN_MS = 10 * 60 * 1000; // 10 min cooldown after clicking Join
    const WEBINAR_COMMUNITY_URL = 'https://chat.whatsapp.com/IIbW6C3HQZ13udcDf9h8oW';
    const OPT_OUT_KEY = 'tk_webinar_opted_out';
    const CREATIVE_IDX_KEY = 'tk_webinar_creative_idx';
    const WEBINAR_CREATIVES = [
      {
        src: 'images/webinar-popup.webp',
        width: 800,
        height: 1015,
        bg: '#ffffff',
        alt: 'Build Your Banking Career Live Webinar with Balasaheb Sopne, Director of Admissions at TrueKnack'
      },
      {
        src: 'images/webinar-popup-2.webp',
        width: 800,
        height: 800,
        bg: '#0b0708',
        alt: 'Want a Successful Banking Career? Live Banking Career Webinar with TrueKnack'
      },
      {
        src: 'images/webinar-popup-3.webp',
        width: 784,
        height: 1024,
        bg: '#0c0b3d',
        alt: 'Build a Successful Banking Career Live Webinar with Balasaheb Sopne'
      },
      {
        src: 'images/webinar-popup-4.webp',
        width: 731,
        height: 1024,
        bg: '#f7f7f7',
        alt: 'Banking Career Webinar - Your Roadmap with Balasaheb Sopne, TrueKnack'
      },
      {
        src: 'images/webinar-popup-5.webp',
        width: 725,
        height: 1024,
        bg: '#0c0405',
        alt: 'Banking Career Live Webinar - Your Roadmap to a Rewarding Career in Banking with TrueKnack'
      }
    ];

    const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const getStorage = (key) => {
      try { return localStorage.getItem(key); } catch { return null; }
    };
    const setStorage = (key, val) => {
      try { localStorage.setItem(key, val); } catch {}
    };
    const pad2 = (n) => String(Math.max(0, n)).padStart(2, '0');

    const getNextWebinarSlot = (nowMs) => {
      const istNow = new Date(nowMs + IST_OFFSET_MS);
      const y = istNow.getUTCFullYear();
      const m = istNow.getUTCMonth();
      const d = istNow.getUTCDate();

      for (let offset = 0; offset <= 7; offset++) {
        const candidateIst = new Date(Date.UTC(y, m, d + offset, WEBINAR_HOUR_IST, 0, 0, 0));
        const dayIndex = candidateIst.getUTCDay();
        if (!WEBINAR_DAYS.includes(dayIndex)) continue;

        const startMs = candidateIst.getTime() - IST_OFFSET_MS;
        const endMs = startMs + WEBINAR_DURATION_MS;
        if (nowMs < endMs) {
          return {
            startMs,
            dayIndex,
            isLive: nowMs >= startMs,
            isToday: offset === 0,
            dayName: DAYS_LONG[dayIndex],
            dateNum: candidateIst.getUTCDate(),
            monthName: MONTHS_SHORT[candidateIst.getUTCMonth()]
          };
        }
      }
      return null;
    };

    const getElementsByPrefix = (prefix) => ({
      statusPill: document.getElementById(`${prefix}StatusPill`),
      statusText: document.getElementById(`${prefix}StatusText`),
      scheduleLabel: document.getElementById(`${prefix}ScheduleLabel`),
      dateText: document.getElementById(`${prefix}DateText`),
      countdownEl: document.getElementById(`${prefix}Countdown`),
      liveBannerEl: document.getElementById(`${prefix}LiveBanner`),
      daysEl: document.getElementById(`${prefix}Days`),
      hoursEl: document.getElementById(`${prefix}Hours`),
      minsEl: document.getElementById(`${prefix}Minutes`),
      secsEl: document.getElementById(`${prefix}Seconds`),
      joinBtn: document.getElementById(`${prefix}JoinBtn`),
      joinText: document.getElementById(`${prefix}JoinText`),
      posterLink: document.getElementById(`${prefix}PosterLink`)
    });

    const renderTarget = (els, slot, nowMs) => {
      if (!els.dateText) return;
      const displayDate = slot.isToday
        ? `Today (${slot.dayName}, ${slot.dateNum} ${slot.monthName}) • 4:00 PM IST`
        : `${slot.dayName}, ${slot.dateNum} ${slot.monthName} • 4:00 PM IST`;

      els.dateText.textContent = displayDate;

      if (els.joinBtn) els.joinBtn.href = WEBINAR_COMMUNITY_URL;
      if (els.posterLink) els.posterLink.href = WEBINAR_COMMUNITY_URL;

      if (slot.isLive) {
        if (els.statusPill) els.statusPill.classList.add('is-live');
        if (els.statusText) els.statusText.textContent = 'LIVE NOW • JOIN SESSION';
        if (els.scheduleLabel) els.scheduleLabel.textContent = 'Current Live Webinar';
        if (els.countdownEl) els.countdownEl.hidden = true;
        if (els.liveBannerEl) els.liveBannerEl.hidden = false;
        if (els.joinText) els.joinText.textContent = 'JOIN LIVE COMMUNITY NOW';
      } else {
        if (els.statusPill) els.statusPill.classList.remove('is-live');
        if (els.statusText) els.statusText.textContent = 'LIVE WEBINAR • LIMITED SEATS';
        if (els.scheduleLabel) els.scheduleLabel.textContent = slot.isToday ? "Today's Webinar Starts In" : 'Next Webinar Date & Time';
        if (els.countdownEl) els.countdownEl.hidden = false;
        if (els.liveBannerEl) els.liveBannerEl.hidden = true;
        if (els.joinText) els.joinText.textContent = 'JOIN WEBINAR COMMUNITY';

        const totalSec = Math.max(0, Math.floor((slot.startMs - nowMs) / 1000));
        if (els.daysEl) els.daysEl.textContent = pad2(Math.floor(totalSec / 86400));
        if (els.hoursEl) els.hoursEl.textContent = pad2(Math.floor((totalSec % 86400) / 3600));
        if (els.minsEl) els.minsEl.textContent = pad2(Math.floor((totalSec % 3600) / 60));
        if (els.secsEl) els.secsEl.textContent = pad2(totalSec % 60);
      }
    };

    const bindQrToggle = (toggleId, boxId) => {
      const toggleBtn = document.getElementById(toggleId);
      const boxEl = document.getElementById(boxId);
      if (!toggleBtn || !boxEl) return;
      toggleBtn.addEventListener('click', () => {
        const willOpen = boxEl.hidden;
        boxEl.hidden = !willOpen;
        toggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    };

    // Dedicated webinar.html live countdown + day highlight + rotating creative carousel
    if (webinarPageSection) {
      bindQrToggle('webinarPageQrToggle', 'webinarPageQrBox');
      const pageEls = getElementsByPrefix('webinarPage');
      const dayCards = document.querySelectorAll('.webinar-day-card[data-webinar-day]');
      const updatePage = () => {
        const nowMs = Date.now();
        const slot = getNextWebinarSlot(nowMs);
        if (!slot) return;
        renderTarget(pageEls, slot, nowMs);
        dayCards.forEach(card => {
          const isNext = parseInt(card.getAttribute('data-webinar-day'), 10) === slot.dayIndex;
          card.classList.toggle('is-next', isNext);
        });
      };
      updatePage();
      setInterval(updatePage, 1000);

      const stageEl = document.getElementById('webinarCarouselStage');
      const dotsWrap = document.getElementById('webinarCarouselDots');
      if (stageEl) {
        const slides = stageEl.querySelectorAll('.webinar-slide');
        const carouselBlurImg = document.getElementById('webinarCarouselBlur');
        const dots = dotsWrap ? dotsWrap.querySelectorAll('.webinar-carousel-dot') : [];
        let activeSlide = 0;
        let rotateTimer = null;

        const showSlide = (idx) => {
          activeSlide = ((idx % slides.length) + slides.length) % slides.length;
          slides.forEach((img, i) => img.classList.toggle('active', i === activeSlide));
          dots.forEach((dot, i) => {
            const isCurrent = i === activeSlide;
            dot.classList.toggle('active', isCurrent);
            dot.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
          });
          const activeImg = slides[activeSlide];
          const bg = activeImg.getAttribute('data-bg') || '#ffffff';
          const src = activeImg.getAttribute('src') || 'images/webinar-popup.webp';
          stageEl.style.backgroundColor = bg;
          if (carouselBlurImg) carouselBlurImg.src = src;
        };

        const startRotation = () => {
          clearInterval(rotateTimer);
          rotateTimer = setInterval(() => showSlide(activeSlide + 1), 4000);
        };

        dots.forEach((dot, i) => {
          dot.addEventListener('click', () => {
            showSlide(i);
            startRotation();
          });
        });

        stageEl.addEventListener('mouseenter', () => clearInterval(rotateTimer));
        stageEl.addEventListener('mouseleave', startRotation);

        showSlide(0);
        startRotation();
      }
    }

    // Popup modal (index.html) - rotates creative on every refresh and re-open
    if (webinarModal) {
      const modalEls = getElementsByPrefix('webinar');
      const backdropEl = document.getElementById('webinarBackdrop');
      const closeBtn = document.getElementById('webinarCloseBtn');
      const optOutCheckbox = document.getElementById('webinarOptOut');
      const posterImg = modalEls.posterLink ? modalEls.posterLink.querySelector('.webinar-poster-main') : null;
      const posterBlurImg = document.getElementById('webinarPosterBlur');

      bindQrToggle('webinarQrToggle', 'webinarQrBox');

      let countdownTimer = null;
      let reopenTimer = null;

      const applyNextPopupCreative = () => {
        if (!posterImg || WEBINAR_CREATIVES.length === 0) return;
        const prevRaw = parseInt(getStorage(CREATIVE_IDX_KEY) || '-1', 10);
        const nextIdx = Number.isNaN(prevRaw) ? 0 : (prevRaw + 1) % WEBINAR_CREATIVES.length;
        setStorage(CREATIVE_IDX_KEY, String(nextIdx));

        const creative = WEBINAR_CREATIVES[nextIdx];
        posterImg.src = creative.src;
        posterImg.alt = creative.alt;
        posterImg.width = creative.width;
        posterImg.height = creative.height;
        if (posterBlurImg) posterBlurImg.src = creative.src;
        if (modalEls.posterLink) modalEls.posterLink.style.backgroundColor = creative.bg;
      };

      const renderModal = () => {
        const nowMs = Date.now();
        const slot = getNextWebinarSlot(nowMs);
        if (slot) renderTarget(modalEls, slot, nowMs);
      };

      const scheduleOpen = (delayMs) => {
        clearTimeout(reopenTimer);
        if (getStorage(OPT_OUT_KEY) === '1') return;

        reopenTimer = setTimeout(() => {
          if (getStorage(OPT_OUT_KEY) === '1') return;
          const videoModalEl = document.getElementById('videoModal');
          if (videoModalEl && videoModalEl.classList.contains('active')) {
            scheduleOpen(5000);
            return;
          }
          openWebinarModal();
        }, Math.max(0, delayMs));
      };

      const openWebinarModal = () => {
        if (getStorage(OPT_OUT_KEY) === '1' || webinarModal.classList.contains('active')) return;
        applyNextPopupCreative();
        renderModal();
        clearInterval(countdownTimer);
        countdownTimer = setInterval(renderModal, 1000);

        webinarModal.classList.add('active');
        webinarModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        closeBtn.focus({ preventScroll: true });
      };

      const closeWebinarModal = (cooldownMs = RESHOW_DELAY_MS) => {
        webinarModal.classList.remove('active');
        webinarModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        clearInterval(countdownTimer);
        countdownTimer = null;

        if (optOutCheckbox && optOutCheckbox.checked) {
          setStorage(OPT_OUT_KEY, '1');
          clearTimeout(reopenTimer);
        } else {
          scheduleOpen(cooldownMs);
        }
      };

      closeBtn.addEventListener('click', () => closeWebinarModal(RESHOW_DELAY_MS));
      backdropEl.addEventListener('click', () => closeWebinarModal(RESHOW_DELAY_MS));
      if (modalEls.joinBtn) modalEls.joinBtn.addEventListener('click', () => closeWebinarModal(CTA_COOLDOWN_MS));
      if (modalEls.posterLink) modalEls.posterLink.addEventListener('click', () => closeWebinarModal(CTA_COOLDOWN_MS));

      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && webinarModal.classList.contains('active')) {
          closeWebinarModal(RESHOW_DELAY_MS);
        }
      });

      if (getStorage(OPT_OUT_KEY) !== '1') {
        scheduleOpen(INITIAL_DELAY_MS);
      }
    }
  }

});

