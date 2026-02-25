/**
* animated-columns.js
* Adapted from Codrops demo for GSAP v3
*/
{
    const MathUtils = {
        lineEq: (y2, y1, x2, x1, currentVal) => {
            const m = (y2 - y1) / (x2 - x1);
            const b = y1 - m * x1;
            return m * currentVal + b;
        },
        lerp: (a, b, n) => (1 - n) * a + n * b,
        getRandomFloat: (min, max) => (Math.random() * (max - min) + min).toFixed(2)
    };
    const body = document.body;
    const docEl = document.documentElement;

    let winsize;
    const calcWinsize = () => winsize = {width: window.innerWidth, height: window.innerHeight};
    calcWinsize();
    
    // Debounce resize listener
    let resizeTimeout;
    const handleResize = () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(calcWinsize, 150);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    // Gets the mouse position
    const getMousePos = (ev) => {
        let posx = 0;
        let posy = 0;
        if (!ev) ev = window.event;
        if (ev.pageX || ev.pageY)   {
            posx = ev.pageX;
            posy = ev.pageY;
        }
        else if (ev.clientX || ev.clientY)  {
            posx = ev.clientX + body.scrollLeft + docEl.scrollLeft;
            posy = ev.clientY + body.scrollTop + docEl.scrollTop;
        }
        return { x : posx, y : posy }
    };
    let mousepos = {x: winsize.width/2, y: winsize.height/2};
    window.addEventListener('mousemove', ev => mousepos = getMousePos(ev));
    
    let activeTilt = {
        columns: true,
        letters: true,
    }

    // Simple text splitting function (replaces charming.js)
    function splitText(element) {
        const text = element.textContent;
        element.innerHTML = '';
        text.split('').forEach(char => {
            const span = document.createElement('span');
            span.textContent = char === ' ' ? '\u00A0' : char;
            element.appendChild(span);
        });
        return Array.from(element.querySelectorAll('span'));
    }

    // Custom cursor
    class Cursor {
        constructor(el) {
            this.DOM = {el: el};
            this.DOM.circle = this.DOM.el.querySelector('.cursor__inner--circle');
            if (!this.DOM.circle) return;
            this.bounds = this.DOM.circle.getBoundingClientRect();
            this.lastMousePos = {x:0, y:0};
            this.scale = 1;
            this.lastScale = 1;
            this.lastY = 0;
            requestAnimationFrame(() => this.render());
        }
        render() {
            if (!this.DOM.circle) return;
            this.lastMousePos.x = MathUtils.lerp(this.lastMousePos.x, mousepos.x - this.bounds.width/2, 0.15);
            this.lastMousePos.y = MathUtils.lerp(this.lastMousePos.y, mousepos.y - this.bounds.height/2, 0.15);
            this.direction = this.lastY - mousepos.y > 0 ? 'up' : 'down';
            this.lastScale = MathUtils.lerp(this.lastScale, this.scale, 0.15);
            this.DOM.circle.style.transform = `translateX(${(this.lastMousePos.x)}px) translateY(${this.lastMousePos.y}px) scale(${this.lastScale})`;
            this.lastY = mousepos.y;
            requestAnimationFrame(() => this.render());
        }
        enter() {
            this.scale = 1.5;
        }
        leave() {
            this.scale = 1;
        }
        click() {
            this.lastScale = .4;
        }
    }

    // Vertical images column
    class Column {
        constructor(el) {
            this.DOM = {el: el};
            const rect = this.DOM.el.getBoundingClientRect();
            this.height = rect.height;
            this.isBottom = this.DOM.el.classList.contains('column--bottom');
            this.tilt();
        }
        tilt() {
            let translationVals = {tx: 0, ty: 0};
            const randX = MathUtils.getRandomFloat(5,20);
            const rY1 = this.isBottom ? MathUtils.getRandomFloat(10,30) : MathUtils.getRandomFloat(30,80);
            const rY2 = this.isBottom ? MathUtils.getRandomFloat(30,80) : MathUtils.getRandomFloat(10,30);
            const render = () => {
                if ( activeTilt.columns ) {
                    translationVals.tx = MathUtils.lerp(translationVals.tx, MathUtils.lineEq(-randX, randX, winsize.width, 0, mousepos.x), 0.03);
                    translationVals.ty = MathUtils.lerp(translationVals.ty, MathUtils.lineEq(this.isBottom ? -rY1 : rY2, this.isBottom ? rY2 : -rY1, winsize.height, 0, mousepos.y), 0.03);
                    gsap.set(this.DOM.el, {
                        x: translationVals.tx, 
                        y: translationVals.ty,
                        rotation: 0.01
                    });
                }
                else {
                    translationVals = {tx: 0, ty: 0};
                }
                requestAnimationFrame(render);
            }
            requestAnimationFrame(render);
        }
    }

    class ContentItem {
        constructor(el) {
            this.DOM = {el: el};
            this.DOM.title = this.DOM.el.querySelector('.item__content-title');
            if (this.DOM.title) {
                this.DOM.titleLetters = splitText(this.DOM.title);
                this.titleLettersTotal = this.DOM.titleLetters.length;
            }
            this.DOM.backCtrl = this.DOM.el.querySelector('.item__content-back');
            this.initEvents()
        }
        initEvents() {
            if (this.DOM.backCtrl) {
                this.DOM.backCtrl.addEventListener('click', (ev) => {
                    ev.preventDefault();
                    if (menu) menu.closeItem()
                });
            }
        }
        setCurrent() {
            this.DOM.el.classList.add('item--current');
        }
        resetCurrent() {
            this.DOM.el.classList.remove('item--current');
        }
    }

    // A Menu Item
    class MenuItem {
        constructor(el) {
            this.DOM = {el: el};
            this.DOM.letters = splitText(this.DOM.el);
            this.lettersTotal = this.DOM.letters.length;
            this.totalRandomLetters = 1;
            this.totalRandomLetters = this.totalRandomLetters <= this.lettersTotal ? this.totalRandomLetters : this.lettersTotal
            this.lettersTranslations = Array.from({length: this.totalRandomLetters}, _ => {
                const tr = MathUtils.getRandomFloat(10,50);
                return [-tr,tr];
            });
            this.lettersRotations = Array.from({length: this.totalRandomLetters}, _ => {
                const rr = MathUtils.getRandomFloat(0,6);
                return [-rr,rr];
            });
            this.initEvents();
        }
        initEvents() {
            this.mouseenterFn = _ => {
                const shuffled = [...this.DOM.letters].sort(() => 0.5 - Math.random());
                this.DOM.randLetters = shuffled.slice(0, this.totalRandomLetters);
            };
            this.mousemoveFn = (ev) => requestAnimationFrame(() => this.tilt(ev));
            this.mouseleaveFn = _ => this.resetTilt();
            this.DOM.el.addEventListener('mouseenter', this.mouseenterFn);
            this.DOM.el.addEventListener('mousemove', this.mousemoveFn);
            this.DOM.el.addEventListener('mouseleave', this.mouseleaveFn);
        }
        tilt(ev) {
            if ( !activeTilt.letters ) return;
            const docScrolls = {left : body.scrollLeft + docEl.scrollLeft, top : body.scrollTop + docEl.scrollTop};
            const bounds = this.DOM.el.getBoundingClientRect();
            const relmousepos = {x : mousepos.x - bounds.left - docScrolls.left, y : mousepos.y - bounds.top - docScrolls.top };
            for (const [index, letter] of this.DOM.randLetters.entries()) {
                gsap.to(letter, {
                    duration: 0.8,
                    ease: "power1.out",
                    y: MathUtils.lineEq(this.lettersTranslations[index][1],this.lettersTranslations[index][0], bounds.height, 0, relmousepos.y) * 0.3,
                    rotation: MathUtils.lineEq(this.lettersRotations[index][1],this.lettersRotations[index][0], bounds.height, 0, relmousepos.y) * 0.3,
                });
            }
        }
        resetTilt() {
            if ( !activeTilt.letters || !cursor) return;
            const tl = gsap.timeline();
            tl.to(this.DOM.randLetters, {
                duration: 0.2,
                ease: "power2.out",
                y: cursor.direction === 'up' ? '-=80%' : '+=80',
                rotation: cursor.direction === 'up' ? '-=10' : '+=10',
                opacity: 0,
            });
            gsap.to(this.DOM.randLetters, {
                duration: MathUtils.getRandomFloat(0.5,0.7),
                ease: "elastic.out(1,0.4)",
                y: '0%',
                rotation: 0,
                opacity: 1,
                stagger: 0.02,
                delay: 0.2
            });
        }
    }

    class Menu {
        constructor(el) {
            this.DOM = {el: el};
            this.DOM.items = document.querySelectorAll('.menu > .menu__item');
            this.menuItems = Array.from(this.DOM.items, item => new MenuItem(item));
            this.initEvents();
        }
        initEvents() {
            for (let menuItem of this.menuItems) {
                menuItem.DOM.el.addEventListener('click', () => this.openItem(menuItem));
            }
        }
        openItem(menuItem) {
            if ( this.isAnimating ) return;
            this.isAnimating = true;
            
            this.currentItem = this.menuItems.indexOf(menuItem);
            const contentItem = contentItems[this.currentItem];
            contentItem.setCurrent();
            
            activeTilt.columns = false;
            activeTilt.letters = false;
            
            const duration = 1.2;
            const columnsStagger = 0;

            this.openItemTimeline = gsap.timeline({
                onComplete: () => this.isAnimating = false,
            })
            .to(columnsElems, {
                duration: duration,
                ease: "power2.inOut",
                y: (i, t) => t.classList.contains('column--bottom') ? columns[i].height+winsize.height*.2 : -1*columns[i].height-winsize.height*.2,
                opacity: 0,
                stagger: columnsStagger
            }, 0)
            .to(columnsWrap, {
                duration: duration,
                ease: "power2.inOut",
                rotation: -2
            }, 0)
            .to(menuItem.DOM.letters, {
                duration: duration*.7,
                ease: "power2.inOut",
                y: (i,_) => i % 2 == 0 ? MathUtils.getRandomFloat(-250,-150) : MathUtils.getRandomFloat(150,250),
                rotation: `+=${MathUtils.getRandomFloat(0,20)}`,
                opacity: 0,
                stagger: -0.01
            }, 0)
            .to(this.menuItems.filter(item => item != menuItem).map(t => t.DOM.el), {
                duration: duration*.5,
                ease: "power2.inOut",
                opacity: 0
            }, 0)
            .to(content.first, {
                duration: duration*0.8,
                ease: "expo.out",
                y: '100%'
            }, duration+duration*columnsStagger*columnsTotal)
            .to(contentMove, {
                duration: duration*0.8,
                ease: "expo.out",
                y: '-100%'
            }, duration+duration*columnsStagger*columnsTotal)
            .set(contentItem.DOM.titleLetters, {
                opacity: 0
            }, duration+duration*columnsStagger*columnsTotal)
            .to(contentItem.DOM.titleLetters, {
                duration: duration,
                ease: "expo.out",
                y: 0,
                rotation: 0,
                opacity: 1,
                stagger: -0.01,
                startAt: {
                    y: (i,_) => i % 2 == 0 ? MathUtils.getRandomFloat(-35,-15) : MathUtils.getRandomFloat(15,35),
                    rotation: MathUtils.getRandomFloat(-20,0)
                }
            }, duration+duration*columnsStagger*columnsTotal);
        }
        closeItem() {
            if ( this.isAnimating ) return;
            this.isAnimating = true;

            const contentItem = contentItems[this.currentItem];
            const duration = 1;
            
            this.openItemTimeline = gsap.timeline({
                onComplete: () => {
                    activeTilt.columns = true;
                    activeTilt.letters = true;
                    this.isAnimating = false;  
                }
            })
            .to(contentItem.DOM.titleLetters, {
                duration: duration*0.6,
                ease: "power2.inOut",
                y: (i,_) => i % 2 == 0 ? MathUtils.getRandomFloat(-35,-15) : MathUtils.getRandomFloat(15,35),
                rotation: MathUtils.getRandomFloat(-20,0),
                opacity: 0,
                stagger: 0.01
            }, 0)
            .to([content.first, contentMove], {
                duration: duration*0.6,
                ease: "power2.inOut",
                y: '0%',
                onComplete: () => {
                    contentItem.resetCurrent();
                }
            }, 0.2)
            .to(columnsElems, {
                duration: duration,
                ease: "sine.out",
                y: 0,
                x: 0,
                opacity: 1,
                stagger: 0.02
            }, duration*0.6)
            .to(columnsWrap, {
                duration: duration,
                ease: "sine.out",
                rotation: 0
            }, duration*0.6)
            .to(this.menuItems[this.currentItem].DOM.letters, {
                duration: duration*.6,
                ease: "power2.out",
                y: 0,
                opacity: 1,
                rotation: 0
            }, duration)
            .to(this.DOM.items, {
                duration: duration*.6,
                ease: "sine.out",
                opacity: 1
            }, duration);
        }
    }

    // Initialize when DOM is ready
    document.addEventListener('DOMContentLoaded', () => {
        const cursorEl = document.querySelector('.cursor');
        const cursor = cursorEl ? new Cursor(cursorEl) : null;
        
        const content = {
            first: document.querySelector('.content--first'),
            second: document.querySelector('.content--second')
        };
        
        if (!content.first || !content.second) return;
        
        const contentItems = Array.from(content.second.querySelectorAll('.item'), item => new ContentItem(item));
        const contentMove = content.first.querySelector('.content__move');
        const columnsWrap = document.querySelector('.columns');
        
        if (!columnsWrap) return;
        
        const columnsElems = columnsWrap.querySelectorAll('.column');
        const columnsTotal = columnsElems.length;
        let columns;

        const menu = new Menu(content.second.querySelector('.menu'));

        [...document.querySelectorAll('a')].forEach((link) => {
            if (cursor) {
                link.addEventListener('mouseenter', () => cursor.enter());
                link.addEventListener('mouseleave', () => cursor.leave());
            }
        });
        document.addEventListener('click', () => {
            if (cursor) cursor.click();
        });

        if (typeof imagesLoaded !== 'undefined') {
            imagesLoaded(document.querySelectorAll('.column__img'), {background: true}, () => {
                columns = Array.from(columnsElems, column => new Column(column));       
                document.body.classList.remove('loading');
            });
        } else {
            columns = Array.from(columnsElems, column => new Column(column));       
            document.body.classList.remove('loading');
        }
    });
}
