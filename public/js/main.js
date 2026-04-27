// Main JavaScript for CarRental App

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initDatePickers();
    initFormValidation();
    initSearchFilters();
    initAnimations();
    initCarousel();
    
    // Auto-hide alerts after 5 seconds
    setTimeout(() => {
        const alerts = document.querySelectorAll('.alert');
        alerts.forEach(alert => {
            alert.style.transition = 'opacity 0.5s ease';
            alert.style.opacity = '0';
            setTimeout(() => alert.remove(), 500);
        });
    }, 5000);
});

// Initialize date pickers with restrictions
function initDatePickers() {
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const today = new Date().toISOString().split('T')[0];
    
    dateInputs.forEach(input => {
        input.min = today;
        
        // Set default dates
        if (input.name === 'startDate' && !input.value) {
            input.value = today;
        }
        
        if (input.name === 'endDate' && !input.value) {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            input.value = tomorrow.toISOString().split('T')[0];
        }
    });
    
    // Validate date range
    const startDateInput = document.querySelector('input[name="startDate"]');
    const endDateInput = document.querySelector('input[name="endDate"]');
    
    if (startDateInput && endDateInput) {
        startDateInput.addEventListener('change', function() {
            endDateInput.min = this.value;
            if (endDateInput.value <= this.value) {
                const nextDay = new Date(this.value);
                nextDay.setDate(nextDay.getDate() + 1);
                endDateInput.value = nextDay.toISOString().split('T')[0];
            }
        });
        
        endDateInput.addEventListener('change', function() {
            if (this.value <= startDateInput.value) {
                showAlert('End date must be after start date', 'danger');
                const nextDay = new Date(startDateInput.value);
                nextDay.setDate(nextDay.getDate() + 1);
                this.value = nextDay.toISOString().split('T')[0];
            }
        });
    }
}

// Initialize form validation
function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!validateForm(this)) {
                e.preventDefault();
                return false;
            }
            
            // Show loading state
            const submitBtn = this.querySelector('button[type="submit"]');
            if (submitBtn) {
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<span class="loading"></span> Processing...';
                submitBtn.disabled = true;
                
                // Re-enable after 10 seconds (fallback)
                setTimeout(() => {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }, 10000);
            }
        });
    });
}

// Validate form fields
function validateForm(form) {
    let isValid = true;
    const requiredFields = form.querySelectorAll('[required]');
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            showFieldError(field, 'This field is required');
            isValid = false;
        } else {
            clearFieldError(field);
        }
        
        // Email validation
        if (field.type === 'email' && field.value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(field.value)) {
                showFieldError(field, 'Please enter a valid email address');
                isValid = false;
            }
        }
        
        // Password validation
        if (field.type === 'password' && field.value && field.value.length < 6) {
            showFieldError(field, 'Password must be at least 6 characters long');
            isValid = false;
        }
        
        // Phone validation
        if (field.type === 'tel' && field.value) {
            const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
            if (!phoneRegex.test(field.value.replace(/\s/g, ''))) {
                showFieldError(field, 'Please enter a valid phone number');
                isValid = false;
            }
        }
    });
    
    return isValid;
}

// Show field error
function showFieldError(field, message) {
    clearFieldError(field);
    
    field.classList.add('is-invalid');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'invalid-feedback';
    errorDiv.textContent = message;
    field.parentNode.appendChild(errorDiv);
}

// Clear field error
function clearFieldError(field) {
    field.classList.remove('is-invalid');
    const errorDiv = field.parentNode.querySelector('.invalid-feedback');
    if (errorDiv) {
        errorDiv.remove();
    }
}

// Initialize search filters
function initSearchFilters() {
    const filterForm = document.querySelector('form[action="/search"], form[action="/cars"]');
    
    if (filterForm) {
        const inputs = filterForm.querySelectorAll('input, select');
        
        inputs.forEach(input => {
            input.addEventListener('change', function() {
                // Auto-submit search form after short delay
                clearTimeout(window.searchTimeout);
                window.searchTimeout = setTimeout(() => {
                    if (this.closest('form').querySelector('button[type="submit"]')) {
                        // Don't auto-submit if there's a submit button
                        return;
                    }
                    this.closest('form').submit();
                }, 1000);
            });
        });
    }
}

// Initialize animations
function initAnimations() {
    // Add animation classes to elements as they come into view
    const animatedElements = document.querySelectorAll('.card, .feature-icon');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, {
        threshold: 0.1
    });
    
    animatedElements.forEach(el => {
        observer.observe(el);
    });
}

// Initialize carousel
function initCarousel() {
    const carousels = document.querySelectorAll('.carousel');
    
    carousels.forEach(carousel => {
        // Auto-play carousel
        const bsCarousel = new bootstrap.Carousel(carousel, {
            interval: 5000,
            wrap: true
        });
        
        // Pause on hover
        carousel.addEventListener('mouseenter', () => {
            bsCarousel.pause();
        });
        
        carousel.addEventListener('mouseleave', () => {
            bsCarousel.cycle();
        });
    });
}

// Utility function to show alerts
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    // Insert at top of main content
    const main = document.querySelector('main');
    if (main) {
        main.insertBefore(alertDiv, main.firstChild);
    } else {
        document.body.insertBefore(alertDiv, document.body.firstChild);
    }
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        alertDiv.style.opacity = '0';
        setTimeout(() => alertDiv.remove(), 500);
    }, 5000);
}

// Price calculator for booking
function calculatePrice() {
    const startDate = document.querySelector('input[name="startDate"]');
    const endDate = document.querySelector('input[name="endDate"]');
    const pricePerDay = document.querySelector('[data-price-per-day]');
    const totalDisplay = document.querySelector('#totalPrice');
    
    if (startDate && endDate && pricePerDay && totalDisplay) {
        const start = new Date(startDate.value);
        const end = new Date(endDate.value);
        const dayPrice = parseFloat(pricePerDay.dataset.pricePerDay);
        
        if (start && end && end > start) {
            const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
            const total = days * dayPrice;
            
            totalDisplay.innerHTML = `
                <strong>Total: BHD ${total.toFixed(2)}</strong>
                <small class="d-block text-muted">${days} day${days > 1 ? 's' : ''} × BHD ${dayPrice}/day</small>
            `;
        }
    }
}

// Search functionality
function performSearch(query) {
    const searchResults = document.querySelector('#searchResults');
    if (!searchResults) return;
    
    // Show loading
    searchResults.innerHTML = '<div class="text-center py-4"><div class="loading"></div> Searching...</div>';
    
    // Simulate API call (replace with actual search)
    setTimeout(() => {
        // This would be replaced with actual search results
        searchResults.innerHTML = '<div class="text-center py-4">Search results would appear here</div>';
    }, 1000);
}

// Booking form enhancements
document.addEventListener('DOMContentLoaded', function() {
    const bookingForm = document.querySelector('form[action*="/bookings"]');
    
    if (bookingForm) {
        // Add additional services functionality
        const servicesCheckboxes = bookingForm.querySelectorAll('input[name="additionalServices"]');
        
        servicesCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', calculatePrice);
        });
        
        // Recalculate price when dates change
        const dateInputs = bookingForm.querySelectorAll('input[type="date"]');
        dateInputs.forEach(input => {
            input.addEventListener('change', calculatePrice);
        });
        
        // Initial price calculation
        calculatePrice();
    }
});

// Real-time availability check (placeholder)
function checkAvailability(carId, startDate, endDate) {
    return new Promise((resolve) => {
        // Simulate API call
        setTimeout(() => {
            resolve(Math.random() > 0.1); // 90% availability rate
        }, 500);
    });
}

// Export functions for use in other scripts
window.CarRentalApp = {
    showAlert,
    calculatePrice,
    performSearch,
    checkAvailability
};