/* ================================================
   PORTFOLIO — INTERACTIVITY + EDIT MODE
   ================================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ───── Elements ─────
    const navLinks    = document.querySelectorAll('.nav-link');
    const tabContents = document.querySelectorAll('.tab-content');
    const navToggle   = document.getElementById('navToggle');
    const navMenu     = document.getElementById('navLinks');
    const navbar      = document.getElementById('navbar');

    // Edit Panel Elements
    const fabEdit     = document.getElementById('fabEdit');
    const editPanel   = document.getElementById('editPanel');
    const editOverlay = document.getElementById('editOverlay');
    const editClose   = document.getElementById('editClose');
    const editSave    = document.getElementById('editSave');
    const editCancel  = document.getElementById('editCancel');
    const editReset   = document.getElementById('editReset');
    const toast       = document.getElementById('toast');
    const toastMsg    = document.getElementById('toastMsg');

    // ───── Tab Switching ─────
    function switchTab(tabId) {
        tabContents.forEach(tc => tc.classList.remove('active'));
        navLinks.forEach(nl => nl.classList.remove('active'));

        const target = document.getElementById(tabId);
        if (target) {
            target.classList.remove('active');
            void target.offsetWidth;
            target.classList.add('active');
        }

        navLinks.forEach(nl => {
            if (nl.getAttribute('data-tab') === tabId) {
                nl.classList.add('active');
            }
        });

        if (tabId === 'skills') animateSkillBars();

        navMenu.classList.remove('open');
        navToggle.classList.remove('open');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            switchTab(link.getAttribute('data-tab'));
        });
    });

    document.querySelectorAll('[data-tab]').forEach(el => {
        if (!el.classList.contains('nav-link')) {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                switchTab(el.getAttribute('data-tab'));
            });
        }
    });

    // ───── Mobile Menu Toggle ─────
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('open');
        navMenu.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
        if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
            navMenu.classList.remove('open');
            navToggle.classList.remove('open');
        }
    });

    // ───── Navbar scroll shadow ─────
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 20);
    });

    // ───── Animate Skill Bars ─────
    function animateSkillBars() {
        document.querySelectorAll('.skill-fill').forEach(fill => {
            const target = fill.style.getPropertyValue('--fill');
            fill.style.width = '0';
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    fill.style.width = target;
                });
            });
        });
    }

    // ───── Keyboard Navigation ─────
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            navMenu.classList.remove('open');
            navToggle.classList.remove('open');
            closeEditPanel();
        }
    });


    // ===================================================
    //  EDIT PANEL LOGIC
    // ===================================================

    // ───── Open / Close Edit Panel ─────
    function openEditPanel() {
        loadCurrentValues();
        editPanel.classList.add('open');
        editOverlay.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeEditPanel() {
        editPanel.classList.remove('open');
        editOverlay.classList.remove('open');
        document.body.style.overflow = '';
    }

    fabEdit.addEventListener('click', openEditPanel);
    editClose.addEventListener('click', closeEditPanel);
    editOverlay.addEventListener('click', closeEditPanel);
    editCancel.addEventListener('click', closeEditPanel);

    // ───── Accordion Toggle ─────
    document.querySelectorAll('.edit-accordion').forEach(btn => {
        btn.addEventListener('click', () => {
            const sectionId = btn.getAttribute('data-section');
            const content = document.getElementById(sectionId);
            const isOpen = content.classList.contains('open');

            // Close all
            document.querySelectorAll('.edit-accordion-content').forEach(c => c.classList.remove('open'));
            document.querySelectorAll('.edit-accordion').forEach(b => b.classList.remove('active'));

            // Toggle clicked
            if (!isOpen) {
                content.classList.add('open');
                btn.classList.add('active');
            }
        });
    });

    // ───── Toast ─────
    function showToast(msg) {
        toastMsg.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2500);
    }

    // ───── Helper: get text content from a DOM element (strip icons) ─────
    function getTextOnly(el) {
        if (!el) return '';
        let text = '';
        el.childNodes.forEach(n => {
            if (n.nodeType === Node.TEXT_NODE) text += n.textContent;
        });
        return text.trim();
    }

    // ───── PHOTO UPLOAD ─────
    const photoInput     = document.getElementById('photoInput');
    const photoPreviewImg = document.getElementById('photoPreviewImg');
    const photoUploadArea = document.getElementById('photoUploadArea');
    const photoRemove     = document.getElementById('photoRemove');
    let pendingPhotoDataUrl = null; // holds new photo until Save

    function handlePhotoFile(file) {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showToast('Please select an image file');
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            showToast('Image must be under 2MB');
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            pendingPhotoDataUrl = e.target.result;
            photoPreviewImg.src = pendingPhotoDataUrl;
        };
        reader.readAsDataURL(file);
    }

    photoInput.addEventListener('change', (e) => {
        handlePhotoFile(e.target.files[0]);
    });

    // Drag and drop
    photoUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        photoUploadArea.classList.add('drag-over');
    });
    photoUploadArea.addEventListener('dragleave', () => {
        photoUploadArea.classList.remove('drag-over');
    });
    photoUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        photoUploadArea.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        handlePhotoFile(file);
    });

    // Remove photo
    photoRemove.addEventListener('click', () => {
        pendingPhotoDataUrl = '__removed__';
        photoPreviewImg.src = 'profile.png';
        photoInput.value = '';
    });

    // Apply photo to all profile images on the page
    function applyPhoto(src) {
        const homeImg  = document.querySelector('#profilePhoto');
        const aboutImg = document.querySelector('#about .about-avatar img');
        if (homeImg)  homeImg.src = src;
        if (aboutImg) aboutImg.src = src;
    }

    // ───── LOAD current page values into the edit form ─────
    function loadCurrentValues() {
        const saved = JSON.parse(localStorage.getItem('portfolioData') || '{}');

        // HOME — Photo preview
        const savedPhoto = localStorage.getItem('portfolioPhoto');
        photoPreviewImg.src = savedPhoto || 'profile.png';
        pendingPhotoDataUrl = null; // reset pending
        photoInput.value = '';

        // HOME
        const heroName = document.querySelector('.hero-name');
        const heroSubtitle = document.querySelector('.hero-subtitle');
        const heroDesc = document.querySelector('.hero-description');
        document.getElementById('editName').value = saved.name || heroName?.textContent?.trim() || '';
        document.getElementById('editSubtitle').value = saved.subtitle || getTextOnly(heroSubtitle) || '';
        document.getElementById('editWelcome').value = saved.welcome || heroDesc?.textContent?.trim() || '';

        // PERSONAL
        const detailValues = document.querySelectorAll('#personal .detail-value');
        document.getElementById('editFullName').value = saved.fullName || detailValues[0]?.textContent?.trim() || '';
        document.getElementById('editFather').value = saved.father || detailValues[1]?.textContent?.trim() || '';
        document.getElementById('editMother').value = saved.mother || detailValues[2]?.textContent?.trim() || '';
        document.getElementById('editDob').value = saved.dob || detailValues[3]?.textContent?.trim() || '';
        document.getElementById('editGender').value = saved.gender || detailValues[4]?.textContent?.trim() || '';
        document.getElementById('editAge').value = saved.age || detailValues[5]?.textContent?.trim() || '';
        document.getElementById('editSiblings').value = saved.siblings || detailValues[6]?.textContent?.trim() || '';

        // CONTACT
        document.getElementById('editPhone').value = saved.phone || document.querySelector('#contactPhone p')?.textContent?.trim() || '';
        document.getElementById('editEmail').value = saved.email || document.querySelector('#contactEmail p')?.textContent?.trim() || '';
        document.getElementById('editGithub').value = saved.github || document.querySelector('#contactGithub')?.getAttribute('href') || '';
        document.getElementById('editLinkedin').value = saved.linkedin || document.querySelector('#contactLinkedin')?.getAttribute('href') || '';
        document.getElementById('editAddress').value = saved.address || document.querySelector('#contactAddress p')?.textContent?.trim() || '';

        // ABOUT
        const aboutParas = document.querySelectorAll('#about .about-text > p');
        document.getElementById('editAbout1').value = saved.about1 || aboutParas[0]?.textContent?.trim() || '';
        document.getElementById('editAbout2').value = saved.about2 || aboutParas[1]?.textContent?.trim() || '';
        document.getElementById('editAbout3').value = saved.about3 || aboutParas[2]?.textContent?.trim() || '';

        // EDUCATION
        const timelineCards = document.querySelectorAll('.timeline-card');
        // B.Tech
        document.getElementById('editDegree').value = saved.degree || timelineCards[0]?.querySelector('h3')?.textContent?.trim() || '';
        document.getElementById('editCollege').value = saved.college || getTextOnly(timelineCards[0]?.querySelector('.timeline-institution')) || '';
        document.getElementById('editDegreeYear').value = saved.degreeYear || getTextOnly(timelineCards[0]?.querySelector('.timeline-year')) || '';
        document.getElementById('editDegreeDesc').value = saved.degreeDesc || timelineCards[0]?.querySelector('.timeline-desc')?.textContent?.trim() || '';
        // Intermediate
        document.getElementById('editInter').value = saved.inter || timelineCards[1]?.querySelector('h3')?.textContent?.trim() || '';
        document.getElementById('editInterCollege').value = saved.interCollege || getTextOnly(timelineCards[1]?.querySelector('.timeline-institution')) || '';
        document.getElementById('editInterYear').value = saved.interYear || getTextOnly(timelineCards[1]?.querySelector('.timeline-year')) || '';
        document.getElementById('editInterScore').value = saved.interScore || getTextOnly(timelineCards[1]?.querySelector('.timeline-score')) || '';
        document.getElementById('editInterDesc').value = saved.interDesc || timelineCards[1]?.querySelector('.timeline-desc')?.textContent?.trim() || '';
        // 10th
        document.getElementById('editTenth').value = saved.tenth || timelineCards[2]?.querySelector('h3')?.textContent?.trim() || '';
        document.getElementById('editTenthSchool').value = saved.tenthSchool || getTextOnly(timelineCards[2]?.querySelector('.timeline-institution')) || '';
        document.getElementById('editTenthYear').value = saved.tenthYear || getTextOnly(timelineCards[2]?.querySelector('.timeline-year')) || '';
        document.getElementById('editTenthScore').value = saved.tenthScore || getTextOnly(timelineCards[2]?.querySelector('.timeline-score')) || '';
        document.getElementById('editTenthDesc').value = saved.tenthDesc || timelineCards[2]?.querySelector('.timeline-desc')?.textContent?.trim() || '';

        // SKILLS
        if (saved.techSkills) {
            document.getElementById('editTechSkills').value = saved.techSkills;
        } else {
            const techChips = document.querySelectorAll('#skills .skills-category:first-child .skill-chip');
            const techArr = [];
            techChips.forEach(chip => {
                const name = getTextOnly(chip);
                const fill = chip.querySelector('.skill-fill');
                const level = fill ? fill.style.getPropertyValue('--fill').replace('%', '') : '50';
                techArr.push(`${name}:${level}`);
            });
            document.getElementById('editTechSkills').value = techArr.join(', ');
        }

        if (saved.softSkills) {
            document.getElementById('editSoftSkills').value = saved.softSkills;
        } else {
            const softChips = document.querySelectorAll('#skills .skills-category:last-child .skill-chip');
            const softArr = [];
            softChips.forEach(chip => softArr.push(getTextOnly(chip)));
            document.getElementById('editSoftSkills').value = softArr.join(', ');
        }

        // ACHIEVEMENTS
        if (saved.certs) {
            document.getElementById('editCerts').value = saved.certs;
        } else {
            const certItems = document.querySelectorAll('#achievements .achievement-category:nth-child(1) .achievement-item');
            const lines = [];
            certItems.forEach(item => {
                const t = item.querySelector('h4')?.textContent?.trim() || '';
                const d = item.querySelector('p')?.textContent?.trim() || '';
                lines.push(`${t} | ${d}`);
            });
            document.getElementById('editCerts').value = lines.join('\n');
        }

        if (saved.hackathons) {
            document.getElementById('editHackathons').value = saved.hackathons;
        } else {
            const hackItems = document.querySelectorAll('#achievements .achievement-category:nth-child(2) .achievement-item');
            const lines = [];
            hackItems.forEach(item => {
                const t = item.querySelector('h4')?.textContent?.trim() || '';
                const d = item.querySelector('p')?.textContent?.trim() || '';
                lines.push(`${t} | ${d}`);
            });
            document.getElementById('editHackathons').value = lines.join('\n');
        }

        if (saved.otherAchieve) {
            document.getElementById('editOtherAchieve').value = saved.otherAchieve;
        } else {
            const otherItems = document.querySelectorAll('#achievements .achievement-category:nth-child(3) .achievement-item');
            const lines = [];
            otherItems.forEach(item => {
                const t = item.querySelector('h4')?.textContent?.trim() || '';
                const d = item.querySelector('p')?.textContent?.trim() || '';
                lines.push(`${t} | ${d}`);
            });
            document.getElementById('editOtherAchieve').value = lines.join('\n');
        }

        // PROJECTS
        document.getElementById('editProjTitle').value = saved.projTitle || document.querySelector('#projectPortfolio .project-info h3')?.textContent?.trim() || '';
        if (saved.projTags) {
            document.getElementById('editProjTags').value = saved.projTags;
        } else {
            const tags = document.querySelectorAll('#projectPortfolio .tag');
            const tagArr = [];
            tags.forEach(t => tagArr.push(t.textContent.trim()));
            document.getElementById('editProjTags').value = tagArr.join(', ');
        }
        document.getElementById('editProjDesc').value = saved.projDesc || document.querySelector('#projectPortfolio .project-info > p')?.textContent?.trim() || '';
        document.getElementById('editProjDemo').value = saved.projDemo || document.querySelector('#projectPortfolio .btn-primary')?.getAttribute('href') || '';
        document.getElementById('editProjCode').value = saved.projCode || document.querySelector('#projectPortfolio .btn-outline')?.getAttribute('href') || '';

        // HOBBIES
        if (saved.hobbies) {
            document.getElementById('editHobbiesList').value = saved.hobbies;
        } else {
            const hobbyCards = document.querySelectorAll('#hobbies .hobby-card');
            const lines = [];
            hobbyCards.forEach(card => {
                const n = card.querySelector('h3')?.textContent?.trim() || '';
                const d = card.querySelector('p')?.textContent?.trim() || '';
                lines.push(`${n} | ${d}`);
            });
            document.getElementById('editHobbiesList').value = lines.join('\n');
        }

        // LANGUAGES
        if (saved.languages) {
            document.getElementById('editLangList').value = saved.languages;
        } else {
            const langCards = document.querySelectorAll('#languages .language-card');
            const lines = [];
            langCards.forEach(card => {
                const n = card.querySelector('h3')?.textContent?.trim() || '';
                const p = card.querySelector('.lang-percent')?.textContent?.replace('%', '').trim() || '';
                const l = card.querySelector('.lang-label')?.textContent?.trim() || '';
                lines.push(`${n} | ${p} | ${l}`);
            });
            document.getElementById('editLangList').value = lines.join('\n');
        }
    }


    // ───── SAVE edits and apply to the page ─────
    editSave.addEventListener('click', () => {
        const data = {
            name: document.getElementById('editName').value.trim(),
            subtitle: document.getElementById('editSubtitle').value.trim(),
            welcome: document.getElementById('editWelcome').value.trim(),
            fullName: document.getElementById('editFullName').value.trim(),
            father: document.getElementById('editFather').value.trim(),
            mother: document.getElementById('editMother').value.trim(),
            dob: document.getElementById('editDob').value.trim(),
            gender: document.getElementById('editGender').value.trim(),
            age: document.getElementById('editAge').value.trim(),
            siblings: document.getElementById('editSiblings').value.trim(),
            phone: document.getElementById('editPhone').value.trim(),
            email: document.getElementById('editEmail').value.trim(),
            github: document.getElementById('editGithub').value.trim(),
            linkedin: document.getElementById('editLinkedin').value.trim(),
            address: document.getElementById('editAddress').value.trim(),
            about1: document.getElementById('editAbout1').value.trim(),
            about2: document.getElementById('editAbout2').value.trim(),
            about3: document.getElementById('editAbout3').value.trim(),
            degree: document.getElementById('editDegree').value.trim(),
            college: document.getElementById('editCollege').value.trim(),
            degreeYear: document.getElementById('editDegreeYear').value.trim(),
            degreeDesc: document.getElementById('editDegreeDesc').value.trim(),
            inter: document.getElementById('editInter').value.trim(),
            interCollege: document.getElementById('editInterCollege').value.trim(),
            interYear: document.getElementById('editInterYear').value.trim(),
            interScore: document.getElementById('editInterScore').value.trim(),
            interDesc: document.getElementById('editInterDesc').value.trim(),
            tenth: document.getElementById('editTenth').value.trim(),
            tenthSchool: document.getElementById('editTenthSchool').value.trim(),
            tenthYear: document.getElementById('editTenthYear').value.trim(),
            tenthScore: document.getElementById('editTenthScore').value.trim(),
            tenthDesc: document.getElementById('editTenthDesc').value.trim(),
            techSkills: document.getElementById('editTechSkills').value.trim(),
            softSkills: document.getElementById('editSoftSkills').value.trim(),
            certs: document.getElementById('editCerts').value.trim(),
            hackathons: document.getElementById('editHackathons').value.trim(),
            otherAchieve: document.getElementById('editOtherAchieve').value.trim(),
            projTitle: document.getElementById('editProjTitle').value.trim(),
            projTags: document.getElementById('editProjTags').value.trim(),
            projDesc: document.getElementById('editProjDesc').value.trim(),
            projDemo: document.getElementById('editProjDemo').value.trim(),
            projCode: document.getElementById('editProjCode').value.trim(),
            hobbies: document.getElementById('editHobbiesList').value.trim(),
            languages: document.getElementById('editLangList').value.trim(),
        };

        // Save to localStorage
        localStorage.setItem('portfolioData', JSON.stringify(data));

        // Save photo separately (data URLs are large, keep out of JSON)
        if (pendingPhotoDataUrl === '__removed__') {
            localStorage.removeItem('portfolioPhoto');
            applyPhoto('profile.png');
        } else if (pendingPhotoDataUrl) {
            localStorage.setItem('portfolioPhoto', pendingPhotoDataUrl);
            applyPhoto(pendingPhotoDataUrl);
        }
        pendingPhotoDataUrl = null;

        // Apply to page
        applyData(data);

        closeEditPanel();
        showToast('Changes saved successfully!');
    });

    // ───── RESET ─────
    editReset.addEventListener('click', () => {
        if (confirm('Are you sure you want to reset all details to defaults? This will clear your saved data.')) {
            localStorage.removeItem('portfolioData');
            localStorage.removeItem('portfolioPhoto');
            location.reload();
        }
    });

    // ───── APPLY DATA to the DOM ─────
    function applyData(d) {
        // HOME
        if (d.name) {
            document.querySelector('.hero-name').textContent = d.name;
            document.querySelector('.brand-text').textContent = d.name;
            document.querySelector('.footer p').innerHTML = `&copy; 2026 ${d.name}. Crafted with <i class="fas fa-heart"></i> and code.`;
        }
        if (d.subtitle) {
            const sub = document.querySelector('.hero-subtitle');
            sub.innerHTML = `<i class="fas fa-laptop-code"></i> ${d.subtitle}`;
        }
        if (d.welcome) {
            document.querySelector('.hero-description').textContent = d.welcome;
        }

        // PERSONAL
        const detailValues = document.querySelectorAll('#personal .detail-value');
        if (d.fullName && detailValues[0]) detailValues[0].textContent = d.fullName;
        if (d.father && detailValues[1]) detailValues[1].textContent = d.father;
        if (d.mother && detailValues[2]) detailValues[2].textContent = d.mother;
        if (d.dob && detailValues[3]) detailValues[3].textContent = d.dob;
        if (d.gender && detailValues[4]) detailValues[4].textContent = d.gender;
        if (d.age && detailValues[5]) detailValues[5].textContent = d.age;
        if (d.siblings && detailValues[6]) detailValues[6].textContent = d.siblings;

        // CONTACT
        if (d.phone) {
            const phoneCard = document.getElementById('contactPhone');
            phoneCard.href = `tel:${d.phone.replace(/\s/g, '')}`;
            phoneCard.querySelector('p').textContent = d.phone;
        }
        if (d.email) {
            const emailCard = document.getElementById('contactEmail');
            emailCard.href = `mailto:${d.email}`;
            emailCard.querySelector('p').textContent = d.email;
        }
        if (d.github) {
            const ghCard = document.getElementById('contactGithub');
            ghCard.href = d.github;
            ghCard.querySelector('p').textContent = d.github.replace('https://', '');
        }
        if (d.linkedin) {
            const liCard = document.getElementById('contactLinkedin');
            liCard.href = d.linkedin;
            liCard.querySelector('p').textContent = d.linkedin.replace('https://', '');
        }
        if (d.address) {
            document.querySelector('#contactAddress p').textContent = d.address;
        }

        // ABOUT
        const aboutParas = document.querySelectorAll('#about .about-text > p');
        if (d.about1 && aboutParas[0]) aboutParas[0].innerHTML = d.about1.replace(d.name || d.fullName || 'Tejashwini', `<strong>${d.name || d.fullName || 'Tejashwini'}</strong>`);
        if (d.about2 && aboutParas[1]) aboutParas[1].textContent = d.about2;
        if (d.about3 && aboutParas[2]) aboutParas[2].textContent = d.about3;

        // EDUCATION
        const timelineCards = document.querySelectorAll('.timeline-card');
        if (timelineCards[0]) {
            if (d.degree) timelineCards[0].querySelector('h3').textContent = d.degree;
            if (d.college) timelineCards[0].querySelector('.timeline-institution').innerHTML = `<i class="fas fa-building-columns"></i> ${d.college}`;
            if (d.degreeYear) timelineCards[0].querySelector('.timeline-year').innerHTML = `<i class="fas fa-calendar"></i> ${d.degreeYear}`;
            if (d.degreeDesc) timelineCards[0].querySelector('.timeline-desc').textContent = d.degreeDesc;
        }
        if (timelineCards[1]) {
            if (d.inter) timelineCards[1].querySelector('h3').textContent = d.inter;
            if (d.interCollege) timelineCards[1].querySelector('.timeline-institution').innerHTML = `<i class="fas fa-building-columns"></i> ${d.interCollege}`;
            if (d.interYear) timelineCards[1].querySelector('.timeline-year').innerHTML = `<i class="fas fa-calendar"></i> ${d.interYear}`;
            if (d.interScore) timelineCards[1].querySelector('.timeline-score').innerHTML = `<i class="fas fa-star"></i> ${d.interScore}`;
            if (d.interDesc) timelineCards[1].querySelector('.timeline-desc').textContent = d.interDesc;
        }
        if (timelineCards[2]) {
            if (d.tenth) timelineCards[2].querySelector('h3').textContent = d.tenth;
            if (d.tenthSchool) timelineCards[2].querySelector('.timeline-institution').innerHTML = `<i class="fas fa-building-columns"></i> ${d.tenthSchool}`;
            if (d.tenthYear) timelineCards[2].querySelector('.timeline-year').innerHTML = `<i class="fas fa-calendar"></i> ${d.tenthYear}`;
            if (d.tenthScore) timelineCards[2].querySelector('.timeline-score').innerHTML = `<i class="fas fa-star"></i> ${d.tenthScore}`;
            if (d.tenthDesc) timelineCards[2].querySelector('.timeline-desc').textContent = d.tenthDesc;
        }

        // SKILLS — Technical
        if (d.techSkills) {
            const techGrid = document.querySelector('#skills .skills-category:first-child .skills-grid');
            const techIcons = ['fab fa-html5', 'fab fa-css3-alt', 'fab fa-js', 'fas fa-c', 'fab fa-python', 'fab fa-git-alt', 'fas fa-database', 'fab fa-react', 'fab fa-java', 'fab fa-php'];
            const skills = d.techSkills.split(',').map(s => s.trim()).filter(Boolean);
            techGrid.innerHTML = '';
            skills.forEach((s, i) => {
                const parts = s.split(':');
                const name = parts[0].trim();
                const level = parts[1] ? parts[1].trim() : '50';
                const icon = techIcons[i] || 'fas fa-code';
                const chip = document.createElement('div');
                chip.className = 'skill-chip';
                chip.innerHTML = `<i class="${icon}"></i> ${name}
                    <div class="skill-bar"><div class="skill-fill" style="--fill: ${level}%"></div></div>`;
                techGrid.appendChild(chip);
            });
        }

        // SKILLS — Soft
        if (d.softSkills) {
            const softGrid = document.querySelector('#skills .skills-category:last-child .skills-grid');
            const softIcons = ['fas fa-handshake', 'fas fa-comments', 'fas fa-lightbulb', 'fas fa-clock', 'fas fa-star', 'fas fa-rotate', 'fas fa-bullseye', 'fas fa-brain'];
            const skills = d.softSkills.split(',').map(s => s.trim()).filter(Boolean);
            softGrid.innerHTML = '';
            skills.forEach((name, i) => {
                const icon = softIcons[i] || 'fas fa-check';
                const chip = document.createElement('div');
                chip.className = 'skill-chip soft';
                chip.innerHTML = `<i class="${icon}"></i> ${name}`;
                softGrid.appendChild(chip);
            });
        }

        // ACHIEVEMENTS
        function buildAchievementList(container, lines, iconClass) {
            container.innerHTML = '';
            lines.split('\n').filter(Boolean).forEach(line => {
                const parts = line.split('|');
                const title = parts[0]?.trim() || '';
                const desc = parts[1]?.trim() || '';
                const item = document.createElement('div');
                item.className = 'achievement-item glass-card';
                item.innerHTML = `
                    <div class="achievement-icon ${iconClass}"><i class="fas fa-${iconClass === 'cert' ? 'award' : iconClass === 'hack' ? 'trophy' : 'star'}"></i></div>
                    <div class="achievement-info">
                        <h4>${title}</h4>
                        <p>${desc}</p>
                    </div>`;
                container.appendChild(item);
            });
        }

        if (d.certs) {
            const certList = document.querySelector('#achievements .achievement-category:nth-child(1) .achievement-list');
            buildAchievementList(certList, d.certs, 'cert');
        }
        if (d.hackathons) {
            const hackList = document.querySelector('#achievements .achievement-category:nth-child(2) .achievement-list');
            buildAchievementList(hackList, d.hackathons, 'hack');
        }
        if (d.otherAchieve) {
            const otherList = document.querySelector('#achievements .achievement-category:nth-child(3) .achievement-list');
            buildAchievementList(otherList, d.otherAchieve, 'other');
        }

        // PROJECTS
        if (d.projTitle) document.querySelector('#projectPortfolio .project-info h3').textContent = d.projTitle;
        if (d.projDesc) document.querySelector('#projectPortfolio .project-info > p').textContent = d.projDesc;
        if (d.projTags) {
            const tagsContainer = document.querySelector('#projectPortfolio .project-tags');
            tagsContainer.innerHTML = '';
            d.projTags.split(',').map(t => t.trim()).filter(Boolean).forEach(tag => {
                const span = document.createElement('span');
                span.className = 'tag';
                span.textContent = tag;
                tagsContainer.appendChild(span);
            });
        }
        if (d.projDemo) document.querySelector('#projectPortfolio .btn-primary').href = d.projDemo;
        if (d.projCode) document.querySelector('#projectPortfolio .btn-outline').href = d.projCode;

        // HOBBIES
        if (d.hobbies) {
            const hobbyGrid = document.querySelector('#hobbies .hobbies-grid');
            const hobbyIcons = ['fas fa-book-open-reader', 'fas fa-laptop-code', 'fas fa-headphones', 'fas fa-palette', 'fas fa-mountain-sun', 'fas fa-camera', 'fas fa-gamepad', 'fas fa-dumbbell', 'fas fa-utensils', 'fas fa-music'];
            hobbyGrid.innerHTML = '';
            d.hobbies.split('\n').filter(Boolean).forEach((line, i) => {
                const parts = line.split('|');
                const name = parts[0]?.trim() || '';
                const desc = parts[1]?.trim() || '';
                const icon = hobbyIcons[i] || 'fas fa-heart';
                const card = document.createElement('div');
                card.className = 'hobby-card glass-card';
                card.innerHTML = `
                    <div class="hobby-icon"><i class="${icon}"></i></div>
                    <h3>${name}</h3>
                    <p>${desc}</p>`;
                hobbyGrid.appendChild(card);
            });
        }

        // LANGUAGES
        if (d.languages) {
            const langGrid = document.querySelector('#languages .languages-grid');
            langGrid.innerHTML = '';
            d.languages.split('\n').filter(Boolean).forEach(line => {
                const parts = line.split('|');
                const name = parts[0]?.trim() || '';
                const level = parts[1]?.trim() || '50';
                const label = parts[2]?.trim() || 'Basic';
                const card = document.createElement('div');
                card.className = 'language-card glass-card';
                card.innerHTML = `
                    <div class="lang-circle">
                        <svg viewBox="0 0 36 36" class="circular-chart">
                            <path class="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
                            <path class="circle" stroke-dasharray="${level}, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
                        </svg>
                        <span class="lang-percent">${level}%</span>
                    </div>
                    <h3>${name}</h3>
                    <span class="lang-label">${label}</span>`;
                langGrid.appendChild(card);
            });
        }
    }

    // ───── On page load, apply saved data from localStorage ─────
    const savedData = localStorage.getItem('portfolioData');
    if (savedData) {
        try {
            applyData(JSON.parse(savedData));
        } catch (e) {
            console.warn('Failed to load saved portfolio data:', e);
        }
    }

    // Apply saved photo on load
    const loadedPhoto = localStorage.getItem('portfolioPhoto');
    if (loadedPhoto) {
        applyPhoto(loadedPhoto);
    }

});
