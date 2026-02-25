// Shader Gradient Background
let shaderAnimationId = null;
let shaderResizeHandler = null;

function initShaderGradient() {
	const canvas = document.getElementById('shader-canvas');
	if (!canvas) return;
	
	const ctx = canvas.getContext('2d');
	canvas.width = window.innerWidth;
	canvas.height = window.innerHeight;
	
	// Shader parameters matching the provided props
	const config = {
		bgColor1: { r: 0, g: 0, b: 0 }, // #000000
		bgColor2: { r: 0, g: 0, b: 0 }, // #000000
		color1: { r: 0, g: 0, b: 0 }, // #000000
		color2: { r: 88, g: 93, b: 102 }, // #585d66
		color3: { r: 74, g: 92, b: 103 }, // #4a5c67
		uSpeed: 0.3,
		uStrength: 4,
		uFrequency: 5.5,
		uAmplitude: 1,
		uDensity: 0.5,
		brightness: 1.1,
		rotationZ: 50
	};
	
	let time = 0;
	let isAnimating = true;
	
	function draw() {
		if (!isAnimating) return;
		
		time += config.uSpeed * 0.01;
		
		// Fill with background color first
		ctx.fillStyle = `rgb(${config.bgColor1.r}, ${config.bgColor1.g}, ${config.bgColor1.b})`;
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		
		// Create radial gradient effect for the water plane
		const centerX = canvas.width / 2 + Math.cos(time + config.rotationZ * Math.PI / 180) * 100;
		const centerY = canvas.height / 2 + Math.sin(time + config.rotationZ * Math.PI / 180) * 100;
		const gradient = ctx.createRadialGradient(
			centerX, centerY, 0,
			centerX, centerY, Math.max(canvas.width, canvas.height) * 0.8
		);
		
		gradient.addColorStop(0, `rgb(${config.color1.r}, ${config.color1.g}, ${config.color1.b})`);
		gradient.addColorStop(0.4, `rgb(${config.color2.r}, ${config.color2.g}, ${config.color2.b})`);
		gradient.addColorStop(0.7, `rgb(${config.color3.r}, ${config.color3.g}, ${config.color3.b})`);
		gradient.addColorStop(1, `rgb(${config.bgColor2.r}, ${config.bgColor2.g}, ${config.bgColor2.b})`);
		
		ctx.fillStyle = gradient;
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		
		// Add wave effect with water plane simulation
		const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
		const data = imageData.data;
		
		for (let y = 0; y < canvas.height; y++) {
			for (let x = 0; x < canvas.width; x++) {
				const index = (y * canvas.width + x) * 4;
				const waveX = Math.sin((x * config.uFrequency / 100 + time * 50) * config.uDensity) * config.uAmplitude * config.uStrength;
				const waveY = Math.sin((y * config.uFrequency / 100 + time * 50) * config.uDensity) * config.uAmplitude * config.uStrength;
				const wave = (waveX + waveY) / 2;
				
				// Apply brightness
				const brightness = config.brightness;
				data[index] = Math.min(255, Math.max(0, data[index] * brightness + wave * 5));
				data[index + 1] = Math.min(255, Math.max(0, data[index + 1] * brightness + wave * 5));
				data[index + 2] = Math.min(255, Math.max(0, data[index + 2] * brightness + wave * 5));
			}
		}
		
		ctx.putImageData(imageData, 0, 0);
		
		shaderAnimationId = requestAnimationFrame(draw);
	}
	
	draw();
	
	// Handle resize with debouncing
	let resizeTimeout;
	shaderResizeHandler = () => {
		clearTimeout(resizeTimeout);
		resizeTimeout = setTimeout(() => {
			if (isAnimating) {
				canvas.width = window.innerWidth;
				canvas.height = window.innerHeight;
			}
		}, 150);
	};
	window.addEventListener('resize', shaderResizeHandler, { passive: true });
	
	// Store stop function for cleanup
	window.stopShaderGradient = () => {
		isAnimating = false;
		if (shaderAnimationId) {
			cancelAnimationFrame(shaderAnimationId);
			shaderAnimationId = null;
		}
		if (shaderResizeHandler) {
			window.removeEventListener('resize', shaderResizeHandler);
			shaderResizeHandler = null;
		}
		ctx.clearRect(0, 0, canvas.width, canvas.height);
	};
}

// Initialize shader gradient when DOM is ready
if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', initShaderGradient);
} else {
	initShaderGradient();
}

// Preloader with GSAP Animation
let blendEases = (startEase, endEase, blender) => {
	var s = gsap.parseEase(startEase),
		e = gsap.parseEase(endEase),
		blender = gsap.parseEase(blender || "power3.inOut");
	return function(v) {
		var b = blender(v);
		return s(v) * (1 - b) + e(v) * b;
	};
}

// Set SVG to visible
gsap.set('svg', {
	visibility: 'visible'
});

// Create animation timeline
let tl = gsap.timeline({
	repeat: -1
});

tl.to('#leader', {
	duration: 4,
	x: 36*3,
	ease: blendEases('circ.in', 'expo'),
	force3D: true
})
.to('.follower', {
	duration: 2,
	svgOrigin: gsap.utils.wrap(['328 300', '364 300', '400 300', '436 300', '472 300']),
	rotation: -180,
	force3D: true,
	stagger: {
		amount: 2
	},
	ease: blendEases('circ.in', 'expo')
}, 0)
.to('#whole', {
	x: 36,
	duration: 5,
	ease: 'linear',
	force3D: true
}, 0)
.to('.follower', {
	duration: 1.5,
	force3D: true,
	stagger: {
		amount: 1,
		repeat: 1,
		yoyo: true
	},
	ease: blendEases('power3.in', 'expo'),
	fillOpacity: 0
}, 0);

tl.timeScale(3);

// Minimum display time: 3 seconds
const minDisplayTime = 3000;
const startTime = Date.now();

// Function to hide the loader
function hideLoader() {
	const loaderOverlay = document.getElementById('loader-overlay');
	const body = document.body;
	
	if (loaderOverlay) {
		// Kill the GSAP timeline to stop animations
		if (tl) {
			tl.kill();
			tl = null;
		}
		
		// Stop the shader canvas animation
		if (typeof window.stopShaderGradient === 'function') {
			window.stopShaderGradient();
		}
		
		gsap.to(loaderOverlay, {
			duration: 0.5,
			opacity: 0,
			ease: 'power2.out',
			force3D: true,
			onComplete: () => {
				loaderOverlay.style.display = 'none';
				loaderOverlay.style.willChange = 'auto';
				body.classList.remove('loading');
			}
		});
	} else {
		body.classList.remove('loading');
	}
}

// Wait for page to fully load AND minimum display time
let pageLoaded = false;
let minTimePassed = false;

window.addEventListener('load', () => {
	pageLoaded = true;
	const elapsedTime = Date.now() - startTime;
	const remainingTime = Math.max(0, minDisplayTime - elapsedTime);
	
	if (remainingTime > 0) {
		setTimeout(() => {
			minTimePassed = true;
			if (pageLoaded && minTimePassed) {
				hideLoader();
			}
		}, remainingTime);
	} else {
		minTimePassed = true;
		if (pageLoaded && minTimePassed) {
			hideLoader();
		}
	}
});

// Fallback: ensure loader hides after minimum time even if load event doesn't fire
setTimeout(() => {
	minTimePassed = true;
	if (pageLoaded && minTimePassed) {
		hideLoader();
	}
}, minDisplayTime);
