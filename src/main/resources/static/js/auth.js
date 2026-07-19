
class Auth {
    static isAuthenticated() {
        return !!localStorage.getItem('token');
    }

    static getUsername() {
        return localStorage.getItem('username');
    }

    static async handleLogin(event) {
        event.preventDefault();

        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        const errorDiv = document.getElementById('loginError');

        try {
            errorDiv.classList.remove('active');

            const data = await ApiService.post(CONFIG.ENDPOINTS.LOGIN, {
                username,
                password
            });

            localStorage.setItem('token', data.token);
            localStorage.setItem('username', username);

            UI.showToast('Login successful!', 'success');
            UI.updateAuthUI();
            UI.showHome();

        } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.classList.add('active');
        }
    }

    static async handleRegister(event) {
        event.preventDefault();

        const username = document.getElementById('regUsername').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        const errorDiv = document.getElementById('registerError');

        try {
            errorDiv.classList.remove('active');

            if (password !== confirmPassword) {
                throw new Error('Passwords do not match');
            }

            await ApiService.post(CONFIG.ENDPOINTS.REGISTER, {
                username,
                email,
                password
            });

            UI.showToast('Registration successful! Please login.', 'success');
            UI.showLogin();

        } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.classList.add('active');
        }
    }

    static logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        UI.updateAuthUI();
        UI.showHome();
        UI.showToast('Logged out successfully', 'success');
    }
}