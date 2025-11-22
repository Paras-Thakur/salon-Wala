// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
}

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        if (hamburger) hamburger.classList.remove('active');
        if (navMenu) navMenu.classList.remove('active');
    });
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (navMenu && hamburger && !navMenu.contains(e.target) && !hamburger.contains(e.target)) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    }
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Handle window resize for mobile menu
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        // Close mobile menu on desktop
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    }
});

// Add animation on scroll for service cards
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe service cards for animation
document.querySelectorAll('.service-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(card);
});

// SIMPLE CAROUSEL - Auto Change Every 2 Seconds
document.addEventListener('DOMContentLoaded', function() {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    let currentSlide = 0;
    let carouselInterval;

    if (slides.length === 0) {
        return;
    }

    // Simple function to show slide
    function showSlide(index) {
        // Hide all slides
        for (let i = 0; i < slides.length; i++) {
            slides[i].classList.remove('active');
            if (dots[i]) dots[i].classList.remove('active');
        }
        
        // Show current slide
        if (slides[index]) {
            slides[index].classList.add('active');
        }
        if (dots[index]) {
            dots[index].classList.add('active');
        }
        
        currentSlide = index;
    }

    // Simple function to go to next slide
    function nextSlide() {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    }

    // Start the carousel
    function startCarousel() {
        if (carouselInterval) {
            clearInterval(carouselInterval);
        }
        carouselInterval = setInterval(nextSlide, 5000);
    }

    // Stop the carousel
    function stopCarousel() {
        if (carouselInterval) {
            clearInterval(carouselInterval);
            carouselInterval = null;
        }
    }

    // Dot click handlers
    dots.forEach((dot, index) => {
        dot.addEventListener('click', function() {
            showSlide(index);
            stopCarousel();
            startCarousel();
        });
    });

    // Hover pause
    const slider = document.querySelector('.image-slider');
    if (slider) {
        slider.addEventListener('mouseenter', stopCarousel);
        slider.addEventListener('mouseleave', startCarousel);
    }

    // Initialize
    showSlide(0);
    startCarousel();
});

// Password Strength Indicator
const passwordInput = document.getElementById('password');
const strengthFill = document.getElementById('strength-fill');
const strengthText = document.getElementById('strength-text');

if (passwordInput && strengthFill && strengthText) {
    passwordInput.addEventListener('input', function() {
        const password = this.value;
        const strength = checkPasswordStrength(password);
        
        // Remove all strength classes
        strengthFill.classList.remove('weak', 'medium', 'strong');
        
        if (password.length === 0) {
            strengthText.textContent = 'Enter a password';
            return;
        }
        
        // Add appropriate strength class and update text
        strengthFill.classList.add(strength.level);
        strengthText.textContent = strength.text;
    });
}

function checkPasswordStrength(password) {
    let score = 0;
    let feedback = [];
    
    // Length check
    if (password.length >= 8) {
        score += 1;
    } else {
        feedback.push('at least 8 characters');
    }
    
    // Lowercase check
    if (/[a-z]/.test(password)) {
        score += 1;
    } else {
        feedback.push('lowercase letters');
    }
    
    // Uppercase check
    if (/[A-Z]/.test(password)) {
        score += 1;
    } else {
        feedback.push('uppercase letters');
    }
    
    // Number check
    if (/\d/.test(password)) {
        score += 1;
    } else {
        feedback.push('numbers');
    }
    
    // Special character check
    if (/[^A-Za-z0-9]/.test(password)) {
        score += 1;
    } else {
        feedback.push('special characters');
    }
    
    // Determine strength level
    if (score < 3) {
        return {
            level: 'weak',
            text: `Weak password. Add ${feedback.slice(0, 2).join(' and ')}.`
        };
    } else if (score < 5) {
        return {
            level: 'medium',
            text: 'Medium strength password. Good!'
        };
    } else {
        return {
            level: 'strong',
            text: 'Strong password! Excellent!'
        };
    }
}

// Safe fade-in for images (handles cached images too)
const images = document.querySelectorAll('img');
images.forEach(img => {
    img.style.transition = 'opacity 0.3s ease';
    if (img.complete && img.naturalWidth > 0) {
        img.style.opacity = '1';
    } else {
        img.style.opacity = '0';
        img.addEventListener('load', () => { img.style.opacity = '1'; }, { once: true });
        img.addEventListener('error', () => { img.style.opacity = '1'; }, { once: true });
    }
});

// User Dropdown Toggle
function toggleUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');
    }
}

// Close dropdown when clicking outside
document.addEventListener('click', function(event) {
    const dropdown = document.getElementById('userDropdown');
    const userIcon = document.querySelector('.user-icon');
    
    if (dropdown && userIcon && !userIcon.contains(event.target) && !dropdown.contains(event.target)) {
        dropdown.classList.remove('show');
    }
});

// Navbar v3 interactions
(function() {
    const burger = document.getElementById('nv3Burger');
    const menu = document.getElementById('nv3Menu');
    const userBtn = document.getElementById('nv3UserBtn');
    const dropdown = document.getElementById('nv3Dropdown');

    if (burger && menu) {
        burger.addEventListener('click', () => {
            burger.classList.toggle('active');
            menu.classList.toggle('active');
            const expanded = burger.getAttribute('aria-expanded') === 'true';
            burger.setAttribute('aria-expanded', (!expanded).toString());
        });
    }

    if (userBtn && dropdown) {
        userBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('show');
            const expanded = userBtn.getAttribute('aria-expanded') === 'true';
            userBtn.setAttribute('aria-expanded', (!expanded).toString());
        });

        document.addEventListener('click', (e) => {
            if (!dropdown.contains(e.target) && !userBtn.contains(e.target)) {
                dropdown.classList.remove('show');
                userBtn.setAttribute('aria-expanded', 'false');
            }
        });
    }
})();

// Handle Near Me link
(function() {
    const nearMe = document.getElementById('nav-near-me');
    if (!nearMe) return;
    nearMe.addEventListener('click', function(e) {
        e.preventDefault();
        if (!navigator.geolocation) {
            window.location.href = '/salons-results';
            return;
        }
        nearMe.textContent = 'Locating…';
        navigator.geolocation.getCurrentPosition(function(pos) {
            const { latitude, longitude } = pos.coords;
            const params = new URLSearchParams({ lat: latitude, lng: longitude, radiusKm: '10' });
            window.location.href = `/salons-results?${params.toString()}`;
        }, function() {
            window.location.href = '/salons-results';
        }, { timeout: 8000 });
    });
})();
