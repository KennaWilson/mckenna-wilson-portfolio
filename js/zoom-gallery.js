// Zoom Gallery Animation
// Converted from TypeScript to JavaScript

(function() {
  'use strict';

  // Register GSAP plugins
  if (typeof gsap !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  class ZoomGallery {
    constructor() {
      this.init();
    }

    init() {
      // Wait for DOM and GSAP to be ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          this.setupPerspectiveGallery();
          this.setupParallaxSections();
        });
      } else {
        // DOM already loaded, but wait a bit for GSAP
        setTimeout(() => {
          this.setupPerspectiveGallery();
          this.setupParallaxSections();
        }, 100);
      }
    }

    setupPerspectiveGallery() {
      const container = document.querySelector('.perspective-gallery');
      if (!container) return;

      const perspectiveWrapper = document.querySelector('.perspective-gallery-wrapper');
      if (!perspectiveWrapper) return;

      const medias = Array.from(document.querySelectorAll('.perspective-gallery__media-wrapper'));
      if (medias.length === 0) return;

      const scales = [];
      medias.forEach((media) => {
        const scale = parseFloat(media.dataset.endScale || '2');
        scales.push(scale);
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: () => '+' + window.innerHeight * 5,
          scrub: 2,
          pin: true,
          anticipatePin: 1,
        },
      });

      tl.to(perspectiveWrapper, {
        z: '50dvh',
      });

      medias.forEach((media, index) => {
        tl.to(
          media,
          {
            scale: scales[index],
          },
          '<='
        );
      });
    }

    setupParallaxSections() {
      const sections = Array.from(document.querySelectorAll('.pinned-section'));
      const container = document.querySelector('.parallax-sections');
      const images = Array.from(document.querySelectorAll('.parallax-sections .img'));

      if (sections.length === 0 || !container || images.length === 0) return;

      // Set initial clip paths
      if (sections[0]) {
        gsap.set(sections[0], { clipPath: 'polygon(0 0, 0 100%, 100% 100%, 100% 0)' });
      }
      if (sections[1]) {
        gsap.set(sections[1], { clipPath: 'polygon(0 0, 0 100%, 100% 100%, 100% 0)' });
      }

      if (images[0]) {
        gsap.set(images[0], { clipPath: 'polygon(0 0, 0 100%, 100% 100%, 100% 0)' });
      }
      if (images[1]) {
        gsap.set(images[1], { clipPath: 'polygon(0 0, 0 100%, 100% 100%, 100% 0)' });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: () => '+' + window.innerHeight * 5,
          scrub: 2,
          pin: true,
          anticipatePin: 1,
        },
      });

      if (sections[0]) {
        tl.to(sections[0], {
          clipPath: 'polygon(0 0, 0 0%, 100% 0%, 100% 0)',
          ease: 'none',
        });
      }

      if (sections[1]) {
        tl.to(sections[1], {
          clipPath: 'polygon(0 0, 0 0%, 100% 0%, 100% 0)',
          ease: 'none',
        });
      }

      const imagesTl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: () => '+' + window.innerHeight * 5,
          scrub: 2,
        },
      });

      if (images[0]) {
        imagesTl.to(images[0], {
          clipPath: 'polygon(0 0, 0 0%, 100% 0%, 100% 0)',
          ease: 'none',
        });
      }

      if (images[1]) {
        imagesTl.to(images[1], {
          clipPath: 'polygon(0 0, 0 0%, 100% 0%, 100% 0)',
          ease: 'none',
        });
      }
    }
  }

  // Initialize when GSAP is available
  function initZoomGallery() {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      new ZoomGallery();
    } else {
      // Retry after a delay
      setTimeout(initZoomGallery, 100);
    }
  }

  // Start initialization
  initZoomGallery();
})();
