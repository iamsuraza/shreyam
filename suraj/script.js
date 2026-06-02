document.addEventListener('DOMContentLoaded', () => {

    // --- 1. MOBILE MENU TOGGLE ---
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        menuToggle.classList.toggle('active');
        // Toggle hamburger animation
        const spans = menuToggle.querySelectorAll('span');
        if (menuToggle.classList.contains('active')) {
            spans[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
        } else {
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        }
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            menuToggle.classList.remove('active');
            const spans = menuToggle.querySelectorAll('span');
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        });
    });


    // --- 2. HEADER SCROLL & ACTIVE INDICATORS ---
    const header = document.getElementById('site-header');
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Active link scroll spy
        let currentSection = '';
        const sections = document.querySelectorAll('section, header');
        
        sections.forEach(sec => {
            const secTop = sec.offsetTop;
            const secHeight = sec.clientHeight;
            if (window.scrollY >= secTop - 200) {
                currentSection = sec.getAttribute('id') || 'home';
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-sec') === currentSection) {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Init on load


    // --- 4. DYNAMIC STATS COUNTER ANIMATION ---
    const statsData = {
        'stat-projects': 15,
        'stat-power': 2,
        'stat-automation': 3,
        'stat-response': 45
    };

    let statsAnimated = false;

    const animateStats = () => {
        const statsSection = document.querySelector('.dashboard-section');
        if (!statsSection) return;

        const sectionPos = statsSection.getBoundingClientRect().top;
        const screenPos = window.innerHeight - 150;

        if (sectionPos < screenPos && !statsAnimated) {
            statsAnimated = true;

            Object.keys(statsData).forEach(id => {
                const element = document.getElementById(id);
                if (!element) return;

                const targetVal = statsData[id];
                let currentVal = 0;
                const duration = 2000; // 2 seconds
                const increment = targetVal / (duration / 30); // 30ms intervals

                const counterTimer = setInterval(() => {
                    currentVal += increment;
                    if (currentVal >= targetVal) {
                        element.textContent = targetVal + (id === 'stat-response' ? ' min' : '+');
                        clearInterval(counterTimer);
                    } else {
                        element.textContent = Math.floor(currentVal) + (id === 'stat-response' ? ' min' : '+');
                    }
                }, 30);
            });
        }
    };

    window.addEventListener('scroll', animateStats);
    animateStats(); // Run if page loads in-view


    // --- 5. LIVE SCADA TELEMETRY INTERACTION ---
    
    // SCADA Clock
    const updateScadaClock = () => {
        const clockEl = document.getElementById('scada-clock');
        if (!clockEl) return;
        
        const now = new Date();
        const hrs = String(now.getHours()).padStart(2, '0');
        const mins = String(now.getMinutes()).padStart(2, '0');
        const secs = String(now.getSeconds()).padStart(2, '0');
        clockEl.textContent = `SYS_OK | ${hrs}:${mins}:${secs}`;
    };
    setInterval(updateScadaClock, 1000);
    updateScadaClock(); // Initial run

    // SCADA Numerical Telemetry Fluctuations
    const fluctuateScadaData = () => {
        const freqEl = document.getElementById('scada-freq');
        const pfEl = document.getElementById('scada-pf');
        const voltEl = document.getElementById('scada-volt');

        if (freqEl) {
            const freq = (49.90 + Math.random() * 0.2).toFixed(2);
            freqEl.textContent = `${freq} Hz`;
            freqEl.style.color = (freq < 49.95 || freq > 50.05) ? '#ef4444' : '#00f0ff';
        }
        if (pfEl) {
            const pf = (0.96 + Math.random() * 0.03).toFixed(2);
            pfEl.textContent = `${pf} Cosφ`;
        }
        if (voltEl) {
            const volt = (413.5 + Math.random() * 4.5).toFixed(1);
            voltEl.textContent = `${volt} V`;
        }
    };
    setInterval(fluctuateScadaData, 2000);

    // SCADA real-time telemetry load chart bars fluctuations
    const fluctuateChart = () => {
        const bars = document.querySelectorAll('.scada-bar');
        bars.forEach(bar => {
            // Generate a random height percentage between 35% and 95%
            const newHeight = Math.floor(35 + Math.random() * 60);
            bar.style.height = `${newHeight}%`;
        });
    };
    setInterval(fluctuateChart, 3000);


    // --- 6. CONTACT FORM HANDLING & VALIDATION ---
    const inquiryForm = document.getElementById('inquiry-form');
    const formSuccessAlert = document.getElementById('form-success');
    const formErrorAlert = document.getElementById('form-error');

    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Perform simple field checks
            const name = document.getElementById('form-name').value.trim();
            const email = document.getElementById('form-email').value.trim();
            const phone = document.getElementById('form-phone').value.trim();
            const service = document.getElementById('form-service').value;
            const message = document.getElementById('form-message').value.trim();

            if (!name || !email || !phone || !service || !message) {
                // Show Error Alert
                formErrorAlert.style.display = 'block';
                formSuccessAlert.style.display = 'none';
                setTimeout(() => { formErrorAlert.style.display = 'none'; }, 5000);
                return;
            }

            // Construct the formatted WhatsApp message
            const company = document.getElementById('form-company').value.trim() || 'Individual Client';
            const serviceName = document.getElementById('form-service').options[document.getElementById('form-service').selectedIndex].text;
            
            const waMsg = `*SHREYAM ENGINEERING & POWER SOLUTION*
*New Technical Inquiry*
-------------------------------------------
👤 *Representative:* ${name}
🏢 *Company:* ${company}
📧 *Business Email:* ${email}
📞 *Contact Phone:* ${phone}
⚡ *Technical Solution:* ${serviceName}

📝 *Requirements:*
${message}
-------------------------------------------
Sent via Corporate Portal.`;

            // Destination WhatsApp: +977 981522666 (Nirajan Kumar, ED)
            const waUrl = `https://wa.me/977981522666?text=${encodeURIComponent(waMsg)}`;
            
            // Redirect to WhatsApp in new tab
            window.open(waUrl, '_blank');

            // Show visual success response of redirection
            formSuccessAlert.innerHTML = `<i class="fa-solid fa-circle-check"></i> Redirection to WhatsApp initiated. Thank you, ${name}! Your formatted inquiry details have been forwarded.`;
            formSuccessAlert.style.display = 'block';
            formErrorAlert.style.display = 'none';
            inquiryForm.reset();

            // Auto-hide alert after 8 seconds
            setTimeout(() => {
                formSuccessAlert.style.display = 'none';
            }, 8000);

            // Smooth scroll to the alert
            document.getElementById('inquiry-form-container').scrollIntoView({ behavior: 'smooth' });
        });
    }

});
