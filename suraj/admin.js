// Shreyam Engineering & Power Solutions CMS - Admin Controller

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. CONFIGURATION AND INITIALIZATION ---
    const isSupabaseConfigured = 
        typeof supabase !== 'undefined' && 
        typeof SUPABASE_URL !== 'undefined' && 
        typeof SUPABASE_ANON_KEY !== 'undefined' && 
        SUPABASE_URL && 
        SUPABASE_ANON_KEY && 
        !SUPABASE_URL.includes('YOUR_SUPABASE') && 
        !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE');

    // Friendly connection guard
    if (!isSupabaseConfigured) {
        document.body.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:100vh; background:#0a0e17; color:#fff; text-align:center; padding:2rem; font-family:'Inter', sans-serif;">
                <div style="border: 2px solid #ef4444; padding: 3rem; border-radius: 16px; background: rgba(239, 68, 68, 0.05); max-width: 600px; box-shadow: 0 0 30px rgba(239, 68, 68, 0.1); margin: 20px;">
                    <i class="fa-solid fa-triangle-exclamation" style="font-size:3.5rem; color:#ef4444; margin-bottom:1.5rem; display:block;"></i>
                    <h1 style="font-family:'Outfit', sans-serif; font-size:2rem; margin-bottom:1rem;">Supabase Connection Required</h1>
                    <p style="color:#9ca3af; font-size:1rem; line-height:1.6; margin-bottom:2rem;">
                        To enable the Content Management System (CMS), please configure your Supabase credentials in the configuration file:
                        <br><br>
                        <code style="background:#111827; padding:0.5rem 1rem; border-radius:6px; color:#00f0ff; font-family:monospace; display:inline-block; font-size:0.9rem;">supabase-config.js</code>
                    </p>
                    <div style="text-align:left; background:#111827; padding:1.5rem; border-radius:10px; border:1px solid rgba(255,255,255,0.05); font-size:0.85rem; color:#f3f4f6; margin-bottom:2rem;">
                        <strong>Steps to resolve:</strong>
                        <ol style="margin-top:0.5rem; padding-left:1.2rem; line-height:1.8;">
                            <li>Open <a href="file:///c:/Users/s/Downloads/suraj/supabase-config.js" style="color:#00f0ff; text-decoration:underline;">supabase-config.js</a> in your code editor.</li>
                            <li>Enter your Supabase Project URL and Public Anon Key.</li>
                            <li>Save the file and refresh this page.</li>
                        </ol>
                    </div>
                    <a href="index.html" style="display:inline-flex; align-items:center; gap:0.5rem; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); color:#fff; padding:0.75rem 1.5rem; border-radius:8px; text-decoration:none; font-weight:600; transition:background 0.2s;" onmouseover="this.style.background='rgba(255,255,255,0.1)'" onmouseout="this.style.background='rgba(255,255,255,0.05)'">
                        <i class="fa-solid fa-arrow-left"></i> Return to Website
                    </a>
                </div>
            </div>
        `;
        return;
    }

    const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    // DOM Elements
    const loginView = document.getElementById('login-view');
    const dashboardView = document.getElementById('dashboard-view');
    const loginForm = document.getElementById('login-form');
    const logoutBtn = document.getElementById('logout-btn');
    const userEmailDisplay = document.getElementById('user-email-display');

    // Section Views
    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    const contentSections = document.querySelectorAll('.content-section');

    // Forms
    const generalContentForm = document.getElementById('general-content-form');
    const statsForm = document.getElementById('stats-form');
    const pillarsForm = document.getElementById('pillars-form');
    const changePasswordForm = document.getElementById('change-password-form');
    const createAdminForm = document.getElementById('create-admin-form');

    // Services Modal elements
    const serviceModal = document.getElementById('service-modal');
    const serviceModalForm = document.getElementById('service-modal-form');
    const addServiceBtn = document.getElementById('add-service-btn');
    const cancelServiceModal = document.getElementById('cancel-service-modal');
    const closeServiceModal = document.getElementById('close-service-modal');
    const serviceIdInput = document.getElementById('service-id-input');
    const adminServicesList = document.getElementById('admin-services-list');
    const serviceModalTitle = document.getElementById('service-modal-title');
    const saveServiceModalBtn = document.getElementById('save-service-modal-btn');

    // Alert systems
    const alertSuccess = document.getElementById('global-alert-success');
    const alertSuccessText = document.getElementById('global-alert-success-text');
    const alertError = document.getElementById('global-alert-error');
    const alertErrorText = document.getElementById('global-alert-error-text');
    const alertLoading = document.getElementById('global-alert-loading');
    const alertLoadingText = document.getElementById('global-alert-loading-text');

    let loadedServices = [];


    // --- 2. AUTHENTICATION & SESSION TRACKER ---
    supabaseClient.auth.onAuthStateChange((event, session) => {
        if (session) {
            // Logged in
            loginView.style.display = 'none';
            dashboardView.style.display = 'flex';
            userEmailDisplay.textContent = session.user.email;
            
            // Fetch initial dashboard contents
            fetchGeneralContent();
            fetchServices();
            fetchPillarsAndStats();
        } else {
            // Logged out
            loginView.style.display = 'flex';
            dashboardView.style.display = 'none';
        }
    });

    // Login Form handler
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        showLoading('Validating credentials...');
        try {
            const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
            hideLoading();
            if (error) {
                showError('Invalid login details. Please check your admin credentials.');
            } else {
                showSuccess('Access granted. Welcome back.');
                loginForm.reset();
            }
        } catch (err) {
            hideLoading();
            showError('Network connectivity problem. Try again later.');
        }
    });

    // Logout handler
    logoutBtn.addEventListener('click', async () => {
        showLoading('Signing out...');
        await supabaseClient.auth.signOut();
        hideLoading();
        showSuccess('Logged out successfully.');
    });


    // --- 3. DASHBOARD NAVIGATION TABS ---
    sidebarLinks.forEach(link => {
        link.addEventListener('click', () => {
            const targetId = link.getAttribute('data-target');
            
            // Remove active indicator from tabs
            sidebarLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Toggle panels display
            contentSections.forEach(section => {
                if (section.id === targetId) {
                    section.classList.add('active');
                } else {
                    section.classList.remove('active');
                }
            });
        });
    });


    // --- 4. GENERAL CONTENT MANAGEMENT ---
    async function fetchGeneralContent() {
        showLoading('Loading content variables...');
        try {
            const { data, error } = await supabaseClient
                .from('site_content')
                .select('*');
            
            hideLoading();
            if (error) throw error;

            if (data) {
                data.forEach(item => {
                    const inputEl = document.getElementById('field-' + item.key);
                    if (inputEl) {
                        inputEl.value = item.value;
                        
                        // Check if uploader preview exists
                        const previewEl = document.getElementById('preview-field-' + item.key);
                        if (previewEl && item.value) {
                            previewEl.src = item.value;
                            previewEl.classList.add('show');
                        }
                    }
                });
            }
        } catch (err) {
            hideLoading();
            showError('Failed to fetch general text content: ' + err.message);
        }
    }

    generalContentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        showLoading('Saving content updates...');
        
        // Compile updates array
        const inputs = generalContentForm.querySelectorAll('[id^="field-"]');
        const updates = [];

        inputs.forEach(input => {
            const key = input.id.replace('field-', '');
            const value = input.value.trim();
            updates.push({ key, value });
        });

        try {
            const { error } = await supabaseClient
                .from('site_content')
                .upsert(updates);

            hideLoading();
            if (error) throw error;

            showSuccess('General content successfully saved!');
        } catch (err) {
            hideLoading();
            showError('Failed to save general contents: ' + err.message);
        }
    });


    // --- 5. SERVICES CRUD MANAGEMENT ---
    async function fetchServices() {
        try {
            const { data, error } = await supabaseClient
                .from('services')
                .select('*')
                .order('sort_order', { ascending: true });
            
            if (error) throw error;
            loadedServices = data || [];
            renderAdminServicesList();
        } catch (err) {
            showError('Failed to load services database: ' + err.message);
        }
    }

    function renderAdminServicesList() {
        if (!adminServicesList) return;
        
        if (loadedServices.length === 0) {
            adminServicesList.innerHTML = `<div style="grid-column: span 2; text-align: center; color: var(--text-dim); padding: 3rem;">No services found. Click "Add New Service" to create one.</div>`;
            return;
        }

        adminServicesList.innerHTML = loadedServices.map(service => `
            <div class="glass-panel collection-item" id="admin-service-card-${service.id}">
                <img class="collection-item-img" src="${service.image_url || 'assets/images/service_hydropower.png'}" alt="Service Image" onerror="this.src='https://placehold.co/100/111827/00f0ff?text=No+Img';">
                <div class="collection-item-info">
                    <span class="tag">${escapeHtml(service.tag)}</span>
                    <h4>${escapeHtml(service.title)}</h4>
                    <p>${escapeHtml(service.description)}</p>
                    <span style="font-size: 0.7rem; color: var(--text-dim); margin-top:0.25rem; display:block;">Sort Order: ${service.sort_order}</span>
                </div>
                <div class="collection-item-actions">
                    <button class="btn-icon edit" onclick="openEditServiceModal(${service.id})" title="Edit Service">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button class="btn-icon delete" onclick="deleteService(${service.id})" title="Delete Service">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Modal triggers
    addServiceBtn.addEventListener('click', () => {
        serviceIdInput.value = '';
        serviceModalForm.reset();
        serviceModalTitle.textContent = 'Add Service';
        saveServiceModalBtn.innerHTML = 'Add Service <i class="fa-solid fa-plus"></i>';
        
        // Hide preview
        const previewEl = document.getElementById('preview-service-image-url');
        if (previewEl) {
            previewEl.src = '';
            previewEl.classList.remove('show');
        }

        serviceModal.classList.add('show');
    });

    const closeModal = () => {
        serviceModal.classList.remove('show');
    };
    cancelServiceModal.addEventListener('click', closeModal);
    closeServiceModal.addEventListener('click', closeModal);

    // Handle service submission (both Create & Update)
    serviceModalForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = serviceIdInput.value;
        const tag = document.getElementById('service-tag').value.trim();
        const title = document.getElementById('service-title').value.trim();
        const description = document.getElementById('service-description').value.trim();
        const image_url = document.getElementById('service-image-url').value.trim();
        const sort_order = parseInt(document.getElementById('service-order').value) || 0;

        showLoading(id ? 'Updating service...' : 'Creating service...');
        try {
            const payload = { tag, title, description, image_url, sort_order };
            let resultError = null;

            if (id) {
                // Update
                const { error } = await supabaseClient
                    .from('services')
                    .update(payload)
                    .eq('id', id);
                resultError = error;
            } else {
                // Insert
                const { error } = await supabaseClient
                    .from('services')
                    .insert([payload]);
                resultError = error;
            }

            hideLoading();
            if (resultError) throw resultError;

            showSuccess(id ? 'Service updated successfully!' : 'Service created successfully!');
            closeModal();
            fetchServices();
        } catch (err) {
            hideLoading();
            showError('Failed to save service: ' + err.message);
        }
    });

    // Make functions globally available for inline onclick attributes in render list
    window.openEditServiceModal = (id) => {
        const service = loadedServices.find(s => s.id === id);
        if (!service) return;

        serviceIdInput.value = service.id;
        document.getElementById('service-tag').value = service.tag;
        document.getElementById('service-title').value = service.title;
        document.getElementById('service-description').value = service.description;
        document.getElementById('service-image-url').value = service.image_url;
        document.getElementById('service-order').value = service.sort_order;

        serviceModalTitle.textContent = 'Edit Service';
        saveServiceModalBtn.innerHTML = 'Save Changes <i class="fa-solid fa-floppy-disk"></i>';
        
        // Show preview
        const previewEl = document.getElementById('preview-service-image-url');
        if (previewEl && service.image_url) {
            previewEl.src = service.image_url;
            previewEl.classList.add('show');
        }

        serviceModal.classList.add('show');
    };

    window.deleteService = async (id) => {
        if (!confirm('Are you sure you want to delete this engineering service? This cannot be undone.')) return;

        showLoading('Deleting service...');
        try {
            const { error } = await supabaseClient
                .from('services')
                .delete()
                .eq('id', id);

            hideLoading();
            if (error) throw error;

            showSuccess('Service deleted successfully.');
            fetchServices();
        } catch (err) {
            hideLoading();
            showError('Failed to delete service: ' + err.message);
        }
    };


    // --- 6. PILLARS & STATS MANAGEMENT ---
    async function fetchPillarsAndStats() {
        try {
            // Stats
            const { data: statsData, error: statsError } = await supabaseClient
                .from('stats')
                .select('*');
            if (statsError) throw statsError;

            // Pillars
            const { data: pillarsData, error: pillarsError } = await supabaseClient
                .from('pillars')
                .select('*')
                .order('sort_order', { ascending: true });
            if (pillarsError) throw pillarsError;

            renderStatsInputs(statsData || []);
            renderPillarsInputs(pillarsData || []);

        } catch (err) {
            showError('Failed to retrieve stats or pillars: ' + err.message);
        }
    }

    function renderStatsInputs(stats) {
        const container = document.getElementById('stats-inputs-container');
        if (!container) return;

        container.innerHTML = stats.map(stat => `
            <div class="form-group">
                <label for="stat-val-${stat.key}">${escapeHtml(stat.label)} Value</label>
                <input type="number" id="stat-val-${stat.key}" class="form-input" value="${stat.value}" data-key="${stat.key}" required style="padding-left:1rem;">
            </div>
            <div class="form-group">
                <label for="stat-lbl-${stat.key}">${escapeHtml(stat.label)} Label text</label>
                <input type="text" id="stat-lbl-${stat.key}" class="form-input" value="${escapeHtml(stat.label)}" data-key="${stat.key}" required style="padding-left:1rem;">
            </div>
        `).join('');
    }

    statsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        showLoading('Updating telemetry statistics...');

        const valInputs = statsForm.querySelectorAll('input[id^="stat-val-"]');
        const updates = [];

        valInputs.forEach(input => {
            const key = input.getAttribute('data-key');
            const value = parseInt(input.value) || 0;
            const labelInput = document.getElementById('stat-lbl-' + key);
            const label = labelInput ? labelInput.value.trim() : '';
            updates.push({ key, value, label });
        });

        try {
            const { error } = await supabaseClient
                .from('stats')
                .upsert(updates);

            hideLoading();
            if (error) throw error;
            showSuccess('Statistics successfully updated!');
            fetchPillarsAndStats();
        } catch (err) {
            hideLoading();
            showError('Failed to save statistics: ' + err.message);
        }
    });

    function renderPillarsInputs(pillars) {
        const container = document.getElementById('pillars-inputs-container');
        if (!container) return;

        container.innerHTML = pillars.map((pillar, index) => `
            <div style="border: 1px solid var(--border-color); padding: 1.5rem; border-radius: 8px; margin-bottom: 1.5rem; background: rgba(0,0,0,0.15);">
                <h5 style="margin-bottom: 1rem; color: var(--primary); font-size: 0.95rem;">Pillar #${index + 1}: ${escapeHtml(pillar.title)}</h5>
                <input type="hidden" class="pillar-id" value="${pillar.id}">
                <div class="form-grid">
                    <div class="form-group">
                        <label>Pillar Title</label>
                        <input type="text" class="form-input pillar-title" value="${escapeHtml(pillar.title)}" required style="padding-left:1rem;">
                    </div>
                    <div class="form-group">
                        <label>Icon CSS Class (FontAwesome)</label>
                        <input type="text" class="form-input pillar-icon-class" value="${escapeHtml(pillar.icon_class)}" required style="padding-left:1rem;">
                    </div>
                    <div class="form-group form-grid-full">
                        <label>Description Details</label>
                        <textarea class="form-input pillar-desc" required style="min-height: 80px;">${escapeHtml(pillar.description)}</textarea>
                    </div>
                </div>
            </div>
        `).join('');
    }

    pillarsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        showLoading('Updating value pillars...');

        const cards = pillarsForm.querySelectorAll('div[style*="border"]');
        const updates = [];

        cards.forEach(card => {
            const id = parseInt(card.querySelector('.pillar-id').value);
            const title = card.querySelector('.pillar-title').value.trim();
            const icon_class = card.querySelector('.pillar-icon-class').value.trim();
            const description = card.querySelector('.pillar-desc').value.trim();
            updates.push({ id, title, icon_class, description });
        });

        try {
            // Update individual rows since pillars use incremental serial primary keys
            for (const item of updates) {
                const { error } = await supabaseClient
                    .from('pillars')
                    .update({ title: item.title, icon_class: item.icon_class, description: item.description })
                    .eq('id', item.id);
                if (error) throw error;
            }

            hideLoading();
            showSuccess('Value pillars updated successfully!');
            fetchPillarsAndStats();
        } catch (err) {
            hideLoading();
            showError('Failed to save value pillars: ' + err.message);
        }
    });


    // --- 7. SECURITY & ACCOUNT SETTINGS ---
    
    // Change Password Form
    changePasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newPassword = document.getElementById('password-new').value;
        const confirmPassword = document.getElementById('password-confirm').value;

        if (newPassword !== confirmPassword) {
            showError('Passwords do not match. Please verify.');
            return;
        }

        showLoading('Updating credentials password...');
        try {
            const { data, error } = await supabaseClient.auth.updateUser({
                password: newPassword
            });

            hideLoading();
            if (error) throw error;

            showSuccess('Password updated successfully!');
            changePasswordForm.reset();
        } catch (err) {
            hideLoading();
            showError('Failed to update password: ' + err.message);
        }
    });

    // Make Admin Others / Create Admin Form
    createAdminForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('new-admin-email').value.trim();
        const password = document.getElementById('new-admin-password').value;

        showLoading('Registering new admin...');
        try {
            // Sign up a new user using email & password.
            // Supabase auth.signUp allows registration. Since RLS permits authenticated to write, any registered user can write.
            const { data, error } = await supabaseClient.auth.signUp({
                email: email,
                password: password
            });

            hideLoading();
            if (error) throw error;

            showSuccess(`New Admin account registered for ${email}!`);
            createAdminForm.reset();
        } catch (err) {
            hideLoading();
            showError('Failed to create admin account: ' + err.message);
        }
    });


    // --- 8. SUPABASE STORAGE FILE UPLOADER ---
    const uploadZones = document.querySelectorAll('.upload-zone');
    
    uploadZones.forEach(zone => {
        // Create hidden input element for this zone
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.style.display = 'none';
        zone.appendChild(fileInput);

        const targetInputId = zone.getAttribute('data-target-input');
        const bucketName = zone.getAttribute('data-bucket') || 'site-assets';
        const targetInput = document.getElementById(targetInputId);
        const previewImg = document.getElementById('preview-' + targetInputId);

        // Click event trigger
        zone.addEventListener('click', () => {
            fileInput.click();
        });

        // Drag and Drop triggers
        zone.addEventListener('dragover', (e) => {
            e.preventDefault();
            zone.style.borderColor = 'var(--primary)';
            zone.style.backgroundColor = 'rgba(0, 240, 255, 0.05)';
        });

        const resetZoneStyling = () => {
            zone.style.borderColor = 'var(--border-color)';
            zone.style.backgroundColor = 'rgba(10, 14, 23, 0.4)';
        };

        zone.addEventListener('dragleave', resetZoneStyling);
        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            resetZoneStyling();
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                const file = e.dataTransfer.files[0];
                handleFileUpload(file, bucketName, targetInput, previewImg);
            }
        });

        fileInput.addEventListener('change', () => {
            if (fileInput.files && fileInput.files.length > 0) {
                const file = fileInput.files[0];
                handleFileUpload(file, bucketName, targetInput, previewImg);
            }
        });
    });

    async function handleFileUpload(file, bucketName, targetInput, previewImg) {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showError('Selected file is not an image. Please choose an image format.');
            return;
        }

        showLoading('Uploading file to cloud storage...');
        try {
            // Generate unique filename to avoid duplicates
            const cleanFileName = file.name.replace(/[^a-zA-Z0-9.]/g, '_');
            const fileName = `${Date.now()}_${cleanFileName}`;

            const { data, error } = await supabaseClient.storage
                .from(bucketName)
                .upload(fileName, file, {
                    cacheControl: '3600',
                    upsert: false
                });

            if (error) throw error;

            // Get Public URL
            const { data: urlData } = supabaseClient.storage
                .from(bucketName)
                .getPublicUrl(fileName);

            if (!urlData || !urlData.publicUrl) {
                throw new Error('Could not retrieve public URL.');
            }

            const publicUrl = urlData.publicUrl;

            // Update Form Input value
            if (targetInput) {
                targetInput.value = publicUrl;
            }

            // Update Image Preview tag
            if (previewImg) {
                previewImg.src = publicUrl;
                previewImg.classList.add('show');
            }

            hideLoading();
            showSuccess('Image uploaded and previewed successfully!');
        } catch (err) {
            hideLoading();
            showError('Storage Upload error: ' + err.message);
        }
    }


    // --- 9. UTILITY ALERT HELPERS ---
    function showLoading(msg) {
        alertLoadingText.textContent = msg;
        alertLoading.classList.add('show');
        alertSuccess.classList.remove('show');
        alertError.classList.remove('show');
    }

    function hideLoading() {
        alertLoading.classList.remove('show');
    }

    function showSuccess(msg) {
        alertSuccessText.textContent = msg;
        alertSuccess.classList.add('show');
        setTimeout(() => {
            alertSuccess.classList.remove('show');
        }, 4000);
    }

    function showError(msg) {
        alertErrorText.textContent = msg;
        alertError.classList.add('show');
        setTimeout(() => {
            alertError.classList.remove('show');
        }, 6000);
    }

    // Helper to escape HTML values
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

});
