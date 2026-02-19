package ex.scouti.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class ResetPasswordRequest {
    
    @NotBlank
    public String token;
    
    @NotBlank
    @Size(min = 8, max = 72, message = "Password must be between 8 and 72 characters long")
    @Pattern(
        regexp = "^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>\\/?]).+$",
        message = "Password must contain at least one uppercase letter, one number, and one special character"
    )
    public String newPassword;
}