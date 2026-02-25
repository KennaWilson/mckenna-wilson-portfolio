/**
 * Image Carousel
 * Vanilla JavaScript version (converted from jQuery)
 */

(function() {
	'use strict';

	function initCarousel() {
		const carouselItems = document.querySelectorAll('.carousel-item');
		const moveRightBtn = document.getElementById('moveRight');
		const moveLeftBtn = document.getElementById('moveLeft');

		if (carouselItems.length === 0 || !moveRightBtn || !moveLeftBtn) {
			console.warn('Carousel: Required elements not found');
			return;
		}

		// Initialize first item as active
		carouselItems[0].classList.add('active');
		
		let current = 0;
		const total = carouselItems.length;

		function setSlide(prev, next) {
			let slide = current;
			
			if (next > total - 1) {
				slide = 0;
				current = 0;
			}
			
			if (next < 0) {
				slide = total - 1;
				current = total - 1;
			}

			// Remove active class from previous slide
			if (carouselItems[prev]) {
				carouselItems[prev].classList.remove('active');
			}
			
			// Add active class to current slide
			carouselItems[slide].classList.add('active');
		}

		// Move right
		moveRightBtn.addEventListener('click', function() {
			const next = current;
			current = current + 1;
			setSlide(next, current);
		});

		// Move left
		moveLeftBtn.addEventListener('click', function() {
			const prev = current;
			current = current - 1;
			setSlide(prev, current);
		});
	}

	// Initialize when DOM is ready
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initCarousel);
	} else {
		initCarousel();
	}
})();
