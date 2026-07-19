
const CONFIG = {
    API_BASE_URL: '/api',
    ENDPOINTS: {
        // Auth
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',

        // Posts
        POSTS: '/posts',
        PUBLIC_POSTS: '/posts/public',
        FEED: '/posts/feed',
        POSTS_BY_TAG: (tag) => `/posts/tag/${tag}`,
        HIDDEN_POST: (id) => `/posts/hidden/${id}`,
        USER_POSTS: (username) => `/posts/user/${username}`,
        EDIT_POST: (id) => `/posts/${id}`,
        DELETE_POST: (id) => `/posts/${id}`,

        // Comments
        COMMENTS: (postId) => `/comments/${postId}`,
        EDIT_COMMENT: (id) => `/comments/${id}`,
        DELETE_COMMENT: (id) => `/comments/${id}`,

        // Users
        SUBSCRIBE: (username) => `/users/subscribe/${username}`,
        UNSUBSCRIBE: (username) => `/users/unsubscribe/${username}`,
        SUBSCRIBERS: '/users/subscribers',
        SUBSCRIPTIONS: '/users/subscriptions',
        USER_PROFILE: (username) => `/users/profile/${username}`
    }
};