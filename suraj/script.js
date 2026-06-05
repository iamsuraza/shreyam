document.addEventListener('DOMContentLoaded', () => {

    // --- 0. SUPABASE CMS INTEGRATION ---
    const isSupabaseConfigured = 
        typeof supabase !== 'undefined' && 
        typeof SUPABASE_URL !== 'undefined' && 
        typeof SUPABASE_ANON_KEY !== 'undefined' && 
        SUPABASE_URL && 
        SUPABASE_ANON_KEY && 
        !SUPABASE_URL.includes('YOUR_SUPABASE') && 
        !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE');

    let supabaseClient = null;

    // Helper to escape HTML and prevent XSS
    function escapeHtml(text) {
        if (!text) return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return String(text).replace(/[&<>"']/g, function(m) { return map[m]; });
    }

    async function loadDynamicContent() {
        try {
            // 1. Fetch general site content text variables
            const { data: contentData, error: contentError } = await supabaseClient
                .from('site_content')
                .select('*');
            
            if (contentError) throw contentError;

            if (contentData) {
                contentData.forEach(item => {
                    const el = document.getElementById(item.key);
                    if (el) {
                        if (item.key === 'hero_bg_image' || item.key === 'director_avatar') {
                            el.src = item.value;
                        } else if (item.key === 'contact_map_link') {
                            el.href = item.value;
                        } else if (item.key === 'contact_phones') {
                            el.innerHTML = item.value.replace(/\n/g, '<br>');
                        } else if (item.key === 'director_phone') {
                            el.innerHTML = `<i class="fa-solid fa-phone"></i> Direct Line: ${escapeHtml(item.value)}`;
                        } else if (item.key === 'director_email') {
                            el.innerHTML = `<i class="fa-solid fa-envelope"></i> Email: ${escapeHtml(item.value)}`;
                        } else if (item.key === 'director_focus') {
                            el.innerHTML = `<i class="fa-solid fa-briefcase"></i> Core Focus: ${escapeHtml(item.value)}`;
                        } else if (item.key === 'director_quote') {
                            el.textContent = `"${item.value}"`;
                        } else if (item.key === 'hero_title' || item.key === 'about_title' || item.key === 'about_highlight') {
                            el.innerHTML = item.value; // Allow styling text gradients, etc.
                        } else {
                            el.textContent = item.value;
                        }
                    }
                });
            }

            // 2. Fetch value pillars
            const { data: pillarsData, error: pillarsError } = await supabaseClient
                .from('pillars')
                .select('*')
                .order('sort_order', { ascending: true });
            
            if (pillarsError) throw pillarsError;

            if (pillarsData && pillarsData.length > 0) {
                const pillarsContainer = document.getElementById('pillars-container');
                if (pillarsContainer) {
                    pillarsContainer.innerHTML = pillarsData.map(pillar => `
                        <div class="glass-panel pillar-card">
                            <div class="pillar-icon">
                                <i class="${escapeHtml(pillar.icon_class || 'fa-solid fa-gear')}"></i>
                            </div>
                            <h3>${escapeHtml(pillar.title)}</h3>
                            <p>${escapeHtml(pillar.description)}</p>
                        </div>
                    `).join('');
                }
            }

            // 3. Fetch services
            const { data: servicesData, error: servicesError } = await supabaseClient
                .from('services')
                .select('*')
                .order('sort_order', { ascending: true });
            
            if (servicesError) throw servicesError;

            if (servicesData && servicesData.length > 0) {
                const servicesContainer = document.getElementById('services-container');
                if (servicesContainer) {
                    servicesContainer.innerHTML = servicesData.map(service => `
                        <div class="service-card">
                            <div class="service-img">
                                <img src="${service.image_url || 'assets/images/service_hydropower.png'}" alt="${escapeHtml(service.title)}">
                            </div>
                            <div class="service-content">
                                <span class="service-tag">${escapeHtml(service.tag)}</span>
                                <h3>${escapeHtml(service.title)}</h3>
                                <p>${escapeHtml(service.description)}</p>
                            </div>
                        </div>
                    `).join('');
                }
            }

            // 4. Fetch stats
            const { data: statsDbData, error: statsError } = await supabaseClient
                .from('stats')
                .select('*');
            
            if (statsError) throw statsError;

            if (statsDbData) {
                statsDbData.forEach(stat => {
                    // Update statsData object values for counter animation
                    if (statsData.hasOwnProperty(stat.key)) {
                        statsData[stat.key] = stat.value;
                    }
                    // Update label element in DOM
                    const labelEl = document.getElementById(`${stat.key}-label`);
                    if (labelEl) {
                        labelEl.textContent = stat.label;
                    }
                });
                // Re-run stats animation in case the viewport is already focused here
                statsAnimated = false;
                animateStats();
            }

            // 5. Fetch maintenance timeline features
            const { data: maintData, error: maintError } = await supabaseClient
                .from('maintenance_features')
                .select('*')
                .order('sort_order', { ascending: true });
            
            if (maintError) throw maintError;

            if (maintData && maintData.length > 0) {
                const maintContainer = document.getElementById('maintenance-features-container');
                if (maintContainer) {
                    maintContainer.innerHTML = maintData.map((item, index) => `
                        <div class="m-feat-item">
                            <div class="m-feat-num">${String(index + 1).padStart(2, '0')}</div>
                            <div class="m-feat-text">
                                <h3>${escapeHtml(item.title)}</h3>
                                <p>${escapeHtml(item.description)}</p>
                            </div>
                        </div>
                    `).join('');
                }
            }

        } catch (err) {
            console.error('Error loading Supabase content:', err.message);
        }
    }

    if (isSupabaseConfigured) {
        supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        loadDynamicContent();
    }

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

            // Destination WhatsApp: +977 9815226636 (Nirajan Kumar, ED)
            const waUrl = `https://wa.me/9779815226636?text=${encodeURIComponent(waMsg)}`;
            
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
