/**
 * Menu Utils
 */

// Preload images
const preloadImages = (selector = 'img') => {
	return new Promise((resolve) => {
		if (typeof imagesLoaded !== 'undefined') {
			imagesLoaded(document.querySelectorAll(selector), {background: true}, resolve);
		} else {
			// Fallback if imagesLoaded is not available
			const images = document.querySelectorAll(selector);
			let loaded = 0;
			const total = images.length;
			
			if (total === 0) {
				resolve();
				return;
			}
			
			const checkComplete = () => {
				loaded++;
				if (loaded === total) {
					resolve();
				}
			};
			
			images.forEach(img => {
				if (img.complete) {
					checkComplete();
				} else {
					img.addEventListener('load', checkComplete);
					img.addEventListener('error', checkComplete);
				}
			});
		}
	});
};

// Map number x from range [a, b] to [c, d]
const map = (x, a, b, c, d) => (x - a) * (d - c) / (b - a) + c;

// Linear interpolation
const lerp = (a, b, n) => (1 - n) * a + n * b;

const calcWinsize = () => {
	return {width: window.innerWidth, height: window.innerHeight};
};

const distance = (x1, y1, x2, y2) => {
	var a = x1 - x2;
	var b = y1 - y2;
	return Math.hypot(a, b);
};

// Gets the mouse position
const getMousePos = e => {
	return { 
		x: e.clientX, 
		y: e.clientY 
	};
};

export { 
	preloadImages,
	map,
	lerp,
	calcWinsize, 
	distance,
	getMousePos
};
