document.getElementById('signupForm').addEventListener('submit', function(event) {
    event.preventDefault();

    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const errorMessage = document.getElementById('errorMessage');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');
    const spinner = document.getElementById('spinner');

    // Hide previous error
    errorMessage.classList.remove('show');

    // Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

    if (!username || !email || !password || !confirmPassword) {
        errorMessage.textContent = 'Please fill in all fields.';
        errorMessage.classList.add('show');
        return;
    }
    if (!emailRegex.test(email)) {
        errorMessage.textContent = 'Please enter a valid email address.';
        errorMessage.classList.add('show');
        return;
    }
    if (!passwordRegex.test(password)) {
        errorMessage.textContent = 'Password must be at least 8 characters with uppercase, lowercase, and a number (e.g., Password1).';
        errorMessage.classList.add('show');
        return;
    }
    if (password !== confirmPassword) {
        errorMessage.textContent = 'Passwords do not match.';
        errorMessage.classList.add('show');
        return;
    }

    // Show loading state
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    spinner.style.display = 'block';

    // Submit the form normally (let Django handle it)
    document.getElementById('signupForm').submit();
});

// Progress bar update
const inputs = document.querySelectorAll('input');
const progress = document.getElementById('progress');

inputs.forEach(input => {
    input.addEventListener('input', updateProgress);
});

function updateProgress() {
    let filled = 0;
    inputs.forEach(input => {
        if (input.value.trim() !== '') filled++;
    });
    progress.style.width = (filled / inputs.length) * 100 + '%';
}

// Ripple effect on button click
submitBtn.addEventListener('click', function(e) {
    const ripple = document.createElement('div');
    ripple.classList.add('ripple');
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
});