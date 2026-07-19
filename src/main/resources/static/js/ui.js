// UI Manager
class UI {
    static hideAllSections() {
        const sections = [
            'authSection', 'createPostSection', 'editPostSection',
            'homeSection', 'feedSection', 'singlePostSection',
            'profileSection', 'subscriptionsSection', 'subscribersSection',
            'userProfileSection'
        ];

        sections.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.style.display = 'none';
        });

        // Hide login/register forms
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('registerForm').style.display = 'none';
    }

    static showHome() {
        this.hideAllSections();
        document.getElementById('homeSection').style.display = 'block';
        Posts.loadPublicPosts();
        this.loadTagFilters();
    }

    static showLogin() {
        this.hideAllSections();
        document.getElementById('authSection').style.display = 'block';
        document.getElementById('loginForm').style.display = 'block';
    }

    static showRegister() {
        this.hideAllSections();
        document.getElementById('authSection').style.display = 'block';
        document.getElementById('registerForm').style.display = 'block';
    }

    static showCreatePost() {
        if (!Auth.isAuthenticated()) {
            this.showToast('Please login first', 'warning');
            this.showLogin();
            return;
        }
        this.hideAllSections();
        document.getElementById('createPostSection').style.display = 'block';
    }

    static showEditPost() {
        this.hideAllSections();
        document.getElementById('editPostSection').style.display = 'block';
    }

    static showFeed() {
        if (!Auth.isAuthenticated()) {
            this.showToast('Please login first', 'warning');
            this.showLogin();
            return;
        }
        this.hideAllSections();
        document.getElementById('feedSection').style.display = 'block';
        Posts.loadFeed();
    }

    static showSinglePost() {
        this.hideAllSections();
        document.getElementById('singlePostSection').style.display = 'block';
    }

    static showProfile() {
        if (!Auth.isAuthenticated()) {
            this.showToast('Please login first', 'warning');
            this.showLogin();
            return;
        }
        this.hideAllSections();
        document.getElementById('profileSection').style.display = 'block';
        Posts.loadUserPosts(Auth.getUsername());
    }

    static showSubscriptions() {
        if (!Auth.isAuthenticated()) {
            this.showToast('Please login first', 'warning');
            this.showLogin();
            return;
        }
        this.hideAllSections();
        document.getElementById('subscriptionsSection').style.display = 'block';
        Subscriptions.loadSubscriptions();
    }

    static showSubscribers() {
        if (!Auth.isAuthenticated()) {
            this.showToast('Please login first', 'warning');
            this.showLogin();
            return;
        }
        this.hideAllSections();
        document.getElementById('subscribersSection').style.display = 'block';
        Subscriptions.loadSubscribers();
    }

    static showUserProfile() {
        this.hideAllSections();
        document.getElementById('userProfileSection').style.display = 'block';
    }

    static updateAuthUI() {
        const authButtons = document.getElementById('authButtons');
        const userMenu = document.getElementById('userMenu');
        const feedBtn = document.getElementById('feedBtn');
        const createBtn = document.getElementById('createBtn');
        const displayUsername = document.getElementById('displayUsername');

        if (Auth.isAuthenticated()) {
            authButtons.style.display = 'none';
            userMenu.style.display = 'flex';
            feedBtn.style.display = 'inline-block';
            createBtn.style.display = 'inline-block';
            displayUsername.textContent = `@${Auth.getUsername()}`;
        } else {
            authButtons.style.display = 'flex';
            userMenu.style.display = 'none';
            feedBtn.style.display = 'none';
            createBtn.style.display = 'none';
            displayUsername.textContent = '';
        }
    }

    static async loadTagFilters() {
        try {
            const posts = await ApiService.get(CONFIG.ENDPOINTS.PUBLIC_POSTS);
            const tags = new Set();

            posts.forEach(post => {
                if (post.tags) {
                    post.tags.forEach(tag => tags.add(tag));
                }
            });

            const container = document.getElementById('tagFilters');
            container.innerHTML = `
                <button class="tag-filter active" onclick="Posts.loadPublicPosts()">
                    All
                </button>
                ${Array.from(tags).map(tag => `
                    <button class="tag-filter" data-tag="${tag}" 
                            onclick="Posts.filterByTag('${tag}')">
                        ${tag}
                    </button>
                `).join('')}
            `;
        } catch (error) {
            console.error('Failed to load tags:', error);
        }
    }

    static showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.style.display = 'block';

        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }

    static showConfirm(message, onConfirm) {
        const modal = document.getElementById('confirmModal');
        const messageEl = document.getElementById('confirmMessage');
        const yesBtn = document.getElementById('confirmYes');
        const noBtn = document.getElementById('confirmNo');

        messageEl.textContent = message;
        modal.style.display = 'flex';

        const cleanup = () => {
            modal.style.display = 'none';
            yesBtn.removeEventListener('click', handleYes);
            noBtn.removeEventListener('click', handleNo);
        };

        const handleYes = () => {
            onConfirm();
            cleanup();
        };

        const handleNo = () => {
            cleanup();
        };

        yesBtn.addEventListener('click', handleYes);
        noBtn.addEventListener('click', handleNo);
    }
}