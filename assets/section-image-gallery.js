document.addEventListener('DOMContentLoaded', function() {
  const sections = document.querySelectorAll('.image-gallery');
  
  sections.forEach(function(section) {
    const observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          section.classList.add('is-visible');
          observer.disconnect();
        }
      });
    }, { threshold: 0.15 });

    observer.observe(section);
  });
});
