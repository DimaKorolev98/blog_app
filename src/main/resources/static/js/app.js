
document.addEventListener('DOMContentLoaded', () => {
    // Initialize UI
    UI.updateAuthUI();
    UI.showHome();

    // Search on Enter key
    document.getElementById('searchInput')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            Posts.searchPosts();
        }
    });

    // Close modal on escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.getElementById('confirmModal').style.display = 'none';
        }
    });

    // Close modal on outside click
    document.getElementById('confirmModal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) {
            e.currentTarget.style.display = 'none';
        }
    });

    console.log('Blog Application Initialized');
});