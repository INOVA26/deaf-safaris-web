document.addEventListener('DOMContentLoaded', () => {
    // Navbar Scroll Effect (skip removing .scrolled on solid-nav pages like booking.html)
    const navbar = document.getElementById('navbar');
    if (navbar && !navbar.classList.contains('solid-nav')) {
        const updateNavbar = () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        };
        window.addEventListener('scroll', updateNavbar);
        updateNavbar();
    }

    // Mobile Menu Toggle
    const mobileToggle = document.getElementById('mobile-toggle');
    const navLinks = document.getElementById('nav-links');

    if (mobileToggle && navLinks) {
        mobileToggle.addEventListener('click', () => {
            const isActive = navLinks.classList.toggle('active');
            mobileToggle.setAttribute('aria-expanded', String(isActive));
        });

        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                mobileToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Intersection Observer for Scroll Animations
    const animatedElements = document.querySelectorAll('.fade-in-up, .slide-in-left, .slide-in-right');
    if (animatedElements.length > 0 && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { root: null, rootMargin: '0px', threshold: 0.12 });

        animatedElements.forEach(el => observer.observe(el));
    } else {
        animatedElements.forEach(el => el.classList.add('visible'));
    }

    // Dedicated Booking Page Logic
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        const packageSelect = document.getElementById('package-select');
        const travelDateInput = document.getElementById('travel-date');
        const adultsInput = document.getElementById('adults');
        const childrenInput = document.getElementById('children');
        const signLanguageSelect = document.getElementById('sign-language');
        const accommodationRadios = bookingForm.querySelectorAll('input[name="accommodation"]');

        const summaryPackage = document.getElementById('summary-package');
        const summaryDate = document.getElementById('summary-date');
        const summaryTravelers = document.getElementById('summary-travelers');
        const summaryStay = document.getElementById('summary-stay');
        const summaryLanguage = document.getElementById('summary-language');

        const formError = document.getElementById('form-error');
        const confirmationBox = document.getElementById('booking-confirmation');
        const confirmName = document.getElementById('confirm-name');
        const confirmRef = document.getElementById('confirm-ref');
        const confirmDetails = document.getElementById('confirm-details');
        const whatsappBtn = document.getElementById('whatsapp-send-btn');
        const emailBtn = document.getElementById('email-send-btn');
        const editBtn = document.getElementById('edit-booking-btn');

        // Set minimum date to today
        if (travelDateInput) {
            const today = new Date().toISOString().split('T')[0];
            travelDateInput.setAttribute('min', today);
        }

        // Pre-select package from URL query param (?package=...)
        const params = new URLSearchParams(window.location.search);
        const requestedPkg = params.get('package');
        if (requestedPkg && packageSelect) {
            const optionExists = Array.from(packageSelect.options).some(opt => opt.value === requestedPkg);
            if (optionExists) {
                packageSelect.value = requestedPkg;
            }
        }

        const getSelectedAccommodation = () => {
            const checked = bookingForm.querySelector('input[name="accommodation"]:checked');
            return checked ? checked.value : 'Mid-Range Lodges & Tented Camps';
        };

        const updateSummary = () => {
            if (summaryPackage && packageSelect) {
                const selectedOpt = packageSelect.options[packageSelect.selectedIndex];
                summaryPackage.textContent = packageSelect.value ? selectedOpt.text : 'Not selected yet';
            }
            if (summaryDate && travelDateInput) {
                summaryDate.textContent = travelDateInput.value || 'Flexible';
            }
            if (summaryTravelers && adultsInput && childrenInput) {
                const adults = parseInt(adultsInput.value, 10) || 1;
                const children = parseInt(childrenInput.value, 10) || 0;
                const adultLabel = adults === 1 ? '1 Adult' : `${adults} Adults`;
                const childLabel = children > 0 ? `, ${children} ${children === 1 ? 'Child' : 'Children'}` : '';
                summaryTravelers.textContent = adultLabel + childLabel;
            }
            if (summaryStay) {
                summaryStay.textContent = getSelectedAccommodation();
            }
            if (summaryLanguage && signLanguageSelect) {
                summaryLanguage.textContent = signLanguageSelect.value;
            }
        };

        [packageSelect, travelDateInput, adultsInput, childrenInput, signLanguageSelect].forEach(el => {
            if (el) {
                el.addEventListener('input', updateSummary);
                el.addEventListener('change', updateSummary);
            }
        });
        accommodationRadios.forEach(radio => radio.addEventListener('change', updateSummary));
        updateSummary();

        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (formError) {
                formError.hidden = true;
                formError.textContent = '';
            }

            const fullName = document.getElementById('full-name').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const country = document.getElementById('country').value.trim() || 'Not specified';
            const pkgText = packageSelect.value ? packageSelect.options[packageSelect.selectedIndex].text : '';
            const travelDate = travelDateInput.value;
            const adults = adultsInput.value || '1';
            const children = childrenInput.value || '0';
            const accommodation = getSelectedAccommodation();
            const signLanguage = signLanguageSelect.value;
            const contactMethod = document.getElementById('contact-method').value;
            const notes = document.getElementById('notes').value.trim() || 'None';

            if (!fullName || !email || !phone || !pkgText || !travelDate) {
                if (formError) {
                    formError.textContent = 'Please complete all required fields marked with * (Your Name, Email, WhatsApp/Phone, Package, and Start Date).';
                    formError.hidden = false;
                    formError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                return;
            }

            const refCode = 'DS-' + Math.floor(100000 + Math.random() * 900000);
            const messageLines = [
                `Hello Deaf Safaris! New Booking Request (${refCode})`,
                `Name: ${fullName}`,
                `Email: ${email}`,
                `Phone/WhatsApp: ${phone}`,
                `Country: ${country}`,
                `Package: ${pkgText}`,
                `Start Date: ${travelDate}`,
                `Travelers: ${adults} Adult(s), ${children} Child(ren)`,
                `Accommodation: ${accommodation}`,
                `Sign Language: ${signLanguage}`,
                `Preferred Reply: ${contactMethod}`,
                `Notes: ${notes}`
            ];
            const encodedMessage = encodeURIComponent(messageLines.join('\n'));

            if (confirmName) confirmName.textContent = fullName;
            if (confirmRef) confirmRef.textContent = refCode;
            if (confirmDetails) {
                confirmDetails.innerHTML = `
                    <p><strong>Package:</strong> ${pkgText}</p>
                    <p><strong>Start Date:</strong> ${travelDate}</p>
                    <p><strong>Travelers:</strong> ${adults} Adult(s)${Number(children) > 0 ? `, ${children} Child(ren)` : ''}</p>
                    <p><strong>Accommodation:</strong> ${accommodation}</p>
                    <p><strong>Sign Language:</strong> ${signLanguage}</p>
                    <p><strong>Preferred Reply:</strong> ${contactMethod}</p>
                `;
            }

            if (whatsappBtn) {
                whatsappBtn.href = `https://wa.me/255693442933?text=${encodedMessage}`;
            }
            if (emailBtn) {
                const subject = encodeURIComponent(`Safari Booking Request (${refCode}) - ${pkgText}`);
                emailBtn.href = `mailto:info@deafsafaris.co.tz?subject=${subject}&body=${encodedMessage}`;
            }

            bookingForm.hidden = true;
            confirmationBox.hidden = false;
            confirmationBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });

        if (editBtn) {
            editBtn.addEventListener('click', () => {
                confirmationBox.hidden = true;
                bookingForm.hidden = false;
                bookingForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        }
    }
});
