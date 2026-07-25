package com.example.blog_app.config;

import com.example.blog_app.model.*;
import com.example.blog_app.repo.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final TagRepository tagRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           PostRepository postRepository,
                           CommentRepository commentRepository,
                           TagRepository tagRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.postRepository = postRepository;
        this.commentRepository = commentRepository;
        this.tagRepository = tagRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) return;

        // Пользователи
        User admin = createUser("admin", "admin@blog.com", "admin123", "Администратор блога");
        User alice = createUser("alice", "alice@blog.com", "alice123", "Люблю путешествия и фотографию");
        User bob = createUser("bob", "bob@blog.com", "bob123", "Разработчик и спортсмен");
        User carol = createUser("carol", "carol@blog.com", "carol123", "Шеф-повар и автор книг");

        // Теги
        Tag java = createTag("java");
        Tag spring = createTag("spring");
        Tag travel = createTag("travel");
        Tag food = createTag("food");
        Tag sport = createTag("sport");
        Tag photo = createTag("photo");
        Tag tech = createTag("tech");
        Tag lifestyle = createTag("lifestyle");

        // Посты
        createPost(admin, "Добро пожаловать в наш блог! 🌴",
                "Приветствуем! Это платформа для обмена знаниями. Публикуйте посты, комментируйте, подписывайтесь!",
                new HashSet<>(Arrays.asList(java, spring, tech)));

        createPost(alice, "Моё путешествие в Японию 🇯🇵",
                "Токио, Киото, Осака — невероятные города! Храмы, еда, культура — всё на высшем уровне.",
                new HashSet<>(Arrays.asList(travel, food, photo)));

        createPost(bob, "Подготовка к марафону 🏃",
                "План тренировок на 16 недель. База, интервалы, длительные — всё по расписанию!",
                new HashSet<>(Arrays.asList(sport, lifestyle)));

        createPost(carol, "Секреты итальянской пасты 👨‍🍳",
                "Соленая вода, al dente, соус на сковороде — главные правила идеальной пасты.",
                new HashSet<>(Arrays.asList(food, lifestyle)));

        createPost(admin, "Spring Boot 3: Что нового?",
                "Java 17, GraalVM, Observability, Jakarta EE — главные фичи Spring Boot 3.",
                new HashSet<>(Arrays.asList(java, spring, tech)));

        // Комментарии
        List<Post> posts = postRepository.findAll();
        if (posts.size() >= 5) {
            createComment(alice, posts.get(1), "Отличный обзор Spring Boot 3!");
            createComment(bob, posts.get(0), "Япония — мечта! Был там в прошлом году.");
            createComment(carol, posts.get(2), "Удачи на марафоне! Отличный план.");
        }

        System.out.println("✅ Тестовые данные загружены!");
    }

    private User createUser(String username, String email, String password, String bio) {
        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setBio(bio);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }

    private Tag createTag(String name) {
        Tag tag = new Tag();
        tag.setName(name);
        return tagRepository.save(tag);
    }

    private void createPost(User author, String title, String content, Set<Tag> tags) {
        Post post = new Post();
        post.setAuthor(author);
        post.setTitle(title);
        post.setContent(content);
        post.setIsPrivate(false);
        post.setIsHidden(false);
        post.setViewCount(new Random().nextInt(100));
        post.setCreatedAt(LocalDateTime.now());
        post.setUpdatedAt(LocalDateTime.now());
        post.setTags(tags);
        postRepository.save(post);
    }

    private void createComment(User author, Post post, String content) {
        Comment comment = new Comment();
        comment.setAuthor(author);
        comment.setPost(post);
        comment.setContent(content);
        comment.setCreatedAt(LocalDateTime.now());
        comment.setUpdatedAt(LocalDateTime.now());
        commentRepository.save(comment);
    }
}