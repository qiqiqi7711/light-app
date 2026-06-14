/* ============================================================
   棱镜拾光 - 交互脚本
   ============================================================ */

(function () {
    'use strict';

    // ==================== DOM 元素 ====================
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Hero 卡片
    const heroCards = document.querySelectorAll('.hero-card');
    const heroCardFills = document.querySelectorAll('.hero-card-fill');
    const heroCardNums = document.querySelectorAll('.hero-card-num');

    // 宠物喂食
    const btnFeed = document.getElementById('btnFeed');
    const feedEffect = document.getElementById('feedEffect');
    const butterfly = document.getElementById('butterfly');
    const cocoonBar = document.getElementById('cocoonBar');
    const energyBar = document.getElementById('energyBar');
    const cocoonVal = document.getElementById('cocoonVal');
    const energyVal = document.getElementById('energyVal');

    // 轮播
    const carouselTrack = document.getElementById('carouselTrack');
    const carouselDots = document.getElementById('carouselDots');
    const slides = document.querySelectorAll('.carousel-slide');

    // 标签切换
    const hotTabs = document.getElementById('hotTabs');
    const hotList = document.getElementById('hotList');
    const mineTabs = document.getElementById('mineTabs');
    const minePanels = document.getElementById('minePanels');

    // 数字统计
    const detailNums = document.querySelectorAll('.detail-num');

    // ==================== 导航栏滚动效果 ====================
    function updateNavbar() {
        if (window.scrollY > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', updateNavbar, { passive: true });
    updateNavbar(); // 初始化

    // ==================== 移动端菜单切换 ====================
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('open');
    });

    // 点击菜单项关闭
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('open');
        });
    });

    // 点击页面其他地方关闭菜单
    document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target) && navMenu.classList.contains('open')) {
            navToggle.classList.remove('active');
            navMenu.classList.remove('open');
        }
    });

    // ==================== 平滑滚动锚点 ====================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const navHeight = navbar.offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 10;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ==================== Hero 卡片入场动画 (IntersectionObserver) ====================
    const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const card = entry.target;
                const delay = parseInt(card.dataset.delay) || 0;

                setTimeout(() => {
                    card.classList.add('visible');
                    card.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
                }, delay);

                // 进度条动画
                const fill = card.querySelector('.hero-card-fill');
                const num = card.querySelector('.hero-card-num');

                if (fill && num) {
                    const targetPercent = parseInt(fill.dataset.target) || 0;
                    setTimeout(() => {
                        fill.style.width = targetPercent + '%';
                        // 数字递增动画
                        let current = 0;
                        const step = targetPercent / 40;
                        const timer = setInterval(() => {
                            current += step;
                            if (current >= targetPercent) {
                                current = targetPercent;
                                clearInterval(timer);
                            }
                            num.innerHTML = Math.round(current) + '<span> / 100</span>';
                        }, 30);
                    }, delay + 300);
                }

                heroObserver.unobserve(card);
            }
        });
    }, { threshold: 0.3 });

    heroCards.forEach(card => heroObserver.observe(card));

    // ==================== 轮播图 ====================
    let currentSlide = 0;
    const totalSlides = slides.length;
    let autoPlayInterval;

    // 创建指示点
    function createDots() {
        carouselDots.innerHTML = '';
        for (let i = 0; i < totalSlides; i++) {
            const dot = document.createElement('div');
            dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
            dot.addEventListener('click', () => goToSlide(i));
            carouselDots.appendChild(dot);
        }
    }

    function goToSlide(index) {
        currentSlide = index;
        carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
        // 更新指示点
        const dots = carouselDots.querySelectorAll('.carousel-dot');
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlide);
        });
        resetAutoPlay();
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % totalSlides;
        goToSlide(currentSlide);
    }

    function resetAutoPlay() {
        clearInterval(autoPlayInterval);
        autoPlayInterval = setInterval(nextSlide, 4000);
    }

    if (slides.length > 0) {
        createDots();
        autoPlayInterval = setInterval(nextSlide, 4000);

        // 触摸滑动支持
        let touchStartX = 0;
        let touchEndX = 0;

        carouselTrack.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        carouselTrack.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    // 左滑 → 下一张
                    currentSlide = (currentSlide + 1) % totalSlides;
                } else {
                    // 右滑 → 上一张
                    currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
                }
                goToSlide(currentSlide);
            }
        });
    }

    // ==================== 宠物喂食交互 ====================
    let cocoonPercent = 65;
    let energyPercent = 80;

    btnFeed.addEventListener('click', () => {
        // 按钮脉冲动画
        btnFeed.classList.add('pulse');
        setTimeout(() => btnFeed.classList.remove('pulse'), 400);

        // 蝴蝶反应
        butterfly.style.animation = 'none';
        butterfly.offsetHeight; // 触发回流
        butterfly.style.animation = 'butterflyFloat 3s ease-in-out infinite';
        butterfly.style.transform = 'scale(1.15)';
        setTimeout(() => { butterfly.style.transform = ''; }, 300);

        // 能量+5
        energyPercent = Math.min(100, energyPercent + 5);
        cocoonPercent = Math.min(100, cocoonPercent + 2);

        // 更新进度条
        energyBar.style.width = energyPercent + '%';
        cocoonBar.style.width = cocoonPercent + '%';
        energyVal.textContent = energyPercent + '%';
        cocoonVal.textContent = cocoonPercent + '%';

        // 飘字效果
        feedEffect.classList.add('show');
        feedEffect.style.left = (btnFeed.offsetLeft + btnFeed.offsetWidth / 2 - 20) + 'px';
        feedEffect.style.top = (btnFeed.offsetTop - 10) + 'px';
        setTimeout(() => feedEffect.classList.remove('show'), 1000);

        // 粒子效果
        createFeedParticles(btnFeed);
    });

    // 喂食粒子
    function createFeedParticles(btn) {
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top;

        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('span');
            particle.textContent = ['✨', '💫', '⭐', '🌟'][Math.floor(Math.random() * 4)];
            particle.style.cssText = `
                position: fixed;
                left: ${cx}px;
                top: ${cy}px;
                font-size: 0.8rem;
                pointer-events: none;
                z-index: 9999;
                transition: all 0.8s ease-out;
                opacity: 1;
            `;
            document.body.appendChild(particle);

            requestAnimationFrame(() => {
                particle.style.transform = `translate(${(Math.random() - 0.5) * 120}px, ${-40 - Math.random() * 80}px) scale(${0.5 + Math.random()})`;
                particle.style.opacity = '0';
            });

            setTimeout(() => particle.remove(), 800);
        }
    }

    // ==================== 本周热门标签切换 ====================
    hotTabs.addEventListener('click', (e) => {
        if (!e.target.classList.contains('tab-btn')) return;

        // 更新标签状态
        hotTabs.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');

        const category = e.target.dataset.tab;
        const items = hotList.querySelectorAll('.hot-item');

        items.forEach(item => {
            if (category === 'all' || item.dataset.cat === category) {
                item.style.display = 'flex';
                item.style.animation = 'fadeInUp 0.4s ease-out';
            } else {
                item.style.display = 'none';
            }
        });
    });

    // ==================== 我的博物馆标签切换 ====================
    mineTabs.addEventListener('click', (e) => {
        if (!e.target.classList.contains('mine-tab')) return;

        mineTabs.querySelectorAll('.mine-tab').forEach(tab => tab.classList.remove('active'));
        e.target.classList.add('active');

        const panelName = e.target.dataset.mine;
        minePanels.querySelectorAll('.mine-panel').forEach(panel => {
            panel.classList.remove('active');
            if (panel.dataset.mine === panelName) {
                panel.classList.add('active');
                panel.style.animation = 'fadeInUp 0.4s ease-out';
            }
        });
    });

    // ==================== 数字递增动画 (个人中心) ====================
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.count) || 0;
                animateNumber(el, target);
                statsObserver.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    detailNums.forEach(num => statsObserver.observe(num));

    function animateNumber(el, target) {
        let current = 0;
        const duration = 1500;
        const steps = 40;
        const increment = target / steps;
        const interval = duration / steps;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            el.textContent = Math.round(current);
        }, interval);
    }

    // ==================== 蝴蝶点击 ====================
    butterfly.addEventListener('click', () => {
        butterfly.style.transform = 'scale(1.2) rotate(360deg)';
        butterfly.style.transition = 'transform 0.8s ease-out';
        setTimeout(() => {
            butterfly.style.transform = '';
            butterfly.style.transition = '';
        }, 800);

        // 点击蝴蝶也触发喂食
        energyPercent = Math.min(100, energyPercent + 3);
        energyBar.style.width = energyPercent + '%';
        energyVal.textContent = energyPercent + '%';
    });

    // ==================== 滚动显示动画 (通用) ====================
    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                scrollObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

    // 为功能卡片添加滚动动画
    document.querySelectorAll('.feature-card, .team-card, .biz-card, .compliance-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        scrollObserver.observe(el);
    });

    // ==================== 键盘导航支持 ====================
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('open')) {
            navToggle.classList.remove('active');
            navMenu.classList.remove('open');
        }
    });

    // ==================== 初始化完成日志 ====================
    console.log('🦋 棱镜拾光 - 页面交互已就绪');
    console.log('   ✨ Hero卡片动画 · 轮播 · 喂食互动 · 标签切换 · 数字动画');

})();
