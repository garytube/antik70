/**
 * Antik70 Shopify Product Interactions (.a70)
 * - Gallery thumbnail switching, object-fit toggle, and full-res lightbox
 * - Variant option selection synced with Shopify hidden variant ID input
 * - Quantity stepper and Ajax Cart API (/cart/add.js) with slide-over cart drawer
 * - Product consultation / custom glass-shade inquiry modal
 */
(function () {
  'use strict';

  function formatEuro(cents) {
    return (cents / 100).toLocaleString('de-DE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + ' €';
  }

  /* ------------------------------------------------------------------------
     1. Gallery, Object-Fit Toggle & Lightbox
     ------------------------------------------------------------------------ */
  function initGallery() {
    const gallery = document.querySelector('[data-a70-gallery]');
    if (!gallery) return;

    const stage = gallery.querySelector('[data-a70-stage]');
    const mainImg = gallery.querySelector('[data-a70-main-img]');
    const captionEl = gallery.querySelector('[data-a70-caption]');
    const thumbs = Array.from(gallery.querySelectorAll('[data-a70-thumb]'));
    const fitToggle = gallery.querySelector('[data-a70-fit-toggle]');
    const zoomBtn = gallery.querySelector('[data-a70-zoom-open]');

    const lightbox = document.querySelector('[data-a70-lightbox]');
    const lightboxImg = lightbox && lightbox.querySelector('[data-a70-lightbox-img]');
    const lightboxCaption = lightbox && lightbox.querySelector('[data-a70-lightbox-caption]');
    const lightboxClose = lightbox && lightbox.querySelector('[data-a70-lightbox-close]');

    let activeIndex = 0;

    function selectImage(index) {
      const btn = thumbs[index];
      if (!btn || !mainImg) return;
      activeIndex = index;

      mainImg.src = btn.dataset.src || mainImg.src;
      mainImg.alt = btn.dataset.alt || mainImg.alt;
      if (captionEl) {
        captionEl.textContent = (index + 1) + ' / ' + thumbs.length + ' · ' + (btn.dataset.caption || btn.dataset.alt || '');
      }

      thumbs.forEach((t, i) => {
        t.classList.toggle('is-active', i === index);
        t.setAttribute('aria-current', i === index ? 'true' : 'false');
      });
    }

    thumbs.forEach((btn, idx) => {
      btn.addEventListener('click', () => selectImage(idx));
    });

    if (fitToggle && stage) {
      fitToggle.addEventListener('click', () => {
        const isContain = stage.classList.toggle('is-contain');
        fitToggle.setAttribute('aria-pressed', String(isContain));
        fitToggle.textContent = isContain ? 'Bildfüllend (Cover)' : 'Gesamtansicht (Contain)';
      });
    }

    function openLightbox() {
      if (!lightbox || !lightboxImg || !mainImg) return;
      const activeThumb = thumbs[activeIndex];
      lightboxImg.src = (activeThumb && activeThumb.dataset.full) || mainImg.src;
      lightboxImg.alt = mainImg.alt;
      if (lightboxCaption) {
        lightboxCaption.textContent = (activeThumb && activeThumb.dataset.caption) || mainImg.alt;
      }
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
    }

    if (stage) stage.addEventListener('click', openLightbox);
    if (zoomBtn) zoomBtn.addEventListener('click', openLightbox);
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightbox) {
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
    });
  }

  /* ------------------------------------------------------------------------
     2. Variant Pills & Quantity Stepper
     ------------------------------------------------------------------------ */
  function initBuyBox() {
    const qtyWrap = document.querySelector('[data-a70-qty]');
    if (qtyWrap) {
      const input = qtyWrap.querySelector('input');
      const dec = qtyWrap.querySelector('[data-qty-dec]');
      const inc = qtyWrap.querySelector('[data-qty-inc]');
      if (dec && input) {
        dec.addEventListener('click', () => {
          const val = Math.max(1, (parseInt(input.value, 10) || 1) - 1);
          input.value = String(val);
        });
      }
      if (inc && input) {
        inc.addEventListener('click', () => {
          const max = parseInt(input.getAttribute('max') || '30', 10);
          const val = Math.min(max, (parseInt(input.value, 10) || 1) + 1);
          input.value = String(val);
        });
      }
    }

    const variantsScript = document.querySelector('[data-a70-variants-json]');
    const variantIdInput = document.querySelector('[data-a70-variant-id]');
    const priceEl = document.querySelector('[data-a70-price]');
    const skuEl = document.querySelector('[data-a70-sku]');

    if (!variantsScript || !variantIdInput) return;

    let variants = [];
    try {
      variants = JSON.parse(variantsScript.textContent || '[]');
    } catch (_err) {
      return;
    }

    const groups = Array.from(document.querySelectorAll('[data-a70-option-group]'));
    groups.forEach((group) => {
      const buttons = Array.from(group.querySelectorAll('[data-a70-option-value]'));
      const activeText = group.querySelector('[data-a70-option-current]');

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          buttons.forEach((b) => b.classList.remove('is-selected'));
          btn.classList.add('is-selected');
          if (activeText) activeText.textContent = btn.dataset.a70OptionValue || '';

          const selected = groups.map((g) => {
            const sel = g.querySelector('.is-selected');
            return sel ? sel.dataset.a70OptionValue : null;
          });

          const matched = variants.find((v) =>
            selected.every((opt, i) => !opt || v.options[i] === opt)
          );

          if (matched) {
            variantIdInput.value = String(matched.id);
            if (priceEl && typeof matched.price === 'number') {
              priceEl.textContent = formatEuro(matched.price);
            }
            if (skuEl && matched.sku) {
              skuEl.textContent = matched.sku;
            }
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Shopify Ajax Cart & Slide-Over Drawer
     ------------------------------------------------------------------------ */
  function initCartDrawer() {
    const drawerBackdrop = document.querySelector('[data-a70-cart-drawer]');
    const drawerBody = drawerBackdrop && drawerBackdrop.querySelector('[data-a70-cart-items]');
    const drawerTotal = drawerBackdrop && drawerBackdrop.querySelector('[data-a70-cart-total]');
    const countBadges = Array.from(document.querySelectorAll('[data-a70-cart-count]'));

    function openDrawer() {
      if (!drawerBackdrop) return;
      drawerBackdrop.classList.add('is-open');
      drawerBackdrop.setAttribute('aria-hidden', 'false');
    }

    function closeDrawer() {
      if (!drawerBackdrop) return;
      drawerBackdrop.classList.remove('is-open');
      drawerBackdrop.setAttribute('aria-hidden', 'true');
    }

    async function refreshCart() {
      if (!window.Shopify) return;
      try {
        const res = await fetch('/cart.js', { headers: { Accept: 'application/json' } });
        if (!res.ok) return;
        const cart = await res.json();

        countBadges.forEach((el) => {
          el.textContent = String(cart.item_count || 0);
        });

        if (drawerTotal) {
          drawerTotal.textContent = formatEuro(cart.total_price || 0);
        }

        if (drawerBody) {
          if (!cart.items || cart.items.length === 0) {
            drawerBody.innerHTML = '<p style="color:var(--muted);margin:8px 0;">Ihr Warenkorb ist derzeit leer.</p>';
          } else {
            drawerBody.innerHTML = cart.items
              .map(
                (item) => `
                  <div class="a70-cart-item">
                    <img src="${item.image || ''}" alt="${item.product_title}">
                    <div>
                      <div style="font-family:var(--font-serif);font-weight:600;font-size:15px;line-height:1.3;">${item.product_title}</div>
                      ${item.variant_title ? `<div style="font-size:12.5px;color:var(--muted);margin-top:2px;">${item.variant_title}</div>` : ''}
                      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:8px;font-size:13.5px;">
                        <span style="color:var(--muted);">Menge: ${item.quantity}</span>
                        <strong class="a70-num">${formatEuro(item.final_line_price)}</strong>
                      </div>
                    </div>
                  </div>
                `
              )
              .join('');
          }
        }
      } catch (_err) {
        /* Fallback to standard Shopify cart page */
      }
    }

    document.querySelectorAll('[data-a70-cart-open]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (!drawerBackdrop) return;
        e.preventDefault();
        refreshCart().then(openDrawer);
      });
    });

    document.querySelectorAll('[data-a70-cart-close]').forEach((btn) => {
      btn.addEventListener('click', closeDrawer);
    });

    if (drawerBackdrop) {
      drawerBackdrop.addEventListener('click', (e) => {
        if (e.target === drawerBackdrop) closeDrawer();
      });
    }

    document.querySelectorAll('form[data-a70-add-form]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        if (!window.Shopify || !drawerBackdrop) return;
        e.preventDefault();
        const formData = new FormData(form);
        const submitBtn = form.querySelector('[type="submit"]');
        const prevText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) submitBtn.textContent = 'Wird hinzugefügt …';

        try {
          const res = await fetch('/cart/add.js', {
            method: 'POST',
            body: formData,
            headers: { Accept: 'application/json' }
          });
          if (res.ok) {
            await refreshCart();
            openDrawer();
          } else {
            form.submit();
          }
        } catch (_err) {
          form.submit();
        } finally {
          if (submitBtn) submitBtn.textContent = prevText;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Inquiry Modal (Custom Glass Shades / Berlin Delivery Check)
     ------------------------------------------------------------------------ */
  function initInquiryModal() {
    const modal = document.querySelector('[data-a70-inquiry-modal]');
    if (!modal) return;

    const openBtns = document.querySelectorAll('[data-a70-inquiry-open]');
    const closeBtns = modal.querySelectorAll('[data-a70-inquiry-close]');

    openBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
      });
    });

    function closeModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
    }

    closeBtns.forEach((btn) => btn.addEventListener('click', closeModal));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  /* ------------------------------------------------------------------------
     5. Homepage Hero Slider & Aktuelles/News Filter Tabs
     ------------------------------------------------------------------------ */
  function initHeroSlider() {
    const slider = document.querySelector('[data-a70-hero-slider]');
    if (!slider) return;
    const slides = Array.from(slider.querySelectorAll('[data-hero-slide]'));
    const dots = Array.from(document.querySelectorAll('[data-hero-dot]'));
    if (slides.length <= 1) return;

    let current = 0;
    function go(idx) {
      current = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', () => go(parseInt(dot.dataset.heroDot || '0', 10)));
    });

    setInterval(() => go(current + 1), 8000);
  }

  function initNewsFilters() {
    const bar = document.querySelector('[data-a70-news-filters]');
    if (!bar) return;
    const btns = Array.from(bar.querySelectorAll('[data-news-filter]'));
    const items = Array.from(document.querySelectorAll('[data-news-item]'));

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.newsFilter || 'all';
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        items.forEach((item) => {
          const match = filter === 'all' || item.dataset.newsItem === filter;
          item.classList.toggle('is-filtered-out', !match);
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initGallery();
    initBuyBox();
    initCartDrawer();
    initInquiryModal();
    initHeroSlider();
    initNewsFilters();
  });
})();
