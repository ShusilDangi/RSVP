// script.js
// Handles RSVP form interactions and submission to Google Apps Script.

// ---- REPLACE THIS with your deployed Google Apps Script Web App URL ----
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzGRyTPKnlsFrd7xCWr7fNxhOmdDCl97YCBZyb3IgxU40TGgUeb12QMQEaxZfnD6uXO/exec';
// -------------------------------------------------------------------------

const form = document.getElementById('rsvpForm');
const attendanceDetails = document.getElementById('attendanceDetails');
const adultsInput = document.getElementById('adults');
const kidsInput = document.getElementById('kids');
const messageEl = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');
const attendingRadios = document.querySelectorAll('input[name="attending"]');

// Show/hide the adult & kid count fields depending on the attendance choice
attendingRadios.forEach((radio) => {
  radio.addEventListener('change', (e) => {
    if (e.target.value === 'yes') {
      attendanceDetails.style.display = 'block';
      adultsInput.setAttribute('required', 'required');
      kidsInput.setAttribute('required', 'required');
    } else {
      attendanceDetails.style.display = 'none';
      adultsInput.removeAttribute('required');
      kidsInput.removeAttribute('required');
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

  let adults = 0;
  let kids = 0;

  if (attendingValue === 'yes') {
    adults = parseInt(adultsInput.value, 10);
    kids = parseInt(kidsInput.value, 10);

    if (!Number.isInteger(adults) || adults < 1) {
      showMessage('Please enter at least 1 adult (including you).', 'error');
      return;
    }
    if (!Number.isInteger(kids) || kids < 0) {
      showMessage('Please enter a valid number of kids (0 or more).', 'error');
      return;
    }

    payload.adults = adults;
    payload.kids = kids;
    // Keep total guests for compatibility with the existing Google Sheet column
    payload.guests = adults + kids;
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
      const adultText = `${adults} ${adults === 1 ? 'adult' : 'adults'} (including you)`;
      const kidText = `${kids} ${kids === 1 ? 'kid' : 'kids'}`;
      showMessage(`Thanks, ${name}! We've noted ${adultText} and ${kidText}. See you there! 🎉`, 'success');
    } else {
      showMessage(`Thanks for letting us know, ${name}. We'll miss you!`, 'success');
    }

    form.reset();
    attendanceDetails.style.display = 'none';
  } catch (err) {
    showMessage(err.message || 'Failed to submit RSVP. Please try again.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit RSVP';
  }
});
