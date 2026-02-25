// Smooth Scrolling with GSAP ScrollTrigger (works without ScrollSmoother)
document.addEventListener('DOMContentLoaded', () => {
	gsap.registerPlugin(ScrollTrigger);
	
	// Animate heading on scroll
	const heading = document.querySelector('.heading');
	if (heading) {
		gsap.set(heading, {
			yPercent: -150,
			opacity: 1
		});
		
		gsap.to(heading, {
			yPercent: 0,
			force3D: true,
			scrollTrigger: {
				trigger: heading,
				start: "top 80%",
				end: "top 20%",
				scrub: 1
			}
		});
	}

	// Parallax effects for elements with data-speed attribute
	document.querySelectorAll('[data-speed]').forEach(element => {
		const speed = parseFloat(element.getAttribute('data-speed')) || 1;
		
		if (element.getAttribute('data-speed') === 'auto') {
			// Auto parallax for images
			gsap.to(element, {
				y: (i, target) => {
					return (target.offsetHeight - target.parentElement.offsetHeight) * 0.5;
				},
				ease: "none",
				force3D: true,
				scrollTrigger: {
					trigger: element.parentElement,
					start: "top bottom",
					end: "bottom top",
					scrub: true
				}
			});
		} else {
			// Speed-based parallax
			gsap.to(element, {
				y: (i, target) => {
					return (1 - speed) * 200;
				},
				ease: "none",
				force3D: true,
				scrollTrigger: {
					trigger: element.closest('section') || element.parentElement,
					start: "top bottom",
					end: "bottom top",
					scrub: true
				}
			});
		}
	});

	// Animate bars with different speeds
	document.querySelectorAll('.bar[data-speed]').forEach((bar, index) => {
		const speed = parseFloat(bar.getAttribute('data-speed')) || 1;
		const height = (speed - 0.8) * 100 + 20; // Scale height based on speed
		
		gsap.fromTo(bar, 
			{ height: "20px" },
			{
				height: `${height}%`,
				force3D: true,
				scrollTrigger: {
					trigger: bar,
					start: "top 80%",
					end: "top 20%",
					scrub: true
				}
			}
		);
	});

	// Stagger text animation
	const splitElement = document.getElementById("split-stagger");
	if (splitElement) {
		const text = splitElement.textContent;
		splitElement.innerHTML = '';
		const chars = [];
		
		text.split('').forEach((char, i) => {
			const span = document.createElement('span');
			span.textContent = char === ' ' ? '\u00A0' : char;
			span.style.display = 'inline-block';
			span.style.opacity = '0';
			span.style.transform = 'translateY(50px)';
			splitElement.appendChild(span);
			chars.push(span);
		});

		gsap.to(chars, {
			opacity: 1,
			y: 0,
			duration: 0.5,
			stagger: 0.05,
			force3D: true,
			scrollTrigger: {
				trigger: splitElement,
				start: "top 80%",
				toggleActions: "play none none reverse"
			}
		});
	}

	// Text container parallax effect
	document.querySelectorAll('.text-container p[data-speed]').forEach((p, index) => {
		const speed = parseFloat(p.getAttribute('data-speed')) || 1;
		gsap.to(p, {
			y: (1 - speed) * 100,
			ease: "none",
			force3D: true,
			scrollTrigger: {
				trigger: p.closest('.heading'),
				start: "top bottom",
				end: "bottom top",
				scrub: true
			}
		});
	});

	// Fade in sections on scroll
	gsap.utils.toArray('#content section').forEach((section, index) => {
		gsap.fromTo(section,
			{ opacity: 0, y: 50 },
			{
				opacity: 1,
				y: 0,
				duration: 1,
				force3D: true,
				scrollTrigger: {
					trigger: section,
					start: "top 80%",
					toggleActions: "play none none reverse"
				}
			}
		);
	});
});
