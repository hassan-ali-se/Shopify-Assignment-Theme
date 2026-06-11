document.addEventListener('DOMContentLoaded', function() {
  const wrappers = document.querySelectorAll('.hero-banner-wrapper');
  
  wrappers.forEach(function(wrapper) {
    const slides = wrapper.querySelectorAll('.hero-banner__bg');
    if (slides.length <= 1) return;

    const thumbImg = wrapper.querySelector('.hero-slider-nav__thumb-img');
    const currentCounter = wrapper.querySelector('.hero-slider-nav__current');
    const thumbBtn = wrapper.querySelector('.hero-slider-nav__thumb-container');
    let currentIndex = 0;
    const totalSlides = slides.length;
    const autoplaySpeed = 10000;
    const revealDuration = 1400;
    let leaveTimer;
    let progressFrame;

    if(thumbBtn) {
      thumbBtn.style.setProperty('--hero-slider-duration', autoplaySpeed + 'ms');
    }

    function setProgress(progress) {
      if(!thumbBtn) return;
      const clampedProgress = Math.max(0, Math.min(progress, 1));
      const top = Math.min(clampedProgress * 4, 1) * 100;
      const right = Math.min(Math.max(clampedProgress * 4 - 1, 0), 1) * 100;
      const bottom = Math.min(Math.max(clampedProgress * 4 - 2, 0), 1) * 100;
      const left = Math.min(Math.max(clampedProgress * 4 - 3, 0), 1) * 100;

      thumbBtn.style.setProperty('--hero-progress-top', top + '%');
      thumbBtn.style.setProperty('--hero-progress-right', right + '%');
      thumbBtn.style.setProperty('--hero-progress-bottom', bottom + '%');
      thumbBtn.style.setProperty('--hero-progress-left', left + '%');
    }

    function startProgressTimer() {
      cancelAnimationFrame(progressFrame);
      const startedAt = performance.now();
      setProgress(0);

      function tick(now) {
        const progress = Math.min((now - startedAt) / autoplaySpeed, 1);
        setProgress(progress);

        if (progress < 1) {
          progressFrame = requestAnimationFrame(tick);
          return;
        }

        nextSlide();
      }

      progressFrame = requestAnimationFrame(tick);
    }

    function updateSlider(index) {
      const previousSlide = wrapper.querySelector('.hero-banner__bg.is-active');

      clearTimeout(leaveTimer);
      slides.forEach(slide => slide.classList.remove('is-leaving'));
      if (previousSlide && previousSlide !== slides[index]) {
        previousSlide.classList.add('is-leaving');
        leaveTimer = setTimeout(function() {
          previousSlide.classList.remove('is-leaving');
        }, revealDuration);
      }

      slides.forEach(slide => slide.classList.remove('is-active'));
      slides[index].classList.add('is-active');
      
      if(currentCounter) {
        currentCounter.textContent = '0' + (index + 1);
      }

      const nextIndex = (index + 1) % totalSlides;
      const nextThumb = slides[nextIndex].getAttribute('data-thumb');
      if(thumbImg && nextThumb) {
        thumbImg.src = nextThumb;
      }
    }

    function nextSlide() {
      currentIndex = (currentIndex + 1) % totalSlides;
      updateSlider(currentIndex);
      startProgressTimer();
    }

    updateSlider(0);
    startProgressTimer();

    if(thumbBtn) {
      thumbBtn.addEventListener('click', function() {
        nextSlide();
      });
    }
  });
});
