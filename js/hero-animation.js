/**
 * Hero Section Animation
 * Based on EntranceAnimationForImages - Variation 3
 * Scoped to #hero-section
 */

// Import preloadImages if using ES modules, otherwise use global
const preloadImages = (selector = 'img') => {
	return new Promise((resolve) => {
		// Use imagesLoaded if available (from CDN or local)
		if (typeof imagesLoaded !== 'undefined') {
			imagesLoaded(document.querySelectorAll(selector), {background: true}, resolve);
		} else {
			// Fallback: preload background images manually
			const elements = document.querySelectorAll(selector);
			let loaded = 0;
			const total = elements.length;
			
			if (total === 0) {
				resolve();
				return;
			}

			elements.forEach(element => {
				// Check if it's a background image
				const bgImage = window.getComputedStyle(element).backgroundImage;
				if (bgImage && bgImage !== 'none') {
					const urlMatch = bgImage.match(/url\(['"]?([^'"]+)['"]?\)/);
					if (urlMatch && urlMatch[1]) {
						const img = new Image();
						img.onload = () => {
							loaded++;
							if (loaded === total) resolve();
						};
						img.onerror = () => {
							loaded++;
							if (loaded === total) resolve();
						};
						img.src = urlMatch[1];
					} else {
						loaded++;
						if (loaded === total) resolve();
					}
				} else {
					loaded++;
					if (loaded === total) resolve();
				}
			});
		}
	});
};

const initHeroAnimation = () => {
	console.log('Hero Animation: Starting initialization...');
	const heroSection = document.querySelector('#hero-section');
	if (!heroSection) {
		console.warn('Hero Animation: #hero-section not found');
		return;
	}

	// Reset any previous animations - critical for refresh
	const cards = heroSection.querySelectorAll('.hero-card');
	const headings = heroSection.querySelector('.hero-headings');
	const group = heroSection.querySelector('.hero-group');
	const container = heroSection.querySelector('.hero-container');
	
	// Kill any existing GSAP animations on these elements
	if (typeof gsap !== 'undefined') {
		// Clean up previous matchMedia context if it exists
		if (window.heroAnimationCleanup && typeof window.heroAnimationCleanup === 'function') {
			try {
				window.heroAnimationCleanup();
			} catch(e) {
				console.log('Hero Animation: Error cleaning up previous context:', e);
			}
		}
		
		gsap.killTweensOf(cards);
		gsap.killTweensOf(headings);
		if (group) gsap.killTweensOf(group);
		if (container) gsap.killTweensOf(container);
	}
	
	console.log('Hero Animation: Cleared all previous animations');

	const debug = false;
	if (debug) {
		const debugEl = heroSection.querySelector("[data-debug]");
		if (debugEl) debugEl.classList.add("debug");
	}

	const breakPoint = 53 * 16; // 53em in pixels
	const isDesktop = window.innerWidth >= breakPoint;
	
	console.log(`Hero Animation: Screen width: ${window.innerWidth}px, isDesktop: ${isDesktop}`);
	
	// Check if GSAP is available
	if (typeof gsap === 'undefined') {
		console.warn('Hero Animation: GSAP is required but not loaded');
		// Fallback: at least show the elements
		cards.forEach(card => {
			card.style.opacity = '1';
			card.style.transform = 'translate(-50%, -50%) scale(1)';
		});
		if (headings) {
			headings.style.opacity = '1';
			headings.style.filter = 'none';
		}
		return;
	}

	console.log('Hero Animation: GSAP loaded, creating animation directly (bypassing matchMedia for reliability)...');
	
	// Direct animation without matchMedia to avoid caching issues
	// This ensures it runs on every page load/refresh
	const cardList = gsap.utils.toArray("#hero-section .hero-card");
	const count = cardList.length;

	console.log(`Hero Animation: Found ${count} cards`);

	if (count === 0) {
		console.warn('Hero Animation: No hero-card elements found');
		return;
	}

	const radius = isDesktop ? 250 : 180; // Distance from the image center to the screen center.
	const sliceAngle = (2 * Math.PI) / count;

	// Set initial state - cards start at center, invisible and scaled down
	// Force reset to ensure clean start on every refresh
	cardList.forEach((card, index) => {
		// Kill any existing animations on this card
		gsap.killTweensOf(card);
		// Reset to initial state
		gsap.set(card, {
			opacity: 0,
			scale: 0,
			x: 0,
			y: 0,
			rotation: 0,
			clearProps: "all"
		});
		// Also set inline styles to ensure reset
		card.style.opacity = '0';
		card.style.transform = 'translate(-50%, -50%) scale(0)';
	});
	
	// Reset headings
	const headingsEl = heroSection.querySelector('.hero-headings');
	if (headingsEl) {
		gsap.killTweensOf(headingsEl);
		gsap.set(headingsEl, {
			opacity: 0,
			filter: "blur(60px)",
			clearProps: "all"
		});
		headingsEl.style.opacity = '0';
		headingsEl.style.filter = 'blur(60px)';
	}

	// Calculate final positions
	const finalPositions = cardList.map((card, index) => ({
		x: Math.round(radius * Math.cos(sliceAngle * index - Math.PI / 4)),
		y: Math.round(radius * Math.sin(sliceAngle * index - Math.PI / 4)),
		rotation: (index + 1) * (360 / count)
	}));

	console.log('Hero Animation: Creating timeline...');
	const timeline = gsap
		.timeline({
			onStart: () => {
				console.log('Hero Animation: Timeline started!');
			},
			onComplete: () => {
				console.log('Hero Animation: Timeline completed!');
			}
		})
		.to(cardList, {
			stagger: 0.15,
			opacity: 1,
			scale: 1,
			duration: 1,
			x: (index) => finalPositions[index].x,
			y: (index) => finalPositions[index].y,
			rotation: (index) => finalPositions[index].rotation,
			ease: "power4.out",
			onStart: () => console.log('Hero Animation: Cards animation started'),
		})
		.to(
			"#hero-section .hero-group",
			{
				rotation: -360 - 90,
				duration: 3,
				ease: "power4.out",
			},
			0
		)
		.from(
			"#hero-section .hero-headings",
			{
				opacity: 0,
				filter: "blur(60px)",
				duration: 1,
			},
			1
		)
		.to(cardList, {
			repeat: -1,
			duration: 2,
			onRepeat: () => {
				gsap.to(cardList[Math.floor(Math.random() * count)], {
					rotateY: "+=180",
				});
			},
		})
		.to(
			"#hero-section .hero-container",
			{
				rotation: "-=360",
				duration: 20,
				ease: "none",
				repeat: -1,
			},
			0
		);
	
	console.log('Hero Animation: Timeline created successfully');
	
	// Reset timeline to start and force play - ensure it runs on every refresh
	timeline.progress(0);
	timeline.restart();
	timeline.play();
	console.log('Hero Animation: Timeline restarted and play() called');
	
	// Double-check: if timeline isn't playing after a short delay, force it
	setTimeout(() => {
		const currentProgress = timeline.progress();
		console.log(`Hero Animation: Checking timeline status - progress: ${currentProgress}, paused: ${timeline.paused()}`);
		if (timeline.paused() || (currentProgress === 0 && timeline.duration() > 0)) {
			console.log(`Hero Animation: Timeline was paused or not progressing, forcing restart...`);
			timeline.kill();
			timeline.progress(0);
			timeline.restart();
			timeline.play();
		} else {
			console.log(`Hero Animation: Timeline is playing correctly, progress: ${currentProgress}`);
		}
	}, 300);
	
	// Additional fallback: Force restart after 1 second if still not playing
	setTimeout(() => {
		if (timeline && (timeline.paused() || timeline.progress() === 0)) {
			console.log('Hero Animation: Fallback - forcing animation restart after 1 second');
			timeline.kill();
			timeline.progress(0);
			timeline.restart();
			timeline.play();
		}
	}, 1000);
	
	// Store timeline reference for cleanup
	window.heroAnimationTimeline = timeline;
};

// Initialize when DOM is ready and images are loaded
function init() {
	console.log('Hero Animation: Init function called');
	const heroSection = document.querySelector('#hero-section');
	if (!heroSection) {
		console.warn('Hero Animation: #hero-section not found, retrying...');
		// Retry after a short delay
		setTimeout(init, 200);
		return;
	}

	console.log('Hero Animation: Hero section found');

	// Wait for GSAP to be available with timeout
	let gsapCheckCount = 0;
	const maxGSAPChecks = 50; // 5 seconds max wait

	function waitForGSAP() {
		gsapCheckCount++;
		
		if (typeof gsap !== 'undefined') {
			console.log('Hero Animation: GSAP is ready');
			
			// Wait for images to load, but don't wait too long
			preloadImages("#hero-section .hero-card__img").then(() => {
				console.log('Hero Animation: Images loaded, initializing animation...');
				document.body.classList.remove("loading");
				// Start animation immediately
				setTimeout(() => {
					initHeroAnimation();
				}, 50);
			}).catch(err => {
				console.warn('Hero Animation: Error preloading images:', err);
				// Initialize anyway - images will load progressively
				console.log('Hero Animation: Starting animation without waiting for all images...');
				setTimeout(() => {
					initHeroAnimation();
				}, 50);
			});
		} else if (gsapCheckCount < maxGSAPChecks) {
			// GSAP not ready yet, wait a bit more
			setTimeout(waitForGSAP, 100);
		} else {
			console.error('Hero Animation: GSAP failed to load after 5 seconds');
			// Show elements anyway as fallback
			const cards = heroSection.querySelectorAll('.hero-card');
			const headings = heroSection.querySelector('.hero-headings');
			cards.forEach(card => {
				card.style.opacity = '1';
				card.style.transform = 'translate(-50%, -50%) scale(1)';
			});
			if (headings) {
				headings.style.opacity = '1';
				headings.style.filter = 'none';
			}
		}
	}

	waitForGSAP();
}

// Multiple initialization strategies to ensure it runs
function startInitialization() {
	console.log('Hero Animation: Starting initialization process...');
	
	// Strategy 1: If DOM is ready, start immediately
	if (document.readyState === 'loading') {
		console.log('Hero Animation: DOM still loading, waiting for DOMContentLoaded...');
		document.addEventListener('DOMContentLoaded', () => {
			console.log('Hero Animation: DOMContentLoaded fired');
			setTimeout(init, 100);
		}, { once: true }); // Use once to prevent multiple calls
	} else {
		console.log('Hero Animation: DOM already loaded');
		// DOM already loaded, start immediately
		setTimeout(init, 100);
	}

	// Strategy 2: Also try on window load as backup
	window.addEventListener('load', () => {
		console.log('Hero Animation: Window load fired');
		// Check if animation already started
		const heroSection = document.querySelector('#hero-section');
		if (heroSection) {
			const cards = heroSection.querySelectorAll('.hero-card');
			const firstCard = cards[0];
			if (firstCard) {
				const opacity = window.getComputedStyle(firstCard).opacity;
				console.log(`Hero Animation: First card opacity is ${opacity}`);
				if (opacity === '0' || opacity === '0px') {
					console.log('Hero Animation: Cards still hidden, starting animation now...');
					setTimeout(init, 100);
				}
			}
		}
	}, { once: true });
}

// Start initialization immediately when script loads
startInitialization();

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
	module.exports = {
		initHeroAnimation,
		preloadImages
	};
}

// Expose globally
window.initHeroAnimation = initHeroAnimation;
