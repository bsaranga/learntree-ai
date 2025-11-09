import './style.css'
import { createConceptMap } from './conceptMap.js'

// Initialize the concept map when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  createConceptMap('concept-map-container');

  // Waitlist modal functionality
  const modal = document.getElementById('waitlist-modal');
  const closeModalBtn = document.getElementById('close-modal');
  const waitlistForm = document.getElementById('waitlist-form');
  const successMessage = document.getElementById('success-message');
  const waitlistButtons = document.querySelectorAll('button');

  // Open modal when "Join the waitlist" buttons are clicked
  waitlistButtons.forEach(button => {
    if (button.textContent.trim().includes('Join the waitlist')) {
      button.addEventListener('click', () => {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
      });
    }
  });

  // Close modal function
  const closeModal = () => {
    modal.classList.add('hidden');
    document.body.style.overflow = ''; // Restore scrolling
    // Reset form after closing
    setTimeout(() => {
      waitlistForm.reset();
      waitlistForm.classList.remove('hidden');
      successMessage.classList.add('hidden');
    }, 300);
  };

  // Close modal when close button is clicked
  closeModalBtn.addEventListener('click', closeModal);

  // Close modal when clicking outside the modal content
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Close modal on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      closeModal();
    }
  });

  // Handle form submission
  waitlistForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      interest: document.getElementById('interest').value
    };

    // Get the submit button
    const submitBtn = waitlistForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.textContent;

    // Show loading state
    submitBtn.disabled = true;
    submitBtn.textContent = 'Joining...';

    try {
      // TODO: Replace this URL with your Google Apps Script web app URL
      const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyGPuXPNpYI9kJYM7pJ9cqx-QYPYetz8kmhU27JfOt6rokjilGh3pZ1hFZ-cvy3sauu/exec';

      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors', // Required for Google Apps Script
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      // Note: With no-cors mode, we can't read the response, but the request still goes through
      console.log('Waitlist submission sent:', formData);

      // Show success message
      waitlistForm.classList.add('hidden');
      successMessage.classList.remove('hidden');

      // Close modal after 2 seconds
      setTimeout(() => {
        closeModal();
      }, 2000);

    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Something went wrong. Please try again.');

      // Reset button state
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }
  });
});
