document.addEventListener('DOMContentLoaded', function() {
  const sections = document.querySelectorAll('.quality-products');
  
  sections.forEach(function(section) {
    const slider = section.querySelector('[data-quality-slider]');
    const items = Array.from(section.querySelectorAll('.quality-products__item'));
    const titleEl = section.querySelector('.quality-products__active-title');
    const locationEl = section.querySelector('.quality-products__active-location');
    const info = section.querySelector('.quality-products__active-info');
    const dragCursor = section.querySelector('.quality-products__drag-cursor');
    let activeIndex = 0;
    let startX = 0;
    let dragX = 0;
    let isDragging = false;
    let dragFrame;
    let pendingOffset = 0;

    if (!items.length) return;

    function getSlideStep() {
      const slideWidth = items[0].offsetWidth;
      const gap = Math.max(44, Math.min(slider.clientWidth * 0.14, 150));
      return slideWidth + gap;
    }

    function getRelativeIndex(itemIndex) {
      let relative = itemIndex - activeIndex;
      const half = items.length / 2;

      if (relative > half) relative -= items.length;
      if (relative < -half) relative += items.length;

      return relative;
    }

    function renderSlides(offset) {
      const step = getSlideStep();

      items.forEach(function(item, itemIndex) {
        const relative = getRelativeIndex(itemIndex);
        const distance = Math.abs(relative);
        const x = (relative * step) + offset;
        const rotate = relative < 0 ? -8 : relative > 0 ? 7 : 0;
        const translateY = distance === 0 ? 0 : 24;
        const scale = distance === 0 ? 1 : 0.92;
        const opacity = distance > 1 ? 0 : distance === 0 ? 1 : 0.86;

        item.style.transform = `translate3d(calc(-50% + ${x}px), ${translateY}px, 0) rotate(${rotate}deg) scale(${scale})`;
        item.style.opacity = opacity;
        item.style.zIndex = String(10 - distance);
        item.style.pointerEvents = distance > 1 ? 'none' : '';
        item.classList.toggle('is-active', itemIndex === activeIndex);
      });
    }

    function requestRender(offset) {
      pendingOffset = offset;
      if (dragFrame) return;

      dragFrame = requestAnimationFrame(function() {
        renderSlides(pendingOffset);
        dragFrame = null;
      });
    }

    function setActive(index, animateInfo) {
      const previousIndex = activeIndex;
      activeIndex = (index + items.length) % items.length;
      renderSlides(0);

      function updateInfo() {
        if (!titleEl || !locationEl) return;
        const activeItem = items[activeIndex];
        titleEl.textContent = activeItem.dataset.title || '';
        locationEl.textContent = activeItem.dataset.location || '';
      }

      if (animateInfo && previousIndex !== activeIndex && info) {
        info.classList.add('is-exiting');
        window.setTimeout(function() {
          info.classList.remove('is-exiting');
          info.classList.add('is-preparing-enter');
          info.classList.add('is-entering');
          updateInfo();

          requestAnimationFrame(function() {
            requestAnimationFrame(function() {
              info.classList.remove('is-preparing-enter');
              info.classList.remove('is-entering');
            });
          });
        }, 420);
      } else {
        updateInfo();
      }
    }

    function beginDrag(event) {
      isDragging = true;
      startX = event.clientX;
      dragX = 0;
      slider.classList.add('is-dragging');
      moveCursor(event);
      slider.setPointerCapture(event.pointerId);
    }

    function moveDrag(event) {
      moveCursor(event);
      if (!isDragging) return;
      dragX = event.clientX - startX;
      requestRender(dragX);
    }

    function moveCursor(event) {
      if (!dragCursor) return;
      const rect = slider.getBoundingClientRect();
      dragCursor.style.left = (event.clientX - rect.left) + 'px';
      dragCursor.style.top = (event.clientY - rect.top) + 'px';
    }

    function endDrag(event) {
      if (!isDragging) return;
      isDragging = false;
      slider.classList.remove('is-dragging');
      if (slider.hasPointerCapture(event.pointerId)) {
        slider.releasePointerCapture(event.pointerId);
      }
      if (dragFrame) {
        cancelAnimationFrame(dragFrame);
        dragFrame = null;
      }

      const threshold = Math.min(120, slider.clientWidth * 0.18);
      let nextIndex = activeIndex;

      if (dragX < -threshold) {
        nextIndex = activeIndex + 1;
      } else if (dragX > threshold) {
        nextIndex = activeIndex - 1;
      }

      nextIndex = (nextIndex + items.length) % items.length;

      if (nextIndex !== activeIndex) {
        setActive(nextIndex, true);
        return;
      }

      renderSlides(0);
    }

    const observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          section.classList.add('is-visible');
          observer.disconnect();
        }
      });
    }, { threshold: 0.35 });

    setActive(0, false);
    observer.observe(section);
    window.addEventListener('resize', function() {
      renderSlides(0);
    });
    
    if (slider) {
      slider.addEventListener('pointerdown', beginDrag);
      slider.addEventListener('pointerenter', moveCursor);
      slider.addEventListener('pointermove', moveDrag);
      slider.addEventListener('pointerup', endDrag);
      slider.addEventListener('pointercancel', endDrag);
    }
  });
});
