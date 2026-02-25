/**
 * Trail Effect Classes and Functions
 * Contains both ES6 classes for intro-trail-section and vanilla JS functions for hero-section
 */

/**
 * Base Trail class for creating trail effects
 */
class Trail {
	// DOM elements
	DOM = {
		// Main element (.trail)
		el: null,
		// Trail child elements (.trail__img or .trail__text)
		trailElems: null,
	};
	// option defaults
	defaults = {
		// 3d
		perspective: false,
		// Total number of inner image elements
		totalTrailElements: 4,
	};

	/**
	 * Constructor.
	 * @param {Element} DOM_el - the .trail element
	 */
	constructor(DOM_el, options) {
		this.DOM.el = DOM_el;
		this.options = Object.assign(this.defaults, options);

		// 3d
		if ( this.options.perspective ) {
			this.DOM.el.style.perspective = `${this.options.perspective}px`
		}
	}
}

/**
 * Class representing an image trail element (for intro-trail-section)
 */
export class TrailImage extends Trail {
	// the image path
	bgImage;

	/**
	 * Constructor.
	 * @param {Element} DOM_el - the .trail element
	 */
	constructor(DOM_el, options) {
		super(DOM_el, options);
		// Get the main element's background image url 
		this.bgImage = /(?:\(['"]?)(.*?)(?:['"]?\))/.exec(this.DOM.el.style.backgroundImage)[1];
		// Create the HTML markup for the trail elements
		this.layout();
	}
	/**
	 * Creates the HTML markup for the trail elements
	 */
	layout() {
		// Remove the background image from the main element
		this.DOM.el.style.backgroundImage = 'none';

		let innerHTML = '';
		for (let i = 0; i <= this.options.totalTrailElements - 1; ++i) {
			const opacityVal = i === this.options.totalTrailElements - 1 ? 1 : 0.8;
			innerHTML += `<img class="trail__img" src="${this.bgImage}" style="opacity: ${opacityVal}"/>`;
		}
		// Append to the main element
		this.DOM.el.innerHTML = innerHTML;

		// Get inner .trail__img elements
		this.DOM.trailElems = this.DOM.el.querySelectorAll('.trail__img');

		this.DOM.el.classList.add('trail');
	}
	reset() {
		this.DOM.el.classList.remove('trail');
		this.DOM.el.style.backgroundImage = `url(${this.bgImage})`;
		this.DOM.el.innerHTML = '';
		if ( this.options.perspective ) {
			this.DOM.el.style.perspective = 'none';
		}
	}
}

/**
 * Class representing a text trail element (for intro-trail-section)
 */
export class TrailText extends Trail {
	/**
	 * Constructor.
	 * @param {Element} DOM_el - the .trail element
	 */
	constructor(DOM_el, options) {
		super(DOM_el, options);
		// Create the HTML markup for the trail elements
		this.layout();
	}
	/**
	 * Creates the HTML markup for the trail elements
	 */
	layout() {
		// Get the main element's innerHTML
		this.content = this.DOM.el.innerHTML;

		let innerHTML = '';
		for (let i = 0; i <= this.options.totalTrailElements - 1; ++i) {
			const opacityVal = i === this.options.totalTrailElements - 1 ? 1 : 1/this.options.totalTrailElements * i + 1/this.options.totalTrailElements
			innerHTML += `<span class="trail__text" style="opacity: ${opacityVal}">${this.content}</span>`;
		}
		// Append to the main element
		this.DOM.el.innerHTML = innerHTML;

		// Get inner .trail__text elements
		this.DOM.trailElems = this.DOM.el.querySelectorAll('.trail__text');

		this.DOM.el.classList.add('trail');
	}
	reset() {
		this.DOM.el.classList.remove('trail');
		this.DOM.el.innerHTML = this.content;
		if ( this.options.perspective ) {
			this.DOM.el.style.perspective = 'none';
		}
	}
}

/**
 * Vanilla JS Trail Effect for Hero Section
 * Creates a trail effect on images in #hero-section
 */

/**
 * Creates trail effect on an image element
 * @param {HTMLElement} imageEl - The image element with background-image style
 * @param {Object} options - Configuration options
 * @param {number} options.totalTrailElements - Number of trail clones (default: 8)
 * @param {number} options.perspective - 3D perspective value (default: false)
 * @returns {Object} Trail instance with reset method
 */
function createImageTrail(imageEl, options = {}) {
	if (!imageEl) {
		console.warn('Trail: Image element not found');
		return null;
	}

	const defaults = {
		totalTrailElements: 8,
		perspective: false
	};
	const opts = Object.assign(defaults, options);

	// Get the background image URL
	const bgImageMatch = /(?:\(['"]?)(.*?)(?:['"]?\))/.exec(imageEl.style.backgroundImage);
	if (!bgImageMatch || !bgImageMatch[1]) {
		console.warn('Trail: No background image found on element');
		return null;
	}
	const bgImage = bgImageMatch[1];

	// Store original background image
	const originalBgImage = imageEl.style.backgroundImage;
	const originalClassList = imageEl.className;

	// Create trail container
	const trailContainer = document.createElement('div');
	trailContainer.className = 'trail';
	
	// Ensure trail container fills the parent
	trailContainer.style.position = 'absolute';
	trailContainer.style.top = '0';
	trailContainer.style.left = '0';
	trailContainer.style.width = '100%';
	trailContainer.style.height = '100%';
	
	// Set perspective if specified
	if (opts.perspective) {
		trailContainer.style.perspective = `${opts.perspective}px`;
	}
	
	// Ensure parent has relative positioning for absolute children
	if (window.getComputedStyle(imageEl).position === 'static') {
		imageEl.style.position = 'relative';
	}

	// Create trail image elements
	const trailImages = [];
	for (let i = 0; i < opts.totalTrailElements; i++) {
		const img = document.createElement('img');
		img.className = 'trail__img';
		img.src = bgImage;
		// Last image has full opacity, others have decreasing opacity
		img.style.opacity = i === opts.totalTrailElements - 1 ? '1' : '0.8';
		trailContainer.appendChild(img);
		trailImages.push(img);
	}

	// Replace the original element's content with trail container
	// Store original styles
	const originalStyles = {
		backgroundImage: imageEl.style.backgroundImage,
		backgroundSize: imageEl.style.backgroundSize,
		backgroundRepeat: imageEl.style.backgroundRepeat,
		backgroundPosition: imageEl.style.backgroundPosition
	};

	// Clear background image and add trail container
	imageEl.style.backgroundImage = 'none';
	imageEl.appendChild(trailContainer);

	// Return trail instance with reset method
	return {
		container: trailContainer,
		trailImages: trailImages,
		originalElement: imageEl,
		originalStyles: originalStyles,
		originalBgImage: originalBgImage,
		options: opts,
		reset: function() {
			// Remove trail container
			if (trailContainer.parentNode === imageEl) {
				imageEl.removeChild(trailContainer);
			}
			// Restore original background image
			imageEl.style.backgroundImage = originalBgImage;
			// Restore original styles
			Object.keys(originalStyles).forEach(key => {
				imageEl.style[key] = originalStyles[key];
			});
		}
	};
}

/**
 * Initialize trail effect on hero section slide images
 * Only works on #hero-section to avoid interfering with other sections
 */
function initHeroTrailEffect() {
	const heroSection = document.querySelector('#hero-section');
	if (!heroSection) {
		console.warn('Trail: #hero-section not found');
		return;
	}

	// Get all slide images in hero section
	const slideImages = heroSection.querySelectorAll('.slide__img');
	if (slideImages.length === 0) {
		console.warn('Trail: No slide images found in #hero-section');
		return;
	}

	// Store trail instances
	const trailInstances = [];

	// Create trail effect on each slide image
	slideImages.forEach((slideImg, index) => {
		// Only apply trail to current/active slides or all slides
		// You can modify this condition based on your needs
		const slide = slideImg.closest('.slide');
		const isCurrent = slide && slide.classList.contains('slide--current');
		
		// Apply trail to all slides or just current one
		// Change this condition as needed
		if (true) { // Apply to all slides
			const trail = createImageTrail(slideImg, {
				totalTrailElements: 8,
				perspective: 1000
			});
			if (trail) {
				trailInstances.push(trail);
			}
		}
	});

	return trailInstances;
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
	module.exports = {
		createImageTrail,
		initHeroTrailEffect
	};
}

// Expose globally for use in other scripts (like index3.js)
window.createImageTrail = createImageTrail;
window.initHeroTrailEffect = initHeroTrailEffect;

// Don't auto-initialize - let it be called explicitly from index3.js or other scripts
// This prevents interference with existing animations
// To use: call initHeroTrailEffect() after your existing animations are set up
