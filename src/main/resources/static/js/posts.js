
class Posts {
    static currentPostId = null;

    static async loadPublicPosts(tag = null) {
        const container = document.getElementById('postsContainer');
        container.innerHTML = '<div class="loading">Loading posts...</div>';

        try {
            let posts;

            if (tag) {
                posts = await ApiService.get(CONFIG.ENDPOINTS.POSTS_BY_TAG(tag));
            } else {
                posts = await ApiService.get(CONFIG.ENDPOINTS.PUBLIC_POSTS);
            }

            const sortOrder = document.getElementById('sortOrder')?.value || 'desc';

            if (sortOrder === 'asc') {
                posts.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            } else {
                posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            }

            if (posts.length === 0) {
                container.innerHTML = '<div class="loading">No posts found</div>';
                return;
            }

            container.innerHTML = posts.map(post => this.createPostCard(post)).join('');

        } catch (error) {
            container.innerHTML = `<div class="loading">Error: ${error.message}</div>`;
        }
    }

    static async loadFeed() {
        const container = document.getElementById('feedContainer');
        container.innerHTML = '<div class="loading">Loading your feed...</div>';

        try {
            const posts = await ApiService.get(CONFIG.ENDPOINTS.FEED);

            if (posts.length === 0) {
                container.innerHTML = `
                    <div class="loading">
                        Your feed is empty. Subscribe to users to see their posts!
                    </div>`;
                return;
            }

            container.innerHTML = posts.map(post => this.createPostCard(post)).join('');

        } catch (error) {
            container.innerHTML = `<div class="loading">Error: ${error.message}</div>`;
        }
    }

    static async loadUserPosts(username) {
        const container = document.getElementById('profilePosts');
        if (!container) return;

        container.innerHTML = '<div class="loading">Loading posts...</div>';

        try {
            const posts = await ApiService.get(CONFIG.ENDPOINTS.USER_POSTS(username));

            if (posts.length === 0) {
                container.innerHTML = '<div class="loading">No posts yet</div>';
                return;
            }

            container.innerHTML = posts.map(post => this.createPostCard(post, true)).join('');

        } catch (error) {
            container.innerHTML = `<div class="loading">Error: ${error.message}</div>`;
        }
    }

    static async viewPost(postId) {
        try {
            const post = await ApiService.get(`${CONFIG.ENDPOINTS.POSTS}/${postId}`);
            this.renderPostDetail(post);
            UI.showSinglePost();

            // Load comments
            Comments.loadComments(postId);

        } catch (error) {
            UI.showToast(error.message, 'error');
        }
    }

    static renderPostDetail(post) {
        const container = document.getElementById('postDetail');
        const currentUser = Auth.getUsername();
        const isOwner = currentUser && currentUser === post.authorUsername;

        container.innerHTML = `
            <h1 class="post-title">${post.title}</h1>
            <div class="post-meta">
                <span class="post-author" onclick="Subscriptions.viewUserProfile('${post.authorUsername}')">
                    @${post.authorUsername}
                </span>
                <span>${new Date(post.createdAt).toLocaleString()}</span>
                ${post.updatedAt !== post.createdAt ?
            `<span>Edited: ${new Date(post.updatedAt).toLocaleString()}</span>` : ''}
                <span>👁 ${post.viewCount} views</span>
            </div>
            ${post.tags && post.tags.length > 0 ? `
                <div class="post-tags">
                    ${post.tags.map(tag =>
            `<span class="tag" onclick="Posts.filterByTag('${tag}')">${tag}</span>`
        ).join('')}
                </div>
            ` : ''}
            <div class="post-content">${this.escapeHtml(post.content)}</div>
            ${post.isPrivate ? '<span class="badge badge-private">Private</span>' : ''}
            ${post.isHidden ? '<span class="badge badge-hidden">Hidden (on request)</span>' : ''}
            ${isOwner ? `
                <div class="post-actions" style="margin-top: 20px;">
                    <button class="btn btn-outline btn-small" onclick="Posts.editPostForm(${post.id})">
                        Edit
                    </button>
                    <button class="btn btn-danger btn-small" onclick="Posts.deletePost(${post.id})">
                        Delete
                    </button>
                </div>
            ` : ''}
            ${!isOwner && Auth.isAuthenticated() ? `
                <div class="post-actions" style="margin-top: 20px;">
                    <button class="btn btn-outline btn-small" 
                            onclick="Subscriptions.toggleSubscription('${post.authorUsername}')">
                        ${localStorage.getItem(`sub_${post.authorUsername}`) ? 'Unsubscribe' : 'Subscribe'}
                    </button>
                </div>
            ` : ''}
        `;

        document.getElementById('currentPostId').value = post.id;

        if (Auth.isAuthenticated()) {
            document.getElementById('commentFormContainer').style.display = 'block';
        } else {
            document.getElementById('commentFormContainer').style.display = 'none';
        }
    }

    static async handleCreatePost(event) {
        event.preventDefault();

        const title = document.getElementById('postTitle').value;
        const content = document.getElementById('postContent').value;
        const tagsInput = document.getElementById('postTags').value;
        const isPrivate = document.getElementById('isPrivate').checked;
        const isHidden = document.getElementById('isHidden').checked;
        const errorDiv = document.getElementById('postError');

        try {
            errorDiv.classList.remove('active');

            const tags = tagsInput ?
                tagsInput.split(',').map(t => t.trim()).filter(t => t) : [];

            await ApiService.post(CONFIG.ENDPOINTS.POSTS, {
                title,
                content,
                isPrivate,
                isHidden,
                tags
            });

            UI.showToast('Post created successfully!', 'success');
            document.getElementById('postForm').reset();
            UI.showHome();

        } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.classList.add('active');
        }
    }

    static async editPostForm(postId) {
        try {
            const post = await ApiService.get(`${CONFIG.ENDPOINTS.POSTS}/${postId}`);

            document.getElementById('editPostId').value = post.id;
            document.getElementById('editPostTitle').value = post.title;
            document.getElementById('editPostContent').value = post.content;
            document.getElementById('editPostTags').value =
                post.tags ? Array.from(post.tags).join(', ') : '';

            UI.showEditPost();

        } catch (error) {
            UI.showToast(error.message, 'error');
        }
    }

    static async handleEditPost(event) {
        event.preventDefault();

        const postId = document.getElementById('editPostId').value;
        const title = document.getElementById('editPostTitle').value;
        const content = document.getElementById('editPostContent').value;
        const tagsInput = document.getElementById('editPostTags').value;
        const errorDiv = document.getElementById('editPostError');

        try {
            errorDiv.classList.remove('active');

            const tags = tagsInput ?
                tagsInput.split(',').map(t => t.trim()).filter(t => t) : [];

            await ApiService.put(CONFIG.ENDPOINTS.EDIT_POST(postId), {
                title,
                content,
                tags
            });

            UI.showToast('Post updated successfully!', 'success');
            UI.showHome();

        } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.classList.add('active');
        }
    }

    static async deletePost(postId) {
        UI.showConfirm('Are you sure you want to delete this post?', async () => {
            try {
                await ApiService.delete(CONFIG.ENDPOINTS.DELETE_POST(postId));
                UI.showToast('Post deleted successfully!', 'success');
                UI.showHome();
            } catch (error) {
                UI.showToast(error.message, 'error');
            }
        });
    }

    static async searchPosts() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const container = document.getElementById('postsContainer');

        if (!searchTerm) {
            this.loadPublicPosts();
            return;
        }

        container.innerHTML = '<div class="loading">Searching...</div>';

        try {
            const posts = await ApiService.get(CONFIG.ENDPOINTS.PUBLIC_POSTS);
            const filtered = posts.filter(post =>
                post.title.toLowerCase().includes(searchTerm) ||
                post.content.toLowerCase().includes(searchTerm) ||
                post.authorUsername.toLowerCase().includes(searchTerm)
            );

            if (filtered.length === 0) {
                container.innerHTML = '<div class="loading">No posts found</div>';
                return;
            }

            container.innerHTML = filtered.map(post => this.createPostCard(post)).join('');

        } catch (error) {
            container.innerHTML = `<div class="loading">Error: ${error.message}</div>`;
        }
    }

    static filterByTag(tag) {
        this.loadPublicPosts(tag);
        UI.showHome();

        // Update active tag filter
        document.querySelectorAll('.tag-filter').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tag === tag);
        });
    }

    static createPostCard(post, showEdit = false) {
        const currentUser = Auth.getUsername();
        const isOwner = currentUser && currentUser === post.authorUsername;

        return `
            <article class="post-card" onclick="Posts.viewPost(${post.id})">
                <div class="post-header">
                    <h3 class="post-title">${post.title}</h3>
                    <div>
                        ${post.isPrivate ? '<span class="badge badge-private">Private</span>' : ''}
                        ${post.isHidden ? '<span class="badge badge-hidden">Hidden</span>' : ''}
                    </div>
                </div>
                <div class="post-meta">
                    <span class="post-author">@${post.authorUsername}</span>
                    <span>📅 ${new Date(post.createdAt).toLocaleDateString()}</span>
                    <span>👁 ${post.viewCount}</span>
                    <span>💬 ${post.commentCount}</span>
                </div>
                <div class="post-content-preview">
                    ${post.content.substring(0, 200)}${post.content.length > 200 ? '...' : ''}
                </div>
                ${post.tags && post.tags.length > 0 ? `
                    <div class="post-tags">
                        ${post.tags.map(tag =>
            `<span class="tag" onclick="event.stopPropagation(); Posts.filterByTag('${tag}')">
                                ${tag}
                            </span>`
        ).join('')}
                    </div>
                ` : ''}
                ${showEdit && isOwner ? `
                    <div class="post-actions" onclick="event.stopPropagation();">
                        <button class="btn btn-outline btn-small" 
                                onclick="Posts.editPostForm(${post.id})">
                            Edit
                        </button>
                        <button class="btn btn-danger btn-small" 
                                onclick="Posts.deletePost(${post.id})">
                            Delete
                        </button>
                    </div>
                ` : ''}
            </article>
        `;
    }

    static escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}