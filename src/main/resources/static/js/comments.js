
class Comments {
    static async loadComments(postId) {
        const container = document.getElementById('commentsList');
        container.innerHTML = '<div class="loading">Loading comments...</div>';

        try {
            const comments = await ApiService.get(CONFIG.ENDPOINTS.COMMENTS(postId));

            if (comments.length === 0) {
                container.innerHTML = '<p style="color: #718096;">No comments yet. Be the first to comment!</p>';
                return;
            }

            container.innerHTML = comments.map(comment => this.createCommentElement(comment)).join('');

        } catch (error) {
            container.innerHTML = `<div class="loading">Error: ${error.message}</div>`;
        }
    }

    static async handleAddComment(event) {
        event.preventDefault();

        const postId = document.getElementById('currentPostId').value;
        const content = document.getElementById('commentContent').value;

        if (!content.trim()) return;

        try {
            await ApiService.post(CONFIG.ENDPOINTS.COMMENTS(postId), {
                content: content.trim()
            });

            document.getElementById('commentContent').value = '';
            UI.showToast('Comment added!', 'success');
            this.loadComments(postId);

        } catch (error) {
            UI.showToast(error.message, 'error');
        }
    }

    static async editComment(commentId, currentContent) {
        const newContent = prompt('Edit your comment:', currentContent);

        if (newContent && newContent !== currentContent) {
            try {
                await ApiService.put(CONFIG.ENDPOINTS.EDIT_COMMENT(commentId), {
                    content: newContent
                });

                UI.showToast('Comment updated!', 'success');
                const postId = document.getElementById('currentPostId').value;
                this.loadComments(postId);

            } catch (error) {
                UI.showToast(error.message, 'error');
            }
        }
    }

    static async deleteComment(commentId) {
        UI.showConfirm('Delete this comment?', async () => {
            try {
                await ApiService.delete(CONFIG.ENDPOINTS.DELETE_COMMENT(commentId));
                UI.showToast('Comment deleted!', 'success');

                const postId = document.getElementById('currentPostId').value;
                this.loadComments(postId);

            } catch (error) {
                UI.showToast(error.message, 'error');
            }
        });
    }

    static createCommentElement(comment) {
        const currentUser = Auth.getUsername();
        const isOwner = currentUser && currentUser === comment.authorUsername;

        return `
            <div class="comment">
                <div class="comment-header">
                    <span class="comment-author">@${comment.authorUsername}</span>
                    <span class="comment-date">${new Date(comment.createdAt).toLocaleString()}</span>
                </div>
                <div class="comment-content">${comment.content}</div>
                ${comment.isEdited ? '<small style="color: #718096;">(edited)</small>' : ''}
                ${isOwner ? `
                    <div class="comment-actions">
                        <button class="btn btn-outline btn-small" 
                                onclick="Comments.editComment(${comment.id}, '${comment.content.replace(/'/g, "\\'")}')">
                            Edit
                        </button>
                        <button class="btn btn-danger btn-small" 
                                onclick="Comments.deleteComment(${comment.id})">
                            Delete
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    }
}
