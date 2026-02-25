/**
 * Cursor Trail Effect
 * Creates a trail of circles that follow the mouse cursor
 */

(function() {
	'use strict';

	function initCursorTrail() {
		// Wait for GSAP to be available
		if (typeof gsap === 'undefined') {
			console.warn('Cursor Trail: GSAP is required but not loaded');
			setTimeout(initCursorTrail, 100);
			return;
		}

		const circles = document.querySelectorAll('.circle');
		
		if (circles.length === 0) {
			console.warn('Cursor Trail: No circle elements found');
			return;
		}

		// Track mouse position
		let mouseX = 0;
		let mouseY = 0;

		// Update mouse position
		document.addEventListener('mousemove', (e) => {
			mouseX = e.clientX;
			mouseY = e.clientY;

			// Animate circles to follow cursor
			gsap.to('.circle', {
				x: mouseX,
				y: mouseY,
				stagger: 0.01,
				duration: 0.05,
				ease: 'power2.out'
			});
		});

		// Hide cursor trail when mouse leaves window
		document.addEventListener('mouseleave', () => {
			gsap.to('.circle', {
				opacity: 0,
				duration: 0.3
			});
		});

		// Show cursor trail when mouse enters window
		document.addEventListener('mouseenter', () => {
			gsap.to('.circle', {
				opacity: 1,
				duration: 0.3
			});
		});

		console.log('Cursor Trail: Initialized with', circles.length, 'circles');
	}

	// Initialize when DOM and GSAP are ready
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initCursorTrail);
	} else {
		initCursorTrail();
	}

	// Also try on window load as fallback
	window.addEventListener('load', () => {
		if (typeof gsap !== 'undefined') {
			initCursorTrail();
		}
	});
})();
