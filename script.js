// script.js
// Handles RSVP form interactions and submission to Google Apps Script.

// ---- REPLACE THIS with your deployed Google Apps Script Web App URL ----
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzGRyTPKnlsFrd7xCWr7fNxhOmdDCl97YCBZyb3IgxU40TGgUeb12QMQEaxZfnD6uXO/exec';
// -------------------------------------------------------------------------

const form = document.getElementById('rsvpForm');
const guestsGroup = document.getElementById('guestsGroup');
const guestsInput = document.getElementById('guests');
const messageEl = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');
const attendingRadios = document.querySelectorAll('input[name="attending"]');

// Show/hide the "number of guests" field depending on the attendance choice
attendingRadios.forEach((radio) => {
  radio.addEventListener('change', (e) => {
    if (e.target.value === 'yes') {
      guestsGroup.style.display = 'block';
      guestsInput.setAttribute('required', 'required');
    } else {
      guestsGroup.style.display = 'none';
      guestsInput.removeAttribute('required');
    }
  });
});

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const attendingValue = form.querySelector('input[name="attending"]:checked')?.value;
  const guests = guestsInput.value;

  if (!name) {
    showMessage('Please enter your name.', 'error');
    return;
  }
  if (!attendingValue) {
    showMessage('Please select whether you will attend.', 'error');
    return;
  }

  const payload = {
    name,
    attending: attendingValue === 'yes',
  };

  if (attendingValue === 'yes') {
    payload.guests = guests;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  try {
    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
      throw new Error('Google Apps Script URL is not configured. Please update APPS_SCRIPT_URL in script.js.');
    }

    // Google Apps Script requires text/plain to avoid a CORS preflight request
    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error);
    }

    if (attendingValue === 'yes') {
      const extraGuests = parseInt(guests, 10) - 1;
      const guestMsg = extraGuests > 0
        ? ` (and your ${extraGuests === 1 ? '1 guest' : extraGuests + ' guests'})`
        : '';
      showMessage(`Thanks, ${name}! We can't wait to see you${guestMsg} 🎉`, 'success');
    } else {
      showMessage(`Thanks for letting us know, ${name}. We'll miss you!`, 'success');
    }

    form.reset();
    guestsGroup.style.display = 'none';
  } catch (err) {
    showMessage(err.message || 'Failed to submit RSVP. Please try again.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit RSVP';
  }
});
