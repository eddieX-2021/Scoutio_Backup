package ex.scouti.auth;

import ex.scouti.auth.dto.ForgotPasswordRequest;
import ex.scouti.auth.dto.LoginRequest;
import ex.scouti.auth.dto.RegisterRequest;
import ex.scouti.auth.dto.ResetPasswordRequest;
import ex.scouti.auth.entity.PasswordResetToken;
import ex.scouti.security.JwtService;
import ex.scouti.user.entity.User;
import ex.scouti.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final PasswordResetTokenRepository tokenRepo;
    private final EmailService emailService;

    @Value("${app.password-reset.token-expiration-minutes:15}")
    private int tokenExpirationMinutes;

    public AuthService(UserRepository users, 
                      PasswordEncoder encoder, 
                      JwtService jwt,
                      PasswordResetTokenRepository tokenRepo,
                      EmailService emailService) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
        this.tokenRepo = tokenRepo;
        this.emailService = emailService;
    }

    public void register(RegisterRequest req) {
        String email = req.email.toLowerCase().trim();
        String username = req.username.trim().toLowerCase();

        if (users.existsByEmail(email)) {
            throw new RuntimeException("Email already in use");
        }
        if (users.existsByUsername(username)) {
            throw new RuntimeException("Username already taken");
        }

        String passwordHash = encoder.encode(req.password);

        User u = new User(email, passwordHash, username);
        u.setProvider(User.Provider.LOCAL);

        users.save(u);
    }

    public String login(LoginRequest req) {
        String email = req.email.toLowerCase().trim();

        User u = users.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        if (u.getPasswordHash() == null || !encoder.matches(req.password, u.getPasswordHash())) {
            throw new RuntimeException("Invalid credentials");
        }

        return jwt.generateToken(u.getEmail());
    }

    @Transactional
    public void requestPasswordReset(ForgotPasswordRequest req) {
        String email = req.email.toLowerCase().trim();
        
        User user = users.findByEmail(email).orElse(null);
        
        // Always return success to prevent email enumeration attacks
        if (user == null) {
            log.warn("Password reset requested for non-existent email: {}", email);
            return;
        }

        // Delete any existing tokens for this user
        tokenRepo.deleteByUser(user);

        // Generate new token
        String token = UUID.randomUUID().toString();
        LocalDateTime expiryDate = LocalDateTime.now().plusMinutes(tokenExpirationMinutes);
        
        PasswordResetToken resetToken = new PasswordResetToken(token, user, expiryDate);
        tokenRepo.save(resetToken);

        // Send email asynchronously
        emailService.sendPasswordResetEmail(user.getEmail(), token);
        
        log.info("Password reset token generated for user: {}", email);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        String token = req.token.trim();
        
        PasswordResetToken resetToken = tokenRepo.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid or expired reset token"));

        if (resetToken.isUsed()) {
            throw new RuntimeException("Reset token has already been used");
        }

        if (resetToken.isExpired()) {
            throw new RuntimeException("Reset token has expired");
        }

        User user = resetToken.getUser();
        String newPasswordHash = encoder.encode(req.newPassword);
        user.setPasswordHash(newPasswordHash);
        users.save(user);

        // Mark token as used
        resetToken.setUsed(true);
        tokenRepo.save(resetToken);

        log.info("Password successfully reset for user: {}", user.getEmail());
    }

    // Cleanup expired tokens (call this periodically or via scheduled task)
    @Transactional
    public void cleanupExpiredTokens() {
        tokenRepo.deleteExpiredTokens(LocalDateTime.now());
    }
}