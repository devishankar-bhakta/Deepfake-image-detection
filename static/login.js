document.getElementById('loginForm').addEventListener('submit', function(event) {
    event.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorMessage = document.getElementById('errorMessage');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');
    const spinner = document.getElementById('spinner');

    // Hide previous error
    errorMessage.classList.remove('show');

    if (!username || !password) {
        errorMessage.textContent = 'Please fill in all fields.';
        errorMessage.classList.add('show');
        return;
    }

    // Show loading state
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    spinner.style.display = 'block';

    // Simulate async login (replace with real API)
    setTimeout(() => {
        if (username === 'admin' && password === 'password') {
            alert('Login successful! Redirecting to detection dashboard...');
             window.location.href = "index.html";
        } else {
            errorMessage.textContent = 'Invalid username or password.';
            errorMessage.classList.add('show');
        }

        // Reset button
        submitBtn.disabled = false;
        btnText.style.display = 'inline';
        spinner.style.display = 'none';
    }, 2000); // 2-second delay for demo
});