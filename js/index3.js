import { preloadImages, getInitialPosition, preloadFonts } from './utils.js';

// Prevent Splitting from processing content titles
if (typeof Splitting !== 'undefined') {
	const originalSplitting = Splitting;
	Splitting = function(selector) {
		// Exclude content titles from splitting
		if (!selector) {
			selector = '[data-splitting]';
		}
		// Remove data-splitting from content titles before Splitting runs
		const contentTitles = document.querySelectorAll('.menu-section .content__title');
		contentTitles.forEach(title => {
			delete title.dataset.splitting;
		});
		return originalSplitting(selector);
	};
}

Splitting();

// toggle effect button
const toggleButton = document.querySelector('button.cover__button');
// .clip element
const clipElement = document.querySelector('.clip');
// .clip element > .clip__img
const clipImage = clipElement.querySelector('.clip__img');

// Function to update button visibility based on current slide
// Function to update button visibility based on current slide
const updateButtonVisibility = () => {
    if (!toggleButton || !clipImage) return;
    
    // NEW: If the gallery is open (isOpen is false), keep the button hidden 
    // and don't let the rest of this function run.
    if (!isOpen) {
        toggleButton.classList.add('force-hide');
        toggleButton.style.opacity = '0';
        toggleButton.style.pointerEvents = 'none';
        return; 
    }

    let isSecondSlide = false;
    
    // ... (Keep your Method 1, 2, 3 check logic here) ...
    try {
        const clipImg = clipImage.style.backgroundImage || 
                       window.getComputedStyle(clipImage).backgroundImage || '';
        if (clipImg.includes('2.jpg')) isSecondSlide = true;
    } catch(e) {}
    
    // Update button based on slide check
    if (isSecondSlide) {
        toggleButton.classList.add('force-hide');
        toggleButton.style.opacity = '0';
        toggleButton.style.pointerEvents = 'none';
    } else {
        // Only show it if the gallery is NOT open
        toggleButton.classList.remove('force-hide');
        toggleButton.style.opacity = '1';
        toggleButton.style.pointerEvents = 'auto';
        toggleButton.style.display = 'block';
        toggleButton.style.visibility = 'visible';
    }
};

const getSlides = () => document.querySelectorAll('.slide:not(.slide--current)');
let slides = getSlides();
const title = document.querySelector('.cover__title');
const titleChars = title.querySelectorAll('.char');
const coverButton = document.querySelector('.cover__button');

let isOpen = true;
let isAnimating = false;
let gridTimeline, previewTimeline;

const toggleEffect = () => {
    if ( isAnimating ) return;
    if ( isOpen ) {
        showSlider();
    }
    else {
        showPreview();
    }
    isOpen = !isOpen;
};

// effect for showing the slider (GALLERY VIEW)
// effect for showing the slider (GALLERY VIEW)
const showSlider = () => {
    isAnimating = true;
    slides = getSlides();
    
    gridTimeline = gsap.timeline({
        defaults: {
            duration: 1.2,
            ease: 'power4.inOut',
        },
        onComplete: () => isAnimating = false
    })
    .addLabel('start', 0)
    .set(clipElement, {willChange: 'clip-path'})
    .set(titleChars, {transformOrigin: '50% 0%'})
    
    .to(clipElement, {
        clipPath: 'inset(22% 39% round 1vw)',
        force3D: true
    }, 'start')
    .to(clipImage, {
        scale: 0.85,
        force3D: true
    }, 'start')
    
    // PASTE THIS HERE:
    .to(coverButton, {
        duration: 0.6,
        opacity: 0,
        pointerEvents: 'none',
        ease: 'power2.out',
        force3D: true,
        onStart: () => coverButton.classList.add('force-hide') 
    }, 'start');

    // ... (rest of the code for slides and titleChars)
    for (const [pos,slide] of slides.entries()) {
        const {x,y} = getInitialPosition(slide,4000);
        gridTimeline.fromTo(slide, {
            opacity: 0,
            x: x,
            y: y
        }, {
            ease: 'power4',
            delay: pos*.02,
            opacity: 1,
            x: 0,
            y: 0,
            force3D: true
        }, 'start')
    }

    gridTimeline
    .to(titleChars, {
        duration: 0.8,
        scaleY: 8,
        scaleX: 0.1,
        opacity: 0,
        force3D: true,
        stagger: {
            amount: 0.25,
            from: '0'
        }
    }, 'start')
    .call(() => {
        // Enable scrolling when gallery is open
        document.body.classList.add('gallery-open');
        updateButtonVisibility();
    });
};

// effect for showing the large preview image (HERO VIEW)
const showPreview = () => {
    isAnimating = true;
    slides = getSlides();

    previewTimeline = gsap.timeline({
        defaults: {
            duration: 1.2,
            ease: 'power4.inOut',
        },
        onComplete: () => isAnimating = false
    })
    .addLabel('start', 0)
    .set(clipElement, {willChange: 'clip-path'})
    .set(titleChars, {transformOrigin: '50% 100%'})
    
    // --- ADDED: Smoothly show the button when returning to Hero ---
    .to(coverButton, {
        duration: 0.8,
        opacity: 1,
        pointerEvents: 'auto',
        ease: 'power2.in',
        force3D: true
    }, 'start');
    
    for (const slide of slides) {
        const {x,y} = getInitialPosition(slide,1000);
        previewTimeline.to(slide, {
            opacity: 1,
            ease: 'power4.inOut',
            x: x,
            y: y,
            force3D: true
        }, 'start')
    };

    previewTimeline
    .to(clipImage, {
        scale: 1,
        force3D: true
    }, 'start')
    .fromTo(clipElement, {
        clipPath: 'inset(22% 39% round 1vw)'
    }, {
        clipPath: 'inset(0% 0% round 0vw)',
        force3D: true
    }, 'start')
    .fromTo(clipImage, {
        filter: 'brightness(100%) saturate(100%)'
    }, {
        duration: 0.4,
        ease: 'power1.in',
        filter: 'brightness(200%) saturate(200%)'
    }, 'start')
    .to(clipImage, {
        duration: 0.8,
        ease: 'power1',
        filter: 'brightness(100%) saturate(100%)'
    }, 'start+=0.4')
    .fromTo(titleChars, {
        scaleY: 8,
        scaleX: 0.1,
        opacity: 0,
    }, {
        duration: 0.8,
        scaleY: 1,
        scaleX: 1,
        opacity: 1,
        force3D: true,
        stagger: {
            amount: 0.25,
            from: 'end'
        }
    }, 'start')
    .call(() => {
        // Disable scrolling when returning to preview
        document.body.classList.remove('gallery-open');
        // Scroll back to top when closing gallery
        window.scrollTo({ top: 0, behavior: 'smooth' });
        updateButtonVisibility();
    });
};

const navigateToFirstSlide = () => {
    if (isAnimating) return;
    const allSlides = document.querySelectorAll('.slide');
    const firstSlide = Array.from(allSlides).find(slide => {
        const img = slide.querySelector('.slide__img');
        return img && img.style.backgroundImage.includes('demo3/1.jpg');
    });
    if (!firstSlide) return;
    if (firstSlide.classList.contains('slide--current') && isOpen) return;
    
    allSlides.forEach(slide => slide.classList.remove('slide--current'));
    firstSlide.classList.add('slide--current');
    slides = getSlides();
    const firstSlideImg = firstSlide.querySelector('.slide__img');
    if (firstSlideImg) {
        clipImage.style.backgroundImage = firstSlideImg.style.backgroundImage;
    }
    if (!isOpen) {
        showPreview();
        isOpen = true;
    }
    updateButtonVisibility();
};

const homeLink = document.querySelector('a.nav-link[href="#home"]');
if (homeLink) {
    homeLink.addEventListener('click', (e) => {
        e.preventDefault();
        navigateToFirstSlide();
    });
}

const logoLink = document.querySelector('.nav-logo a[href="#home"]');
if (logoLink) {
    logoLink.addEventListener('click', (e) => {
        e.preventDefault();
        navigateToFirstSlide();
    });
}

// Handle About, Portfolio, and Contact navigation links
const aboutLink = document.querySelector('a.nav-link[href="#about"]');
if (aboutLink) {
    aboutLink.addEventListener('click', (e) => {
        e.preventDefault();
        const aboutSection = document.getElementById('about');
        if (aboutSection) {
            aboutSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
}

const portfolioLink = document.querySelector('a.nav-link[href="#portfolio"]');
if (portfolioLink) {
    portfolioLink.addEventListener('click', (e) => {
        e.preventDefault();
        // Scroll to top/main section
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

const contactLink = document.querySelector('a.nav-link[href="#contact"]');
if (contactLink) {
    contactLink.addEventListener('click', (e) => {
        e.preventDefault();
        const contactSection = document.getElementById('contact');
        if (contactSection) {
            contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
}

const setCurrentSlide = (targetSlide) => {
    if (isAnimating) return;
    const allSlides = document.querySelectorAll('.slide');
    allSlides.forEach(slide => slide.classList.remove('slide--current'));
    targetSlide.classList.add('slide--current');
    slides = getSlides();
    const targetSlideImg = targetSlide.querySelector('.slide__img');
    if (targetSlideImg) {
        clipImage.style.backgroundImage = targetSlideImg.style.backgroundImage;
    }
    updateButtonVisibility();
    setTimeout(() => updateButtonVisibility(), 50);
    setTimeout(() => updateButtonVisibility(), 200);
    if (!isOpen) {
        showPreview();
        isOpen = true;
    }
};

const allSlidesList = document.querySelectorAll('.slide');
allSlidesList.forEach(slide => {
    slide.style.cursor = 'pointer';
    slide.addEventListener('click', () => {
        if (!isAnimating) {
            setCurrentSlide(slide);
            setTimeout(() => {
                updateButtonVisibility();
                setTimeout(() => updateButtonVisibility(), 500);
            }, 100);
        }
    });
});

const observer = new MutationObserver(() => {
    updateButtonVisibility();
});

const slidesContainer = document.querySelector('.slides');
if (slidesContainer) {
    observer.observe(slidesContainer, {
        attributes: true,
        attributeFilter: ['class'],
        subtree: true,
        childList: false
    });
}

if (clipImage) {
    observer.observe(clipImage, {
        attributes: true,
        attributeFilter: ['style'],
        subtree: false
    });
}

updateButtonVisibility();
setInterval(() => {
    updateButtonVisibility();
}, 500);

toggleButton.addEventListener('click', () => toggleEffect());

Promise.all([preloadImages('.slide__img'), preloadFonts('lui6fbi')]).then(() => {
    document.body.classList.remove('loading');
    updateButtonVisibility();
    
    // Initialize trail effect on hero section after images are loaded
    // Only initialize if hero section exists and trail function is available
    if (typeof initHeroTrailEffect === 'function') {
        // Small delay to ensure existing animations are set up
        setTimeout(() => {
            initHeroTrailEffect();
        }, 100);
    }
});

// ------- Osmo [https://osmo.supply/] ------- //

function initNavBarAnimation() {
  // Select all .nav-item elements
  const navItems = document.querySelectorAll('.nav-item');
  
  if (navItems.length === 0) {
    console.log('No nav items found, retrying...');
    setTimeout(initNavBarAnimation, 100);
    return;
  }
  
  console.log('Found', navItems.length, 'nav items');
  
  // Helper function to add/remove a class to a sibling at a given offset
  const toggleSiblingClass = (items, index, offset, className, add) => {
    const sibling = items[index + offset];
    if (sibling) {
      sibling.classList.toggle(className, add);
    }
  };
  
  // Event listeners to toggle classes on hover
  navItems.forEach((item, index) => {
    const handleMouseEnter = (e) => {
      e.stopPropagation();
      item.classList.add('hover'); // Add .hover to current item
      // Toggle classes for siblings
      toggleSiblingClass(navItems, index, -1, 'sibling-close', true); // Previous sibling
      toggleSiblingClass(navItems, index, 1, 'sibling-close', true);  // Next sibling
      toggleSiblingClass(navItems, index, -2, 'sibling-far', true);   // Previous-previous sibling
      toggleSiblingClass(navItems, index, 2, 'sibling-far', true);    // Next-next sibling
    };
    
    const handleMouseLeave = (e) => {
      e.stopPropagation();
      item.classList.remove('hover'); // Remove .hover from current item
      // Toggle classes for siblings
      toggleSiblingClass(navItems, index, -1, 'sibling-close', false); // Previous sibling
      toggleSiblingClass(navItems, index, 1, 'sibling-close', false);  // Next sibling
      toggleSiblingClass(navItems, index, -2, 'sibling-far', false);   // Previous-previous sibling
      toggleSiblingClass(navItems, index, 2, 'sibling-far', false);    // Next-next sibling
    };
    
    item.addEventListener('mouseenter', handleMouseEnter);
    item.addEventListener('mouseleave', handleMouseLeave);
    
    // Also add to the link inside for better hover detection
    const link = item.querySelector('.nav-item__link');
    if (link) {
      link.addEventListener('mouseenter', handleMouseEnter);
      link.addEventListener('mouseleave', handleMouseLeave);
    }
  });
}

// Try multiple initialization strategies
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNavBarAnimation);
} else {
  initNavBarAnimation();
}

// Also try on window load as a fallback
window.addEventListener('load', () => {
  setTimeout(initNavBarAnimation, 100);
});
