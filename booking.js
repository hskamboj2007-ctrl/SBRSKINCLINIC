// booking.js - Reusable Booking Modal, Newsletter, and Contact Integrations for Sample Dental Clinic

document.addEventListener('DOMContentLoaded', () => {
  injectModalStyles();
  injectBookingModal();
  setupBookingListeners();
  setupNewsletterListeners();
  setupContactFormListeners();
});

// 1. Inject Premium CSS for animations
function injectModalStyles() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes modalSlideUp {
      from { opacity: 0; transform: translateY(40px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes toastSlideIn {
      from { transform: translateY(-100px) translateX(50%); opacity: 0; }
      to { transform: translateY(0) translateX(0); opacity: 1; }
    }
    @keyframes toastFadeOut {
      from { opacity: 1; transform: scale(1); }
      to { opacity: 0; transform: scale(0.95); }
    }
    .animate-modal-up {
      animation: modalSlideUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .animate-toast {
      animation: toastSlideIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .toast-exit {
      animation: toastFadeOut 0.4s ease forwards;
    }
  `;
  document.head.appendChild(style);
}

// 2. Dynamically Inject Glassmorphic Booking Modal into the DOM
function injectBookingModal() {
  if (document.getElementById('booking-modal')) return;

  const modalHtml = `
    <div id="booking-modal" class="fixed inset-0 z-[100] hidden flex items-center justify-center p-4 bg-primary/20 backdrop-blur-md transition-opacity duration-300">
      <div class="glass-card w-full max-w-lg border-[0.5px] border-outline-variant/60 rounded-2xl shadow-2xl p-8 relative max-h-[90vh] overflow-y-auto animate-modal-up bg-[#fcf9f8]/95">
        
        <!-- Close Button -->
        <button id="close-booking-modal" class="absolute top-6 right-6 text-on-surface-variant hover:text-secondary transition-colors duration-300">
          <span class="material-symbols-outlined text-3xl font-light">close</span>
        </button>

        <!-- Header -->
        <div class="text-center mb-8">
          <span class="font-accent-label text-accent-label text-secondary uppercase tracking-[0.2em] mb-2 block">Gentle Care</span>
          <h2 class="font-headline-md text-headline-md text-primary">Book an Appointment</h2>
          <div class="w-12 h-[1px] bg-tertiary-fixed-dim mx-auto mt-4"></div>
        </div>

        <!-- Booking Form -->
        <form id="booking-form" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Full Name -->
            <div class="flex flex-col">
              <label for="b-name" class="font-accent-label text-accent-label text-primary uppercase mb-2">Full Name</label>
              <input type="text" id="b-name" required placeholder="Elena Rodriguez" class="bg-transparent border-0 border-b border-outline-variant/60 focus:border-secondary focus:ring-0 px-0 py-2.5 font-body-md text-on-surface placeholder:text-on-surface-variant/40 transition-colors duration-300">
            </div>

            <!-- Email -->
            <div class="flex flex-col">
              <label for="b-email" class="font-accent-label text-accent-label text-primary uppercase mb-2">Email Address</label>
              <input type="email" id="b-email" required placeholder="elena@example.com" class="bg-transparent border-0 border-b border-outline-variant/60 focus:border-secondary focus:ring-0 px-0 py-2.5 font-body-md text-on-surface placeholder:text-on-surface-variant/40 transition-colors duration-300">
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Phone -->
            <div class="flex flex-col">
              <label for="b-phone" class="font-accent-label text-accent-label text-primary uppercase mb-2">Phone Number</label>
              <input type="tel" id="b-phone" required placeholder="063-962-4461" class="bg-transparent border-0 border-b border-outline-variant/60 focus:border-secondary focus:ring-0 px-0 py-2.5 font-body-md text-on-surface placeholder:text-on-surface-variant/40 transition-colors duration-300">
            </div>

            <!-- Treatment selection -->
            <div class="flex flex-col">
              <label for="b-treatment" class="font-accent-label text-accent-label text-primary uppercase mb-2">Treatment</label>
              <select id="b-treatment" required class="bg-transparent border-0 border-b border-outline-variant/60 focus:border-secondary focus:ring-0 px-0 py-2.5 font-body-md text-on-surface transition-colors duration-300">
                <option value="" disabled selected class="text-on-surface-variant/40">Select a service</option>
                <option value="General Dental Exam & Cleaning">General Dental Exam & Cleaning</option>
                <option value="Professional Teeth Whitening">Professional Teeth Whitening</option>
                <option value="Invisalign Clear Aligners">Invisalign Clear Aligners</option>
                <option value="Porcelain Veneers">Porcelain Veneers</option>
                <option value="Dental Implants">Dental Implants</option>
                <option value="Root Canal Therapy">Root Canal Therapy</option>
                <option value="Emergency Dental Care">Emergency Dental Care</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Date -->
            <div class="flex flex-col">
              <label for="b-date" class="font-accent-label text-accent-label text-primary uppercase mb-2">Date</label>
              <input type="date" id="b-date" required class="bg-transparent border-0 border-b border-outline-variant/60 focus:border-secondary focus:ring-0 px-0 py-2.5 font-body-md text-on-surface transition-colors duration-300">
            </div>

            <!-- Time Slot -->
            <div class="flex flex-col">
              <label for="b-time" class="font-accent-label text-accent-label text-primary uppercase mb-2">Time Slot</label>
              <select id="b-time" required disabled class="bg-transparent border-0 border-b border-outline-variant/60 focus:border-secondary focus:ring-0 px-0 py-2.5 font-body-md text-on-surface transition-colors duration-300 opacity-50 cursor-not-allowed">
                <option value="" disabled selected>Select date first</option>
              </select>
            </div>
          </div>

          <!-- Submit Button -->
          <div class="pt-6">
            <button type="submit" class="w-full bg-secondary text-surface py-4 rounded-full font-accent-label text-accent-label uppercase tracking-widest hover:scale-[1.01] hover:shadow-xl hover:bg-secondary/90 transition-all duration-500 active:scale-95">
              Confirm Appointment
            </button>
          </div>
        </form>

      </div>
    </div>
  `;

  const modalContainer = document.createElement('div');
  modalContainer.innerHTML = modalHtml;
  document.body.appendChild(modalContainer.firstElementChild);

  // Close listeners
  document.getElementById('close-booking-modal').addEventListener('click', hideModal);
  document.getElementById('booking-modal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('booking-modal')) {
      hideModal();
    }
  });

  // Prevent selecting dates in the past using local timezone date
  const dateInput = document.getElementById('b-date');
  const timeSelect = document.getElementById('b-time');
  
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayLocal = `${yyyy}-${mm}-${dd}`;
  dateInput.setAttribute('min', todayLocal);

  // Fetch available slots when date changes
  dateInput.addEventListener('change', async () => {
    const selectedDate = dateInput.value;
    if (!selectedDate) {
      timeSelect.disabled = true;
      timeSelect.classList.add('opacity-50', 'cursor-not-allowed');
      timeSelect.innerHTML = '<option value="" disabled selected>Select date first</option>';
      return;
    }

    timeSelect.disabled = true;
    timeSelect.classList.add('opacity-50', 'cursor-not-allowed');
    timeSelect.innerHTML = '<option value="" disabled selected>Loading slots...</option>';

    try {
      const response = await fetch(`/api/available-slots?date=${selectedDate}`);
      if (response.ok) {
        const { slots } = await response.json();
        timeSelect.innerHTML = '';
        
        if (slots.length === 0) {
          timeSelect.innerHTML = '<option value="" disabled selected>Fully booked for this date</option>';
          timeSelect.disabled = true;
          timeSelect.classList.add('opacity-50', 'cursor-not-allowed');
        } else {
          // Add placeholder option
          const placeholderOption = document.createElement('option');
          placeholderOption.value = '';
          placeholderOption.disabled = true;
          placeholderOption.selected = true;
          placeholderOption.textContent = 'Select time';
          timeSelect.appendChild(placeholderOption);

          // Populate with available slots formatted nicely
          slots.forEach(slot => {
            const option = document.createElement('option');
            option.value = slot;
            
            // Format time slot (e.g. "09:00" -> "09:00 AM", "13:00" -> "01:00 PM")
            const [hourStr, minStr] = slot.split(':');
            const hour = parseInt(hourStr, 10);
            const ampm = hour >= 12 ? 'PM' : 'AM';
            const displayHour = hour % 12 === 0 ? 12 : hour % 12;
            const formattedHour = String(displayHour).padStart(2, '0');
            option.textContent = `${formattedHour}:${minStr} ${ampm}`;
            
            // Dark text color for options select popup
            option.className = "text-[#1b1c1c]";
            
            timeSelect.appendChild(option);
          });
          
          timeSelect.disabled = false;
          timeSelect.classList.remove('opacity-50', 'cursor-not-allowed');
        }
      } else {
        timeSelect.innerHTML = '<option value="" disabled selected>Error loading slots</option>';
      }
    } catch (error) {
      console.error('Error fetching available slots:', error);
      timeSelect.innerHTML = '<option value="" disabled selected>Network error loading slots</option>';
    }
  });

  // Handle Form Submission
  document.getElementById('booking-form').addEventListener('submit', handleBookingSubmit);
}

// 3. Show / Hide Modal functions
function showModal() {
  const modal = document.getElementById('booking-modal');
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function hideModal() {
  const modal = document.getElementById('booking-modal');
  modal.classList.add('hidden');
  document.body.style.overflow = '';
}

// 4. Setup listeners for all "Book Now" buttons in DOM
function setupBookingListeners() {
  // Select all buttons/links that look like Booking Triggers
  const allElements = document.querySelectorAll('button, a');
  allElements.forEach(el => {
    const text = el.textContent.trim().toLowerCase();
    if (
      text === 'book now' || 
      text === 'book appointment' || 
      text === 'book a consultation' || 
      text === 'book a appointment'
    ) {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        showModal();
      });
    }
  });
}

// 5. Handle Booking Form Submission
async function handleBookingSubmit(e) {
  e.preventDefault();
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  
  submitBtn.disabled = true;
  submitBtn.textContent = 'Processing...';

  const bookingData = {
    name: document.getElementById('b-name').value,
    email: document.getElementById('b-email').value,
    phone: document.getElementById('b-phone').value,
    treatment: document.getElementById('b-treatment').value,
    date: document.getElementById('b-date').value,
    time: document.getElementById('b-time').value
  };

  try {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(bookingData)
    });

    if (response.ok) {
      const data = await response.json();
      hideModal();
      showToast('Booking Successful', `Consultation confirmed for ${data.treatment} on ${data.date} at ${data.time}.`);
      document.getElementById('booking-form').reset();
    } else {
      const err = await response.json();
      showToast('Booking Failed', err.error || 'Server error. Please try again.', 'error');
    }
  } catch (error) {
    console.error('Submit error:', error);
    showToast('Network Error', 'Please check your connection and try again.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
}

// 6. Setup Newsletter Submissions
function setupNewsletterListeners() {
  // Find newsletters inputs
  const newsInputs = document.querySelectorAll('input[placeholder*="email" i]');
  newsInputs.forEach(input => {
    const container = input.parentElement;
    const button = container.querySelector('button');

    const handleSubscribe = async () => {
      const email = input.value.trim();
      if (!email) {
        showToast('Email Required', 'Please enter a valid email address.', 'error');
        return;
      }
      
      button.disabled = true;

      try {
        const response = await fetch('/api/newsletter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });

        if (response.ok) {
          const res = await response.json();
          showToast('Subscribed!', res.message || 'Thank you for joining our newsletter.');
          input.value = '';
        } else {
          showToast('Error', 'Subscription failed. Please check your email and try again.', 'error');
        }
      } catch (err) {
        showToast('Network Error', 'Connection failed.', 'error');
      } finally {
        button.disabled = false;
      }
    };

    // Bind to button click
    if (button) {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        handleSubscribe();
      });
    }

    // Bind to enter key
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubscribe();
      }
    });
  });
}

// 7. Setup Contact Form Submissions
function setupContactFormListeners() {
  // Look for any standard forms in contact areas (some pages might have a contact form)
  const contactForms = document.querySelectorAll('form[action*="contact"], form#contact-form');
  contactForms.forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : 'Submit';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      // Gather input data
      const formData = {};
      const inputs = form.querySelectorAll('input, textarea, select');
      inputs.forEach(input => {
        if (input.id) {
          formData[input.id.replace('c-', '')] = input.value;
        }
      });

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });

        if (response.ok) {
          showToast('Message Sent', 'Thank you. Our dental team will get back to you shortly.');
          form.reset();
        } else {
          showToast('Message Failed', 'Could not send message. Please try again.', 'error');
        }
      } catch (err) {
        showToast('Network Error', 'Connection failed.', 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    });
  });
}

// 8. Reusable Premium Toast Component
function showToast(title, message, type = 'success') {
  // Remove existing toasts
  const existing = document.querySelectorAll('.sbr-toast-container');
  existing.forEach(e => e.remove());

  const icon = type === 'success' ? 'check_circle' : 'error';
  const iconColor = type === 'success' ? 'text-secondary' : 'text-error';
  const borderClass = type === 'success' ? 'border-secondary/40' : 'border-error/40';

  const toastHtml = `
    <div class="sbr-toast-container fixed top-24 right-4 md:right-8 z-[200] max-w-sm w-full bg-[#f6f9fa]/95 border-[0.5px] ${borderClass} glass-card p-4 rounded-xl shadow-xl animate-toast flex items-start gap-4">
      <span class="material-symbols-outlined ${iconColor} text-2xl mt-0.5" style="font-variation-settings: 'FILL' 1;">${icon}</span>
      <div class="flex-1">
        <h4 class="font-headline-sm text-[16px] text-primary font-medium">${title}</h4>
        <p class="font-body-md text-xs text-on-surface-variant mt-1 leading-normal">${message}</p>
      </div>
      <button class="toast-close-btn text-on-surface-variant/40 hover:text-primary transition-colors">
        <span class="material-symbols-outlined text-[16px]">close</span>
      </button>
    </div>
  `;

  const container = document.createElement('div');
  container.innerHTML = toastHtml;
  const toastNode = container.firstElementChild;
  document.body.appendChild(toastNode);

  // Close button click
  toastNode.querySelector('.toast-close-btn').addEventListener('click', () => {
    dismissToast(toastNode);
  });

  // Auto-dismiss after 6 seconds
  setTimeout(() => {
    if (toastNode && toastNode.parentElement) {
      dismissToast(toastNode);
    }
  }, 6000);
}

function dismissToast(node) {
  node.classList.add('toast-exit');
  node.addEventListener('animationend', () => {
    node.remove();
  });
}
