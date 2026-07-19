
class Subscriptions {
    static async toggleSubscription(username) {
        const isSubscribed = localStorage.getItem(`sub_${username}`);

        try {
            if (isSubscribed) {
                await ApiService.delete(CONFIG.ENDPOINTS.UNSUBSCRIBE(username));
                localStorage.removeItem(`sub_${username}`);
                UI.showToast(`Unsubscribed from ${username}`, 'success');
            } else {
                await ApiService.post(CONFIG.ENDPOINTS.SUBSCRIBE(username));
                localStorage.setItem(`sub_${username}`, 'true');
                UI.showToast(`Subscribed to ${username}`, 'success');
            }

            // Reload current view if on single post
            const postId = document.getElementById('currentPostId')?.value;
            if (postId) {
                Posts.viewPost(postId);
            }

        } catch (error) {
            UI.showToast(error.message, 'error');
        }
    }

    static async loadSubscriptions() {
        const container = document.getElementById('subscriptionsList');
        container.innerHTML = '<div class="loading">Loading subscriptions...</div>';

        try {
            const usernames = await ApiService.get(CONFIG.ENDPOINTS.SUBSCRIPTIONS);

            if (usernames.length === 0) {
                container.innerHTML = '<p style="color: #718096;">You are not subscribed to anyone yet.</p>';
                return;
            }

            container.innerHTML = usernames.map(username =>
                this.createUserCard(username, true)
            ).join('');

        } catch (error) {
            container.innerHTML = `<div class="loading">Error: ${error.message}</div>`;
        }
    }

    static async loadSubscribers() {
        const container = document.getElementById('subscribersList');
        container.innerHTML = '<div class="loading">Loading subscribers...</div>';

        try {
            const usernames = await ApiService.get(CONFIG.ENDPOINTS.SUBSCRIBERS);

            if (usernames.length === 0) {
                container.innerHTML = '<p style="color: #718096;">You have no subscribers yet.</p>';
                return;
            }

            container.innerHTML = usernames.map(username =>
                this.createUserCard(username, false)
            ).join('');

        } catch (error) {
            container.innerHTML = `<div class="loading">Error: ${error.message}</div>`;
        }
    }

    static async viewUserProfile(username) {
        try {
            const profile = await ApiService.get(CONFIG.ENDPOINTS.USER_PROFILE(username));

            const container = document.getElementById('userProfileContent');
            container.innerHTML = `
                <div class="profile-header">
                    <div class="user-info">
                        <div class="user-avatar">
                            ${username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2>@${username}</h2>
                            ${profile.bio ? `<p class="user-bio">${profile.bio}</p>` : ''}
                            <p style="color: #718096; font-size: 0.9rem;">
                                Member since ${new Date(profile.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                    ${Auth.isAuthenticated() && Auth.getUsername() !== username ? `
                        <button class="btn btn-primary" onclick="Subscriptions.toggleSubscription('${username}')">
                            ${localStorage.getItem(`sub_${username}`) ? 'Unsubscribe' : 'Subscribe'}
                        </button>
                    ` : ''}
                </div>
                <div class="posts-container" id="userPosts">
                    <div class="loading">Loading posts...</div>
                </div>
            `;

            UI.showUserProfile();

            // Load user posts
            const posts = await ApiService.get(CONFIG.ENDPOINTS.USER_POSTS(username));
            const postsContainer = document.getElementById('userPosts');

            if (posts.length === 0) {
                postsContainer.innerHTML = '<div class="loading">No posts yet</div>';
                return;
            }

            postsContainer.innerHTML = posts.map(post => Posts.createPostCard(post)).join('');

        } catch (error) {
            UI.showToast(error.message, 'error');
        }
    }

    static createUserCard(username, isSubscription) {
        const isCurrentUser = Auth.getUsername() === username;

        return `
            <div class="user-card">
                <div class="user-info">
                    <div class="user-avatar" onclick="Subscriptions.viewUserProfile('${username}')" 
                         style="cursor: pointer;">
                        ${username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div class="user-name" style="cursor: pointer;" 
                             onclick="Subscriptions.viewUserProfile('${username}')">
                            @${username}
                        </div>
                    </div>
                </div>
                ${!isCurrentUser && isSubscription ? `
                    <button class="btn btn-danger btn-small" 
                            onclick="Subscriptions.toggleSubscription('${username}')">
                        Unsubscribe
                    </button>
                ` : ''}
            </div>
        `;
    }
}